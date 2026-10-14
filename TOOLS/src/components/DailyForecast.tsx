import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

export default function DailyForecast({ days, theme }: any) {
  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textMain }]}>7 Day Forecast</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All {'>'}</Text>
          </TouchableOpacity>
        </View>

        {days.map((day: any, index: number) => (
          <View style={styles.row} key={index}>
            <Text style={[styles.day, { color: theme.textSub }]}>{index === 0 ? 'Today' : getDayName(day.date)}</Text>
            <View style={styles.iconContainer}>
              <Image source={{ uri: `https:${day.day.condition.icon}` }} style={styles.icon} />
            </View>
            <View style={styles.temps}>
              <Text style={[styles.highTemp, { color: theme.textMain }]}>{Math.round(day.day.maxtemp_c)}°</Text>
              <Text style={[styles.lowTemp, { color: theme.textSub }]}>{Math.round(day.day.mintemp_c)}°</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20, paddingBottom: 40 },
  container: { borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 16, fontWeight: 'bold' },
  seeAll: { fontSize: 14, color: '#2f80ed', fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  day: { flex: 1, fontSize: 16, fontWeight: '500' },
  iconContainer: { flex: 1, alignItems: 'center' },
  icon: { width: 40, height: 40 },
  temps: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 15 },
  highTemp: { fontSize: 16, fontWeight: 'bold' },
  lowTemp: { fontSize: 16, fontWeight: '500' },
});
