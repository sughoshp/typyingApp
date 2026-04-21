from fastapi import FastAPI
from app.core.database import init_db
from app.core.limiter import limiter  # Import from new location
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.api.v1 import auth, typingtests, typingContent # We'll create this next
from fastapi.middleware.cors import CORSMiddleware
import logging

logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Typing Speed Platform API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://172.26.192.1:3000",
    "http://typing-frontend:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True, # THIS MUST BE TRUE
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await init_db()
    print("🚀 MongoDB Connected Successfully via Beanie")

# Include our routes
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(typingtests.router, prefix="/api/v1/tests", tags=["Typing Tests"])
app.include_router(typingContent.router, prefix="/api/v1/content", tags=["Typing Content"])

@app.get("/")
def read_root():
    return {"status": "Online", "message": "Typing API is running"}