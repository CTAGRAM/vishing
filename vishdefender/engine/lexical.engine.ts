import { DetectedSignal, CAMState } from '../types/engine.types';
import { THREAT_DICTIONARY } from './dictionary';
import { PATTERNS } from './patterns';
import { fuzzyMatch } from './fuzzy';

export class LexicalEngine {
  
  public analyzeText(text: string, currentCamState: CAMState, sessionStartTime: number): DetectedSignal[] {
    const signals: DetectedSignal[] = [];
    const lowerText = text.toLowerCase();
    const timestamp = Date.now() - sessionStartTime;

    // 1. Regex Pattern Matching
    if (PATTERNS.OTP.test(lowerText)) {
      signals.push({
        id: Math.random().toString(36).substring(7),
        category: 'SENSITIVE_REQUEST',
        layer: 'L1',
        weight: 0.9,
        timestamp,
        triggerPhrase: 'Regex Match: OTP/PIN',
        camStateAtDetection: currentCamState
      });
    }

    if (PATTERNS.SSN_AADHAAR.test(lowerText) || PATTERNS.CREDIT_CARD.test(lowerText)) {
      signals.push({
        id: Math.random().toString(36).substring(7),
        category: 'SENSITIVE_REQUEST',
        layer: 'L1',
        weight: 0.85,
        timestamp,
        triggerPhrase: 'Regex Match: PII/Card',
        camStateAtDetection: currentCamState
      });
    }

    if (PATTERNS.FEAR_ARREST.test(lowerText)) {
      signals.push({
        id: Math.random().toString(36).substring(7),
        category: 'FEAR_TRIGGER',
        layer: 'L1',
        weight: 0.8,
        timestamp,
        triggerPhrase: 'Regex Match: Law Enforcement',
        camStateAtDetection: currentCamState
      });
    }

    // 2. Dictionary Fuzzy Matching
    for (const entry of THREAT_DICTIONARY) {
      if (fuzzyMatch(lowerText, entry.phrase)) {
        signals.push({
          id: Math.random().toString(36).substring(7),
          category: entry.category,
          layer: 'L1',
          weight: entry.baseWeight,
          timestamp,
          triggerPhrase: entry.phrase,
          camStateAtDetection: currentCamState
        });
      }
    }

    // Deduplicate signals of the same category in this segment to avoid over-weighting
    const uniqueCategorySignals: DetectedSignal[] = [];
    const seenCategories = new Set<string>();

    // Sort by weight descending so we keep the highest weighted signal per category
    signals.sort((a, b) => b.weight - a.weight);

    for (const signal of signals) {
      if (!seenCategories.has(signal.category)) {
        uniqueCategorySignals.push(signal);
        seenCategories.add(signal.category);
      }
    }

    return uniqueCategorySignals;
  }
}

export const lexicalEngine = new LexicalEngine();
