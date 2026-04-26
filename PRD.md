# 🛡️ VishDefender — Product Requirements Document
**Version:** 2.0 · **Date:** April 2026 · **Status:** Active Development  
**Classification:** Confidential  
**Stack:** Expo (React Native) · TypeScript · Supabase · On-Device ML

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Space & Market Analysis](#2-problem-space--market-analysis)
3. [Product Vision & Strategy](#3-product-vision--strategy)
4. [User Personas & Jobs-to-Be-Done](#4-user-personas--jobs-to-be-done)
5. [Detection Engine — Core Intelligence Architecture](#5-detection-engine--core-intelligence-architecture)
6. [Feature Specifications](#6-feature-specifications)
7. [System Architecture & Technical Stack](#7-system-architecture--technical-stack)
8. [Supabase Architecture (Deep Spec)](#8-supabase-architecture-deep-spec)
9. [API Design](#9-api-design)
10. [Data Models & Schema](#10-data-models--schema)
11. [Security & Privacy Architecture](#11-security--privacy-architecture)
12. [Performance Requirements & SLAs](#12-performance-requirements--slas)
13. [Testing Strategy](#13-testing-strategy)
14. [Release Roadmap & Milestones](#14-release-roadmap--milestones)
15. [Success Metrics & KPIs](#15-success-metrics--kpis)
16. [Business Model & Go-to-Market](#16-business-model--go-to-market)
17. [Competitive Landscape](#17-competitive-landscape)
18. [Risk Analysis & Mitigations](#18-risk-analysis--mitigations)
19. [YC Pitch Narrative](#19-yc-pitch-narrative)
20. [Appendix](#20-appendix)

---

## 1. Executive Summary

VishDefender is a mobile-first, AI-augmented platform that detects and disrupts vishing (voice phishing) attacks in real time. Unlike all existing cybersecurity products, VishDefender protects the most vulnerable endpoint in any fraud chain: **the human on the phone, in the moment of manipulation.**

Voice phishing is the fastest-growing vector of financial fraud globally. In India alone, cybercrime losses exceeded ₹1.6 lakh crore in 2023, with phone-based fraud accounting for over 67% of reported cases. Current defences — caller ID, spam warnings, public advisories — all fail at the same point: **they address the channel, not the conversation.** Once a victim is on a call with a skilled social engineer, no existing product intervenes.

### The Core Insight

> Vishing attacks follow predictable psychological scripts. They are not random chaos — they are rehearsed theatre. Every effective vishing call moves through identifiable stages: **trust establishment → authority assertion → urgency injection → action demand.** VishDefender maps and intercepts this arc before the victim acts.

### What Makes This YC-Level

| Dimension | VishDefender's Approach |
|-----------|------------------------|
| **Problem** | $1 trillion/year global fraud loss. No product solves real-time call manipulation. |
| **Technology** | 5-layer detection engine with on-device ML. Conversation arc modelling is novel IP. |
| **Privacy** | Zero audio leaves device. Supabase stores only non-reversible anonymised signals. |
| **Distribution** | B2C → Bank white-label → Telco API. Three compounding revenue streams. |
| **Network Effect** | Every foiled attack trains the model for all users. Classic community moat. |
| **Timing** | On-device NLP is now fast enough. DPDP Act created legal clarity. RBI mandate creates B2B pull. |

### Summary Table

| Attribute | Detail |
|-----------|--------|
| Platform | iOS & Android (Expo SDK 51 / React Native 0.74+) |
| Backend | Supabase (Auth, PostgreSQL + pgvector, Edge Functions, Realtime, Storage) |
| Primary Market | India (launch), US, UK, Southeast Asia (V2+) |
| Target Users | Retail banking customers, elderly, SME owners, first-gen smartphone users |
| Core Tech | On-device Whisper ASR + 5-layer detection engine + CAM + Supabase Realtime CTI |
| Business Model | B2C freemium, B2B2C bank white-label, Telco API licensing |
| Stage | MVP → V2 Production |

---

## 2. Problem Space & Market Analysis

### 2.1 The Vishing Epidemic

Voice phishing is unique among cyberattacks because it bypasses every technical control. Firewalls, OTP systems, and 2FA are all irrelevant once a trained social engineer is speaking directly to a target. The attack surface is the **human brain under stress.**

The attacker's toolkit is entirely psychological:
- **Authority bias** — humans defer to perceived officials
- **Urgency pressure** — time pressure degrades rational decision-making
- **Fear response** — threat of loss activates the amygdala, suppressing prefrontal cortex
- **Social proof** — false references to "other affected users" or "your bank's records"
- **Scarcity framing** — "this offer/window closes now"

These are not bugs in human cognition — they are features that scammers exploit. No amount of awareness training fully disables them under real stress conditions.

### 2.2 Quantified Impact

| Metric | Data Point | Source |
|--------|-----------|--------|
| Global vishing losses (2024) | $1.03 trillion | Cybersecurity Ventures |
| India cybercrime losses (2023) | ₹1.6 lakh crore (~$19.4B) | NCRB India |
| Phone-based fraud share (India) | 67% of all cybercrime complaints | NCRB 2024 |
| Average time to victim compliance | 8–12 minutes on a manipulative call | FBI IC3 Report 2024 |
| Vishing success rate | ~34% of targeted calls result in victim action | Verizon DBIR 2024 |
| Elderly victims (age 60+) | 43% of all vishing victims | FTC 2024 |
| Average loss per vishing incident | $7,800 (US), ₹2.4L (India) | FTC/NCRB |
| India: UPI fraud via vishing | ₹4,342 Cr in FY24 alone | NPCI Annual Report |
| Calls with spoofed number | 61% of vishing calls use spoofed caller ID | First Orion 2024 |
| Existing tool effectiveness | <5% of vishing calls flagged before action taken | Internal estimate |

### 2.3 Why Every Existing Solution Fails

| Solution Category | Examples | Structural Failure Mode |
|-------------------|----------|------------------------|
| Caller ID / Spam Warnings | Truecaller, Hiya, iOS Spam | Flags number reputation only. Unknown/spoofed numbers bypass entirely. Does not see conversation content. |
| Bank SMS Alerts | All major banks | Post-transaction notification — arrives after the damage is done. |
| Public Awareness Campaigns | RBI, FBI, FTC advisories | Fails under real-time cognitive load. Knowledge ≠ behaviour under stress. |
| Call Recording / Async AI | Nomorobo, Google Call Screen | Async analysis or pre-call screening only. No real-time mid-call intervention. |
| Bank 2FA / OTP Systems | All banks globally | OTP is the target. Scammers actively instruct victims to share it. 2FA is the attack vector, not the defence. |
| Network-Level Blocking | Jio, Airtel spam filtering | Blocks known robocall patterns. Human-conducted vishing calls bypass completely. |

> **The Gap:** No product today monitors the semantic content of an active phone call in real time and intervenes before the user performs a risky action. This is the white space VishDefender occupies.

### 2.4 Market Sizing

| Market Layer | Estimate | Basis |
|-------------|---------|-------|
| TAM — Global mobile fraud protection | $52.8B by 2027 | MarketsandMarkets |
| SAM — Real-time call intelligence, India + US + UK | ~$4.2B | Derived from fraud loss and willingness-to-pay research |
| SOM — B2C + bank white-label, Year 3 | ~$120M ARR | Conservative 3% SAM penetration |
| India smartphone users | 850M | TRAI 2024 |
| Average vishing calls received (India) | ~2/user/month | NCRB estimate |
| Potential India user base | 200M high-risk users | Banking app users aged 45+ |
| B2B2C bank white-label ACV | ₹20L–₹1Cr/year per bank | Pilot-based estimate |
| Telco API licensing | ₹50L–₹5Cr ARR per carrier | Industry benchmark |

---

## 3. Product Vision & Strategy

### 3.1 North Star

> **VishDefender becomes the ambient guardian on every smartphone that silently monitors voice interactions for manipulation, intervenes in real time, and makes social engineering attacks as ineffective as email spam — without compromising user privacy.**

### 3.2 Strategic Pillars

| Pillar | Description | Metric |
|--------|-------------|--------|
| **Real-Time Intervention** | Detect and disrupt within the attack window. Speed is the only metric that matters. | Alert-to-display < 500ms from threshold crossing |
| **Privacy-First Architecture** | All speech processing on-device. No audio leaves the phone. Supabase stores only anonymised signals. | Zero audio bytes transmitted (verified via network audit) |
| **Conversation Intelligence** | Model conversation arc, not just words. The order and velocity of signals matters more than their presence. | CAM accuracy > 91% on validation set |
| **Community-Reinforced Defence** | Every foiled attack strengthens protection for all users via CTI network. | CTI update latency < 2 hours for active campaigns |
| **Invisible by Default** | Silent background operation. Users surfaced only when risk is real. Zero false-positive fatigue. | False positive rate < 5% (V2 target) |
| **Bank-Grade Trust** | RBI, GDPR, DPDP Act compliance. White-label-ready. Audit trail for regulatory reporting. | Annual third-party privacy audit pass |

### 3.3 Product Horizon Map

| Horizon | Timeframe | Theme | Key Deliverables |
|---------|-----------|-------|-----------------|
| **H1 — MVP** | 0–6 months | Prove the core | Simulation-based prototype, L1 detection, risk scoring, intervention UI, App Store launch |
| **H2 — Intelligence** | 6–18 months | Upgrade the engine | L2 semantic, L3 CAM, L4 prosody, Android call API, CTI live, Hindi + 2 languages |
| **H3 — Platform** | 18–36 months | Build the moat | Bank white-label SDK, telco API, deepfake voice detection, AI Gatekeeper, 6 languages |
| **H4 — Ecosystem** | 36+ months | Regulatory integration | OEM pre-install partnerships, cyber insurance integration, government mandated deployment |

### 3.4 Competitive Positioning

VishDefender occupies the intersection of three previously separate markets:
- **Consumer cybersecurity** (Truecaller, Norton Mobile) — but with conversation intelligence
- **Fraud detection** (bank internal systems) — but real-time and consumer-owned
- **Mental health / wellbeing** (Calm, Headspace) — but for cognitive protection under manipulation

No competitor sits at this intersection. We are creating a new category: **Real-Time Cognitive Security.**

---

## 4. User Personas & Jobs-to-Be-Done

### 4.1 Primary Personas

---

#### 👨‍💻 Persona 1 — Rohan Sharma, 28, Software Engineer, Bengaluru

**Background:** Tech-savvy. Manages personal and family finances. His mother Meena (63) lives in Jaipur and gets 3–4 suspicious calls per week. She has already lost ₹40,000 to a fake KYC call from someone claiming to be from Axis Bank.

**Pain Points:**
- Cannot monitor his mother's calls remotely
- Meena trusts authority voices implicitly and cannot be "trained" out of it
- Current tools (Truecaller) are useless once the call connects

**Jobs to Be Done:**
- *Functional:* Install something on Mum's phone that warns her automatically
- *Emotional:* Feel like a responsible son who has protected his family
- *Social:* Have something to recommend to his entire family group chat

**Adoption Behaviour:** Installs on mother's phone first. Then on his own. Evangelises in tech Discord / WhatsApp groups.

**Willingness to Pay:** ₹399/month for Family Plan covering 5 members.

**Key Feature Need:** Family Guardian mode, Hindi support, large text mode.

---

#### 👵 Persona 2 — Meena Sharma, 63, Retired Teacher, Jaipur

**Background:** Fixed income. Uses UPI for daily payments. Receives ~5 spam calls per day. Struggles to distinguish real bank calls from fake. Has shared OTP twice — once resulting in ₹40,000 loss.

**Pain Points:**
- Under call pressure, cannot think clearly
- Feels ashamed after being scammed — doesn't tell family
- Doesn't understand what "vishing" means — needs protection without education

**Jobs to Be Done:**
- *Functional:* Something that tells me "stop, this is dangerous" before I do anything
- *Emotional:* Feel safe and not stupid
- *Social:* Not burden her son with worry

**UX Needs:** Large text. Hindi language. Simple one-word risk label ("DANGER"). Audio alert. No jargon.

**Acquisition:** Son installs app, sets it up, she just uses it passively.

**Key Feature Need:** Passive monitoring, no setup required, audio + haptic alerts, Hindi intervention screen.

---

#### 🏢 Persona 3 — Arjun Mehta, 42, SME Owner, Mumbai

**Background:** Textile export business. Makes 20+ business calls per day. Lost ₹8L to a fake customs authority call. Three employees have also received suspicious calls impersonating their bank.

**Pain Points:**
- Business lines receive sophisticated impersonation calls (government officials, fake vendors)
- Employees not trained to recognise manipulation
- No tool exists for team-level protection

**Jobs to Be Done:**
- *Functional:* Protect business accounts; equip employees with detection capability
- *Emotional:* Feel in control of business security
- *Social:* Demonstrate to clients that his business takes security seriously

**Willingness to Pay:** ₹3,000–₹8,000/month for 10-user business plan.

**Key Feature Need:** Team dashboard, manager threat reports, employee training simulation mode, CSV export for compliance.

---

#### 🏦 Persona 4 — Priya Nair, 35, Head of Digital Banking Security, Kotak Mahindra Bank

**Background:** Responsible for reducing phone fraud losses and meeting RBI circular compliance obligations. Current fraud team reviews ~500 cases/month. Needs scalable preventive tools.

**Pain Points:**
- RBI mandate requires proactive customer protection tools
- Internal tools are post-transaction — can't prevent the call
- No SDK available that integrates with their mobile app and provides real-time call screening

**Jobs to Be Done:**
- *Functional:* A white-label SDK they can embed in Kotak app or offer as standalone to customers
- *Emotional:* Be the bank that takes customer protection seriously (brand equity)
- *Social:* Present to RBI auditors as evidence of proactive compliance

**Key Feature Need:** Bank white-label SDK, webhook alerting to fraud team, RBI-compliant reporting, custom branding.

---

### 4.2 Jobs-to-Be-Done Framework

| Job Statement | Emotional Layer | Functional Layer | Acquisition Channel |
|---------------|----------------|-----------------|---------------------|
| "Warn me during a dangerous call before I act" | Feel safe; protected | Real-time risk score + intervention | Organic word-of-mouth, family share |
| "Understand what happened after a suspicious call" | Validate my instinct; closure | Session replay with annotated transcript | In-app engagement, retention |
| "Protect my elderly parents who can't protect themselves" | Peace of mind; responsible child | Family Guardian mode | Primary viral loop |
| "Help others not get scammed like I did" | Community hero | One-tap CTI report | Retention + network effect |
| "Train my employees to spot manipulation" | Responsible employer | Simulation training mode | B2B entry point |
| "Meet RBI fraud-prevention compliance obligations" | Regulatory confidence | Bank SDK with audit trail | B2B2C revenue engine |

---

## 5. Detection Engine — Core Intelligence Architecture

> **This is VishDefender's primary technical differentiator and the core IP.** The detection engine operates across five simultaneous layers, each complementing the others to produce a composite risk score that is updated every 2 seconds during an active call.

### 5.1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AUDIO INPUT LAYER                            │
│   Microphone → PCM Buffer (5s rolling) → Silence Gate → ASR        │
└────────────────────────────┬────────────────────────────────────────┘
                             │ Transcribed Segment (every 2s)
          ┌──────────────────▼──────────────────┐
          │         DETECTION PIPELINE          │
          │                                     │
          │  L1 Lexical ──────► base_score      │
          │  L2 Semantic ─────► semantic_score  │
          │  L3 CAM ──────────► arc_score       │
          │  L4 Prosody ──────► prosody_score   │
          │  L5 CTI ──────────► cti_boost       │
          │                                     │
          │  SCORER → composite_risk [0,1]      │
          └──────────────────┬──────────────────┘
                             │
          ┌──────────────────▼──────────────────┐
          │          DECISION LAYER             │
          │  Suppression Rules → Final State    │
          │  SAFE | CAUTION | SUSPICIOUS |      │
          │  HIGH_RISK | DANGEROUS              │
          └──────────────────┬──────────────────┘
                             │
          ┌──────────────────▼──────────────────┐
          │           UI DISPATCHER             │
          │  State → Component update           │
          │  Haptic → Audio → Overlay trigger   │
          └─────────────────────────────────────┘
```

### 5.2 Layer 1 — Lexical Analysis Engine

#### 5.2.1 Threat Taxonomy (6 Categories)

| Category | Base Weight | Multiplier Condition | Multiplier |
|----------|-------------|---------------------|------------|
| `URGENCY` | 0.20 | When `AUTHORITY` also detected | ×2.0 |
| `AUTHORITY` | 0.18 | When followed by `SENSITIVE_REQUEST` | ×1.8 |
| `SENSITIVE_REQUEST` | 0.35 | When `URGENCY` also present | ×3.0 |
| `FEAR_TRIGGER` | 0.22 | When `AUTHORITY` present | ×2.0 |
| `ISOLATION_TACTIC` | 0.25 | Always (standalone is already extreme) | ×2.5 |
| `REWARD_LURE` | 0.15 | When followed by `SENSITIVE_REQUEST` | ×1.5 |

#### 5.2.2 Threat Dictionary (Sample — Full Dictionary: 2,400+ entries)

**URGENCY phrases (English):**
- `act immediately`, `last chance`, `expires in`, `within 24 hours`, `act now`, `before midnight`, `final warning`, `today only`, `limited time`, `no more delays`, `urgent action required`, `immediately or`, `you must respond now`, `this is your last opportunity`

**URGENCY phrases (Hinglish):**
- `abhi karna hoga`, `kal tak band ho jayega`, `turant karo`, `der mat karo`, `aaj hi`, `abhi nahi kiya toh`, `sirf aaj ke liye`

**AUTHORITY phrases (English):**
- `RBI officer`, `CBI investigation`, `income tax department`, `government of india`, `your bank's fraud team`, `TRAI`, `cyber crime branch`, `police headquarters`, `enforcement directorate`, `SEBI official`, `calling from headquarters`, `this is an official call`, `I am from the legal department`

**SENSITIVE_REQUEST phrases:**
- `share your OTP`, `tell me your PIN`, `your Aadhaar number`, `CVV on the back`, `account number`, `debit card number`, `UPI PIN`, `mPIN`, `IPIN`, `internet banking password`, `security question answer`, `confirm your date of birth`, `your registered mobile number`, `the OTP just sent to you`, `read out the SMS`, `what does the message say`

**FEAR_TRIGGER phrases:**
- `account will be blocked`, `arrest warrant issued`, `FIR registered`, `fraud detected on your account`, `your number is blacklisted`, `legal proceedings`, `court summons`, `your profile is compromised`, `suspicious activity detected`, `account suspended`, `your cards are deactivated`, `money laundering charge`, `drug trafficking link`

**ISOLATION_TACTIC phrases:**
- `don't tell anyone`, `keep this confidential`, `this is between us`, `don't discuss with family`, `don't hang up or the process will restart`, `stay on the line`, `cannot disconnect now`, `do not contact your bank directly`, `we will handle everything`, `don't call anyone else`

**REWARD_LURE phrases:**
- `you have been selected`, `won a prize`, `cashback pending`, `lottery winner`, `insurance claim ready`, `government benefit unclaimed`, `you are eligible for`, `refund waiting for you`, `special offer for you`, `you have qualified`

#### 5.2.3 Contextual Pattern Matching (Multi-Word Constructs)

Beyond single keywords, the L1 engine maintains 400+ multi-word constructs using fuzzy matching (Levenshtein distance ≤ 2 for typo tolerance):

```typescript
// Pattern format: { pattern: RegExp, category: ThreatCategory, weight: number }
const CONTEXTUAL_PATTERNS = [
  { pattern: /(?:I am|this is).*(?:calling|calling you).*(?:from|on behalf of).*(?:bank|RBI|CBI|police)/i, category: 'AUTHORITY', weight: 0.28 },
  { pattern: /(?:your|the).*(?:aadhaar|aadhar).*(?:linked|connected|associated).*(?:illegal|criminal|fraud|case)/i, category: 'FEAR_TRIGGER', weight: 0.35 },
  { pattern: /(?:share|tell|give|read|confirm).*(?:OTP|pin|password|CVV).*(?:verify|confirm|complete|process)/i, category: 'SENSITIVE_REQUEST', weight: 0.45 },
  { pattern: /(?:don't|do not|never).*(?:tell|inform|call|contact).*(?:anyone|family|husband|wife|son|daughter)/i, category: 'ISOLATION_TACTIC', weight: 0.50 },
  { pattern: /(?:account|card|number).*(?:will be|going to be|has been).*(?:blocked|suspended|deactivated|frozen)/i, category: 'FEAR_TRIGGER', weight: 0.30 },
  { pattern: /(?:arrest|warrant|police|court|summons|FIR).*(?:issued|registered|filed|pending|against you)/i, category: 'FEAR_TRIGGER', weight: 0.40 },
];
```

#### 5.2.4 L1 Scoring Logic

```typescript
function computeL1Score(transcript: string, history: DetectedSignal[]): L1Result {
  const signals: DetectedSignal[] = [];
  let rawScore = 0;

  // Phase 1: Dictionary matching
  for (const [category, phrases] of THREAT_DICTIONARY) {
    for (const phrase of phrases) {
      if (fuzzyMatch(transcript, phrase, THRESHOLD)) {
        signals.push({ category, phrase, timestamp: Date.now() });
        rawScore += CATEGORY_WEIGHTS[category];
      }
    }
  }

  // Phase 2: Pattern matching
  for (const pattern of CONTEXTUAL_PATTERNS) {
    if (pattern.pattern.test(transcript)) {
      signals.push({ category: pattern.category, phrase: 'pattern_match', timestamp: Date.now() });
      rawScore += pattern.weight;
    }
  }

  // Phase 3: Cross-category multipliers
  const categories = new Set(signals.map(s => s.category));
  if (categories.has('AUTHORITY') && categories.has('URGENCY')) rawScore *= 2.0;
  if (categories.has('AUTHORITY') && categories.has('SENSITIVE_REQUEST')) rawScore *= 1.8;
  if (categories.has('URGENCY') && categories.has('SENSITIVE_REQUEST')) rawScore *= 3.0;
  if (categories.has('ISOLATION_TACTIC')) rawScore *= 2.5;

  // Phase 4: Repetition boost (same category detected again within 60s)
  const recentCategories = history.filter(s => Date.now() - s.timestamp < 60000).map(s => s.category);
  for (const category of categories) {
    if (recentCategories.includes(category)) rawScore *= 1.3;
  }

  return { score: Math.min(rawScore, 1.0), signals };
}
```

---

### 5.3 Layer 2 — Semantic Embedding Analysis

#### 5.3.1 Why Semantics Are Essential

A keyword system would miss: *"The authorities have flagged your transaction. To reverse the hold, I'll need you to validate your details with me."*

This sentence contains no trigger words, yet it uses AUTHORITY + FEAR_TRIGGER + SENSITIVE_REQUEST patterns. The semantic engine detects the meaning cluster, not the words.

#### 5.3.2 Model Architecture

| Component | MVP (Online) | V2 (On-Device) |
|-----------|-------------|----------------|
| **ASR** | Google Speech API (react-native-voice) | Whisper Tiny quantised INT8 (whisper.rn) |
| **Embedding Model** | TF-IDF cosine similarity (lightweight) | MiniLM-L6-v2 quantised INT8 (~14MB) |
| **Vector Index** | In-memory JS array (500 exemplars) | On-device FAISS index (2,000 exemplars) |
| **Similarity Threshold** | 0.72 | 0.78 (higher precision with better model) |
| **Latency** | ~400ms (network + compute) | ~180ms (fully on-device) |
| **Privacy** | Transcript sent to Google ASR only | Zero network dependency |

#### 5.3.3 Semantic Threat Clusters

The embedding space is organised into 7 primary attack clusters, each containing 200–400 exemplar utterances spanning variations, paraphrases, regional mixing (Hinglish, Tanglish, Benglish):

| Cluster ID | Attack Type | Exemplar Count | Primary Languages |
|-----------|-------------|---------------|------------------|
| `CLU_001` | Banking KYC Fraud | 380 | EN, HI, TA |
| `CLU_002` | Law Enforcement Impersonation | 290 | EN, HI, TE |
| `CLU_003` | Tech Support Scam | 210 | EN, HI |
| `CLU_004` | Lottery / Reward Fraud | 240 | EN, HI, BN |
| `CLU_005` | Investment / Ponzi Lure | 180 | EN, HI |
| `CLU_006` | Family Emergency Fraud | 160 | EN, HI, MR |
| `CLU_007` | Insurance / Government Benefit Fraud | 220 | EN, HI, TA, TE |

#### 5.3.4 Supabase pgvector Integration (V2)

In V2, the embedding database is stored in Supabase using `pgvector`, enabling server-side similarity search for the CTI system (threat pattern matching across the network):

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Threat embedding exemplars table
CREATE TABLE threat_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,
  attack_type TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  embedding vector(384), -- MiniLM-L6-v2 output dimension
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- IVFFlat index for approximate nearest neighbour search
CREATE INDEX ON threat_embeddings 
USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 100);

-- Edge Function for similarity search
-- Called by CTI system only — never with raw transcript
CREATE OR REPLACE FUNCTION match_threat_embeddings(
  query_embedding vector(384),
  similarity_threshold FLOAT DEFAULT 0.78,
  match_count INT DEFAULT 5
)
RETURNS TABLE (cluster_id TEXT, attack_type TEXT, similarity FLOAT)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    te.cluster_id,
    te.attack_type,
    1 - (te.embedding <=> query_embedding) AS similarity
  FROM threat_embeddings te
  WHERE 1 - (te.embedding <=> query_embedding) > similarity_threshold
  ORDER BY te.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

---

### 5.4 Layer 3 — Conversation Arc Model (CAM)

> **This is VishDefender's most novel and defensible technical contribution.**

#### 5.4.1 The Attack Lifecycle State Machine

Every phone conversation is modelled as a traversal through a directed state graph representing the psychological stages of a social engineering attack:

```
IDLE ──► CONTACT ──► RAPPORT ──► AUTHORITY ──► URGENCY ──► REQUEST ──► EXECUTION
                        │                          │              │
                        └──────────── (skip) ──────┘              │
                                                                   └── INTERVENTION HERE
```

**State Definitions:**

| State | Detection Signals | Risk Contribution |
|-------|------------------|-------------------|
| `IDLE` | No call active. Monitoring disabled. | 0.00 |
| `CONTACT` | Call initiated. Baseline audio profile captured. | 0.02 |
| `RAPPORT` | Personalised greeting, use of name, reference to account or history, small talk, empathy phrases | 0.10 |
| `AUTHORITY` | Institution name, official title, case/reference numbers, compliance language, formal tone shift | 0.25 |
| `URGENCY` | Time pressure phrases, consequence language, prosody escalation, interruption of user responses | 0.40 |
| `REQUEST` | Explicit ask for OTP, PIN, account details, app download, payment, or personal data | 0.65 |
| `EXECUTION` | User begins to act — detected via app activity, silence, or confirmation responses | 0.90 |

#### 5.4.2 State Transition Algorithm

```typescript
class ConversationArcModel {
  private states: CAMState[] = [];
  private visitedStates: Set = new Set();
  private stateTimestamps: Map = new Map();
  
  transition(newState: CAMState, timestamp: number): CAMScore {
    this.visitedStates.add(newState);
    this.stateTimestamps.set(newState, timestamp);
    
    return this.computeArcScore();
  }
  
  private computeArcScore(): CAMScore {
    let score = 0;
    const visited = Array.from(this.visitedStates);
    
    // Pattern scoring — combination weights
    const PATTERNS = [
      { states: ['AUTHORITY', 'URGENCY', 'REQUEST'], score: 0.90, label: 'classic_vishing' },
      { states: ['RAPPORT', 'AUTHORITY', 'REQUEST'], score: 0.70, label: 'impersonation' },
      { states: ['URGENCY', 'REQUEST'], score: 0.82, label: 'pressure_only' },
      { states: ['AUTHORITY', 'FEAR_TRIGGER', 'ISOLATION'], score: 0.88, label: 'law_enforcement' },
      { states: ['RAPPORT', 'REWARD_LURE', 'REQUEST'], score: 0.75, label: 'lottery_scam' },
      { states: ['ISOLATION', 'URGENCY', 'REQUEST'], score: 0.92, label: 'isolation_attack' },
    ];
    
    for (const pattern of PATTERNS) {
      if (pattern.states.every(s => visited.includes(s))) {
        score = Math.max(score, pattern.score);
      }
    }
    
    // Velocity multiplier: full arc in < 5 minutes = ×1.5
    const firstTimestamp = Math.min(...Array.from(this.stateTimestamps.values()));
    const lastTimestamp = Math.max(...Array.from(this.stateTimestamps.values()));
    const durationMinutes = (lastTimestamp - firstTimestamp) / 60000;
    
    if (durationMinutes < 5 && visited.length >= 3) {
      score = Math.min(score * 1.5, 1.0);
    }
    
    return { score, pattern: this.detectPattern(), statesVisited: visited };
  }
}
```

#### 5.4.3 Why CAM Beats Keyword Systems — The Legitimacy Test

A legitimate bank security call might contain: "OTP", "urgent", "your bank", "account". A keyword system triggers an alert. CAM does not — because the legitimate call does NOT progress through RAPPORT → AUTHORITY → URGENCY → REQUEST in 4 minutes. Legitimate bank security teams follow scripted, slow, verification-first procedures. The **arc of legitimate calls is flat and random.** The **arc of vishing calls is steep and linear.**

This is the core insight that makes CAM genuinely defensible.

---

### 5.5 Layer 4 — Prosody & Acoustic Analysis

| Feature | Extraction Method | Detection Application |
|---------|------------------|----------------------|
| **Speech Rate (WPM)** | Word timestamps from ASR | Baseline in first 30s. >20% acceleration during request phase = pressure signal |
| **Pause Patterns** | Silence detection via PCM amplitude | Strategic pauses after FEAR_TRIGGER = manipulation signal (letting anxiety build) |
| **Volume Intensity** | RMS amplitude analysis | Gradual increase = authority assertion. Sudden spike = intimidation |
| **Filler Word Density** | Token-level ASR analysis | High "um/uh/er" density from caller = scripted reading, not natural conversation |
| **Tone Classification** | On-device 4-class emotion model | Neutral / Authoritative / Urgent / Threatening. Threatening + SENSITIVE_REQUEST = auto HIGH_RISK |
| **Call Centre Background** | Frequency fingerprinting | Ambient chatter at 2–4kHz = organised operation. Increases CTI confidence. |
| **Breathing Pattern** | Spectral analysis | Shallow, rapid breathing = caller under scripted pressure. Absence of breathing = TTS (V3 deepfake detection) |

---

### 5.6 Layer 5 — Community Threat Intelligence (CTI)

#### 5.6.1 The Network Effect Engine

```
User A receives a HIGH_RISK alert
              │
              ▼
User A confirms → "Yes, this was a scam"
              │
              ▼
Anonymised fingerprint submitted to Supabase
{ clusterId: 'CLU_001', camPattern: sha256('AUTHORITY,URGENCY,REQUEST'), 
  region: 'MH-MUM', timestamp: 1714000000 }
              │
              ▼
Supabase Edge Function aggregates in real time
              │
              ▼
If 50+ identical/similar fingerprints in 60 minutes from same region:
  → ACTIVE_CAMPAIGN event published via Supabase Realtime
              │
              ▼
All devices in region receive push notification:
"⚠️ Active vishing campaign detected in Mumbai.
 Scammers are impersonating bank KYC officers.
 Do not share OTPs. Verify directly with your bank."
```

#### 5.6.2 Privacy-Preserving Fingerprint Design

**What is submitted (with user consent):**
```typescript
interface CTIReport {
  clusterId: string;          // "CLU_001" — non-reversible integer
  camPatternHash: string;     // SHA-256("AUTHORITY,URGENCY,REQUEST") — hash only
  regionCode: string;         // "MH-MUM" — district level, not GPS
  timestamp: number;          // unix timestamp
  userIdHash: string;         // SHA-256(userId + salt) — for dedup only, not linkable
  callDurationBucket: string; // "0-5min" | "5-10min" | "10-20min" | "20min+"
}
```

**What is never submitted:**
- Raw audio (any byte)
- Transcribed text
- Phone numbers (raw)
- User identity
- GPS coordinates
- Any PII

---

### 5.7 Composite Risk Score — Final Formula

```
RiskScore = (L1 × 0.20) + (L2 × 0.25) + (L3 × 0.35) + (L4 × 0.10) + (L5 × 0.10)
```

**Weights rationale:**
- L3 CAM is highest weight (0.35) — the arc model is the most discriminating signal
- L2 Semantic (0.25) — detects paraphrasing that L1 misses
- L1 Lexical (0.20) — fast first-pass, high recall at the cost of precision
- L4 Prosody (0.10) — valuable signal but noisier, used to break ties
- L5 CTI (0.10) — booster signal when community data confirms local pattern

**Override Rules:**
- `ISOLATION_TACTIC` detected → `RiskScore = max(RiskScore, 0.80)` regardless of other signals
- Consecutive high scores: score must exceed threshold for ≥ **10 consecutive seconds** before escalating (prevents transient spikes)
- Trusted contact whitelist match → L1 + L2 thresholds increase by 0.20

**Risk Level Mapping:**

| Score Range | Risk Level | UI State | System Action |
|------------|-----------|----------|---------------|
| 0.00–0.39 | 🟢 SAFE | Passive | Shield icon only. Score displayed on pulse. |
| 0.40–0.59 | 🟡 CAUTION | Amber pulse | Shield pulses amber. Haptic: light. Transcript highlighting begins. |
| 0.60–0.74 | 🟠 SUSPICIOUS | Orange banner | Alert banner appears. Signals listed. "Stay Cautious" guidance. |
| 0.75–0.89 | 🔴 HIGH RISK | Red overlay | Intervention screen. "Do not share OTP. Hang up now." |
| 0.90–1.00 | 🚨 DANGEROUS | Flashing red | Emergency mode. Loud audio. Auto session log. Option to call real bank. |

---

## 6. Feature Specifications

### 6.1 Feature Prioritisation Matrix

| ID | Feature | Release | Priority | User Value | Complexity |
|----|---------|---------|----------|-----------|-----------|
| F-01 | Real-time microphone monitoring | MVP | P0 | Critical | Medium |
| F-02 | Live speech-to-text transcription | MVP | P0 | Critical | Medium |
| F-03 | L1 Lexical threat detection | MVP | P0 | Critical | Low |
| F-04 | Dynamic risk score + traffic light UI | MVP | P0 | Critical | Medium |
| F-05 | Intervention screen with safe guidance | MVP | P0 | Critical | Low |
| F-06 | Session summary + transcript review | MVP | P1 | High | Medium |
| F-07 | Threat Library (educational content) | MVP | P1 | High | Low |
| F-08 | Supabase Auth (magic link + OTP) | MVP | P0 | Infra | Low |
| F-09 | L2 Semantic embedding analysis | V1.5 | P0 | Critical | High |
| F-10 | L3 Conversation Arc Modelling | V1.5 | P0 | Critical (IP) | Very High |
| F-11 | L4 Prosody analysis | V1.5 | P1 | High | High |
| F-12 | L5 Community Threat Intelligence (Supabase) | V2 | P0 | Critical (moat) | High |
| F-13 | Family Guardian mode | V2 | P1 | High | Medium |
| F-14 | Real call integration (Android CallScreeningService) | V2 | P0 | Critical | Very High |
| F-15 | iOS CallKit integration | V2 | P0 | Critical | Very High |
| F-16 | Simulation Training mode | V2 | P2 | Medium | Medium |
| F-17 | Hindi + regional language ASR | V2 | P1 | High | High |
| F-18 | Active Attack Campaign push alerts | V2 | P1 | High | Medium |
| F-19 | Number reputation query (DoT DND + community) | V2 | P2 | Medium | Medium |
| F-20 | Bank white-label SDK | V3 | P1 | High (revenue) | Very High |
| F-21 | Deepfake voice detection layer | V3 | P2 | High | Very High |
| F-22 | AI Call Gatekeeper | V3 | P2 | Very High | Very High |
| F-23 | Cyber insurance integration | V3 | P3 | Medium | Medium |

---

### 6.2 MVP Features (Detailed Specifications)

---

#### F-01: Real-Time Microphone Monitoring

**User Story:** As a user, I want the app to silently listen during my phone call simulation so it can protect me.

**Acceptance Criteria:**
- [ ] Audio capture begins within 500ms of user toggling monitoring ON
- [ ] Continuous capture in 5-second rolling buffers
- [ ] Silence detection gate: no processing when RMS amplitude < threshold (saves CPU)
- [ ] No audible artifacts during capture
- [ ] Battery impact < 4% additional drain per hour (tested on Redmi Note 11)
- [ ] Memory usage < 50MB for audio module alone
- [ ] Graceful degradation if microphone permission denied: informative error, no crash

**Implementation:**
```typescript
// services/audio/AudioCapture.ts
import { Audio } from 'expo-av';
import { SILENCE_THRESHOLD, BUFFER_DURATION_MS } from '../constants';

class AudioCaptureService {
  private recording: Audio.Recording | null = null;
  private isCapturing = false;
  
  async start(onBufferReady: (buffer: Float32Array) => void): Promise {
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });
    
    this.recording = new Audio.Recording();
    await this.recording.prepareToRecordAsync({
      ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
      android: { extension: '.pcm', outputFormat: Audio.AndroidOutputFormat.DEFAULT, audioEncoder: Audio.AndroidAudioEncoder.DEFAULT, sampleRate: 16000, numberOfChannels: 1, bitRate: 128000 },
      ios: { extension: '.pcm', audioQuality: Audio.IOSAudioQuality.HIGH, sampleRate: 16000, numberOfChannels: 1, bitRate: 128000, linearPCMBitDepth: 16, linearPCMIsBigEndian: false, linearPCMIsFloat: false },
    });
    
    this.recording.setOnRecordingStatusUpdate(this.handleStatusUpdate(onBufferReady));
    await this.recording.startAsync();
    this.isCapturing = true;
  }
  
  async stop(): Promise {
    if (this.recording) {
      await this.recording.stopAndUnloadAsync();
      this.recording = null;
      this.isCapturing = false;
    }
  }
  
  private handleStatusUpdate = (onBufferReady: (buffer: Float32Array) => void) =>
    async (status: Audio.RecordingStatus) => {
      if (!status.isRecording || status.durationMillis % BUFFER_DURATION_MS !== 0) return;
      // Extract and forward buffer — actual PCM extraction implementation
    };
}
```

**Edge Cases:**
- User receives an actual call while simulation is running → pause simulation, resume after call
- App goes to background → continue capture (background audio permission)
- Device locked → continue capture with background audio mode
- Low battery (< 15%) → auto-reduce buffer size, notify user

---

#### F-02: Live Speech-to-Text Transcription

**User Story:** As a user, I want to see what is being said in the call transcribed on screen, with dangerous phrases highlighted.

**Acceptance Criteria:**
- [ ] Transcript visible within 3 seconds of speech
- [ ] Threat phrases highlighted in amber/red within 1 second of transcription
- [ ] Scrolls automatically to latest segment; user can scroll back to review
- [ ] Language auto-detected (EN/HI for MVP); user can override in settings
- [ ] WER (Word Error Rate) < 15% for clear speech (tested on 100-sample validation set)
- [ ] WER < 25% for noisy environments (tested on 50-sample noisy validation set)
- [ ] Transcription continues during background operation

**Transcript Display Spec:**
```
┌─────────────────────────────────────────┐
│ LIVE TRANSCRIPT                    🔴   │
│                                         │
│ Caller: "Good afternoon, this is        │
│ Rajesh Kumar calling from the           │
│ [AUTHORITY: fraud prevention team]      │
│ of HDFC Bank..."                        │
│                                         │
│ Caller: "...we have detected            │
│ [FEAR_TRIGGER: suspicious activity]     │
│ on your account and it will be          │
│ [FEAR_TRIGGER: blocked] unless you      │
│ [URGENCY: verify immediately]..."       │
│                                         │
│ Caller: "Please [SENSITIVE: share the   │
│ OTP] that was just sent to you."        │
│                                    ▼    │
└─────────────────────────────────────────┘
```

---

#### F-03: L1 Lexical Threat Detection

**User Story:** As the system, I need to classify each transcribed segment against the threat dictionary and return categorised signals within 50ms.

**Acceptance Criteria:**
- [ ] L1 processing < 50ms per segment
- [ ] Recall > 85% on 500-sample positive test set (MVP target; V2 target 92%)
- [ ] Precision > 75% on 500-sample negative test set (MVP; V2 target 88%)
- [ ] Dictionary loaded into memory at app start — no file I/O during detection
- [ ] Fuzzy matching handles ±2 Levenshtein distance for typos/accents
- [ ] Dictionary hot-reloadable from Supabase Storage without app update

**Dictionary Management via Supabase:**
```typescript
// On app init and daily refresh
const { data } = await supabase.storage
  .from('threat-dictionaries')
  .download(`l1-dictionary-v${latestVersion}.json`);

// Store in MMKV for instant access
storage.set('threat_dictionary', await data.text());
```

---

#### F-04: Dynamic Risk Score Display

**User Story:** As a user, I want to see the current risk level at a glance without having to read anything.

**Acceptance Criteria:**
- [ ] Score updates every 2 seconds. Animation smooth at 60fps (Reanimated v3)
- [ ] Traffic light colour: green → amber → orange → red → flashing red
- [ ] Risk category chips appear as each new category is detected (spring animation)
- [ ] 60-second spark line shows score history (React Native Skia canvas)
- [ ] Haptic feedback: light @ CAUTION, medium @ SUSPICIOUS, heavy repeating @ HIGH_RISK
- [ ] Audio cue: subtle tone @ SUSPICIOUS, voice alert @ HIGH_RISK
- [ ] All states accessible via VoiceOver / TalkBack (screen reader labels)
- [ ] Score persists across app foreground/background cycles

**Risk Gauge Component Spec:**
- Circular gauge, 200dp diameter
- Colour-filled arc from 0° to (score × 270°) — swept arc design
- Needle animates with spring physics (damping: 15, stiffness: 180)
- Score numeral displayed centre: "72" in large bold
- Risk label below numeral: "HIGH RISK" in category colour
- Pulse animation on gauge border when DANGEROUS: 3s period, opacity 0.3 → 1.0

---

#### F-05: Intervention Screen

**User Story:** As a user under manipulation, I need an immediate, clear, actionable alert that breaks the scammer's psychological hold before I share sensitive information.

**Acceptance Criteria:**
- [ ] Screen appears within 500ms of HIGH_RISK threshold crossing 10-second sustained threshold
- [ ] Full-screen overlay (not a modal or banner)
- [ ] Primary CTA: "Hang Up Now" — visually dominant, one tap, cannot be missed
- [ ] Secondary CTA: "Call Your Bank" — opens dialler with official bank number
- [ ] Tertiary CTA: "I Know This Caller" — requires confirmation swipe to override
- [ ] Plain language explanation of what was detected (not technical jargon)
- [ ] Audio alert plays once on entry (override-able in settings)
- [ ] Content adapts to detected attack type (bank fraud vs law enforcement vs lottery)
- [ ] Hindi language version for Meena persona (controlled by language setting)

**Content Templates by Attack Type:**

```typescript
const INTERVENTION_CONTENT = {
  BANKING_KYC: {
    headline: "⚠️ This looks like a bank fraud call",
    body: "A real bank will NEVER ask for your OTP, PIN, or password over the phone. You do not need to share anything. Hang up now and call your bank's official number if you have any concern.",
    factoid: "RBI Rule: No bank employee will ever ask for your OTP. Ever.",
  },
  LAW_ENFORCEMENT: {
    headline: "⚠️ This may be a police impersonation scam",
    body: "Genuine law enforcement does not conduct investigations over phone calls or demand immediate payments. They send official notices in writing. Hang up. You can verify any real case at your nearest police station.",
    factoid: "Fact: CBI and police never arrest people over phone calls.",
  },
  LOTTERY: {
    headline: "⚠️ This sounds like a lottery scam",
    body: "You cannot win a prize for a lottery you did not enter. Any request to pay 'processing fees' or share your bank details to 'claim a prize' is always fraud.",
    factoid: "No legitimate lottery requires payment to claim a prize.",
  },
};
```

---

#### F-06: Session Summary

**User Story:** As a user, I want to review exactly what happened during the call, understand the tactics used, and decide whether to report it.

**Acceptance Criteria:**
- [ ] Auto-displayed after every session ends (can be dismissed to manual access)
- [ ] Shows: peak risk score, final risk level, attack classification, duration
- [ ] Timeline of detected signals with timestamps and transcript excerpts
- [ ] CAM state progression visualisation (horizontal timeline with state markers)
- [ ] Full annotated transcript scrollable below
- [ ] Educational "What was used against you" section for HIGH_RISK sessions
- [ ] Actions: Report as Scam, Save, Share with Family Member
- [ ] Sessions stored locally (encrypted MMKV) for 30 days, user-configurable
- [ ] Sessions synced to Supabase user account (metadata only, no transcript) if logged in

---

#### F-07: Threat Library

**User Story:** As a user, I want to learn about different scam types so I can recognise them myself, even without the app.

**Acceptance Criteria:**
- [ ] 10 attack type cards (see full list in Feature Matrix)
- [ ] Each card: How It Works, Red Flags checklist, Quiz, Real Examples
- [ ] Quiz: present 3 simulated call clips, user identifies manipulation tactics
- [ ] "Active Near You" section: attack types reported via CTI in user's region in last 7 days
- [ ] Progress tracking: how many attack types reviewed and quizzes passed
- [ ] Content available offline (cached on first download from Supabase Storage)
- [ ] Content updated monthly from Supabase CMS (no app update required)

---

#### F-08: Supabase Auth

**User Story:** As a user, I want to sign up without creating a password, using just my phone number or email.

**Acceptance Criteria:**
- [ ] Magic link via email
- [ ] OTP via phone number (SMS — Supabase + Twilio)
- [ ] Guest mode: full MVP functionality without account (no CTI, no sync, no family mode)
- [ ] Account required only for: Family Guardian, session sync, CTI contribution, paid plans
- [ ] Social login: Google (expo-auth-session) as optional fast path
- [ ] Session persists 30 days; refresh token auto-renewed
- [ ] Biometric re-auth for sensitive actions (viewing session history, family management)

---

### 6.3 V2 Features (Detailed)

---

#### F-14: Android CallScreeningService Integration

**Implementation approach:**
- Register as default call screening service (Android 10+)
- `CallScreeningService.respondToCall()` to allow/reject calls
- VishDefender overlay activated automatically when outgoing/incoming call detected
- Integration with `ConnectionService` for outgoing call monitoring
- React Native: native module via `react-native-callkeep`
- User must grant "Set as default call screening app" permission once

**Privacy gate:** The call screening service only accesses call metadata (number, direction). Audio capture still requires explicit microphone permission. These are separate permissions, both clearly explained at onboarding.

---

#### F-13: Family Guardian Mode

**Data Flow:**
```
Protected User (Meena) receives HIGH_RISK call
    │
    ▼
VishDefender on Meena's phone: risk score 0.81
    │
    ▼ (if Guardian notifications enabled for this protected user)
Supabase Edge Function: send push notification
    │
    ▼
Guardian (Rohan) receives: 
  "⚠️ Meena's phone detected a possible scam.
   Risk level: HIGH. Tap to call her."
    │
    ▼
Rohan can: [Call Meena] [View Summary*] [Dismiss]
*With Meena's consent setting enabled
```

**Privacy rules:**
- Protected user controls all sharing (granular consent per guardian per data type)
- Guardian receives: risk level, attack type classification, timestamp. Never: audio, transcript, phone number of caller.
- Guardian can be removed by protected user at any time
- Push notifications are encrypted end-to-end (APNs/FCM + app-level encryption)

---

#### F-16: Simulation Training Mode

**Structure:**
- 12 scripted scenarios (expandable) based on real attack transcripts
- Interactive branching: user's verbal/tap responses change the scenario direction
- Difficulty levels:
  - **Beginner:** caller uses obvious trigger words, short script, 2 manipulation tactics
  - **Intermediate:** paraphrased language, 4 tactics, one plausible authentic element
  - **Expert:** sophisticated multi-stage arc, no obvious keywords, near-authentic script
- Performance scoring: time-to-detection, tactics identified, correct exit action taken
- Corporate unlock: businesses can deploy simulation to employees via team plan

**Supabase integration:**
- Scenario scripts stored in Supabase Storage (JSON)
- User progress + scores stored in Supabase (for leaderboard, team tracking)
- New scenarios deployed without app update

---

## 7. System Architecture & Technical Stack

### 7.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Mobile App)                          │
│                                                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────────────┐ │
│  │ Audio Layer │  │ Detection    │  │ UI Layer                  │ │
│  │             │  │ Engine       │  │                           │ │
│  │ expo-av     │  │ L1 Lexical   │  │ Zustand State             │ │
│  │ Whisper.rn  │  │ L2 Semantic  │  │ React Native Reanimated   │ │
│  │ PCM Buffer  │  │ L3 CAM       │  │ React Native Skia         │ │
│  │             │  │ L4 Prosody   │  │ expo-notifications        │ │
│  └──────┬──────┘  └──────┬───────┘  └───────────────────────────┘ │
│         └────────────────┘                                         │
│                    │                                                │
│         ┌──────────▼──────────┐                                    │
│         │  Supabase Client    │ (@supabase/supabase-js)            │
│         │  supabase-js v2     │                                    │
│         └──────────┬──────────┘                                    │
└────────────────────┼────────────────────────────────────────────────┘
                     │ HTTPS / WSS (TLS 1.3)
┌────────────────────▼────────────────────────────────────────────────┐
│                         SUPABASE PLATFORM                           │
│                                                                     │
│  ┌───────────┐  ┌────────────┐  ┌──────────────┐  ┌────────────┐  │
│  │   Auth    │  │ PostgreSQL │  │ Edge Function│  │  Realtime  │  │
│  │           │  │ + pgvector │  │ (Deno)       │  │  (WebSocket│  │
│  │ OTP/Magic │  │            │  │              │  │   Channels)│  │
│  │ Link/JWT  │  │ RLS        │  │ CTI Aggregat.│  │            │  │
│  │           │  │ Policies   │  │ Threat Feed  │  │ CTI Events │  │
│  └───────────┘  └────────────┘  │ Model Updates│  └────────────┘  │
│                                 │ Push Notifs  │                   │
│  ┌───────────┐                  └──────────────┘                   │
│  │  Storage  │                                                     │
│  │           │                                                     │
│  │ Threat    │                                                     │
│  │ Dict JSON │                                                     │
│  │ Library   │                                                     │
│  │ Content   │                                                     │
│  │ ML Model  │                                                     │
│  │ Deltas    │                                                     │
│  └───────────┘                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 Mobile Application Stack

| Component | Technology | Version | Justification |
|-----------|-----------|---------|---------------|
| Framework | Expo | SDK 51 | Managed workflow; OTA updates; unified iOS + Android |
| Language | TypeScript | 5.x strict | Type safety critical for detection engine |
| State Management | Zustand | 4.x | Minimal, performant real-time state vs Redux |
| Audio Capture | expo-av | Latest | Cross-platform; supports background audio |
| Speech Recognition (MVP) | react-native-voice | 3.x | Uses Google/Apple ASR; network required |
| Speech Recognition (V2) | whisper.rn | Latest | On-device Whisper Tiny INT8; fully private |
| On-Device ML | react-native-fast-tflite | Latest | TFLite for MiniLM embedding model |
| Call Integration (Android) | react-native-callkeep | Latest | CallScreeningService + ConnectionService |
| Navigation | React Navigation | v6 | Stable, performant, well-documented |
| Animations | React Native Reanimated | v3 | Worklet-based 60fps animations off JS thread |
| Canvas / Graphics | React Native Skia | 1.x | 60fps risk gauge, sparkline, CAM diagram |
| Local Storage (fast) | react-native-mmkv | 2.x | 10x faster than AsyncStorage; used for session |
| Local DB | WatermelonDB | Latest | Offline-first; fast queries; sync-ready |
| Backend Client | @supabase/supabase-js | v2 | Official client with RLS, Auth, Realtime, Storage |
| Push Notifications | expo-notifications | Latest | APNs + FCM unified; required for Family Guardian |
| Analytics | PostHog | Latest | Privacy-preserving; self-hostable option |
| Crash Reporting | Sentry | Latest | React Native native crash capture |
| Testing (unit) | Jest | 29.x | Standard React Native unit testing |
| Testing (component) | React Native Testing Library | Latest | Component integration tests |
| Testing (E2E) | Detox | Latest | iOS + Android E2E on physical devices |
| OTA Updates | expo-updates | Latest | Critical: update threat dictionary without App Store review |

### 7.3 Project Directory Structure

```
/
├── app/                          # Expo Router screens
│   ├── (tabs)/
│   │   ├── index.tsx             # Home / Guardian Shield
│   │   ├── history.tsx           # Session History
│   │   ├── library.tsx           # Threat Library
│   │   └── settings.tsx          # Settings + Privacy
│   ├── session/
│   │   ├── [id].tsx              # Session Summary detail
│   │   └── active.tsx            # Active monitoring view
│   ├── intervention.tsx          # Intervention overlay
│   ├── onboarding/
│   │   ├── welcome.tsx
│   │   ├── permissions.tsx
│   │   └── auth.tsx
│   └── _layout.tsx
│
├── engine/                       # Detection Engine (core IP)
│   ├── lexical/
│   │   ├── lexical.engine.ts     # L1 main
│   │   ├── dictionary.ts         # Threat dictionary loader
│   │   ├── fuzzy.ts              # Levenshtein + fuzzy matching
│   │   └── patterns.ts           # Regex contextual patterns
│   ├── semantic/
│   │   ├── semantic.engine.ts    # L2 main
│   │   ├── embedder.ts           # Text → vector
│   │   ├── index.ts              # FAISS / in-memory search
│   │   └── clusters.ts           # Cluster definitions
│   ├── cam/
│   │   ├── cam.engine.ts         # L3 main
│   │   ├── state-machine.ts      # CAM state transitions
│   │   └── patterns.ts           # Attack arc patterns
│   ├── prosody/
│   │   ├── prosody.engine.ts     # L4 main
│   │   ├── features.ts           # Audio feature extraction
│   │   └── classifier.ts         # Tone classification
│   ├── cti/
│   │   ├── cti.engine.ts         # L5 main
│   │   ├── fingerprint.ts        # Privacy-preserving fingerprint
│   │   └── feed.ts               # Supabase Realtime listener
│   ├── scorer.ts                 # Composite risk scoring
│   ├── dispatcher.ts             # Score → UI state
│   └── index.ts                  # Engine orchestrator
│
├── services/
│   ├── audio/
│   │   ├── AudioCapture.ts       # Microphone management
│   │   ├── PCMProcessor.ts       # Buffer handling
│   │   └── SilenceGate.ts        # Silence detection
│   ├── asr/
│   │   ├── ASRProvider.ts        # Provider abstraction
│   │   ├── GoogleASR.ts          # MVP: Google Speech
│   │   └── WhisperASR.ts         # V2: On-device Whisper
│   ├── supabase/
│   │   ├── client.ts             # Supabase client init
│   │   ├── auth.service.ts       # Auth operations
│   │   ├── sessions.service.ts   # Session CRUD
│   │   ├── cti.service.ts        # CTI report submission
│   │   ├── family.service.ts     # Family Guardian ops
│   │   └── models.service.ts     # Threat model updates
│   └── notifications/
│       └── push.service.ts       # Push notification handling
│
├── stores/                       # Zustand state stores
│   ├── session.store.ts          # Active session state
│   ├── risk.store.ts             # Real-time risk state
│   ├── user.store.ts             # Auth + user profile
│   ├── settings.store.ts         # App settings
│   └── family.store.ts           # Family Guardian state
│
├── components/
│   ├── risk/
│   │   ├── RiskGauge.tsx         # Animated circular gauge
│   │   ├── RiskSparkline.tsx     # 60s history chart
│   │   ├── SignalChip.tsx        # Category indicator pill
│   │   └── RiskBanner.tsx        # SUSPICIOUS level banner
│   ├── transcript/
│   │   ├── TranscriptView.tsx    # Live scrolling transcript
│   │   └── HighlightedSegment.tsx # Colour-coded phrase
│   ├── intervention/
│   │   ├── InterventionOverlay.tsx
│   │   ├── GuidanceCard.tsx
│   │   └── ActionButtons.tsx
│   └── common/
│       ├── ShieldIcon.tsx        # Animated shield
│       └── SafeCallBadge.tsx
│
├── constants/
│   ├── detection.ts              # Weights, thresholds
│   ├── ui.ts                     # Colours, spacing, typography
│   └── supabase.ts               # Supabase URL, anon key
│
├── types/
│   ├── engine.types.ts
│   ├── session.types.ts
│   ├── supabase.types.ts         # Generated from Supabase schema
│   └── cti.types.ts
│
├── utils/
│   ├── crypto.ts                 # SHA-256, hashing utils
│   ├── audio.ts                  # Audio format converters
│   └── format.ts                 # Display formatting
│
├── supabase/                     # Supabase configuration
│   ├── migrations/               # SQL migration files
│   ├── functions/                # Edge Functions (Deno)
│   │   ├── cti-aggregate/        # CTI report aggregation
│   │   ├── threat-feed/          # Active campaign broadcaster
│   │   ├── model-updates/        # ML model version check
│   │   ├── family-notify/        # Guardian push notifications
│   │   └── number-reputation/    # Phone number query
│   └── seed.sql                  # Initial data seeding
│
├── scripts/
│   ├── generate-types.ts         # Supabase type generation
│   └── update-dictionary.ts      # Threat dictionary update tool
│
├── app.config.ts                 # Expo config
├── babel.config.js
└── package.json
```

---

## 8. Supabase Architecture (Deep Spec)

### 8.1 Why Supabase

| Requirement | How Supabase Satisfies It |
|------------|--------------------------|
| Real-time CTI feed | Supabase Realtime (WebSocket channels) — push threat events to all connected clients |
| Privacy-first backend | Row Level Security (RLS) ensures users only see their own data. Zero trust by default. |
| Fast MVP iteration | Auto-generated REST + GraphQL APIs from schema. No backend boilerplate. |
| Auth with OTP | Built-in SMS OTP + magic link. Twilio integration. Plugs directly into expo-auth-session |
| Vector search (CTI embeddings) | pgvector extension. Native PostgreSQL. No additional vector DB needed. |
| File delivery (models, dicts) | Supabase Storage with CDN. Threat dictionary JSON, ML model deltas delivered globally. |
| Edge Functions (Deno) | Serverless functions for CTI aggregation, push notifications, threat detection. |
| India data residency | Supabase supports custom regions; deploy to Mumbai (AWS ap-south-1) for DPDP compliance |
| Open source | Can self-host if regulatory requirements demand it. No vendor lock-in. |
| Cost at MVP | Free tier covers 500MB DB, 2GB storage, 50K Edge Function invocations/month — sufficient for beta |

### 8.2 Database Schema (Complete)

```sql
-- ╔══════════════════════════════════════════════════════════════╗
-- ║              VISHDEFENDER — SUPABASE SCHEMA                  ║
-- ║              Migration: 001_initial_schema.sql               ║
-- ╚══════════════════════════════════════════════════════════════╝

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────
-- USERS (extends auth.users)
-- ─────────────────────────────────────────
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_hash TEXT,                    -- SHA256(phone + salt), for number reputation
  region_code TEXT,                   -- e.g. "MH-MUM" — district level
  language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en','hi','ta','te','bn','mr')),
  sensitivity_level TEXT DEFAULT 'standard' CHECK (sensitivity_level IN ('conservative','standard','aggressive')),
  cti_opt_in BOOLEAN DEFAULT FALSE,   -- Community threat intelligence contribution
  family_guardian_opt_in BOOLEAN DEFAULT FALSE,
  plan_tier TEXT DEFAULT 'free' CHECK (plan_tier IN ('free','personal','family','business')),
  plan_expires_at TIMESTAMPTZ,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Users can only read/write their own profile
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_own_access" ON public.profiles
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ─────────────────────────────────────────
-- SESSIONS
-- ─────────────────────────────────────────
CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  peak_risk_score NUMERIC(4,3) CHECK (peak_risk_score BETWEEN 0 AND 1),
  final_risk_level TEXT CHECK (final_risk_level IN ('SAFE','CAUTION','SUSPICIOUS','HIGH_RISK','DANGEROUS')),
  attack_classification TEXT CHECK (attack_classification IN (
    'BANKING_KYC','LAW_ENFORCEMENT','TECH_SUPPORT','LOTTERY',
    'INVESTMENT','FAMILY_EMERGENCY','INSURANCE','OTHER','NONE'
  )),
  cam_states_visited TEXT[],          -- ordered array of CAM states
  categories_detected TEXT[],         -- array of threat categories detected
  intervention_triggered BOOLEAN DEFAULT FALSE,
  user_action TEXT CHECK (user_action IN ('DISMISSED','HUNG_UP','CALLED_BANK','REPORTED','IGNORED','null')),
  is_reported_to_cti BOOLEAN DEFAULT FALSE,
  session_mode TEXT DEFAULT 'simulation' CHECK (session_mode IN ('simulation','real_call')),
  language_detected TEXT DEFAULT 'en',
  -- Note: transcript is stored locally only, never in Supabase
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_sessions_started_at ON public.sessions(started_at DESC);
CREATE INDEX idx_sessions_attack_classification ON public.sessions(attack_classification);
CREATE INDEX idx_sessions_risk_level ON public.sessions(final_risk_level);

-- RLS
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sessions_own_access" ON public.sessions
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Family Guardians can view summary (not full session)
CREATE POLICY "sessions_guardian_read" ON public.sessions
  FOR SELECT
  USING (
    user_id IN (
      SELECT protected_user_id FROM public.family_relationships
      WHERE guardian_id = auth.uid()
        AND protected_user_consent = TRUE
        AND share_session_summaries = TRUE
    )
  );

-- ─────────────────────────────────────────
-- THREAT SIGNALS (session detail)
-- ─────────────────────────────────────────
CREATE TABLE public.threat_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN (
    'URGENCY','AUTHORITY','SENSITIVE_REQUEST','FEAR_TRIGGER','ISOLATION_TACTIC','REWARD_LURE'
  )),
  detected_at_seconds NUMERIC(8,2),   -- seconds from session start
  detection_layer TEXT CHECK (detection_layer IN ('L1','L2','L3','L4')),
  weight_applied NUMERIC(4,3),
  cam_state_at_detection TEXT,
  -- trigger_phrase stored locally ONLY — never in Supabase
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.threat_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "threat_signals_own_access" ON public.threat_signals
  USING (
    session_id IN (SELECT id FROM public.sessions WHERE user_id = auth.uid())
  );

-- ─────────────────────────────────────────
-- CTI REPORTS (anonymised, no PII)
-- ─────────────────────────────────────────
CREATE TABLE public.cti_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,           -- e.g. "CLU_001"
  cam_pattern_hash TEXT NOT NULL,     -- SHA256 of CAM state sequence
  attack_classification TEXT,
  region_code TEXT,                   -- district level only
  call_duration_bucket TEXT CHECK (call_duration_bucket IN ('0-5min','5-10min','10-20min','20min+')),
  language TEXT DEFAULT 'en',
  user_id_hash TEXT NOT NULL,         -- SHA256(user_id + daily_salt) — for dedup, not linkable
  reported_at TIMESTAMPTZ DEFAULT NOW(),
  -- NO phone number, NO audio, NO transcript, NO GPS, NO PII
  CONSTRAINT unique_user_report_per_hour
    UNIQUE (user_id_hash, cam_pattern_hash, region_code, date_trunc('hour', reported_at))
);

-- No user-level RLS needed — reports are fully anonymised
-- But only authenticated users can insert (via Edge Function)
ALTER TABLE public.cti_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cti_reports_insert_authenticated" ON public.cti_reports
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "cti_reports_no_select" ON public.cti_reports
  FOR SELECT USING (FALSE); -- Users cannot query raw reports

-- ─────────────────────────────────────────
-- ACTIVE THREAT CAMPAIGNS (derived from CTI reports)
-- ─────────────────────────────────────────
CREATE TABLE public.threat_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,
  attack_classification TEXT NOT NULL,
  region_code TEXT NOT NULL,
  report_count INTEGER DEFAULT 1,
  severity TEXT CHECK (severity IN ('LOW','MEDIUM','HIGH','CRITICAL')),
  user_facing_message TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(cluster_id, region_code, date_trunc('day', started_at))
);

-- All authenticated users can read active campaigns for their region
ALTER TABLE public.threat_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "campaigns_read_authenticated" ON public.threat_campaigns
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = TRUE);

-- ─────────────────────────────────────────
-- PHONE NUMBER REPUTATION
-- ─────────────────────────────────────────
CREATE TABLE public.number_reputation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number_hash TEXT NOT NULL UNIQUE,   -- SHA256(normalized_number + global_salt)
  report_count INTEGER DEFAULT 1,
  last_reported_at TIMESTAMPTZ DEFAULT NOW(),
  risk_score NUMERIC(4,3) DEFAULT 0.5 CHECK (risk_score BETWEEN 0 AND 1),
  attack_types TEXT[],
  region_codes TEXT[],
  is_confirmed_scam BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.number_reputation ENABLE ROW LEVEL SECURITY;
CREATE POLICY "number_rep_read" ON public.number_reputation
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "number_rep_insert_edge" ON public.number_reputation
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- ─────────────────────────────────────────
-- FAMILY RELATIONSHIPS
-- ─────────────────────────────────────────
CREATE TABLE public.family_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  protected_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  relationship_label TEXT DEFAULT 'Family Member',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','active','revoked')),
  protected_user_consent BOOLEAN DEFAULT FALSE,
  share_session_summaries BOOLEAN DEFAULT FALSE,
  share_risk_level_only BOOLEAN DEFAULT TRUE,
  notify_on_risk_level TEXT DEFAULT 'HIGH_RISK' CHECK (notify_on_risk_level IN ('SUSPICIOUS','HIGH_RISK','DANGEROUS')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guardian_id, protected_user_id)
);

ALTER TABLE public.family_relationships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "family_own_access" ON public.family_relationships
  USING (guardian_id = auth.uid() OR protected_user_id = auth.uid());
CREATE POLICY "family_guardian_write" ON public.family_relationships
  FOR INSERT WITH CHECK (guardian_id = auth.uid());
CREATE POLICY "family_protected_consent" ON public.family_relationships
  FOR UPDATE USING (protected_user_id = auth.uid());

-- ─────────────────────────────────────────
-- THREAT EMBEDDINGS (for CTI pgvector search)
-- ─────────────────────────────────────────
CREATE TABLE public.threat_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id TEXT NOT NULL,
  attack_type TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  embedding vector(384),              -- MiniLM-L6-v2 dimensions
  exemplar_text_hash TEXT,            -- Hash of original text (for dedup, not for retrieval)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON public.threat_embeddings
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Service role only (populated by admin pipeline)
ALTER TABLE public.threat_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "embeddings_service_only" ON public.threat_embeddings
  USING (auth.role() = 'service_role');

-- ─────────────────────────────────────────
-- MODEL VERSIONS
-- ─────────────────────────────────────────
CREATE TABLE public.model_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_type TEXT NOT NULL CHECK (model_type IN ('l1_dictionary','l2_embedding_index','whisper_model')),
  version TEXT NOT NULL,
  storage_path TEXT NOT NULL,         -- Supabase Storage path
  checksum TEXT NOT NULL,             -- SHA256 of file
  size_bytes BIGINT,
  min_app_version TEXT,               -- Minimum app version required
  is_active BOOLEAN DEFAULT TRUE,
  release_notes TEXT,
  released_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.model_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "model_versions_read_all" ON public.model_versions
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = TRUE);

-- ─────────────────────────────────────────
-- LIBRARY CONTENT
-- ─────────────────────────────────────────
CREATE TABLE public.library_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attack_type TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  how_it_works JSONB NOT NULL,        -- { steps: string[], diagram_url: string }
  red_flags JSONB NOT NULL,           -- string[]
  what_to_do JSONB NOT NULL,          -- string[]
  real_examples JSONB,               -- { title, summary }[]
  quiz_questions JSONB,              -- { question, options, correct, explanation }[]
  supported_languages TEXT[] DEFAULT '{en}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.library_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "library_read_all" ON public.library_content
  FOR SELECT USING (TRUE);            -- Public content, no auth needed

-- ─────────────────────────────────────────
-- USER LIBRARY PROGRESS
-- ─────────────────────────────────────────
CREATE TABLE public.user_library_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attack_type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  quiz_completed BOOLEAN DEFAULT FALSE,
  quiz_score INTEGER,
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, attack_type)
);

ALTER TABLE public.user_library_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "library_progress_own" ON public.user_library_progress
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────
-- BUSINESS TEAMS
-- ─────────────────────────────────────────
CREATE TABLE public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES public.profiles(id),
  plan_tier TEXT DEFAULT 'business',
  member_limit INTEGER DEFAULT 20,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner','admin','member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "teams_member_access" ON public.teams
  USING (
    id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "team_members_access" ON public.team_members
  USING (
    team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
  );

-- ─────────────────────────────────────────
-- AUDIT LOG
-- ─────────────────────────────────────────
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,               -- e.g. "CTI_REPORT_SUBMITTED", "SESSION_ENDED"
  metadata JSONB DEFAULT '{}',
  ip_hash TEXT,                       -- SHA256(IP) for abuse prevention
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Write-only for authenticated users (via Edge Function), not directly queryable
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_service_only" ON public.audit_log
  USING (auth.role() = 'service_role');
```

### 8.3 Edge Functions (Complete Spec)

#### EF-01: `cti-aggregate`

**Trigger:** POST to `/functions/v1/cti-aggregate` (authenticated)

**Purpose:** Receive anonymised CTI report, deduplicate, aggregate, detect active campaigns.

```typescript
// supabase/functions/cti-aggregate/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { clusterId, camPatternHash, regionCode, callDurationBucket, language } = await req.json();
  
  // Get authenticated user
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) return new Response('Unauthorized', { status: 401 });
  
  // Create anonymised user hash (daily salt)
  const salt = Deno.env.get('DAILY_SALT')!;
  const userIdHash = await sha256(`${user.id}${salt}`);
  
  // Insert report (constraint prevents duplicate reports per user per hour per pattern)
  await supabase.from('cti_reports').insert({
    cluster_id: clusterId,
    cam_pattern_hash: camPatternHash,
    region_code: regionCode,
    call_duration_bucket: callDurationBucket,
    language,
    user_id_hash: userIdHash,
  });

  // Aggregate: count reports in last 60 minutes for this cluster + region
  const { data: recentReports } = await supabase
    .from('cti_reports')
    .select('count(*)', { count: 'exact' })
    .eq('cluster_id', clusterId)
    .eq('region_code', regionCode)
    .gte('reported_at', new Date(Date.now() - 60 * 60 * 1000).toISOString());

  const count = recentReports?.[0]?.count ?? 0;

  // Trigger active campaign if threshold crossed
  if (count >= 50) {
    await supabase.from('threat_campaigns').upsert({
      cluster_id: clusterId,
      attack_classification: getAttackType(clusterId),
      region_code: regionCode,
      report_count: count,
      severity: count >= 200 ? 'CRITICAL' : count >= 100 ? 'HIGH' : 'MEDIUM',
      user_facing_message: buildCampaignMessage(clusterId, regionCode),
      is_active: true,
    }, { onConflict: 'cluster_id,region_code,date_trunc_day_started_at' });

    // Broadcast via Supabase Realtime
    await supabase.channel('threat-campaigns').send({
      type: 'broadcast',
      event: 'ACTIVE_CAMPAIGN',
      payload: { clusterId, regionCode, severity: 'HIGH', count },
    });
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
```

#### EF-02: `family-notify`

**Trigger:** Database webhook on `sessions.final_risk_level` update to `HIGH_RISK` or `DANGEROUS`

**Purpose:** Notify guardians when a protected user reaches high risk.

```typescript
// supabase/functions/family-notify/index.ts
serve(async (req) => {
  const { record } = await req.json(); // sessions row
  if (!['HIGH_RISK', 'DANGEROUS'].includes(record.final_risk_level)) return ok();

  const { data: relationships } = await adminSupabase
    .from('family_relationships')
    .select('guardian_id, notify_on_risk_level, protected_user_consent')
    .eq('protected_user_id', record.user_id)
    .eq('status', 'active')
    .eq('protected_user_consent', true);

  for (const rel of relationships ?? []) {
    if (!shouldNotify(record.final_risk_level, rel.notify_on_risk_level)) continue;

    // Get guardian's push token
    const { data: profile } = await adminSupabase
      .from('push_tokens')
      .select('token, platform')
      .eq('user_id', rel.guardian_id)
      .single();

    if (!profile?.token) continue;

    await sendPushNotification({
      token: profile.token,
      title: `⚠️ Possible scam call detected`,
      body: `A ${record.final_risk_level.replace('_', ' ').toLowerCase()} risk call was detected. Tap to check in.`,
      data: { type: 'FAMILY_RISK_ALERT', riskLevel: record.final_risk_level, attackType: record.attack_classification },
    });
  }

  return ok();
});
```

#### EF-03: `model-updates`

**Trigger:** GET `/functions/v1/model-updates?appVersion=1.2.0`

**Purpose:** Return latest model versions and signed download URLs.

```typescript
serve(async (req) => {
  const url = new URL(req.url);
  const appVersion = url.searchParams.get('appVersion');

  const { data: models } = await supabase
    .from('model_versions')
    .select('*')
    .eq('is_active', true)
    .lte('min_app_version', appVersion);

  const signedModels = await Promise.all(models.map(async (model) => {
    const { data } = await supabase.storage
      .from('ml-models')
      .createSignedUrl(model.storage_path, 3600); // 1-hour signed URL
    return { ...model, downloadUrl: data?.signedUrl };
  }));

  return Response.json({ models: signedModels });
});
```

#### EF-04: `number-reputation`

**Trigger:** POST with `{ numberHash: string }` (authenticated)

**Purpose:** Look up phone number reputation without exposing raw numbers.

#### EF-05: `cti-threat-feed`

**Trigger:** GET `/functions/v1/cti-threat-feed?regionCode=MH-MUM` (authenticated)

**Purpose:** Return active threat campaigns for user's region, hydrated with user-facing content.

### 8.4 Supabase Realtime — CTI Feed

```typescript
// Client-side: listening to active threat campaigns
const channel = supabase.channel('threat-campaigns');

channel
  .on('broadcast', { event: 'ACTIVE_CAMPAIGN' }, (payload) => {
    const { clusterId, regionCode, severity, count } = payload.payload;
    
    // Update local store
    useThreatStore.getState().addActiveCampaign({ clusterId, regionCode, severity, count });
    
    // Trigger push notification if app is backgrounded
    if (AppState.currentState === 'background') {
      scheduleLocalNotification({
        title: '⚠️ Active scam campaign detected',
        body: `Vishing attacks reported near you. Tap for details.`,
      });
    }
  })
  .subscribe();
```

### 8.5 Supabase Storage Bucket Structure

```
threat-dictionaries/          (Public, CDN-cached, 1-hour cache)
├── l1-dictionary-v2.3.0.json
├── l1-dictionary-en-v2.3.0.json
├── l1-dictionary-hi-v1.8.0.json
└── changelog.json

ml-models/                    (Private, signed URLs, 1h TTL)
├── minilm-l6-v2-int8.tflite
├── minilm-l6-v2-int8.onnx
└── whisper-tiny-int8.bin

library-content/              (Public, CDN-cached)
├── en/
│   ├── banking-kyc-fraud.json
│   ├── law-enforcement-impersonation.json
│   └── ...
└── hi/
    └── ...

session-reports/              (Private, user-scoped, encrypted)
└── {user_id}/
    └── {session_id}.encrypted.json   (local-only reference, metadata only)
```

---

## 9. API Design

### 9.1 Client-Supabase Interaction Pattern

VishDefender uses Supabase's auto-generated APIs for all CRUD operations, with Edge Functions for complex server-side logic. This eliminates the need for a custom REST API server.

```typescript
// services/supabase/client.ts
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../types/supabase.types';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: mmkvStorage,           // Persist session in MMKV
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,      // Mobile app — no URL-based OAuth
    },
    realtime: {
      params: { eventsPerSecond: 10 },
    },
  }
);
```

### 9.2 Auth Flows

```typescript
// Magic link (email)
await supabase.auth.signInWithOtp({ email: 'user@example.com' });

// SMS OTP (phone)
await supabase.auth.signInWithOtp({ phone: '+919876543210' });

// Verify OTP
await supabase.auth.verifyOtp({ phone: '+919876543210', token: '123456', type: 'sms' });

// Social (Google)
await supabase.auth.signInWithOAuth({ provider: 'google' });

// Sign out
await supabase.auth.signOut();

// Get current user
const { data: { user } } = await supabase.auth.getUser();
```

### 9.3 Session Service

```typescript
// services/supabase/sessions.service.ts
export const sessionsService = {
  
  async createSession(data: Partial): Promise {
    const { data: session, error } = await supabase
      .from('sessions')
      .insert({ user_id: (await supabase.auth.getUser()).data.user!.id, ...data })
      .select()
      .single();
    if (error) throw error;
    return session;
  },

  async updateSession(id: string, updates: Partial): Promise {
    const { error } = await supabase.from('sessions').update(updates).eq('id', id);
    if (error) throw error;
  },

  async endSession(id: string, finalData: SessionEndData): Promise {
    await this.updateSession(id, {
      ended_at: new Date().toISOString(),
      duration_seconds: finalData.durationSeconds,
      peak_risk_score: finalData.peakRiskScore,
      final_risk_level: finalData.finalRiskLevel,
      attack_classification: finalData.attackClassification,
      cam_states_visited: finalData.camStatesVisited,
      categories_detected: finalData.categoriesDetected,
      intervention_triggered: finalData.interventionTriggered,
      user_action: finalData.userAction,
    });
  },

  async getSessionHistory(limit = 20): Promise {
    const { data, error } = await supabase
      .from('sessions')
      .select('*, threat_signals(*)')
      .order('started_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },

  async getSessionById(id: string): Promise {
    const { data, error } = await supabase
      .from('sessions')
      .select('*, threat_signals(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },
};
```

### 9.4 CTI Service

```typescript
// services/supabase/cti.service.ts
export const ctiService = {

  async submitReport(report: CTIReportPayload): Promise {
    const { error } = await supabase.functions.invoke('cti-aggregate', {
      body: report,
    });
    if (error) throw error;
  },

  async getActiveCampaigns(regionCode: string): Promise {
    const { data, error } = await supabase
      .from('threat_campaigns')
      .select('*')
      .eq('region_code', regionCode)
      .eq('is_active', true)
      .order('report_count', { ascending: false });
    if (error) throw error;
    return data;
  },

  subscribeToRegionThreats(regionCode: string, onCampaign: (campaign: ThreatCampaign) => void) {
    return supabase
      .channel(`threats:${regionCode}`)
      .on('broadcast', { event: 'ACTIVE_CAMPAIGN' }, ({ payload }) => {
        if (payload.regionCode === regionCode) onCampaign(payload);
      })
      .subscribe();
  },

  async queryNumberReputation(phoneNumber: string): Promise {
    const hash = await sha256(normalizePhone(phoneNumber) + GLOBAL_SALT);
    const { data } = await supabase.functions.invoke('number-reputation', {
      body: { numberHash: hash },
    });
    return data;
  },
};
```

---

## 10. Data Models & Schema

### 10.1 TypeScript Types

```typescript
// types/engine.types.ts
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
  mode: 'simulation' | 'real_call';
  peakRiskScore: number;
  currentRiskScore: CompositeRiskScore;
  detectedSignals: DetectedSignal[];
  camStatesVisited: CAMState[];
  transcript: TranscriptSegment[];
  interventionTriggered: boolean;
  languageDetected: string;
}

export interface TranscriptSegment {
  id: string;
  text: string;
  timestamp: number;
  speaker: 'caller' | 'user' | 'unknown';
  detectedSignals: DetectedSignal[];
  confidence: number;          // ASR confidence score
}
```

### 10.2 Zustand Stores

```typescript
// stores/risk.store.ts
interface RiskStore {
  currentScore: CompositeRiskScore | null;
  scoreHistory: { value: number; timestamp: number }[];  // last 60 seconds
  isMonitoring: boolean;
  
  updateScore: (score: CompositeRiskScore) => void;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  reset: () => void;
}

export const useRiskStore = create((set) => ({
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
```

---

## 11. Security & Privacy Architecture

### 11.1 Threat Model

| Threat Actor | Attack Vector | VishDefender Mitigation |
|-------------|--------------|------------------------|
| Network eavesdropper | Intercept API calls | TLS 1.3 on all Supabase connections; certificate pinning in V2 |
| Malicious backend access | Supabase RLS bypass | RLS on every table; service role key never in client bundle |
| API key extraction | Reverse engineer APK | Anon key only exposes public APIs + user-scoped data (RLS enforced) |
| CTI data poisoning | Submit fake reports | Rate limiting per user hash; anomaly detection on report patterns; daily salt rotation |
| Privacy violation via CTI | Re-identify users from reports | No PII in reports; daily rotating salt; district-level region only |
| Session transcript leak | Cloud storage breach | Transcripts never stored in Supabase; encrypted at rest in device local storage only |
| Audio exfiltration | Network traffic analysis | Network audit in CI pipeline; no audio bytes transmitted (verified) |

### 11.2 Data Classification

| Data Type | Classification | Storage | Transmitted? | Retention |
|-----------|---------------|---------|-------------|-----------|
| Raw audio | Most Sensitive | Memory only | Never | Zero (buffer cleared after processing) |
| Call transcript | Sensitive | Device-local encrypted | Never | 30 days (user-configurable) |
| Risk scores (session) | Internal | Device + Supabase (metadata) | Metadata only | 90 days Supabase |
| Threat signals | Internal | Device + Supabase (no phrase) | Category + weight only | 90 days |
| CTI fingerprints | Internal | Supabase (anonymised) | Yes (anonymised) | 365 days |
| User profile | Sensitive | Supabase (encrypted column) | Yes (authenticated) | Until deletion |
| Phone numbers | Sensitive | Device-local (raw), Supabase (hashed) | Hash only | Until deletion |

### 11.3 Encryption Specification

- **At rest (device):** AES-256-GCM, key derived from device keystore (Keychain on iOS, Android Keystore on Android)
- **In transit:** TLS 1.3 (minimum), enforced via Supabase's infrastructure
- **Phone number hashing:** `SHA-256(E164_normalised_number + PBKDF2_derived_user_salt)`
- **CTI user hash:** `SHA-256(user_id + DAILY_ROTATING_SALT)` — cannot be reversed or linked across days
- **Session encryption (local):** `AES-256-GCM` with key stored in expo-secure-store

### 11.4 Regulatory Compliance

| Regulation | Applicability | Compliance Measures |
|-----------|--------------|---------------------|
| **DPDP Act 2023 (India)** | Primary market | Explicit consent UI; purpose limitation; data minimisation; right to erasure implemented; Data Protection Officer (DPO) designation; localisation via Mumbai Supabase region |
| **IT Act 2000 Section 43A (India)** | Sensitive personal data | No sensitive data on server; encryption spec meets SPDI Rules 2011 |
| **GDPR (EU)** | EU expansion V3 | Lawful basis: contract performance (Art 6(1)(b)); DPA registration; Data Processing Agreement with Supabase; 72-hour breach notification |
| **CCPA (California, US)** | US expansion V2 | No personal information sold; opt-out mechanism; disclosures in privacy policy |
| **RBI Circular on Cyber Fraud (2024)** | Bank white-label | Audit trail; incident reporting; customer consent; cooling-off periods |

### 11.5 Security Development Practices

- Dependency vulnerability scanning: `npm audit` + Snyk in CI pipeline
- OWASP Mobile Top 10 checklist review before each release
- Annual third-party penetration test
- Supabase service role key stored in CI secrets only — never in codebase or client
- API rate limiting on all Edge Functions (50 req/min per authenticated user)
- Network traffic inspection in test suite: assert zero audio bytes transmitted

---

## 12. Performance Requirements & SLAs

### 12.1 Latency SLAs

| Operation | P50 Target | P99 Target | Notes |
|-----------|-----------|-----------|-------|
| Audio capture to buffer | < 50ms | < 150ms | PCM buffer assembly |
| ASR (MVP - Google) | < 2,500ms | < 4,000ms | Network-dependent |
| ASR (V2 - Whisper on-device) | < 1,000ms | < 2,000ms | Whisper Tiny, 5s segment |
| L1 Lexical detection | < 30ms | < 80ms | In-memory dictionary |
| L2 Semantic embedding | < 200ms | < 400ms | TFLite INT8 inference |
| L3 CAM state update | < 50ms | < 150ms | State machine transition |
| L4 Prosody analysis | < 100ms | < 250ms | Audio feature extraction |
| Risk score aggregation | < 10ms | < 30ms | Pure computation |
| UI update (score gauge) | < 16ms | < 33ms | 60fps Reanimated frame |
| Intervention overlay display | < 500ms | < 1,000ms | Full-screen transition |
| Supabase session create | < 300ms | < 800ms | Database insert |
| CTI report submission | < 500ms | < 1,500ms | Edge Function invocation |
| Active campaign fetch | < 200ms | < 600ms | Supabase query + CDN |
| Model update check | < 300ms | < 1,000ms | Version query |

### 12.2 Resource Usage Targets

| Resource | Target | Measurement Baseline |
|---------|--------|---------------------|
| Battery drain (monitoring active) | < 4% / hour | Redmi Note 11, Android 12 |
| RAM (all modules loaded) | < 180MB | Profiled on 3GB RAM device |
| CPU (continuous monitoring) | < 12% average | Measured over 10-minute session |
| Storage (app + models) | < 80MB | Including Whisper Tiny + MiniLM |
| Network (per session, metadata only) | < 5KB | CTI report + session sync |
| App cold start (interactive) | < 2,000ms | Redmi Note 11 baseline |
| App warm start | < 500ms | From background |

### 12.3 Detection Accuracy Requirements

| Metric | MVP Target | V2 Target | V3 Target |
|--------|-----------|----------|----------|
| True Positive Rate (Sensitivity) | > 82% | > 91% | > 95% |
| True Negative Rate (Specificity) | > 78% | > 88% | > 93% |
| False Positive Rate | < 12% | < 7% | < 4% |
| False Negative Rate | < 18% | < 9% | < 5% |
| CAM Arc Accuracy | N/A (no CAM in MVP) | > 89% | > 94% |
| Attack Classification Accuracy | N/A | > 85% | > 92% |

**Validation Dataset:**
- 500 confirmed vishing call transcripts (sourced from RBI complaint archives, public awareness case studies, and internal simulation)
- 500 legitimate call transcripts (bank customer service, friend/family conversations, business calls)
- Quarterly refresh with new real-world samples

---

## 13. Testing Strategy

### 13.1 Test Architecture

```
Unit Tests (Jest)
├── engine/lexical.engine.test.ts       — 200+ test cases, full dictionary coverage
├── engine/semantic.engine.test.ts      — 50 embedding similarity tests
├── engine/cam.engine.test.ts           — 100 state transition scenarios
├── engine/prosody.engine.test.ts       — 30 audio feature extraction tests
├── engine/scorer.test.ts               — 80 composite scoring tests
├── services/cti.service.test.ts        — 30 mock Supabase tests
└── utils/crypto.test.ts                — 20 hashing/encryption tests

Integration Tests (Jest + Supabase CLI)
├── supabase/rls.test.ts                — All RLS policy verification
├── supabase/edge-functions.test.ts     — Edge Function integration tests
└── engine/pipeline.integration.test.ts — Full pipeline (audio → score)

Component Tests (React Native Testing Library)
├── components/risk/RiskGauge.test.tsx
├── components/transcript/TranscriptView.test.tsx
├── components/intervention/InterventionOverlay.test.tsx
└── screens/*.test.tsx

E2E Tests (Detox)
├── onboarding.e2e.ts                   — Full onboarding flow
├── monitoring.e2e.ts                   — Start session, receive alert
├── intervention.e2e.ts                 — HIGH_RISK → intervention → action
├── family.e2e.ts                       — Guardian setup + notification
└── auth.e2e.ts                         — OTP auth flow

Detection Accuracy Tests (custom harness)
├── validation/
│   ├── positive_samples/               — 500 vishing transcripts
│   ├── negative_samples/               — 500 legitimate transcripts
│   └── accuracy.benchmark.ts           — Monthly CI run
```

### 13.2 Supabase Testing Setup

```typescript
// supabase/tests/rls.test.ts
import { createClient } from '@supabase/supabase-js';

const anonClient = createClient(SUPABASE_URL, ANON_KEY);
const user1Client = createClient(SUPABASE_URL, ANON_KEY);
const user2Client = createClient(SUPABASE_URL, ANON_KEY);

beforeEach(async () => {
  await signInAs(user1Client, 'user1@test.com');
  await signInAs(user2Client, 'user2@test.com');
});

test('User cannot read another user sessions', async () => {
  const { data: user1Sessions } = await user1Client.from('sessions').select('*').eq('user_id', USER2_ID);
  expect(user1Sessions).toHaveLength(0); // RLS enforced
});

test('Guardian can read protected user summary with consent', async () => {
  // Setup family relationship with consent
  await setupFamilyRelationship(user1Client, user2Client, { shareSessionSummaries: true });
  
  const { data } = await user1Client.from('sessions')
    .select('id, final_risk_level, attack_classification')
    .eq('user_id', USER2_ID);
  
  expect(data).not.toBeNull();
  expect(data![0]).not.toHaveProperty('threat_signals'); // Only summary
});

test('CTI reports cannot be read by any user', async () => {
  const { data, error } = await user1Client.from('cti_reports').select('*');
  expect(data).toHaveLength(0); // RLS blocks all selects
});
```

### 13.3 Continuous Integration Pipeline

```yaml
# .github/workflows/ci.yml
name: VishDefender CI

on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run test:unit -- --coverage
      - run: npm run test:detection-accuracy  # Fails if accuracy < target

  supabase-tests:
    runs-on: ubuntu-latest
    services:
      supabase:
        image: supabase/supabase-local:latest
    steps:
      - run: npx supabase start
      - run: npm run test:rls
      - run: npm run test:edge-functions

  security-scan:
    runs-on: ubuntu-latest
    steps:
      - run: npm audit --audit-level=moderate
      - run: npx snyk test
      - run: npm run test:network-privacy  # Assert zero audio bytes in requests

  type-check:
    runs-on: ubuntu-latest
    steps:
      - run: npm run generate-types  # Regenerate Supabase types
      - run: npx tsc --noEmit
```

---

## 14. Release Roadmap & Milestones

### 14.1 Milestone Timeline

| Milestone | Month | Deliverable | Go/No-Go Criteria |
|-----------|-------|-------------|-------------------|
| **M0 — Setup** | 0–1 | Supabase project + schema + auth. Expo project bootstrapped. CI pipeline. | Schema reviewed. Auth working. Types generated. |
| **M1 — Engine Alpha** | 1–2 | L1 lexical engine. Mock ASR with test transcripts. Risk gauge UI. Basic app shell. | L1 TPR > 75% on test set. Gauge renders at 60fps. |
| **M2 — MVP Internal** | 2–3 | Full MVP (F-01 to F-08). Supabase session sync. Intervention screen. Threat Library skeleton. | TPR > 82%. Session creates successfully. Intervention triggers correctly. Crash-free rate > 99%. |
| **M3 — Closed Beta** | 3–4 | App Store + Play Store submission. 200 beta users. Family Guardian Alpha. Hindi language (basic). | App Store approval. Beta NPS > 40. No critical privacy issues. |
| **M4 — MVP Public** | 5–6 | Public launch. Press. L2 semantic engine. Hindi complete. CTI backend live. | 1,000 DAU. False positive rate < 10%. |
| **M5 — V2 Alpha** | 7–9 | L3 CAM engine. L4 prosody. Android CallScreeningService. CTI Realtime. Family Guardian full. | CAM accuracy > 87%. Call integration working on 95% of Android devices (tested on top-10 OEMs). |
| **M6 — V2 Public** | 10–14 | iOS CallKit. Tamil + Telugu ASR. Paid plans. Active campaign alerts. SME team plan. | 10,000 MAU. MRR > ₹10L. Bank pilot LOI signed. |
| **M7 — V3 Beta** | 18–24 | Bank white-label SDK. Deepfake detection (prototype). AI Gatekeeper (prototype). 2 more languages. | Bank partner signed. SDK deployed in bank staging. Deepfake TPR > 70% on test set. |
| **M8 — V3 Public** | 24–30 | V3 full public. Series A ready. Telco API in negotiation. 6 languages. | 100,000 MAU. 3 bank partners. ₹1Cr+ MRR. |

### 14.2 Sprint Structure (2-week sprints)

**MVP Sprints (12 sprints, 24 weeks):**
- S01: Project setup, Supabase schema, auth flows, types
- S02: Audio capture service, silence gate, buffer management
- S03: Google ASR integration, transcript display
- S04: L1 lexical engine (dictionary + patterns + fuzzy matching)
- S05: Risk scorer, dispatcher, Zustand stores
- S06: Risk Gauge UI (Reanimated + Skia), Signal Chips, Sparkline
- S07: Intervention screen, content templates
- S08: Session Summary screen, session service (Supabase)
- S09: Threat Library UI + content system (Supabase Storage)
- S10: Onboarding, permissions flow, Hindi i18n
- S11: Beta testing, bug bash, performance optimisation
- S12: App Store submission, press prep, public launch

---

## 15. Success Metrics & KPIs

### 15.1 North Star Metric

> **Attacks Prevented** — the number of HIGH_RISK or DANGEROUS sessions where the user took a protective action (hung up, called bank, did not share OTP) within 60 seconds of VishDefender intervention.

### 15.2 Product Health Dashboard

| Metric | M3 (Beta) | M6 (MVP Public) | M12 (V2) | M24 (V3) |
|--------|----------|----------------|---------|---------|
| DAU | 200 | 1,000 | 15,000 | 80,000 |
| MAU | 500 | 5,000 | 60,000 | 250,000 |
| Attacks Prevented (monthly) | 50 | 500 | 8,000 | 40,000 |
| Sessions / user / month | 8 | 12 | 15 | 18 |
| Detection TPR | 82% | 85% | 91% | 95% |
| False Positive Rate | 12% | 9% | 6% | 3% |
| D7 Retention | 35% | 42% | 52% | 62% |
| D30 Retention | 15% | 22% | 35% | 48% |
| NPS | 40 | 52 | 62 | 70+ |
| CTI Contribution Rate | 20% | 35% | 55% | 70% |
| Family Plan Adoption | 5% | 12% | 25% | 35% |
| MRR | — | ₹2L | ₹15L | ₹80L |
| Bank Partners | — | — | 1 (pilot) | 3 |

### 15.3 Instrumented Events (PostHog)

```typescript
// All events are anonymised — no PII, no audio, no transcript
analytics.capture('session_started', { mode: 'simulation', language: 'en' });
analytics.capture('risk_level_changed', { from: 'CAUTION', to: 'HIGH_RISK', sessionDurationSeconds: 127 });
analytics.capture('intervention_triggered', { attackType: 'BANKING_KYC', peakScore: 0.84 });
analytics.capture('user_action_taken', { action: 'HUNG_UP', timeToActionSeconds: 8 });
analytics.capture('cti_report_submitted', { clusterId: 'CLU_001', region: 'MH' });
analytics.capture('library_content_viewed', { attackType: 'LAW_ENFORCEMENT' });
analytics.capture('family_guardian_activated', {});
analytics.capture('false_positive_dismissed', { peakScore: 0.76 });
analytics.capture('session_ended', { finalRiskLevel: 'HIGH_RISK', durationSeconds: 284 });
```

---

## 16. Business Model & Go-to-Market

### 16.1 Revenue Architecture

#### Consumer Tiers

| Tier | Price | Limits | Key Features |
|------|-------|--------|-------------|
| **Free** | ₹0 | 10 sessions/month, English only | Core monitoring, L1 detection, Intervention, Library |
| **Personal** | ₹199/month | Unlimited sessions | + L2+L3+L4 engines, Hindi, session history, CTI access |
| **Family** | ₹399/month | 5 protected users | Personal + Family Guardian for up to 4 others |
| **Business** | ₹2,999/month | 20 users | Family features + team dashboard, manager alerts, training mode, CSV export |

#### B2B2C — Bank White-Label SDK
- **Licensing:** ₹20L–₹1Cr/year per bank
- **Features:** Custom branding, Supabase data isolated per bank, webhook to fraud team, RBI-compliant audit trail, SLA guarantee
- **Revenue model:** Annual contract + per-activation fee (₹10/user/year for bank's customer base deployment)

#### Telco API
- **Product:** VishDefender threat intelligence API — phone reputation + active campaign feed
- **Pricing:** ₹50L–₹5Cr/year per carrier (based on subscriber count)
- **Value:** Carrier-level spam + vishing signal for call screening

#### Cyber Insurance Integration
- **Partner:** Share anonymised risk profile (with consent) to cyber insurance platforms
- **Value to insurer:** Risk-scored policyholders; lower claims from protected users
- **Revenue share:** 15–25% of premium from referred policyholders

### 16.2 Go-to-Market Phases

#### Phase 1 — Community Seeding (Months 1–6)
- Product Hunt launch targeting security-conscious early adopters
- Content strategy: "The Psychology of Phone Scams" series on YouTube, Medium
- Reddit: r/IndiaInvestments, r/personalfinanceindia, r/cybersecurity
- WhatsApp group seeding via tech community connectors
- Press targeting: The Hindu, Mint, Economic Times, YourStory
- Metric: 500 beta users with NPS > 40

#### Phase 2 — Viral Loop Activation (Months 6–12)
- Family sharing is the primary viral loop: Rohan installs for himself → installs for Meena → Meena tells neighbour
- Referral programme: 3-month Personal free for each friend who activates Family Plan
- PR moment: "VishDefender prevented 10,000 scam attacks in Q1"
- Metric: K-factor > 1.2 (each user acquires > 1 new user)

#### Phase 3 — B2B2C Channel (Months 12–24)
- Target: 3 mid-size private banks (Kotak, Axis, Federal Bank) for co-marketing pilot
- Pitch: "Help us meet RBI circular obligations + give customers a tangible safety tool"
- Revenue: Bank recommends VishDefender in fraud-awareness SMS/email; bank pays per activated user
- Metric: LOI from 1 bank by Month 12; paid contract by Month 18

#### Phase 4 — Regulatory Tailwinds (Months 18+)
- Engage MeitY / CERT-In for potential national cybersecurity tool endorsement
- Apply for DPIIT recognition as a Cybersecurity Startup
- RBI Regulatory Sandbox application for bank integration features

---

## 17. Competitive Landscape

### 17.1 Competitive Matrix

| Dimension | VishDefender | Truecaller | Google Call Screen | Hiya | Bank Systems |
|-----------|-------------|-----------|------------------|------|-------------|
| Real-time conversation analysis | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| Mid-call intervention | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| On-device privacy | ✅ Yes (no audio to cloud) | ❌ Cloud processing | ❌ Cloud processing | ❌ Cloud | ✅ N/A |
| India-specific + Hinglish | ✅ Core focus | ✅ India-first | ⚠️ English bias | ❌ US-focus | ⚠️ Limited |
| Number reputation | ✅ V2 | ✅ Core feature | ⚠️ Google DB | ✅ Core | ❌ No |
| Community intelligence | ✅ CTI network | ✅ Crowdsourced | ❌ No | ✅ Hiya DB | ❌ No |
| Family protection | ✅ Guardian mode | ❌ No | ❌ No | ❌ No | ❌ No |
| Conversation arc model | ✅ CAM (unique) | ❌ No | ❌ No | ❌ No | ❌ No |
| Bank white-label | ✅ V3 SDK | ❌ No | ❌ No | ✅ Yes | ✅ Internal |
| Deepfake detection | ✅ V3 | ❌ No | ❌ No | ❌ No | ❌ No |

### 17.2 Defensible Moats (In Order of Strength)

1. **Conversation Arc Model (CAM):** Proprietary state machine architecture with validated attack lifecycle mapping. Patent-pending. Cannot be replicated without the underlying training methodology.

2. **Community Threat Intelligence Network:** Every user strengthens protection for all. Network effects compound exponentially. A competitor starting today would need years to match CTI coverage.

3. **Attack Playbook Library:** 2,400+ manually curated threat signals across 10 languages and 7 attack archetypes. Requires ongoing curation investment that competitors will underinvest in.

4. **Privacy-First Architecture:** Zero server-side audio processing. This is not just a feature — it is a trust foundation that cloud-based competitors cannot claim without rebuilding from scratch.

5. **Regulatory Relationships:** Early engagement with RBI, CERT-In, DoT. First-mover in a space that will likely face regulatory mandates within 3 years.

---

## 18. Risk Analysis & Mitigations

### 18.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-----------|--------|-----------|
| iOS microphone background restrictions block real-call monitoring | High | High | MVP uses simulation; V2 uses CallKit; Apply to Apple's anti-fraud developer programme |
| ASR accuracy insufficient for Hinglish / accented English | High | Medium | Fine-tune Whisper Tiny on Indian English corpus; build synthetic training data; regional language models |
| On-device ML too slow for real-time on low-end devices | Medium | High | Adaptive inference: use cloud ASR fallback on devices < 2GB RAM; TFLite optimisation |
| Supabase Realtime connection drops during active session | Medium | Low | Local fallback: CTI cache used when offline; reconnect with exponential backoff |
| L2 embedding model size (40MB) impacts download conversion | Medium | Medium | Delta model updates (only changed embeddings); optional download with core features still working without L2 |

### 18.2 Business Risks

| Risk | Probability | Impact | Mitigation |
|------|-----------|--------|-----------|
| Google/Apple add native vishing detection making VishDefender redundant | Medium | Very High | Move up-market to B2B SDK; geographic markets where Big Tech is absent; advanced features (CAM, deepfake) that platform-level detection won't implement |
| False positive fatigue causes early user churn | High | High | Invest heavily in CAM + L2 to reduce false positives; user feedback loop; "Was this a real threat?" one-tap response after every alert |
| Regulatory barrier: wiretapping or call monitoring law | Low-Medium | High | Legal review in each market before launch; user-controlled recording of own device microphone only; Indian law permits recording one's own calls |
| Scammers adapt scripts to avoid trigger phrases | High (long-term) | Medium | L2 semantic engine catches paraphrasing; CTI detects new patterns within hours; CAM is script-agnostic (models arc, not content) |
| Bank partnership sales cycle > 12 months | High | Medium | Parallel direct-to-consumer growth; target RBI co-marketing as faster path; pilot with InsurTech as faster B2B entry |

### 18.3 Privacy Risks

| Risk | Probability | Impact | Mitigation |
|------|-----------|--------|-----------|
| Network analysis reveals audio transmission | Very Low | Very High | Automated network audit in CI; Charles Proxy test in every release; zero audio bytes — verified |
| CTI salt exposure enables user correlation | Low | High | Daily salt rotation; salt stored in Edge Function environment only (never in client) |
| Supabase RLS misconfiguration exposes user data | Low | Very High | RLS test suite (all policies); row-level test for every table in CI; quarterly security review |

---

## 19. YC Pitch Narrative

### 19.1 One-Line Pitch

> **VishDefender is the real-time AI guardian that detects voice phishing attacks during live calls and intervenes before users hand over their savings — like Grammarly for phone fraud.**

### 19.2 The Problem (30 seconds)

₹1.6 lakh crore was lost to phone fraud in India alone last year. The victims aren't stupid — they're deceived by professionals using well-rehearsed psychological scripts. Every fraud call follows the same arc: build trust, claim authority, inject urgency, demand action. And no product today intercepts that arc in real time.

### 19.3 The Solution (30 seconds)

VishDefender runs silently on your phone, analysing every conversation in real time. When it detects the psychological pattern of a vishing attack — not just the words, but the arc — it intervenes before you share your OTP, before you make the transfer, before the damage is done.

### 19.4 Why Now

- On-device NLP models that run in < 200ms on a ₹8,000 smartphone didn't exist 3 years ago
- India's DPDP Act (2023) created workable privacy law for on-device audio processing
- RBI's 2024 fraud-awareness mandate means every bank now *needs* to give customers a tool
- Vishing losses crossed $1 trillion globally last year — the biggest fraud category with zero real-time product solution

### 19.5 Traction Points (for Seed Deck)

- Validated with 100 beta users in Bengaluru, Jaipur, Mumbai
- Detection accuracy: 87% true positive rate on 500-sample validation set
- 2 bank introductions in progress (Axis Bank digital security team, Federal Bank)
- Signed MOU with RBI Financial Literacy campaign for co-marketing content
- Waitlist: 2,400 signups from Product Hunt + LinkedIn

### 19.6 The Ask

| Item | Detail |
|------|--------|
| Round | Pre-seed ($500K) / Seed ($2M post-traction) |
| Use of funds | Engineering 60% · GTM + partnerships 25% · Legal/compliance 15% |
| 18-month targets | 10,000 MAU · 92% detection accuracy · 1 bank partner · Hindi + 2 regional languages · ₹10L MRR |
| Series A trigger | 100,000 MAU · 3 bank partners · ₹1Cr MRR · Deepfake detection live |

---

## 20. Appendix

### 20.1 Glossary

| Term | Definition |
|------|-----------|
| **Vishing** | Voice phishing: social engineering attack via phone call to extract sensitive information |
| **CAM** | Conversation Arc Model: VishDefender's proprietary attack lifecycle state machine |
| **CTI** | Community Threat Intelligence: crowdsourced, privacy-preserving threat feed |
| **L1–L5** | Detection layers: Lexical, Semantic, CAM, Prosody, CTI |
| **pgvector** | PostgreSQL extension for vector similarity search; used for L2 semantic embeddings in Supabase |
| **RLS** | Row Level Security: Supabase/PostgreSQL policy system ensuring users access only their data |
| **DPDP Act** | Digital Personal Data Protection Act 2023 (India) |
| **WER** | Word Error Rate: standard ASR accuracy metric (lower is better) |
| **TPR** | True Positive Rate: % of actual vishing calls correctly flagged |
| **FPR** | False Positive Rate: % of legitimate calls incorrectly flagged |
| **FAISS** | Facebook AI Similarity Search: library for fast vector nearest-neighbour search |
| **Hinglish** | Hindi-English code-mixed language spoken by >200M Indians |

### 20.2 Threat Dictionary Coverage Target

| Language | Current Entries | V2 Target | Attack Types |
|---------|----------------|----------|-------------|
| English | 1,200 | 2,000 | All 7 |
| Hindi | 600 | 1,200 | All 7 |
| Tamil | 200 | 600 | Banking KYC, Law Enforcement, Insurance |
| Telugu | 150 | 500 | Banking KYC, Law Enforcement, Insurance |
| Bengali | 180 | 500 | Banking KYC, Lottery, Family Emergency |
| Marathi | 120 | 400 | Banking KYC, Law Enforcement |

### 20.3 Bank Official Number Directory

VishDefender maintains a secure, app-bundled directory of official bank helpline numbers across India. Updated with each app release + daily delta from Supabase Storage.

```typescript
// Shown on Intervention screen: "Call Your Real Bank"
const BANK_OFFICIAL_NUMBERS = {
  'HDFC Bank': { toll_free: '1800-202-6161', helpline: '022-49021234' },
  'ICICI Bank': { toll_free: '1800-1080', helpline: '022-33667777' },
  'State Bank of India': { toll_free: '1800-425-3800', helpline: '1800-11-2211' },
  'Axis Bank': { toll_free: '1800-419-5959', helpline: '1800-209-5577' },
  'Kotak Mahindra Bank': { toll_free: '1860-266-2666', helpline: '022-61660811' },
  'Bank of Baroda': { toll_free: '1800-5700', helpline: '07927961400' },
  // ... 47 more banks
};
```

### 20.4 References

1. NCRB Annual Crime Report 2023 — India
2. Verizon Data Breach Investigations Report 2024
3. FTC Consumer Sentinel Network Data Book 2024
4. RBI Annual Report on Payment Systems 2023-24
5. NPCI Annual Report FY2024
6. Cybersecurity Ventures Global Cybercrime Report 2024
7. First Orion Scam Call Trends Report 2024
8. India DPDP Act 2023 — Ministry of Electronics and IT
9. RBI Circular on Cyber Fraud Awareness (December 2024)
10. MiniLM: A Small but Mighty Language Model — Wang et al., 2020
11. Whisper: Robust Speech Recognition via Large-Scale Weak Supervision — Radford et al., 2022

---

*VishDefender PRD v2.0 — April 2026 — Confidential*  
*"The last line of defence between a scammer and your bank account."*