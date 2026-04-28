import { Voice, CallInvite, Call } from '@twilio/voice-react-native-sdk';
import { supabase } from '../../lib/supabase';
import { initAudioDevice, destroyAudioDevice } from '../../modules/vishdefender-audio';

class TwilioService {
  private voice: Voice | null = null;
  public currentCall: Call | null = null;
  public currentCallInvite: CallInvite | null = null;

  // Event callbacks — wired by the UI layer
  public onCallInvite?: (callInvite: CallInvite) => void;
  public onCallConnect?: (call: Call) => void;
  public onCallDisconnect?: (call: Call) => void;

  async init(identity: string = 'vishdefender_user') {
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

    this.voice.on('callInvite', (callInvite: CallInvite) => {
      console.log('[TwilioService] Incoming call invite from:', callInvite.from);
      this.currentCallInvite = callInvite;

      // Bind CallInvite lifecycle listeners
      callInvite.on('accepted', (call: Call) => {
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

  private bindCallListeners(call: Call) {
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
