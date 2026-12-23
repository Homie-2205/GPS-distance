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


  navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.coords ? position.coords.coords.latitude : position.coords.latitude;
            const lng = position.coords.coords ? position.coords.coords.longitude : position.coords.longitude;
            const accuracy = position.coords.accuracy;

            // Pan and zoom the map to the user's location
            map.setView([lat, lng], 14);

            // Add a new pin at the user's detected location
            L.marker([lat, lng])
                .addTo(map)
                .bindPopup(`<b>You are here!</b><br>Accuracy: within ${Math.round(accuracy)} meters.`)
                .openPopup();
        },
        (error) => {
            console.error(`Geolocation error (${error.code}): ${error.message}`);
        },
        {
            enableHighAccuracy: true,
            timeout: 3000,
            maximumAge: 0
        }
    );
}

// Manejo de conexiones en tiempo real con Socket.IO
io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Escuchar ubicación (soporta tanto 'enviar_ubicacion' como 'send-location')
    const manejarUbicacion = (datos) => {
        if (datos && typeof datos.lat === 'number' && typeof datos.lng === 'number') {
            io.emit('recibir_ubicacion', datos);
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
