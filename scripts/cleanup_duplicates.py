"""
Script to identify and optionally remove duplicate exercise files
The exercises/ folder duplicates files from fitness/exercises/
"""

import os
import shutil
from pathlib import Path


def find_duplicates():
    """Find duplicate files between exercises/ and fitness/exercises/"""
    exercises_dir = Path('exercises')
    fitness_exercises_dir = Path('fitness/exercises')
    
    if not exercises_dir.exists() or not fitness_exercises_dir.exists():
        print("Error: Required directories not found")
        return []
    
    duplicates = []
    
    for file in exercises_dir.glob('*.py'):
        fitness_file = fitness_exercises_dir / file.name
        if fitness_file.exists():
            duplicates.append((file, fitness_file))
    
    return duplicates


def compare_files(file1, file2):
    """Compare two files and return if they're identical"""
    try:
        with open(file1, 'r', encoding='utf-8') as f1:
            content1 = f1.read()
        with open(file2, 'r', encoding='utf-8') as f2:
            content2 = f2.read()
        return content1 == content2
    except Exception as e:
        print(f"Error comparing files: {e}")
        return False


def main():
    print("=" * 60)
    print("Duplicate File Cleanup Script")
    print("=" * 60)
    print()
    
    duplicates = find_duplicates()
    
    if not duplicates:
        print("No duplicate files found!")
        return
    
    print(f"Found {len(duplicates)} duplicate files:\n")
    
    identical_count = 0
    different_count = 0
    
    for exercises_file, fitness_file in duplicates:
        is_identical = compare_files(exercises_file, fitness_file)
        status = "IDENTICAL" if is_identical else "DIFFERENT"
        
        if is_identical:
            identical_count += 1
        else:
            different_count += 1
        
        print(f"  [{status}] {exercises_file.name}")
    
    print()
    print(f"Summary:")
    print(f"  - Identical files: {identical_count}")
    print(f"  - Different files: {different_count}")
    print()
    
    # Ask user if they want to remove duplicates
    response = input("Do you want to remove duplicate files from exercises/? (yes/no): ")
    
    if response.lower() in ['yes', 'y']:
        print("\nRemoving duplicate files...")
        
        for exercises_file, fitness_file in duplicates:
            if compare_files(exercises_file, fitness_file):
                try:
                    os.remove(exercises_file)
                    print(f"  ✓ Removed: {exercises_file}")
                except Exception as e:
                    print(f"  ✗ Error removing {exercises_file}: {e}")
            else:
                print(f"  ⚠ Skipped (different): {exercises_file}")
        
        print("\n✓ Cleanup complete!")
        print("\nNote: The exercises/ directory can be safely deleted if empty.")
        print("All exercise files are now in fitness/exercises/")
    else:
        print("\nNo files were removed.")
    
    print()
    print("=" * 60)


if __name__ == "__main__":
    main()
