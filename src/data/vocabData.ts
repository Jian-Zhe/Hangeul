import { VocabWord, VocabCategory } from '../types';
import compactEntries from './vocabCompact.json';
import vocabExamples from './vocabExamples.json';

type CompactVocabTuple = [
  string, // id
  string, // hangul
  string, // meaning
  string, // romaja
  string, // zhuyin
  VocabCategory, // category
  string, // cognateClue
  string, // hanja
  number  // difficulty
];

const examplesRecord = vocabExamples as Record<string, { hangul: string; translation: string }>;

export const VOCAB_DATABASE: VocabWord[] = (compactEntries as CompactVocabTuple[]).map(
  ([id, hangul, meaning, romaja, zhuyin, category, cognateClue, hanja, difficulty]) => ({
    id,
    hangul,
    meaning,
    romaja,
    zhuyin,
    category,
    cognateClue,
    ...(hanja ? { hanja } : {}),
    difficulty: (difficulty === 1 || difficulty === 2 || difficulty === 3 ? difficulty : 1) as 1 | 2 | 3,
    ...(examplesRecord[id] ? { exampleSentence: examplesRecord[id] } : {}),
  })
);

export const VOCAB_CATEGORY_META: Record<
  string,
  { label: string; badgeColor: string; desc: string }
> = {
  idol_live: {
    label: '偶像直播・Karina / Winter',
    badgeColor: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300',
    desc: 'aespa、Bubble、IG/Weverse 直播高頻互動語、穿搭妝髮與追星流行語',
  },
  gaming_live: {
    label: '電競實況・Faker / T1 / LoL',
    badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-300',
    desc: '英雄聯盟 LCK 術語、Faker 實況報點、Chzzk/Twitch 聊天室縮寫與反應詞',
  },
  daily_greeting: {
    label: '生活問候禮貌用語',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    desc: '初次見面、日常問候、道別與致謝道歉核心必備句',
  },
  daily_phrase: {
    label: '高頻生活應答短句',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    desc: '口頭禪、心情反應、問價點餐與實況常聽到的自然口語短句',
  },
  travel_shopping: {
    label: '旅遊・交通・購物',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    desc: '地鐵轉乘、結帳退稅、機場飯店與超商咖啡廳必備單字',
  },
  food_dining: {
    label: '韓國美食・餐飲料理',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
    desc: '烤五花肉、泡菜鍋、辣炒年糕、宵夜外送與咖啡甜點全收錄',
  },
  taiwanese_cognate: {
    label: '台語/閩南語超像同源詞',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
    desc: '利用台語音韻直覺推敲，秒記發音與字義',
  },
  mandarin_cognate: {
    label: '中文/華語漢字同源詞',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
    desc: '漢字音同源詞，對應漢字即可直覺聯想字面意義',
  },
  loanword: {
    label: '外來語借詞 (英/日/葡)',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
    desc: '從英文或外語音譯過來的現代生活、科技與流行文化單字',
  },
  core_verb_adj: {
    label: '必備核心動詞與形容詞',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
    desc: '生活高頻動作、情緒描述與口感形容詞，聽懂直播句子的核心骨架',
  },
  daily_basic: {
    label: '生活基礎核心詞彙 (TOPIK/延世)',
    badgeColor: 'bg-stone-100 text-stone-800 border-stone-300',
    desc: '精選韓語基礎至進階高頻日常名詞、時間副詞與現代生活常用字',
  },
};
