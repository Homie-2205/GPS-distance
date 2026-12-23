

        
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// INDEX.HTML IN ROOT
app.use(express.static(__dirname));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// MAP CONFIGURATION
app.get("/api/map-config", (req, res) => {
    res.json({
        tiles: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: "&copy; OpenStreetMap contributors"
    });
});

// LAST GPS LOCATION
let latestLocation = null;

io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    const role = socket.handshake.auth?.role;

    if (latestLocation) {
        socket.emit("location-update", latestLocation);
    }

    socket.on("send-location", (data) => {

        if (role !== "sender") return;

        const lat = Number(data?.lat);
        const lng = Number(data?.lng);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) return;

        latestLocation = {
            lat,
            lng,
            timestamp: Date.now()
        };

        io.emit("location-update", latestLocation);

        console.log("GPS location:", latestLocation);
    });

    socket.on("disconnect", () => {
        console.log("Disconnected:", socket.id);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log("GPS server running on port " + PORT);
});


    