import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, SafeAreaView } from 'react-native';
import { Magnetometer } from 'expo-sensors';
import { useFocusEffect } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const getDirection = (degree: number) => {
  if (degree >= 337.5 || degree < 22.5) return 'N';
  if (degree >= 22.5 && degree < 67.5) return 'NE';
  if (degree >= 67.5 && degree < 112.5) return 'E';
  if (degree >= 112.5 && degree < 157.5) return 'SE';
  if (degree >= 157.5 && degree < 202.5) return 'S';
  if (degree >= 202.5 && degree < 247.5) return 'SW';
  if (degree >= 247.5 && degree < 292.5) return 'W';
  if (degree >= 292.5 && degree < 337.5) return 'NW';
  return '';
};

export default function CompassScreen() {
  const [heading, setHeading] = useState(0);
  const [direction, setDirection] = useState('N');
  const [accuracy, setAccuracy] = useState('High');
  const rotation = useSharedValue(0);

  useFocusEffect(
    React.useCallback(() => {
      let subscription: any = null;

      const subscribe = async () => {
        const isAvailable = await Magnetometer.isAvailableAsync();
        if (!isAvailable) {
          setAccuracy('Unavailable');
          return;
        }
        
        Magnetometer.setUpdateInterval(50);
        subscription = Magnetometer.addListener((data) => {
          let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
          angle = angle >= 0 ? angle : angle + 360;
          
          let finalHeading = Math.round(angle - 90);
          if (finalHeading < 0) finalHeading += 360;
          
          setHeading(finalHeading);
          setDirection(getDirection(finalHeading));
          
          let currentRot = rotation.value % 360;
          if (currentRot < 0) currentRot += 360;
          
          let diff = finalHeading - currentRot;
          if (diff > 180) diff -= 360;
          else if (diff < -180) diff += 360;
          
          rotation.value = withSpring(rotation.value + diff, { damping: 20, stiffness: 90 });
        });
      };

      subscribe();

      return () => {
        if (subscription) subscription.remove();
      };
    }, [])
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${-rotation.value}deg` }]
    };
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.degree}>{heading}°</Text>
          <Text style={styles.direction}>{direction}</Text>
        </View>
        
        <View style={styles.compassContainer}>
          <Animated.View style={[styles.dial, animatedStyle]}>
            <View style={styles.tickNorth} />
            <View style={styles.tickEast} />
            <View style={styles.tickSouth} />
            <View style={styles.tickWest} />
            
            <Text style={[styles.cardinal, styles.n]}>N</Text>
            <Text style={[styles.cardinal, styles.e]}>E</Text>
            <Text style={[styles.cardinal, styles.s]}>S</Text>
            <Text style={[styles.cardinal, styles.w]}>W</Text>
          </Animated.View>
          
          <View style={styles.pointerContainer}>
            <View style={styles.pointerArrow} />
            <View style={styles.pointerCenter} />
          </View>
        </View>

        <Text style={styles.calibration}>
          {accuracy === 'Unavailable' 
            ? 'Magnetometer not available on this device.' 
            : 'If erratic, wave your phone in a figure-8 motion to calibrate.'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#091031' },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 60 },
  degree: { fontSize: 72, fontWeight: '200', color: '#fff' },
  direction: { fontSize: 24, fontWeight: 'bold', color: '#2f80ed' },
  compassContainer: { width: width * 0.8, height: width * 0.8, justifyContent: 'center', alignItems: 'center' },
  dial: { width: '100%', height: '100%', borderRadius: width * 0.4, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  pointerContainer: { position: 'absolute', alignItems: 'center' },
  pointerCenter: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#fff' },
  pointerArrow: { width: 0, height: 0, borderLeftWidth: 10, borderRightWidth: 10, borderBottomWidth: 20, borderStyle: 'solid', backgroundColor: 'transparent', borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#ff3b30', marginBottom: 20 },
  tickNorth: { position: 'absolute', top: 10, width: 2, height: 15, backgroundColor: '#ff3b30' },
  tickSouth: { position: 'absolute', bottom: 10, width: 2, height: 15, backgroundColor: '#fff' },
  tickEast: { position: 'absolute', right: 10, width: 15, height: 2, backgroundColor: '#fff' },
  tickWest: { position: 'absolute', left: 10, width: 15, height: 2, backgroundColor: '#fff' },
  cardinal: { position: 'absolute', color: '#fff', fontSize: 24, fontWeight: 'bold' },
  n: { top: 30, color: '#ff3b30' },
  e: { right: 30 },
  s: { bottom: 30 },
  w: { left: 30 },
  calibration: { color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginHorizontal: 40, marginTop: 60, fontSize: 14 }
});
