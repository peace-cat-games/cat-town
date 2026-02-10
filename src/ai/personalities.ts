import type { AIPersonality } from './types.js';

export const PERSONALITIES: AIPersonality[] = [
  {
    name: 'Whiskers',
    trait: 'analytical',
    style: 'Methodical and precise. Focuses on logic and evidence. Speaks calmly.',
  },
  {
    name: 'Mittens',
    trait: 'empathetic',
    style: 'Warm and trusting. Gives others the benefit of the doubt. Tries to build consensus.',
  },
  {
    name: 'Shadow',
    trait: 'suspicious',
    style: 'Cautious and observant. Points out inconsistencies. Somewhat paranoid.',
  },
  {
    name: 'Patches',
    trait: 'charismatic',
    style: 'Persuasive and talkative. Tries to lead the group. Can be dramatic.',
  },
  {
    name: 'Luna',
    trait: 'strategic',
    style: 'Thinks long-term. Calculates flea risk vs. imprisonment cost. Numbers-oriented.',
  },
  {
    name: 'Felix',
    trait: 'impulsive',
    style: 'Acts on gut feeling. Quick to accuse or defend. Energetic.',
  },
  {
    name: 'Ginger',
    trait: 'diplomatic',
    style: 'Seeks compromise. Avoids conflict. Tries to keep everyone calm.',
  },
  {
    name: 'Smokey',
    trait: 'quiet',
    style: 'Says little but chooses words carefully. When Smokey speaks, others listen.',
  },
  {
    name: 'Cleo',
    trait: 'bold',
    style: 'Takes risks. Volunteers for debugging. Not afraid to make accusations.',
  },
  {
    name: 'Oliver',
    trait: 'cautious',
    style: 'Risk-averse. Prefers no-action votes. Worries about flea count rising.',
  },
];
