"""
Script to fix imports across the codebase
Updates import statements to use the new structure
"""

import os
import re
from pathlib import Path


def fix_imports_in_file(file_path):
    """Fix imports in a single file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Fix pose_estimation imports
        content = re.sub(
            r'from pose_estimation\.angle_calculation import',
            'from fitness.pose_estimation.angle_calculation import',
            content
        )
        
        # Fix exercise imports
        content = re.sub(
            r'from exercises\.(\w+) import',
            r'from fitness.exercises.\1 import',
            content
        )
        
        # Fix db imports
        content = re.sub(
            r'from db\.(\w+) import',
            r'from fitness.db.\1 import',
            content
        )
        
        # Fix utils imports
        content = re.sub(
            r'from utils\.(\w+) import',
            r'from fitness.utils.\1 import',
            content
        )
        
        # Fix feedback imports
        content = re.sub(
            r'from feedback\.(\w+) import',
            r'from fitness.feedback.\1 import',
            content
        )
        
        # Only write if content changed
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        
        return False
    
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False


def fix_all_imports(root_dir='.'):
    """Fix imports in all Python files"""
    root_path = Path(root_dir)
    python_files = list(root_path.rglob('*.py'))
    
    print(f"Found {len(python_files)} Python files")
    print("Fixing imports...\n")
    
    fixed_count = 0
    for file_path in python_files:
        # Skip virtual environments and node_modules
        if 'venv' in str(file_path) or 'node_modules' in str(file_path):
            continue
        
        if fix_imports_in_file(file_path):
            print(f"✓ Fixed: {file_path}")
            fixed_count += 1
    
    print(f"\n✓ Fixed imports in {fixed_count} files")


if __name__ == "__main__":
    print("=" * 60)
    print("Import Fixer Script")
    print("=" * 60)
    print()
    
    fix_all_imports()
    
    print()
    print("=" * 60)
    print("Done!")
    print("=" * 60)
