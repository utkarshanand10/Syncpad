import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { YSocketIO } from "y-socket.io/dist/server";
import * as Y from "yjs";
import { hotels, activities } from "./data.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.static(path.join(__dirname, "public")));

const http = createServer(app)

const io = new Server(http, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
})

const ysocket = new YSocketIO(io);
ysocket.initialize();

app.get('/health', (req, res) => {
    res.status(200).json({
        message: "Server is Running",
        success: true
    })
})

app.get('/hotels', (req, res) => {
    let result = hotels;
    const { destinationName, guests, partnerSource } = req.query;

    if (destinationName) {
        result = result.filter(h => h.destinationName.toLowerCase() === destinationName.toLowerCase());
    }

    if (partnerSource) {
        result = result.filter(h => h.partnerSource.toLowerCase() === partnerSource.toLowerCase());
    }

    res.status(200).json({
        success: true,
        data: result,
    });
});

app.get('/hotels/:id', (req, res) => {
    const hotel = hotels.find(h => h.id === req.params.id);
    if (!hotel) {
        return res.status(404).json({ success: false, error: "Hotel not found" });
    }
    res.status(200).json({ success: true, data: hotel });
});

app.get('/activities', (req, res) => {
    let result = activities;
    const { destinationName, category } = req.query;

    if (destinationName) {
        result = result.filter(a => a.destinationName.toLowerCase() === destinationName.toLowerCase());
    }

    if (category) {
        result = result.filter(a => a.category.toLowerCase() === category.toLowerCase());
    }

    res.status(200).json({
        success: true,
        data: result,
    });
});

app.get('/activities/:id', (req, res) => {
    const activity = activities.find(a => a.id === req.params.id);
    if (!activity) {
        return res.status(404).json({ success: false, error: "Activity not found" });
    }
    res.status(200).json({ success: true, data: activity });
});

// Catch-all route to serve the frontend React app
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, "public/index.html"));
});

http.listen(3000, () => {
    console.log('Server is running on port 3000');
});