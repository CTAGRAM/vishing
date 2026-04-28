import { create } from 'zustand';
import { CompositeRiskScore } from '../types/engine.types';

interface RiskStore {
  currentScore: CompositeRiskScore | null;
  scoreHistory: { value: number; timestamp: number }[];  // last 60 seconds
  isMonitoring: boolean;
  
  updateScore: (score: CompositeRiskScore) => void;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  reset: () => void;
}

export const useRiskStore = create<RiskStore>((set) => ({
  currentScore: null,
  scoreHistory: [],
  isMonitoring: false,
  
  updateScore: (score) => set((state) => ({
    currentScore: score,
    scoreHistory: [
      ...state.scoreHistory.filter(h => h.timestamp > Date.now() - 60000),
      { value: score.value, timestamp: Date.now() },
    ],
  })),
  
  startMonitoring: () => set({ isMonitoring: true }),
  stopMonitoring: () => set({ isMonitoring: false }),
  reset: () => set({ currentScore: null, scoreHistory: [], isMonitoring: false }),
}));
