import * as React from 'react';

import { VishdefenderTelecomViewProps } from './VishdefenderTelecom.types';

export default function VishdefenderTelecomView(props: VishdefenderTelecomViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
