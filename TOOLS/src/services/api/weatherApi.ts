import axios from 'axios';

const WEATHER_API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const BASE_URL = 'https://api.weatherapi.com/v1';

export const fetchWeather = async (lat: number, lon: number) => {
  if (!WEATHER_API_KEY) {
    throw new Error('Weather API key is missing. Please add EXPO_PUBLIC_WEATHER_API_KEY to your .env file.');
  }
  const response = await axios.get(`${BASE_URL}/forecast.json`, {
    params: {
      key: WEATHER_API_KEY,
      q: `${lat},${lon}`,
      days: 7,
      aqi: 'no',
      alerts: 'no'
    }
  });
  return response.data;
};
