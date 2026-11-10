import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

const { width } = Dimensions.get('window');

interface ProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0 to 1
  color?: string;
  bgColor?: string;
  children?: React.ReactNode;
}

export function StepProgressArc({
  size = Math.min(width * 0.58, 230),
  strokeWidth = 14,
  progress, // 0 to 1
  color = '#2f80ed',
  bgColor = '#eef4ff',
  children,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - Math.min(Math.max(progress, 0), 1) * circumference;

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          stroke={bgColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <Circle
          stroke={color}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'center' }]}>
        {children}
      </View>
    </View>
  );
}

// Minimal vector illustration representing outdoor walking landscape
export function WalkingIllustration({ isDark = false }: { isDark?: boolean }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <SvgGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={isDark ? '#1e293b' : '#e0f2fe'} />
          <Stop offset="1" stopColor={isDark ? '#0f172a' : '#f0f9ff'} />
        </SvgGradient>
        <SvgGradient id="hillGrad1" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={isDark ? '#1e3a5f' : '#bbf7d0'} />
          <Stop offset="1" stopColor={isDark ? '#0f2438' : '#86efac'} />
        </SvgGradient>
        <SvgGradient id="pathGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={isDark ? '#334155' : '#fed7aa'} />
          <Stop offset="1" stopColor={isDark ? '#1e293b' : '#fdba74'} />
        </SvgGradient>
      </Defs>

      {/* Sky Background */}
      <Path d="M0 0 H160 V120 H0 Z" fill="url(#skyGrad)" />

      {/* Mountains / Hills */}
      <Path d="M-10 90 Q 40 40 100 80 T 170 70 L170 120 L-10 120 Z" fill={isDark ? '#1e293b' : '#bae6fd'} opacity={0.6} />
      <Path d="M0 100 Q 50 60 110 90 T 170 85 L170 120 L0 120 Z" fill="url(#hillGrad1)" opacity={0.8} />

      {/* Walking Path */}
      <Path d="M30 120 Q 70 85 90 80 Q 110 85 140 120 Z" fill="url(#pathGrad)" opacity={0.7} />

      {/* Walking stylized person */}
      <Circle cx="85" cy="46" r="6" fill={isDark ? '#38bdf8' : '#2563eb'} />
      <Path
        d="M83 54 L87 54 L89 67 L94 78 M85 67 L78 79 M81 56 L74 64 M88 56 L95 62"
        stroke={isDark ? '#38bdf8' : '#2563eb'}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
