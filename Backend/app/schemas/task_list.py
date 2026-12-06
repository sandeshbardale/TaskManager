from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator

from app.schemas.common import normalize_non_empty_text


class TaskListCreate(BaseModel):
    """Payload for creating a task list."""

    name: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        """Trim list name and ensure it is non-empty and within 100 characters."""
        return normalize_non_empty_text(value, field_name="name", max_length=100)


class TaskListRead(BaseModel):
    """Public representation of a task list including its task count."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    user_id: int
    created_at: datetime
    task_count: int = 0
