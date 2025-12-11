from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Client Schemas
class ClientBase(BaseModel):
    name: str
    address: str
    ice: str
    if_tax: str
    rc: str
    email: Optional[str] = None
    phone: Optional[str] = None

class ClientCreate(ClientBase):
    pass

class Client(ClientBase):
    id: int

    class Config:
        from_attributes = True

# Report Schemas
class ServiceReportBase(BaseModel):
    client_id: int
    month: int
    year: int
    days_worked: List[int] # List of day numbers (1-31)
    day_rate: float
    remarks: Optional[str] = None

class ServiceReportCreate(ServiceReportBase):
    pass

class ServiceReport(ServiceReportBase):
    id: int
    created_at: datetime
    invoice_number: Optional[str] = None
    
    class Config:
        from_attributes = True
