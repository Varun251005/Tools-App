import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../context/ThemeContext';

export default function SettingsScreen() {
  const { colors, isDark, themeMode, setThemeMode, toggleTheme } = useAppTheme();

  return (
    <View style={styles.container}>
      <Text>Settings (Coming Soon)</Text>
    </View>
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textMain }]}>Settings</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSub }]}>APPEARANCE</Text>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: isDark ? '#1e293b' : '#eff6ff' }]}>
                <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={colors.accent} />
              </View>
              <View>
                <Text style={[styles.rowTitle, { color: colors.textMain }]}>Dark Mode</Text>
                <Text style={[styles.rowSubtitle, { color: colors.textSub }]}>
                  {themeMode === 'system' ? 'System default' : isDark ? 'Dark theme' : 'Light theme'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#cbd5e1', true: colors.accent }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

          <View style={styles.modeSelector}>
            {(['light', 'dark', 'system'] as const).map(mode => {
              const active = themeMode === mode;
              return (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.modeButton,
                    active && { backgroundColor: colors.accent },
                    !active && { backgroundColor: isDark ? '#1e293b' : '#f1f5f9' },
                  ]}
                  onPress={() => setThemeMode(mode)}
                >
                  <Text style={[styles.modeText, { color: active ? '#ffffff' : colors.textSub }]}>
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, marginTop: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSub }]}>ABOUT</Text>
          <View style={styles.aboutRow}>
            <Text style={[styles.rowTitle, { color: colors.textMain }]}>App Version</Text>
            <Text style={[styles.aboutVal, { color: colors.textSub }]}>2.0.0 (Expo SDK 58)</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          <View style={styles.aboutRow}>
            <Text style={[styles.rowTitle, { color: colors.textMain }]}>Framework</Text>
            <Text style={[styles.aboutVal, { color: colors.textSub }]}>React Native 0.88</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' }
  safeArea: { flex: 1 },
  container: { flex: 1, padding: 20 },
  header: { marginBottom: 24, marginTop: 10 },
  title: { fontSize: 28, fontWeight: 'bold' },
  card: { borderRadius: 20, padding: 18, borderWidth: 1 },
  sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowSubtitle: { fontSize: 12, marginTop: 2 },
  divider: { height: 1, marginVertical: 14 },
  modeSelector: { flexDirection: 'row', gap: 8 },
  modeButton: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  modeText: { fontSize: 13, fontWeight: '600' },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  aboutVal: { fontSize: 14 },
});
