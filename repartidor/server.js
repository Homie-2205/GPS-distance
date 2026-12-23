const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

const PORT = process.env.PORT || 3000;
const BROADCAST_INTERVAL_MS = 3000; // Real-time update interval: every 3 seconds

app.use(express.json());
app.use(express.static(__dirname));

// Default fallback location (Palmira, Colombia) so the map renders immediately
const DEFAULT_CENTER = {
    lat: 3.5394,
    lng: -76.3036
};

// Store the latest GPS circle coordinates on the backend
let currentLocation = {
    lat: null,
    lng: null,
    accuracy: 0,
    label: 'Waiting for GPS signal...',
    updatedAt: null
};

// Validate and parse coordinates safely
function parseValidCoords(lat, lng) {
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (
        Number.isFinite(parsedLat) &&
        Number.isFinite(parsedLng) &&
        parsedLat >= -90 && parsedLat <= 90 &&
        parsedLng >= -180 && parsedLng <= 180
    ) {
        return { lat: parsedLat, lng: parsedLng };
    }
    return null;
}

// Helper to update state and broadcast immediately
function updateAndBroadcastLocation(lat, lng, accuracy) {
    const coords = parseValidCoords(lat, lng);
    if (!coords) return null;

    const safeAccuracy = Number.isFinite(Number(accuracy)) ? Number(accuracy) : 0;
    currentLocation = {
        lat: coords.lat,
        lng: coords.lng,
        accuracy: safeAccuracy,
        label: `<b>You are here!</b><br>Accuracy: within ${Math.round(safeAccuracy)} meters.`,
        updatedAt: new Date().toISOString()
    };

    io.emit('recibir_ubicacion', currentLocation);
    return currentLocation;
}

// 1. Serve the main map page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 2. Backend Map & Circle Configuration Endpoint
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        defaultCenter: DEFAULT_CENTER,
        updateIntervalMs: BROADCAST_INTERVAL_MS,
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        },
        circleConfig: {
            popupText: '<b>You are here!</b>',
            defaultZoom: 16,
            defaultRadius: 25,
            style: {
                color: '#136AEC',
                fillColor: '#2A93EE',
                fillOpacity: 0.35,
                weight: 2
            }
        }
    });
});

// 3. REST Endpoint to get the last saved GPS location
app.get('/api/location', (req, res) => {
    res.json(currentLocation);
});

// 4. REST Endpoint to receive GPS coordinates via HTTP POST
app.post('/api/location', (req, res) => {
    const updated = updateAndBroadcastLocation(req.body.lat, req.body.lng, req.body.accuracy);
    if (updated) {
        return res.json({ status: 'ok', location: updated });
    }
    res.status(400).json({ error: 'Invalid lat or lng coordinates' });
});

// 5. Real-time Socket.IO Geolocation Handler
io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Send the last known position immediately when a new map opens
    if (currentLocation.lat !== null && currentLocation.lng !== null) {
        socket.emit('recibir_ubicacion', currentLocation);
    }

    // Listen for live coordinates from a device
    const manejarUbicacion = (datos) => {
        if (!datos) return;
        updateAndBroadcastLocation(datos.lat, datos.lng, datos.accuracy);
    };

    socket.on('enviar_ubicacion', manejarUbicacion);
    socket.on('send-location', manejarUbicacion);

    socket.on('disconnect', () => {
        console.log(`Cliente desconectado: ${socket.id}`);
    });
});

// 6. Broadcast the latest stored location every 3 seconds to all connected clients
setInterval(() => {
    if (currentLocation.lat !== null && currentLocation.lng !== null) {
        io.emit('recibir_ubicacion', {
            ...currentLocation,
            serverBroadcastAt: new Date().toISOString()
        });
    }
}, BROADCAST_INTERVAL_MS);

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
