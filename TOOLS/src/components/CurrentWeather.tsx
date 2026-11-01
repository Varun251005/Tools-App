import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function CurrentWeather({ temp, condition, feelsLike, iconUrl, date, theme }: any) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.topRow}>
          <Ionicons name="location" size={16} color="rgba(255,255,255,0.8)" />
          <Text style={styles.dateText}>{date}</Text>
        </View>
        
        <View style={styles.contentRow}>
          <View style={styles.textContainer}>
            <Text style={styles.temp}>{temp}°C</Text>
            <Text style={styles.condition}>{condition}</Text>
            <Text style={styles.feelsLike}>Feels like {feelsLike}°C</Text>
          </View>
          <View style={styles.iconContainer}>
            <Image source={{ uri: `https:${iconUrl}` }} style={styles.icon} />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, marginBottom: 20 },
  heroCard: { borderRadius: 24, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dateText: { color: 'rgba(255,255,255,0.9)', fontSize: 14, marginLeft: 6, fontWeight: '500' },
  contentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  textContainer: { flex: 1 },
  temp: { fontSize: 56, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  condition: { fontSize: 18, color: '#fff', fontWeight: '600', marginBottom: 5 },
  feelsLike: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  iconContainer: { justifyContent: 'center', alignItems: 'center' },
  icon: { width: 100, height: 100 },
});
