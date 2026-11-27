// ==========================================
// SMART WASTE MANAGEMENT SYSTEM
// LIVE DASHBOARD
// ==========================================

const API_URL = "https://smart-waste-portal.onrender.com/api/data";


// ==========================================
// PRIORITY MANAGEMENT
// ==========================================

function getPriority(value) {

    value = Number(value);

    if (value === 0) {
        return { label: "LOW", className: "low" };
    }

    if (value === 1) {
        return { label: "MEDIUM", className: "medium" };
    }

    if (value === 2) {
        return { label: "HIGH", className: "high" };
    }

    return { label: "UNKNOWN", className: "low" };
}


function updatePriority(elementId, value) {

    const element = document.getElementById(elementId);

    const priority = getPriority(value);

    element.textContent = priority.label;

    element.className =
        "priority " + priority.className;
}


// ==========================================
// UPDATE INDIVIDUAL BIN
// ==========================================

function updateBin(binNumber, bin) {

    const level = Math.max(
        0,
        Math.min(100, Number(bin.level) || 0)
    );

    // Waste percentage

    document.getElementById(`bin${binNumber}Level`)
        .textContent = level + "%";

    // Progress bar

    document.getElementById(`bin${binNumber}Progress`)
        .style.width = level + "%";

    // Priority

    updatePriority(
        `bin${binNumber}Priority`,
        bin.priority
    );


    // Additional sensor readings for Bin 1

    if (binNumber === 1) {

        document.getElementById("bin1Weight")
            .textContent = bin.weight + " kg";

        document.getElementById("bin1Temp")
            .textContent = bin.temperature + " °C";

        document.getElementById("bin1Humidity")
            .textContent = bin.humidity + " %";

        document.getElementById("bin1Gas")
            .textContent = bin.gas;

        document.getElementById("bin1Moisture")
            .textContent = bin.moisture + " %";
    }
}


// ==========================================
// HISTORICAL WASTE LEVEL ANALYTICS
// ==========================================

const chartCanvas = document.getElementById("wasteChart");

// Store historical readings
const chartHistory = {
    labels: [],
    timestamps: [],
    bin1: [],
    bin2: [],
    bin3: []
};

// Maximum readings displayed
const MAX_READINGS = 20;


// Create Chart

const wasteChart = new Chart(chartCanvas, {

    type: "line",

    data: {

        labels: chartHistory.labels,

        datasets: [

            {
                label: "Bin 1",
                data: chartHistory.bin1,
                borderColor: "#16a34a",
                backgroundColor: "rgba(22,163,74,0.1)",
                tension: 0.4,
                fill: false
            },

            {
                label: "Bin 2",
                data: chartHistory.bin2,
                borderColor: "#f59e0b",
                backgroundColor: "rgba(245,158,11,0.1)",
                tension: 0.4,
                fill: false
            },

            {
                label: "Bin 3",
                data: chartHistory.bin3,
                borderColor: "#dc2626",
                backgroundColor: "rgba(220,38,38,0.1)",
                tension: 0.4,
                fill: false
            }

        ]

    },

    options: {

        responsive: true,

        maintainAspectRatio: false,

        animation: false,

        plugins: {

            legend: {
                display: true,
                position: "top"
            },

            title: {
                display: true,
                text: "Live Waste Level Monitoring"
            }

        },

        scales: {

            y: {

                beginAtZero: true,

                max: 100,

                title: {
                    display: true,
                    text: "Waste Level (%)"
                }

            },

            x: {

                title: {
                    display: true,
                    text: "Time"
                }

            }

        }

    }

});


// ==========================================
// UPDATE HISTORICAL GRAPH
// ==========================================

function updateChart(levels) {

    const now = Date.now();

    const currentTime = new Date(now).toLocaleTimeString();

    chartHistory.labels.push(currentTime);

    chartHistory.timestamps.push(now);

    chartHistory.bin1.push(levels[0]);

    chartHistory.bin2.push(levels[1]);

    chartHistory.bin3.push(levels[2]);

    if (chartHistory.labels.length > MAX_READINGS) {

        chartHistory.labels.shift();

        chartHistory.timestamps.shift();

        chartHistory.bin1.shift();

        chartHistory.bin2.shift();

        chartHistory.bin3.shift();

    }

    wasteChart.update("none");

    updatePredictions();

}

// ==========================================
// ALERT MANAGEMENT
// ==========================================

// ==========================================
// SMART ALERT MANAGEMENT
// ==========================================

function updateAlerts(alerts) {

    const alertBox = document.getElementById("alertBox");

    alertBox.innerHTML = "";

    // No alerts

    if (!Array.isArray(alerts) || alerts.length === 0) {

        alertBox.innerHTML = `
            <div class="alert-card success">
                <span class="alert-icon">✅</span>

                <div>
                    <h3>All Systems Normal</h3>
                    <p>No active alerts. All bins are operating normally.</p>
                </div>
            </div>
        `;

        return;
    }


    // Display individual alerts

    alerts.forEach(message => {

        const text = String(message).toLowerCase();

        let severity = "warning";
        let icon = "⚠️";
        let title = "Waste Management Warning";


        // Critical alerts

        if (
            text.includes("gas") ||
            text.includes("temperature") ||
            text.includes("fault")
        ) {

            severity = "critical";
            icon = "🚨";
            title = "Critical Alert";

        }

        // Bin collection warning

        else if (text.includes("full") || text.includes("collection")) {

            severity = "warning";
            icon = "⚠️";
            title = "Collection Required";

        }


        // Create alert card

        const card = document.createElement("div");

        card.className = `alert-card ${severity}`;


        const iconElement = document.createElement("span");

        iconElement.className = "alert-icon";

        iconElement.textContent = icon;


        const content = document.createElement("div");

        const heading = document.createElement("h3");

        heading.textContent = title;

        const description = document.createElement("p");

        description.textContent = message;


        content.appendChild(heading);

        content.appendChild(description);

        card.appendChild(iconElement);

        card.appendChild(content);

        alertBox.appendChild(card);

    });

}


// ==========================================
// CONNECTION STATUS
// ==========================================

function setConnectionStatus(connected) {

    const status =
        document.getElementById("connectionStatus");

    const dot =
        document.querySelector(".status-dot");

    if (connected) {

        status.textContent = "Connected to Blynk Cloud";

        dot.style.background = "#16a34a";

    } else {

        status.textContent = "Connection Lost";

        dot.style.background = "#dc2626";

    }

}


// ==========================================
// UPDATE COMPLETE DASHBOARD
// ==========================================

function updateDashboard(data) {

    // Update all three bins

    updateBin(1, data.bin1);
    updateBin(2, data.bin2);
    updateBin(3, data.bin3);


    // Calculate waste levels

    const levels = [
        Number(data.bin1.level) || 0,
        Number(data.bin2.level) || 0,
        Number(data.bin3.level) || 0
    ];


    // Overview calculations

    const average = Math.round(
        levels.reduce((a, b) => a + b, 0) / 3
    );

    document.getElementById("totalBins").textContent = 3;

    document.getElementById("activeBins").textContent =
        data.activeBins;

    document.getElementById("collectionBins").textContent =
        levels.filter(level => level >= 80).length;

    document.getElementById("averageLevel").textContent =
        average + "%";


    // Historical Analytics

    updateChart(levels);


    // System Alerts

    updateAlerts(data.alerts);


    // Connection Status
    updateSensorHealth(data);
    setConnectionStatus(true);

    console.log("Dashboard Updated Successfully", data);

}


// ==========================================
// FETCH LIVE BLYNK DATA
// ==========================================

async function fetchDashboardData() {

    try {

        const response = await fetch(API_URL, {
            cache: "no-store"
        });

        if (!response.ok) {

            throw new Error(
                "Backend returned status " + response.status
            );

        }

        const data = await response.json();


        // Validate response

        if (!data.bin1 || !data.bin2 || !data.bin3) {

            throw new Error("Invalid dashboard data");

        }


        // Update dashboard

        updateDashboard(data);


    }

    catch (error) {

        console.error("Blynk Connection Error:", error);

        setConnectionStatus(false);

    }

}


// ==========================================
// AUTOMATIC DASHBOARD REFRESH
// ==========================================

// Fetch immediately when page opens

fetchDashboardData();


// Fetch fresh data every 3 seconds

setInterval(fetchDashboardData, 3000);
// ==========================================
// PREDICTIVE WASTE COLLECTION ANALYTICS
// ==========================================

function calculatePrediction(readings) {

    const count = readings.length;

    if (count < 2) {

        return {
            rate: null,
            time: "Collecting data"
        };

    }

    const firstIndex = 0;
    const lastIndex = count - 1;

    const firstLevel = readings[firstIndex];

    const lastLevel = readings[lastIndex];

    const firstTime = chartHistory.timestamps[firstIndex];

    const lastTime = chartHistory.timestamps[lastIndex];

    const elapsedHours = (lastTime - firstTime) / 3600000;

    if (elapsedHours <= 0) {

        return {
            rate: null,
            time: "Calculating..."
        };

    }

    // Calculate filling rate

    const rate = (lastLevel - firstLevel) / elapsedHours;

    if (lastLevel >= 100) {

        return {
            rate: Math.max(0, rate),
            time: "FULL - Collect Now"
        };

    }

    if (rate <= 0) {

        return {
            rate: 0,
            time: "Not increasing"
        };

    }

    // Estimate time until 100%

    const remaining = 100 - lastLevel;

    const hoursRemaining = remaining / rate;

    let timeText;

    if (hoursRemaining < 1) {

        timeText = Math.round(hoursRemaining * 60) + " minutes";

    } else if (hoursRemaining < 24) {

        timeText = hoursRemaining.toFixed(1) + " hours";

    } else {

        timeText = (hoursRemaining / 24).toFixed(1) + " days";

    }

    return {
        rate: rate,
        time: timeText
    };

}


// ==========================================
// UPDATE ALL BIN PREDICTIONS
// ==========================================

function updatePredictions() {

    const bins = [

        {
            id: 1,
            readings: chartHistory.bin1
        },

        {
            id: 2,
            readings: chartHistory.bin2
        },

        {
            id: 3,
            readings: chartHistory.bin3
        }

    ];

    const recommendations = [];

    bins.forEach(bin => {

        const prediction = calculatePrediction(bin.readings);

        document.getElementById(`bin${bin.id}FillRate`)
            .textContent = prediction.rate === null
                ? "Collecting data"
                : prediction.rate.toFixed(2) + " %/hr";

        document.getElementById(`bin${bin.id}TimeFull`)
            .textContent = prediction.time;

        const currentLevel =
            bin.readings[bin.readings.length - 1];

        if (currentLevel >= 80) {

            recommendations.push({
                id: bin.id,
                level: currentLevel,
                priority: "HIGH"
            });

        } else if (prediction.rate !== null &&
                   prediction.rate > 0) {

            recommendations.push({
                id: bin.id,
                level: currentLevel,
                priority: "NORMAL"
            });

        }

    });


    // Collection recommendations

    const recommendationBox =
        document.getElementById("collectionRecommendation");

    if (recommendations.length === 0) {

        recommendationBox.textContent =
            "No immediate collection required.";

        return;

    }

    recommendations.sort((a, b) => {

        return b.level - a.level;

    });

    recommendationBox.innerHTML = "";

    recommendations.forEach(item => {

        const message = document.createElement("p");

        message.textContent =
            `Bin ${item.id}: ${item.level}% filled - ${item.priority} collection priority`;

        recommendationBox.appendChild(message);

    });

}
// ==========================================
// SENSOR HEALTH MONITORING
// ==========================================

function updateSensorHealth(data) {

    const sensorStatus =
        document.getElementById("ultrasonicStatus");

    const faultCode =
        document.getElementById("faultCode");

    const systemHealth =
        document.getElementById("systemHealth");

    const fault = Number(data.sensorHealth?.faultCode ?? 0);

    // Update fault code

    faultCode.textContent = fault;

    // Ultrasonic sensor status

    if (fault > 0) {

        sensorStatus.textContent = "FAULT DETECTED";

        sensorStatus.className = "health-fault";

        systemHealth.textContent = "ATTENTION REQUIRED";

        systemHealth.className = "health-fault";

    } else {

        sensorStatus.textContent = "NORMAL";

        sensorStatus.className = "health-normal";

        systemHealth.textContent = "ALL SYSTEMS NORMAL";

        systemHealth.className = "health-normal";

    }

}