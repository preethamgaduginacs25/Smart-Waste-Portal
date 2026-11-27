const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const BLYNK_SERVER = process.env.BLYNK_SERVER;
const BLYNK_TOKEN = process.env.BLYNK_TOKEN;


// Get all readings from Blynk

app.get("/api/data", async (req, res) => {

    try {

        const url =
    `https://${BLYNK_SERVER}/external/api/getAll?token=${encodeURIComponent(BLYNK_TOKEN)}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to retrieve Blynk data");
        }

        const readings = await response.json();

        if (readings.error) {
            throw new Error(readings.error.message);
        }

        // Convert values into numbers

        const value = (pin, fallback = 0) => {
            const result = Number(readings[`v${pin}`]);

            return Number.isFinite(result) ? result : fallback;
        };


        // Sensor data

        const bin1Level = value(0);
        const bin1Status = value(1);
        const sensorFault = value(13);

        const bin2Level = value(11);
        const bin3Level = value(12);

        const bin1Priority = value(17);
        const bin2Priority = value(14);
        const bin3Priority = value(15);


        // Generate alerts

        const alerts = [];

        if (bin1Level >= 80) {
            alerts.push("Bin 1 is almost full. Collection required.");
        }

        if (value(6) >= 1800) {
            alerts.push("Gas warning detected in Bin 1.");
        }

        if (value(4) >= 45) {
            alerts.push("High temperature detected in Bin 1.");
        }

        if (value(13) > 0) {
            alerts.push("One or more sensor faults detected.");
        }


        // Send dashboard data

        res.json({

            activeBins: 1,
            sensorHealth: {
                ultrasonic: sensorFault > 0 ? "FAULT" : "NORMAL",
                faultCode: sensorFault
            },

            bin1: {
                level: bin1Level,
                priority: bin1Priority,
                weight: value(3),
                temperature: value(4),
                humidity: value(5),
                gas: value(6),
                moisture: value(7)
            },

            bin2: {
                level: bin2Level,
                priority: bin2Priority
            },

            bin3: {
                level: bin3Level,
                priority: bin3Priority
            },

            fillRate: value(9),
            timeToFull: value(10),

            alerts: alerts

        });

    } catch (error) {

        console.error("Blynk Error:", error.message);

        res.status(500).json({
            error: "Unable to fetch Blynk readings"
        });

    }

});


// Test route

app.get("/", (req, res) => {
    res.send("Smart Waste Management Backend is Running!");
});


// Start server

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend running on port ${PORT}`);
});