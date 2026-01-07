let websocket;

document.getElementById('connectBtn').addEventListener('click', () => {
  connectWebSocket();
});

function connectWebSocket() {
  const statusElement = document.getElementById('status');
  
  // Close previous connection if exists
  if (websocket) {
    websocket.close();
  }

  websocket = new WebSocket('ws://localhost:8000');
  
  websocket.onopen = () => {
    console.log("Connected to server");
    if (statusElement) {
      statusElement.textContent = "Connected";
      statusElement.className = "connected";
    }
  };
  
  websocket.onerror = (error) => {
    console.error("Connection error:", error);
    if (statusElement) {
      statusElement.textContent = "Connection failed";
      statusElement.className = "error";
    }
  };
  
  websocket.onclose = () => {
    console.log("Disconnected");
    if (statusElement) {
      statusElement.textContent = "Disconnected";
      statusElement.className = "disconnected";
    }
  };
  
  websocket.onmessage = (event) => {
    console.log("Message from server:", event.data);
  };
}