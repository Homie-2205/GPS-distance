const map = L.map('map').setView([51.505, -0.09], 13);

// 1. ADD A MAP PIN (MARKER)
// This adds a static marker at the initial coordinates (London)
const initialMarker = L.marker([51.505, -0.09])
    .addTo(map)
    .bindPopup('<b>Hello!</b><br>This is the initial pin.')
    .openPopup();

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
        
        // Trigger geolocation after map layers are ready
        locateUser();
    })
    .catch(error => {
        console.error('Error fetching map configuration:', error);
        // Fallback tile layer if backend is unreachable
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Trigger geolocation even if backend fallback is used
        locateUser();
    });

// 2. GEOLOCATION FUNCTION
function locateUser() {
    // Check if the browser supports Geolocation
    if (!navigator.geolocation) {
        console.log("Geolocation is not supported by your browser");
        return;
    }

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
            timeout: 5000,
            maximumAge: 0
        }
    );
}
