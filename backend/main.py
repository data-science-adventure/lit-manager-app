import os
import json
from typing import List
from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from .database import engine, Base, get_db
from .models import LiteratureModel
from .schemas import LiteratureRecord

Base.metadata.create_all(bind=engine)

app = FastAPI()

# --- API Endpoints ---

@app.get("/api/v1/records")
def get_all_records(db: Session = Depends(get_db)):
    records = db.query(LiteratureModel).all()
    # Return the full stored JSON structures
    return [r.full_data for r in records]

@app.post("/api/v1/records/upload")
async def upload_json_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith('.json'):
        raise HTTPException(status_code=400, detail="Only JSON files are allowed.")
    
    try:
        content = await file.read()
        data = json.loads(content)
        
        # Accept either a single object or an array of objects
        if not isinstance(data, list):
            data = [data]
            
        inserted_count = 0
        for item in data:
            # Validate schema using Pydantic
            validated_item = LiteratureRecord(**item)
            
            # Formulate DB record
            db_record = LiteratureModel(
                title=validated_item.metadata.title,
                year=validated_item.metadata.year,
                extraction_paradigm=validated_item.metadata.extraction_paradigm,
                full_data=item
            )
            db.add(db_record)
            inserted_count += 1
            
        db.commit()
        return {"status": "success", "message": f"Successfully parsed and loaded {inserted_count} records."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=420, detail=f"Data parsing or validation failed: {str(e)}")

@app.delete("/api/v1/records/clear")
def clear_all_records(db: Session = Depends(get_db)):
    db.query(LiteratureModel).delete()
    db.commit()
    return {"status": "success", "message": "All records cleared from storage."}


# --- Serving Monolithic Frontend Production Assets ---
FRONTEND_PATH = os.path.join(os.path.dirname(__file__), "../frontend/dist")

if os.path.exists(FRONTEND_PATH):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_PATH, "assets")), name="static")

    @app.get("/{catchall:path}")
    async def serve_react_app(catchall: str):
        if catchall.startswith("api/"):
            return None
        return FileResponse(os.path.join(FRONTEND_PATH, "index.html"))