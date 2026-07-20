import socketio

class SocketManager:
    def __init__(self):
        self.sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
        self.app = socketio.ASGIApp(self.sio)

    async def broadcast_status_change(self, complaint_id: int, new_status: str):
        await self.sio.emit("status_change", {
            "complaint_id": complaint_id,
            "status": new_status
        })

    async def broadcast_new_complaint(self, complaint_data: dict):
        await self.sio.emit("new_complaint", complaint_data)

socket_manager = SocketManager()
