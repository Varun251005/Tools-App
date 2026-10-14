import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import WeatherCard from './WeatherCard';

export default function HourlyForecast({ hours, theme }: any) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {hours.map((hour: any, index: number) => {
            let timeStr = new Date(hour.time).getHours();
            let ampm = timeStr >= 12 ? 'PM' : 'AM';
            timeStr = timeStr % 12;
            if (timeStr === 0) timeStr = 12;
            const displayTime = index === 0 ? 'Now' : `${timeStr} ${ampm}`;

            return (
              <WeatherCard 
                key={index}
                time={displayTime} 
                iconUrl={hour.condition.icon} 
                temp={Math.round(hour.temp_c)} 
                theme={theme}
              />
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20, marginBottom: 20 },
  container: { borderRadius: 24, paddingVertical: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  scrollContent: { paddingHorizontal: 15, gap: 15 },
});
