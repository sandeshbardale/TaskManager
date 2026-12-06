from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.common import normalize_non_empty_text


class TaskCreate(BaseModel):
    """Payload for creating a new task inside a user-owned list."""

    title: str
    list_id: int = Field(gt=0)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        """Trim task title and ensure it is non-empty and within 200 characters."""
        return normalize_non_empty_text(value, field_name="title", max_length=200)


class TaskUpdate(BaseModel):
    """Payload for updating a task (Phase 1: completion state)."""

    is_done: bool


class TaskRead(BaseModel):
    """Public representation of a task."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    is_done: bool
    list_id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    completed_at: datetime | None = None
