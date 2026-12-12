import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { UserProgress, VocabWord } from '../types';
import { VOCAB_DATABASE } from '../data/vocabData';
import { hangulToJamoSequence, KeystrokeStep } from '../utils/hangulEngine';
import { appendJamoToText, backspaceJamo, mapKeyToJamo } from '../utils/hangulIme';
import { soundFx } from '../utils/audio';
import {
  Volume2,
  RotateCcw,
  SkipForward,
  Keyboard,
  Copy,
  Check,
  Delete,
  CornerDownLeft,
  ArrowUp,
  Play,
} from 'lucide-react';

interface KoreanTypingViewProps {
  progress: UserProgress;
}

type TypingPack = 'idol' | 'gaming' | 'basic' | 'advanced' | 'sandbox';

interface TypingPrompt {
  id: string;
  hangul: string;
  meaning: string;
  romaja: string;
  zhuyin: string;
  clue: string;
}

const IDOL_SENTENCE_PROMPTS: TypingPrompt[] = [
  { id: 'ts_i1', hangul: '카리나 너무 예뻐요', meaning: 'Karina 太漂亮了', romaja: 'karina neomu yeppeoyo', zhuyin: 'ㄎㄚㄌㄧㄋㄚ ㄋㄜㄇㄨ ㄧㄝㄅㄜㄧㄛ', clue: 'IG / Weverse 直播聊天室最高頻稱讚' },
  { id: 'ts_i2', hangul: '윈터 음색 최고예요', meaning: 'Winter 音色最棒了', romaja: 'winteo eumsaek choegoyeyo', zhuyin: 'ㄨㄧㄣㄊㄜ ㄜㄇㄙㄝ克 ㄘㄨㄟㄍㄛㄧㄝㄧㄛ', clue: '稱讚 Winter 唱歌嗓音時必打' },
  { id: 'ts_i3', hangul: '오늘 라방 고마워요', meaning: '謝謝今天開直播', romaja: 'oneul rabang gomawoyo', zhuyin: 'ㄛㄋㄜㄦ ㄌㄚㄅㄤ ㄍㄛㄇㄚㄨㄛㄧㄛ', clue: '直播互動溫暖感謝語' },
  { id: 'ts_i4', hangul: '밥 꼭 챙겨 먹어요', meaning: '一定要記得好好吃飯喔', romaja: 'bap kkok chaenggyeo meogeoyo', zhuyin: 'ㄅㄚ普 ㄍㄛ克 ㄘㄝㄥㄍㄧㄜ ㄇㄜㄍㄜㄧㄛ', clue: 'Karina/Winter 直播常叮嚀粉絲的話' },
  { id: 'ts_i5', hangul: '감기 조심하세요', meaning: '請小心不要感冒', romaja: 'gamgi josimhaseyo', zhuyin: 'ㄍㄚ姆ㄍㄧ ㄗㄛㄙㄧ姆ㄏㄚㄙㄟㄧㄛ', clue: '換季問候關心必備' },
  { id: 'ts_i6', hangul: '대만에서 보고 있어요', meaning: '我正在台灣收看直播', romaja: 'daemaneseo bogo isseoyo', zhuyin: 'ㄉㄝㄇㄢㄝㄙㄜ ㄅㄛㄍㄛ ㄧㄙㄜㄧㄛ', clue: '讓偶像一眼認出台灣粉絲！' },
  { id: 'ts_i7', hangul: '대만 또 와주세요', meaning: '請再來台灣喔', romaja: 'daeman tto wajuseyo', zhuyin: 'ㄉㄝㄇㄢ ㄉㄛ ㄨㄚㄗㄨㄙㄟㄧㄛ', clue: '期待下次台灣場演唱會必打' },
  { id: 'ts_i8', hangul: '한국어 공부 중이에요', meaning: '我正在學韓文中', romaja: 'hangugeo gongbu jungieyo', zhuyin: 'ㄏㄢㄍㄨㄍㄜ ㄍㄛㄥㄅㄨ ㄗㄨㄥㄧㄝㄧㄛ', clue: '外國粉絲自我介紹神句' },
  { id: 'ts_i9', hangul: '에스파 폼 미쳤다', meaning: 'aespa 狀態神到瘋了', romaja: 'eseupa pom michyeotda', zhuyin: 'ㄝㄙㄜㄆㄚ ㄆㄛ姆 ㄇㄧㄘㄧㄜ特ㄉㄚ', clue: '舞台與顏值雙絕時必喊' },
  { id: 'ts_i10', hangul: '잘 자고 좋은 꿈 꿔요', meaning: '晚安祝你有個好夢', romaja: 'jal jago joeun kkum kkwoyo', zhuyin: 'ㄗㄚㄦ ㄗㄚㄍㄛ ㄗㄛㄜㄣ ㄍㄨ姆 ㄍㄨㄛㄧㄛ', clue: '深夜關播前溫柔道別' },
  { id: 'ts_i11', hangul: '목소리 잘 들려요', meaning: '聲音聽得很清楚', romaja: 'moksori jal deullyeoyo', zhuyin: 'ㄇㄛ克ㄙㄛㄌㄧ ㄗㄚㄦ ㄉㄜ兒ㄌㄧㄜㄧㄛ', clue: '回答偶像剛開播問「들려요?」' },
  { id: 'ts_i12', hangul: '오늘 착장 너무 찰떡', meaning: '今天穿搭超級適合你', romaja: 'oneul chakjang neomu chaltteok', zhuyin: 'ㄛㄋㄜㄦ ㄘㄚ克ㄗㄤ ㄋㄜㄇㄨ ㄘㄚㄦㄉㄜ克', clue: '「찰떡(像麻糬一樣絕配)」流行讚美' },
];

const GAMING_SENTENCE_PROMPTS: TypingPrompt[] = [
  { id: 'ts_g1', hangul: '페이커 폼 미쳤다', meaning: 'Faker 狀態神到瘋了', romaja: 'peikeo pom michyeotda', zhuyin: 'ㄆㄝㄧㄎㄜ ㄆㄛ姆 ㄇㄧㄘㄧㄜ特ㄉㄚ', clue: 'Faker 秀出極限操作時聊天室洗版名言' },
  { id: 'ts_g2', hangul: '대상혁 역시 레전드', meaning: '大相赫果然是傳奇', romaja: 'daesanghyeok yeoksi rejeondeu', zhuyin: 'ㄉㄝㄙㄤㄏㄧㄜ克 ㄧㄜ克ㄙㄧ ㄌㄝㄗㄜㄣㄉㄜ', clue: '看到神操作必打「대상혁(大相赫)」' },
  { id: 'ts_g3', hangul: '오늘 경기 화이팅', meaning: '今天比賽加油！', romaja: 'oneul gyeonggi hwaiting', zhuyin: 'ㄛㄋㄜㄦ ㄍㄧㄜㄥㄍㄧ ㄏㄨㄚㄧㄊㄧㄥ', clue: '賽前應援基本句' },
  { id: 'ts_g4', hangul: '한타 대박이다', meaning: '這波團戰太神啦', romaja: 'hanta daebagida', zhuyin: 'ㄏㄢㄊㄚ ㄉㄝㄅㄚㄍㄧㄉㄚ', clue: '5v5 會戰大獲全勝時歡呼' },
  { id: 'ts_g5', hangul: '바론 치자 가자', meaning: '開打巴龍衝啊', romaja: 'baron chija gaja', zhuyin: 'ㄅㄚㄌㄛㄣ ㄘㄧㄗㄚ ㄍㄚㄗㄚ', clue: '遊戲內語音報點常用句' },
  { id: 'ts_g6', hangul: '이거 캐리했다', meaning: '這場直接帶飛凱瑞了', romaja: 'igeo kaerihaetda', zhuyin: 'ㄧㄍㄜ ㄎㄝㄌㄧㄏㄝ特ㄉㄚ', clue: '隊友或實況主表現極神時' },
  { id: 'ts_g7', hangul: '아 까비 너무 아쉽다', meaning: '啊可惜！差一點點', romaja: 'a kkabi neomu aswipda', zhuyin: 'ㄚ ㄍㄚㄅㄧ ㄋㄜㄇㄨ ㄚㄙㄨㄧ普ㄉㄚ', clue: '沒搶到龍或差一普攻單殺時' },
  { id: 'ts_g8', hangul: '티원 우승 가자', meaning: 'T1 衝向冠軍吧！', romaja: 'tiwon useung gaja', zhuyin: 'ㄊㄧㄨㄛㄣ ㄨㄙㄥ ㄍㄚㄗㄚ', clue: '世界賽應援必備口號' },
  { id: 'ts_g9', hangul: '솔킬 각 나왔다', meaning: '單殺機會來了！', romaja: 'solkil gak nawatda', zhuyin: 'ㄙㄛㄦㄎㄧㄦ ㄍㄚ克 ㄋㄚㄨㄚ特ㄉㄚ', clue: '中路抓到對手失誤準備單殺' },
  { id: 'ts_g10', hangul: '점멸 빠졌어요', meaning: '對面閃現交掉了', romaja: 'jeommyeol ppajyeosseoyo', zhuyin: 'ㄗㄜ姆ㄇㄧㄜㄦ ㄅㄚㄗㄧㄜㄙㄜㄧㄛ', clue: '打遊戲最重要報召喚師技能資訊' },
  { id: 'ts_g11', hangul: '역전승 미쳤다 진짜', meaning: '這波逆轉勝真的太扯了', romaja: 'yeokjeonseung michyeotda jinjja', zhuyin: 'ㄧㄜ克ㄗㄜㄣㄙㄥ ㄇㄧㄘㄧㄜ特ㄉㄚ ㄗㄧㄣㄗㄚ', clue: '劣勢翻盤必刷歡呼' },
  { id: 'ts_g12', hangul: '오늘 방송 재밌어요', meaning: '今天實況好好看', romaja: 'oneul bangsong jaemisseoyo', zhuyin: 'ㄛㄋㄜㄦ ㄅㄤㄙㄛㄥ ㄗㄝㄇㄧㄙㄜㄧㄛ', clue: '收看實況鼓勵實況主' },
];

interface KeyDef {
  qwerty: string;
  normal: string;
  shift?: string;
  hand: 'left' | 'right';
}

const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { qwerty: 'q', normal: 'ㅂ', shift: 'ㅃ', hand: 'left' },
    { qwerty: 'w', normal: 'ㅈ', shift: 'ㅉ', hand: 'left' },
    { qwerty: 'e', normal: 'ㄷ', shift: 'ㄸ', hand: 'left' },
    { qwerty: 'r', normal: 'ㄱ', shift: 'ㄲ', hand: 'left' },
    { qwerty: 't', normal: 'ㅅ', shift: 'ㅆ', hand: 'left' },
    { qwerty: 'y', normal: 'ㅛ', hand: 'right' },
    { qwerty: 'u', normal: 'ㅕ', hand: 'right' },
    { qwerty: 'i', normal: 'ㅑ', hand: 'right' },
    { qwerty: 'o', normal: 'ㅐ', shift: 'ㅒ', hand: 'right' },
    { qwerty: 'p', normal: 'ㅔ', shift: 'ㅖ', hand: 'right' },
  ],
  [
    { qwerty: 'a', normal: 'ㅁ', hand: 'left' },
    { qwerty: 's', normal: 'ㄴ', hand: 'left' },
    { qwerty: 'd', normal: 'ㅇ', hand: 'left' },
    { qwerty: 'f', normal: 'ㄹ', hand: 'left' },
    { qwerty: 'g', normal: 'ㅎ', hand: 'left' },
    { qwerty: 'h', normal: 'ㅗ', hand: 'right' },
    { qwerty: 'j', normal: 'ㅓ', hand: 'right' },
    { qwerty: 'k', normal: 'ㅏ', hand: 'right' },
    { qwerty: 'l', normal: 'ㅣ', hand: 'right' },
  ],
  [
    { qwerty: 'z', normal: 'ㅋ', hand: 'left' },
    { qwerty: 'x', normal: 'ㅌ', hand: 'left' },
    { qwerty: 'c', normal: 'ㅊ', hand: 'left' },
    { qwerty: 'v', normal: 'ㅍ', hand: 'left' },
    { qwerty: 'b', normal: 'ㅠ', hand: 'right' },
    { qwerty: 'n', normal: 'ㅜ', hand: 'right' },
    { qwerty: 'm', normal: 'ㅡ', hand: 'right' },
  ],
];

function wordToPrompt(w: VocabWord): TypingPrompt {
  return {
    id: w.id,
    hangul: w.hangul,
    meaning: w.meaning,
    romaja: w.romaja,
    zhuyin: w.zhuyin,
    clue: w.cognateClue,
  };
}

function hasShiftOrComplexHangul(text: string): boolean {
  if (/[ㅃㅉㄸㄲㅆㅒㅖ]/.test(text)) return true;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const off = code - 0xac00;
      const cIdx = Math.floor(off / 588);
      const vIdx = Math.floor((off % 588) / 28);
      const bIdx = off % 28;
      // Double initials (1,4,8,10,13), shifted vowels (3,7), compound batchim
      if ([1, 4, 8, 10, 13].includes(cIdx) || [3, 7].includes(vIdx) || [2, 3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18, 20].includes(bIdx)) {
        return true;
      }
    }
  }
  return false;
}

export const KoreanTypingView: React.FC<KoreanTypingViewProps> = ({ progress }) => {
  const [pack, setPack] = useState<TypingPack>('idol');
  const [builtinIme, setBuiltinIme] = useState(true);
  const [shiftActive, setShiftActive] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [copied, setCopied] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // Build prompt lists for each pack cleanly
  const promptPool: TypingPrompt[] = useMemo(() => {
    if (pack === 'sandbox') return [];
    if (pack === 'idol') {
      const singleWords = VOCAB_DATABASE.filter(
        (w) => w.category === 'idol_live' && !w.hangul.includes('?') && w.hangul.length <= 12
      )
        .slice(0, 60)
        .map(wordToPrompt);
      return [...IDOL_SENTENCE_PROMPTS, ...singleWords];
    }
    if (pack === 'gaming') {
      const singleWords = VOCAB_DATABASE.filter(
        (w) => w.category === 'gaming_live' && !w.hangul.includes('?') && w.hangul.length <= 12
      )
        .slice(0, 60)
        .map(wordToPrompt);
      return [...GAMING_SENTENCE_PROMPTS, ...singleWords];
    }
    if (pack === 'advanced') {
      return VOCAB_DATABASE.filter(
        (w) => w.hangul.length >= 2 && w.hangul.length <= 8 && !w.hangul.includes('?') && hasShiftOrComplexHangul(w.hangul)
      )
        .slice(0, 120)
        .map(wordToPrompt);
    }
    // basic
    return VOCAB_DATABASE.filter(
      (w) => (w.difficulty === 1 || !w.difficulty) && w.hangul.length >= 2 && w.hangul.length <= 6 && !w.hangul.includes(' ') && !w.hangul.includes('?')
    )
      .slice(0, 120)
      .map(wordToPrompt);
  }, [pack]);

  const currentPrompt: TypingPrompt | undefined = promptPool[promptIndex % Math.max(1, promptPool.length)];

  // Reset input on pack or prompt change
  const goToNextPrompt = useCallback((speakNext = false) => {
    setTypedText('');
    setJustCompleted(false);
    setShiftActive(false);
    setPromptIndex((prev) => {
      const nextIdx = (prev + 1) % Math.max(1, promptPool.length);
      if (speakNext && promptPool[nextIdx]) {
        setTimeout(() => soundFx.speakKorean(promptPool[nextIdx].hangul, progress.settings.audioSpeed), 120);
      }
      return nextIdx;
    });
    inputRef.current?.focus();
  }, [promptPool, progress.settings.audioSpeed]);

  useEffect(() => {
    setPromptIndex(0);
    setTypedText('');
    setJustCompleted(false);
    setShiftActive(false);
    inputRef.current?.focus();
  }, [pack]);

  // Compute target & typed jamo steps to find the exact next expected keystroke
  const targetSteps: KeystrokeStep[] = useMemo(() => {
    if (!currentPrompt) return [];
    return hangulToJamoSequence(currentPrompt.hangul);
  }, [currentPrompt]);

  const typedSteps: KeystrokeStep[] = useMemo(() => {
    return hangulToJamoSequence(typedText);
  }, [typedText]);

  const matchedStepCount = useMemo(() => {
    let i = 0;
    while (i < typedSteps.length && i < targetSteps.length) {
      if (typedSteps[i].jamo === targetSteps[i].jamo) {
        i++;
      } else {
        break;
      }
    }
    return i;
  }, [typedSteps, targetSteps]);

  const hasMismatch = typedSteps.length > matchedStepCount;
  const nextExpectedStep: KeystrokeStep | null =
    !hasMismatch && matchedStepCount < targetSteps.length ? targetSteps[matchedStepCount] : null;

  // Check completion
  useEffect(() => {
    if (pack === 'sandbox' || !currentPrompt || justCompleted) return;
    if (typedText === currentPrompt.hangul) {
      setJustCompleted(true);
      setCompletedCount((c) => c + 1);
      setStreak((s) => s + 1);
      soundFx.playShortMastered();
      soundFx.speakKorean(currentPrompt.hangul, progress.settings.audioSpeed);

      if (startTime) {
        const elapsedMin = Math.max(0.05, (Date.now() - startTime) / 60000);
        const estimatedChars = Math.max(1, totalKeystrokes / 2.2);
        setWpm(Math.round(estimatedChars / elapsedMin));
      }

      const timer = setTimeout(() => {
        goToNextPrompt(false);
      }, 950);
      return () => clearTimeout(timer);
    }
  }, [typedText, currentPrompt, pack, justCompleted, goToNextPrompt, progress.settings.audioSpeed, startTime, totalKeystrokes]);

  const processJamoInput = useCallback((jamo: string) => {
    if (justCompleted) return;
    if (!startTime) setStartTime(Date.now());

    setTypedText((prev) => {
      const next = appendJamoToText(prev, jamo);
      // Track accuracy
      if (pack !== 'sandbox' && currentPrompt) {
        const expected = hangulToJamoSequence(currentPrompt.hangul);
        const nextSteps = hangulToJamoSequence(next);
        const lastIdx = nextSteps.length - 1;
        setTotalKeystrokes((t) => t + 1);
        if (lastIdx >= 0 && lastIdx < expected.length && nextSteps[lastIdx].jamo === expected[lastIdx].jamo) {
          setCorrectKeystrokes((c) => c + 1);
        }
      }
      return next;
    });
    soundFx.playTap();
  }, [justCompleted, startTime, pack, currentPrompt]);

  const handleVirtualBackspace = useCallback(() => {
    if (justCompleted) return;
    setTypedText((prev) => backspaceJamo(prev));
  }, [justCompleted]);

  const handleVirtualSpace = useCallback(() => {
    if (justCompleted) return;
    setTypedText((prev) => prev + ' ');
  }, [justCompleted]);

  // Keyboard handler on input for seamless QWERTY -> Hangul 2-beolsik composition
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!builtinIme) return;

    // Allow browser shortcuts (Ctrl/Cmd+C, V, A, etc.) and OS IME composition
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing || e.key === 'Process') {
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      handleVirtualBackspace();
      return;
    }

    if (e.key === ' ') {
      e.preventDefault();
      handleVirtualSpace();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (pack === 'sandbox' && typedText.trim()) {
        soundFx.speakKorean(typedText.trim(), progress.settings.audioSpeed);
      } else if (pack !== 'sandbox') {
        goToNextPrompt(true);
      }
      return;
    }

    if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
      const jamo = mapKeyToJamo(e.key, e.shiftKey || shiftActive);
      if (jamo) {
        e.preventDefault();
        processJamoInput(jamo);
        if (shiftActive) setShiftActive(false);
      }
    }
  };

  // Fallback for native OS Korean IME or mobile soft keyboard direct input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (builtinIme) {
      // Only accept changes if not pure ASCII (e.g. user used OS Korean IME / mobile Korean keyboard)
      const val = e.target.value;
      if (!/[a-zA-Z]$/.test(val)) {
        if (!startTime && val.length > 0) setStartTime(Date.now());
        setTypedText(val);
      }
    } else {
      if (!startTime && e.target.value.length > 0) setStartTime(Date.now());
      setTypedText(e.target.value);
    }
  };

  const handleCopySandbox = () => {
    if (!typedText.trim()) return;
    navigator.clipboard?.writeText(typedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const accuracy = totalKeystrokes > 0 ? Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)) : 100;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Pack Selector & Stats Strip */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-rose-600 shrink-0" />
              <span>韓文打字練習室 (兩段式鍵盤 두벌식)</span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              免切換系統輸入法，直接用英文鍵盤就能練習打出 Karina、Winter 與 Faker 直播留言
            </p>
          </div>

          {/* Live Telemetry Counters */}
          <div className="flex items-center gap-4 text-xs sm:text-sm text-stone-600 tabular-nums shrink-0">
            <div>
              <span className="text-stone-400">完成 </span>
              <span className="font-bold text-stone-900">{completedCount}</span>
            </div>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <div>
              <span className="text-stone-400">速度 </span>
              <span className="font-bold text-indigo-700">{wpm} 字/分</span>
            </div>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <div>
              <span className="text-stone-400">正確率 </span>
              <span className="font-bold text-emerald-700">{accuracy}%</span>
            </div>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <div>
              <span className="text-stone-400">連對 </span>
              <span className="font-bold text-rose-600">{streak}</span>
            </div>
          </div>
        </div>

        {/* Mode Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-xl">
            {(
              [
                { id: 'idol', label: '偶像直播應援' },
                { id: 'gaming', label: '電競實況聊天' },
                { id: 'basic', label: '常用基礎單字' },
                { id: 'advanced', label: '雙子音與收音' },
                { id: 'sandbox', label: '自由打字草稿' },
              ] as { id: TypingPack; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPack(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  pack === tab.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBuiltinIme((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              builtinIme
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
          >
            {builtinIme ? '內建英文轉韓文：開啟' : '系統韓文輸入法模式'}
          </button>
        </div>
      </div>

      {/* Interactive Typing Stage */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-5">
        {pack !== 'sandbox' && currentPrompt ? (
          <>
            {/* Metadata & Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-stone-700">
                  題目 {(promptIndex % promptPool.length) + 1} / {promptPool.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentPrompt.clue}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => soundFx.speakKorean(currentPrompt.hangul, progress.settings.audioSpeed)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>聽發音</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToNextPrompt(false)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>跳過</span>
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Target Word Display with Per-Character Highlight */}
            <div className="text-center space-y-2 py-2">
              <div className="text-3xl sm:text-5xl font-black tracking-wide leading-tight flex flex-wrap items-center justify-center gap-x-1">
                {Array.from(currentPrompt.hangul).map((ch, idx) => {
                  const typedChar = typedText[idx];
                  let cls = 'text-stone-300';
                  if (typedChar === ch) {
                    cls = 'text-emerald-600';
                  } else if (typedChar !== undefined && typedChar !== ch) {
                    // Check if user is still mid-composition on this character
                    const isActiveComposing = idx === typedText.length - 1 && !hasMismatch;
                    cls = isActiveComposing ? 'text-indigo-600 underline decoration-2 underline-offset-8' : 'text-rose-600 underline decoration-2 underline-offset-8';
                  } else if (idx === typedText.length) {
                    cls = 'text-stone-900 underline decoration-stone-300 decoration-2 underline-offset-8';
                  }
                  return (
                    <span key={idx} className={ch === ' ' ? 'w-3' : cls}>
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  );
                })}
              </div>

              <div className="text-base sm:text-lg font-bold text-stone-800 pt-1">
                {currentPrompt.meaning}
              </div>
              <div className="text-xs sm:text-sm text-stone-500 font-mono">
                [{currentPrompt.romaja}] · {currentPrompt.zhuyin}
              </div>
            </div>
          </>
        ) : (
          /* Sandbox Header */
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <div>
              自由輸入想發送給 Karina、Winter 或 Faker 直播聊天室的韓文訊息，完成後可直接試聽或複製
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => typedText.trim() && soundFx.speakKorean(typedText, progress.settings.audioSpeed)}
                disabled={!typedText.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-rose-600" />
                <span>朗讀輸入內容</span>
              </button>
              <button
                type="button"
                onClick={handleCopySandbox}
                disabled={!typedText.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '已複製' : '複製韓文'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Live Input Field */}
        <div className="max-w-2xl mx-auto space-y-2.5">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={typedText}
              onKeyDown={handleKeyDown}
              onChange={handleInputChange}
              placeholder={
                builtinIme
                  ? '直接敲英文鍵盤 (例如 r + k = 가) 或點擊下方韓文鍵盤...'
                  : '請切換至電腦韓文輸入法後直接打字...'
              }
              aria-label="韓文打字輸入框"
              className={`w-full px-4 py-3.5 pr-12 rounded-xl border text-center text-xl sm:text-2xl font-bold tracking-wide focus:outline-none transition-colors ${
                justCompleted
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : hasMismatch
                  ? 'border-rose-400 bg-rose-50/40 text-rose-900'
                  : 'border-stone-300 bg-stone-50 text-stone-900 focus:border-indigo-500 focus:bg-white'
              }`}
            />
            {typedText && (
              <button
                type="button"
                onClick={() => {
                  setTypedText('');
                  inputRef.current?.focus();
                }}
                title="清空重打"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/70 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Next Key Guidance Strip */}
          {pack !== 'sandbox' && (
            <div className="flex items-center justify-center min-h-[28px] text-xs font-medium">
              {justCompleted ? (
                <span className="text-emerald-700 font-bold">完成拼字，準備進入下一題</span>
              ) : hasMismatch ? (
                <span className="text-rose-600 font-semibold">
                  有拼錯字母喔，請按 Backspace 修改一下
                </span>
              ) : nextExpectedStep ? (
                <div className="flex items-center gap-2 text-stone-600">
                  <span>下一鍵：</span>
                  {nextExpectedStep.shift && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                      Shift +
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded bg-indigo-600 text-white font-bold font-mono">
                    {nextExpectedStep.qwerty === ' '
                      ? '空白鍵 Space'
                      : `${nextExpectedStep.qwerty.toUpperCase()} (${nextExpectedStep.jamo})`}
                  </span>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Interactive 2-Beolsik (두벌식) Virtual Keyboard */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3 sm:p-5 space-y-2.5 select-none">
        <div className="flex items-center justify-between text-xs text-stone-500 px-1 pb-1">
          <span>標準韓文兩段式鍵盤 (두벌식) · 可用實體英文鍵盤或直接點擊按鍵</span>
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-indigo-700 font-medium">左手：子音 (14+5)</span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-700 font-medium">右手：母音 (10+11)</span>
          </div>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="flex items-center justify-center gap-1 sm:gap-1.5"
            >
              {rowIdx === 2 && (
                <button
                  type="button"
                  onClick={() => setShiftActive((s) => !s)}
                  className={`h-12 sm:h-14 px-2.5 sm:px-4 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                    shiftActive || nextExpectedStep?.shift
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                      : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Shift</span>
                </button>
              )}

              {row.map((keyDef) => {
                const isTargetKey =
                  nextExpectedStep !== null &&
                  nextExpectedStep.qwerty === keyDef.qwerty;
                const displayShift = shiftActive || (isTargetKey && nextExpectedStep?.shift);
                const activeChar = displayShift && keyDef.shift ? keyDef.shift : keyDef.normal;

                return (
                  <button
                    key={keyDef.qwerty}
                    type="button"
                    onClick={() => {
                      processJamoInput(activeChar);
                      if (shiftActive) setShiftActive(false);
                      inputRef.current?.focus();
                    }}
                    className={`relative flex-1 max-w-[68px] h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer ${
                      isTargetKey
                        ? 'bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-300 shadow-md -translate-y-0.5'
                        : keyDef.hand === 'left'
                        ? 'bg-slate-50 hover:bg-indigo-50 text-stone-900 border-stone-200'
                        : 'bg-rose-50/40 hover:bg-rose-50 text-stone-900 border-stone-200'
                    }`}
                  >
                    {/* Top-right shifted character */}
                    {keyDef.shift && (
                      <span
                        className={`absolute top-1 right-1.5 text-[9px] sm:text-[10px] font-bold ${
                          isTargetKey ? 'text-amber-200' : 'text-stone-400'
                        }`}
                      >
                        {keyDef.shift}
                      </span>
                    )}

                    {/* Main Hangul Jamo */}
                    <span className="text-base sm:text-lg font-extrabold leading-none">
                      {activeChar}
                    </span>

                    {/* Bottom-left QWERTY reference */}
                    <span
                      className={`text-[9px] sm:text-[10px] font-mono uppercase mt-1 leading-none ${
                        isTargetKey ? 'text-indigo-100' : 'text-stone-400'
                      }`}
                    >
                      {keyDef.qwerty}
                    </span>
                  </button>
                );
              })}

              {rowIdx === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    handleVirtualBackspace();
                    inputRef.current?.focus();
                  }}
                  aria-label="刪除上一個字母"
                  className="h-12 sm:h-14 px-2.5 sm:px-4 rounded-xl border bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200 text-xs font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <Delete className="w-4 h-4" />
                  <span className="hidden sm:inline">退格</span>
                </button>
              )}
            </div>
          ))}

          {/* Bottom Space & Action Row */}
          <div className="flex items-center justify-center gap-2 pt-0.5 max-w-xl mx-auto">
            <button
              type="button"
              onClick={() => {
                handleVirtualSpace();
                inputRef.current?.focus();
              }}
              className={`flex-1 h-11 rounded-xl border text-xs font-semibold transition-all active:scale-98 cursor-pointer ${
                nextExpectedStep?.qwerty === ' '
                  ? 'bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-300'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
              }`}
            >
              空白鍵 Space
            </button>

            <button
              type="button"
              onClick={() => {
                if (pack === 'sandbox' && typedText.trim()) {
                  soundFx.speakKorean(typedText.trim(), progress.settings.audioSpeed);
                } else if (pack !== 'sandbox') {
                  goToNextPrompt(true);
                }
                inputRef.current?.focus();
              }}
              className="h-11 px-4 sm:px-6 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
              <span>{pack === 'sandbox' ? '朗讀' : '下一題'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
