from fastapi.testclient import TestClient

from tests.conftest import signup_and_login


def test_tasks_create_filter_toggle_done_and_delete(client: TestClient) -> None:
    headers, _ = signup_and_login(client, "tasks@example.com")
    list_a = client.post("/api/v1/lists", json={"name": "Inbox"}, headers=headers).json()
    list_b = client.post("/api/v1/lists", json={"name": "Home"}, headers=headers).json()

    # Create tasks (title trimmed)
    t1_res = client.post(
        "/api/v1/tasks",
        json={"title": "  Write backend  ", "list_id": list_a["id"]},
        headers=headers,
    )
    assert t1_res.status_code == 201
    t1 = t1_res.json()
    assert t1["title"] == "Write backend"
    assert t1["is_done"] is False
    assert t1["completed_at"] is None

    t2_res = client.post(
        "/api/v1/tasks",
        json={"title": "Buy milk", "list_id": list_b["id"]},
        headers=headers,
    )
    assert t2_res.status_code == 201
    t2 = t2_res.json()

    # Get all tasks
    all_res = client.get("/api/v1/tasks", headers=headers)
    assert all_res.status_code == 200
    assert {item["id"] for item in all_res.json()} == {t1["id"], t2["id"]}

    # Filter by list_id
    filtered = client.get(f"/api/v1/tasks?list_id={list_a['id']}", headers=headers)
    assert filtered.status_code == 200
    assert [item["id"] for item in filtered.json()] == [t1["id"]]

    # Mark done sets completed_at
    done_res = client.patch(
        f"/api/v1/tasks/{t1['id']}",
        json={"is_done": True},
        headers=headers,
    )
    assert done_res.status_code == 200
    done_data = done_res.json()
    assert done_data["is_done"] is True
    assert done_data["completed_at"] is not None

    # Mark not done clears completed_at
    undone_res = client.patch(
        f"/api/v1/tasks/{t1['id']}",
        json={"is_done": False},
        headers=headers,
    )
    assert undone_res.status_code == 200
    undone_data = undone_res.json()
    assert undone_data["is_done"] is False
    assert undone_data["completed_at"] is None

    # Delete task
    del_res = client.delete(f"/api/v1/tasks/{t1['id']}", headers=headers)
    assert del_res.status_code == 204
    assert (
        client.patch(
            f"/api/v1/tasks/{t1['id']}",
            json={"is_done": True},
            headers=headers,
        ).status_code
        == 404
    )


def test_create_task_validation_and_missing_list(client: TestClient) -> None:
    headers, _ = signup_and_login(client, "task-val@example.com")
    lst = client.post("/api/v1/lists", json={"name": "Work"}, headers=headers).json()

    # Empty / whitespace title -> 422
    assert (
        client.post(
            "/api/v1/tasks",
            json={"title": "   ", "list_id": lst["id"]},
            headers=headers,
        ).status_code
        == 422
    )

    # Non-existent list -> 404
    assert (
        client.post(
            "/api/v1/tasks",
            json={"title": "Orphan task", "list_id": 999999},
            headers=headers,
        ).status_code
        == 404
    )
