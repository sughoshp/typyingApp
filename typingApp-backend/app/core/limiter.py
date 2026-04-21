from slowapi import Limiter
from slowapi.util import get_remote_address
import os

def custom_key_func(request):
    # If you have a static IP at home/office, you can bypass
    # Or bypass for local development
    if os.getenv("ENV") == "development":
        return "unlimited" 
    return get_remote_address(request)

limiter = Limiter(key_func=custom_key_func)