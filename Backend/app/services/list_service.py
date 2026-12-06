from sqlalchemy import Select, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.task import Task
from app.models.task_list import TaskList
from app.schemas.task_list import TaskListCreate, TaskListRead
from app.services import ConflictError, NotFoundError


def _list_with_count_query(user_id: int) -> Select[tuple[TaskList, int]]:
    """Build a user-scoped TaskList query with aggregated task counts."""
    return (
        select(TaskList, func.count(Task.id).label("task_count"))
        .outerjoin(Task, Task.list_id == TaskList.id)
        .where(TaskList.user_id == user_id)
        .group_by(TaskList.id)
    )


def _to_task_list_read(task_list: TaskList, task_count: int) -> TaskListRead:
    """Convert a (TaskList, count) tuple into a TaskListRead schema."""
    return TaskListRead(
        id=task_list.id,
        name=task_list.name,
        user_id=task_list.user_id,
        created_at=task_list.created_at,
        task_count=task_count,
    )


def create_list(db: Session, user_id: int, payload: TaskListCreate) -> TaskListRead:
    """Create a new task list for the current user, rejecting duplicate names."""
    existing = db.scalar(
        select(TaskList).where(
            TaskList.user_id == user_id,
            TaskList.name == payload.name,
        )
    )
    if existing is not None:
        raise ConflictError("A list with this name already exists")

    task_list = TaskList(name=payload.name, user_id=user_id)
    db.add(task_list)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictError("A list with this name already exists") from exc

    db.refresh(task_list)
    return _to_task_list_read(task_list, 0)


def get_lists(db: Session, user_id: int) -> list[TaskListRead]:
    """Return all task lists owned by the current user with task counts."""
    stmt = _list_with_count_query(user_id).order_by(
        TaskList.created_at.asc(),
        TaskList.id.asc(),
    )
    rows = db.execute(stmt).all()
    return [_to_task_list_read(task_list, count) for task_list, count in rows]


def get_list_by_id(db: Session, user_id: int, list_id: int) -> TaskListRead:
    """Return a single user-owned task list with its task count or raise 404."""
    stmt = _list_with_count_query(user_id).where(TaskList.id == list_id)
    row = db.execute(stmt).first()
    if row is None:
        raise NotFoundError("List not found")
    task_list, count = row
    return _to_task_list_read(task_list, count)


def delete_list(db: Session, user_id: int, list_id: int) -> None:
    """Delete a user-owned task list (cascades to its tasks) or raise 404."""
    task_list = db.scalar(
        select(TaskList).where(TaskList.id == list_id, TaskList.user_id == user_id)
    )
    if task_list is None:
        raise NotFoundError("List not found")

    db.delete(task_list)
    db.commit()
