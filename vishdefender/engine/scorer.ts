import { DetectedSignal, CompositeRiskScore, RiskLevel, LayerScore, CAMState } from '../types/engine.types';

import { AcousticAnalysisResult } from './acoustic.engine';

export class RiskScorer {
  // Weights for different categories
  private readonly CATEGORY_MULTIPLIERS: Record<string, number> = {
    URGENCY: 1.2,
    AUTHORITY: 1.3,
    SENSITIVE_REQUEST: 1.5,
    FEAR_TRIGGER: 1.4,
    ISOLATION_TACTIC: 1.3,
    REWARD_LURE: 1.1
  };

  private readonly TIME_DECAY_HALF_LIFE_MS = 60000; // 60 seconds

  public calculateScore(
    allSignals: DetectedSignal[],
    currentCamState: CAMState,
    currentTimeMs: number,
    acousticResult?: AcousticAnalysisResult
  ): CompositeRiskScore {
    let rawTextScore = 0;

    // Filter signals by layers (L1: Lexical, L2: Semantic SLM)
    const textSignals = allSignals.filter(s => s.layer === 'L1' || s.layer === 'L2');

    for (const signal of textSignals) {
      // Apply time decay: signals further in the past have less impact
      const ageMs = currentTimeMs - signal.timestamp;
      const decayFactor = Math.pow(0.5, ageMs / this.TIME_DECAY_HALF_LIFE_MS);
      
      const multiplier = this.CATEGORY_MULTIPLIERS[signal.category] || 1.0;
      
      // Calculate adjusted weight (L2 SLM signals inherently have higher base weight)
      const adjustedWeight = signal.weight * multiplier * decayFactor;
      rawTextScore += adjustedWeight;
    }

    // Sigmoid normalization for text
    const normalizedTextScore = 1 / (1 + Math.exp(-1.5 * (rawTextScore - 2.5)));

    // Multi-Modal Fusion (Horizon 2)
    let finalScore = normalizedTextScore;
    
    if (acousticResult) {
      // If voice stress is high, we amplify the text risk exponentially
      // e.g. text says "money", voice is panicked -> High Risk
      const stressMultiplier = 1.0 + (acousticResult.stressScore * 0.5); 
      
      // If the voice is highly likely a deepfake (liveness < 0.3), instantly max out risk
      if (acousticResult.livenessScore < 0.3) {
        finalScore = Math.max(finalScore, 0.95);
      } else {
        finalScore = Math.min(1.0, finalScore * stressMultiplier);
      }
    }

    // Determine Risk Level based on fused score
    let level: RiskLevel = 'SAFE';
    if (finalScore >= 0.85) level = 'DANGEROUS';
    else if (finalScore >= 0.70) level = 'HIGH_RISK';
    else if (finalScore >= 0.40) level = 'SUSPICIOUS';
    else if (finalScore >= 0.20) level = 'CAUTION';

    const textLayerScore: LayerScore = {
      layer: 'L2', // We classify the fused text layer as L2 Semantic now
      score: normalizedTextScore,
      signals: textSignals,
      computedAt: Date.now()
    };

    return {
      value: finalScore,
      level,
      layerBreakdown: [textLayerScore],
      camState: currentCamState,
      attackClassification: 'NONE', 
      updatedAt: Date.now()
    };
  }
}

export const riskScorer = new RiskScorer();
