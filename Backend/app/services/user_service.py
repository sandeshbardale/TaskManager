from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.user import UserCreate, UserRead
from app.services import ConflictError, UnauthorizedError

# Precomputed dummy Argon2 hash so invalid-email logins spend comparable time.
_DUMMY_HASH = hash_password("dummy-timing-protection-password")


def normalize_email(email: str) -> str:
    """Normalize an email address by trimming whitespace and lowercasing."""
    return email.strip().lower()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    """Fetch a user ORM entity by primary key."""
    return db.get(User, user_id)


def get_user_by_email(db: Session, email: str) -> User | None:
    """Fetch a user ORM entity by normalized email."""
    normalized = normalize_email(email)
    return db.scalar(select(User).where(User.email == normalized))


def register_user(db: Session, payload: UserCreate) -> UserRead:
    """Create a new user account, rejecting duplicate emails with 409 Conflict."""
    normalized_email = normalize_email(str(payload.email))
    if get_user_by_email(db, normalized_email) is not None:
        raise ConflictError("An account with this email already exists")

    user = User(
        email=normalized_email,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictError("An account with this email already exists") from exc

    db.refresh(user)
    return UserRead.model_validate(user)


def authenticate_user(db: Session, email: str, password: str) -> UserRead:
    """Verify user credentials and return the authenticated user schema."""
    user = get_user_by_email(db, email)
    if user is None:
        verify_password(password, _DUMMY_HASH)
        raise UnauthorizedError("Invalid email or password")

    if not verify_password(password, user.hashed_password):
        raise UnauthorizedError("Invalid email or password")

    return UserRead.model_validate(user)
