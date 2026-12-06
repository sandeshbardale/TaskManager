class ServiceError(Exception):
    """Base domain exception raised by the service layer."""

    status_code: int = 400
    headers: dict[str, str] | None = None

    def __init__(self, detail: str) -> None:
        self.detail = detail
        super().__init__(detail)


class UnauthorizedError(ServiceError):
    """Raised when authentication credentials are missing or invalid."""

    status_code = 401
    headers = {"WWW-Authenticate": "Bearer"}


class NotFoundError(ServiceError):
    """Raised when a requested resource does not exist or is not owned by the caller."""

    status_code = 404


class ConflictError(ServiceError):
    """Raised when a uniqueness constraint or resource conflict occurs."""

    status_code = 409


__all__ = [
    "ConflictError",
    "NotFoundError",
    "ServiceError",
    "UnauthorizedError",
]
