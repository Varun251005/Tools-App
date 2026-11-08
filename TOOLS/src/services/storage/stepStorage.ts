import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyStepRecord, calculateStepMetrics, getTodayDateKey, formatDisplayDate } from './stepTypes';

const STEP_GOAL_KEY = '@step_counter_goal';
const STEP_HISTORY_KEY = '@step_counter_history';
const DEFAULT_GOAL = 10000;

// Curated 14-day history ending on today so the app feels alive out of the box
const generateSeedHistory = (goal: number): Record<string, DailyStepRecord> => {
  const history: Record<string, DailyStepRecord> = {};
  const today = new Date();

  // Days offset from today
  const sampleSteps = [6482, 7890, 10240, 5420, 8910, 11400, 6800, 9200, 8400, 10500, 4300, 7900, 10100, 6200];

  for (let i = 0; i < sampleSteps.length; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateKey = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
    const steps = sampleSteps[i];
    const metrics = calculateStepMetrics(steps);

    // Distribution throughout 24 hours
    const hourlySteps = new Array(24).fill(0);
    const morningBoost = Math.round(steps * 0.35);
    const afternoonBoost = Math.round(steps * 0.45);
    const eveningBoost = steps - morningBoost - afternoonBoost;

    hourlySteps[7] = Math.round(morningBoost * 0.3);
    hourlySteps[8] = Math.round(morningBoost * 0.4);
    hourlySteps[9] = Math.round(morningBoost * 0.3);

    hourlySteps[12] = Math.round(afternoonBoost * 0.3);
    hourlySteps[14] = Math.round(afternoonBoost * 0.4);
    hourlySteps[16] = Math.round(afternoonBoost * 0.3);

    hourlySteps[18] = Math.round(eveningBoost * 0.5);
    hourlySteps[19] = Math.round(eveningBoost * 0.5);

    history[dateKey] = {
      date: dateKey,
      displayDate: formatDisplayDate(dateKey),
      steps,
      goal,
      calories: metrics.calories,
      distanceKm: metrics.distanceKm,
      activeMinutes: metrics.activeMinutes,
      avgStepsPerMin: metrics.avgStepsPerMin,
      hourlySteps,
    };
  }

  return history;
};

export const getStoredGoal = async (): Promise<number> => {
  try {
    const val = await AsyncStorage.getItem(STEP_GOAL_KEY);
    return val ? parseInt(val, 10) : DEFAULT_GOAL;
  } catch {
    return DEFAULT_GOAL;
  }
};

export const saveStoredGoal = async (goal: number): Promise<void> => {
  try {
    await AsyncStorage.setItem(STEP_GOAL_KEY, goal.toString());
  } catch (e) {
    console.error('Error saving step goal:', e);
  }
};

export const getStoredHistory = async (currentGoal: number): Promise<Record<string, DailyStepRecord>> => {
  try {
    const raw = await AsyncStorage.getItem(STEP_HISTORY_KEY);
    if (!raw) {
      const seeded = generateSeedHistory(currentGoal);
      await AsyncStorage.setItem(STEP_HISTORY_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading step history:', e);
    return generateSeedHistory(currentGoal);
  }
};

export const updateTodayRecord = async (steps: number, goal: number): Promise<DailyStepRecord> => {
  const dateKey = getTodayDateKey();
  const history = await getStoredHistory(goal);
  const metrics = calculateStepMetrics(steps);

  const existing = history[dateKey];
  const hourlySteps = existing?.hourlySteps || new Array(24).fill(0);
  const currentHour = new Date().getHours();
  hourlySteps[currentHour] = Math.max(hourlySteps[currentHour] || 0, Math.round(steps / 10));

  const updatedRecord: DailyStepRecord = {
    date: dateKey,
    displayDate: formatDisplayDate(dateKey),
    steps,
    goal,
    calories: metrics.calories,
    distanceKm: metrics.distanceKm,
    activeMinutes: metrics.activeMinutes,
    avgStepsPerMin: metrics.avgStepsPerMin,
    hourlySteps,
  };

  history[dateKey] = updatedRecord;
  try {
    await AsyncStorage.setItem(STEP_HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Error saving today record:', e);
  }

  return updatedRecord;
};

