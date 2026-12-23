

        
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve HTML files
app.use(express.static(path.join(__dirname, 'public')));

// OpenStreetMap configuration
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
        }
    });
});

// Store latest GPS location from A
let latestLocation = null;

io.on('connection', (socket) => {

    console.log('Device A connected:', socket.id);

    // Receive GPS coordinates from A
    socket.on('send-location', (data) => {

        if (
            !data ||
            typeof data.latitude !== 'number' ||
            typeof data.longitude !== 'number' ||
            !Number.isFinite(data.latitude) ||
            !Number.isFinite(data.longitude) ||
            data.latitude < -90 ||
            data.latitude > 90 ||
            data.longitude < -180 ||
            data.longitude > 180
        ) {
            return;
        }

        latestLocation = {
            latitude: data.latitude,
            longitude: data.longitude,
            accuracy: data.accuracy,
            timestamp: Date.now()
        };

        console.log('A GPS:', latestLocation);

        // Broadcast to connected viewers
        socket.broadcast.emit('receive-location', latestLocation);
    });

    socket.on('disconnect', () => {
        console.log('Device A disconnected');
    });

});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
