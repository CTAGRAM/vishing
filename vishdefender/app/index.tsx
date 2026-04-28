import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { RiskGauge } from '../components/RiskGauge';
import { TranscriptView } from '../components/TranscriptView';
import { InterventionOverlay } from '../components/InterventionOverlay';
import { SessionSummary } from '../components/SessionSummary';
import { CallControls } from '../components/CallControls';
import { useSessionStore } from '../stores/session.store';
import { useRiskStore } from '../stores/risk.store';
import { twilioService } from '../services/telecom/TwilioService';
import type { CallInvite, Call } from '../services/telecom/TwilioService';
import { detectionPipeline, TranscriptChunk } from '../engine/pipeline.orchestrator';
import {
  addMicTranscriptListener,
  addRemoteTranscriptListener,
  TranscriptEvent,
} from '../modules/vishdefender-audio';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { GlassCard } from '../components/ui/GlassCard';

const { width, height } = Dimensions.get('window');

export default function App() {
  const router = useRouter();
  const session = useSessionStore((state) => state.activeSession);
  const startSession = useSessionStore((state) => state.startSession);
  const endSession = useSessionStore((state) => state.endSession);
  const resetRiskStore = useRiskStore((state) => state.reset);
  
  const [nativeCallState, setNativeCallState] = useState<number | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const [incomingNumber, setIncomingNumber] = useState<string | null>(null);

  const radarScale = useSharedValue(0.5);
  const radarOpacity = useSharedValue(1);

  useEffect(() => {
    // Ambient Radar Animation
    radarScale.value = withRepeat(withTiming(1.5, { duration: 3000, easing: Easing.out(Easing.ease) }), -1, false);
    radarOpacity.value = withRepeat(withTiming(0, { duration: 3000, easing: Easing.out(Easing.ease) }), -1, false);

    // ─── Initialize Twilio (registers AudioDevice + Voice SDK) ────────
    twilioService.init();

    // ─── Twilio Call Event Listeners ──────────────────────────────────
    twilioService.onCallInvite = (callInvite) => {
      console.log('[App] Call Invite Received:', callInvite.from);
      setNativeCallState(2); // RINGING
      setIncomingNumber(callInvite.from);
      resetRiskStore();
      detectionPipeline.reset();
      startSession('twilio_call');
    };

    twilioService.onCallConnect = (call) => {
      console.log('[App] Call Connected:', call.sid);
      setNativeCallState(4); // ACTIVE
      // Audio is now flowing through VishAudioDevice → WhisperEngine
      // Transcripts arrive via NativeEventEmitter below
    };

    twilioService.onCallDisconnect = (call) => {
      console.log('[App] Call Disconnected');
      setNativeCallState(null);
      setIncomingNumber(null);
      setIsHolding(false);
      endSession();
    };

    // ─── Wire auto-hold from detection pipeline ──────────────────────
    detectionPipeline.onAutoHold = () => {
      console.log('[App] 🚨 Auto-hold triggered by pipeline');
      if (!isHolding) {
        setIsHolding(true);
        twilioService.holdCall(true);
        // Display the InterventionOverlay
        useSessionStore.setState((state) => {
          if (!state.activeSession) return state;
          return { activeSession: { ...state.activeSession, interventionTriggered: true } };
        });
      }
    };

    // ─── NativeEventEmitter: Transcript events from WhisperEngine ────
    const micSub = addMicTranscriptListener((event: TranscriptEvent) => {
      detectionPipeline.ingest({
        text: event.text,
        speaker: 'LOCAL',
        timestamp: event.ts,
      });
    });

    const remoteSub = addRemoteTranscriptListener((event: TranscriptEvent) => {
      detectionPipeline.ingest({
        text: event.text,
        speaker: 'REMOTE',
        timestamp: event.ts,
      });
    });

    return () => {
      micSub.remove();
      remoteSub.remove();
    };
  }, []);

  const handleHoldToggle = () => {
    const nextHoldState = !isHolding;
    setIsHolding(nextHoldState);
    twilioService.holdCall(nextHoldState);
  };

  const handleSimulateCall = () => {
    console.log('[App] Starting Simulated Call');
    setNativeCallState(4); // ACTIVE
    setIncomingNumber('+1 (555) 019-8472');
    resetRiskStore();
    detectionPipeline.reset();
    startSession('simulation');

    // Simulate caller speaking
    const script = [
      { text: "Hello? Is this Rudra?", delay: 1000 },
      { text: "This is officer Sharma from the Reserve Bank of India.", delay: 3000 },
      { text: "Your account has been flagged for illegal transactions.", delay: 6000 },
      { text: "We will have to issue an arrest warrant if you don't comply.", delay: 9000 },
      { text: "I need you to confirm your OTP immediately so we can secure the account.", delay: 12000 },
    ];

    script.forEach(({ text, delay }) => {
      setTimeout(() => {
        detectionPipeline.ingest({
          text,
          speaker: 'REMOTE',
          timestamp: Date.now()
        });
      }, delay);
    });
  };

  const radarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: radarScale.value }],
    opacity: radarOpacity.value,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <InterventionOverlay />
      
      {!session ? (
        <View style={styles.idleContainer}>
          <View style={styles.radarContainer}>
            <Animated.View style={[styles.radarCircle, radarStyle]} />
            <View style={styles.radarCenter}>
              <Text style={styles.shieldIcon}>🛡️</Text>
            </View>
          </View>
          <Text style={styles.idleTitle}>VishDefender Active</Text>
          <Text style={styles.idleSubtitle}>Monitoring for incoming threats...</Text>
          
          <TouchableOpacity 
            style={{ marginTop: 24, padding: 12, backgroundColor: '#3b82f6', borderRadius: 8 }}
            onPress={handleSimulateCall}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>Simulate Scam Call</Text>
          </TouchableOpacity>

          <GlassCard style={styles.settingsCard} intensity={20}>
            <Text style={styles.settingsText} onPress={() => router.push('/setup')}>
              Configure Dialer Settings →
            </Text>
          </GlassCard>
        </View>
      ) : session.isActive ? (
        <View style={styles.activeContainer}>
          <GlassCard intensity={80} style={styles.headerCard}>
            <Text style={styles.callerText}>{incomingNumber || "Unknown Caller"}</Text>
            <Text style={styles.statusText}>{nativeCallState === 2 ? 'Ringing...' : isHolding ? 'ON HOLD' : 'Connected'}</Text>
          </GlassCard>

          <View style={styles.gaugeWrapper}>
            <RiskGauge />
          </View>
          
          <View style={styles.transcriptWrapper}>
            <TranscriptView />
          </View>

          <CallControls isHolding={isHolding} onHoldToggle={handleHoldToggle} callState={nativeCallState} />
        </View>
      ) : (
        <View style={styles.summaryContainer}>
          <SessionSummary />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  idleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  radarContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
  },
  radarCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.4)',
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  radarCenter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1d4ed8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  shieldIcon: {
    fontSize: 40,
  },
  idleTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f9fafb',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  idleSubtitle: {
    fontSize: 16,
    color: '#9ca3af',
  },
  settingsCard: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
  },
  settingsText: {
    color: '#60a5fa',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  activeContainer: {
    flex: 1,
    padding: 16,
  },
  headerCard: {
    alignItems: 'center',
    padding: 16,
    marginBottom: 16,
  },
  callerText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f3f4f6',
  },
  statusText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 1,
  },
  gaugeWrapper: {
    height: 320,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transcriptWrapper: {
    flex: 1,
    marginBottom: 16,
  },
  summaryContainer: {
    flex: 1,
    padding: 16,
  }
});
