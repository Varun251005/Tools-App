export interface DailyStepRecord {
  date: string; // YYYY-MM-DD
  displayDate: string; // e.g. Mon, 14 Oct 2026
  steps: number;
  goal: number;
  calories: number;
  distanceKm: number;
  activeMinutes: number;
  avgStepsPerMin: number;
  hourlySteps: number[]; // 24 hours (0..23)
}

export interface StepSummary {
  todaySteps: number;
  dailyGoal: number;
  calories: number;
  distanceKm: number;
  activeMinutes: number;
  avgStepsPerMin: number;
  percent: number;
  isSensorLive: boolean;
}

// Estimates:
// Average stride length: 0.74 meters -> 1 km ≈ 1350 steps
// Average calories burned: ~0.043 kcal per step for 70kg person
// Average walking cadence: ~100-115 steps/min -> active minutes = steps / 90
export const calculateStepMetrics = (steps: number) => {
  const calories = Math.round(steps * 0.043);
  const distanceKm = parseFloat((steps * 0.00074).toFixed(1));
  const activeMinutes = Math.round(steps / 90);
  const hours = Math.floor(activeMinutes / 60);
  const mins = activeMinutes % 60;
  const activeTimeFormatted = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  const avgStepsPerMin = activeMinutes > 0 ? Math.round(steps / activeMinutes) : 0;

  return {
    calories,
    distanceKm,
    activeMinutes,
    activeTimeFormatted,
    avgStepsPerMin,
  };
};

export const getTodayDateKey = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDisplayDate = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

