from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task import Task
from app.models.task_list import TaskList
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate
from app.services import NotFoundError


def _get_owned_task(db: Session, user_id: int, task_id: int) -> Task:
    """Fetch a task owned by the given user or raise 404."""
    task = db.scalar(
        select(Task).where(Task.id == task_id, Task.user_id == user_id)
    )
    if task is None:
        raise NotFoundError("Task not found")
    return task


def create_task(db: Session, user_id: int, payload: TaskCreate) -> TaskRead:
    """Create a task inside a list owned by the current user."""
    task_list = db.scalar(
        select(TaskList).where(
            TaskList.id == payload.list_id,
            TaskList.user_id == user_id,
        )
    )
    if task_list is None:
        raise NotFoundError("List not found")

    task = Task(
        title=payload.title,
        list_id=payload.list_id,
        user_id=user_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return TaskRead.model_validate(task)


def get_tasks(
    db: Session,
    user_id: int,
    list_id: int | None = None,
) -> list[TaskRead]:
    """Return all tasks owned by the current user, optionally filtered by list_id."""
    stmt = select(Task).where(Task.user_id == user_id)
    if list_id is not None:
        stmt = stmt.where(Task.list_id == list_id)
    stmt = stmt.order_by(Task.created_at.desc(), Task.id.desc())

    tasks = db.scalars(stmt).all()
    return [TaskRead.model_validate(task) for task in tasks]


def update_task(
    db: Session,
    user_id: int,
    task_id: int,
    payload: TaskUpdate,
) -> TaskRead:
    """Update a user-owned task and maintain completed_at/updated_at timestamps."""
    task = _get_owned_task(db, user_id, task_id)

    now = datetime.now(UTC)
    if payload.is_done != task.is_done:
        task.is_done = payload.is_done
        task.completed_at = now if payload.is_done else None
    elif payload.is_done and task.completed_at is None:
        task.completed_at = now

    task.updated_at = now
    db.commit()
    db.refresh(task)
    return TaskRead.model_validate(task)


def delete_task(db: Session, user_id: int, task_id: int) -> None:
    """Delete a user-owned task or raise 404."""
    task = _get_owned_task(db, user_id, task_id)
    db.delete(task)
    db.commit()
