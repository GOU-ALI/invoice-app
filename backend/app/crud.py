from sqlalchemy.orm import Session
from . import models, schemas
import json

def get_clients(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Client).offset(skip).limit(limit).all()

def get_client(db: Session, client_id: int):
    return db.query(models.Client).filter(models.Client.id == client_id).first()

def create_client(db: Session, client: schemas.ClientCreate):
    db_client = models.Client(**client.dict())
    db.add(db_client)
    db.commit()
    db.refresh(db_client)
    return db_client

def delete_client(db: Session, client_id: int):
    db_client = db.query(models.Client).filter(models.Client.id == client_id).first()
    if db_client:
        db.delete(db_client)
        db.commit()
    return db_client

def update_client(db: Session, client_id: int, client: schemas.ClientCreate):
    db_client = db.query(models.Client).filter(models.Client.id == client_id).first()
    if db_client:
        for key, value in client.dict().items():
            setattr(db_client, key, value)
        db.commit()
        db.refresh(db_client)
    return db_client

def create_service_report(db: Session, report: schemas.ServiceReportCreate):
    # Calculate invoice number logic could go here or in a service
    # For now, simplistic generation
    db_report = models.ServiceReport(
        client_id=report.client_id,
        month=report.month,
        year=report.year,
        days_worked=report.days_worked, # SQLAlchemy handles list->JSON if backend supports or we cast
        day_rate=report.day_rate,
        remarks=report.remarks
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    
    # Generate Invoice Number: 001-{YEAR} based on ID
    # This is a simple strategy: ID-YEAR.
    # A improved strategy would be querying count of reports in that year.
    report_count = db.query(models.ServiceReport).filter(models.ServiceReport.year == report.year).count()
    invoice_num = f"{report_count:03d}-{report.year}"
    db_report.invoice_number = invoice_num
    db.commit()
    db.refresh(db_report)
    
    return db_report

def get_service_reports(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ServiceReport).offset(skip).limit(limit).all()

def get_service_report(db: Session, report_id: int):
    return db.query(models.ServiceReport).filter(models.ServiceReport.id == report_id).first()
