// Initialize the map on the 'map' div
const map = L.map('map').setView([51.505, -0.09], 13);

// Fetch layer settings dynamically from the Node.js backend
fetch('http://localhost:3000/api/map-config')
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(config => {
        // Create tile layer using background details supplied by server
        L.tileLayer(config.urlTemplate, {
            maxZoom: config.options.maxZoom,
            attribution: config.options.attribution
        }).addTo(map);
        
        console.log('Map configuration loaded successfully from backend.');
    })
    .catch(error => {
        console.error('Error fetching map configuration:', error);
        // Fallback tile layer if backend is unreachable
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    });
