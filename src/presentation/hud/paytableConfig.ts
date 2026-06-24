import type { SlotHudPaytableBookConfig } from '@fnx/sl-engine';

/**
 * PaytableBook viewer content only — does not define math, RTP authority, or backend payouts.
 * Cleopatra demo: symbols 0–9 line pays; 10 = Wild; 11–13 = Scatter group; 14 = Jackpot.
 */
export const paytableConfig = {
  title: 'Game Rules',
  showPageCounter: true,
  showNavigationButtons: true,
  pages: [
    {
      id: 'symbol-payouts',
      type: 'symbol-payouts',
      title: 'Line Pays',
      symbols: [
        {
          symbolId: '9',
          label: 'Wick (high)',
          payouts: [
            { count: 5, pays: '750× line bet' },
            { count: 4, pays: '175× line bet' },
            { count: 3, pays: '40× line bet' },
          ],
          description: 'Illustrative copy — authoritative pays come from backend SpinOutcome and slot.config paytable.',
        },
        {
          symbolId: '14',
          label: 'Jackpot',
          payouts: [
            { count: 5, pays: '5000× line bet' },
            { count: 4, pays: '1000× line bet' },
            { count: 3, pays: '100× line bet' },
          ],
          description: 'Highest paying symbol on the paytable.',
        },
        {
          symbolId: '0',
          label: '10 (low)',
          payouts: [
            { count: 5, pays: '50× line bet' },
            { count: 4, pays: '15× line bet' },
            { count: 3, pays: '5× line bet' },
          ],
          description: 'Low-value card symbol.',
        },
      ],
    },
    {
      id: 'wild-scatter',
      type: 'symbol-rules',
      title: 'Wild & Scatter',
      rules: [
        {
          symbolId: '10',
          label: 'Wild',
          description: 'Substitutes for all symbols except Scatter, Bonus, Free Spin, and Jackpot.',
        },
        {
          symbolId: '11',
          label: 'Scatter',
          description: 'Scatter pays anywhere. Bonus and Free Spin symbols count toward the scatter group (3+ required).',
        },
        {
          symbolId: '12',
          label: 'Bonus',
          description: 'Counts as a scatter symbol for scatter pays (3+ anywhere).',
        },
        {
          symbolId: '13',
          label: 'Free Spin',
          description: 'Counts as a scatter symbol for scatter pays (3+ anywhere).',
        },
      ],
    },
    {
      id: 'features',
      type: 'feature-rules',
      title: 'Paylines & Features',
      rules: [
        {
          title: '10 paylines',
          description: 'This demo uses 10 fixed paylines (lines evaluation). Wins pay left to right on active lines.',
        },
        {
          title: 'Demo only',
          description: 'Bonus, Free Spin, and Jackpot symbols appear on the reels for presentation. Feature rounds are not implemented in this demo build.',
        },
      ],
    },
    {
      id: 'controls',
      type: 'controls-rules',
      title: 'Controls',
      controls: [
        { label: 'Spin', description: 'Requests a spin through governed HUD actions when the game is idle.' },
        { label: 'Bet', description: 'Opens the bet panel when enabled; bet changes go through the same guarded path as gameplay.' },
        { label: 'Autoplay', description: 'Finite spin counts only; uses engine autoplay setup — no manual spin loops.' },
      ],
    },
    {
      id: 'about-demo',
      type: 'text-rules',
      title: 'About this demo',
      paragraphs: [
        'Cleopatra Demo Slot is a developer integration sample — not RTP-certified and not for real-money play.',
        'The PaytableBook never calculates wins; it displays the text and tables configured here.',
      ],
    },
  ],
} satisfies SlotHudPaytableBookConfig;
