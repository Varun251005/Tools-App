import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import CircularProgress from '../../components/CircularProgress';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function TimerScreen() {
  const [activeTab, setActiveTab] = useState<'stopwatch' | 'timer'>('stopwatch');
  const navigation = useNavigation();

  return (
    <SafeAreaView style={[styles.safeArea, activeTab === 'stopwatch' ? styles.bgStopwatch : styles.bgTimer]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="chevron-back" size={28} color="#091031" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Stopwatch & Timer</Text>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="time-outline" size={28} color="#091031" />
        </TouchableOpacity>
      </View>

      <View style={styles.segmentContainer}>
        <View style={styles.segmentBg}>
          <TouchableOpacity 
            style={[styles.segmentBtn, activeTab === 'stopwatch' && styles.segmentBtnActiveStopwatch]}
            onPress={() => setActiveTab('stopwatch')}
          >
            <Text style={[styles.segmentText, activeTab === 'stopwatch' && styles.segmentTextActive]}>Stopwatch</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.segmentBtn, activeTab === 'timer' && styles.segmentBtnActiveTimer]}
            onPress={() => setActiveTab('timer')}
          >
            <Text style={[styles.segmentText, activeTab === 'timer' && styles.segmentTextActive]}>Timer</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {activeTab === 'stopwatch' ? <StopwatchView /> : <TimerView />}
      </View>
    </SafeAreaView>
  );
}

// --- STOPWATCH ---

function StopwatchView() {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<{ id: string; lapTime: number; totalTime: number }[]>([]);
  
  const startTimeRef = useRef(0);
  const accumulatedRef = useRef(0);
  const currentLapStartRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const update = () => {
    if (!startTimeRef.current) return;
    const now = Date.now();
    setElapsed(accumulatedRef.current + (now - startTimeRef.current));
    rafRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now();
      if (!currentLapStartRef.current) currentLapStartRef.current = startTimeRef.current;
      rafRef.current = requestAnimationFrame(update);
    } else {
      if (startTimeRef.current) {
        accumulatedRef.current += Date.now() - startTimeRef.current;
        startTimeRef.current = 0;
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning]);

  const handleStartPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(false);
    setElapsed(0);
    setLaps([]);
    accumulatedRef.current = 0;
    startTimeRef.current = 0;
    currentLapStartRef.current = 0;
  };

  const handleLap = () => {
    if (!isRunning) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const now = Date.now();
    const currentLapTime = now - currentLapStartRef.current;
    
    setLaps([{ id: now.toString(), lapTime: currentLapTime, totalTime: elapsed }, ...laps]);
    currentLapStartRef.current = now;
  };

  const formatTime = (ms: number) => {
    const mins = Math.floor(ms / 60000).toString().padStart(2, '0');
    const secs = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0');
    const centis = Math.floor((ms % 1000) / 10).toString().padStart(2, '0');
    return `${mins}:${secs}.${centis}`;
  };

  const lapTimes = laps.map(l => l.lapTime);
  const minLap = laps.length > 1 ? Math.min(...lapTimes) : -1;
  const maxLap = laps.length > 1 ? Math.max(...lapTimes) : -1;

  const currentLapElapsed = isRunning ? (Date.now() - currentLapStartRef.current) : 0;
  const progress = (currentLapElapsed % 60000) / 60000;

  return (
    <View style={styles.flex1}>
      <View style={styles.circleContainer}>
        <CircularProgress size={width * 0.7} strokeWidth={15} progress={progress || 0} color="#2f80ed" bgColor="#eef4ff">
          <View style={styles.stopwatchDisplay}>
            <Ionicons name="stopwatch-outline" size={32} color="#2f80ed" style={{ marginBottom: 10 }} />
            <Text style={styles.mainTime}>{formatTime(elapsed)}</Text>
            <View style={styles.timeLabels}>
              <Text style={styles.timeLabel}>MIN</Text>
              <Text style={styles.timeLabel}>SEC</Text>
              <Text style={styles.timeLabel}>MS</Text>
            </View>
          </View>
        </CircularProgress>
      </View>

      <View style={styles.swControls}>
        <TouchableOpacity style={styles.swSideBtn} onPress={handleReset}>
          <Ionicons name="refresh" size={28} color="#091031" />
          <Text style={styles.swBtnText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.swPlayBtn} onPress={handleStartPause}>
          <Ionicons name={isRunning ? "pause" : "play"} size={40} color="#fff" style={!isRunning ? { marginLeft: 5 } : {}} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLap} disabled={!isRunning} style={[styles.swSideBtn, !isRunning && { opacity: 0.5 }]}>
          <Ionicons name="flag" size={28} color="#091031" />
          <Text style={styles.swBtnText}>Lap</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.lapContainer}>
        <View style={styles.lapHeader}>
          <Text style={styles.lapTitle}>Lap List</Text>
          <View style={styles.lapCountBadge}><Text style={styles.lapCountText}>{laps.length} Laps</Text></View>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          {laps.map((lap, index) => {
            const lapNumber = laps.length - index;
            const isFastest = lap.lapTime === minLap;
            const isSlowest = lap.lapTime === maxLap;
            
            return (
              <View key={lap.id} style={styles.lapItem}>
                <View style={[styles.lapNumberBadge, isFastest && styles.bgGreen, isSlowest && styles.bgRed]}>
                  <Text style={[styles.lapNumberText, (isFastest || isSlowest) && { color: '#fff' }]}>{lapNumber}</Text>
                </View>
                <View style={styles.lapContent}>
                  <Text style={styles.lapName}>Lap {lapNumber}</Text>
                  {isFastest && <Text style={styles.fastestText}>Fastest</Text>}
                  {isSlowest && <Text style={styles.slowestText}>Slowest</Text>}
                </View>
                <Text style={[styles.lapTime, isFastest && styles.textGreen, isSlowest && styles.textRed]}>
                  {formatTime(lap.lapTime)}
                </Text>
                <Text style={styles.lapTotal}>{formatTime(lap.totalTime)}</Text>
                <Ionicons name="ellipsis-vertical" size={20} color="#a0a5ba" style={{ marginLeft: 10 }} />
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

// --- TIMER ---

export interface ActiveTimer {
  id: string;
  name: string;
  duration: number;
  endTime: number;
  icon: string;
  color: string;
  pausedAt?: number;
}

function TimerView() {
  const [activeTimers, setActiveTimers] = useState<ActiveTimer[]>([]);
  const [now, setNow] = useState(Date.now());

  const [h, setH] = useState(0);
  const [m, setM] = useState(10);
  const [s, setS] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(interval);
  }, []);

  const addTimer = (mins: number, name: string = 'Quick Timer') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const duration = mins * 60 * 1000;
    const newTimer: ActiveTimer = {
      id: Date.now().toString(),
      name,
      duration,
      endTime: Date.now() + duration,
      icon: 'timer-outline',
      color: '#8b5cf6',
    };
    setActiveTimers(prev => [...prev, newTimer]);
  };

  const startCustomTimer = () => {
    const totalMins = h * 60 + m + s / 60;
    if (totalMins > 0) addTimer(totalMins, 'Custom Timer');
  };

  const cancelTimer = (id: string) => {
    setActiveTimers(prev => prev.filter(t => t.id !== id));
  };

  const togglePause = (timer: ActiveTimer) => {
    setActiveTimers(prev => prev.map(t => {
      if (t.id === timer.id) {
        if (t.pausedAt) {
          const timePaused = Date.now() - t.pausedAt;
          return { ...t, endTime: t.endTime + timePaused, pausedAt: undefined };
        } else {
          return { ...t, pausedAt: Date.now() };
        }
      }
      return t;
    }));
  };

  const formatLeft = (t: ActiveTimer) => {
    const remaining = t.pausedAt ? (t.endTime - t.pausedAt) : (t.endTime - now);
    if (remaining <= 0) return '00:00';
    const totalSecs = Math.ceil(remaining / 1000);
    const mins = Math.floor(totalSecs / 60).toString().padStart(2, '0');
    const secs = (totalSecs % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const getProgress = (t: ActiveTimer) => {
    const remaining = t.pausedAt ? (t.endTime - t.pausedAt) : (t.endTime - now);
    if (remaining <= 0) return 0;
    return remaining / t.duration;
  };

  return (
    <View style={styles.flex1}>
      <View style={styles.pickerContainer}>
        <View style={styles.pickerCol}>
          <TouchableOpacity onPress={() => setH(Math.max(0, h-1))}><Ionicons name="chevron-up" size={24}/></TouchableOpacity>
          <Text style={styles.pickerVal}>{h.toString().padStart(2, '0')}</Text>
          <Text style={styles.pickerLabel}>Hours</Text>
          <TouchableOpacity onPress={() => setH(h+1)}><Ionicons name="chevron-down" size={24}/></TouchableOpacity>
        </View>
        <Text style={styles.pickerColon}>:</Text>
        <View style={styles.pickerCol}>
          <TouchableOpacity onPress={() => setM(m > 0 ? m-1 : 59)}><Ionicons name="chevron-up" size={24}/></TouchableOpacity>
          <Text style={styles.pickerVal}>{m.toString().padStart(2, '0')}</Text>
          <Text style={styles.pickerLabel}>Minutes</Text>
          <TouchableOpacity onPress={() => setM(m < 59 ? m+1 : 0)}><Ionicons name="chevron-down" size={24}/></TouchableOpacity>
        </View>
        <Text style={styles.pickerColon}>:</Text>
        <View style={styles.pickerCol}>
          <TouchableOpacity onPress={() => setS(s > 0 ? s-1 : 59)}><Ionicons name="chevron-up" size={24}/></TouchableOpacity>
          <Text style={styles.pickerVal}>{s.toString().padStart(2, '0')}</Text>
          <Text style={styles.pickerLabel}>Seconds</Text>
          <TouchableOpacity onPress={() => setS(s < 59 ? s+1 : 0)}><Ionicons name="chevron-down" size={24}/></TouchableOpacity>
        </View>
      </View>

      <View style={styles.quickTimers}>
        {[1, 5, 10, 30].map(mins => (
          <TouchableOpacity key={mins} style={styles.quickBtn} onPress={() => addTimer(mins)}>
            <Text style={styles.quickText}>{mins}</Text>
            <Text style={styles.quickLabel}>min</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.startTimerBtn} onPress={startCustomTimer}>
        <Ionicons name="play" size={20} color="#fff" style={{marginRight: 8}} />
        <Text style={styles.startTimerText}>Start Timer</Text>
      </TouchableOpacity>

      <View style={styles.activeHeader}>
        <Text style={styles.activeTitle}>Active Timers</Text>
        <TouchableOpacity><Text style={styles.addText}>+ Add</Text></TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {activeTimers.map(timer => (
          <View key={timer.id} style={styles.timerCard}>
            <View style={[styles.timerIconWrap, { backgroundColor: timer.color + '20' }]}>
              <Ionicons name={timer.icon as any} size={24} color={timer.color} />
            </View>
            <View style={styles.timerInfo}>
              <Text style={styles.timerName}>{timer.name}</Text>
              <Text style={styles.timerDuration}>{formatLeft(timer)} left</Text>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBar, { width: `${getProgress(timer) * 100}%`, backgroundColor: timer.color }]} />
              </View>
            </View>
            <View style={styles.timerControls}>
              <TouchableOpacity style={styles.tBtn} onPress={() => togglePause(timer)}>
                <Ionicons name={timer.pausedAt ? "play" : "pause"} size={20} color="#8b5cf6" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.tBtnCancel} onPress={() => cancelTimer(timer.id)}>
                <View style={styles.stopSquare} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f5f7ff' },
  bgStopwatch: { backgroundColor: '#f0f5ff' },
  bgTimer: { backgroundColor: '#f8f5ff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#091031' },
  segmentContainer: { alignItems: 'center', marginBottom: 20 },
  segmentBg: { flexDirection: 'row', backgroundColor: '#e2e8f0', borderRadius: 30, padding: 4, width: width * 0.8 },
  segmentBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 26 },
  segmentBtnActiveStopwatch: { backgroundColor: '#2f80ed' },
  segmentBtnActiveTimer: { backgroundColor: '#8b5cf6' },
  segmentText: { fontSize: 16, fontWeight: '600', color: '#64748b' },
  segmentTextActive: { color: '#ffffff' },
  content: { flex: 1, paddingHorizontal: 20 },
  flex1: { flex: 1 },
  
  circleContainer: { alignItems: 'center', marginVertical: 30 },
  stopwatchDisplay: { alignItems: 'center', justifyContent: 'center' },
  mainTime: { fontSize: 42, fontWeight: 'bold', color: '#091031', marginBottom: 10 },
  timeLabels: { flexDirection: 'row', gap: 20 },
  timeLabel: { fontSize: 12, color: '#a0a5ba', fontWeight: 'bold' },
  
  swControls: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginBottom: 40 },
  swSideBtn: { alignItems: 'center' },
  swBtnText: { marginTop: 8, fontSize: 14, fontWeight: '600', color: '#091031' },
  swPlayBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#2f80ed', justifyContent: 'center', alignItems: 'center', shadowColor: '#2f80ed', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
  
  lapContainer: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 20, marginHorizontal: -20 },
  lapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  lapTitle: { fontSize: 18, fontWeight: 'bold', color: '#091031' },
  lapCountBadge: { backgroundColor: '#eef4ff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  lapCountText: { color: '#2f80ed', fontWeight: '600', fontSize: 12 },
  lapItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f2f5' },
  lapNumberBadge: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#f0f2f5', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  lapNumberText: { fontWeight: 'bold', color: '#091031' },
  lapContent: { flex: 1 },
  lapName: { fontSize: 14, fontWeight: '600', color: '#091031' },
  fastestText: { fontSize: 12, color: '#10b981', marginTop: 2 },
  slowestText: { fontSize: 12, color: '#ef4444', marginTop: 2 },
  lapTime: { fontSize: 14, fontWeight: 'bold', color: '#091031', marginRight: 15 },
  lapTotal: { fontSize: 14, color: '#a0a5ba' },
  bgGreen: { backgroundColor: '#10b981' },
  bgRed: { backgroundColor: '#ef4444' },
  textGreen: { color: '#10b981' },
  textRed: { color: '#ef4444' },

  pickerContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 20 },
  pickerCol: { alignItems: 'center', width: 60 },
  pickerVal: { fontSize: 36, fontWeight: 'bold', color: '#091031', marginVertical: 10 },
  pickerLabel: { fontSize: 12, color: '#a0a5ba' },
  pickerColon: { fontSize: 36, fontWeight: 'bold', color: '#e2e8f0', marginHorizontal: 15, marginBottom: 20 },
  
  quickTimers: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  quickBtn: { width: 65, height: 65, borderRadius: 32.5, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  quickText: { fontSize: 18, fontWeight: 'bold', color: '#091031' },
  quickLabel: { fontSize: 12, color: '#64748b' },
  
  startTimerBtn: { flexDirection: 'row', backgroundColor: '#8b5cf6', paddingVertical: 18, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 30, shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 15, elevation: 5 },
  startTimerText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  activeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  activeTitle: { fontSize: 16, fontWeight: 'bold', color: '#091031' },
  addText: { color: '#8b5cf6', fontWeight: '600' },
  
  timerCard: { backgroundColor: '#fff', padding: 15, borderRadius: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  timerIconWrap: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  timerInfo: { flex: 1 },
  timerName: { fontSize: 16, fontWeight: 'bold', color: '#091031', marginBottom: 4 },
  timerDuration: { fontSize: 14, color: '#a0a5ba', marginBottom: 8 },
  progressBarBg: { height: 6, backgroundColor: '#f0f2f5', borderRadius: 3, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: 3 },
  timerControls: { flexDirection: 'row', marginLeft: 15 },
  tBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  tBtnCancel: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ffeef0', justifyContent: 'center', alignItems: 'center' },
  stopSquare: { width: 12, height: 12, backgroundColor: '#ef4444', borderRadius: 2 }
});
