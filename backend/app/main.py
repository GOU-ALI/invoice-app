from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import engine, Base
from .routers import clients, reports
import os

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Invoice Generation App")

# CORS
origins = [
    "http://localhost:3000",
    "http://localhost",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure data directories exist
os.makedirs("data/exports", exist_ok=True)

# Mount static files for generated documents
app.mount("/exports", StaticFiles(directory="data/exports"), name="exports")

app.include_router(clients.router)
app.include_router(reports.router)

@app.get("/")
def read_root():
    return {"message": "Invoice App API is running"}
