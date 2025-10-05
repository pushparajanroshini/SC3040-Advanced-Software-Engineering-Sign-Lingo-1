#!/usr/bin/env python3
"""
Test script to check if all imports work correctly
"""

def test_imports():
    try:
        print("Testing imports...")
        
        # Test basic imports
        print("Testing basic imports...")
        from fastapi import FastAPI
        from fastapi.middleware.cors import CORSMiddleware
        print("FastAPI imports successful")
        
        # Test config
        print("Testing config...")
        from config import settings
        print(f"Config loaded - Environment: {settings.environment}")
        print(f"Supabase URL: {settings.supabase_url[:20]}..." if settings.supabase_url else "Supabase URL not set")
        print(f"Publishable Key: {'Set' if settings.supabase_publishable_key else 'Not set'}")
        print(f"JWT Secret: {'Set' if settings.supabase_jwt_secret else 'Not set'}")
        
        # Test auth module
        print("Testing auth module...")
        from auth import get_supabase_client, get_current_user
        print("Auth module imports successful")
        
        # Test protected routes
        print("Testing protected routes...")
        from protected_routes import router
        print("Protected routes imports successful")
        
        print("\nAll imports successful!")
        return True
        
    except Exception as e:
        print(f"\nImport error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_imports()
    exit(0 if success else 1)
