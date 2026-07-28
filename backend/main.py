import os
import sys
import logging
from dotenv import load_dotenv

# Load environment variables from the root .env file
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(root_dir, '.env'))
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict

# Configure basic logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Environment Validation
REQUIRED_ENV_VARS = ["GROQ_API_KEY"]
missing_vars = [var for var in REQUIRED_ENV_VARS if not os.getenv(var)]
if missing_vars:
    logger.error(f"CRITICAL ERROR: Missing required environment variables: {', '.join(missing_vars)}")
    logger.error("Please add them to your .env file before running the application.")
    # Exiting cleanly instead of crashing silently later
    # sys.exit(1)


# Add the parent directory to the path so we can import from agents
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from agents.crew_manager import run_audit_crew, remediate_finding

app = FastAPI(
    title="Cloud-Ops Auto-Pilot API",
    description="Backend API for managing cloud infrastructure audits with Multi-Agent system.",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production (e.g., ["http://localhost:3000"])
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AuditRequest(BaseModel):
    inventory_data: Dict[str, Any]
    security_policies: Dict[str, Any]

@app.get("/")
def read_root():
    return {"message": "Welcome to Cloud-Ops Auto-Pilot API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/api/audit")
def perform_audit(request: AuditRequest):
    try:
        # Trigger the crew_manager.py logic
        audit_report = run_audit_crew(
            inventory_data=request.inventory_data,
            security_policies=request.security_policies
        )
        return {"report": audit_report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class RemediateRequest(BaseModel):
    resource_id: str

@app.post("/api/remediate")
def auto_remediate(request: RemediateRequest):
    try:
        result = remediate_finding(request.resource_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

