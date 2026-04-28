import { registerWebModule, NativeModule } from 'expo';

import { ChangeEventPayload } from './VishdefenderTelecom.types';

type VishdefenderTelecomModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
}

class VishdefenderTelecomModule extends NativeModule<VishdefenderTelecomModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
};

export default registerWebModule(VishdefenderTelecomModule, 'VishdefenderTelecomModule');
