import logging

from django.db import DatabaseError, connection
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

log = logging.getLogger(__name__)

HealthResponse = inline_serializer(
    name="HealthResponse",
    fields={
        "status": serializers.CharField(),
        "database": serializers.CharField(),
    },
)


@extend_schema(
    tags=["ops"],
    summary="Health check",
    responses={200: HealthResponse, 503: HealthResponse},
)
@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    try:
        with connection.cursor() as cur:
            cur.execute("SELECT 1")
            cur.fetchone()
    except DatabaseError:
        log.exception("Health check failed")
        return Response(
            {"status": "unavailable", "database": "unreachable"},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    return Response({"status": "ok", "database": "ok"})
