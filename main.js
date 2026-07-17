let chart;

//  API KEY
const apiKey = "ec4df3281e48f4013a055982227528c7";

//  CITY NAMES
const cityNames = {
    delhi: "Delhi",
    chennai: "Chennai",
    jammu: "Jammu",
    jaisalmer: "Jaisalmer",
    mumbai: "Mumbai",
    bangalore: "Bangalore",
    kolkata: "Kolkata",
    shimla: "Shimla",
    hyderabad: "Hyderabad",
    lucknow: "Lucknow",
    guwahati: "Guwahati",
    ahmedabad: "Ahmedabad",
    srinagar: "Srinagar",
    pune: "Pune"
};

// 📍 COORDINATES
const coords = {
    delhi: [28.6, 77.2],
    chennai: [13.08, 80.27],
    jammu: [32.7, 74.8],
    jaisalmer: [26.9, 70.9],
    mumbai: [19.07, 72.87],
    bangalore: [12.97, 77.59],
    kolkata: [22.57, 88.36],
    shimla: [31.1, 77.17],
    hyderabad: [17.38, 78.48],
    lucknow: [26.85, 80.95],
    guwahati: [26.14, 91.73],
    ahmedabad: [23.02, 72.57],
    srinagar: [34.08, 74.79],
    pune: [18.52, 73.85]
};

// 📊 BASE DATA
const baseData = {
    delhi: { roads: 4, power: 5, water: 4, medical: 6 },
    lucknow: { roads: 4, power: 5, water: 4, medical: 5 },

    chennai: { roads: 6, power: 5, water: 8, medical: 6 },
    mumbai: { roads: 6, power: 5, water: 9, medical: 7 },
    kolkata: { roads: 5, power: 4, water: 8, medical: 6 },

    jammu: { roads: 7, power: 6, water: 5, medical: 7 },
    shimla: { roads: 8, power: 6, water: 5, medical: 7 },
    srinagar: { roads: 8, power: 7, water: 6, medical: 8 },

    jaisalmer: { roads: 5, power: 4, water: 9, medical: 5 },
    ahmedabad: { roads: 5, power: 4, water: 6, medical: 5 },

    bangalore: { roads: 3, power: 3, water: 3, medical: 4 },
    hyderabad: { roads: 3, power: 3, water: 3, medical: 4 },
    pune: { roads: 3, power: 3, water: 3, medical: 4 },

    guwahati: { roads: 7, power: 6, water: 10, medical: 7 }
};

//  CITY SCALE FACTOR 
const cityScale = {
    delhi: 3.5,
    mumbai: 4,
    chennai: 3.2,
    kolkata: 3.3,
    bangalore: 2.8,
    hyderabad: 2.8,
    pune: 2.5,
    lucknow: 2.7,
    guwahati: 3,
    jammu: 2.6,
    shimla: 2.4,
    srinagar: 2.7,
    ahmedabad: 2.9,
    jaisalmer: 2.2
};

//  CONTACTS
const contacts = {
    delhi: ["102", "100"],
    chennai: ["108", "1070"],
    jammu: ["1077"],
    jaisalmer: ["108"],
    mumbai: ["1916"],
    bangalore: ["108"],
    kolkata: ["1070"],
    shimla: ["1077"],
    hyderabad: ["108"],
    lucknow: ["100"],
    guwahati: ["1070"],
    ahmedabad: ["108"],
    srinagar: ["1077"],
    pune: ["108"]
};

//  PRIORITY
const priorityLevel = {
    delhi: "Medium",
    chennai: "High",
    jammu: "High",
    jaisalmer: "Low",
    mumbai: "High",
    bangalore: "Low",
    kolkata: "High",
    shimla: "High",
    hyderabad: "Low",
    lucknow: "Low",
    guwahati: "High",
    ahmedabad: "Medium",
    srinagar: "High",
    pune: "Low"
};

const priorityImpact = {
    High: 1.5,
    Medium: 1.2,
    Low: 1
};

// DISASTER
const disasterImpact = {
    normal: 1,
    flood: 1.5,
    earthquake: 1.8,
    cyclone: 1.6
};

//  WEATHER
async function getWeather(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const data = await res.json();

        if (!data.main) return null;

        return {
            temp: data.main.temp,
            weather: data.weather[0].main
        };
    } catch {
        return null;
    }
}

//  MAP
const map = L.map('map').setView([22.5, 78.9], 5);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

Object.keys(coords).forEach(city => {
    const marker = L.marker(coords[city]).addTo(map);
    marker.bindPopup(cityNames[city]);

    marker.on("click", () => {
        document.getElementById("city").value = city;
        map.setView(coords[city], 7);
    });
});

// NEW REALISTIC TIME FUNCTION
function calculateTime(base, multiplier, workers, city) {
    const scale = cityScale[city];

    let time = (base * multiplier * scale) / Math.log(1 + workers);

    return Math.max(2, Math.ceil(time));
}

//  MAIN FUNCTION
async function runEstimator() {

    const workers = parseInt(document.getElementById("workers").value);
    const city = document.getElementById("city").value;
    const disaster = document.getElementById("disaster").value;

    let base = baseData[city];
    let multiplier = disasterImpact[disaster];

    const priority = priorityLevel[city];
    multiplier *= priorityImpact[priority];

    const weather = await getWeather(cityNames[city]);

    if (weather) {
        if (weather.weather.includes("Rain")) multiplier += 0.3;
        if (weather.temp > 40) multiplier += 0.2;
    }

    //  FINAL REALISTIC RESULT
    const result = {
        "Medical Services": calculateTime(base.medical, multiplier, workers, city),
        "Power Grid": calculateTime(base.power, multiplier, workers, city),
        "Road Repair": calculateTime(base.roads, multiplier, workers, city),
        "Water Supply": calculateTime(base.water, multiplier, workers, city)
    };

    const emoji = { High: "🔴", Medium: "🟡", Low: "🟢" };

    let text = `🌍 ${cityNames[city]}\n`;
    text += `${emoji[priority]} Priority: ${priority}\n\n`;

    if (weather) {
        text += `🌦️ ${weather.weather}, ${weather.temp}°C\n\n`;
    }

    text += `📊 Task-wise Recovery:\n\n`;

    for (let t in result) {
        text += `✔ ${t}: ${result[t]} days\n`;
    }

    text += "\n📞 Contacts:\n";
    contacts[city].forEach(c => text += `• ${c}\n`);

    document.getElementById("output").innerText = text;

    drawChart(result);
}

// 📊 CHART
function drawChart(data) {
    const ctx = document.getElementById("chart");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: Object.keys(data),
            datasets: [{
                label: "Recovery Days",
                data: Object.values(data),
                backgroundColor: "rgba(0, 200, 255, 0.8)"
            }]
        },
        options: {
            plugins: {
                legend: {
                    labels: { color: "white" }
                }
            },
            scales: {
                x: { ticks: { color: "white" } },
                y: { ticks: { color: "white" } }
            }
        }
    });
}