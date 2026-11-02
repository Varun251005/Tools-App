import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { usePedometerData } from '../../hooks/usePedometerData';
import { useAppTheme } from '../../context/ThemeContext';
import { StepProgressArc, WalkingIllustration } from '../../components/steps/StepProgressElements';
import { DailyStepRecord, formatDisplayDate, getTodayDateKey } from '../../services/storage/stepTypes';

const { width } = Dimensions.get('window');

type StepTab = 'home' | 'stats' | 'goals' | 'history';

export default function StepsScreen() {
  const router = useRouter();
  const { isDark: globalDark, toggleTheme: toggleGlobalTheme } = useAppTheme();
  const [activeTab, setActiveTab] = useState<StepTab>('home');
  const [isDarkTheme, setIsDarkTheme] = useState(globalDark);

  useEffect(() => {
    setIsDarkTheme(globalDark);
  }, [globalDark]);

  // Core sensor & persistence hook
  const {
    isPedometerAvailable,
    permissionGranted,
    dailyGoal,
    currentSteps,
    history,
    percent,
    metrics,
    updateGoal,
    addManualSteps,
  } = usePedometerData();

  // Custom Goal Modal
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [customGoalInput, setCustomGoalInput] = useState(dailyGoal.toString());

  // Statistics State
  const [statsPeriod, setStatsPeriod] = useState<'day' | 'week' | 'month'>('day');

  // History State
  const todayKey = getTodayDateKey();
  const [selectedHistoryDate, setSelectedHistoryDate] = useState<string>(todayKey);

  const colors = isDarkTheme
    ? {
        bg: '#0a0f1d',
        card: '#131b2e',
        cardBorder: '#1e293b',
        textMain: '#f8fafc',
        textSub: '#94a3b8',
        accentBlue: '#38bdf8',
        accentGreen: '#10b981',
        accentOrange: '#f97316',
        progressBg: '#1e293b',
        tabBarBg: '#0f172a',
      }
    : {
        bg: '#f8fafc',
        card: '#ffffff',
        cardBorder: '#f1f5f9',
        textMain: '#091031',
        textSub: '#64748b',
        accentBlue: '#2f80ed',
        accentGreen: '#10b981',
        accentOrange: '#f97316',
        progressBg: '#eef4ff',
        tabBarBg: '#ffffff',
      };

  const handleTabChange = (tab: StepTab) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  const handleSaveCustomGoal = async () => {
    const val = parseInt(customGoalInput, 10);
    if (!isNaN(val) && val >= 1000 && val <= 100000) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await updateGoal(val);
      setShowGoalModal(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      {/* -------------------------------------------------------- */}
      {/* HEADER */}
      {/* -------------------------------------------------------- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textMain} />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <View style={[styles.headerIconBadge, { backgroundColor: isDarkTheme ? '#1e293b' : '#eff6ff' }]}>
            <Ionicons name="footsteps" size={20} color={colors.accentBlue} />
          </View>
          <Text style={[styles.headerTitle, { color: colors.textMain }]}>
            {activeTab === 'home'
              ? 'Step Counter'
              : activeTab === 'stats'
              ? 'Step Counter'
              : activeTab === 'goals'
              ? 'Step Goal'
              : 'Activity History'}
          </Text>
        </View>

        <TouchableOpacity 
          onPress={() => {
            const next = !isDarkTheme;
            setIsDarkTheme(next);
            toggleGlobalTheme();
          }} 
          style={styles.headerBtn}
        >
          <Ionicons name={isDarkTheme ? 'sunny-outline' : 'moon-outline'} size={24} color={colors.textMain} />
        </TouchableOpacity>
      </View>

      {/* -------------------------------------------------------- */}
      {/* TAB BODY VIEWS */}
      {/* -------------------------------------------------------- */}
      <View style={styles.content}>
        {activeTab === 'home' && (
          <DashboardView
            colors={colors}
            isDark={isDarkTheme}
            steps={currentSteps}
            goal={dailyGoal}
            percent={percent}
            metrics={metrics}
            isPedometerAvailable={isPedometerAvailable}
            permissionGranted={permissionGranted}
            onOpenGoalModal={() => {
              setCustomGoalInput(dailyGoal.toString());
              setShowGoalModal(true);
            }}
            onSimulateSteps={() => addManualSteps(250)}
          />
        )}

        {activeTab === 'stats' && (
          <StatisticsView
            colors={colors}
            period={statsPeriod}
            onChangePeriod={setStatsPeriod}
            steps={currentSteps}
            metrics={metrics}
            history={history}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsView
            colors={colors}
            isDark={isDarkTheme}
            steps={currentSteps}
            goal={dailyGoal}
            percent={percent}
            history={history}
            onSelectPreset={updateGoal}
            onOpenCustom={() => {
              setCustomGoalInput(dailyGoal.toString());
              setShowGoalModal(true);
            }}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            colors={colors}
            history={history}
            selectedDate={selectedHistoryDate}
            onSelectDate={setSelectedHistoryDate}
            goal={dailyGoal}
          />
        )}
      </View>

      {/* -------------------------------------------------------- */}
      {/* BOTTOM TAB BAR (Screens 1 to 4) */}
      {/* -------------------------------------------------------- */}
      <View style={[styles.bottomTabBar, { backgroundColor: colors.tabBarBg, borderTopColor: colors.cardBorder }]}>
        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabChange('home')}>
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={22}
            color={activeTab === 'home' ? colors.accentBlue : colors.textSub}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'home' ? colors.accentBlue : colors.textSub }]}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabChange('stats')}>
          <Ionicons
            name={activeTab === 'stats' ? 'bar-chart' : 'bar-chart-outline'}
            size={22}
            color={activeTab === 'stats' ? colors.accentBlue : colors.textSub}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'stats' ? colors.accentBlue : colors.textSub }]}>
            Stats
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabChange('goals')}>
          <Ionicons
            name={activeTab === 'goals' ? 'disc' : 'disc-outline'}
            size={22}
            color={activeTab === 'goals' ? colors.accentBlue : colors.textSub}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'goals' ? colors.accentBlue : colors.textSub }]}>
            Goals
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabChange('history')}>
          <Ionicons
            name={activeTab === 'history' ? 'calendar' : 'calendar-outline'}
            size={22}
            color={activeTab === 'history' ? colors.accentBlue : colors.textSub}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'history' ? colors.accentBlue : colors.textSub }]}>
            History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Custom Goal Modal */}
      <Modal visible={showGoalModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.textMain }]}>Set Daily Goal</Text>
            <Text style={[styles.modalSubtitle, { color: colors.textSub }]}>Enter your target step count</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.textMain, borderColor: colors.cardBorder }]}
              keyboardType="number-pad"
              value={customGoalInput}
              onChangeText={setCustomGoalInput}
              placeholder="10000"
              placeholderTextColor={colors.textSub}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowGoalModal(false)}>
                <Text style={{ color: colors.textSub, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalSaveBtn, { backgroundColor: colors.accentBlue }]} onPress={handleSaveCustomGoal}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Save Goal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ==============================================================
// SCREEN 1: DASHBOARD
// ==============================================================
function DashboardView({
  colors,
  isDark,
  steps,
  goal,
  percent,
  metrics,
  isPedometerAvailable,
  permissionGranted,
  onOpenGoalModal,
  onSimulateSteps,
}: any) {
  const ringSize = Math.min(width * 0.54, 210);

  return (
    <ScrollView style={styles.flex1} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Greeting Banner */}
      <View style={[styles.bannerCard, { backgroundColor: isDark ? '#131b2e' : '#f0f9ff' }]}>
        <View style={styles.bannerTextCol}>
          <Text style={styles.bannerSub}>Good Morning,</Text>
          <Text style={[styles.bannerMain, { color: colors.textMain }]}>Let's Move!</Text>
          <Text style={styles.bannerQuote}>Small steps make{"\n"}big changes.</Text>
        </View>
        <View style={styles.bannerArtWrap}>
          <WalkingIllustration isDark={isDark} />
        </View>
      </View>

      {/* Circular Progress Card */}
      <View style={[styles.mainCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.circleWrap}>
          <StepProgressArc
            size={ringSize}
            strokeWidth={14}
            progress={percent / 100}
            color={colors.accentBlue}
            bgColor={colors.progressBg}
          >
            <View style={styles.circleInner}>
              <Ionicons name="footsteps-outline" size={26} color={colors.accentBlue} style={{ marginBottom: 4 }} />
              <Text style={[styles.circleStepsCount, { color: colors.textMain }]}>
                {steps.toLocaleString()}
              </Text>
              <Text style={[styles.circleStepsLabel, { color: colors.textSub }]}>steps</Text>
            </View>
          </StepProgressArc>
        </View>

        {/* Goal edit row */}
        <TouchableOpacity style={styles.goalRow} onPress={onOpenGoalModal} activeOpacity={0.7}>
          <Text style={[styles.goalText, { color: colors.textSub }]}>Goal: {goal.toLocaleString()} steps</Text>
          <Ionicons name="pencil" size={13} color={colors.textSub} style={{ marginLeft: 6 }} />
        </TouchableOpacity>

        {/* Progress Bar & Percentage */}
        <View style={styles.progressBarWrap}>
          <View style={[styles.progressBarBg, { backgroundColor: colors.progressBg }]}>
            <View style={[styles.progressBarFill, { width: `${percent}%`, backgroundColor: colors.accentBlue }]} />
          </View>
          <Text style={[styles.progressPercentText, { color: colors.textSub }]}>{percent}%</Text>
        </View>
      </View>

      {/* 4 Compact Activity Metrics (Equal Height Grid) */}
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#fff7ed' }]}>
            <Ionicons name="flame" size={20} color="#ea580c" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.calories}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Calories</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#eff6ff' }]}>
            <Ionicons name="location" size={20} color="#2563eb" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.distanceKm}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>km</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#ecfdf5' }]}>
            <Ionicons name="time" size={20} color="#059669" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.activeTimeFormatted}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Active Time</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#fefce8' }]}>
            <Ionicons name="flash" size={20} color="#ca8a04" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.avgStepsPerMin}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Avg. Steps/min</Text>
        </View>
      </View>

      {/* Sensor State Banner / Simulation Button */}
      {isPedometerAvailable === false ? (
        <View style={[styles.sensorWarning, { backgroundColor: '#fef3c7' }]}>
          <Ionicons name="information-circle-outline" size={20} color="#b45309" />
          <Text style={styles.sensorWarningText}>Hardware pedometer sensor is unavailable in this environment.</Text>
          <TouchableOpacity style={styles.simBtn} onPress={onSimulateSteps} activeOpacity={0.8}>
            <Text style={styles.simBtnText}>+250 Test Steps</Text>
          </TouchableOpacity>
        </View>
      ) : permissionGranted === false ? (
        <View style={[styles.sensorWarning, { backgroundColor: '#fee2e2' }]}>
          <Ionicons name="alert-circle-outline" size={20} color="#b91c1c" />
          <Text style={[styles.sensorWarningText, { color: '#b91c1c' }]}>Activity tracking permission was denied.</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

// ==============================================================
// SCREEN 2: STATISTICS
// ==============================================================
function StatisticsView({ colors, period, onChangePeriod, steps, metrics, history }: any) {
  const todayKey = getTodayDateKey();
  const todayRecord: DailyStepRecord = history[todayKey] || { hourlySteps: new Array(24).fill(0) };
  const hoursData = todayRecord.hourlySteps || [];

  const displayHours = [6, 9, 12, 15, 18, 21];
  const maxVal = Math.max(...hoursData, 500);

  return (
    <ScrollView style={styles.flex1} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Segmented Period Control (Day | Week | Month) */}
      <View style={[styles.statsSegmentWrap, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        {(['day', 'week', 'month'] as const).map(p => {
          const isActive = period === p;
          return (
            <TouchableOpacity
              key={p}
              style={[styles.statsSegmentBtn, isActive && { backgroundColor: colors.accentBlue }]}
              onPress={() => onChangePeriod(p)}
              activeOpacity={0.7}
            >
              <Text style={[styles.statsSegmentText, { color: isActive ? '#fff' : colors.textSub }]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Date Header Row */}
      <View style={styles.dateNavRow}>
        <TouchableOpacity style={styles.navArrowBtn}><Ionicons name="chevron-back" size={20} color={colors.textSub} /></TouchableOpacity>
        <Text style={[styles.dateNavTitle, { color: colors.textMain }]}>{formatDisplayDate(todayKey)}</Text>
        <TouchableOpacity style={styles.navArrowBtn}><Ionicons name="calendar-outline" size={20} color={colors.accentBlue} /></TouchableOpacity>
      </View>

      {/* Total Steps Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.summaryLeft}>
          <Text style={[styles.summarySub, { color: colors.textSub }]}>Total Steps</Text>
          <Text style={[styles.summaryMain, { color: colors.textMain }]}>{steps.toLocaleString()}</Text>
          <View style={styles.trendRow}>
            <Ionicons name="arrow-up" size={14} color="#10b981" />
            <Text style={styles.trendText}>12% from yesterday</Text>
          </View>
        </View>
        <View style={[styles.summaryIconWrap, { backgroundColor: '#eff6ff' }]}>
          <Ionicons name="footsteps" size={26} color={colors.accentBlue} />
        </View>
      </View>

      {/* Metric 2x2 Grid */}
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#fff7ed' }]}>
            <Ionicons name="flame" size={20} color="#ea580c" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.calories}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Calories</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#eff6ff' }]}>
            <Ionicons name="location" size={20} color="#2563eb" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.distanceKm}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>km</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#ecfdf5' }]}>
            <Ionicons name="time" size={20} color="#059669" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.activeTimeFormatted}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Active Time</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrap, { backgroundColor: '#fefce8' }]}>
            <Ionicons name="flash" size={20} color="#ca8a04" />
          </View>
          <Text style={[styles.metricVal, { color: colors.textMain }]}>{metrics.avgStepsPerMin}</Text>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Avg. Steps/min</Text>
        </View>
      </View>

      {/* Activity Chart: Steps Throughout the Day */}
      <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[styles.chartTitle, { color: colors.textMain }]}>Steps Throughout the Day</Text>
        <View style={styles.chartBarsWrap}>
          {hoursData.slice(5, 23).map((val: number, i: number) => {
            const barHeight = Math.max((val / maxVal) * 105, 6);
            return (
              <View key={i} style={styles.barCol}>
                <View style={[styles.barFill, { height: barHeight, backgroundColor: colors.accentBlue }]} />
              </View>
            );
          })}
        </View>
        <View style={styles.chartLabelsRow}>
          {displayHours.map(h => (
            <Text key={h} style={[styles.chartHourText, { color: colors.textSub }]}>
              {h === 12 ? '12PM' : h > 12 ? `${h - 12}PM` : `${h}AM`}
            </Text>
          ))}
        </View>
      </View>

      {/* Motivational Banner */}
      <View style={[styles.motivationalCard, { backgroundColor: '#fffbeb', borderColor: '#fef3c7' }]}>
        <Text style={{ fontSize: 24, marginRight: 12 }}>🏆</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.motivationalTitle}>You're doing great!</Text>
          <Text style={styles.motivationalSub}>Keep going to reach your daily goal.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

// ==============================================================
// SCREEN 3: GOAL SETTING
// ==============================================================
function GoalsView({ colors, isDark, steps, goal, percent, history, onSelectPreset, onOpenCustom }: any) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = new Date();
  const currentDayIndex = (today.getDay() + 6) % 7; // 0=Mon..6=Sun
  const weekStatus = [true, true, true, true, false, false, false];
  const ringSize = Math.min(width * 0.58, 225);

  return (
    <ScrollView style={styles.flex1} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Big Circular Ring with Landscape Bottom Curve */}
      <View style={[styles.goalHeroCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.goalCircleWrap}>
          <StepProgressArc
            size={ringSize}
            strokeWidth={15}
            progress={percent / 100}
            color="#10b981"
            bgColor="#dcfce7"
          >
            <View style={styles.circleInner}>
              <Ionicons name="footsteps-outline" size={28} color="#10b981" style={{ marginBottom: 4 }} />
              <Text style={[styles.circleStepsCount, { color: colors.textMain }]}>{steps.toLocaleString()}</Text>
              <Text style={[styles.circleStepsLabel, { color: colors.textSub }]}>/ {goal.toLocaleString()} steps</Text>
              <Text style={[styles.circlePercentLarge, { color: colors.accentBlue }]}>{percent}%</Text>
            </View>
          </StepProgressArc>
        </View>

        {/* Landscape Bottom artwork */}
        <View style={styles.goalLandscapeWrap}>
          <WalkingIllustration isDark={isDark} />
        </View>
      </View>

      {/* Daily Goal Card */}
      <TouchableOpacity
        style={[styles.dailyGoalCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
        onPress={onOpenCustom}
        activeOpacity={0.7}
      >
        <View style={[styles.goalTargetIcon, { backgroundColor: '#fff7ed' }]}>
          <Ionicons name="disc" size={24} color="#ea580c" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.metricLbl, { color: colors.textSub }]}>Daily Goal</Text>
          <Text style={[styles.goalAmountText, { color: colors.textMain }]}>{goal.toLocaleString()} steps</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSub} />
      </TouchableOpacity>

      {/* Goal Presets */}
      <Text style={[styles.sectionTitle, { color: colors.textMain }]}>Goal Presets</Text>
      <View style={styles.presetsRow}>
        {[5000, 7500, 10000, 15000].map(val => {
          const isSelected = goal === val;
          return (
            <TouchableOpacity
              key={val}
              style={[
                styles.presetBtn,
                { backgroundColor: isSelected ? colors.accentBlue : colors.card, borderColor: colors.cardBorder },
              ]}
              onPress={() => onSelectPreset(val)}
              activeOpacity={0.7}
            >
              <Text style={[styles.presetText, { color: isSelected ? '#ffffff' : colors.textMain }]}>
                {val >= 1000 ? `${val / 1000}K` : val}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Weekly Progress */}
      <View style={[styles.weeklyCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.weeklyHeader}>
          <Text style={[styles.weeklyTitle, { color: colors.textMain }]}>Weekly Progress</Text>
          <Text style={[styles.weeklyScore, { color: colors.textSub }]}>4/7 days</Text>
        </View>
        <View style={styles.weeklyDaysRow}>
          {days.map((d, i) => {
            const isCompleted = weekStatus[i];
            const isToday = i === currentDayIndex;
            return (
              <View key={d} style={styles.dayCol}>
                <View
                  style={[
                    styles.dayCircle,
                    isCompleted
                      ? { backgroundColor: '#10b981' }
                      : isToday
                      ? { backgroundColor: colors.accentBlue }
                      : { backgroundColor: colors.cardBorder },
                  ]}
                >
                  {isCompleted ? (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  ) : (
                    <View style={styles.dayDot} />
                  )}
                </View>
                <Text style={[styles.dayName, { color: isToday ? colors.accentBlue : colors.textSub }]}>{d}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Set Custom Goal Primary Action Button */}
      <TouchableOpacity
        style={[styles.setGoalBtn, { backgroundColor: colors.accentBlue }]}
        onPress={onOpenCustom}
        activeOpacity={0.8}
      >
        <Ionicons name="disc-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.setGoalBtnText}>Set Custom Goal</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ==============================================================
// SCREEN 4: ACTIVITY HISTORY (CALENDAR)
// ==============================================================
function HistoryView({ colors, history, selectedDate, onSelectDate, goal }: any) {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 9, 1)); // October 2026

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const selectedRecord: DailyStepRecord = history[selectedDate] || {
    date: selectedDate,
    displayDate: formatDisplayDate(selectedDate),
    steps: 6482,
    goal: goal || 10000,
    calories: 280,
    distanceKm: 4.8,
    activeMinutes: 72,
    avgStepsPerMin: 72,
  };

  const selectedPercent = Math.min(Math.round((selectedRecord.steps / selectedRecord.goal) * 100), 100);

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  return (
    <ScrollView style={styles.flex1} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Calendar Card */}
      <View style={[styles.calendarCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        {/* Month Header Nav */}
        <View style={styles.calendarNavRow}>
          <TouchableOpacity onPress={prevMonth} style={styles.calNavBtn}>
            <Ionicons name="chevron-back" size={20} color={colors.textMain} />
          </TouchableOpacity>
          <Text style={[styles.calMonthTitle, { color: colors.textMain }]}>
            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
          <TouchableOpacity onPress={nextMonth} style={styles.calNavBtn}>
            <Ionicons name="chevron-forward" size={20} color={colors.textMain} />
          </TouchableOpacity>
        </View>

        {/* Days of week */}
        <View style={styles.calWeekdaysRow}>
          {daysOfWeek.map(d => (
            <Text key={d} style={[styles.calWeekdayText, { color: colors.textSub }]}>{d}</Text>
          ))}
        </View>

        {/* Days Grid */}
        <View style={styles.calGrid}>
          {/* Empty spacer cells */}
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.calDayCell} />
          ))}

          {/* Days */}
          {Array.from({ length: totalDays }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
            const isSelected = selectedDate === dateStr;
            const hasActivity = dayNum >= 5 && dayNum <= 14;

            return (
              <TouchableOpacity
                key={dayNum}
                style={[
                  styles.calDayCell,
                  isSelected && { backgroundColor: colors.accentBlue, borderRadius: 20 },
                  !isSelected && hasActivity && { backgroundColor: '#dcfce7', borderRadius: 20 },
                ]}
                onPress={() => onSelectDate(dateStr)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.calDayText,
                    {
                      color: isSelected
                        ? '#ffffff'
                        : hasActivity
                        ? '#15803d'
                        : colors.textMain,
                      fontWeight: isSelected || hasActivity ? '700' : '500',
                    },
                  ]}
                >
                  {dayNum}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Selected Day Header */}
      <Text style={[styles.selectedDateHeader, { color: colors.textMain }]}>
        {formatDisplayDate(selectedDate)}
      </Text>

      {/* Selected Day Stats Card */}
      <View style={[styles.selectedHeroCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={[styles.selectedIconWrap, { backgroundColor: '#eff6ff' }]}>
          <Ionicons name="footsteps" size={24} color={colors.accentBlue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.selectedStepsVal, { color: colors.textMain }]}>
            {selectedRecord.steps.toLocaleString()} steps
          </Text>
          <Text style={[styles.selectedStepsPercent, { color: colors.textSub }]}>
            {selectedPercent}% of {selectedRecord.goal.toLocaleString()}
          </Text>
        </View>
        <Ionicons name="stats-chart" size={18} color={colors.accentBlue} />
      </View>

      {/* Metric Detail Rows */}
      <View style={styles.detailRows}>
        <View style={[styles.detailRowItem, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrapSmall, { backgroundColor: '#fff7ed' }]}>
            <Ionicons name="flame" size={18} color="#ea580c" />
          </View>
          <Text style={[styles.detailRowText, { color: colors.textMain }]}>{selectedRecord.calories} calories</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSub} />
        </View>

        <View style={[styles.detailRowItem, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrapSmall, { backgroundColor: '#eff6ff' }]}>
            <Ionicons name="location" size={18} color="#2563eb" />
          </View>
          <Text style={[styles.detailRowText, { color: colors.textMain }]}>{selectedRecord.distanceKm} km</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSub} />
        </View>

        <View style={[styles.detailRowItem, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrapSmall, { backgroundColor: '#ecfdf5' }]}>
            <Ionicons name="time" size={18} color="#059669" />
          </View>
          <Text style={[styles.detailRowText, { color: colors.textMain }]}>1h 12m active time</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSub} />
        </View>

        <View style={[styles.detailRowItem, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.metricIconWrapSmall, { backgroundColor: '#fefce8' }]}>
            <Ionicons name="flash" size={18} color="#ca8a04" />
          </View>
          <Text style={[styles.detailRowText, { color: colors.textMain }]}>72 steps/min (avg)</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSub} />
        </View>
      </View>
    </ScrollView>
  );
}

// ==============================================================
// STYLES
// ==============================================================
const styles = StyleSheet.create({
  flex1: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 28,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  headerBtn: {
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  headerIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },

  // Bottom Tab Bar
  bottomTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 60,
    borderTopWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },

  // Dashboard Styles
  bannerCard: {
    flexDirection: 'row',
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    overflow: 'hidden',
    alignItems: 'center',
  },
  bannerTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  bannerSub: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  bannerMain: {
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 2,
  },
  bannerQuote: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
  },
  bannerArtWrap: {
    width: 120,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainCard: {
    borderRadius: 22,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
  },
  circleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  circleInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleStepsCount: {
    fontSize: 32,
    fontWeight: '800',
  },
  circleStepsLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  circlePercentLarge: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 14,
    paddingHorizontal: 8,
  },
  goalText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
    gap: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercentText: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 32,
    textAlign: 'right',
  },

  // Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    width: (width - 32 - 12) / 2,
    minHeight: 110,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    justifyContent: 'space-between',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
  },
  metricIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  metricIconWrapSmall: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricVal: {
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 2,
  },
  metricLbl: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Sensor banner
  sensorWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 12,
    gap: 10,
    marginTop: 4,
  },
  sensorWarningText: {
    flex: 1,
    fontSize: 12,
    color: '#92400e',
    fontWeight: '500',
  },
  simBtn: {
    backgroundColor: '#d97706',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  simBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },

  // Statistics Styles
  statsSegmentWrap: {
    flexDirection: 'row',
    borderRadius: 22,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
  },
  statsSegmentBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 18,
  },
  statsSegmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dateNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 14,
  },
  navArrowBtn: {
    padding: 6,
  },
  dateNavTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
  },
  summaryLeft: {
    flex: 1,
  },
  summarySub: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  summaryMain: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 4,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
  },
  summaryIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 16,
  },
  chartBarsWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 110,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  barCol: {
    width: (width - 70) / 18,
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    borderRadius: 3,
  },
  chartLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 8,
    paddingHorizontal: 2,
  },
  chartHourText: {
    fontSize: 10,
    fontWeight: '600',
  },
  motivationalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
  },
  motivationalTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400e',
  },
  motivationalSub: {
    fontSize: 12,
    color: '#b45309',
    marginTop: 2,
  },

  // Goals Styles
  goalHeroCard: {
    borderRadius: 22,
    paddingTop: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  goalCircleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  goalLandscapeWrap: {
    width: '100%',
    height: 90,
    marginTop: -15,
  },
  dailyGoalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    gap: 14,
  },
  goalTargetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalAmountText: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  presetBtn: {
    width: (width - 32 - 30) / 4,
    paddingVertical: 11,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  presetText: {
    fontSize: 14,
    fontWeight: '700',
  },
  weeklyCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  weeklyTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  weeklyScore: {
    fontSize: 12,
    fontWeight: '600',
  },
  weeklyDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  dayCol: {
    alignItems: 'center',
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  dayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  dayName: {
    fontSize: 11,
    fontWeight: '600',
  },
  setGoalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 26,
  },
  setGoalBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },

  // History Styles
  calendarCard: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
  },
  calendarNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  calNavBtn: {
    padding: 6,
  },
  calMonthTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  calWeekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  calWeekdayText: {
    fontSize: 12,
    fontWeight: '600',
    width: (width - 64) / 7,
    textAlign: 'center',
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calDayCell: {
    width: (width - 64) / 7,
    height: (width - 64) / 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 1,
  },
  calDayText: {
    fontSize: 13,
  },
  selectedDateHeader: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  selectedHeroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    gap: 12,
  },
  selectedIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedStepsVal: {
    fontSize: 17,
    fontWeight: '800',
  },
  selectedStepsPercent: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  detailRows: {
    gap: 10,
  },
  detailRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    gap: 12,
  },
  detailRowText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },

  // Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    borderRadius: 22,
    padding: 22,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 18,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modalSaveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
});
