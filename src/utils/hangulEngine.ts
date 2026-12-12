// Hangul Unicode Syllable Decomposition, Zhuyin hints, and 2-Beolsik Keystroke Mapping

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

const CHOSEONG_ZHUYIN: Record<string, string> = {
  'ㄱ': 'ㄍ', 'ㄲ': 'ㄍ(緊)', 'ㄴ': 'ㄋ', 'ㄷ': 'ㄉ', 'ㄸ': 'ㄉ(緊)',
  'ㄹ': 'ㄌ', 'ㅁ': 'ㄇ', 'ㅂ': 'ㄅ', 'ㅃ': 'ㄅ(緊)', 'ㅅ': 'ㄙ',
  'ㅆ': 'ㄙ(緊)', 'ㅇ': '無聲', 'ㅈ': 'ㄗ/ㄐ', 'ㅉ': 'ㄗ(緊)', 'ㅊ': 'ㄘ/ㄑ',
  'ㅋ': 'ㄎ', 'ㅌ': 'ㄊ', 'ㅍ': 'ㄆ', 'ㅎ': 'ㄏ',
};

const JUNGSEONG_ZHUYIN: Record<string, string> = {
  'ㅏ': 'ㄚ', 'ㅐ': 'ㄝ', 'ㅑ': 'ㄧㄚ', 'ㅒ': 'ㄧㄝ', 'ㅓ': 'ㄜ/ㄛ',
  'ㅔ': 'ㄝ', 'ㅕ': 'ㄧㄜ', 'ㅖ': 'ㄧㄝ', 'ㅗ': 'ㄛ', 'ㅘ': 'ㄨㄚ',
  'ㅙ': 'ㄨㄝ', 'ㅚ': 'ㄨㄟ', 'ㅛ': 'ㄧㄛ', 'ㅜ': 'ㄨ', 'ㅝ': 'ㄨㄛ',
  'ㅞ': 'ㄨㄝ', 'ㅟ': 'ㄨㄧ', 'ㅠ': 'ㄧㄨ', 'ㅡ': 'ㄜ(扁)', 'ㅢ': 'ㄜㄧ', 'ㅣ': 'ㄧ',
};

const JONGSEONG_ZHUYIN: Record<string, string> = {
  'ㄱ': '-k', 'ㄲ': '-k', 'ㄳ': '-k', 'ㄴ': '-n', 'ㄵ': '-n', 'ㄶ': '-n',
  'ㄷ': '-t', 'ㄹ': '-l', 'ㄺ': '-k', 'ㄻ': '-m', 'ㄼ': '-l', 'ㄽ': '-l',
  'ㄾ': '-l', 'ㄿ': '-p', 'ㅀ': '-l', 'ㅁ': '-m', 'ㅂ': '-p', 'ㅄ': '-p',
  'ㅅ': '-t', 'ㅆ': '-t', 'ㅇ': '-ng', 'ㅈ': '-t', 'ㅊ': '-t', 'ㅋ': '-k',
  'ㅌ': '-t', 'ㅍ': '-p', 'ㅎ': '-t',
};

export interface SyllableBreakdownItem {
  syllable: string;
  consonant: string;
  vowel: string;
  batchim?: string;
  consonantZhuyin?: string;
  vowelZhuyin?: string;
  batchimZhuyin?: string;
}

export function decomposeHangulWord(text: string): SyllableBreakdownItem[] {
  const result: SyllableBreakdownItem[] = [];
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const cIdx = Math.floor(offset / 588);
      const vIdx = Math.floor((offset % 588) / 28);
      const bIdx = offset % 28;
      const consonant = CHOSEONG[cIdx];
      const vowel = JUNGSEONG[vIdx];
      const batchim = JONGSEONG[bIdx];
      result.push({
        syllable: ch,
        consonant,
        vowel,
        ...(batchim ? { batchim } : {}),
        consonantZhuyin: CHOSEONG_ZHUYIN[consonant],
        vowelZhuyin: JUNGSEONG_ZHUYIN[vowel],
        ...(batchim ? { batchimZhuyin: JONGSEONG_ZHUYIN[batchim] } : {}),
      });
    }
  }
  return result;
}

// 2-Beolsik (두벌식) Jamo -> QWERTY keystroke decomposition
const JAMO_TO_KEY: Record<string, { qwerty: string; shift: boolean }> = {
  'ㅂ': { qwerty: 'q', shift: false },
  'ㅃ': { qwerty: 'q', shift: true },
  'ㅈ': { qwerty: 'w', shift: false },
  'ㅉ': { qwerty: 'w', shift: true },
  'ㄷ': { qwerty: 'e', shift: false },
  'ㄸ': { qwerty: 'e', shift: true },
  'ㄱ': { qwerty: 'r', shift: false },
  'ㄲ': { qwerty: 'r', shift: true },
  'ㅅ': { qwerty: 't', shift: false },
  'ㅆ': { qwerty: 't', shift: true },
  'ㅛ': { qwerty: 'y', shift: false },
  'ㅕ': { qwerty: 'u', shift: false },
  'ㅑ': { qwerty: 'i', shift: false },
  'ㅐ': { qwerty: 'o', shift: false },
  'ㅒ': { qwerty: 'o', shift: true },
  'ㅔ': { qwerty: 'p', shift: false },
  'ㅖ': { qwerty: 'p', shift: true },
  'ㅁ': { qwerty: 'a', shift: false },
  'ㄴ': { qwerty: 's', shift: false },
  'ㅇ': { qwerty: 'd', shift: false },
  'ㄹ': { qwerty: 'f', shift: false },
  'ㅎ': { qwerty: 'g', shift: false },
  'ㅗ': { qwerty: 'h', shift: false },
  'ㅓ': { qwerty: 'j', shift: false },
  'ㅏ': { qwerty: 'k', shift: false },
  'ㅣ': { qwerty: 'l', shift: false },
  'ㅋ': { qwerty: 'z', shift: false },
  'ㅌ': { qwerty: 'x', shift: false },
  'ㅊ': { qwerty: 'c', shift: false },
  'ㅍ': { qwerty: 'v', shift: false },
  'ㅠ': { qwerty: 'b', shift: false },
  'ㅜ': { qwerty: 'n', shift: false },
  'ㅡ': { qwerty: 'm', shift: false },
};

const COMPOUND_VOWEL_SPLIT: Record<string, [string, string]> = {
  'ㅘ': ['ㅗ', 'ㅏ'],
  'ㅙ': ['ㅗ', 'ㅐ'],
  'ㅚ': ['ㅗ', 'ㅣ'],
  'ㅝ': ['ㅜ', 'ㅓ'],
  'ㅞ': ['ㅜ', 'ㅔ'],
  'ㅟ': ['ㅜ', 'ㅣ'],
  'ㅢ': ['ㅡ', 'ㅣ'],
};

const COMPOUND_BATCHIM_SPLIT: Record<string, [string, string]> = {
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

export interface KeystrokeStep {
  jamo: string;
  qwerty: string;
  shift: boolean;
  charIndex: number;
}

export function hangulToJamoSequence(text: string): KeystrokeStep[] {
  const steps: KeystrokeStep[] = [];
  for (let idx = 0; idx < text.length; idx++) {
    const ch = text[idx];
    const code = ch.charCodeAt(0);

    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const cIdx = Math.floor(offset / 588);
      const vIdx = Math.floor((offset % 588) / 28);
      const bIdx = offset % 28;

      const c = CHOSEONG[cIdx];
      const v = JUNGSEONG[vIdx];
      const b = JONGSEONG[bIdx];

      const pushJamo = (j: string) => {
        const mapped = JAMO_TO_KEY[j];
        if (mapped) {
          steps.push({ jamo: j, qwerty: mapped.qwerty, shift: mapped.shift, charIndex: idx });
        }
      };

      pushJamo(c);

      if (COMPOUND_VOWEL_SPLIT[v]) {
        pushJamo(COMPOUND_VOWEL_SPLIT[v][0]);
        pushJamo(COMPOUND_VOWEL_SPLIT[v][1]);
      } else {
        pushJamo(v);
      }

      if (b) {
        if (COMPOUND_BATCHIM_SPLIT[b]) {
          pushJamo(COMPOUND_BATCHIM_SPLIT[b][0]);
          pushJamo(COMPOUND_BATCHIM_SPLIT[b][1]);
        } else {
          pushJamo(b);
        }
      }
    } else if (JAMO_TO_KEY[ch]) {
      const mapped = JAMO_TO_KEY[ch];
      steps.push({ jamo: ch, qwerty: mapped.qwerty, shift: mapped.shift, charIndex: idx });
    } else if (ch === ' ') {
      steps.push({ jamo: 'Space', qwerty: ' ', shift: false, charIndex: idx });
    } else {
      steps.push({ jamo: ch, qwerty: ch.toLowerCase(), shift: false, charIndex: idx });
    }
  }
  return steps;
}
