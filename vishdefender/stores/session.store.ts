import { create } from 'zustand';
import { SessionState, TranscriptSegment, DetectedSignal, CAMState } from '../types/engine.types';

interface SessionStore {
  activeSession: SessionState | null;
  startSession: (mode: 'simulation' | 'real_call' | 'twilio_call') => void;
  endSession: () => void;
  addTranscriptSegment: (segment: TranscriptSegment) => void;
  addDetectedSignals: (signals: DetectedSignal[]) => void;
  updateCamState: (camState: CAMState) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  activeSession: null,

  startSession: (mode) => set({
    activeSession: {
      id: Math.random().toString(36).substring(7),
      isActive: true,
      startedAt: Date.now(),
      mode,
      peakRiskScore: 0,
      currentRiskScore: {
        value: 0,
        level: 'SAFE',
        layerBreakdown: [],
        camState: 'IDLE',
        attackClassification: 'NONE',
        updatedAt: Date.now(),
      },
      detectedSignals: [],
      camStatesVisited: ['IDLE'],
      transcript: [],
      interventionTriggered: false,
      languageDetected: 'en',
    }
  }),

  endSession: () => set((state) => {
    if (!state.activeSession) return state;
    return {
      activeSession: { ...state.activeSession, isActive: false, endedAt: Date.now() }
    };
  }),

  addTranscriptSegment: (segment) => set((state) => {
    if (!state.activeSession) return state;
    return {
      activeSession: {
        ...state.activeSession,
        transcript: [...state.activeSession.transcript, segment]
      }
    };
  }),

  addDetectedSignals: (signals) => set((state) => {
    if (!state.activeSession) return state;
    return {
      activeSession: {
        ...state.activeSession,
        detectedSignals: [...state.activeSession.detectedSignals, ...signals]
      }
    };
  }),

  updateCamState: (camState) => set((state) => {
    if (!state.activeSession) return state;
    if (state.activeSession.camStatesVisited.includes(camState)) return state;
    return {
      activeSession: {
        ...state.activeSession,
        camStatesVisited: [...state.activeSession.camStatesVisited, camState]
      }
    };
  })
}));
