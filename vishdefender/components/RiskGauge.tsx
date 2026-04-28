import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Canvas, Path, Skia, BlurMask, Paint, SweepGradient, vec } from '@shopify/react-native-skia';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, Easing, useDerivedValue } from 'react-native-reanimated';
import { useRiskStore } from '../stores/risk.store';

const { width } = Dimensions.get('window');
const size = width * 0.6;
const strokeWidth = 24;
const radius = (size - strokeWidth) / 2;
const cx = size / 2;
const cy = size / 2;

export const RiskGauge = () => {
  const currentScore = useRiskStore((state) => state.currentScore);
  const scoreValue = currentScore?.value || 0;
  
  const animatedScore = useSharedValue(0);

  useEffect(() => {
    animatedScore.value = withTiming(scoreValue, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [scoreValue, animatedScore]);

  // Determine color based on risk level
  const getColor = (val: number) => {
    'worklet';
    if (val >= 0.85) return '#ef4444'; // Red
    if (val >= 0.70) return '#f97316'; // Orange
    if (val >= 0.40) return '#eab308'; // Yellow
    if (val >= 0.20) return '#3b82f6'; // Blue
    return '#22c55e'; // Green
  };

  const currentColor = useDerivedValue(() => {
    return getColor(animatedScore.value);
  });

  const path = Skia.Path.Make();
  path.addArc(
    { x: strokeWidth / 2, y: strokeWidth / 2, width: size - strokeWidth, height: size - strokeWidth },
    135,
    270
  );

  const containerStyle = useAnimatedStyle(() => {
    // Pulse effect when dangerous
    const scale = animatedScore.value >= 0.85 ? withSpring(1.05, { damping: 5, stiffness: 200 }) : withTiming(1);
    return {
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Canvas style={{ width: size, height: size }}>
        {/* Background Arc */}
        <Path
          path={path}
          strokeWidth={strokeWidth}
          style="stroke"
          color="rgba(255,255,255,0.05)"
          strokeCap="round"
        />
        {/* Foreground Arc Glow */}
        <Path
          path={path}
          strokeWidth={strokeWidth}
          style="stroke"
          color={currentColor}
          strokeCap="round"
          end={animatedScore}
        >
          <BlurMask blur={15} style="normal" />
        </Path>
        {/* Foreground Arc */}
        <Path
          path={path}
          strokeWidth={strokeWidth}
          style="stroke"
          color={currentColor}
          strokeCap="round"
          end={animatedScore}
        />
      </Canvas>
      <View style={styles.textContainer}>
        <Animated.Text style={[styles.scoreText, { color: getColor(scoreValue) }]}>
          {Math.round(scoreValue * 100)}%
        </Animated.Text>
        <Animated.Text style={[styles.levelText, { color: getColor(scoreValue) }]}>
          {currentScore?.level || 'SAFE'}
        </Animated.Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  textContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 52,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  levelText: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: 1.5,
  },
});
