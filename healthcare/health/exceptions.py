from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler


def _first_message(detail):
    if isinstance(detail, dict):
        for value in detail.values():
            return _first_message(value)
    if isinstance(detail, (list, tuple)):
        for value in detail:
            return _first_message(value)
    return str(detail)


def healthcare_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None

    # Manual view errors already use the shared envelope.
    if isinstance(response.data, dict) and "error" in response.data:
        return response

    if isinstance(exc, ValidationError):
        return Response(
            {
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": _first_message(exc.detail),
                    "details": exc.detail,
                }
            },
            status=response.status_code,
        )

    detail = response.data.get("detail") if isinstance(response.data, dict) else None
    message = str(detail) if detail is not None else "The request could not be completed."
    code = "AUTHENTICATION_REQUIRED" if response.status_code == 401 else "REQUEST_FAILED"
    return Response(
        {"error": {"code": code, "message": message}},
        status=response.status_code,
    )
