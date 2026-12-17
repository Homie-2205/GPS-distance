const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

// Use Render's dynamic port or fallback to 3000 locally
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Serve static files (CSS, JS, images, HTML) from the project root
app.use(express.static(path.join(__dirname)));

// Store the latest coordinates in memory
let latestLocation = null;

// Real-time Socket.IO connection handler
io.on('connection', (socket) => {
    // Immediately send the last known location to newly connected viewers
    if (latestLocation) {
        socket.emit('location-update', latestLocation);
    }

    // Listen for location updates from the sender phone and broadcast to all devices
    socket.on('send-location', (coords) => {
        latestLocation = coords;
        io.emit('location-update', coords);
    });
});

// Existing endpoint providing map initialization configurations
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    });
});

// Main route serving index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Bind to '0.0.0.0' so Render can route external traffic properly
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Map backend running on port ${PORT}`);
});
