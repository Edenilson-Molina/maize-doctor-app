export type CertaintyKey = 'high' | 'medium' | 'low';

export interface Certainty {
  key: CertaintyKey;
  label: string;
}

const HIGH_CONFIDENCE = 0.9;
const MEDIUM_CONFIDENCE = 0.7;

/**
 * Words the model confidence for people who do not read percentages.
 *
 * @param {number} confidence Probability of the top class, from 0 to 1.
 * @returns {Certainty} Level key and the wording shown on screen.
 */
export function certaintyOf(confidence: number): Certainty {
  if (confidence >= HIGH_CONFIDENCE) return { key: 'high', label: 'Muy seguro' };
  if (confidence >= MEDIUM_CONFIDENCE) return { key: 'medium', label: 'Más o menos seguro' };
  return { key: 'low', label: 'Poco seguro' };
}
