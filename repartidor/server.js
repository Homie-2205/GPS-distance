

        


const express = require("express");
const app = express();

app.use(express.json());

let latestLocation = null;

// Open the HTML page
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

// Receive GPS coordinates
app.post("/api/location", (req, res) => {
    const { latitude, longitude, accuracy } = req.body;

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
    ) {
        return res.status(400).json({
            error: "Invalid GPS coordinates"
        });
    }

    latestLocation = {
        latitude,
        longitude,
        accuracy,
        timestamp: new Date().toISOString()
    };

    console.log("GPS UPDATED:", latestLocation);

    res.json({
        success: true,
        location: latestLocation
    });
});

// Get latest GPS coordinates
app.get("/api/location", (req, res) => {
    res.json(latestLocation);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log("GPS backend running on port " + PORT);
});




    