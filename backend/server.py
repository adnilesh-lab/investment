from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic models
class FamilyMember(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    relationship: str
    birth_date: Optional[str] = None
    age: Optional[int] = None
    pan_number: Optional[str] = None
    photo_url: Optional[str] = None
    address: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    occupation: Optional[str] = None
    additional_info: Optional[Dict[str, Any]] = {}
    created_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Config:
        populate_by_name = True

class FamilyMemberCreate(BaseModel):
    name: str
    relationship: str
    birth_date: Optional[str] = None
    age: Optional[int] = None
    pan_number: Optional[str] = None
    photo_url: Optional[str] = None
    address: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    occupation: Optional[str] = None
    additional_info: Optional[Dict[str, Any]] = {}

class Investment(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    member_id: str
    investment_name: str
    issued_by: str
    investment_type: str
    purchase_amount: float
    purchase_date: Optional[str] = None
    interest_rate: Optional[float] = None
    maturity_date: Optional[str] = None
    interest_date: Optional[str] = None
    contact_number: Optional[str] = None
    other_details: Optional[str] = None
    additional_fields: Optional[Dict[str, Any]] = {}
    created_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Config:
        populate_by_name = True

class InvestmentCreate(BaseModel):
    member_id: str
    investment_name: str
    issued_by: str
    investment_type: str
    purchase_amount: float
    purchase_date: Optional[str] = None
    interest_rate: Optional[float] = None
    maturity_date: Optional[str] = None
    interest_date: Optional[str] = None
    contact_number: Optional[str] = None
    other_details: Optional[str] = None
    additional_fields: Optional[Dict[str, Any]] = {}

# Family Member Routes
@api_router.post("/family-members", response_model=FamilyMember)
async def create_family_member(member: FamilyMemberCreate):
    member_dict = member.dict()
    member_dict["id"] = str(uuid.uuid4())
    member_dict["created_date"] = datetime.now(timezone.utc)
    await db.family_members.insert_one(member_dict)
    created_member = await db.family_members.find_one({"id": member_dict["id"]})
    return FamilyMember(**created_member)

@api_router.get("/family-members", response_model=List[FamilyMember])
async def get_family_members():
    members = await db.family_members.find().to_list(100)
    return [FamilyMember(**member) for member in members]

@api_router.get("/family-members/{member_id}", response_model=FamilyMember)
async def get_family_member(member_id: str):
    member = await db.family_members.find_one({"id": member_id})
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    
    return FamilyMember(**member)

@api_router.put("/family-members/{member_id}", response_model=FamilyMember)
async def update_family_member(member_id: str, member: FamilyMemberCreate):
    member_dict = member.dict()
    result = await db.family_members.update_one(
        {"id": member_id},
        {"$set": member_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Family member not found")
    
    updated_member = await db.family_members.find_one({"id": member_id})
    return FamilyMember(**updated_member)

@api_router.delete("/family-members/{member_id}")
async def delete_family_member(member_id: str):
    try:
        # Delete member's investments first
        investments_deleted = await db.investments.delete_many({"member_id": member_id})
        print(f"Deleted {investments_deleted.deleted_count} investments for member {member_id}")
        
        # Try to delete the member using both possible ID fields
        result = await db.family_members.delete_one({"id": member_id})
        if result.deleted_count == 0:
            # Try with _id field if id field didn't work
            result = await db.family_members.delete_one({"_id": member_id})
        
        if result.deleted_count == 0:
            print(f"Member {member_id} not found in database")
            raise HTTPException(status_code=404, detail="Family member not found")
        
        print(f"Successfully deleted member {member_id}")
        return {"message": "Family member deleted successfully"}
    
    except Exception as e:
        print(f"Error deleting member {member_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete family member")

# Investment Routes
@api_router.post("/investments", response_model=Investment)
async def create_investment(investment: InvestmentCreate):
    # Verify member exists
    member = await db.family_members.find_one({"id": investment.member_id})
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    
    investment_dict = investment.dict()
    investment_dict["id"] = str(uuid.uuid4())
    investment_dict["created_date"] = datetime.now(timezone.utc)
    await db.investments.insert_one(investment_dict)
    created_investment = await db.investments.find_one({"id": investment_dict["id"]})
    return Investment(**created_investment)

@api_router.get("/investments", response_model=List[Investment])
async def get_investments(member_id: Optional[str] = None, investment_type: Optional[str] = None):
    query = {}
    if member_id:
        query["member_id"] = member_id
    if investment_type:
        query["investment_type"] = investment_type
    
    investments = await db.investments.find(query).to_list(1000)
    return [Investment(**investment) for investment in investments]

@api_router.get("/investments/{investment_id}", response_model=Investment)
async def get_investment(investment_id: str):
    investment = await db.investments.find_one({"id": investment_id})
    if not investment:
        raise HTTPException(status_code=404, detail="Investment not found")
    
    return Investment(**investment)

@api_router.put("/investments/{investment_id}", response_model=Investment)
async def update_investment(investment_id: str, investment: InvestmentCreate):
    # Verify member exists
    member = await db.family_members.find_one({"id": investment.member_id})
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    
    investment_dict = investment.dict()
    result = await db.investments.update_one(
        {"id": investment_id},
        {"$set": investment_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Investment not found")
    
    updated_investment = await db.investments.find_one({"id": investment_id})
    return Investment(**updated_investment)

@api_router.delete("/investments/{investment_id}")
async def delete_investment(investment_id: str):
    result = await db.investments.delete_one({"id": investment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Investment not found")
    
    return {"message": "Investment deleted successfully"}

# Dashboard Stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    members_count = await db.family_members.count_documents({})
    total_investments = await db.investments.count_documents({})
    
    # Get investment breakdown by type
    pipeline = [
        {"$group": {
            "_id": "$investment_type",
            "count": {"$sum": 1},
            "total_amount": {"$sum": "$purchase_amount"}
        }}
    ]
    type_breakdown = await db.investments.aggregate(pipeline).to_list(100)
    
    # Get member-wise breakdown
    member_pipeline = [
        {"$group": {
            "_id": "$member_id",
            "count": {"$sum": 1},
            "total_amount": {"$sum": "$purchase_amount"}
        }}
    ]
    member_breakdown = await db.investments.aggregate(member_pipeline).to_list(100)
    
    # Get member names for the breakdown
    member_details = {}
    for item in member_breakdown:
        member = await db.family_members.find_one({"id": item["_id"]})
        if member:
            member_details[item["_id"]] = {
                "name": member["name"],
                "count": item["count"],
                "total_amount": item["total_amount"]
            }
    
    total_portfolio_value = sum(item["total_amount"] for item in type_breakdown)
    
    return {
        "members_count": members_count,
        "total_investments": total_investments,
        "total_portfolio_value": total_portfolio_value,
        "investment_type_breakdown": type_breakdown,
        "member_breakdown": member_details
    }

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "Family Investment Tracker API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()