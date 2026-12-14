// --- New GPS & Circle Pin Functionality (Updated every 3 seconds) ---
function initializeGeolocation() {
    if ("geolocation" in navigator) {
        // Run the location retriever immediately, then repeat every 3000ms
        const updateLocation = () => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    const accuracy = position.coords.accuracy;

                    // --- Your Map/Circle Pin Logic Here ---
                    console.log(`Updated Location: Lat ${lat}, Lng ${lng}, Accuracy ${accuracy}m`);
                    // e.g., updateMarker(lat, lng, accuracy);
                },
                (error) => {
                    console.error("Error retrieving location:", error);
                },
                { enableHighAccuracy: true }
            );
        };

        updateLocation(); // Initial call
        setInterval(updateLocation, 3000); // Repeat every 3 seconds
    } else {
        console.error("Geolocation is not supported by this browser.");
    }
}



<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Leaflet Map Application</title>
    <!-- Leaflet CSS -->
    <link rel="stylesheet" href="https://unpkg.com" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="" />

    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
        }
        #map {
            height: 100vh;
            width: 100vw;
        }
    </style>
</head>
<body>
    <div id="map"></div>

    <!-- Leaflet JS JS -->
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
 


          
              
             


        <script>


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
function initializeGeolocation() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const accuracy = position.coords.accuracy;

                // 1. Center the map view on the GPS coordinates
                map.setView([lat, lng], 16);

                // 2. Add a styled circle pin
                const circlePin = L.circle([lat, lng], {
                    color: '#1a73e8',       // Circle border color
                    fillColor: '#34a853',   // Inside pin fill color
                    fillOpacity: 0.6,       // Opacity level
                    radius: 20              // Fixed radius in meters
                }).addTo(map);

                // 3. Optional: Attach an informational pop-up
                circlePin.bindPopup(`<b>Your GPS Location</b><br>Accuracy: ${Math.round(accuracy)} meters`).openPopup();
            },
            (error) => {
                console.error("GPS Geolocation failed:", error.message);
                alert("Could not retrieve your GPS location. Please check your browser permissions.");
            },
            {
                enableHighAccuracy: true, // Forces device to use internal hardware GPS chip if available
                timeout: 10000,           // Give device up to 10 seconds to lock signal
                maximumAge: 0             // Force fresh lookup instead of using cached coordinates
            }
        );
    } else {
        alert("Geolocation services are not supported by this browser.");
    }
}

            
        </script>






















</body>
</html>

