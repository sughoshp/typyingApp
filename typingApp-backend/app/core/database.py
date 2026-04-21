import os
import asyncio
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models.test_results import TestResult
from app.models.users import User
from app.models.typingContent import TypingContent
from app.models.otpmodel import OTP

logger = logging.getLogger(__name__)

async def init_db():
    # Fallback for local dev if env isn't loaded
    mongo_url = os.getenv("MONGODB_URL", "mongodb://admin:password123@typing-platform-db:27017")
    db_name = "typing_platform"
    
    max_retries = 5
    for attempt in range(1, max_retries + 1):
        try:
            logger.info(f"Connecting to MongoDB (Attempt {attempt}/{max_retries})...")
            client = AsyncIOMotorClient(mongo_url)
            
            # This 'ping' check ensures the DB is actually reachable
            await client.admin.command('ping')
            
            # Initialize Beanie with your document models
            await init_beanie(
                database=client[db_name],
                document_models=[
                    User,
                    TestResult,
                    TypingContent,
                    OTP,
                ]
            )
            logger.info("🚀 MongoDB Connected Successfully via Beanie")
            return # Exit loop on success
            
        except Exception as e:
            logger.error(f"❌ Database connection failed: {e}")
            if attempt < max_retries:
                wait_time = 5
                logger.info(f"Retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
            else:
                logger.critical("Could not connect to MongoDB after multiple attempts. Shutting down.")
                raise e