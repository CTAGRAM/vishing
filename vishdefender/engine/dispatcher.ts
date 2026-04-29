import { CompositeRiskScore, RiskLevel } from '../types/engine.types';
import { useRiskStore } from '../stores/risk.store';
import { useSessionStore } from '../stores/session.store';

export class EngineDispatcher {
  
  // Throttle intervention triggers so it doesn't spam the user
  private lastInterventionTime = 0;
  private readonly INTERVENTION_COOLDOWN_MS = 15000; // 15 seconds

  public dispatchScore(score: CompositeRiskScore) {
    // 1. Update the Risk Store so the live UI gauge updates
    useRiskStore.getState().updateScore(score);

    // 1b. Update the Session Store so the summary and historical tracking updates
    useSessionStore.setState((state) => {
      if (!state.activeSession) return state;
      return {
        activeSession: {
          ...state.activeSession,
          currentRiskScore: score,
          peakRiskScore: Math.max(state.activeSession.peakRiskScore, score.value)
        }
      };
    });

    // 2. Evaluate if we need to trigger an intervention
    if (this.shouldTriggerIntervention(score.level)) {
      this.triggerIntervention();
    }
  }

  private shouldTriggerIntervention(level: RiskLevel): boolean {
    if (level !== 'HIGH_RISK' && level !== 'DANGEROUS') {
      return false;
    }

    const now = Date.now();
    if (now - this.lastInterventionTime < this.INTERVENTION_COOLDOWN_MS) {
      return false;
    }

    return true;
  }

  private triggerIntervention() {
    this.lastInterventionTime = Date.now();
    
    // In a real app, this would trigger a native overlay or haptics.
    // We update the session store to reflect the trigger.
    useSessionStore.setState((state) => {
      if (!state.activeSession) return state;
      return {
        activeSession: {
          ...state.activeSession,
          interventionTriggered: true
        }
      };
    });
    
    console.warn("⚠️ INTERVENTION TRIGGERED ⚠️");
  }
}

export const engineDispatcher = new EngineDispatcher();
