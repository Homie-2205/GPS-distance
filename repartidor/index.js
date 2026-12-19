const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from the 'repartidor' directory (CSS, JS, images, etc.)
app.use(express.static(path.join(__dirname, 'repartidor')));

// Serve index.html from the 'repartidor' directory
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'repartidor', 'index.html'));
});

// Serve receiver.html from the 'repartidor' directory
app.get('/receiver.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'repartidor', 'receiver.html'));
});

// API route for OpenStreetMap config
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        }
    });
});

let latestLocation = null;

io.on('connection', (socket) => {
    console.log('Dispositivo conectado:', socket.id);

    if (latestLocation) {
        socket.emit('receive-location', latestLocation);
    }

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
