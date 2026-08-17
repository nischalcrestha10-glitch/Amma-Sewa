# Amma Sewa

Amma Sewa is a Django REST + React app for maternal health check-ins, FCHV follow-up, and health-post SOS triage.

## Features

- Mother registration, login, daily symptom check-ins, history, and SOS alerts.
- FCHV dashboard for assigned mothers and SOS resolution.
- Staff dashboard for all mothers, risk triage, ambulance dispatch, and SOS resolution.
- JWT authentication between the React frontend and Django API.

## Run Locally

From the project root:

```powershell
.\.venv\Scripts\python.exe backend\manage.py migrate
.\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
```

If your terminal is already inside `backend`, `manage.py` will automatically use the project virtual environment:

```powershell
python manage.py runserver 127.0.0.1:8000
```

In a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:5174`. The frontend reads the API from `frontend\.env`, which should stay set to `http://127.0.0.1:8000/api` for this local setup.

For local demo accounts, run:

```powershell
.\.venv\Scripts\python.exe backend\manage.py seed_demo_users
```

Then sign in with:

- Mother: `mother@test.com` / `pass1234`
- FCHV: `fchv@test.com` / `pass1234`
- Health Post Staff: `staff@test.com` / `pass1234`

## Verification

```powershell
.\.venv\Scripts\python.exe backend\manage.py check
.\.venv\Scripts\python.exe backend\manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe -m pip check
cd frontend
npm.cmd run build
```
