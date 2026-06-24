import type { HudBoardConfig } from '@fnx/sl-engine';

/**
 * Optional HUD board authoring examples.
 *
 * These configs are intentionally not imported by hudConfig.ts. The starter ships a disabled
 * `commercial.board` scaffold in hudConfig.ts — copy patterns from here or enable that block after
 * running pnpm run doctor against your real manifest keys.
 */

export const logoTopSafeArea = {
  enabled: true,
  elements: {
    logo: {
      type: 'sprite',
      layer: 'hud',
      anchorTo: 'safeArea',
      anchor: 'top-center',
      offset: { y: 12 },
      assetKey: 'sym_seven',
    },
  },
} satisfies HudBoardConfig;

export const logoWithBuyButton = {
  enabled: true,
  elements: {
    logo: {
      type: 'sprite',
      layer: 'hud',
      anchorTo: 'safeArea',
      anchor: 'top-center',
      offset: { y: 12 },
      assetKey: 'sym_seven',
    },
    buy: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'logo',
      anchor: 'bottom-center',
      offset: { y: 14 },
      action: 'panel.bet.open',
      enabledWhen: 'panel.bet.canOpen',
      label: { type: 'text', textKey: 'hud.board.buyButton' },
    },
  },
} satisfies HudBoardConfig;

export const dynamicBalanceText = {
  enabled: true,
  elements: {
    balanceLabel: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'zone',
      target: 'bottomHudBar',
      anchor: 'center-left',
      offset: { x: 24 },
      textKey: 'hud.board.balanceLabel',
      styleRole: 'label',
    },
    balanceValue: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'element',
      target: 'balanceLabel',
      anchor: 'center-right',
      offset: { x: 8 },
      textFrom: 'balance.formatted',
      styleRole: 'statusPrimary',
    },
  },
} satisfies HudBoardConfig;

export const panelButtonRow = {
  enabled: true,
  elements: {
    bet: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'zone',
      target: 'utilityControlCluster',
      anchor: 'center-left',
      action: 'panel.bet.open',
      enabledWhen: 'panel.bet.canOpen',
      label: { type: 'text', textKey: 'hud.board.betPanel' },
    },
    paytable: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'bet',
      anchor: 'center-right',
      offset: { x: 12 },
      action: 'panel.paytable.open',
      enabledWhen: 'panel.paytable.canOpen',
      label: { type: 'text', textKey: 'hud.board.paytablePanel' },
    },
    settings: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'paytable',
      anchor: 'center-right',
      offset: { x: 12 },
      action: 'panel.settings.open',
      enabledWhen: 'panel.settings.canOpen',
      label: { type: 'text', textKey: 'hud.board.settingsPanel' },
    },
  },
} satisfies HudBoardConfig;

export const portraitLandscapeOverride = {
  enabled: true,
  elements: {
    logo: {
      type: 'sprite',
      layer: 'hud',
      anchorTo: 'safeArea',
      anchor: 'top-center',
      offset: { y: 12 },
      assetKey: 'sym_seven',
    },
    spinHint: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'safeArea',
      anchor: 'bottom-center',
      offset: { y: -20 },
      textKey: 'hud.board.spinHint',
      visibleWhen: 'spin.idle',
    },
  },
  portrait: {
    elements: {
      logo: { anchor: 'top-left', offset: { x: 20, y: 28 } },
      spinHint: { anchor: 'bottom-center', offset: { y: -96 } },
    },
  },
  landscape: {
    elements: {
      logo: { anchor: 'top-center', offset: { y: 12 } },
      spinHint: { anchor: 'bottom-center', offset: { y: -20 } },
    },
  },
} satisfies HudBoardConfig;

export const classicBoardVisualProofConfig = {
  enabled: true,
  elements: {
    brandTitle: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'safeArea',
      anchor: 'top-center',
      offset: { y: 18 },
      textKey: 'hud.board.visualProof.title',
      styleRole: 'zoneTitle',
      zIndex: 10,
    },
    buyButton: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'brandTitle',
      anchor: 'bottom-center',
      offset: { y: 54 },
      action: 'panel.paytable.open',
      enabledWhen: 'panel.paytable.canOpen',
      width: 132,
      height: 42,
      label: { type: 'text', textKey: 'hud.board.buyButton', styleRole: 'buttonLabel' },
      zIndex: 20,
    },
    balanceLabel: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'zone',
      target: 'bottomHudBar',
      anchor: 'center-left',
      offset: { x: 24 },
      textKey: 'hud.board.balanceLabel',
      styleRole: 'label',
      zIndex: 15,
    },
    balanceText: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'element',
      target: 'balanceLabel',
      anchor: 'center-left',
      offset: { x: 82 },
      textFrom: 'balance.formatted',
      styleRole: 'statusPrimary',
      zIndex: 16,
    },
    winText: {
      type: 'text',
      layer: 'hud',
      anchorTo: 'zone',
      target: 'bottomHudBar',
      anchor: 'center',
      textFrom: 'win.formatted',
      visibleWhen: 'win.visible',
      styleRole: 'statusPrimary',
      zIndex: 16,
    },
    buttonRow: {
      type: 'container',
      layer: 'hud',
      anchorTo: 'element',
      target: 'buyButton',
      anchor: 'bottom-center',
      offset: { y: 54 },
      width: 216,
      height: 42,
      zIndex: 18,
    },
    settingsButton: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'buttonRow',
      anchor: 'center-left',
      action: 'panel.settings.open',
      enabledWhen: 'panel.settings.canOpen',
      width: 66,
      height: 38,
      label: { type: 'text', textKey: 'hud.board.settingsPanel', styleRole: 'buttonLabel' },
      zIndex: 21,
    },
    soundButton: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'settingsButton',
      anchor: 'center-right',
      offset: { x: 74 },
      action: 'panel.sound.open',
      enabledWhen: 'panel.sound.canOpen',
      width: 66,
      height: 38,
      label: { type: 'text', textKey: 'hud.board.soundPanel', styleRole: 'buttonLabel' },
      zIndex: 22,
    },
    paytableButton: {
      type: 'button',
      layer: 'hud',
      anchorTo: 'element',
      target: 'soundButton',
      anchor: 'center-right',
      offset: { x: 74 },
      action: 'panel.paytable.open',
      enabledWhen: 'panel.paytable.canOpen',
      width: 66,
      height: 38,
      label: { type: 'text', textKey: 'hud.board.paytablePanel', styleRole: 'buttonLabel' },
      zIndex: 23,
    },
  },
  portrait: {
    elements: {
      brandTitle: { anchor: 'top-center', offset: { y: 26 } },
      buyButton: { offset: { y: 52 } },
      buttonRow: { anchor: 'bottom-center', offset: { y: 52 } },
      balanceLabel: { anchorTo: 'safeArea', anchor: 'bottom-left', offset: { x: 24, y: -88 } },
      balanceText: { anchor: 'center-left', offset: { x: 76 } },
      winText: { anchorTo: 'safeArea', anchor: 'bottom-right', offset: { x: -24, y: -88 } },
    },
  },
  landscape: {
    elements: {
      brandTitle: { anchor: 'top-center', offset: { y: 18 } },
      buyButton: { offset: { y: 54 } },
      buttonRow: { anchor: 'bottom-center', offset: { y: 54 } },
      balanceLabel: { anchor: 'center-left', offset: { x: 24 } },
      winText: { anchor: 'center', offset: { x: 0 } },
    },
  },
} satisfies HudBoardConfig;

export const hudBoardExamples = {
  logoTopSafeArea,
  logoWithBuyButton,
  dynamicBalanceText,
  panelButtonRow,
  portraitLandscapeOverride,
  classicBoardVisualProofConfig,
} as const;
