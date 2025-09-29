"""
Test quotes API endpoints
"""
import pytest
from typing import Dict
from fastapi.testclient import TestClient
from tests.conftest import client, test_token, auth_headers, test_db

SAMPLE_QUOTE = {
    "customer_name": "John Smith",
    "customer_email": "john.smith@example.com",
    "customer_phone": "+44 7700 900123",
    "customer_address": "123 Test St, Manchester M1 1AB",
    "project_title": "Bathroom Renovation",
    "project_description": "Complete bathroom renovation including new fixtures",
    "items": [
        {
            "description": "Remove existing bathroom suite",
            "quantity": 1,
            "unit_price": 200
        },
        {
            "description": "Install new toilet",
            "quantity": 1,
            "unit_price": 150
        }
    ],
    "labor_hours": 16,
    "labor_rate": 50,
    "materials_cost": 500,
    "vat_rate": 20,
    "notes": "Customer prefers work to be done during weekdays"
}

def test_create_quote(client: TestClient, auth_headers: dict):
    """Test quote creation"""
    response = client.post("/api/quotes", headers=auth_headers, json=SAMPLE_QUOTE)
    assert response.status_code == 201
    data = response.json()
    assert "id" in data
    assert data["customer_name"] == SAMPLE_QUOTE["customer_name"]
    assert data["status"] == "draft"
    return data["id"]

def test_get_quotes(client: TestClient, auth_headers: dict):
    """Test retrieving quotes"""
    # Create a quote first
    quote_id = test_create_quote(client, auth_headers)
    
    # Get all quotes
    response = client.get("/api/quotes", headers=auth_headers)
    assert response.status_code == 200
    quotes = response.json()
    assert isinstance(quotes, list)
    assert len(quotes) > 0
    assert any(q["id"] == quote_id for q in quotes)

def test_get_single_quote(client: TestClient, auth_headers: dict):
    """Test retrieving a specific quote"""
    # Create a quote first
    quote_id = test_create_quote(client, auth_headers)
    
    # Get the quote
    response = client.get(f"/api/quotes/{quote_id}", headers=auth_headers)
    assert response.status_code == 200
    quote = response.json()
    assert quote["id"] == quote_id
    assert quote["customer_name"] == SAMPLE_QUOTE["customer_name"]

def test_update_quote(client: TestClient, auth_headers: dict):
    """Test updating a quote"""
    # Create a quote first
    quote_id = test_create_quote(client, auth_headers)
    
    # Update data
    update_data = {
        "customer_name": "Jane Smith",
        "labor_hours": 20,
        "notes": "Updated notes"
    }
    
    response = client.put(f"/api/quotes/{quote_id}", headers=auth_headers, json=update_data)
    assert response.status_code == 200
    quote = response.json()
    assert quote["customer_name"] == "Jane Smith"
    assert quote["labor_hours"] == 20
    assert quote["notes"] == "Updated notes"

def test_send_quote(client: TestClient, auth_headers: dict):
    """Test sending a quote"""
    # Create a quote first
    quote_id = test_create_quote(client, auth_headers)
    
    # Send the quote
    response = client.post(f"/api/quotes/{quote_id}/send", headers=auth_headers)
    assert response.status_code == 200
    quote = response.json()
    assert quote["status"] == "sent"
    assert "sent_at" in quote

def test_delete_quote(client: TestClient, auth_headers: dict):
    """Test deleting a quote"""
    # Create a quote first
    quote_id = test_create_quote(client, auth_headers)
    
    # Delete the quote
    response = client.delete(f"/api/quotes/{quote_id}", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Quote deleted successfully"
    
    # Verify quote is deleted
    response = client.get(f"/api/quotes/{quote_id}", headers=auth_headers)
    assert response.status_code == 404

def test_quote_history(client: TestClient, auth_headers: dict):
    """Test quote history tracking"""
    # Create a quote first
    quote_id = test_create_quote(client, auth_headers)
    
    # Update the quote
    update_data = {"notes": "Updated notes"}
    client.put(f"/api/quotes/{quote_id}", headers=auth_headers, json=update_data)
    
    # Send the quote
    client.post(f"/api/quotes/{quote_id}/send", headers=auth_headers)
    
    # Get history
    response = client.get(f"/api/quotes/{quote_id}/history", headers=auth_headers)
    assert response.status_code == 200
    history = response.json()["history"]
    assert len(history) >= 3  # created, updated, sent
    assert history[0]["action"] == "created"

def test_quote_templates(client: TestClient, auth_headers: dict):
    """Test quote templates"""
    # Get templates
    response = client.get("/api/quotes/templates/", headers=auth_headers)
    assert response.status_code == 200
    templates = response.json()
    assert isinstance(templates, list)
    assert len(templates) > 0
    
    # Use a template
    template_id = templates[0]["id"]
    customer_data = {
        "customer_name": "Test Customer",
        "customer_email": "test@example.com",
        "labor_hours": 10
    }
    
    response = client.post(f"/api/quotes/templates/{template_id}/apply", 
                         headers=auth_headers, json=customer_data)
    assert response.status_code == 200
    quote = response.json()
    assert quote["customer_name"] == "Test Customer"
    assert quote["customer_email"] == "test@example.com"
    assert quote["labor_hours"] == 10

def test_quote_analytics(client: TestClient, auth_headers: dict):
    """Test quote analytics"""
    # Create some quotes first
    test_create_quote(client, auth_headers)
    quote_id = test_create_quote(client, auth_headers)
    
    # Send one quote
    client.post(f"/api/quotes/{quote_id}/send", headers=auth_headers)
    
    # Get analytics
    response = client.get("/api/quotes/analytics/overview", headers=auth_headers)
    assert response.status_code == 200
    analytics = response.json()
    
    assert analytics["total_quotes"] >= 2
    assert "status_breakdown" in analytics
    assert "total_value" in analytics
    assert "average_value" in analytics
    assert "conversion_rate" in analytics

def test_bulk_actions(client: TestClient, auth_headers: dict):
    """Test bulk quote actions"""
    # Create multiple quotes
    quote_ids = [
        test_create_quote(client, auth_headers),
        test_create_quote(client, auth_headers),
        test_create_quote(client, auth_headers)
    ]
    
    # Test bulk send
    response = client.post("/api/quotes/bulk-actions", headers=auth_headers, json={
        "action": "send",
        "quote_ids": quote_ids
    })
    assert response.status_code == 200
    results = response.json()["results"]
    assert len(results) == 3
    assert all(r["success"] for r in results)
    
    # Test bulk delete
    response = client.post("/api/quotes/bulk-actions", headers=auth_headers, json={
        "action": "delete",
        "quote_ids": quote_ids[:2]  # Delete first two quotes
    })
    assert response.status_code == 200
    results = response.json()["results"]
    assert len(results) == 2
    assert not all(r["success"] for r in results)  # Should fail as quotes are sent

def test_public_quote_view(client: TestClient, auth_headers: dict):
    """Test public quote viewing"""
    # Create and send a quote
    quote_id = test_create_quote(client, auth_headers)
    client.post(f"/api/quotes/{quote_id}/send", headers=auth_headers)
    
    # View quote (no auth required)
    response = client.get(f"/api/quotes/public/{quote_id}")
    assert response.status_code == 200
    quote = response.json()
    assert quote["id"] == quote_id
    assert "trader_id" not in quote  # Should not expose trader details
    
    # Try viewing draft quote
    new_quote_id = test_create_quote(client, auth_headers)
    response = client.get(f"/api/quotes/public/{new_quote_id}")
    assert response.status_code == 403  # Should be forbidden

def test_quote_response(client: TestClient, auth_headers: dict):
    """Test customer response to quote"""
    # Create and send a quote
    quote_id = test_create_quote(client, auth_headers)
    client.post(f"/api/quotes/{quote_id}/send", headers=auth_headers)
    
    # Accept quote
    response = client.post(f"/api/quotes/public/{quote_id}/respond", json={
        "action": "accept",
        "message": "Looks good, please proceed"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "accepted"
    
    # Get quote to verify status
    response = client.get(f"/api/quotes/{quote_id}", headers=auth_headers)
    quote = response.json()
    assert quote["status"] == "accepted"
    assert "response_at" in quote