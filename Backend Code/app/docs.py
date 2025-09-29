"""
OpenAPI Documentation Enhancement Module
"""
from fastapi.openapi.utils import get_openapi
from fastapi import FastAPI
import json

def custom_openapi(app: FastAPI):
    """Generate custom OpenAPI schema with enhanced documentation"""
    if app.openapi_schema:
        return app.openapi_schema

    openapi_schema = get_openapi(
        title="Mancunian Trades API",
        version="2.1.0",
        description="""
        # Mancunian Trades Platform API
        
        ## Overview
        This API powers the Mancunian Trades platform, enabling traders and customers to connect, 
        manage jobs, handle payments, and more.
        
        ## Authentication
        All protected endpoints require a valid JWT token in the Authorization header:
        `Authorization: Bearer <token>`
        
        ## Rate Limiting
        - API calls are limited to 100 requests per minute per IP
        - Authentication endpoints are limited to 5 attempts per minute
        
        ## Error Handling
        The API uses standard HTTP status codes and returns error responses in the format:
        ```json
        {
            "error": "Error type",
            "message": "Detailed error message",
            "code": "ERROR_CODE"
        }
        ```
        
        ## Versioning
        Current API version: v2.1.0
        """,
        routes=app.routes,
    )

    # Ensure components dict exists
    if "components" not in openapi_schema:
        openapi_schema["components"] = {}
    if "securitySchemes" not in openapi_schema["components"]:
        openapi_schema["components"]["securitySchemes"] = {}

    # Enhanced security schemes
    openapi_schema["components"]["securitySchemes"].update({
        "bearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT"
        },
        "ApiKeyAuth": {
            "type": "apiKey",
            "in": "header",
            "name": "X-API-Key"
        }
    })

    # Add security requirement to all endpoints
    openapi_schema["security"] = [{"bearerAuth": []}]

    # Add response examples
    for path in openapi_schema["paths"].values():
        for operation in path.values():
            if "responses" in operation:
                for response in operation["responses"].values():
                    if "content" in response:
                        for content in response["content"].values():
                            if "example" not in content:
                                content["example"] = get_example_for_schema(
                                    content.get("schema", {})
                                )

    # Custom extension for rate limiting info
    openapi_schema["x-ratelimit"] = {
        "general": {
            "rate": 100,
            "per": 60,
            "unit": "minute"
        },
        "auth": {
            "rate": 5,
            "per": 60,
            "unit": "minute"
        }
    }

    app.openapi_schema = openapi_schema
    return app.openapi_schema

def get_example_for_schema(schema: dict) -> dict:
    """Generate example data based on schema"""
    if not schema:
        return {}

    if schema.get("type") == "object":
        example = {}
        for prop_name, prop_schema in schema.get("properties", {}).items():
            example[prop_name] = get_example_value(prop_schema)
        return example
    
    return get_example_value(schema)

def get_example_value(schema: dict):
    """Get example value based on schema type"""
    schema_type = schema.get("type")
    if schema_type == "string":
        if schema.get("format") == "date-time":
            return "2025-09-24T10:30:00Z"
        if schema.get("format") == "email":
            return "user@example.com"
        return "example"
    elif schema_type == "integer":
        return 42
    elif schema_type == "number":
        return 42.5
    elif schema_type == "boolean":
        return True
    elif schema_type == "array":
        return [get_example_value(schema.get("items", {}))]
    return None

def setup_docs(app: FastAPI) -> None:
    """Set up enhanced API documentation"""
    app.openapi = lambda: custom_openapi(app)

    # Generate OpenAPI spec file
    openapi_schema = custom_openapi(app)
    with open("openapi.json", "w") as f:
        json.dump(openapi_schema, f, indent=2)