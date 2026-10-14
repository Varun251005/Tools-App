import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';

export default function WeatherHeader({ location, theme }: { location: string, theme: any }) {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
        <Ionicons name="chevron-back" size={28} color={theme.textMain} />
      </TouchableOpacity>
      
      <View style={styles.locationContainer}>
        <Ionicons name="location" size={18} color="#2f80ed" style={{marginRight: 4}} />
        <Text style={[styles.location, { color: theme.textMain }]}>{location}</Text>
      </View>
      
      <TouchableOpacity style={styles.iconBtn}>
        <Ionicons name="ellipsis-vertical" size={24} color={theme.textMain} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingTop: 10, paddingBottom: 15 },
  iconBtn: { padding: 5 },
  locationContainer: { flexDirection: 'row', alignItems: 'center' },
  location: { fontSize: 20, fontWeight: 'bold' },
});
