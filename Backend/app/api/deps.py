from typing import Annotated

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import InvalidTokenError, decode_token
from app.db.session import get_db
from app.schemas.user import UserRead
from app.services import UnauthorizedError, user_service

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")

DbSession = Annotated[Session, Depends(get_db)]
TokenDep = Annotated[str, Depends(oauth2_scheme)]


def get_current_user(db: DbSession, token: TokenDep) -> UserRead:
    """Resolve and validate the authenticated user from a Bearer JWT."""
    try:
        payload = decode_token(token)
        subject = payload.get("sub")
        if subject is None:
            raise UnauthorizedError("Could not validate credentials")
        user_id = int(subject)
    except (InvalidTokenError, ValueError, TypeError) as exc:
        raise UnauthorizedError("Could not validate credentials") from exc

    user = user_service.get_user_by_id(db, user_id)
    if user is None:
        raise UnauthorizedError("Could not validate credentials")

    return UserRead.model_validate(user)


CurrentUser = Annotated[UserRead, Depends(get_current_user)]

__all__ = ["CurrentUser", "DbSession", "get_current_user", "get_db"]
