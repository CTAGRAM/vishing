export type ThreatCategory = 
  | 'URGENCY' 
  | 'AUTHORITY' 
  | 'SENSITIVE_REQUEST' 
  | 'FEAR_TRIGGER' 
  | 'ISOLATION_TACTIC' 
  | 'REWARD_LURE';

export type RiskLevel = 
  | 'SAFE' 
  | 'CAUTION' 
  | 'SUSPICIOUS' 
  | 'HIGH_RISK' 
  | 'DANGEROUS';

export type AttackClassification =
  | 'BANKING_KYC'
  | 'LAW_ENFORCEMENT'
  | 'TECH_SUPPORT'
  | 'LOTTERY'
  | 'INVESTMENT'
  | 'FAMILY_EMERGENCY'
  | 'INSURANCE'
  | 'OTHER'
  | 'NONE';

export type CAMState =
  | 'IDLE'
  | 'CONTACT'
  | 'RAPPORT'
  | 'AUTHORITY'
  | 'URGENCY'
  | 'REQUEST'
  | 'EXECUTION';

export type DetectionLayer = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export interface DetectedSignal {
  id: string;
  category: ThreatCategory;
  layer: DetectionLayer;
  weight: number;
  timestamp: number;           // ms from session start
  triggerPhrase?: string;      // stored locally only
  camStateAtDetection: CAMState;
}

export interface LayerScore {
  layer: DetectionLayer;
  score: number;               // [0, 1]
  signals: DetectedSignal[];
  computedAt: number;          // unix timestamp
}

export interface CompositeRiskScore {
  value: number;               // [0, 1]
  level: RiskLevel;
  layerBreakdown: LayerScore[];
  camState: CAMState;
  attackClassification: AttackClassification;
  updatedAt: number;
}

export interface SessionState {
  id: string;
  isActive: boolean;
  startedAt: number;
  endedAt?: number;
  mode: 'simulation' | 'real_call' | 'twilio_call';
  peakRiskScore: number;
  currentRiskScore: CompositeRiskScore;
  detectedSignals: DetectedSignal[];
  camStatesVisited: CAMState[];
  transcript: TranscriptSegment[];
  interventionTriggered: boolean;
  languageDetected: string;
  lastAiCheckAt?: number;
}

export interface TranscriptSegment {
  id: string;
  text: string;
  timestamp: number;
  speaker: 'caller' | 'user' | 'unknown';
  detectedSignals: DetectedSignal[];
  confidence: number;          // ASR confidence score
}
