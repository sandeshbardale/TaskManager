from typing import Annotated

from fastapi import APIRouter, Query, Response, status

from app.api.deps import CurrentUser, DbSession
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate
from app.services import task_service

router = APIRouter()


@router.post(
    "",
    response_model=TaskRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a task",
)
def create_task(
    payload: TaskCreate,
    db: DbSession,
    current_user: CurrentUser,
) -> TaskRead:
    """Create a new task inside a list owned by the authenticated user."""
    return task_service.create_task(db, current_user.id, payload)


@router.get(
    "",
    response_model=list[TaskRead],
    status_code=status.HTTP_200_OK,
    summary="List tasks",
)
def get_tasks(
    db: DbSession,
    current_user: CurrentUser,
    list_id: Annotated[int | None, Query(gt=0)] = None,
) -> list[TaskRead]:
    """Return tasks belonging to the authenticated user, optionally filtered by list."""
    return task_service.get_tasks(db, current_user.id, list_id=list_id)


@router.patch(
    "/{task_id}",
    response_model=TaskRead,
    status_code=status.HTTP_200_OK,
    summary="Update a task",
)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: DbSession,
    current_user: CurrentUser,
) -> TaskRead:
    """Update a task owned by the authenticated user."""
    return task_service.update_task(db, current_user.id, task_id, payload)


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a task",
)
def delete_task(
    task_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> Response:
    """Delete a task owned by the authenticated user."""
    task_service.delete_task(db, current_user.id, task_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
