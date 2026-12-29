from drf_spectacular.utils import OpenApiResponse, extend_schema, extend_schema_view
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.response import Response

from accounts.permissions import IsStaffMember

from .models import DailyDigest
from .serializers import DailyDigestSerializer


@extend_schema_view(
    list=extend_schema(summary="List daily digests"),
    retrieve=extend_schema(summary="Retrieve a daily digest"),
)
class DailyDigestViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = DailyDigest.objects.all()
    serializer_class = DailyDigestSerializer
    permission_classes = [IsStaffMember]
    lookup_field = "day"
    filter_backends = [OrderingFilter]
    ordering_fields = ["day", "revenue", "orders_count", "units_sold"]
    ordering = ["-day"]

    @extend_schema(
        summary="Latest daily digest",
        responses={
            200: DailyDigestSerializer,
            404: OpenApiResponse(description="No digest has been generated yet."),
        },
    )
    @action(detail=False, methods=["get"], url_path="latest")
    def latest(self, request):
        d = self.get_queryset().first()
        if d is None:
            return Response(
                {"detail": "No daily digest has been generated yet."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(self.get_serializer(d).data)
