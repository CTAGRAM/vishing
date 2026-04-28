import { EventEmitter, Subscription } from 'expo-modules-core';

// Safe import — don't crash if native module isn't linked
let VishdefenderTelecomModule: any = null;
try {
  VishdefenderTelecomModule = require('./src/VishdefenderTelecomModule').default;
} catch (e) {
  console.warn('[VishdefenderTelecom] Native module not available:', e);
}

let emitter: EventEmitter | null = null;
function getEmitter(): EventEmitter | null {
  if (!VishdefenderTelecomModule) return null;
  if (!emitter) {
    emitter = new EventEmitter(VishdefenderTelecomModule);
  }
  return emitter;
}

const noopSubscription: Subscription = { remove: () => {} };

export function requestDialerRole(): Promise<boolean> {
  if (!VishdefenderTelecomModule) {
    console.warn('[VishdefenderTelecom] Native module not available');
    return Promise.resolve(false);
  }
  return VishdefenderTelecomModule.requestDialerRole();
}

export function holdCall(): void {
  if (!VishdefenderTelecomModule) return;
  return VishdefenderTelecomModule.holdCall();
}

export function answerCall(): void {
  if (!VishdefenderTelecomModule) return;
  return VishdefenderTelecomModule.answerCall();
}

export function disconnectCall(): void {
  if (!VishdefenderTelecomModule) return;
  return VishdefenderTelecomModule.disconnectCall();
}

export function addCallStateListener(listener: (event: { state: number }) => void): Subscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onCallStateChanged', listener);
}

export function addCallAddedListener(listener: (event: { state: number, phoneNumber: string }) => void): Subscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onCallAdded', listener);
}

export function addCallRemovedListener(listener: (event: { state: number }) => void): Subscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onCallRemoved', listener);
}

export function addScreenCallListener(listener: (event: { phoneNumber: string }) => void): Subscription {
  const em = getEmitter();
  if (!em) return noopSubscription;
  return em.addListener('onScreenCall', listener);
}
