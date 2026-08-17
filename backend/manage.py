#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
from pathlib import Path
import subprocess
import sys


def use_project_venv():
    """Re-run manage.py with the project virtualenv when available."""
    project_python = Path(__file__).resolve().parent.parent / '.venv' / 'Scripts' / 'python.exe'
    current_python = Path(sys.executable).resolve()

    if project_python.exists() and current_python != project_python.resolve():
        completed = subprocess.run([str(project_python), *sys.argv], check=False)
        sys.exit(completed.returncode)


def main():
    """Run administrative tasks."""
    use_project_venv()
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'amma_sewa.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
