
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
        
        // Trigger Geolocation after map layers are successfully ready
        initializeGeolocation();
    })
    .catch(error => {
        console.error('Error fetching map configuration:', error);
        // Fallback tile layer if backend is unreachable
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Trigger Geolocation even if fallback is used
        initializeGeolocation();
    });

// --- New GPS & Circle Pin Functionality ---

// Keep track of the marker so we can move it instead of creating duplicates
let currentMarker = null;

function initializeGeolocation() {
    if ("geolocation" in navigator) {
        
        // 1. Use watchPosition to continuously get the latest GPS coordinates
        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const accuracy = position.coords.accuracy;

                console.log("Latest GPS tracking update:", lat, lng);

                // 2. Throttle or update the map marker
                if (!currentMarker) {
                    // First-time setup: Center map and create the marker
                    map.setView([lat, lng], 16);

                    currentMarker = L.circle([lat, lng], {
                        color: '#1a73e8',       
                        fillColor: '#34a853',   
                        fillOpacity: 0.6,       
                        radius: 20              
                    }).addTo(map);

                    currentMarker.bindPopup(`<b>Your GPS Location</b><br>Accuracy: ${Math.round(accuracy)} meters`).openPopup();
                } else {
                    // Subsequent updates: Move existing marker and smoothly pan map
                    currentMarker.setLatLng([lat, lng]);
                    currentMarker.setPopupContent(`<b>Your GPS Location</b><br>Accuracy: ${Math.round(accuracy)} meters`);
                    
                    // Smoothly pan the map to the new position every time it changes
                    map.panTo([lat, lng]);
                }
            },
            (error) => {
                console.error("GPS Geolocation failed:", error.message);
                alert("Could not retrieve your GPS location. Please check your browser permissions.");
            },
            {
                enableHighAccuracy: true, 
                timeout: 10000,           
                maximumAge: 0             // Ensures you get a fresh GPS reading, not a cached one
            }
        );

        // Optional: If you strictly want to force a log or logic exactly every 3000ms 
        // regardless of whether the device moved, you can keep a interval running alongside it:
        setInterval(() => {
            if (currentMarker) {
                const currentLatLng = currentMarker.getLatLng();
                console.log("3-Second Interval Heartbeat. Current position:", currentLatLng.lat, currentLatLng.lng);
            }
        }, 3000);

    } else {
        alert("Geolocation services are not supported by this browser.");
    }
}


     
