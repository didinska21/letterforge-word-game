import { LETTER_WEIGHTS, SHOT_SEQUENCES, VOWELS } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRandom(seed = 1, shot = false) {
  const random = mulberry32(seed);
  let sequence = shot ? (SHOT_SEQUENCES[seed] ?? '') : '';
  let sequenceIndex = 0;
  return {
    next: random,
    integer(max) { return Math.floor(random() * max); },
    letter() {
      if (sequenceIndex < sequence.length) return sequence[sequenceIndex++].toUpperCase();
      const letters = Object.keys(LETTER_WEIGHTS);
      let total = 0;
      for (const letter of letters) total += LETTER_WEIGHTS[letter];
      let pick = random() * total;
      for (const letter of letters) {
        pick -= LETTER_WEIGHTS[letter];
        if (pick <= 0) return letter;
      }
      return 'E';
    },
    power() { return random() < 0.27; },
    column(count) { return Math.floor(random() * count); },
    vowel() { return [...VOWELS][Math.floor(random() * VOWELS.size)]; }
  };
}
