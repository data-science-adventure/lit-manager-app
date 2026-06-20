# 1. Initialize the Simple Python Environment (venv)

## Create the lightweight isolated environment folder named 'env'
python -m venv env

## Activate the environment
## On macOS / Linux:

```shell
source env/bin/activate
```

## On Windows (Command Prompt):

```shell
env\Scripts\activate
```

## On Windows (PowerShell):
```shell
./env/Scripts/Activate.ps1
```

## Install backend python requirements

```shell
pip install -r requirements.txt
```

# 2. Set Up the React Frontend Code


```shell
cd frontend
npm init -y
npm install react react-dom recharts lucide-react
npm install -D vite @vitejs/plugin-react
```


# 3. Running the App in Development Mode (Recommended)

To run with instant hot reloading as you adjust code styles:

In Backend Terminal: (with env activated):
```shell
uvicorn backend.main:app --reload --port 8000
```

In Frontend Terminal:

```shell
npm run vite
```


Open your browser to the local address output by Vite (usually http://localhost:5173). Vite will automatically reverse-proxy your API endpoints cleanly to FastAPI.


# 4. Compiling the True Monolith (Optional Production Build)

If you want to run everything entirely off a single command on a single server, execute this inside the frontend/ directory:

```shell
npm run build
``