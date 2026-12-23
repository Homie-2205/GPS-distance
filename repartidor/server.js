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

app.use(express.json());
app.use(express.static(__dirname));

// Store the latest GPS pin coordinates on the backend
let currentLocation = {
    lat: null,
    lng: null,
    accuracy: null,
    label: 'You are here!',
    updatedAt: null
};

// 1. Serve the main map page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 2. Backend Map & Pin Configuration Endpoint
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://openstreetmap.org{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        },
        pinConfig: {
            popupText: '<b>You are here!</b>',
            defaultZoom: 16
        }
    });
});

// 3. REST Endpoint to get the last saved GPS pin location
app.get('/api/location', (req, res) => {
    res.json(currentLocation);
});

// 4. REST Endpoint to receive GPS coordinates via HTTP POST
app.post('/api/location', (req, res) => {
    const { lat, lng, accuracy } = req.body;
    if (typeof lat === 'number' && typeof lng === 'number') {
        currentLocation = {
            lat,
            lng,
            accuracy: accuracy || 0,
            label: `<b>You are here!</b><br>Accuracy: within ${Math.round(accuracy || 0)} meters.`,
            updatedAt: new Date().toISOString()
        };
        io.emit('recibir_ubicacion', currentLocation);
        return res.json({ status: 'ok', location: currentLocation });
    }
    res.status(400).json({ error: 'Invalid lat or lng coordinates' });
});

// 5. Real-time Socket.IO Geolocation Handler
io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Send the last known pin position immediately when a new map opens
    if (currentLocation.lat !== null && currentLocation.lng !== null) {
        socket.emit('recibir_ubicacion', currentLocation);
    }

    // Listen for live coordinates from a device
    const manejarUbicacion = (datos) => {
        if (datos && typeof datos.lat === 'number' && typeof datos.lng === 'number') {
            currentLocation = {
                lat: datos.lat,
                lng: datos.lng,
                accuracy: datos.accuracy || 0,
                label: `<b>You are here!</b><br>Accuracy: within ${Math.round(datos.accuracy || 0)} meters.`,
                updatedAt: new Date().toISOString()
            };

            // Broadcast updated pin data to all connected maps
            io.emit('recibir_ubicacion', currentLocation);
        }
    };

    socket.on('enviar_ubicacion', manejarUbicacion);
    socket.on('send-location', manejarUbicacion);

    socket.on('disconnect', () => {
        console.log(`Cliente desconectado: ${socket.id}`);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
