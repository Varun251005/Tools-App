import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function WeatherStats({ humidity, wind, uv, pressure, theme }: any) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
        <View style={styles.statItem}>
          <Ionicons name="water" size={24} color="#4facfe" />
          <View style={styles.statTextContainer}>
            <Text style={[styles.value, { color: theme.textMain }]}>{humidity}%</Text>
            <Text style={[styles.label, { color: theme.textSub }]}>Humidity</Text>
          </View>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="leaf" size={24} color="#4facfe" />
          <View style={styles.statTextContainer}>
            <Text style={[styles.value, { color: theme.textMain }]}>{wind} km/h</Text>
            <Text style={[styles.label, { color: theme.textSub }]}>Wind</Text>
          </View>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="sunny" size={24} color="#ff9a44" />
          <View style={styles.statTextContainer}>
            <Text style={[styles.value, { color: theme.textMain }]}>{uv}</Text>
            <Text style={[styles.label, { color: theme.textSub }]}>UV Index</Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <Ionicons name="speedometer" size={24} color="#a18cd1" />
          <View style={styles.statTextContainer}>
            <Text style={[styles.value, { color: theme.textMain }]}>{pressure}</Text>
            <Text style={[styles.label, { color: theme.textSub }]}>Pressure</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20, marginBottom: 20 },
  container: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 10, borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  statItem: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'center' },
  statTextContainer: { marginLeft: 6 },
  value: { fontSize: 14, fontWeight: 'bold' },
  label: { fontSize: 10 },
});
