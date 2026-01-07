from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
import asyncio
import uvicorn
from webui import run_browser_agent, stop_agent  # Import functions from webui.py

app = FastAPI()

# Request model
class TaskRequest(BaseModel):
    agent_type: str
    task: str

# Run agent in the background
@app.post("/run-agent/")
async def run_agent(request: TaskRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(run_browser_agent, request.agent_type, request.task)
    return {"message": "Agent started"}

# Stop the agent
@app.post("/stop-agent/")
async def stop():
    await stop_agent()
    return {"message": "Agent stopped"}

# Main entry point
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
