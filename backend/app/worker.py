from celery import Celery
import logging
import os
from .database import SessionLocal
from . import models
import datetime

# Configure Celery to use Redis as the broker and result backend
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "tasks",
    broker=REDIS_URL,
    backend=REDIS_URL
)

# Optional configuration
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
)

@celery_app.task
def check_sla_violations():
    """
    Background job to check for complaints that have exceeded their SLA.
    Runs periodically.
    """
    db = SessionLocal()
    try:
        # Simple logic: If pending for > 48 hours, mark as SLA_VIOLATED
        # In a real system, this would be more complex based on category
        threshold = datetime.datetime.utcnow() - datetime.timedelta(hours=48)
        
        pending_complaints = db.query(models.Complaint).filter(
            models.Complaint.status == models.TicketStatusEnum.PENDING,
            models.Complaint.created_at < threshold
        ).all()
        
        for complaint in pending_complaints:
            # Add timeline entry
            timeline = models.ActivityTimeline(
                complaint_id=complaint.id,
                action="SLA_VIOLATION_DETECTED",
                description="Complaint has exceeded the 48-hour initial response window.",
            )
            db.add(timeline)
            # You might want a separate column for SLA status
            
        db.commit()
    finally:
        db.close()

@celery_app.task
def send_notification(user_id: int, message: str):
    """
    Mock task for sending notifications (SMS/Email/WhatsApp)
    """
    logging.info(f"Sending notification to User {user_id}: {message}")
    # Integration with Twilio/SendGrid would go here
    return True
