import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSessionStore } from '../stores/session.store';

export const TranscriptView = () => {
  const transcript = useSessionStore((state) => state.activeSession?.transcript || []);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [transcript]);

  const renderTextWithHighlights = (text: string, signals: any[]) => {
    if (signals.length === 0) return <Text style={styles.text}>{text}</Text>;

    // For MVP, simplistic highlighting of the first trigger phrase
    const firstTrigger = signals[0]?.triggerPhrase?.toLowerCase();
    if (!firstTrigger) return <Text style={styles.text}>{text}</Text>;

    const parts = text.split(new RegExp(`(${firstTrigger})`, 'gi'));
    return (
      <Text style={styles.text}>
        {parts.map((part, i) =>
          part.toLowerCase() === firstTrigger ? (
            <Text key={i} style={styles.highlight}>{part}</Text>
          ) : (
            part
          )
        )}
      </Text>
    );
  };

  return (
    <ScrollView 
      ref={scrollViewRef}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {transcript.map((segment) => (
        <View 
          key={segment.id} 
          style={[
            styles.segmentContainer,
            segment.speaker === 'user' ? styles.userSegment : styles.callerSegment
          ]}
        >
          <Text style={styles.speakerLabel}>
            {segment.speaker === 'user' ? 'You' : 'Caller'}
          </Text>
          {renderTextWithHighlights(segment.text, segment.detectedSignals)}
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 12,
  },
  content: {
    paddingBottom: 24,
  },
  segmentContainer: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    maxWidth: '85%',
  },
  userSegment: {
    alignSelf: 'flex-end',
    backgroundColor: '#374151',
  },
  callerSegment: {
    alignSelf: 'flex-start',
    backgroundColor: '#1f2937',
    borderLeftWidth: 3,
    borderLeftColor: '#ef4444',
  },
  speakerLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
    fontWeight: '600',
  },
  text: {
    color: '#f3f4f6',
    fontSize: 16,
    lineHeight: 24,
  },
  highlight: {
    backgroundColor: '#ef444440',
    color: '#fca5a5',
    fontWeight: 'bold',
  },
});
