from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from .. import crud, models, schemas
from ..database import get_db
from ..services import doc_gen
import os

router = APIRouter(
    prefix="/reports",
    tags=["reports"],
)

@router.post("/", response_model=schemas.ServiceReport)
def create_report(
    report: schemas.ServiceReportCreate, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # verify client exists
    client = crud.get_client(db, report.client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    db_report = crud.create_service_report(db=db, report=report)
    
    # Generate docs immediately (blocking for simplicity or background)
    # We will do it synchronously to return links, or just generate on demand.
    # Requirement says "Generate...", let's generate and save paths if needed, 
    # but strictly we only need to construct the URL if the file exists.
    
    doc_gen.generate_pv_docx(db_report, client)
    doc_gen.generate_invoice_pdf(db_report, client)
    
    return db_report

@router.get("/", response_model=List[schemas.ServiceReport])
def read_reports(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_service_reports(db, skip=skip, limit=limit)

@router.get("/{report_id}/download/pv")
def download_pv(report_id: int, db: Session = Depends(get_db)):
    report = crud.get_service_report(db, report_id)
    if not report: raise HTTPException(404, "Report not found")
    
    client = report.client
    # Re-generate to ensure it exists or use cache
    path, filename = doc_gen.generate_pv_docx(report, client)
    return {"url": f"/exports/{filename}"}

@router.get("/{report_id}/download/invoice")
def download_invoice(report_id: int, db: Session = Depends(get_db)):
    report = crud.get_service_report(db, report_id)
    if not report: raise HTTPException(404, "Report not found")
    
    client = report.client
    path, filename = doc_gen.generate_invoice_pdf(report, client)
    return {"url": f"/exports/{filename}"}
