const API_GEO = 'https://geocoding-api.open-meteo.com/v1/search?name=';
const API_WEATHER = 'https://api.open-meteo.com/v1/forecast?latitude=';

const weatherCodes = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Foggy", 48: "Foggy with rime", 51: "Light drizzle", 53: "Moderate drizzle",
    55: "Dense drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers", 95: "Thunderstorm",
    96: "Thunderstorm with hail", 99: "Thunderstorm with heavy hail"
};

window.onload = () => getCurrentLocation();

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(displayCurrentWeather, showError);
    } else {
        alert("Geolocation not supported");
    }
}

async function displayCurrentWeather(position) {
    try {
        const { latitude, longitude } = position.coords;
        const url = `${API_WEATHER}${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m`;
        const data = await fetch(url).then(r => r.json());

        updateWeatherDisplay(
            "📍 Current Location",
            data.current.temperature_2m,
            weatherCodes[data.current.weather_code],
            data.current.relative_humidity_2m,
            data.current.wind_speed_10m
        );
    } catch (error) {
        alert("Failed to fetch weather");
    }
}

async function getWeather() {
    const city = document.getElementById("city").value.trim();
    if (!city) return alert("Please enter a city name");

    try {
        const geoData = await fetch(`${API_GEO}${city}&count=1`).then(r => r.json());
        if (!geoData.results || geoData.results.length === 0) return alert("City not found");

        const { latitude, longitude, name, country } = geoData.results[0];
        const url = `${API_WEATHER}${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m`;
        const weatherData = await fetch(url).then(r => r.json());

        updateWeatherDisplay(
            `${name}, ${country || ''}`,
            weatherData.current.temperature_2m,
            weatherCodes[weatherData.current.weather_code],
            weatherData.current.relative_humidity_2m,
            weatherData.current.wind_speed_10m
        );

        document.getElementById("city").value = "";
    } catch (error) {
        alert("Something went wrong");
    }
}

function updateWeatherDisplay(city, temp, condition, humidity, wind) {
    document.getElementById("cityName").innerText = city;
    document.getElementById("temperature").innerText = `${temp}°C`;
    document.getElementById("condition").innerText = condition;
    document.getElementById("humidity").innerText = `💧 Humidity: ${humidity}%`;
    document.getElementById("wind").innerText = `💨 Wind Speed: ${wind} km/h`;

    setWeatherTheme(condition);
}

function setWeatherTheme(condition){

    document.body.className = "";

    condition = condition.toLowerCase();

    if(condition.includes("clear")){
        document.body.classList.add("clear");
    }
    else if(condition.includes("cloud")){
        document.body.classList.add("cloudy");
    }
    else if(condition.includes("rain") || condition.includes("drizzle")){
        document.body.classList.add("rainy");
    }
    else if(condition.includes("snow")){
        document.body.classList.add("snow");
    }
    else if(condition.includes("thunder")){
        document.body.classList.add("thunder");
    }
    else if(condition.includes("fog")){
        document.body.classList.add("fog");
    }
}

function showError() {
    const elements = ["cityName", "temperature", "condition", "humidity", "wind"];
    elements.forEach(id => {
        document.getElementById(id).innerText = id === "cityName" ? "Location access denied" : "-";
    });
}