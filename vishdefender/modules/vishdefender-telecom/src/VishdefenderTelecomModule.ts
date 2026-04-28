import { NativeModule, requireNativeModule } from 'expo';

import { VishdefenderTelecomModuleEvents } from './VishdefenderTelecom.types';

declare class VishdefenderTelecomModule extends NativeModule<VishdefenderTelecomModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<VishdefenderTelecomModule>('VishdefenderTelecom');
