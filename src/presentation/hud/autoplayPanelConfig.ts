import { defaultHudAutoplayConfig, type SlotHudAutoplayPanelConfig } from '@fnx/sl-engine';

export const autoplayPanelConfig = {
  title: 'Autoplay',
  allowFastPlay: true,
  autoplayControl: {
    ...defaultHudAutoplayConfig,
    options: [10, 25, 50, 100],
    defaultOption: 25,
    buttonLabels: {
      ...defaultHudAutoplayConfig.buttonLabels,
      armed: '{remaining}',
      running: '{remaining}',
    },
  },
} satisfies SlotHudAutoplayPanelConfig;
