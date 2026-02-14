const cityInput = document.getElementById('city_input');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');

const currentWeatherCard = document.querySelector('.current-weather');
const daysForecastCard = document.querySelector('.days-forecast');
const hourlyForecastCard = document.querySelector('.hourly-forecast');
const aqiCard = document.getElementById('aqi-card');
const sunriseCard = document.getElementById('sunrise-card');

const humidityVal = document.getElementById('humidityval');
const pressureVal = document.getElementById('pressureval');
const visibilityVal = document.getElementById('visibilityval');
const windVal = document.getElementById('windval');
const feelsLikeVal = document.getElementById('feelslikeval');

const apiKey = '00c477dc2ae3203f90f28d04efbee2e8';
const aqiText = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function kelvinToCelsius(temp) {
  return Math.round(temp - 273.15);
}

function getLocalMoment(unixTime, timezone) {
  return moment.utc(unixTime * 1000).add(timezone, 'seconds');
}

function formatTime(unixTime, timezone) {
  return getLocalMoment(unixTime, timezone).format('hh:mm A');
}

function formatDate(unixTime, timezone) {
  const date = getLocalMoment(unixTime, timezone);
  return `${weekDays[date.day()]}, ${date.date()} ${monthNames[date.month()]} ${date.year()}`;
}

function showError(message) {
  alert(`Weather: ${message}`);
}

function setLoadingState(isLoading) {
  cityInput.disabled = isLoading;
  searchBtn.disabled = isLoading;
  locationBtn.disabled = isLoading;
}

async function fetchJson(url, errorMessage) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error('Network error. Check internet connection.');
  }

  if (!response.ok) {
    throw new Error(`${errorMessage} (HTTP ${response.status})`);
  }

  return response.json();
}

function renderCurrentWeather(data, city, country, state = '') {
  currentWeatherCard.innerHTML = `
    <div class="current-weather-main">
      <div class="details">
        <p>Now</p>
        <h2>${kelvinToCelsius(data.main.temp)}&deg;C</h2>
        <p>${data.weather[0].description}</p>
      </div>
      <div class="weather-icon">
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="weather icon">
      </div>
    </div>
    <div class="separator"></div>
    <div class="card-footer">
      <p><i class="fa-regular fa-calendar"></i>${formatDate(data.dt, data.timezone)}</p>
      <p><i class="fa-solid fa-location-dot"></i>${city}${state ? `, ${state}` : ''}, ${country}</p>
    </div>
  `;

  humidityVal.textContent = `${data.main.humidity}%`;
  pressureVal.textContent = `${data.main.pressure} hPa`;
  visibilityVal.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
  windVal.textContent = `${data.wind.speed} m/s`;
  feelsLikeVal.innerHTML = `${kelvinToCelsius(data.main.feels_like)}&deg;C`;

  sunriseCard.innerHTML = `
    <div class="card-head">
      <p>Sunrise & Sunset</p>
    </div>
    <div class="sunrise-sunset">
      <div class="item">
        <div class="icon"><i class="fa-solid fa-sun"></i></div>
        <div>
          <p>Sunrise</p>
          <h3>${formatTime(data.sys.sunrise, data.timezone)}</h3>
        </div>
      </div>
      <div class="item">
        <div class="icon"><i class="fa-solid fa-moon"></i></div>
        <div>
          <p>Sunset</p>
          <h3>${formatTime(data.sys.sunset, data.timezone)}</h3>
        </div>
      </div>
    </div>
  `;
}

function renderHourlyForecast(forecastData) {
  hourlyForecastCard.innerHTML = '';

  forecastData.list.slice(0, 8).forEach((item) => {
    hourlyForecastCard.innerHTML += `
      <div class="hourly-item">
        <p>${getLocalMoment(item.dt, forecastData.city.timezone).format('hh A')}</p>
        <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="${item.weather[0].description}">
        <h3>${kelvinToCelsius(item.main.temp)}&deg;C</h3>
      </div>
    `;
  });
}

function renderFiveDayForecast(forecastData) {
  const timezone = forecastData.city.timezone;
  const pickByDate = new Map();

  forecastData.list.forEach((item) => {
    const local = getLocalMoment(item.dt, timezone);
    const key = local.format('YYYY-MM-DD');
    const distanceToNoon = Math.abs(local.hour() - 12);

    if (!pickByDate.has(key) || distanceToNoon < pickByDate.get(key).distanceToNoon) {
      pickByDate.set(key, { item, distanceToNoon });
    }
  });

  const todayKey = getLocalMoment(forecastData.list[0].dt, timezone).format('YYYY-MM-DD');
  const nextFive = Array.from(pickByDate.entries())
    .filter(([date]) => date !== todayKey)
    .slice(0, 5)
    .map(([, value]) => value.item);

  daysForecastCard.innerHTML = '';

  nextFive.forEach((item) => {
    const local = getLocalMoment(item.dt, timezone);
    daysForecastCard.innerHTML += `
      <div class="forecast-item">
        <div class="icon-wrapper">
          <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="${item.weather[0].description}">
          <h3>${kelvinToCelsius(item.main.temp)}&deg;C</h3>
        </div>
        <p>${local.date()} ${monthNames[local.month()]}</p>
        <p>${item.weather[0].main}</p>
      </div>
    `;
  });
}

function renderAqiUnavailable() {
  aqiCard.innerHTML = `
    <div class="card-head">
      <p>Air Quality Index</p>
      <span class="air-index aqi-3">Unavailable</span>
    </div>
    <p style="margin-top: 10px; color: #9fb0d1;">AQI data is not available right now.</p>
  `;
}

function renderAqi(data) {
  const details = data?.list?.[0];
  if (!details || !details.main || !details.components) {
    renderAqiUnavailable();
    return;
  }

  const level = details.main.aqi;
  const c = details.components;

  aqiCard.innerHTML = `
    <div class="card-head">
      <p>Air Quality Index</p>
      <span class="air-index aqi-${level}">${aqiText[level - 1]}</span>
    </div>
    <div class="air-indices">
      <div class="item"><p>PM2.5</p><h3>${c.pm2_5.toFixed(1)}</h3></div>
      <div class="item"><p>PM10</p><h3>${c.pm10.toFixed(1)}</h3></div>
      <div class="item"><p>SO2</p><h3>${c.so2.toFixed(1)}</h3></div>
      <div class="item"><p>CO</p><h3>${c.co.toFixed(1)}</h3></div>
      <div class="item"><p>NO</p><h3>${c.no.toFixed(1)}</h3></div>
      <div class="item"><p>NO2</p><h3>${c.no2.toFixed(1)}</h3></div>
      <div class="item"><p>NH3</p><h3>${c.nh3.toFixed(1)}</h3></div>
      <div class="item"><p>O3</p><h3>${c.o3.toFixed(1)}</h3></div>
    </div>
  `;
}

async function getWeatherDetails(city, lat, lon, country, state = '') {
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}`;
  const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

  try {
    const [current, forecast, aqi] = await Promise.all([
      fetchJson(currentUrl, 'Failed to fetch current weather'),
      fetchJson(forecastUrl, 'Failed to fetch forecast'),
      fetchJson(aqiUrl, 'Failed to fetch air quality')
    ]);

    renderCurrentWeather(current, city, country, state);
    renderHourlyForecast(forecast);
    renderFiveDayForecast(forecast);
    renderAqi(aqi);
  } catch (error) {
    showError(error.message);
  }
}

async function getCityCoordinates() {
  const city = cityInput.value.trim();
  if (!city) {
    showError('Please enter a city name.');
    return;
  }

  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`;

  try {
    setLoadingState(true);
    const data = await fetchJson(geoUrl, `Could not find city: ${city}`);

    if (!data.length) {
      throw new Error('City not found.');
    }

    const { name, lat, lon, country, state = '' } = data[0];
    await getWeatherDetails(name, lat, lon, country, state);
  } catch (error) {
    showError(error.message);
  } finally {
    setLoadingState(false);
  }
}

function getUserCoordinates() {
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by this browser.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      const reverseGeo = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${apiKey}`;

      try {
        setLoadingState(true);
        const data = await fetchJson(reverseGeo, 'Could not fetch your location details');

        if (!data.length) {
          throw new Error('Location details unavailable.');
        }

        const { name, country, state = '' } = data[0];
        cityInput.value = name;
        await getWeatherDetails(name, latitude, longitude, country, state);
      } catch (error) {
        showError(error.message);
      } finally {
        setLoadingState(false);
      }
    },
    () => {
      showError('Unable to access your current location.');
    }
  );
}

async function loadDefaultCity() {
  cityInput.value = 'London';
  await getCityCoordinates();
}

searchBtn.addEventListener('click', getCityCoordinates);
locationBtn.addEventListener('click', getUserCoordinates);
cityInput.addEventListener('keyup', (event) => {
  if (event.key === 'Enter') {
    getCityCoordinates();
  }
});

window.addEventListener('load', loadDefaultCity);
