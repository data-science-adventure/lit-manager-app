# Literature Metadata Analytics Dashboard

A lightweight, modern, monolithic web application built to ingest, validate, and visualize structured literature tracking files for NLP-to-UML extraction research.

## Tech Stack

- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic, SQLite (Native JSON storage)
- **Frontend:** React, Vite, Tailwind CSS, Recharts, Lucide Icons

---

## Project Architecture

```sh
lit-manager-app/
├── backend/
│   ├── database.py      # SQLite connection & session engine
│   ├── main.py          # FastAPI server & route handlers
│   ├── models.py        # SQLAlchemy relational/JSON models
│   └── schemas.py       # Pydantic data validation schemas
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardCharts.jsx  # Recharts implementation
│   │   │   └── StatCard.jsx         # UI Individual paper card
│   │   ├── App.jsx      # Core UI Dashboard manager
│   │   ├── main.jsx     # React DOM entrypoint mounting
│   │   └── index.css    # Tailwind styling directives
│   ├── index.html
│   └── vite.config.js   # Dev proxy configuration
├── requirements.txt     # Python environment requirements
└── package.json         # Node compiler configurations
```

## Local Setup & Installation

### 1. Backend Setup (Python Environment)
Open a terminal in the project's root folder and execute:

# Initialize a simple virtual environment

```sh
python -m venv env
```

# Activate the virtual environment
# On macOS / Linux:

```sh
source env/bin/activate
```

# On Windows (Command Prompt):

```sh
env\Scripts\activate
```

# Install dependencies

```sh
pip install -r requirements.txt
```

### 2. Frontend Setup (Node Environment)
Open a second terminal window, navigate to the frontend directory, and install dependencies:

```sh
cd frontend
npm install
```

---

## Running the Application

### Development Mode (Recommended)
Running both servers at the same time gives you instant hot-reloading when editing backend code or frontend styling.

1. Start Backend Server: (In your first terminal with env activated)

```sh
uvicorn backend.main:app --reload --port 8000
```

2. Start Frontend Dev Server: (In your second terminal inside the frontend folder)

```sh
npm run dev
```
3. Open your browser to `http://localhost:5173`.

### Production Monolith Mode
To compile the frontend and run everything as a single service from Python:

1. Compile React production assets:
```sh
cd frontend
npm run build
```

1. Launch the FastAPI server:

```sh
uvicorn backend.main:app --port 8000
```

2. Open your browser directly to `http://localhost:8000`.

## Core Features & API Contracts

- **JSON Ingestion Engine:** Upload complex nested files directly into zero-configuration SQLite. Pydantic dynamically parses data formats and safeguards database sanitization.
- `GET /api/v1/records` - Retrieves all parsed documents in their original structured hierarchy.
- `POST /api/v1/records/upload` - Validates and populates target literature tables.
- `DELETE /api/v1/records/clear` - Clears the database.
