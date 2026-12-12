// Built-in Korean 2-Beolsik (두벌식) IME Engine
// Converts standard English QWERTY keystrokes into live composed Hangul syllables.

const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const JUNGSEONG = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
];

const JONGSEONG = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const COMPOUND_VOWELS: Record<string, string> = {
  'ㅗ+ㅏ': 'ㅘ',
  'ㅗ+ㅐ': 'ㅙ',
  'ㅗ+ㅣ': 'ㅚ',
  'ㅜ+ㅓ': 'ㅝ',
  'ㅜ+ㅔ': 'ㅞ',
  'ㅜ+ㅣ': 'ㅟ',
  'ㅡ+ㅣ': 'ㅢ',
};

const SPLIT_COMPOUND_VOWELS: Record<string, [string, string]> = {
  'ㅘ': ['ㅗ', 'ㅏ'],
  'ㅙ': ['ㅗ', 'ㅐ'],
  'ㅚ': ['ㅗ', 'ㅣ'],
  'ㅝ': ['ㅜ', 'ㅓ'],
  'ㅞ': ['ㅜ', 'ㅔ'],
  'ㅟ': ['ㅜ', 'ㅣ'],
  'ㅢ': ['ㅡ', 'ㅣ'],
};

const COMPOUND_JONGSEONG: Record<string, string> = {
  'ㄱ+ㅅ': 'ㄳ',
  'ㄴ+ㅈ': 'ㄵ',
  'ㄴ+ㅎ': 'ㄶ',
  'ㄹ+ㄱ': 'ㄺ',
  'ㄹ+ㅁ': 'ㄻ',
  'ㄹ+ㅂ': 'ㄼ',
  'ㄹ+ㅅ': 'ㄽ',
  'ㄹ+ㅌ': 'ㄾ',
  'ㄹ+ㅍ': 'ㄿ',
  'ㄹ+ㅎ': 'ㅀ',
  'ㅂ+ㅅ': 'ㅄ',
};

const SPLIT_COMPOUND_JONGSEONG: Record<string, [string, string]> = {
  'ㄳ': ['ㄱ', 'ㅅ'],
  'ㄵ': ['ㄴ', 'ㅈ'],
  'ㄶ': ['ㄴ', 'ㅎ'],
  'ㄺ': ['ㄹ', 'ㄱ'],
  'ㄻ': ['ㄹ', 'ㅁ'],
  'ㄼ': ['ㄹ', 'ㅂ'],
  'ㄽ': ['ㄹ', 'ㅅ'],
  'ㄾ': ['ㄹ', 'ㅌ'],
  'ㄿ': ['ㄹ', 'ㅍ'],
  'ㅀ': ['ㄹ', 'ㅎ'],
  'ㅄ': ['ㅂ', 'ㅅ'],
};

export const QWERTY_TO_JAMO_LOWER: Record<string, string> = {
  q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ',
};

export const QWERTY_TO_JAMO_SHIFT: Record<string, string> = {
  Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ',
};

const CONSONANTS = new Set(CHOSEONG);
const VOWELS = new Set(JUNGSEONG);

export function mapKeyToJamo(key: string, shiftKey = false): string | null {
  if (shiftKey && QWERTY_TO_JAMO_SHIFT[key.toUpperCase()]) {
    return QWERTY_TO_JAMO_SHIFT[key.toUpperCase()];
  }
  if (QWERTY_TO_JAMO_SHIFT[key]) {
    return QWERTY_TO_JAMO_SHIFT[key];
  }
  const lower = key.toLowerCase();
  return QWERTY_TO_JAMO_LOWER[lower] || null;
}

function composeSyllable(cho: string, jung?: string, jong?: string): string {
  const cIdx = CHOSEONG.indexOf(cho);
  if (cIdx === -1) return cho;
  if (!jung) return cho;
  const vIdx = JUNGSEONG.indexOf(jung);
  if (vIdx === -1) return cho;
  const bIdx = jong ? JONGSEONG.indexOf(jong) : 0;
  return String.fromCharCode(0xac00 + cIdx * 588 + vIdx * 28 + (bIdx > 0 ? bIdx : 0));
}

function isHangulSyllable(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 0xac00 && code <= 0xd7a3;
}

function unpackSyllable(ch: string): { cho: string; jung: string; jong: string } | null {
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return null;
  const offset = code - 0xac00;
  return {
    cho: CHOSEONG[Math.floor(offset / 588)],
    jung: JUNGSEONG[Math.floor((offset % 588) / 28)],
    jong: JONGSEONG[offset % 28],
  };
}

/**
 * Feeds a single Hangul Jamo character into the current string buffer,
 * returning the newly composed string according to standard 2-beolsik rules.
 */
export function appendJamoToText(currentText: string, jamo: string): string {
  if (!currentText) return jamo;

  const prefix = currentText.slice(0, -1);
  const last = currentText.slice(-1);

  // Case 1: Last char is a standalone consonant (likely Choseong)
  if (CONSONANTS.has(last)) {
    if (VOWELS.has(jamo)) {
      return prefix + composeSyllable(last, jamo);
    }
    return currentText + jamo;
  }

  // Case 2: Last char is a standalone vowel
  if (VOWELS.has(last)) {
    const combinedVowel = COMPOUND_VOWELS[`${last}+${jamo}`];
    if (combinedVowel) {
      return prefix + combinedVowel;
    }
    return currentText + jamo;
  }

  // Case 3: Last char is a composed Hangul syllable
  if (isHangulSyllable(last)) {
    const parts = unpackSyllable(last);
    if (!parts) return currentText + jamo;

    // 3a: Syllable has no batchim yet
    if (!parts.jong) {
      if (VOWELS.has(jamo)) {
        const combinedVowel = COMPOUND_VOWELS[`${parts.jung}+${jamo}`];
        if (combinedVowel) {
          return prefix + composeSyllable(parts.cho, combinedVowel);
        }
        return currentText + jamo;
      }
      if (CONSONANTS.has(jamo)) {
        // Can it be a batchim? (ㄸ, ㅃ, ㅉ cannot be batchim)
        if (JONGSEONG.includes(jamo)) {
          return prefix + composeSyllable(parts.cho, parts.jung, jamo);
        }
        return currentText + jamo;
      }
    }

    // 3b: Syllable already has a batchim
    if (parts.jong) {
      if (CONSONANTS.has(jamo)) {
        const combinedBatchim = COMPOUND_JONGSEONG[`${parts.jong}+${jamo}`];
        if (combinedBatchim) {
          return prefix + composeSyllable(parts.cho, parts.jung, combinedBatchim);
        }
        return currentText + jamo;
      }

      if (VOWELS.has(jamo)) {
        // Split batchim! The final consonant moves to next syllable's initial
        const splitCompound = SPLIT_COMPOUND_JONGSEONG[parts.jong];
        if (splitCompound) {
          const [stayJong, moveCho] = splitCompound;
          return (
            prefix +
            composeSyllable(parts.cho, parts.jung, stayJong) +
            composeSyllable(moveCho, jamo)
          );
        }
        return (
          prefix +
          composeSyllable(parts.cho, parts.jung) +
          composeSyllable(parts.jong, jamo)
        );
      }
    }
  }

  return currentText + jamo;
}

/**
 * Removes the last typed Jamo inside a composed syllable (or deletes the trailing char).
 */
export function backspaceJamo(currentText: string): string {
  if (!currentText) return '';
  const prefix = currentText.slice(0, -1);
  const last = currentText.slice(-1);

  if (isHangulSyllable(last)) {
    const parts = unpackSyllable(last);
    if (!parts) return prefix;

    if (parts.jong) {
      const splitCompound = SPLIT_COMPOUND_JONGSEONG[parts.jong];
      if (splitCompound) {
        return prefix + composeSyllable(parts.cho, parts.jung, splitCompound[0]);
      }
      return prefix + composeSyllable(parts.cho, parts.jung);
    }

    const splitVowel = SPLIT_COMPOUND_VOWELS[parts.jung];
    if (splitVowel) {
      return prefix + composeSyllable(parts.cho, splitVowel[0]);
    }

    return prefix + parts.cho;
  }

  if (SPLIT_COMPOUND_VOWELS[last]) {
    return prefix + SPLIT_COMPOUND_VOWELS[last][0];
  }

  return prefix;
}
