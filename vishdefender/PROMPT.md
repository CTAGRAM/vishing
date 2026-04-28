# VishDefender — Technical Architecture Consultation

## 1. What We Are Building

VishDefender is a mobile-first, AI-powered real-time scam call screener built with **Expo (React Native)**, **TypeScript**, and **Supabase**. The app's goal is to intercept an incoming phone call, silently analyze the conversation audio in real-time using a multi-layer on-device AI engine, and automatically intervene (hold the call, warn the user) if a vishing (voice phishing) threat is detected.

### The AI Detection Pipeline (Already Built & Working Locally)

We have a fully implemented 5-layer detection engine running locally in TypeScript:

1. **L1 — Lexical Engine** (`engine/lexical.engine.ts`): Regex + fuzzy matching against a dictionary of 100+ scam patterns across English, Hindi, and Marathi. Detects keywords like "OTP", "warrant", "arrest", "bank account number", urgency phrases, fear triggers.

2. **L2 — Semantic Engine** (`engine/semantic.engine.ts`): Designed to run a quantized MobileBERT/DistilBERT TFLite model on-device for intent classification (URGENCY, AUTHORITY, SENSITIVE_REQUEST, FEAR_TRIGGER). Currently falls back to L1 because the `.tflite` model asset isn't bundled yet, but the inference pipeline code is complete.

3. **L3 — CAM (Conversation Arc Modelling)**: Tracks the psychological progression of the call through states: `RAPPORT → AUTHORITY_CLAIM → URGENCY_INJECT → SENSITIVE_REQUEST → ISOLATION → FINAL_DEMAND`. This is novel IP — scam calls follow a predictable script, and CAM detects *where* in that arc the caller currently is.

4. **L4 — Acoustic/Prosody Engine** (`engine/acoustic.engine.ts`): Analyzes raw PCM audio buffers for voice stress indicators (pitch variance, micro-tremors, speaking rate) and deepfake liveness scoring. Currently stubbed — returns defaults because we can't get real audio (see Problem below).

5. **L5 — Risk Scorer** (`engine/scorer.ts`): Fuses all layers using sigmoid normalization, time-decay weighting, and category multipliers. Outputs a composite `[0, 1]` risk score mapped to levels: `SAFE | CAUTION | SUSPICIOUS | HIGH_RISK | DANGEROUS`. At `≥ 0.85`, the app automatically holds the call.

### ASR (Speech-to-Text)

We use `@react-native-voice/voice` (`services/asr/GoogleASR.ts`) which wraps Android's native `SpeechRecognizer` API. It streams transcribed text segments into the detection pipeline. Supports `en-IN`, `hi-IN`, `mr-IN` language codes.

### The React Native UI

- **Idle State**: Animated pulsing radar with shield icon. "VishDefender Active — Monitoring for incoming threats."
- **Active Call State**: Shows caller number, a real-time animated Risk Gauge (built with `@shopify/react-native-skia`), live transcript feed, and call control buttons (Answer, Hold, Disconnect).
- **Intervention Overlay**: Full-screen red warning that fires when the risk score crosses the DANGEROUS threshold.
- **Session Summary**: Post-call report card showing all detected signals, risk timeline, and threat classification.

---

## 2. What We Tried (Approach 1: Native Android Dialer)

We built a custom Expo native module (`modules/vishdefender-telecom/`) in Kotlin to make VishDefender the device's **Default Phone App** using Android's TelecomManager APIs.

### What We Implemented

#### `CallScreeningServiceImpl.kt`
```kotlin
class CallScreeningServiceImpl : CallScreeningService() {
    override fun onScreenCall(callDetails: Call.Details) {
        // Intercepts incoming calls BEFORE the phone rings
        // We allow the call through and pass metadata to the InCallService
        val response = CallResponse.Builder()
            .setDisallowCall(false)
            .setRejectCall(false)
            .build()
        respondToCall(callDetails, response)
        CallManager.emitEvent("onScreenCall", mapOf("phoneNumber" to phoneNumber))
    }
}
```

#### `InCallServiceImpl.kt`
```kotlin
class InCallServiceImpl : InCallService() {
    override fun onCallAdded(call: Call) {
        CallManager.setCall(call)
        call.registerCallback(callCallback)
        // Emits event to React Native JS layer
        CallManager.emitEvent("onCallAdded", mapOf(
            "state" to call.state,
            "phoneNumber" to getPhoneNumber(call)
        ))
    }
    // Also handles onCallRemoved, onStateChanged callbacks
}
```

#### `VishdefenderTelecomModule.kt` (Expo Module Bridge)
```kotlin
class VishdefenderTelecomModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("VishdefenderTelecom")
        Events("onCallAdded", "onCallRemoved", "onCallStateChanged", "onScreenCall")
        
        AsyncFunction("requestDialerRole") { /* Uses RoleManager to request ROLE_DIALER */ }
        Function("holdCall") { CallManager.holdCall() }
        Function("answerCall") { CallManager.answerCall() }
        Function("disconnectCall") { CallManager.disconnectCall() }
    }
}
```

#### `CallManager.kt` (Singleton)
```kotlin
object CallManager {
    var currentCall: Call? = null
    fun holdCall() { currentCall?.hold() }
    fun answerCall() { currentCall?.answer(0) }
    fun disconnectCall() { currentCall?.disconnect() }
}
```

#### `AndroidManifest.xml` (Service Declarations)
```xml
<service android:name=".CallScreeningServiceImpl"
         android:permission="android.permission.BIND_SCREENING_SERVICE"
         android:exported="true">
    <intent-filter>
        <action android:name="android.telecom.CallScreeningService"/>
    </intent-filter>
</service>

<service android:name=".InCallServiceImpl"
         android:permission="android.permission.BIND_INCALL_SERVICE"
         android:exported="true">
    <meta-data android:name="android.telecom.IN_CALL_SERVICE_UI" android:value="true" />
    <meta-data android:name="android.telecom.IN_CALL_SERVICE_RINGING" android:value="true" />
    <intent-filter>
        <action android:name="android.telecom.InCallService"/>
    </intent-filter>
</service>
```

#### Permissions in `app.json`
```json
"permissions": [
    "android.permission.READ_PHONE_STATE",
    "android.permission.ANSWER_PHONE_CALLS",
    "android.permission.MANAGE_OWN_CALLS",
    "android.permission.READ_CALL_LOG"
]
```

### How We Built & Deployed

- Built using EAS Build (`eas build --profile preview --platform android`).
- Installed the APK on a physical Android 13 device (Samsung).
- Created a setup screen (`app/setup.tsx`) that requests the Default Dialer role via `RoleManager.ROLE_DIALER`.

### What Worked ✅

- The app successfully registered as the Default Dialer.
- `CallScreeningService.onScreenCall()` fired on incoming calls.
- `InCallService.onCallAdded()` fired and the React Native UI transitioned from the Idle Radar to the Active Call screen.
- Call state changes (RINGING → ACTIVE → DISCONNECTED) were correctly emitted to the JS layer.
- `holdCall()`, `answerCall()`, `disconnectCall()` all worked — we could programmatically control the live cellular call.

### What Failed ❌ — THE CORE BLOCKER

**We could not capture any audio from the active cellular call.**

When a GSM cellular call connects on Android 10+, the Android Telephony framework takes **exclusive hardware control** of the microphone and audio output. Our `@react-native-voice/voice` service (which uses `SpeechRecognizer` / `MediaRecorder.AudioSource.VOICE_RECOGNITION` under the hood) received:

- **Complete silence** — a stream of empty/zero audio buffers
- The microphone was physically locked by the telephony modem
- Even though we were the Default Dialer with `InCallService` running, Android does NOT grant `CAPTURE_AUDIO_OUTPUT` permission to third-party apps

We also investigated:
- `MediaRecorder.AudioSource.VOICE_CALL` — Restricted to system apps only since Android 10
- `MediaRecorder.AudioSource.MIC` — Returns silence during active cellular calls  
- `MediaRecorder.AudioSource.VOICE_RECOGNITION` — Same result, silence
- `AudioPlaybackCapture` API — Cannot capture telephony audio, only media playback from other apps
- `AccessibilityService` hack — Google blocks sideloaded apps from enabling Accessibility Services on Android 13+ ("Restricted Settings"). Even if enabled, the API is prohibited from capturing call audio per Google policy.

**Bottom line:** On a non-rooted Android 13+ device, there is NO API that grants a third-party app access to the two-way audio stream of an active cellular GSM call. The OS treats this as a privacy/security boundary that cannot be crossed.

### The "Restricted Settings" Problem

Because we sideload the APK (via EAS Build preview, not Google Play Store), Android 13+ applies "Restricted Settings" to our app. This means:
- The user cannot grant certain dangerous permissions (like Accessibility Service) through the normal flow
- The user must manually navigate to App Info → Three Dots → "Allow restricted settings" to bypass this
- Even after bypassing, the Accessibility API cannot be used for audio capture per Google's policies

---

## 3. What We Are Doing Now (Approach 2: Twilio VoIP Bridge)

Since native GSM audio capture is impossible without root, we pivoted to a **VoIP architecture** using Twilio. The idea: instead of intercepting audio from a cellular call, we route the call over IP (WebRTC) where we have full access to the audio tracks.

### Current Implementation

#### `TwilioService.ts` (React Native Client)
```typescript
import { Voice, CallInvite, Call } from '@twilio/voice-react-native-sdk';
import { supabase } from '../lib/supabase';

class TwilioService {
    private voice: Voice | null = null;
    public currentCall: Call | null = null;
    public currentCallInvite: CallInvite | null = null;

    async init(identity: string = 'vishdefender_user') {
        // 1. Fetch JWT Access Token from our Supabase Edge Function
        const { data } = await supabase.functions.invoke('twilio-auth', {
            body: { identity }
        });
        // 2. Initialize Twilio Voice SDK
        this.voice = new Voice();
        this.setupListeners();
        // 3. Register to receive incoming VoIP calls
        await this.voice.register(data.token);
    }

    // Handles incoming call invites, accepting, rejecting, holding, disconnecting
}
```

#### Supabase Edge Functions (Backend)
- `twilio-auth/index.ts`: Generates Twilio Access Tokens with VoiceGrant
- `twilio-voice/index.ts`: Returns TwiML that routes incoming calls to the React Native client identity

#### Updated `app/index.tsx`
```typescript
// On app mount:
twilioService.init();

twilioService.onCallInvite = (callInvite) => {
    setNativeCallState(2); // RINGING
    setIncomingNumber(callInvite.from);
    startSession('twilio_call');
};

twilioService.onCallConnect = (call) => {
    setNativeCallState(4); // ACTIVE
    // Attempt local ASR on VoIP call — THIS IS THE CRITICAL QUESTION
    googleASRService.startListening(['en-IN', 'hi-IN', 'mr-IN'], handleAudioAnalysis, console.log);
};

// Auto-hold at score >= 0.85
if (score.value >= 0.85 && !isHolding) {
    handleHoldToggle(); // Calls twilioService.holdCall(true)
}
```

### Where We Are Stuck Now

The Twilio SDK is installed and the code is written, but we haven't tested it yet because:

1. **Audio Capture Question**: When a Twilio VoIP call is active in the `@twilio/voice-react-native-sdk`, does the React Native app have access to the audio? Specifically:
   - Can we simultaneously run `@react-native-voice/voice` (Android SpeechRecognizer) to transcribe the VoIP call audio?
   - Or does Twilio's native C++ audio engine take exclusive control of the audio hardware, blocking our ASR service just like the cellular modem did?
   - If the microphone is shared, can we capture BOTH sides of the conversation (our mic + the remote party's audio) or only one?

2. **If Local ASR Doesn't Work**: We need to use **Twilio Media Streams** to fork the raw audio to a WebSocket server, transcribe it server-side (e.g., Deepgram, Whisper API), and stream the text back to the app via Supabase Realtime. This adds latency and a cloud dependency — which we want to avoid.

3. **Architecture Viability**: Is this entire Twilio approach even the right path? The UX friction is significant — the user needs a separate Twilio virtual number, callers must dial that number instead of the user's real phone number, and it requires Twilio infrastructure costs. For a consumer-facing anti-scam app, this feels heavy.

---

## 4. The Exact Goal

We need a production-ready architecture where:

1. **A phone call comes in** (ideally to the user's real phone number, or a mapped virtual number)
2. **The app gets real-time access to the two-way audio stream** (both the caller's voice and the user's voice)
3. **The audio is transcribed locally** (on-device ASR via Android SpeechRecognizer or a local Whisper model)
4. **The transcript feeds into our 5-layer AI detection pipeline** (already built and working)
5. **If a threat is detected (score ≥ 0.85)**, the app automatically puts the call on hold and shows a full-screen warning
6. **All processing stays local** — no audio leaves the device. Privacy is a core product principle. (We are OK with Twilio handling the call routing/signaling, but the audio analysis MUST be local.)
7. **Works on stock Android 13+ devices** without root

---

## 5. All Known Problems & Constraints

| # | Problem | Status |
|---|---------|--------|
| 1 | Android blocks `VOICE_CALL` audio source for third-party apps | Confirmed |
| 2 | Android blocks `MIC` / `VOICE_RECOGNITION` during active cellular calls | Confirmed |
| 3 | `AudioPlaybackCapture` only works for media, not telephony | Confirmed |
| 4 | `AccessibilityService` blocked for sideloaded apps on Android 13+ | Confirmed |
| 5 | Even Default Dialer (`InCallService`) gets no audio access | Confirmed |
| 6 | Twilio VoIP SDK may lock audio hardware, preventing concurrent ASR | Unknown |
| 7 | Using a virtual Twilio number introduces UX friction for consumers | Concern |
| 8 | Our `@react-native-voice/voice` uses Android's `SpeechRecognizer` — will it work alongside Twilio's audio? | Unknown |
| 9 | Real-time latency: if we must go cloud for transcription, can we stay under 500ms? | Unknown |
| 10 | Call forwarding from real number to Twilio number — is this reliable and transparent? | Unknown |

---

## 6. What I Need From You

As an expert Android Systems Architect and Telecommunications Engineer:

1. **Validate or invalidate** each of the 10 problems above. Are any of our assumptions wrong?

2. **Twilio Audio Access**: When `@twilio/voice-react-native-sdk` handles a VoIP call on Android, can a concurrent `MediaRecorder` or `SpeechRecognizer` instance capture the audio? Or does Twilio's underlying `AudioManager` configuration prevent this?

3. **Twilio Media Streams**: If local capture fails, how exactly should we configure Twilio Media Streams to fork raw audio to a WebSocket? Can we run our own local WebSocket server on the Android device (localhost) to keep it local? Or is that architecturally insane?

4. **Alternative Architectures** we haven't considered:
   - `CallRedirectionService` (Android 10+) — can it help?
   - `ConnectionService` for VoIP — could we implement our OWN SIP stack instead of using Twilio?
   - Samsung Knox SDK, Xiaomi system APIs, or other manufacturer-specific solutions?
   - Running a local SIP server on the phone itself?
   - Android `AudioRecord` with `REMOTE_SUBMIX` or `VOICE_UPLINK` / `VOICE_DOWNLINK`?
   - Custom `TelephonyManager` hooks?

5. **Recommended Production Architecture**: Given all constraints, what is the definitive, production-ready architecture that allows a non-root React Native app on Android 13+ to perform real-time AI audio analysis on phone calls? Be specific about:
   - The exact call flow (who calls whom, how audio is routed)
   - Which audio APIs to use and why
   - Whether transcription must be local or can be hybrid
   - Infrastructure requirements and costs
   - UX implications for the end user

6. **Code-level guidance**: If Twilio is the right path, what specific configuration is needed in the Twilio SDK's `audioDevice` or `AudioManager` settings to allow concurrent microphone access for ASR?

---

## 7. Tech Stack Reference

| Component | Technology |
|-----------|-----------|
| Framework | Expo SDK 51 / React Native 0.74+ |
| Language | TypeScript (app), Kotlin (native modules) |
| Build | EAS Build (preview profile, APK) |
| Backend | Supabase (Edge Functions, Auth, PostgreSQL) |
| ASR | `@react-native-voice/voice` (wraps Android SpeechRecognizer) |
| ML | `react-native-fast-tflite` (on-device inference) |
| VoIP | `@twilio/voice-react-native-sdk` (newly added) |
| UI | `react-native-reanimated`, `@shopify/react-native-skia`, `expo-blur` |
| State | Zustand stores |
| Target | Android 13+ (API 33+), non-rooted, sideloaded APK |
