from sqlalchemy import Column, Integer, String, JSON
from .database import Base

class LiteratureModel(Base):
    __tablename__ = "literature_records"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    year = Column(String, index=True)
    extraction_paradigm = Column(String, index=True)
    full_data = Column(JSON)  # Stores the entire deeply nested object cleanly