import { ThreatCategory } from '../types/engine.types';

export interface DictEntry {
  phrase: string;
  category: ThreatCategory;
  baseWeight: number; // 0 to 1
}

export const THREAT_DICTIONARY: DictEntry[] = [
  // URGENCY
  { phrase: "immediately", category: "URGENCY", baseWeight: 0.4 },
  { phrase: "right now", category: "URGENCY", baseWeight: 0.5 },
  { phrase: "before it's too late", category: "URGENCY", baseWeight: 0.6 },
  { phrase: "expire", category: "URGENCY", baseWeight: 0.3 },
  { phrase: "urgent", category: "URGENCY", baseWeight: 0.5 },
  
  // AUTHORITY
  { phrase: "police", category: "AUTHORITY", baseWeight: 0.7 },
  { phrase: "reserve bank", category: "AUTHORITY", baseWeight: 0.6 },
  { phrase: "customs", category: "AUTHORITY", baseWeight: 0.6 },
  { phrase: "court", category: "AUTHORITY", baseWeight: 0.5 },
  { phrase: "warrant", category: "AUTHORITY", baseWeight: 0.8 },
  { phrase: "officer", category: "AUTHORITY", baseWeight: 0.4 },

  // SENSITIVE_REQUEST
  { phrase: "otp", category: "SENSITIVE_REQUEST", baseWeight: 0.9 },
  { phrase: "cvv", category: "SENSITIVE_REQUEST", baseWeight: 0.9 },
  { phrase: "pin", category: "SENSITIVE_REQUEST", baseWeight: 0.8 },
  { phrase: "password", category: "SENSITIVE_REQUEST", baseWeight: 0.7 },
  { phrase: "anydesk", category: "SENSITIVE_REQUEST", baseWeight: 0.9 },
  { phrase: "teamviewer", category: "SENSITIVE_REQUEST", baseWeight: 0.9 },
  { phrase: "download this app", category: "SENSITIVE_REQUEST", baseWeight: 0.8 },

  // FEAR_TRIGGER
  { phrase: "arrest", category: "FEAR_TRIGGER", baseWeight: 0.8 },
  { phrase: "jail", category: "FEAR_TRIGGER", baseWeight: 0.8 },
  { phrase: "blocked", category: "FEAR_TRIGGER", baseWeight: 0.6 },
  { phrase: "suspended", category: "FEAR_TRIGGER", baseWeight: 0.5 },
  { phrase: "fine", category: "FEAR_TRIGGER", baseWeight: 0.4 },
  { phrase: "illegal parcel", category: "FEAR_TRIGGER", baseWeight: 0.9 },

  // ISOLATION_TACTIC
  { phrase: "do not tell anyone", category: "ISOLATION_TACTIC", baseWeight: 0.9 },
  { phrase: "stay on the line", category: "ISOLATION_TACTIC", baseWeight: 0.8 },
  { phrase: "secret", category: "ISOLATION_TACTIC", baseWeight: 0.6 },

  // REWARD_LURE
  { phrase: "lottery", category: "REWARD_LURE", baseWeight: 0.7 },
  { phrase: "won", category: "REWARD_LURE", baseWeight: 0.4 },
  { phrase: "prize", category: "REWARD_LURE", baseWeight: 0.5 },
  { phrase: "free", category: "REWARD_LURE", baseWeight: 0.3 }
];
