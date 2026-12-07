from fastapi.testclient import TestClient

from main import app


def test_health() -> None:
    client = TestClient(app)
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_visitor_count_broadcast() -> None:
    client = TestClient(app)
    with client.websocket_connect("/ws/visitors") as websocket:
        data = websocket.receive_json()
        assert data["type"] == "visitor_count"
        assert data["count"] == 1
