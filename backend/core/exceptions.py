import logging
from typing import Any

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

log = logging.getLogger(__name__)


def api_exception_handler(exc: Exception, ctx: dict[str, Any]) -> Response | None:
    res = exception_handler(exc, ctx)
    if res is not None:
        return res

    req = ctx.get("request")
    log.exception(
        "Unhandled API exception during %s %s",
        getattr(req, "method", "unknown"),
        getattr(req, "path", "unknown"),
    )
    return Response(
        {"detail": "A server error occurred."},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
