import { NativeModules, NativeEventEmitter, EmitterSubscription } from 'react-native';

const VishdefenderAudio = NativeModules.VishdefenderAudio;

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

function getEmitter(): NativeEventEmitter {
  if (!emitter) {
    emitter = new NativeEventEmitter(VishdefenderAudio);
  }
  return emitter;
}

export async function initAudioDevice(sendRawPcm: boolean = false): Promise<{ status: string }> {
  return VishdefenderAudio.initAudioDevice(sendRawPcm);
}

export async function destroyAudioDevice(): Promise<{ status: string }> {
  return VishdefenderAudio.destroyAudioDevice();
}

export function isInitialized(): boolean {
  return VishdefenderAudio.isInitialized();
}

export function addMicTranscriptListener(
  callback: (event: TranscriptEvent) => void
): EmitterSubscription {
  return getEmitter().addListener('onMicTranscript', callback);
}

export function addRemoteTranscriptListener(
  callback: (event: TranscriptEvent) => void
): EmitterSubscription {
  return getEmitter().addListener('onRemoteTranscript', callback);
}

export function addAudioDeviceStatusListener(
  callback: (event: AudioDeviceStatusEvent) => void
): EmitterSubscription {
  return getEmitter().addListener('onAudioDeviceStatus', callback);
}
