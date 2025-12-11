from sqlalchemy import Column, Integer, String, Float, Text, JSON, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base
import datetime

class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    address = Column(String)
    ice = Column(String)
    if_tax = Column(String) # IF (Identifiant Fiscal)
    rc = Column(String) # Registre de Commerce
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    
    reports = relationship("ServiceReport", back_populates="client")

class ServiceReport(Base):
    __tablename__ = "service_reports"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"))
    month = Column(Integer)
    year = Column(Integer)
    days_worked = Column(JSON) # List of integers or strings representing days
    day_rate = Column(Float)
    remarks = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Metadata for invoice numbering
    invoice_number = Column(String, nullable=True)

    client = relationship("Client", back_populates="reports")
