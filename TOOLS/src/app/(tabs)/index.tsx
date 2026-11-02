import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');
const cardWidth = (width - 60) / 2; // 2 columns, padding 20 on sides, 20 in middle

const tools = [
  { name: 'Weather', icon: 'partly-sunny', color: '#4facfe', route: '/(tools)/weather' },
  { name: 'Calculator', icon: 'calculator', color: '#ff9a44', route: '/(tools)/calculator' },
  { name: 'QR Tools', icon: 'qr-code', color: '#a18cd1', route: '/(tools)/qr' },
  { name: 'Flashlight', icon: 'flashlight', color: '#f6d365', route: '/(tools)/flashlight' },
  { name: 'Compass', icon: 'compass', color: '#20e2d7', route: '/(tools)/compass' },
  { name: 'Stopwatch & Timer', icon: 'stopwatch', color: '#ff0844', route: '/(tools)/timer' },
  { name: 'News', icon: 'newspaper', color: '#3b8d99', route: '/(tabs)/news' },
  { name: 'Step Counter', icon: 'walk', color: '#b92b27', route: '/(tools)/steps' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();

  const handleToolPress = (route: string) => {
    router.push(route as any);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textMain }]}>Good Evening 👋</Text>
            <Text style={[styles.date, { color: colors.textSub }]}>Sunday, September 27</Text>
          </View>
          <TouchableOpacity 
            style={[styles.moonButton, { backgroundColor: colors.card }]} 
            onPress={toggleTheme}
            activeOpacity={0.7}
          >
            <Ionicons name={isDark ? 'sunny' : 'moon'} size={24} color={isDark ? '#facc15' : '#665bbd'} />
          </TouchableOpacity>
        </View>

        {/* Featured Section */}
        <Text style={[styles.sectionTitle, { color: colors.textMain }]}>Featured</Text>
        <TouchableOpacity onPress={() => handleToolPress('/(tools)/weather')}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.featuredCard}
          >
            <View style={styles.featuredIconContainer}>
              <Ionicons name="partly-sunny" size={32} color="#fff" />
            </View>
            <View style={styles.featuredTextContainer}>
              <Text style={styles.featuredTitle}>Weather</Text>
              <Text style={styles.featuredSubtitle}>27°C • Partly Cloudy in Mysuru</Text>
            </View>
            <View style={styles.featuredArrow}>
              <Ionicons name="chevron-forward" size={24} color="#fff" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Tools Section */}
        <Text style={[styles.sectionTitle, { color: colors.textMain }]}>Tools</Text>
        <View style={styles.grid}>
          {tools.map((tool, index) => (
            <TouchableOpacity 
              key={index} 
              style={[styles.toolCard, { backgroundColor: colors.card, borderColor: colors.cardBorder, borderWidth: 1 }]}
              onPress={() => handleToolPress(tool.route)}
            >
              <View style={[styles.toolIconBackground, { backgroundColor: tool.color }]}>
                <Ionicons name={tool.icon as any} size={28} color="#fff" />
              </View>
              <Text style={[styles.toolName, { color: colors.textMain }]}>{tool.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8f9fb' },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, marginTop: 20 },
  greeting: { fontSize: 28, fontWeight: 'bold', color: '#091031', marginBottom: 4 },
  date: { fontSize: 16, color: '#7a829e' },
  moonButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#091031', marginBottom: 15 },
  featuredCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, padding: 20, marginBottom: 30 },
  featuredIconContainer: { width: 60, height: 60, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  featuredTextContainer: { flex: 1 },
  featuredTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  featuredSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  featuredArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  toolCard: { width: cardWidth, backgroundColor: '#fff', borderRadius: 20, padding: 15, marginBottom: 20, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  toolIconBackground: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  toolName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#091031' },
});
