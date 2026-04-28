import { supabase } from '../../lib/supabase';
import { initAudioDevice, destroyAudioDevice } from '../../modules/vishdefender-audio';

// Lazy-load Twilio Voice SDK — crashes if native module isn't linked
let Voice: any = null;
let TwilioLoaded = false;

try {
  const twilioModule = require('@twilio/voice-react-native-sdk');
  Voice = twilioModule.Voice;
  TwilioLoaded = true;
} catch (e) {
  console.warn('[TwilioService] @twilio/voice-react-native-sdk not available:', e);
}

// Re-export types for consumers (safe even if module not loaded)
export type CallInvite = any;
export type Call = any;

class TwilioService {
  private voice: any = null;
  public currentCall: any = null;
  public currentCallInvite: any = null;

  // Event callbacks — wired by the UI layer
  public onCallInvite?: (callInvite: any) => void;
  public onCallConnect?: (call: any) => void;
  public onCallDisconnect?: (call: any) => void;

  async init(identity: string = 'vishdefender_user') {
    if (!TwilioLoaded) {
      console.warn('[TwilioService] Twilio SDK not available — running in simulation mode');
      return;
    }

    try {
      // ─── STEP 1: Register custom AudioDevice FIRST ──────────────
      // This MUST happen before the Voice SDK creates any audio sessions.
      // VishAudioDevice replaces Twilio's default AudioRecord with ours,
      // allowing simultaneous PCM tapping for WhisperEngine ASR.
      console.log('[TwilioService] Registering custom AudioDevice...');
      await initAudioDevice(false);

      // ─── STEP 2: Get Twilio access token ────────────────────────
      console.log('[TwilioService] Fetching Twilio token...');
      const { data, error } = await supabase.functions.invoke('twilio-auth', {
        body: { identity }
      });

      if (error || !data?.token) {
        throw new Error(error?.message || 'Failed to fetch Twilio token');
      }

      // ─── STEP 3: Initialize Twilio Voice SDK ────────────────────
      console.log('[TwilioService] Initializing Twilio Voice...');
      this.voice = new Voice();

      this.setupListeners();

      await this.voice.register(data.token);
      console.log('[TwilioService] Successfully registered with Twilio Voice');
    } catch (err) {
      console.error('[TwilioService] Init error:', err);
    }
  }

  private setupListeners() {
    if (!this.voice) return;

    this.voice.on('callInvite', (callInvite: any) => {
      console.log('[TwilioService] Incoming call invite from:', callInvite.from);
      this.currentCallInvite = callInvite;

      // Bind CallInvite lifecycle listeners
      callInvite.on('accepted', (call: any) => {
        console.log('[TwilioService] Call accepted:', call.sid);
        this.currentCallInvite = null;
        this.currentCall = call;
        this.bindCallListeners(call);
        if (this.onCallConnect) this.onCallConnect(call);
      });

      callInvite.on('rejected', () => {
        console.log('[TwilioService] Call rejected');
        this.currentCallInvite = null;
      });

      callInvite.on('canceled', () => {
        console.log('[TwilioService] Call canceled by caller');
        this.currentCallInvite = null;
        if (this.onCallDisconnect) this.onCallDisconnect(this.currentCall as any);
      });

      if (this.onCallInvite) this.onCallInvite(callInvite);
    });
  }

  private bindCallListeners(call: any) {
    call.on('disconnected', (error?: Error) => {
      console.log('[TwilioService] Call disconnected:', error?.message);
      this.currentCall = null;
      if (this.onCallDisconnect) this.onCallDisconnect(call);
    });
  }

  async acceptCall() {
    if (this.currentCallInvite) {
      await this.currentCallInvite.accept();
      // Audio is now flowing through VishAudioDevice → WhisperEngine → JS events
    }
  }

  async rejectCall() {
    if (this.currentCallInvite) {
      await this.currentCallInvite.reject();
      this.currentCallInvite = null;
    }
  }

  async disconnectCall() {
    if (this.currentCall) {
      await this.currentCall.disconnect();
      this.currentCall = null;
    } else if (this.currentCallInvite) {
      this.rejectCall();
    }
    // Cleanup audio device
    await destroyAudioDevice();
  }

  async holdCall(hold: boolean) {
    if (this.currentCall) {
      this.currentCall.hold(hold);
    }
  }
}

export const twilioService = new TwilioService();
