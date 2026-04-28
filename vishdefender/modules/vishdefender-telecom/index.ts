import { EventEmitter, Subscription } from 'expo-modules-core';
import VishdefenderTelecomModule from './src/VishdefenderTelecomModule';

const emitter = new EventEmitter(VishdefenderTelecomModule);

export function requestDialerRole(): Promise<boolean> {
  return VishdefenderTelecomModule.requestDialerRole();
}

export function holdCall(): void {
  return VishdefenderTelecomModule.holdCall();
}

export function answerCall(): void {
  return VishdefenderTelecomModule.answerCall();
}

export function disconnectCall(): void {
  return VishdefenderTelecomModule.disconnectCall();
}

export function addCallStateListener(listener: (event: { state: number }) => void): Subscription {
  return emitter.addListener('onCallStateChanged', listener);
}

export function addCallAddedListener(listener: (event: { state: number, phoneNumber: string }) => void): Subscription {
  return emitter.addListener('onCallAdded', listener);
}

export function addCallRemovedListener(listener: (event: { state: number }) => void): Subscription {
  return emitter.addListener('onCallRemoved', listener);
}

export function addScreenCallListener(listener: (event: { phoneNumber: string }) => void): Subscription {
  return emitter.addListener('onScreenCall', listener);
}
