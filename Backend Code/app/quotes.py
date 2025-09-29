"""
Quote Management Database Models and Repository
"""
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from pydantic import BaseModel, Field, validator
from enum import Enum
import uuid
import json
import asyncio

class QuoteStatus(str, Enum):
    DRAFT = "draft"
    SENT = "sent"
    VIEWED = "viewed"
    ACCEPTED = "accepted"
    DECLINED = "declined"
    EXPIRED = "expired"

class QuoteItemModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    description: str = Field(..., min_length=1, max_length=500)
    quantity: float = Field(..., gt=0, le=10000)
    # Accept both unit_price (snake_case) and unitPrice (camelCase) from frontend
    unit_price: float = Field(..., ge=0, le=100000, alias="unitPrice")
    total: float = Field(default=0)

    def calculate_total(self):
        """Calculate and set the total for this item"""
        self.total = round(self.quantity * self.unit_price, 2)
        return self.total

    @validator('total', always=True)
    def validate_total(cls, v, values):
        if 'quantity' in values and 'unit_price' in values:
            return round(values['quantity'] * values['unit_price'], 2)
        return v

class QuoteTemplateModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=100)
    description: str = Field(..., max_length=1000)
    labor_rate: float = Field(..., ge=0, le=1000)
    items: List[QuoteItemModel] = Field(default=[])
    created_at: datetime = Field(default_factory=datetime.utcnow)
    trader_id: str = Field(..., min_length=1)
    is_active: bool = Field(default=True)

class QuoteModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    quote_number: str = Field(..., min_length=1, alias="quoteNumber")
    trader_id: str = Field(..., min_length=1, alias="traderId")
    
    # Customer information
    customer_name: str = Field(..., min_length=1, max_length=200, alias="customerName")
    customer_email: str = Field(..., pattern=r'^[^@]+@[^@]+\.[^@]+$', alias="customerEmail")
    customer_phone: Optional[str] = Field(None, max_length=20, alias="customerPhone")
    customer_address: Optional[str] = Field(None, max_length=500, alias="customerAddress")
    
    # Project details
    project_title: str = Field(..., min_length=1, max_length=300, alias="projectTitle")
    project_description: Optional[str] = Field(None, max_length=2000, alias="projectDescription")
    
    # Quote items and pricing
    items: List[QuoteItemModel] = Field(default=[])
    labor_hours: float = Field(default=0, ge=0, le=1000, alias="laborHours")
    labor_rate: float = Field(default=0, ge=0, le=1000, alias="laborRate")
    materials_cost: float = Field(default=0, ge=0, le=1000000, alias="materialsCost")
    vat_rate: float = Field(default=20, ge=0, le=100, alias="vatRate")
    
    # Quote metadata
    valid_until: datetime = Field(default_factory=lambda: datetime.utcnow() + timedelta(days=30), alias="validUntil")
    notes: Optional[str] = Field(None, max_length=1000)
    terms_conditions: str = Field(default="Payment terms: 50% deposit, 50% on completion. All work guaranteed for 12 months.", alias="termsConditions")
    
    # Status and tracking
    status: QuoteStatus = Field(default=QuoteStatus.DRAFT)
    created_at: datetime = Field(default_factory=datetime.utcnow, alias="createdAt")
    updated_at: datetime = Field(default_factory=datetime.utcnow, alias="updatedAt")
    sent_at: Optional[datetime] = Field(None, alias="sentAt")
    viewed_at: Optional[datetime] = Field(None, alias="viewedAt")
    response_at: Optional[datetime] = Field(None, alias="responseAt")
    
    # Calculated fields
    items_subtotal: float = Field(default=0, alias="itemsSubtotal")
    labor_total: float = Field(default=0, alias="laborTotal")
    subtotal: float = Field(default=0)
    vat_amount: float = Field(default=0, alias="vatAmount")
    total_amount: float = Field(default=0, alias="totalAmount")

    def calculate_totals(self) -> Dict[str, float]:
        """Calculate all totals for the quote"""
        # Calculate items subtotal
        self.items_subtotal = sum(item.calculate_total() for item in self.items)
        
        # Calculate labor total
        self.labor_total = round(self.labor_hours * self.labor_rate, 2)
        
        # Calculate subtotal
        self.subtotal = round(self.items_subtotal + self.labor_total + self.materials_cost, 2)
        
        # Calculate VAT
        self.vat_amount = round((self.subtotal * self.vat_rate) / 100, 2)
        
        # Calculate total
        self.total_amount = round(self.subtotal + self.vat_amount, 2)
        
        return {
            "items_subtotal": self.items_subtotal,
            "labor_total": self.labor_total,
            "subtotal": self.subtotal,
            "vat_amount": self.vat_amount,
            "total_amount": self.total_amount
        }

    def generate_quote_number(self, trader_id: str) -> str:
        """Generate a unique quote number"""
        timestamp = int(datetime.utcnow().timestamp())
        trader_prefix = trader_id[:3].upper() if trader_id else "GEN"
        return f"Q-{trader_prefix}-{timestamp}"

    @validator('quote_number', always=True)
    def set_quote_number(cls, v, values):
        if not v and 'trader_id' in values:
            timestamp = int(datetime.utcnow().timestamp())
            trader_prefix = values['trader_id'][:3].upper() if values['trader_id'] else "GEN"
            return f"Q-{trader_prefix}-{timestamp}"
        return v

class CreateQuoteRequest(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=200, alias="customerName")
    customer_email: str = Field(..., pattern=r'^[^@]+@[^@]+\.[^@]+$', alias="customerEmail")
    customer_phone: Optional[str] = Field(None, max_length=20, alias="customerPhone")
    customer_address: Optional[str] = Field(None, max_length=500, alias="customerAddress")
    project_title: str = Field(..., min_length=1, max_length=300, alias="projectTitle")
    project_description: Optional[str] = Field(None, max_length=2000, alias="projectDescription")
    items: List[QuoteItemModel] = Field(default=[])
    labor_hours: float = Field(default=0, ge=0, le=1000, alias="laborHours")
    labor_rate: float = Field(default=0, ge=0, le=1000, alias="laborRate")
    materials_cost: float = Field(default=0, ge=0, le=1000000, alias="materialsCost")
    vat_rate: float = Field(default=20, ge=0, le=100, alias="vatRate")
    validity_days: int = Field(default=30, ge=1, le=365, alias="validityDays")
    notes: Optional[str] = Field(None, max_length=1000)
    terms_conditions: Optional[str] = Field(None, max_length=2000, alias="termsConditions")

class UpdateQuoteRequest(BaseModel):
    customer_name: Optional[str] = Field(None, min_length=1, max_length=200, alias="customerName")
    customer_email: Optional[str] = Field(None, pattern=r'^[^@]+@[^@]+\.[^@]+$', alias="customerEmail")
    customer_phone: Optional[str] = Field(None, max_length=20, alias="customerPhone")
    customer_address: Optional[str] = Field(None, max_length=500, alias="customerAddress")
    project_title: Optional[str] = Field(None, min_length=1, max_length=300, alias="projectTitle")
    project_description: Optional[str] = Field(None, max_length=2000, alias="projectDescription")
    items: Optional[List[QuoteItemModel]] = Field(None)
    labor_hours: Optional[float] = Field(None, ge=0, le=1000, alias="laborHours")
    labor_rate: Optional[float] = Field(None, ge=0, le=1000, alias="laborRate")
    materials_cost: Optional[float] = Field(None, ge=0, le=1000000, alias="materialsCost")
    vat_rate: Optional[float] = Field(None, ge=0, le=100, alias="vatRate")
    validity_days: Optional[int] = Field(None, ge=1, le=365, alias="validityDays")
    notes: Optional[str] = Field(None, max_length=1000)
    terms_conditions: Optional[str] = Field(None, max_length=2000, alias="termsConditions")

# Common Pydantic config to allow population by field name or alias
for _model in [QuoteItemModel, QuoteTemplateModel, QuoteModel, CreateQuoteRequest, UpdateQuoteRequest]:
    if not hasattr(_model, 'Config'):
        class Config:
            allow_population_by_field_name = True
            allow_mutation = True
        _model.Config = Config  # type: ignore
    else:
        setattr(_model.Config, 'allow_population_by_field_name', True)

# Mock database for development (replace with real database in production)
class MockQuoteDatabase:
    def __init__(self):
        self.quotes: Dict[str, QuoteModel] = {}
        self.templates: Dict[str, QuoteTemplateModel] = {}
        self.quote_history: Dict[str, List[Dict[str, Any]]] = {}
        
        # Initialize with some sample templates
        self._initialize_sample_templates()
    
    def _initialize_sample_templates(self):
        """Initialize with sample quote templates"""
        templates = [
            {
                "name": "Basic Bathroom Renovation",
                "category": "Plumbing",
                "description": "Standard bathroom renovation package",
                "labor_rate": 50,
                "trader_id": "default",
                "items": [
                    {"description": "Remove existing bathroom suite", "quantity": 1, "unitPrice": 200},
                    {"description": "Install new toilet", "quantity": 1, "unitPrice": 150},
                    {"description": "Install new basin and taps", "quantity": 1, "unitPrice": 180},
                    {"description": "Install new shower/bath", "quantity": 1, "unitPrice": 300},
                    {"description": "Tiling (per sqm)", "quantity": 15, "unitPrice": 35},
                    {"description": "Plumbing connections", "quantity": 1, "unitPrice": 250}
                ]
            },
            {
                "name": "House Rewiring",
                "category": "Electrical",
                "description": "Full house electrical rewiring",
                "labor_rate": 55,
                "trader_id": "default",
                "items": [
                    {"description": "Consumer unit replacement", "quantity": 1, "unitPrice": 400},
                    {"description": "Socket outlets (per socket)", "quantity": 20, "unitPrice": 25},
                    {"description": "Light fittings (per fitting)", "quantity": 12, "unitPrice": 30},
                    {"description": "Cable and wiring (per meter)", "quantity": 100, "unitPrice": 8},
                    {"description": "Testing and certification", "quantity": 1, "unitPrice": 200}
                ]
            },
            {
                "name": "Kitchen Installation",
                "category": "Carpentry",
                "description": "Complete kitchen fitting service",
                "labor_rate": 48,
                "trader_id": "default",
                "items": [
                    {"description": "Remove existing kitchen", "quantity": 1, "unitPrice": 300},
                    {"description": "Install wall units (per unit)", "quantity": 8, "unitPrice": 45},
                    {"description": "Install base units (per unit)", "quantity": 6, "unitPrice": 55},
                    {"description": "Worktop installation (per meter)", "quantity": 4, "unitPrice": 120},
                    {"description": "Appliance connections", "quantity": 4, "unitPrice": 75}
                ]
            }
        ]
        
        for template_data in templates:
            template = QuoteTemplateModel(**template_data)
            self.templates[template.id] = template

    async def create_quote(self, quote_data: CreateQuoteRequest, trader_id: str) -> QuoteModel:
        """Create a new quote"""
        quote = QuoteModel(
            trader_id=trader_id,
            **quote_data.dict(),
            valid_until=datetime.utcnow() + timedelta(days=quote_data.validity_days)
        )
        
        # Generate quote number
        quote.quote_number = quote.generate_quote_number(trader_id)
        
        # Calculate totals
        quote.calculate_totals()
        
        # Store the quote
        self.quotes[quote.id] = quote
        
        # Initialize history
        self.quote_history[quote.id] = [{
            "action": "created",
            "timestamp": datetime.utcnow().isoformat(),
            "details": "Quote created"
        }]
        
        return quote
    
    async def get_quote(self, quote_id: str, trader_id: str) -> Optional[QuoteModel]:
        """Get a specific quote by ID"""
        quote = self.quotes.get(quote_id)
        if quote and quote.trader_id == trader_id:
            return quote
        return None
    
    async def get_quotes_for_trader(self, trader_id: str, status: Optional[QuoteStatus] = None) -> List[QuoteModel]:
        """Get all quotes for a trader, optionally filtered by status"""
        trader_quotes = [quote for quote in self.quotes.values() if quote.trader_id == trader_id]
        
        if status:
            trader_quotes = [quote for quote in trader_quotes if quote.status == status]
        
        # Sort by creation date, newest first
        return sorted(trader_quotes, key=lambda x: x.created_at, reverse=True)
    
    async def update_quote(self, quote_id: str, trader_id: str, update_data: UpdateQuoteRequest) -> Optional[QuoteModel]:
        """Update an existing quote"""
        quote = await self.get_quote(quote_id, trader_id)
        if not quote:
            return None
        
        # Only allow updates if quote is in draft status
        if quote.status != QuoteStatus.DRAFT:
            raise ValueError("Can only update quotes in draft status")
        
        # Update fields
        update_dict = update_data.dict(exclude_unset=True)
        for field, value in update_dict.items():
            if hasattr(quote, field) and value is not None:
                setattr(quote, field, value)
        
        # Update validity if needed
        if 'validity_days' in update_dict:
            quote.valid_until = datetime.utcnow() + timedelta(days=update_dict['validity_days'])
        
        # Recalculate totals
        quote.calculate_totals()
        quote.updated_at = datetime.utcnow()
        
        # Add to history
        self.quote_history[quote.id].append({
            "action": "updated",
            "timestamp": datetime.utcnow().isoformat(),
            "details": f"Quote updated: {', '.join(update_dict.keys())}"
        })
        
        return quote
    
    async def send_quote(self, quote_id: str, trader_id: str) -> Optional[QuoteModel]:
        """Send a quote to the customer"""
        quote = await self.get_quote(quote_id, trader_id)
        if not quote:
            return None
        
        if quote.status != QuoteStatus.DRAFT:
            raise ValueError("Can only send quotes in draft status")
        
        # Update status and send timestamp
        quote.status = QuoteStatus.SENT
        quote.sent_at = datetime.utcnow()
        quote.updated_at = datetime.utcnow()
        
        # Add to history
        self.quote_history[quote.id].append({
            "action": "sent",
            "timestamp": datetime.utcnow().isoformat(),
            "details": f"Quote sent to {quote.customer_email}"
        })
        
        return quote
    
    async def delete_quote(self, quote_id: str, trader_id: str) -> bool:
        """Delete a quote (only if in draft status)"""
        quote = await self.get_quote(quote_id, trader_id)
        if not quote:
            return False
        
        if quote.status != QuoteStatus.DRAFT:
            raise ValueError("Can only delete quotes in draft status")
        
        del self.quotes[quote_id]
        if quote_id in self.quote_history:
            del self.quote_history[quote_id]
        
        return True
    
    async def get_templates(self, trader_id: str) -> List[QuoteTemplateModel]:
        """Get quote templates for a trader"""
        # Return default templates for now (in production, filter by trader)
        return list(self.templates.values())
    
    async def create_template(self, template_data: dict, trader_id: str) -> QuoteTemplateModel:
        """Create a custom quote template"""
        template = QuoteTemplateModel(**template_data, trader_id=trader_id)
        self.templates[template.id] = template
        return template
    
    async def get_quote_history(self, quote_id: str, trader_id: str) -> List[Dict[str, Any]]:
        """Get quote history"""
        quote = await self.get_quote(quote_id, trader_id)
        if not quote:
            return []
        
        return self.quote_history.get(quote_id, [])
    
    async def get_quote_analytics(self, trader_id: str) -> Dict[str, Any]:
        """Get quote analytics for a trader"""
        trader_quotes = await self.get_quotes_for_trader(trader_id)
        
        total_quotes = len(trader_quotes)
        if total_quotes == 0:
            return {
                "total_quotes": 0,
                "status_breakdown": {},
                "total_value": 0,
                "average_value": 0,
                "conversion_rate": 0
            }
        
        # Status breakdown
        status_counts = {}
        for status in QuoteStatus:
            status_counts[status.value] = len([q for q in trader_quotes if q.status == status])
        
        # Financial metrics
        total_value = sum(quote.total_amount for quote in trader_quotes)
        average_value = total_value / total_quotes if total_quotes > 0 else 0
        
        # Conversion rate
        sent_quotes = len([q for q in trader_quotes if q.status in [QuoteStatus.SENT, QuoteStatus.VIEWED, QuoteStatus.ACCEPTED, QuoteStatus.DECLINED]])
        accepted_quotes = len([q for q in trader_quotes if q.status == QuoteStatus.ACCEPTED])
        conversion_rate = (accepted_quotes / sent_quotes * 100) if sent_quotes > 0 else 0
        
        return {
            "total_quotes": total_quotes,
            "status_breakdown": status_counts,
            "total_value": round(total_value, 2),
            "average_value": round(average_value, 2),
            "conversion_rate": round(conversion_rate, 2)
        }

# Global database instance
quote_db = MockQuoteDatabase()