import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, SafeAreaView, StatusBar, Text, View, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';

import WeatherHeader from '../../components/WeatherHeader';
import CurrentWeather from '../../components/CurrentWeather';
import WeatherStats from '../../components/WeatherStats';
import HourlyForecast from '../../components/HourlyForecast';
import DailyForecast from '../../components/DailyForecast';
import { fetchWeather } from '../../services/api/weatherApi';

export const weatherThemes = {
  day: {
    background: '#eef5ff',
    textMain: '#091031',
    textSub: '#5a6b8c',
    cardBg: '#ffffff',
    heroGradient: ['#4facfe', '#00f2fe'],
    statsBg: '#ffffff',
  },
  evening: {
    background: '#ffeee8',
    textMain: '#2d1b19',
    textSub: '#8a6b65',
    cardBg: '#ffffff',
    heroGradient: ['#ff9a44', '#fc6076'],
    statsBg: '#ffffff',
  },
  night: {
    background: '#0f172a',
    textMain: '#ffffff',
    textSub: '#94a3b8',
    cardBg: '#1e293b',
    heroGradient: ['#1e3c72', '#2a5298'],
    statsBg: '#1e293b',
  }
};

export default function WeatherScreen() {
  const [location, setLocation] = useState<{lat: number, lon: number} | null>(null);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Permission to access location was denied');
        return;
      }

      try {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation({ lat: loc.coords.latitude, lon: loc.coords.longitude });
      } catch (err) {
        setLocationError('Failed to get location');
      }
    })();
  }, []);

  const { data, isLoading, error } = useQuery({
    queryKey: ['weather', location?.lat, location?.lon],
    queryFn: () => fetchWeather(location!.lat, location!.lon),
    enabled: !!location,
  });

  if (locationError) {
    return <View style={styles.center}><Text style={styles.errorText}>{locationError}</Text></View>;
  }
  if (!location || isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#2f80ed" /><Text style={styles.loadingText}>Fetching local weather...</Text></View>;
  }
  if (error) {
    return <View style={styles.center}><Text style={styles.errorText}>{(error as Error).message}</Text></View>;
  }
  if (!data) return null;

  // Determine theme
  const localTime = new Date(data.location.localtime);
  const hour = localTime.getHours();
  let themeKey: 'day' | 'evening' | 'night' = 'day';
  if (data.current.is_day === 0) {
    themeKey = 'night';
  } else if (hour >= 16 && hour <= 19) {
    themeKey = 'evening';
  }
  const theme = weatherThemes[themeKey];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={themeKey === 'night' ? "light-content" : "dark-content"} />
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
        <WeatherHeader location={data.location.name} theme={theme} />
        <CurrentWeather 
          temp={Math.round(data.current.temp_c)}
          condition={data.current.condition.text}
          feelsLike={Math.round(data.current.feelslike_c)}
          iconUrl={data.current.condition.icon}
          date={localTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          theme={theme}
        />
        <WeatherStats 
          humidity={data.current.humidity}
          wind={data.current.wind_kph}
          uv={data.current.uv}
          pressure={data.current.pressure_mb}
          theme={theme}
        />
        <HourlyForecast 
          hours={data.forecast.forecastday[0].hour.slice(new Date().getHours(), new Date().getHours() + 24)} 
          theme={theme}
        />
        <DailyForecast 
          days={data.forecast.forecastday} 
          theme={theme}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { color: '#ff3b30', fontSize: 16, textAlign: 'center' },
  loadingText: { marginTop: 10, color: '#555', fontSize: 16 },
});
