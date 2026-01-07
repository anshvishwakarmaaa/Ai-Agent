let websocket;

function connect() {
    websocket = new WebSocket('ws://localhost:8000');

    websocket.onclose = (event) => {
        console.log('Connection closed', event);
        setTimeout(connect, 3000);  // Reconnect after 3 seconds
    };

    websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
    };
}

// Initial connection
connect();