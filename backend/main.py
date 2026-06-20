import os
import json
from typing import List
from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy import desc, asc
from sqlalchemy.orm import Session

from .database import engine, Base, get_db
from .models import LiteratureModel
from .schemas import LiteratureRecord

# Initialize SQLite database structure tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# ==========================================
# 1. NEW SEARCH & MULTI-SELECT FILTER ENDPOINTS
# ==========================================

@app.get("/api/v1/search/filters")
def get_search_filters(db: Session = Depends(get_db)):
    records = db.query(LiteratureModel).all()
    
    years = set()
    paradigms = set()
    publishers = set()
    artifacts = set()
    artifact_names = set()
    uml_diagrams = set()

    for r in records:
        data = r.full_data or {} 
        meta = data.get("metadata", {})
        pipe = data.get("technical_pipeline", {})
        
        if meta.get("year"): years.add(str(meta["year"]))
        if meta.get("extraction_paradigm"): paradigms.add(meta["extraction_paradigm"])
        if meta.get("publisher"): publishers.add(meta["publisher"])
        if pipe.get("source_artifact"): artifacts.add(pipe["source_artifact"])
        if pipe.get("source_artifact_name"): artifact_names.add(pipe["source_artifact_name"])
        
        for diag in pipe.get("target_uml_diagrams", []):
            if diag: uml_diagrams.add(diag)

    return {
        "years": sorted(list(years), reverse=True),
        "paradigms": sorted(list(paradigms)),
        "publishers": sorted(list(publishers)),
        "source_artifacts": sorted(list(artifacts)),
        "source_artifact_names": sorted(list(artifact_names)),
        "target_uml_diagrams": sorted(list(uml_diagrams))
    }


@app.post("/api/v1/search/query")
def query_records(filters: dict, db: Session = Depends(get_db)):
    query = db.query(LiteratureModel)
    
    title_search = filters.get("title", "").strip().lower()
    sel_years = filters.get("years", [])
    sel_paradigms = filters.get("paradigms", [])
    sel_publishers = filters.get("publishers", [])
    sel_artifacts = filters.get("source_artifacts", [])
    sel_artifact_names = filters.get("source_artifact_names", [])
    sel_diagrams = filters.get("target_uml_diagrams", [])
    
    sort_year = filters.get("sort_year", "desc")
    page = filters.get("page", 1)
    per_page = filters.get("per_page", 30)

    all_records = query.all()
    filtered = []

    for r in all_records:
        data = r.full_data or {}
        meta = data.get("metadata", {})
        pipe = data.get("technical_pipeline", {})
        
        if title_search and title_search not in meta.get("title", "").lower():
            continue
            
        if sel_years and str(meta.get("year")) not in sel_years: continue
        if sel_paradigms and meta.get("extraction_paradigm") not in sel_paradigms: continue
        if sel_publishers and meta.get("publisher") not in sel_publishers: continue
        if sel_artifacts and pipe.get("source_artifact") not in sel_artifacts: continue
        if sel_artifact_names and pipe.get("source_artifact_name") not in sel_artifact_names: continue
        
        if sel_diagrams:
            r_diags = pipe.get("target_uml_diagrams", [])
            if not any(d in r_diags for d in sel_diagrams):
                continue

        filtered.append(data)

    def get_year_val(x):
        try: return int(x.get("metadata", {}).get("year", 0))
        except: return 0

    filtered.sort(key=get_year_val, reverse=(sort_year == "desc"))

    total_count = len(filtered)
    start_idx = (page - 1) * per_page
    end_idx = start_idx + per_page
    paginated_data = filtered[start_idx:end_idx]

    return {
        "total": total_count,
        "page": page,
        "per_page": per_page,
        "results": paginated_data
    }


# ==========================================
# 2. CORE RESTORED INDEPENDENT ENDPOINTS
# ==========================================

@app.get("/api/v1/records")
def get_all_records(db: Session = Depends(get_db)):
    records = db.query(LiteratureModel).all()
    return [r.full_data for r in records if r.full_data]


@app.post("/api/v1/records/upload")
async def upload_json_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith('.json'):
        raise HTTPException(status_code=400, detail="Only structured JSON files are supported.")
    
    try:
        contents = await file.read()
        raw_data = json.loads(contents)
        
        # Support single dictionary or list of tracking records
        items_to_process = raw_data if isinstance(raw_data, list) else [raw_data]
        
        uploaded_count = 0
        for item in items_to_process:
            # Pydantic schema validation check step
            validated_record = LiteratureRecord(**item)
            
            db_entry = LiteratureModel(full_data=validated_record.model_dump())
            db.add(db_entry)
            uploaded_count += 1
            
        db.commit()
        return {"status": "success", "message": f"Successfully parsed and saved {uploaded_count} research records."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Data parsing or validation failed: {str(e)}")


@app.delete("/api/v1/records/clear")
def clear_all_records(db: Session = Depends(get_db)):
    try:
        db.query(LiteratureModel).delete()
        db.commit()
        return {"status": "success", "message": "Database completely wiped."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# ==========================================
# 3. STATIC SPA FRONTEND ROUTING (Bottom-most fallback)
# ==========================================
frontend_dist = os.path.join(os.path.dirname(__file__), "../frontend/dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
    @app.exception_handler(404)
    async def custom_404_handler(request, exc):
        return FileResponse(os.path.join(frontend_dist, "index.html"))