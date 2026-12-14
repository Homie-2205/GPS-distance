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
