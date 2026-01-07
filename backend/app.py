from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse  # Add this import
import uvicorn

app = FastAPI()

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add this root endpoint
@app.get("/", response_class=HTMLResponse)
async def read_root():
    return """
    <html>
        <head>
            <title>Browser Agent Backend</title>
        </head>
        <body>
            <h1>Backend is running!</h1>
            <p>WebSocket endpoint: <code>/api/agent/ws/run</code></p>
        </body>
    </html>
    """

# Your existing WebSocket endpoint
@app.websocket("/api/agent/ws/run")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_json()
            print("Received:", data)
            
            # Simulate response
            await websocket.send_json({
                "browserView": "<div style='width:80vw;height:50vh;background:#f0f0f0;display:flex;justify-content:center;align-items:center;border:1px solid #ccc'>Simulated Browser View</div>",
                "finalResult": f"Processed: {data.get('task', 'No task')}",
                "modelActions": "Sample action",
                "modelThoughts": "Sample thought process"
            })
            
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
    
import asyncio
import websockets

async def handler(websocket, path):
    try:
        async for message in websocket:
            print(f"Received: {message}")
            await websocket.send(f"Echo: {message}")
    except websockets.exceptions.ConnectionClosedError:
        print("Client disconnected abruptly")
    except Exception as e:
        print(f"Error: {e}")

async def main():
    async with websockets.serve(handler, "localhost", 8000):
        await asyncio.Future()  # Run forever

asyncio.run(main())