import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { useSessionStore } from '../stores/session.store';
import { twilioService } from '../services/telecom/TwilioService';

export const InterventionOverlay = () => {
  const interventionTriggered = useSessionStore((state) => state.activeSession?.interventionTriggered);
  const endSession = useSessionStore((state) => state.endSession);

  if (!interventionTriggered) return null;

  return (
    <Modal transparent animationType="slide" visible={interventionTriggered}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.title}>Scam Detected</Text>
          <Text style={styles.message}>
            This caller is exhibiting signs of a voice phishing attack. Do not share any OTP, PIN, or banking details.
          </Text>
          
          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.hangUpBtn}
              onPress={() => {
                twilioService.disconnectCall();
                endSession();
              }}
            >
              <Text style={styles.hangUpText}>HANG UP NOW</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.dismissBtn}
              onPress={() => {
                // Dismiss overlay but keep monitoring
                useSessionStore.setState((state) => {
                  if (!state.activeSession) return state;
                  return { activeSession: { ...state.activeSession, interventionTriggered: false } };
                });
              }}
            >
              <Text style={styles.dismissText}>I know who this is, ignore</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: '#1f2937',
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  warningIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    color: '#ef4444',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    color: '#f3f4f6',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 32,
  },
  actions: {
    width: '100%',
    gap: 16,
  },
  hangUpBtn: {
    backgroundColor: '#ef4444',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  hangUpText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
  },
  dismissBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  dismissText: {
    color: '#9ca3af',
    fontSize: 16,
    fontWeight: '600',
  },
});
