const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Render asigna automáticamente el puerto mediante process.env.PORT
const PORT = process.env.PORT || 3000;

// Sirve los archivos estáticos (index.html y receiver.html) desde la carpeta "public"
app.use(express.static(path.join(__dirname, 'public')));

// Ruta API que entrega la configuración de OpenStreetMap para Leaflet
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://openstreetmap.org{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        }
    });
});

// Guarda en memoria la última ubicación enviada por el Dispositivo A (Host)
let latestLocation = null;

// Manejo de conexiones en tiempo real con Socket.IO
io.on('connection', (socket) => {
    console.log('Dispositivo conectado:', socket.id);

    // Si ya existe una ubicación reciente, se la envía de inmediato al Dispositivo B al conectarse
    if (latestLocation) {
        socket.emit('receive-location', latestLocation);
    }

    // Escucha las actualizaciones cada 3 segundos del Dispositivo A y las reenvía a receiver.html
    socket.on('send-location', (data) => {
        latestLocation = data;
        socket.broadcast.emit('receive-location', data);
    });

    socket.on('disconnect', () => {
        console.log('Dispositivo desconectado:', socket.id);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
