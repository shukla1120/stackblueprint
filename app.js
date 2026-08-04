// ---------- Element references ----------
const searchInput = document.getElementById("searchInput");
const suggestionsBox = document.getElementById("suggestions");
const geoBtn = document.getElementById("geoBtn");
const unitToggle = document.getElementById("unitToggle");
const pincodeInput = document.getElementById("pincodeInput");
const pincodeCountry = document.getElementById("pincodeCountry");
const pincodeBtn = document.getElementById("pincodeBtn");
const pincodeError = document.getElementById("pincodeError");

const locationName = document.getElementById("locationName");
const coordsEl = document.getElementById("coords");
const tempNum = document.getElementById("tempNum");
const tempUnit = document.getElementById("tempUnit");
const conditionEl = document.getElementById("condition");
const feelsLikeEl = document.getElementById("feelsLike");
const iconStage = document.getElementById("iconStage");
const needle = document.getElementById("needle");
const windSpeedEl = document.getElementById("windSpeed");

const hourlyStrip = document.getElementById("hourlyStrip");
const dailyList = document.getElementById("dailyList");

const statHumidity = document.getElementById("statHumidity");
const statPressure = document.getElementById("statPressure");
const statUv = document.getElementById("statUv");
const statPrecip = document.getElementById("statPrecip");
const statSunrise = document.getElementById("statSunrise");
const statSunset = document.getElementById("statSunset");

const gaugeHumidity = document.getElementById("gaugeHumidity");
const gaugePressure = document.getElementById("gaugePressure");
const gaugeUv = document.getElementById("gaugeUv");
const gaugePrecip = document.getElementById("gaugePrecip");

// ---------- State ----------
let unit = "c"; // "c" or "f"
let current = { lat: null, lon: null, label: "" };
let searchTimer = null;
let activeSuggestionIndex = -1;

// ---------- Weather code → icon + label ----------
// WMO weather codes, grouped into the categories Open-Meteo uses.
function weatherMeta(code, isDay) {
    const map = {
        0: { label: "Clear sky", icon: isDay ? "sun" : "moon" },
        1: { label: "Mostly clear", icon: isDay ? "sun" : "moon" },
        2: { label: "Partly cloudy", icon: "cloud-sun" },
        3: { label: "Overcast", icon: "cloud" },
        45: { label: "Fog", icon: "fog" },
        48: { label: "Rime fog", icon: "fog" },
        51: { label: "Light drizzle", icon: "drizzle" },
        53: { label: "Drizzle", icon: "drizzle" },
        55: { label: "Dense drizzle", icon: "drizzle" },
        61: { label: "Light rain", icon: "rain" },
        63: { label: "Rain", icon: "rain" },
        65: { label: "Heavy rain", icon: "rain" },
        71: { label: "Light snow", icon: "snow" },
        73: { label: "Snow", icon: "snow" },
        75: { label: "Heavy snow", icon: "snow" },
        80: { label: "Rain showers", icon: "rain" },
        81: { label: "Rain showers", icon: "rain" },
        82: { label: "Violent showers", icon: "rain" },
        95: { label: "Thunderstorm", icon: "storm" },
        96: { label: "Thunderstorm, hail", icon: "storm" },
        99: { label: "Thunderstorm, hail", icon: "storm" }
    };
    return map[code] || { label: "Unsettled", icon: "cloud" };
}

function iconSvg(kind, size = 100) {
    const icons = {
        sun: `<circle cx="32" cy="32" r="12" fill="var(--amber)"/>
              <g stroke="var(--amber)" stroke-width="3" stroke-linecap="round">
              <line x1="32" y1="4" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="60"/>
              <line x1="4" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="60" y2="32"/>
              <line x1="12" y1="12" x2="17" y2="17"/><line x1="47" y1="47" x2="52" y2="52"/>
              <line x1="52" y1="12" x2="47" y2="17"/><line x1="17" y1="47" x2="12" y2="52"/>
              </g>`,
        moon: `<path d="M40 8a24 24 0 1 0 16 40A20 20 0 0 1 40 8z" fill="var(--mist)"/>`,
        cloud: `<path d="M18 42a10 10 0 0 1 3-19.5A14 14 0 0 1 47 20a11 11 0 0 1-2 22H20a10 10 0 0 1-2-.4z" fill="var(--mist)"/>`,
        "cloud-sun": `<circle cx="22" cy="20" r="9" fill="var(--amber)"/>
              <g stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round">
              <line x1="22" y1="4" x2="22" y2="9"/><line x1="8" y1="20" x2="12" y2="20"/>
              <line x1="11" y1="9" x2="14" y2="12"/></g>
              <path d="M20 46a10 10 0 0 1 3-19.5A14 14 0 0 1 49 24a11 11 0 0 1-2 22H22a10 10 0 0 1-2-.4z" fill="var(--mist)"/>`,
        fog: `<g stroke="var(--mist)" stroke-width="3" stroke-linecap="round">
              <line x1="10" y1="24" x2="54" y2="24"/><line x1="6" y1="34" x2="58" y2="34"/>
              <line x1="12" y1="44" x2="52" y2="44"/></g>`,
        drizzle: `<path d="M18 34a10 10 0 0 1 3-19.5A14 14 0 0 1 47 12a11 11 0 0 1-2 22H20a10 10 0 0 1-2-.4z" fill="var(--mist)"/>
              <g stroke="var(--azure)" stroke-width="3" stroke-linecap="round">
              <line x1="22" y1="42" x2="20" y2="50"/><line x1="32" y1="42" x2="30" y2="50"/><line x1="42" y1="42" x2="40" y2="50"/>
              </g>`,
        rain: `<path d="M18 32a10 10 0 0 1 3-19.5A14 14 0 0 1 47 10a11 11 0 0 1-2 22H20a10 10 0 0 1-2-.4z" fill="var(--mist)"/>
              <g stroke="var(--azure)" stroke-width="3.5" stroke-linecap="round">
              <line x1="20" y1="42" x2="16" y2="54"/><line x1="32" y1="42" x2="28" y2="54"/><line x1="44" y1="42" x2="40" y2="54"/>
              </g>`,
        snow: `<path d="M18 30a10 10 0 0 1 3-19.5A14 14 0 0 1 47 8a11 11 0 0 1-2 22H20a10 10 0 0 1-2-.4z" fill="var(--mist)"/>
              <g stroke="var(--cloud)" stroke-width="2.5" stroke-linecap="round">
              <line x1="20" y1="42" x2="20" y2="54"/><line x1="15" y1="47" x2="25" y2="49"/><line x1="25" y1="47" x2="15" y2="49"/>
              <line x1="44" y1="42" x2="44" y2="54"/><line x1="39" y1="47" x2="49" y2="49"/><line x1="49" y1="47" x2="39" y2="49"/>
              </g>`,
        storm: `<path d="M18 30a10 10 0 0 1 3-19.5A14 14 0 0 1 47 8a11 11 0 0 1-2 22H20a10 10 0 0 1-2-.4z" fill="var(--mist)"/>
              <polygon points="34,40 24,54 31,54 27,64 42,48 34,48" fill="var(--amber)"/>`
    };
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}">${icons[kind] || icons.cloud}</svg>`;
}

// ---------- Fetch helpers ----------
async function geocode(query) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    return data.results || [];
}

async function fetchForecast(lat, lon) {
    const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,is_day",
        hourly: "temperature_2m,weather_code,precipitation_probability",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
        timezone: "auto",
        temperature_unit: unit === "c" ? "celsius" : "fahrenheit",
        wind_speed_unit: "kmh",
        forecast_days: "7"
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    return res.json();
}

// ---------- Rendering ----------
function renderAll(data) {
    const c = data.current;
    const meta = weatherMeta(c.weather_code, c.is_day === 1);

    tempNum.textContent = Math.round(c.temperature_2m);
    tempUnit.textContent = unit === "c" ? "°C" : "°F";
    conditionEl.textContent = meta.label;
    feelsLikeEl.textContent = `Feels like ${Math.round(c.apparent_temperature)}°${unit === "c" ? "C" : "F"}`;
    iconStage.innerHTML = iconSvg(meta.icon, 100);

    needle.style.transform = `rotate(${c.wind_direction_10m}deg)`;
    windSpeedEl.textContent = Math.round(c.wind_speed_10m);

    statHumidity.textContent = `${c.relative_humidity_2m}%`;
    gaugeHumidity.style.width = `${c.relative_humidity_2m}%`;

    statPressure.textContent = `${Math.round(c.surface_pressure)} hPa`;
    // Typical sea-level range ~ 970–1050 hPa, map to a 0–100 gauge
    const pressurePct = Math.min(100, Math.max(0, ((c.surface_pressure - 970) / (1050 - 970)) * 100));
    gaugePressure.style.width = `${pressurePct}%`;

    const uv = data.daily.uv_index_max[0];
    statUv.textContent = uv.toFixed(1);
    gaugeUv.style.width = `${Math.min(100, (uv / 11) * 100)}%`;

    const precip = data.daily.precipitation_probability_max[0];
    statPrecip.textContent = `${precip}%`;
    gaugePrecip.style.width = `${precip}%`;

    statSunrise.textContent = formatHM(data.daily.sunrise[0]);
    statSunset.textContent = formatHM(data.daily.sunset[0]);

    renderHourly(data);
    renderDaily(data);
}

function formatHM(isoString) {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderHourly(data) {
    hourlyStrip.innerHTML = "";
    const nowIndex = data.hourly.time.findIndex(t => new Date(t) >= new Date(data.current.time));
    const start = Math.max(nowIndex, 0);
    const slice = data.hourly.time.slice(start, start + 24);

    slice.forEach((time, i) => {
        const idx = start + i;
        const code = data.hourly.weather_code[idx];
        const temp = Math.round(data.hourly.temperature_2m[idx]);
        const meta = weatherMeta(code, true);
        const hour = new Date(time).toLocaleTimeString([], { hour: "numeric" });

        const card = document.createElement("div");
        card.className = "hour-card";
        card.innerHTML = `
            <p class="hour-time">${i === 0 ? "Now" : hour}</p>
            <div class="hour-icon">${iconSvg(meta.icon, 28)}</div>
            <p class="hour-temp">${temp}°</p>
        `;
        hourlyStrip.appendChild(card);
    });
}

function renderDaily(data) {
    dailyList.innerHTML = "";
    const highs = data.daily.temperature_2m_max;
    const lows = data.daily.temperature_2m_min;
    const weekMin = Math.min(...lows);
    const weekMax = Math.max(...highs);

    data.daily.time.forEach((date, i) => {
        const meta = weatherMeta(data.daily.weather_code[i], true);
        const dayName = i === 0 ? "Today" : new Date(date).toLocaleDateString([], { weekday: "short" });

        const hi = Math.round(highs[i]);
        const lo = Math.round(lows[i]);
        const leftPct = ((lo - weekMin) / (weekMax - weekMin || 1)) * 100;
        const widthPct = ((hi - lo) / (weekMax - weekMin || 1)) * 100;

        const row = document.createElement("div");
        row.className = "day-row";
        row.innerHTML = `
            <p class="day-name">${dayName}</p>
            <div class="day-icon">${iconSvg(meta.icon, 24)}</div>
            <div class="day-bar-track">
                <div class="day-bar-fill" style="left:${leftPct}%; width:${Math.max(widthPct, 6)}%;"></div>
            </div>
            <p class="day-range"><span class="hi">${hi}°</span> / ${lo}°</p>
        `;
        dailyList.appendChild(row);
    });
}

// ---------- Pincode lookup ----------
// Nominatim (OpenStreetMap) resolves a postal code straight to coordinates in one call —
// far more accurate than guessing coordinates from a district/city name search, which can
// collide with same-named places elsewhere.
async function lookupPincode() {
    const code = pincodeInput.value.trim();
    const country = pincodeCountry.value;
    pincodeError.textContent = "";

    if (!code) {
        pincodeError.textContent = "Enter a pincode first.";
        return;
    }

    pincodeBtn.textContent = "…";
    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&postalcode=${encodeURIComponent(code)}&countrycodes=${country}&addressdetails=1&limit=1`;
        const res = await fetch(url, { headers: { "Accept-Language": "en" } });
        const results = await res.json();

        if (!results.length) {
            pincodeError.textContent = "Pincode not found.";
            return;
        }

        const place = results[0];
        const addr = place.address || {};
        const locality = addr.city || addr.town || addr.village || addr.suburb || addr.county || addr.state_district;
        const label = [locality, addr.state].filter(Boolean).join(", ") || place.display_name.split(",")[0];

        suggestionsBox.classList.add("hidden");
        loadLocation(parseFloat(place.lat), parseFloat(place.lon), label);
    } catch (err) {
        pincodeError.textContent = "Couldn't look that up — try again.";
        console.error(err);
    } finally {
        pincodeBtn.textContent = "Go";
    }
}

pincodeBtn.addEventListener("click", lookupPincode);
pincodeInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") lookupPincode();
});

// ---------- Location loading ----------
async function loadLocation(lat, lon, label) {
    current = { lat, lon, label };
    locationName.textContent = label;
    coordsEl.textContent = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
    conditionEl.textContent = "Reading the sky…";
    try {
        const data = await fetchForecast(lat, lon);
        renderAll(data);
    } catch (err) {
        conditionEl.textContent = "Couldn't load forecast — try again.";
        console.error(err);
    }
}

function useGeolocation() {
    if (!navigator.geolocation) return;
    locationName.textContent = "Locating…";
    navigator.geolocation.getCurrentPosition(
        pos => loadLocation(pos.coords.latitude, pos.coords.longitude, "Current Location"),
        () => {
            // Fallback if permission is denied
            loadLocation(51.5072, -0.1276, "London, United Kingdom");
        }
    );
}

// ---------- Search ----------
searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const query = searchInput.value.trim();
    if (query.length < 2) {
        suggestionsBox.classList.add("hidden");
        return;
    }
    searchTimer = setTimeout(async () => {
        const results = await geocode(query);
        renderSuggestions(results);
    }, 300);
});

function renderSuggestions(results) {
    activeSuggestionIndex = -1;
    if (!results.length) {
        suggestionsBox.classList.add("hidden");
        return;
    }
    suggestionsBox.innerHTML = "";
    results.forEach(place => {
        const item = document.createElement("div");
        item.className = "suggestion-item";
        const region = [place.admin1, place.country].filter(Boolean).join(", ");
        item.innerHTML = `${place.name}<span class="suggestion-sub">${region}</span>`;
        item.addEventListener("click", () => {
            searchInput.value = place.name;
            suggestionsBox.classList.add("hidden");
            loadLocation(place.latitude, place.longitude, `${place.name}${place.country ? ", " + place.country : ""}`);
        });
        suggestionsBox.appendChild(item);
    });
    suggestionsBox.classList.remove("hidden");
}

document.addEventListener("click", (e) => {
    if (!suggestionsBox.contains(e.target) && e.target !== searchInput) {
        suggestionsBox.classList.add("hidden");
    }
});

// ---------- Unit toggle ----------
unitToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".unit-btn");
    if (!btn) return;
    unit = btn.dataset.unit;
    document.querySelectorAll(".unit-btn").forEach(b => b.classList.toggle("active", b === btn));
    if (current.lat !== null) {
        loadLocation(current.lat, current.lon, current.label);
    }
});

// ---------- Geolocation button ----------
geoBtn.addEventListener("click", useGeolocation);

// ---------- Init ----------
useGeolocation();