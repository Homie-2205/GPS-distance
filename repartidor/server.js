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
let ultimaUbicacion = null;

app.use(express.static(__dirname));

// Página emisora (tu index.html actual)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Pantalla para ver las coordenadas y el círculo moviéndose en el mapa
app.get('/viewer', (req, res) => {
    res.sendFile(path.join(__dirname, 'viewer.html'));
});

// Configuración del mapa para Leaflet
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://openstreetmap.org{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        }
    });
});

io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Enviar última ubicación al abrir la pantalla del mapa
    if (ultimaUbicacion) {
        socket.emit('recibir_ubicacion', ultimaUbicacion);
    }

    const manejarUbicacion = (datos) => {
        if (!datos) return;
        const lat = Number(datos.lat);
        const lng = Number(datos.lng);

        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            ultimaUbicacion = {
                lat,
                lng,
                timestamp: new Date().toLocaleTimeString()
            };

            // Imprimir coordenadas en la consola del backend
            console.log(`📍 Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)} (${ultimaUbicacion.timestamp})`);

            // Enviar a la pantalla del mapa
            io.emit('recibir_ubicacion', ultimaUbicacion);
        }
    };

    socket.on('enviar_ubicacion', manejarUbicacion);
    socket.on('send-location', manejarUbicacion);

    socket.on('disconnect', () => {
        console.log(`Cliente desconectado: ${socket.id}`);
    });
});

server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Pantalla de monitoreo en http://localhost:${PORT}/viewer`);
});
