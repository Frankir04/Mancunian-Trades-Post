from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel, EmailStr, Field, validator
from typing import List, Optional, Dict, Any, Union
from datetime import datetime, timedelta
from enum import Enum
from decimal import Decimal
import logging
import uuid

router = APIRouter(prefix="/api/insurance", tags=["insurance"])
logger = logging.getLogger(__name__)

# Pydantic Models
class InsuranceType(str, Enum):
    LIABILITY = "liability"
    TOOLS = "tools"
    VEHICLE = "vehicle"
    PROPERTY = "property"
    INCOME = "income"

class InsuranceProvider(str, Enum):
    SIMPLY_BUSINESS = "simply_business"
    PROTECTIVITY = "protectivity"
    ADMIRAL = "admiral"
    ZURICH = "zurich"
    LEGAL_GENERAL = "legal_general"
    HISCOX = "hiscox"

class PolicyStatus(str, Enum):
    QUOTE = "quote"
    ACTIVE = "active"
    PENDING = "pending"
    CANCELED = "canceled"
    EXPIRED = "expired"

class InsuranceProduct(BaseModel):
    id: str
    name: str
    provider: InsuranceProvider
    type: InsuranceType
    monthly_price: Decimal
    annual_price: Decimal
    commission_rate: float = Field(..., ge=0.0, le=1.0, description="Commission as decimal (0.25 = 25%)")
    coverage_amount: str
    coverage_description: str
    features: List[str]
    target_trades: List[str]
    claims_process: str
    fca_regulated: bool = True
    rating: float = Field(..., ge=1.0, le=5.0)
    underwriting_questions: Optional[List[str]] = []
    policy_documents_url: Optional[str] = None

class QuoteRequest(BaseModel):
    trader_id: str
    products: List[str] = Field(..., description="List of product IDs")
    business_info: Dict[str, Any]
    contact_info: Dict[str, Any]
    coverage_requirements: Optional[Dict[str, Any]] = {}

class PolicyApplication(BaseModel):
    trader_id: str
    product_id: str
    quote_id: str
    application_data: Dict[str, Any]
    payment_method: str
    start_date: Optional[datetime] = None
    
    @validator('start_date', pre=True, always=True)
    def set_start_date(cls, v):
        return v or datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

class PolicyResponse(BaseModel):
    policy_id: str
    trader_id: str
    product: InsuranceProduct
    status: PolicyStatus
    premium: Decimal
    commission_earned: Decimal
    start_date: datetime
    end_date: datetime
    policy_number: str
    documents: List[Dict[str, str]]

class CommissionPayment(BaseModel):
    trader_id: str
    policy_id: str
    amount: Decimal
    payment_date: datetime
    payment_method: str
    reference: str

# Insurance Products Database
INSURANCE_PRODUCTS = {
    "public-liability-standard": InsuranceProduct(
        id="public-liability-standard",
        name="Public Liability Insurance",
        provider=InsuranceProvider.SIMPLY_BUSINESS,
        type=InsuranceType.LIABILITY,
        monthly_price=Decimal("12.00"),
        annual_price=Decimal("120.00"),
        commission_rate=0.25,  # 25%
        coverage_amount="£1M - £6M",
        coverage_description="Comprehensive public liability protection for trade businesses",
        features=[
            "£1M to £6M public liability coverage",
            "24/7 claims helpline", 
            "Legal expenses cover up to £100k",
            "Property damage protection",
            "Personal injury claims coverage",
            "Product liability included",
            "Retroactive cover available",
            "No excess on most claims"
        ],
        target_trades=["Plumbers", "Electricians", "Builders", "Decorators", "All Trades"],
        claims_process="24-hour claim reporting, dedicated claims team, average settlement 7-14 days",
        rating=4.8,
        underwriting_questions=[
            "What trade activities do you perform?",
            "How many years trading experience do you have?",
            "Have you had any claims in the last 5 years?",
            "What is your annual turnover?",
            "Do you employ any staff?"
        ]
    ),
    
    "tools-equipment-cover": InsuranceProduct(
        id="tools-equipment-cover",
        name="Tools & Equipment Insurance",
        provider=InsuranceProvider.PROTECTIVITY,
        type=InsuranceType.TOOLS,
        monthly_price=Decimal("8.00"),
        annual_price=Decimal("85.00"),
        commission_rate=0.30,  # 30%
        coverage_amount="Up to £15,000",
        coverage_description="Complete protection for trade tools and equipment",
        features=[
            "Tools covered up to £15,000",
            "Theft from vehicle or premises",
            "Accidental damage coverage",
            "New for old replacement",
            "Worldwide coverage included",
            "No excess on claims under £500",
            "Hired-in plant coverage",
            "Mobile phone protection"
        ],
        target_trades=["Carpenters", "Electricians", "Plumbers", "Mechanics", "Roofers"],
        claims_process="Online claims portal, photo evidence accepted, replacement within 48 hours",
        rating=4.6,
        underwriting_questions=[
            "What is the total value of your tools?",
            "Where do you store your tools overnight?",
            "Do you have any high-value individual items over £1,000?",
            "Have you had any tool theft in the last 3 years?"
        ]
    ),

    "commercial-vehicle": InsuranceProduct(
        id="commercial-vehicle",
        name="Commercial Vehicle Insurance", 
        provider=InsuranceProvider.ADMIRAL,
        type=InsuranceType.VEHICLE,
        monthly_price=Decimal("45.00"),
        annual_price=Decimal("480.00"),
        commission_rate=0.20,  # 20%
        coverage_amount="Comprehensive",
        coverage_description="Full commercial vehicle protection for trade professionals",
        features=[
            "Comprehensive commercial cover",
            "Goods in transit up to £5,000",
            "Business use classification",
            "Breakdown recovery included",
            "Windscreen cover (no excess)",
            "Legal protection included",
            "Multi-vehicle discounts",
            "Fleet management available"
        ],
        target_trades=["All trades with vehicles", "Delivery services", "Mobile traders"],
        claims_process="Approved repairers network, courtesy vehicle provided, glass replacement same day",
        rating=4.4,
        underwriting_questions=[
            "What type of vehicle do you drive for business?",
            "How many years no claims do you have?",
            "What is the vehicle registration and value?",
            "How many miles per year do you drive for business?",
            "Where is the vehicle parked overnight?"
        ]
    ),

    "employers-liability": InsuranceProduct(
        id="employers-liability",
        name="Employers Liability Insurance",
        provider=InsuranceProvider.ZURICH,
        type=InsuranceType.LIABILITY,
        monthly_price=Decimal("15.00"),
        annual_price=Decimal("160.00"),
        commission_rate=0.22,  # 22%
        coverage_amount="£10M",
        coverage_description="Legally required protection for businesses with employees",
        features=[
            "Legally required £10M coverage",
            "Employee injury protection",
            "Disease claims coverage",
            "Legal defense costs included",
            "Temporary worker coverage",
            "Work experience cover",
            "Worldwide territorial limits",
            "Automatic policy updates"
        ],
        target_trades=["Any business with employees", "Subcontractors", "Apprenticeship schemes"],
        claims_process="Dedicated EL claims team, injury rehabilitation support, legal representation",
        rating=4.7,
        underwriting_questions=[
            "How many employees do you have?",
            "What work do your employees perform?",
            "Do you use subcontractors?",
            "Have you had any employee injury claims?",
            "What safety training do you provide?"
        ]
    ),

    "income-protection": InsuranceProduct(
        id="income-protection", 
        name="Income Protection Insurance",
        provider=InsuranceProvider.LEGAL_GENERAL,
        type=InsuranceType.INCOME,
        monthly_price=Decimal("25.00"),
        annual_price=Decimal("280.00"),
        commission_rate=0.35,  # 35%
        coverage_amount="Up to £2,500/month",
        coverage_description="Financial protection if you cannot work due to illness or injury",
        features=[
            "Income replacement up to £2,500/month",
            "Accident and sickness cover",
            "Long-term disability protection",
            "Rehabilitation support included",
            "Partial benefit payments",
            "Guaranteed premium rates",
            "Own occupation definition",
            "Return to work support"
        ],
        target_trades=["Self-employed traders", "Sole traders", "Business owners"],
        claims_process="Medical assessment, ongoing support, rehabilitation services, return to work planning",
        rating=4.5,
        underwriting_questions=[
            "What is your current annual income?",
            "Do you have any existing health conditions?",
            "Have you been off work sick in the last 2 years?",
            "Do you smoke?",
            "What is your age and occupation?"
        ]
    ),

    "professional-indemnity": InsuranceProduct(
        id="professional-indemnity",
        name="Professional Indemnity Insurance",
        provider=InsuranceProvider.HISCOX,
        type=InsuranceType.LIABILITY,
        monthly_price=Decimal("18.00"),
        annual_price=Decimal("195.00"),
        commission_rate=0.28,  # 28%
        coverage_amount="£250k - £2M",
        coverage_description="Protection against professional negligence claims",
        features=[
            "Professional negligence protection",
            "Errors and omissions cover",
            "Legal defense costs included", 
            "Regulatory investigation support",
            "Reputation management",
            "Data protection liability",
            "Cyber liability included",
            "Worldwide territorial cover"
        ],
        target_trades=["Consultants", "Architects", "Engineers", "Surveyors", "Design professionals"],
        claims_process="Specialist PI claims handlers, legal expert network, reputation management support",
        rating=4.9,
        underwriting_questions=[
            "What professional services do you provide?",
            "What is your annual fee income?",
            "Do you have any professional qualifications?",
            "Have you had any professional negligence claims?",
            "Do you provide advice or design services?"
        ]
    )
}

@router.get("/products", response_model=Dict[str, InsuranceProduct])
async def get_insurance_products(
    type_filter: Optional[InsuranceType] = None,
    provider_filter: Optional[InsuranceProvider] = None
):
    """Get all available insurance products with optional filtering"""
    products = INSURANCE_PRODUCTS.copy()
    
    if type_filter:
        products = {k: v for k, v in products.items() if v.type == type_filter}
    
    if provider_filter:
        products = {k: v for k, v in products.items() if v.provider == provider_filter}
    
    return products

@router.get("/products/{product_id}", response_model=InsuranceProduct)
async def get_insurance_product(product_id: str):
    """Get detailed information about a specific insurance product"""
    if product_id not in INSURANCE_PRODUCTS:
        raise HTTPException(status_code=404, detail="Insurance product not found")
    
    return INSURANCE_PRODUCTS[product_id]

@router.post("/quote", response_model=Dict[str, Any])
async def create_insurance_quote(request: QuoteRequest):
    """Create a quote for selected insurance products"""
    try:
        quotes = []
        total_monthly = Decimal("0.00")
        total_annual = Decimal("0.00") 
        total_commission = Decimal("0.00")

        for product_id in request.products:
            if product_id not in INSURANCE_PRODUCTS:
                raise HTTPException(status_code=400, detail=f"Invalid product ID: {product_id}")
            
            product = INSURANCE_PRODUCTS[product_id]
            
            # Calculate personalized pricing (implement risk assessment logic)
            base_monthly = product.monthly_price
            base_annual = product.annual_price
            
            # Apply risk factors based on business info (simplified example)
            risk_multiplier = calculate_risk_multiplier(product, request.business_info)
            
            monthly_premium = base_monthly * Decimal(str(risk_multiplier))
            annual_premium = base_annual * Decimal(str(risk_multiplier))
            commission = annual_premium * Decimal(str(product.commission_rate))
            
            quote_data = {
                "product_id": product_id,
                "product_name": product.name,
                "provider": product.provider.value,
                "monthly_premium": monthly_premium,
                "annual_premium": annual_premium,
                "commission_amount": commission,
                "coverage": product.coverage_amount,
                "features": product.features,
                "valid_until": (datetime.utcnow() + timedelta(days=30)).isoformat()
            }
            
            quotes.append(quote_data)
            total_monthly += monthly_premium
            total_annual += annual_premium
            total_commission += commission

        # Generate quote ID
        quote_id = str(uuid.uuid4())
        
        # Store quote in database (implement your database logic)
        quote_summary = {
            "quote_id": quote_id,
            "trader_id": request.trader_id,
            "products": quotes,
            "total_monthly_premium": total_monthly,
            "total_annual_premium": total_annual,
            "total_annual_commission": total_commission,
            "monthly_cashback": round(total_commission / 12, 2),
            "net_monthly_cost": total_monthly - (total_commission / 12),
            "created_at": datetime.utcnow().isoformat(),
            "valid_until": (datetime.utcnow() + timedelta(days=30)).isoformat(),
            "status": "active"
        }
        
        # Save quote to database
        save_quote_to_db(quote_summary)

        return quote_summary

    except Exception as e:
        logger.error(f"Error creating insurance quote: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/apply", response_model=Dict[str, Any])
async def apply_for_policy(
    application: PolicyApplication,
    background_tasks: BackgroundTasks
):
    """Apply for an insurance policy"""
    try:
        # Validate quote exists and is still valid
        quote = get_quote_from_db(application.quote_id)
        if not quote:
            raise HTTPException(status_code=404, detail="Quote not found")
        
        if datetime.fromisoformat(quote["valid_until"]) < datetime.utcnow():
            raise HTTPException(status_code=400, detail="Quote has expired")

        # Get product details
        if application.product_id not in INSURANCE_PRODUCTS:
            raise HTTPException(status_code=400, detail="Invalid product ID")
        
        product = INSURANCE_PRODUCTS[application.product_id]
        
        # Generate policy details
        policy_id = str(uuid.uuid4())
        policy_number = f"{product.provider.value.upper()}-{datetime.utcnow().strftime('%Y%m%d')}-{policy_id[:8].upper()}"
        
        # Calculate dates
        start_date = application.start_date
        end_date = start_date + timedelta(days=365)
        
        # Find product quote from quote data
        product_quote = next((q for q in quote["products"] if q["product_id"] == application.product_id), None)
        if not product_quote:
            raise HTTPException(status_code=400, detail="Product not found in quote")
        
        annual_premium = Decimal(str(product_quote["annual_premium"]))
        commission_earned = Decimal(str(product_quote["commission_amount"]))
        
        # Create policy record
        policy_data = {
            "policy_id": policy_id,
            "trader_id": application.trader_id,
            "product_id": application.product_id,
            "quote_id": application.quote_id,
            "policy_number": policy_number,
            "provider": product.provider.value,
            "status": PolicyStatus.PENDING.value,
            "annual_premium": annual_premium,
            "commission_earned": commission_earned,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "application_data": application.application_data,
            "created_at": datetime.utcnow().isoformat()
        }

        # Save to database
        save_policy_to_db(policy_data)

        # Submit application to insurance provider (implement API integration)
        background_tasks.add_task(submit_application_to_provider, policy_data, product)
        
        # Send confirmation email
        background_tasks.add_task(send_application_confirmation_email, application.trader_id, policy_data)

        return {
            "policy_id": policy_id,
            "policy_number": policy_number,
            "status": PolicyStatus.PENDING.value,
            "message": "Application submitted successfully. You will receive confirmation within 24-48 hours.",
            "premium": annual_premium,
            "commission_earned": commission_earned,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        }

    except Exception as e:
        logger.error(f"Error processing policy application: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/policies/{trader_id}", response_model=List[PolicyResponse])
async def get_trader_policies(trader_id: str):
    """Get all policies for a trader"""
    try:
        # Get policies from database
        policies = get_trader_policies_from_db(trader_id)
        
        response_policies = []
        for policy in policies:
            product = INSURANCE_PRODUCTS[policy["product_id"]]
            
            policy_response = PolicyResponse(
                policy_id=policy["policy_id"],
                trader_id=policy["trader_id"],
                product=product,
                status=PolicyStatus(policy["status"]),
                premium=Decimal(str(policy["annual_premium"])),
                commission_earned=Decimal(str(policy["commission_earned"])),
                start_date=datetime.fromisoformat(policy["start_date"]),
                end_date=datetime.fromisoformat(policy["end_date"]),
                policy_number=policy["policy_number"],
                documents=policy.get("documents", [])
            )
            response_policies.append(policy_response)
        
        return response_policies

    except Exception as e:
        logger.error(f"Error retrieving trader policies: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/commission/{trader_id}", response_model=Dict[str, Any])
async def get_commission_summary(trader_id: str):
    """Get commission summary for a trader"""
    try:
        # Get commission data from database
        commissions = get_trader_commissions_from_db(trader_id)
        
        total_earned = sum(Decimal(str(c["amount"])) for c in commissions)
        total_pending = sum(Decimal(str(c["amount"])) for c in commissions if c["status"] == "pending")
        total_paid = sum(Decimal(str(c["amount"])) for c in commissions if c["status"] == "paid")
        
        return {
            "trader_id": trader_id,
            "total_earned": total_earned,
            "total_pending": total_pending,
            "total_paid": total_paid,
            "monthly_reduction": round(total_earned / 12, 2),
            "commissions": commissions
        }

    except Exception as e:
        logger.error(f"Error retrieving commission summary: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/cancel/{policy_id}")
async def cancel_policy(
    policy_id: str,
    trader_id: str,
    reason: Optional[str] = None
):
    """Cancel an insurance policy"""
    try:
        # Get policy from database
        policy = get_policy_from_db(policy_id)
        if not policy:
            raise HTTPException(status_code=404, detail="Policy not found")
        
        if policy["trader_id"] != trader_id:
            raise HTTPException(status_code=403, detail="Unauthorized")
        
        # Calculate cancellation details
        start_date = datetime.fromisoformat(policy["start_date"])
        cancellation_date = datetime.utcnow()
        days_elapsed = (cancellation_date - start_date).days
        
        # Calculate refund (simplified - implement provider-specific logic)
        annual_premium = Decimal(str(policy["annual_premium"]))
        daily_rate = annual_premium / 365
        used_premium = daily_rate * days_elapsed
        refund_amount = annual_premium - used_premium
        
        # Update policy status
        update_policy_in_db(policy_id, {
            "status": PolicyStatus.CANCELED.value,
            "canceled_at": cancellation_date.isoformat(),
            "cancellation_reason": reason,
            "refund_amount": str(refund_amount)
        })

        return {
            "message": "Policy canceled successfully",
            "policy_id": policy_id,
            "cancellation_date": cancellation_date.isoformat(),
            "refund_amount": refund_amount,
            "processing_time": "5-10 business days"
        }

    except Exception as e:
        logger.error(f"Error canceling policy: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

# Helper Functions
def calculate_risk_multiplier(product: InsuranceProduct, business_info: Dict[str, Any]) -> float:
    """Calculate risk multiplier based on business information"""
    # Simplified risk calculation - implement sophisticated risk assessment
    base_multiplier = 1.0
    
    # Example risk factors
    years_experience = business_info.get("years_experience", 0)
    if years_experience < 2:
        base_multiplier += 0.2
    elif years_experience > 10:
        base_multiplier -= 0.1
    
    claims_history = business_info.get("previous_claims", 0)
    if claims_history > 0:
        base_multiplier += 0.1 * claims_history
    
    return max(0.8, min(2.0, base_multiplier))  # Cap between 80%-200% of base rate

def save_quote_to_db(quote_data: Dict[str, Any]) -> None:
    """Save quote to database"""
    # Implement database save logic
    pass

def get_quote_from_db(quote_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve quote from database"""
    # Implement database retrieval logic
    pass

def save_policy_to_db(policy_data: Dict[str, Any]) -> None:
    """Save policy to database"""
    # Implement database save logic
    pass

def get_policy_from_db(policy_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve policy from database"""
    # Implement database retrieval logic
    pass

def update_policy_in_db(policy_id: str, updates: Dict[str, Any]) -> None:
    """Update policy in database"""
    # Implement database update logic
    pass

def get_trader_policies_from_db(trader_id: str) -> List[Dict[str, Any]]:
    """Get all policies for a trader from database"""
    # Implement database query logic
    return []

def get_trader_commissions_from_db(trader_id: str) -> List[Dict[str, Any]]:
    """Get commission history for a trader"""
    # Implement database query logic
    return []

async def submit_application_to_provider(policy_data: Dict[str, Any], product: InsuranceProduct):
    """Submit application to insurance provider API"""
    # Implement provider API integration
    pass

async def send_application_confirmation_email(trader_id: str, policy_data: Dict[str, Any]):
    """Send confirmation email to trader"""
    # Implement email sending logic
    pass