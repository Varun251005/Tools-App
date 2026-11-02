import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

export default function WeatherCard({ time, iconUrl, temp, theme }: any) {
  return (
    <View style={styles.card}>
      <Text style={[styles.time, { color: theme.textSub }]}>{time}</Text>
      <Image source={{ uri: `https:${iconUrl}` }} style={styles.icon} />
      <Text style={[styles.temp, { color: theme.textMain }]}>{temp}°</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', width: 60 },
  time: { fontSize: 14, fontWeight: '500', marginBottom: 10 },
  icon: { width: 40, height: 40, marginBottom: 10 },
  temp: { fontSize: 16, fontWeight: 'bold' },
});
