from fastapi import FastAPI
import logging
from fastapi.middleware.cors import CORSMiddleware
from . import models
from .database import engine
from .api.endpoints import complaints, auth
from .mongo import init_mongo, close_mongo

# Create the database tables (SQLAlchemy) only if SQL engine is enabled
if engine is not None:
    models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Gram Vikas AI API"
)


@app.on_event("startup")
def startup_event():
    # Initialize MongoDB (Motor)
    init_mongo(app)


@app.on_event("shutdown")
def shutdown_event():
    # Close MongoDB client
    close_mongo(app)

# Configure CORS for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import socketio
from .socket_manager import socket_manager
from .api.endpoints import complaints, auth, admin, regions, mongo_demo, village_tracker, announcements, feedback, analytics, reports, ai, schemes, transparency

sio_app = socketio.ASGIApp(socket_manager.sio, other_asgi_app=app)

@socket_manager.sio.event
async def connect(sid, environ):
    logging.info(f"Client connected: {sid}")

@socket_manager.sio.event
async def disconnect(sid):
    logging.info(f"Client disconnected: {sid}")

app.include_router(complaints.router, prefix="/api/complaints", tags=["Complaints"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(regions.router, prefix="/api/regions", tags=["Regions"])
app.include_router(mongo_demo.router, prefix="/api/mongo", tags=["Mongo"])
app.include_router(village_tracker.router, prefix="/api/village", tags=["Village"])
app.include_router(announcements.router, prefix="/api/announcements", tags=["Announcements"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])
app.include_router(ai.router, prefix="/api/ai", tags=["AI"])
app.include_router(schemes.router, prefix="/api/schemes", tags=["Schemes"])
app.include_router(transparency.router, prefix="/api/transparency", tags=["Transparency"])

@app.get("/")
def read_root():
    return {"message": "Gram Vikas AI Engine is Running!"}
