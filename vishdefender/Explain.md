# VishDefender: Deep Technical Codebase & Algorithm Guide

This document provides a highly detailed, code-level explanation of the algorithms, data structures, psychology modeling, and architecture of the VishDefender codebase. It is designed to explain the exact mathematical and logical implementation of every core file, without leaving anything out.

---

## 1. Contextual Activity Matrix (CAM) & Psychology Modeling

Before diving into the algorithms, you must understand *why* VishDefender works. It models the actual psychological lifecycle of a voice phishing attack using what we call the **Contextual Activity Matrix (CAM)**. 

### `types/engine.types.ts`
The system tracks the attacker's position in the kill-chain using the `CAMState` union type:
1. **`IDLE`**: Baseline state.
2. **`CONTACT`**: Initial greeting.
3. **`RAPPORT`**: Building trust ("How are you doing today?").
4. **`AUTHORITY`**: Establishing dominance ("I am officer John from the IRS").
5. **`URGENCY`**: Creating panic ("Your account will be locked in 30 minutes").
6. **`REQUEST`**: Asking for data ("Verify your OTP").
7. **`EXECUTION`**: The scam succeeds.

Every time the AI detects a signal, it logs the `camStateAtDetection`. If an attacker skips RAPPORT and jumps straight to AUTHORITY + URGENCY, the Risk Scorer exponentially penalizes them because that is anomalous human behavior.

---

## 2. Native Audio & Telephony Interception (`/modules`)

Because React Native lacks low-level access to VoIP audio streams, we bypass the standard JS bridges and intercept audio directly at the Android OS layer using Kotlin.

### 2.1 Custom Audio Device (`VishAudioDevice.kt`)
Twilio WebRTC requires exclusive access to the device microphone. If we try to run a separate Speech-To-Text module simultaneously, Android will throw a `MicrophoneInUseException`.
- **Implementation Strategy:** We created a class that implements `twilio.voice.AudioDevice`. We tell Twilio to use *this* class instead of the hardware mic.
- **The Core Loop:** Inside the `AudioRecord` read loop, we capture 16kHz PCM audio bytes. 
- **The Split:** Instead of just returning these bytes to Twilio, we duplicate the buffer. One copy is returned to Twilio to transmit over the network to the caller. The second copy is pushed into a Thread-Safe Queue (`ConcurrentLinkedQueue`) that feeds our local AI engine.

### 2.2 On-Device STT Engine (`WhisperEngine.kt`)
The queue from `VishAudioDevice` is continuously consumed by a background coroutine in `WhisperEngine.kt`.
- **Chunking Algorithm:** Speech recognition models require significant blocks of audio (not just 20ms network packets). The engine accumulates the raw `ByteArray` chunks until it reaches `250ms` of audio. 
- **RMS Energy Calculation (Acoustic Stress):** Before pushing to the ASR model, we iterate through the PCM bytes, convert them to `Float32`, square them, sum them, and take the square root. This yields the **Root Mean Square (RMS) energy**. High RMS indicates yelling/stress.
- **Bridge Emission:** The engine emits two things over the `NativeEventEmitter` to React Native:
  1. The recognized text string (e.g., "give me your pin").
  2. A metadata string formatted as `[AUDIO_ACTIVE:REMOTE:energy=0.15]` containing the RMS value for the L4 acoustic engine.

---

## 3. The AI Detection Pipeline (`/engine`)

The `PipelineOrchestrator.ts` acts as the central nervous system. It maintains a **Rolling 120-Second Buffer** of `TranscriptChunk` objects. When a chunk arrives from the native layer, if the speaker is `REMOTE` (the scammer), the text is pushed sequentially through the L1 -> L2 -> L4 -> L5 layers.

### 3.1 Lexical Matching Engine (`lexical.engine.ts` & `fuzzy.ts`)
This engine uses two algorithms to detect threats instantly at O(n) or O(n*m) complexity.
- **Regex Patterns (`patterns.ts`):** Uses highly optimized regular expressions (`/\b(otp|pin|cvv)\b/i`) to instantly flag critical data requests.
- **Fuzzy Matching (`fuzzy.ts`):** Uses a **Dynamic Programming Levenshtein Distance matrix** to catch misspelled or poorly-transcribed words (e.g., "achount" instead of "account").
  ```typescript
  // Levenshtein Algorithm in fuzzy.ts
  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      matrix[i][j] = Math.min(
        matrix[i - 1][j - 1] + substitutionCost,
        Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
      );
    }
  }
  ```
- **Deduplication:** Sorts all triggered dictionary signals by weight descending and throws away duplicates from the same category to prevent score ballooning.

### 3.2 Semantic Engine (`semantic.engine.ts`)
This layer handles complex contextual intent.
- **TFLite Integration:** Uses `react-native-fast-tflite` to load a quantized MobileBERT `.tflite` model directly into device RAM.
- **Tensor Processing:** Converts the input string into a localized float array, passes it through the TFLite interpreter, and maps the output logits array back to specific `ThreatCategory` strings.
- **Resiliency:** Wrapped in a `try/catch`. If the model fails, it falls back to returning the `LexicalEngine` results, ensuring the app never hangs during a live call.

### 3.3 Acoustic Engine (`acoustic.engine.ts`)
- **Metadata Parsing:** The orchestrator intercepts the `[AUDIO_ACTIVE:REMOTE:energy=...]` string.
- **Heuristic Mapping:** Using a linear multiplier `rawStress = Math.min(1.0, energy * 4.0)`, it calculates voice stress. A normal speaking energy of `0.05` yields `0.20`. Shouting at `0.25` yields `1.0`.

### 3.4 Risk Scoring Algorithm (`scorer.ts`)
Fuses all outputs into a single `[0, 1]` risk float.

1. **Time Decay Formula:**
   Threats made 60 seconds ago matter less than threats made 2 seconds ago.
   ```typescript
   const decayFactor = Math.pow(0.5, ageMs / 60000); // Exponential half-life
   ```
2. **Weighted Summation:**
   `adjustedWeight = baseWeight * multiplier * decayFactor`
3. **Sigmoid Normalization:**
   Squashes the raw sum using a Sigmoid function to prevent it from exceeding 1.0:
   ```typescript
   const normalizedTextScore = 1 / (1 + Math.exp(-1.5 * (rawTextScore - 2.5)));
   ```
4. **Multi-Modal Fusion:**
   `finalScore = textScore * (1.0 + (stressScore * 0.5))`. If the text is suspicious AND the voice is highly stressed, the score amplifies.

---

## 4. Frontend & State Management (`/stores` & `/components`)

### 4.1 Global State (Zustand)
- **`session.store.ts`:** Manages the immutable state of the active call. 
- **`risk.store.ts`:** Holds a sliding window array (`scoreHistory`) of the last 60 seconds of `CompositeRiskScore` objects.

### 4.2 UI Rendering & Controls (`/components`)
- **`CallControls.tsx`:** Renders the Mute, Speaker, and End Call buttons. The buttons directly interface with `twilioService.mute()` and `twilioService.disconnectCall()`.
- **`RiskGauge.tsx` (Skia):** Uses `@shopify/react-native-skia` graphics to draw hardware-accelerated arcs. It uses Reanimated's `useSharedValue` and `withSpring` hooks to pulse the UI. When the score hits `0.85` (Dangerous), the radar physically scales up `1.05x` using spring physics.
- **`InterventionOverlay.tsx`:** Listens to `sessionStore.interventionTriggered`. When true, it renders a full-screen React Native `<Modal>`. The "HANG UP NOW" button executes a strict hardware teardown by calling `twilioService.disconnectCall()`.

---

## 5. Backend Edge Functions & Database (`/supabase`)

The backend ensures privacy via Row Level Security (RLS) and handles VoIP routing.

### 5.1 Database Schema & Row Level Security (RLS)
Located in `supabase/migrations/20240426000000_initial_schema.sql`.
- **`sessions` table:** Stores `duration_seconds`, `peak_risk_score`, and `cam_states_visited` arrays.
- **`threat_signals` table:** Maps Many-to-One to the session, storing the exact phrases and layers that triggered.
- **Privacy via RLS:** All tables have Row Level Security enabled. The `sessions_own_access` policy guarantees that `USING (auth.uid() = user_id)`. A user can *only* query or modify their own call sessions. No one else (not even the developer) can query the table via the client APIs to see other users' data.

### 5.2 Twilio Authorization (`twilio-auth/index.ts`)
Twilio SDKs cannot hardcode API keys securely. 
1. The app requests a token.
2. The Deno Edge Function reads secrets (`TWILIO_ACCOUNT_SID`, `TWILIO_API_KEY`) from the Supabase Vault.
3. It constructs a `twilio.jwt.AccessToken` with a `VoiceGrant` configured for our `TWILIO_TWIML_APP_SID`.
4. It signs the JWT and returns it to the client.

### 5.3 TwiML Routing (`twilio-voice/index.ts`)
1. Twilio hits this endpoint via HTTP POST when a call connects.
2. The Edge function generates an XML document (TwiML).
3. The XML explicitly declares `<Dial><Client>vishdefender_user</Client></Dial>`.
4. Twilio establishes the WebRTC peer-to-peer connection.

---

## 6. Core Technologies & NPM Dependencies

- **React Native (0.81.5) & Expo (54.0.0):** The core application framework.
- **TypeScript & Kotlin:** Used for type safety and OS-level telecom integrations.
- **`react-native-fast-tflite` (^3.0.1):** An ultra-fast, C++ JSI wrapper around TensorFlow Lite for running `MobileBERT` directly on the GPU/NPU.
- **`sherpa-onnx` (Native C++):** Embedded via Kotlin `WhisperEngine.kt` to run ASR offline.
- **`@twilio/voice-react-native-sdk` (^1.7.0):** Handles SIP signaling and RTP media transport.
- **`@shopify/react-native-skia` & `react-native-reanimated`:** Drives the 60fps Risk Gauge animations.
- **`zustand`:** Fast, bare-bones state management for the live React UI.
- **`@supabase/supabase-js` & `expo-secure-store`:** Handles backend sync and encrypts the JWTs in the hardware enclave.
