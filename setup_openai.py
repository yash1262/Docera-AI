#!/usr/bin/env python3
"""
Setup script to configure OpenAI API key for the AI Search Chat application.
"""

import os
import sys

def setup_openai_key():
    print("🤖 AI Search Chat - OpenAI API Key Setup")
    print("=" * 50)
    
    current_key = os.getenv("OPENAI_API_KEY", "")
    if current_key and current_key not in ["demo-key", "your_openai_api_key_here"]:
        print(f"✅ OpenAI API key is already configured")
        print(f"Current key: {current_key[:8]}...{current_key[-4:]}")
        
        update = input("\nWould you like to update it? (y/N): ").lower().strip()
        if update != 'y':
            return
    
    print("\n📝 Please enter your OpenAI API key:")
    print("   You can get one from: https://platform.openai.com/api-keys")
    print("   The key should start with 'sk-'")
    
    api_key = input("\nOpenAI API Key: ").strip()
    
    if not api_key:
        print("❌ No API key provided. Exiting.")
        return
    
    if not api_key.startswith('sk-'):
        print("⚠️  Warning: API key should typically start with 'sk-'")
        confirm = input("Continue anyway? (y/N): ").lower().strip()
        if confirm != 'y':
            return
    
    # Update backend .env file
    env_file = "backend/.env"
    
    try:
        # Read current .env file
        if os.path.exists(env_file):
            with open(env_file, 'r') as f:
                lines = f.readlines()
        else:
            lines = []
        
        # Update or add OPENAI_API_KEY
        updated = False
        for i, line in enumerate(lines):
            if line.startswith('OPENAI_API_KEY='):
                lines[i] = f'OPENAI_API_KEY={api_key}\n'
                updated = True
                break
        
        if not updated:
            lines.append(f'OPENAI_API_KEY={api_key}\n')
        
        # Write back to file
        with open(env_file, 'w') as f:
            f.writelines(lines)
        
        print(f"✅ OpenAI API key saved to {env_file}")
        print("\n🔄 Please restart the backend server to apply changes:")
        print("   1. Stop the current backend (Ctrl+C)")
        print("   2. Run: cd backend && python3 main.py")
        print("\n🎉 Your AI Search Chat will now use real OpenAI responses!")
        
    except Exception as e:
        print(f"❌ Error updating .env file: {e}")
        print(f"Please manually add this line to {env_file}:")
        print(f"OPENAI_API_KEY={api_key}")

if __name__ == "__main__":
    setup_openai_key()