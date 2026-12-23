const express = require('express');
const cors = require('cors');
const path = require('path'); // 1. Importa el módulo path para manejar rutas de archivos
const app = express();
const PORT = 3000;

// Enable CORS so the frontend application can access the endpoint
app.use(cors());
app.use(express.json());

// 2. Sirve todos los archivos estáticos (CSS, JS, imágenes) desde la raíz del proyecto
app.use(express.static(path.join(__dirname)));

// Endpoint providing map initialization configurations to the frontend client
app.get('/api/map-config', (req, res) => {
    res.json({
        urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    });
});

// 3. Ruta principal que envía el archivo index.html cuando entras a http://localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Map backend architecture running on http://localhost:${PORT}`);
});
