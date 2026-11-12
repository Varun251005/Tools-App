import { useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { getStoredGoal, saveStoredGoal, getStoredHistory, updateTodayRecord } from '../services/storage/stepStorage';
import { DailyStepRecord, calculateStepMetrics, getTodayDateKey } from '../services/storage/stepTypes';

export function usePedometerData() {
  const [isPedometerAvailable, setIsPedometerAvailable] = useState<boolean | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [dailyGoal, setDailyGoal] = useState<number>(10000);
  const [currentSteps, setCurrentSteps] = useState<number>(6482);
  const [isRealSensorActive, setIsRealSensorActive] = useState<boolean>(false);
  const [history, setHistory] = useState<Record<string, DailyStepRecord>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const subscriptionRef = useRef<any>(null);
  const appStateRef = useRef<AppStateStatus>((AppState.currentState as AppStateStatus) ?? 'active');

  useEffect(() => {
    let isMounted = true;

    async function init() {
      const storedGoal = await getStoredGoal();
      if (!isMounted) return;
      setDailyGoal(storedGoal);

      const storedHistory = await getStoredHistory(storedGoal);
      if (!isMounted) return;
      setHistory(storedHistory);

      const todayKey = getTodayDateKey();
      if (storedHistory[todayKey]) {
        setCurrentSteps(storedHistory[todayKey].steps);
      }

      // Check sensor availability
      try {
        const isAvailable = await Pedometer.isAvailableAsync();
        if (!isMounted) return;
        setIsPedometerAvailable(isAvailable);

        if (isAvailable) {
          const perm = await Pedometer.requestPermissionsAsync();
          if (!isMounted) return;
          setPermissionGranted(perm.granted);

          if (perm.granted) {
            setIsRealSensorActive(true);

            // Fetch start-of-day step count if supported by platform
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);
            const now = new Date();

            try {
              const pastData = await Pedometer.getStepCountAsync(startOfDay, now);
              if (pastData && pastData.steps > 0 && isMounted) {
                setCurrentSteps(pastData.steps);
                await updateTodayRecord(pastData.steps, storedGoal);
              }
            } catch {
              // getStepCountAsync is not universally supported on all Android chipsets in Expo Go
            }

            // Start live step listener
            startSubscription(storedGoal);
          }
        }
      } catch (err) {
        if (isMounted) setIsPedometerAvailable(false);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    const startSubscription = (goal: number) => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
      try {
        subscriptionRef.current = Pedometer.watchStepCount(result => {
          if (!isMounted) return;
          setCurrentSteps(prev => {
            const updated = prev + result.steps;
            updateTodayRecord(updated, goal);
            return updated;
          });
        });
      } catch (e) {
        console.warn('Could not subscribe to watchStepCount:', e);
      }
    };

    init();

    // Handle AppState (Foreground / Background) transitions safely
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appStateRef.current &&
        typeof appStateRef.current === 'string' &&
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App returned to foreground: refresh today's records
        getStoredGoal().then(goal => {
          getStoredHistory(goal).then(h => {
            if (isMounted) {
              setHistory(h);
              const key = getTodayDateKey();
              if (h[key]) setCurrentSteps(h[key].steps);
            }
          });
        });
      }
      appStateRef.current = nextAppState;
    };

    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      isMounted = false;
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
      appStateSubscription.remove();
    };
  }, []);

  const updateGoal = async (newGoal: number) => {
    setDailyGoal(newGoal);
    await saveStoredGoal(newGoal);
    await updateTodayRecord(currentSteps, newGoal);
    const updatedHistory = await getStoredHistory(newGoal);
    setHistory(updatedHistory);
  };

  const addManualSteps = async (count: number) => {
    const updated = currentSteps + count;
    setCurrentSteps(updated);
    await updateTodayRecord(updated, dailyGoal);
    const updatedHistory = await getStoredHistory(dailyGoal);
    setHistory(updatedHistory);
  };

  const metrics = calculateStepMetrics(currentSteps);
  const percent = Math.min(Math.round((currentSteps / dailyGoal) * 100), 100);

  return {
    isPedometerAvailable,
    permissionGranted,
    isRealSensorActive,
    dailyGoal,
    currentSteps,
    history,
    isLoading,
    percent,
    metrics,
    updateGoal,
    addManualSteps,
  };
}
