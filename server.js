const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

// Enable CORS so the frontend application can access the endpoint
app.use(cors());
app.use(express.json());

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

app.listen(PORT, () => {
    console.log(`Map backend architecture running on http://localhost:${PORT}`);
});
