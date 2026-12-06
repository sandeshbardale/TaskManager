from fastapi import APIRouter, Response, status

from app.api.deps import CurrentUser, DbSession
from app.schemas.task_list import TaskListCreate, TaskListRead
from app.services import list_service

router = APIRouter()


@router.post(
    "",
    response_model=TaskListRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a task list",
)
def create_list(
    payload: TaskListCreate,
    db: DbSession,
    current_user: CurrentUser,
) -> TaskListRead:
    """Create a new task list owned by the authenticated user."""
    return list_service.create_list(db, current_user.id, payload)


@router.get(
    "",
    response_model=list[TaskListRead],
    status_code=status.HTTP_200_OK,
    summary="List all owned task lists",
)
def get_lists(
    db: DbSession,
    current_user: CurrentUser,
) -> list[TaskListRead]:
    """Return all task lists belonging to the authenticated user with task counts."""
    return list_service.get_lists(db, current_user.id)


@router.get(
    "/{list_id}",
    response_model=TaskListRead,
    status_code=status.HTTP_200_OK,
    summary="Get a single task list",
)
def get_list(
    list_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> TaskListRead:
    """Return a single task list owned by the authenticated user."""
    return list_service.get_list_by_id(db, current_user.id, list_id)


@router.delete(
    "/{list_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a task list",
)
def delete_list(
    list_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> Response:
    """Delete a task list owned by the authenticated user along with all of its tasks."""
    list_service.delete_list(db, current_user.id, list_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
