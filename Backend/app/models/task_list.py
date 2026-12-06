from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.task import Task
    from app.models.user import User


class TaskList(Base):
    """Named collection of tasks belonging to a single user."""

    __tablename__ = "task_lists"
    __table_args__ = (
        UniqueConstraint("user_id", "name", name="uq_task_lists_user_id_name"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    user: Mapped["User"] = relationship(back_populates="task_lists")
    tasks: Mapped[list["Task"]] = relationship(
        back_populates="task_list",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
