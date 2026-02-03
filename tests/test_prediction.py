import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_prediction():
    payload = {
        "no_of_dependents": 2,
        "education": "Graduate",
        "self_employed": "No",
        "income_annum": 5000000,
        "loan_amount": 1500000,
        "loan_term": 12,
        "cibil_score": 800,
        "residential_assets_value": 2000000,
        "commercial_assets_value": 0,
        "luxury_assets_value": 500000,
        "bank_asset_value": 800000
    }
    response = client.post("/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "loan_status" in data
    assert "approval_probability" in data
    assert "risk_score" in data
