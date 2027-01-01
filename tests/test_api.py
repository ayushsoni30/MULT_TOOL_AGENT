from fastapi.testclient import TestClient
from api import app
from unittest.mock import patch
from types import SimpleNamespace

client = TestClient(app)


def test_chat():
    with patch("api.agent.stream") as mock_stream:
        mock_stream.return_value = iter([
            (SimpleNamespace(content="Hello from AI"), {})
        ])

        response = client.post(
            "/chat",
            json={"message": "Hello"}
        )

        assert response.status_code == 200
        assert response.text == "Hello from AI"