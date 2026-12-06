from fastapi.testclient import TestClient


def test_signup_success_normalizes_email_and_hides_password(client: TestClient) -> None:
    response = client.post(
        "/api/v1/auth/signup",
        json={"email": "  Alice@Example.COM ", "password": "Password123!"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "alice@example.com"
    assert "id" in data
    assert "created_at" in data
    assert "password" not in data
    assert "hashed_password" not in data


def test_signup_duplicate_email_returns_409(client: TestClient) -> None:
    payload = {"email": "alice@example.com", "password": "Password123!"}
    first = client.post("/api/v1/auth/signup", json=payload)
    assert first.status_code == 201

    duplicate = client.post(
        "/api/v1/auth/signup",
        json={"email": "ALICE@example.com", "password": "OtherPassword1!"},
    )
    assert duplicate.status_code == 409


def test_signup_validation_errors(client: TestClient) -> None:
    bad_email = client.post(
        "/api/v1/auth/signup",
        json={"email": "not-an-email", "password": "Password123!"},
    )
    assert bad_email.status_code == 422

    short_password = client.post(
        "/api/v1/auth/signup",
        json={"email": "bob@example.com", "password": "short"},
    )
    assert short_password.status_code == 422


def test_login_success_and_failure_generic_message(client: TestClient) -> None:
    client.post(
        "/api/v1/auth/signup",
        json={"email": "bob@example.com", "password": "Password123!"},
    )

    success = client.post(
        "/api/v1/auth/login",
        data={"username": "BOB@Example.com", "password": "Password123!"},
    )
    assert success.status_code == 200
    body = success.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str) and body["access_token"]

    wrong_pw = client.post(
        "/api/v1/auth/login",
        data={"username": "bob@example.com", "password": "WrongPassword!"},
    )
    unknown_email = client.post(
        "/api/v1/auth/login",
        data={"username": "nobody@example.com", "password": "WrongPassword!"},
    )
    assert wrong_pw.status_code == 401
    assert unknown_email.status_code == 401
    assert wrong_pw.json()["detail"] == unknown_email.json()["detail"]


def test_me_with_and_without_token(client: TestClient) -> None:
    unauthenticated = client.get("/api/v1/auth/me")
    assert unauthenticated.status_code == 401

    invalid_token = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert invalid_token.status_code == 401

    client.post(
        "/api/v1/auth/signup",
        json={"email": "carol@example.com", "password": "Password123!"},
    )
    login_res = client.post(
        "/api/v1/auth/login",
        data={"username": "carol@example.com", "password": "Password123!"},
    )
    token = login_res.json()["access_token"]

    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["email"] == "carol@example.com"
    assert "hashed_password" not in me_data
