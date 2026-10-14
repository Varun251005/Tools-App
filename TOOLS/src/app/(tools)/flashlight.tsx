import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

export default function FlashlightScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isOn, setIsOn] = useState(false);
  const [mode, setMode] = useState<'normal' | 'sos' | 'strobe'>('normal');

  // Auto-off timer (5 mins)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isOn) {
      timer = setTimeout(() => {
        setIsOn(false);
        setMode('normal');
      }, 5 * 60 * 1000);
    }
    return () => clearTimeout(timer);
  }, [isOn]);

  // SOS & Strobe logic
  useEffect(() => {
    let interval: ReturnType<typeof setTimeout>;
    if (!isOn) return;

    if (mode === 'strobe') {
      interval = setInterval(() => {
        setIsOn(prev => !prev);
      }, 100); // Fast strobe
    } else if (mode === 'sos') {
      let step = 0;
      const sosPattern = [1, 0, 1, 0, 1, 0, 3, 0, 3, 0, 3, 0, 1, 0, 1, 0, 1, 0, 7, 0];
      // 1 = short blink (on), 3 = long blink (on), 0 = off, 7 = word pause
      
      const playSOS = () => {
        const val = sosPattern[step];
        if (val > 0) {
          setIsOn(true);
          interval = setTimeout(() => {
            setIsOn(false);
            step = (step + 1) % sosPattern.length;
            interval = setTimeout(playSOS, 300); // space between signals
          }, val * 300);
        } else {
          setIsOn(false);
          step = (step + 1) % sosPattern.length;
          interval = setTimeout(playSOS, 300);
        }
      };
      playSOS();
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
        clearTimeout(interval);
      }
    };
  }, [mode, isOn]);

  if (!permission) return <View style={styles.centered}><Text>Requesting permission...</Text></View>;
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Camera permission is needed for the flashlight.</Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={requestPermission}>
          <Text style={styles.btnPrimaryText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const togglePower = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsOn(!isOn);
    if (isOn) setMode('normal'); // reset mode on power off
  };

  return (
    <SafeAreaView style={[styles.safeArea, isOn ? styles.bgOn : styles.bgOff]}>
      {/* Hidden camera to trigger torch */}
      <View style={styles.hiddenCamera}>
        <CameraView style={styles.hiddenCamera} enableTorch={isOn} />
      </View>

      <View style={styles.container}>
        <Text style={[styles.title, isOn ? styles.textDark : styles.textLight]}>
          Flashlight {isOn ? 'ON' : 'OFF'}
        </Text>

        <TouchableOpacity 
          style={[styles.powerBtn, isOn ? styles.powerBtnOn : styles.powerBtnOff]} 
          onPress={togglePower}
          activeOpacity={0.8}
        >
          <Ionicons name="power" size={80} color={isOn ? "#f6d365" : "#7a829e"} />
        </TouchableOpacity>

        <View style={styles.modeContainer}>
          <TouchableOpacity 
            style={[styles.modeBtn, mode === 'sos' && styles.modeBtnActive]} 
            onPress={() => { setMode('sos'); setIsOn(true); }}
          >
            <Text style={[styles.modeText, mode === 'sos' && styles.modeTextActive]}>SOS</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.modeBtn, mode === 'strobe' && styles.modeBtnActive]} 
            onPress={() => { setMode('strobe'); setIsOn(true); }}
          >
            <Text style={[styles.modeText, mode === 'strobe' && styles.modeTextActive]}>Strobe</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.hint, isOn ? styles.textDarkHint : styles.textLightHint]}>
          Auto-off after 5 minutes to save battery
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  bgOff: { backgroundColor: '#091031' },
  bgOn: { backgroundColor: '#ffffff' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  hiddenCamera: { width: 1, height: 1, opacity: 0, position: 'absolute' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 16, color: '#ff3b30', marginBottom: 20, textAlign: 'center' },
  btnPrimary: { backgroundColor: '#2f80ed', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 12 },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  title: { fontSize: 32, fontWeight: 'bold', position: 'absolute', top: 60 },
  textLight: { color: '#ffffff' },
  textDark: { color: '#091031' },
  textLightHint: { color: 'rgba(255,255,255,0.5)' },
  textDarkHint: { color: 'rgba(9,16,49,0.5)' },
  powerBtn: { width: 180, height: 180, borderRadius: 90, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 15 },
  powerBtnOff: { backgroundColor: '#1e2548', borderWidth: 2, borderColor: '#2a325a' },
  powerBtnOn: { backgroundColor: '#fffbe6', borderWidth: 2, borderColor: '#f6d365', shadowColor: '#f6d365', shadowOpacity: 0.5 },
  modeContainer: { flexDirection: 'row', position: 'absolute', bottom: 120, gap: 20 },
  modeBtn: { paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25, backgroundColor: 'rgba(122,130,158,0.2)', borderWidth: 1, borderColor: 'transparent' },
  modeBtnActive: { backgroundColor: 'transparent', borderColor: '#f6d365' },
  modeText: { fontSize: 16, fontWeight: 'bold', color: '#7a829e' },
  modeTextActive: { color: '#f6d365' },
  hint: { position: 'absolute', bottom: 60, fontSize: 14 }
});
