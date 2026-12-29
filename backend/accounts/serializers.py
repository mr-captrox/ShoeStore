from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Role

User = get_user_model()


def _check_pw(val: str) -> str:
    try:
        validate_password(val)
    except DjangoValidationError as err:
        raise serializers.ValidationError(list(err.messages)) from err
    return val


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "full_name", "role", "is_active", "date_joined", "last_login"]
        read_only_fields = ["id", "email", "date_joined", "last_login"]


class MeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "full_name", "role", "date_joined"]
        read_only_fields = ["id", "email", "role", "date_joined"]


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    role = serializers.ChoiceField(choices=[Role.STAFF, Role.ADMIN, Role.OWNER])

    class Meta:
        model = User
        fields = ["id", "email", "full_name", "role", "is_active", "password"]
        read_only_fields = ["id"]
        extra_kwargs = {"is_active": {"default": True}}

    def validate_password(self, val):
        return _check_pw(val)

    def create(self, data):
        pw = data.pop("password")
        return User.objects.create_user(password=pw, **data)


class UserUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, trim_whitespace=False)
    role = serializers.ChoiceField(choices=Role.choices, required=False)

    class Meta:
        model = User
        fields = ["id", "email", "full_name", "role", "is_active", "password"]
        read_only_fields = ["id", "email"]

    def validate_password(self, val):
        return _check_pw(val)

    def validate(self, attrs):
        req = self.context.get("request")
        actor = getattr(req, "user", None)
        target = self.instance

        if target and actor and actor.pk == target.pk:
            if "role" in attrs and attrs["role"] != target.role:
                raise serializers.ValidationError({"role": "You cannot change your own role."})
            if attrs.get("is_active") is False:
                raise serializers.ValidationError(
                    {"is_active": "You cannot deactivate your own account."}
                )

        if target and target.role == Role.OWNER and target.is_active:
            losing = attrs.get("role", target.role) != Role.OWNER or attrs.get("is_active") is False
            if losing:
                has_other = (
                    User.objects.filter(role=Role.OWNER, is_active=True)
                    .exclude(pk=target.pk)
                    .exists()
                )
                if not has_other:
                    raise serializers.ValidationError(
                        "The store must keep at least one active owner."
                    )

        return attrs

    def update(self, obj, data):
        pw = data.pop("password", None)
        user = super().update(obj, data)
        if pw:
            user.set_password(pw)
            user.save(update_fields=["password"])
        return user


class LoginSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        tok = super().get_token(user)
        tok["role"] = user.role
        tok["full_name"] = user.full_name
        return tok

    def validate(self, attrs):
        res = super().validate(attrs)
        res["user"] = MeSerializer(self.user).data
        return res
