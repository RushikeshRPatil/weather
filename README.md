# Weather Dashboard

A responsive weather dashboard built with HTML, CSS, and JavaScript using OpenWeather APIs.

## APIs Used
This project uses only these OpenWeather endpoints:

1. Geocoding by city name:
   `https://api.openweathermap.org/geo/1.0/direct`
2. Reverse geocoding by coordinates:
   `https://api.openweathermap.org/geo/1.0/reverse`
3. Current weather:
   `https://api.openweathermap.org/data/2.5/weather`
4. 5 day / 3 hour forecast:
   `https://api.openweathermap.org/data/2.5/forecast`
5. Air pollution (AQI):
   `https://api.openweathermap.org/data/2.5/air_pollution`

## Features
- Search weather by city name
- Get weather from current location (browser geolocation)
- Current weather card
- Next 8 time slots hourly forecast
- 5-day forecast
- Air quality index and pollutant values
- Sunrise and sunset times
- Weather highlights (humidity, pressure, visibility, wind, feels like)

## Project Structure
- `index.html` - layout and sections
- `style.css` - responsive styling
- `script.js` - API calls, rendering, interactions

## Run Locally
Because this is a static web app, run it using any local static server.

Example using Node.js:

```bash
npx --yes serve -l 5500
```

Open:

`http://localhost:5500`

## API Key
The key is configured in `script.js` as:

`const apiKey = '00c477dc2ae3203f90f28d04efbee2e8';`

If you want to use a different key, replace only that value.

## Notes
- OpenWeather temperatures are returned in Kelvin and converted to Celsius in the app.
- Moment.js (already included in `index.html`) is used for sunrise/sunset local-time formatting.
