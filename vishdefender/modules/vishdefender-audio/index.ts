import { NativeModules, NativeEventEmitter, EmitterSubscription, Platform } from 'react-native';

// Safe access — don't crash if native module isn't linked
let VishdefenderAudio: any = null;
try {
  VishdefenderAudio = NativeModules.VishdefenderAudio ?? null;
} catch (e) {
  console.warn('[VishdefenderAudio] Native module not available:', e);
}

export interface TranscriptEvent {
  text: string;
  speaker: 'LOCAL' | 'REMOTE';
  ts: number;
}

export interface AudioDeviceStatusEvent {
  status: 'initialized' | 'destroyed';
  sampleRate?: number;
  chunkMs?: number;
}

let emitter: NativeEventEmitter | null = null;

function getEmitter(): NativeEventEmitter | null {
  if (!VishdefenderAudio) return null;
  if (!emitter) {
    emitter = new NativeEventEmitter(VishdefenderAudio);
  }
  return emitter;
}

export async function initAudioDevice(sendRawPcm: boolean = false): Promise<{ status: string }> {
  if (!VishdefenderAudio) {
    console.warn('[VishdefenderAudio] Native module not available, skipping init');
    return { status: 'unavailable' };
  }
  return VishdefenderAudio.initAudioDevice(sendRawPcm);
}

export async function destroyAudioDevice(): Promise<{ status: string }> {
  if (!VishdefenderAudio) return { status: 'unavailable' };
  return VishdefenderAudio.destroyAudioDevice();
}

export function isInitialized(): boolean {
  if (!VishdefenderAudio) return false;
  return VishdefenderAudio.isInitialized();
}

const noopSubscription: EmitterSubscription = {
  remove: () => {},
} as any;

export function addMicTranscriptListener(
  callback: (event: TranscriptEvent) => void
): EmitterSubscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onMicTranscript', callback);
}

export function addRemoteTranscriptListener(
  callback: (event: TranscriptEvent) => void
): EmitterSubscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onRemoteTranscript', callback);
}

export function addAudioDeviceStatusListener(
  callback: (event: AudioDeviceStatusEvent) => void
): EmitterSubscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onAudioDeviceStatus', callback);
}
