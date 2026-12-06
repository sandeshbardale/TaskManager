from fastapi.testclient import TestClient

from tests.conftest import signup_and_login


def test_user_b_cannot_access_or_modify_user_a_lists_and_tasks(
    client: TestClient,
) -> None:
    headers_a, _ = signup_and_login(client, "usera@example.com")
    headers_b, _ = signup_and_login(client, "userb@example.com")

    list_a = client.post(
        "/api/v1/lists",
        json={"name": "Secret List"},
        headers=headers_a,
    ).json()
    task_a = client.post(
        "/api/v1/tasks",
        json={"title": "Secret Task", "list_id": list_a["id"]},
        headers=headers_a,
    ).json()

    # User B can create a list with the same name as User A
    list_b_same_name = client.post(
        "/api/v1/lists",
        json={"name": "Secret List"},
        headers=headers_b,
    )
    assert list_b_same_name.status_code == 201

    # User B's list and task collections exclude User A's items
    b_lists = client.get("/api/v1/lists", headers=headers_b).json()
    assert all(lst["id"] != list_a["id"] for lst in b_lists)

    b_tasks = client.get("/api/v1/tasks", headers=headers_b).json()
    assert b_tasks == []

    b_tasks_filtered = client.get(
        f"/api/v1/tasks?list_id={list_a['id']}",
        headers=headers_b,
    )
    assert b_tasks_filtered.status_code == 200
    assert b_tasks_filtered.json() == []

    # User B receives 404 (never 403) when targeting User A's resources
    assert client.get(f"/api/v1/lists/{list_a['id']}", headers=headers_b).status_code == 404
    assert client.delete(f"/api/v1/lists/{list_a['id']}", headers=headers_b).status_code == 404
    assert (
        client.post(
            "/api/v1/tasks",
            json={"title": "Injected", "list_id": list_a["id"]},
            headers=headers_b,
        ).status_code
        == 404
    )
    assert (
        client.patch(
            f"/api/v1/tasks/{task_a['id']}",
            json={"is_done": True},
            headers=headers_b,
        ).status_code
        == 404
    )
    assert client.delete(f"/api/v1/tasks/{task_a['id']}", headers=headers_b).status_code == 404
