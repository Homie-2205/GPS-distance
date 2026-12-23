

        const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Render provides the PORT environment variable automatically
const PORT = process.env.PORT || 3000;

// Serve static frontend files from the "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint for Leaflet tile configuration
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    });
});

// Store the latest location in memory so Device B sees it immediately upon connecting
let latestLocation = null;

// Real-time Socket.io connection handling
io.on('connection', (socket) => {
    console.log('Device connected:', socket.id);

    // Send the last known position to a newly connected viewer (Device B)
    if (latestLocation) {
        socket.emit('receive-location', latestLocation);
    }

    // Listen for GPS updates from Device A and broadcast to all other connected devices
    socket.on('send-location', (data) => {
        latestLocation = data;
        socket.broadcast.emit('receive-location', data);
    });

    socket.on('disconnect', () => {
        console.log('Device disconnected:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
