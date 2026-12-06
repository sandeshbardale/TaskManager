from fastapi.testclient import TestClient

from tests.conftest import signup_and_login


def test_lists_crud_and_task_counts(client: TestClient) -> None:
    headers, user = signup_and_login(client, "lists@example.com")

    # Create list (trims whitespace)
    create_res = client.post(
        "/api/v1/lists",
        json={"name": "  Work  "},
        headers=headers,
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["name"] == "Work"
    assert created["user_id"] == user["id"]
    assert created["task_count"] == 0

    # Add two tasks to verify task_count
    client.post(
        "/api/v1/tasks",
        json={"title": "Task 1", "list_id": created["id"]},
        headers=headers,
    )
    client.post(
        "/api/v1/tasks",
        json={"title": "Task 2", "list_id": created["id"]},
        headers=headers,
    )

    # Get all lists
    list_res = client.get("/api/v1/lists", headers=headers)
    assert list_res.status_code == 200
    items = list_res.json()
    assert len(items) == 1
    assert items[0]["id"] == created["id"]
    assert items[0]["task_count"] == 2

    # Get single list
    one_res = client.get(f"/api/v1/lists/{created['id']}", headers=headers)
    assert one_res.status_code == 200
    assert one_res.json()["task_count"] == 2

    # Delete list deletes its tasks via cascade
    del_res = client.delete(f"/api/v1/lists/{created['id']}", headers=headers)
    assert del_res.status_code == 204

    assert client.get(f"/api/v1/lists/{created['id']}", headers=headers).status_code == 404
    tasks_after = client.get("/api/v1/tasks", headers=headers)
    assert tasks_after.status_code == 200
    assert tasks_after.json() == []


def test_duplicate_list_name_for_same_user_returns_409(client: TestClient) -> None:
    headers, _ = signup_and_login(client, "dup-list@example.com")

    first = client.post("/api/v1/lists", json={"name": "Groceries"}, headers=headers)
    assert first.status_code == 201

    dup = client.post("/api/v1/lists", json={"name": "  Groceries  "}, headers=headers)
    assert dup.status_code == 409


def test_empty_or_whitespace_list_name_returns_422(client: TestClient) -> None:
    headers, _ = signup_and_login(client, "blank-list@example.com")

    empty_res = client.post("/api/v1/lists", json={"name": ""}, headers=headers)
    ws_res = client.post("/api/v1/lists", json={"name": "   \t\n  "}, headers=headers)
    assert empty_res.status_code == 422
    assert ws_res.status_code == 422


def test_lists_require_authentication(client: TestClient) -> None:
    assert client.get("/api/v1/lists").status_code == 401
    assert client.post("/api/v1/lists", json={"name": "Work"}).status_code == 401
