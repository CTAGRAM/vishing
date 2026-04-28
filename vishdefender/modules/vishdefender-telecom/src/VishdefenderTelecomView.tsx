import { requireNativeView } from 'expo';
import * as React from 'react';

import { VishdefenderTelecomViewProps } from './VishdefenderTelecom.types';

const NativeView: React.ComponentType<VishdefenderTelecomViewProps> =
  requireNativeView('VishdefenderTelecom');

export default function VishdefenderTelecomView(props: VishdefenderTelecomViewProps) {
  return <NativeView {...props} />;
}
