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

// Guardar la última ubicación conocida para nuevos clientes conectados
let ultimaUbicacion = null;

// Servir archivos estáticos desde el directorio raíz
app.use(express.static(__dirname));

// Ruta principal para servir index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint de configuración del mapa para Leaflet
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    });
});

// Manejo de conexiones en tiempo real con Socket.IO
io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Enviar la última ubicación apenas se conecte un cliente
    if (ultimaUbicacion) {
        socket.emit('recibir_ubicacion', ultimaUbicacion);
    }

    // Escuchar ubicación (soporta 'enviar_ubicacion' y 'send-location')
    const manejarUbicacion = (datos) => {
        if (!datos) return;

        const lat = Number(datos.lat);
        const lng = Number(datos.lng);

        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            ultimaUbicacion = {
                ...datos,
                lat,
                lng,
                id: socket.id,
                timestamp: Date.now()
            };

            // Enviar a todos los clientes conectados (o usa socket.broadcast.emit para excluir al emisor)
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
});
