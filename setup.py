#!/usr/bin/env python3
"""
Setup script for ASX Real-Time Analytics Dashboard
Automates the initial project setup process
"""

import os
import sys
import subprocess
import shutil
from pathlib import Path

def run_command(command, cwd=None):
    """Run a command and return success status"""
    try:
        result = subprocess.run(
            command, 
            shell=True, 
            cwd=cwd, 
            capture_output=True, 
            text=True,
            check=True
        )
        return True, result.stdout
    except subprocess.CalledProcessError as e:
        return False, e.stderr

def check_prerequisites():
    """Check if required software is installed"""
    print("🔍 Checking prerequisites...")
    
    checks = [
        ("python", "python --version"),
        ("node", "node --version"),
        ("npm", "npm --version"),
        ("docker", "docker --version"),
        ("git", "git --version")
    ]
    
    all_good = True
    for name, command in checks:
        success, output = run_command(command)
        if success:
            version = output.strip().split()[-1] if output else "unknown"
            print(f"  ✓ {name}: {version}")
        else:
            print(f"  ✗ {name}: not found")
            all_good = False
    
    return all_good

def setup_backend():
    """Set up the Python backend"""
    print("\n🐍 Setting up Python backend...")
    
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print("  ✗ Backend directory not found")
        return False
    
    # Create virtual environment
    print("  📦 Creating virtual environment...")
    success, _ = run_command("python -m venv venv", cwd=backend_dir)
    if not success:
        print("  ✗ Failed to create virtual environment")
        return False
    
    # Determine activation script path
    if sys.platform == "win32":
        activate_script = backend_dir / "venv" / "Scripts" / "activate"
        pip_command = str(backend_dir / "venv" / "Scripts" / "pip")
    else:
        activate_script = backend_dir / "venv" / "bin" / "activate"
        pip_command = str(backend_dir / "venv" / "bin" / "pip")
    
    # Install dependencies
    print("  📚 Installing Python dependencies...")
    success, output = run_command(f"{pip_command} install -r requirements.txt", cwd=backend_dir)
    if not success:
        print(f"  ✗ Failed to install dependencies: {output}")
        return False
    
    # Copy environment file
    env_example = backend_dir / ".env.example"
    env_file = backend_dir / ".env"
    
    if env_example.exists() and not env_file.exists():
        print("  ⚙️ Creating environment configuration...")
        shutil.copy(env_example, env_file)
        print(f"  📝 Please edit {env_file} with your configuration")
    
    print("  ✓ Backend setup complete")
    return True

def setup_frontend():
    """Set up the React frontend"""
    print("\n⚛️ Setting up React frontend...")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("  ✗ Frontend directory not found")
        return False
    
    # Install dependencies
    print("  📦 Installing Node.js dependencies...")
    success, output = run_command("npm install", cwd=frontend_dir)
    if not success:
        print(f"  ✗ Failed to install dependencies: {output}")
        return False
    
    # Copy environment file
    env_example = frontend_dir / ".env.example"
    env_file = frontend_dir / ".env"
    
    if env_example.exists() and not env_file.exists():
        print("  ⚙️ Creating environment configuration...")
        shutil.copy(env_example, env_file)
        print(f"  📝 Please edit {env_file} with your configuration")
    
    print("  ✓ Frontend setup complete")
    return True

def setup_docker():
    """Set up Docker services"""
    print("\n🐳 Setting up Docker services...")
    
    # Check if docker-compose.yml exists
    compose_file = Path("docker-compose.yml")
    if not compose_file.exists():
        print("  ✗ docker-compose.yml not found")
        return False
    
    # Start Docker services
    print("  🚀 Starting Redis service...")
    success, output = run_command("docker-compose up -d")
    if not success:
        print(f"  ✗ Failed to start Docker services: {output}")
        return False
    
    print("  ✓ Docker services started")
    return True

def create_startup_scripts():
    """Create convenient startup scripts"""
    print("\n📜 Creating startup scripts...")
    
    # Backend startup script
    if sys.platform == "win32":
        backend_script_content = """@echo off
echo Starting ASX Analytics Backend...
cd backend
call venv\\Scripts\\activate
python -m app.main
pause
"""
        with open("start_backend.bat", "w") as f:
            f.write(backend_script_content)
        
        frontend_script_content = """@echo off
echo Starting ASX Analytics Frontend...
cd frontend
npm start
pause
"""
        with open("start_frontend.bat", "w") as f:
            f.write(frontend_script_content)
        
        print("  ✓ Created start_backend.bat and start_frontend.bat")
    else:
        backend_script_content = """#!/bin/bash
echo "Starting ASX Analytics Backend..."
cd backend
source venv/bin/activate
python -m app.main
"""
        with open("start_backend.sh", "w") as f:
            f.write(backend_script_content)
        os.chmod("start_backend.sh", 0o755)
        
        frontend_script_content = """#!/bin/bash
echo "Starting ASX Analytics Frontend..."
cd frontend
npm start
"""
        with open("start_frontend.sh", "w") as f:
            f.write(frontend_script_content)
        os.chmod("start_frontend.sh", 0o755)
        
        print("  ✓ Created start_backend.sh and start_frontend.sh")
    
    return True

def print_next_steps():
    """Print instructions for next steps"""
    print("\n🎉 Setup complete! Next steps:")
    print("\n1. Configure your environment files:")
    print("   - Edit backend/.env with your API keys")
    print("   - Edit frontend/.env if needed")
    print("\n2. Start the services:")
    
    if sys.platform == "win32":
        print("   - Run: start_backend.bat")
        print("   - Run: start_frontend.bat")
    else:
        print("   - Run: ./start_backend.sh")
        print("   - Run: ./start_frontend.sh")
    
    print("\n3. Access the application:")
    print("   - Frontend: http://localhost:3000")
    print("   - Backend API: http://localhost:8000")
    print("   - API docs: http://localhost:8000/docs")
    print("\n4. Test the setup:")
    print("   - Run: cd backend && python test_api.py")
    print("\n📚 See README.md for detailed documentation")

def main():
    """Main setup function"""
    print("🚀 ASX Real-Time Analytics Dashboard Setup")
    print("==========================================")
    
    # Check prerequisites
    if not check_prerequisites():
        print("\n❌ Please install missing prerequisites and try again")
        return False
    
    # Setup components
    success = True
    success &= setup_backend()
    success &= setup_frontend()
    success &= setup_docker()
    success &= create_startup_scripts()
    
    if success:
        print_next_steps()
        return True
    else:
        print("\n❌ Setup encountered errors. Please check the output above.")
        return False

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n⏹️ Setup cancelled by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n💥 Unexpected error: {e}")
        sys.exit(1)