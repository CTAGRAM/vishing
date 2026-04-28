import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSessionStore } from '../stores/session.store';

export const SessionSummary = () => {
  const session = useSessionStore((state) => state.activeSession);

  if (!session || session.isActive) {
    return null;
  }

  const duration = Math.round((session.endedAt! - session.startedAt) / 1000);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Session Summary</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Final Risk Level</Text>
        <Text style={[styles.value, { color: session.currentRiskScore.level === 'DANGEROUS' ? '#ef4444' : '#22c55e' }]}>
          {session.currentRiskScore.level}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Peak Risk Score</Text>
        <Text style={styles.value}>{Math.round(session.peakRiskScore * 100)}%</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Duration</Text>
        <Text style={styles.value}>{duration} seconds</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Threats Detected</Text>
        {session.detectedSignals.length === 0 ? (
          <Text style={styles.value}>None</Text>
        ) : (
          session.detectedSignals.map((sig, i) => (
            <Text key={i} style={styles.signalText}>
              • {sig.category} (Layer: {sig.layer}) - "{sig.triggerPhrase}"
            </Text>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Conversation Arc States Visited</Text>
        <Text style={styles.value}>{session.camStatesVisited.join(' ➔ ')}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  content: {
    padding: 24,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f3f4f6',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#1f2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 8,
    fontWeight: '600',
  },
  value: {
    fontSize: 20,
    color: '#f3f4f6',
    fontWeight: '700',
  },
  signalText: {
    color: '#fca5a5',
    fontSize: 16,
    marginBottom: 4,
  }
});
