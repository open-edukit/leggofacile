/**
 * LeggoFacile — Italian Phonetic Equivalence, Number Expansion & Anti-Fatigue Story Chunker
 */

const UNITS = [
  "zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove",
  "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici",
  "diciassette", "diciotto", "diciannove"
];

const TENS = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];

const ORDINALS = {
  "1°": "primo", "1ª": "prima", "2°": "secondo", "2ª": "seconda",
  "3°": "terzo", "3ª": "terza", "4°": "quarto", "4ª": "quarta",
  "5°": "quinto", "5ª": "quinta"
};

export function numberToItalianWords(token) {
  const raw = String(token || "").trim().toLowerCase();
  if (ORDINALS[raw]) return [ORDINALS[raw]];
  if (!/^\d{1,3}$/.test(raw)) return [];

  const n = parseInt(raw, 10);
  if (Number.isNaN(n) || n < 0 || n > 999) return [];
  if (n < 20) return n === 1 ? ["uno", "un", "una"] : [UNITS[n]];

  function under100(val) {
    if (val < 20) return UNITS[val];
    const t = Math.floor(val / 10);
    const u = val % 10;
    let base = TENS[t];
    if (u === 1 || u === 8) base = base.slice(0, -1);
    const unitWord = u === 0 ? "" : u === 3 ? "tré" : UNITS[u];
    return base + unitWord;
  }

  if (n < 100) {
    const w = under100(n);
    return [w, w.replace("é", "e")];
  }

  const h = Math.floor(n / 100);
  const rem = n % 100;
  let prefix = h === 1 ? "cento" : UNITS[h] + "cento";
  if (rem >= 80 && rem < 90) prefix = prefix.slice(0, -1);
  const full = rem === 0 ? prefix : prefix + under100(rem);
  return [full, full.replace("é", "e")];
}

/**
 * Produces a canonical Italian phonetic skeleton so WebSpeech orthographic confusions
 * (e.g. "cuore" vs "quore", "c'era" vs "cera", "scienza" vs "scenza", silent "h")
 * match cleanly while still preserving double consonants ("gatto" != "gato").
 */
export function normalizeItalianPhonetics(word) {
  if (!word) return "";
  let s = String(word)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");

  if (!s) return "";

  // Silent initial 'h' (ho, ha, hai, hanno)
  s = s.replace(/^h/, "");
  // 'scie' -> 'sce' (scienza / scenza have identical Italian pronunciation)
  s = s.replace(/scie/g, "sce");
  // 'cie' / 'gie' after consonant -> 'ce' / 'ge' (arancie/arance, provincie/province)
  s = s.replace(/([lmnr])cie/g, "$1ce").replace(/([lmnr])gie/g, "$1ge");
  // 'qu' + vowel and 'cu' + vowel share /kw/ sound in WebSpeech transcripts
  s = s.replace(/qu([aeiou])/g, "kw$1").replace(/cu([aeio])/g, "kw$1");
  // 'ch' / 'gh' before e/i -> hard k / g
  s = s.replace(/ch([ei])/g, "k$1").replace(/gh([ei])/g, "g$1");
  // Hard 'c' before a/o/u or consonant -> 'k'
  s = s.replace(/cc([aou])/g, "kk$1").replace(/c([aoulr])/g, "k$1");

  return s;
}

/**
 * Splits a long story or textbook passage into bite-sized stages (~28 words / 2-3 sentences)
 * so children with DSA or ADHD can read one calm card at a time without visual fatigue.
 */
export function splitIntoReadingStages(text, maxWordsPerStage = 28) {
  const clean = String(text || "").trim();
  if (!clean) return [];

  // Split by sentence punctuation or paragraph breaks while keeping punctuation attached
  const sentences = clean
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    const words = clean.split(/\s+/);
    if (words.length <= maxWordsPerStage + 8) return [clean];
    const chunks = [];
    for (let i = 0; i < words.length; i += maxWordsPerStage) {
      chunks.push(words.slice(i, i + maxWordsPerStage).join(" "));
    }
    return chunks;
  }

  const stages = [];
  let current = [];
  let currentWordCount = 0;

  for (const sent of sentences) {
    const wc = sent.split(/\s+/).filter(Boolean).length;
    if (currentWordCount > 0 && currentWordCount + wc > maxWordsPerStage) {
      stages.push(current.join("\n"));
      current = [sent];
      currentWordCount = wc;
    } else {
      current.push(sent);
      currentWordCount += wc;
    }
  }
  if (current.length > 0) {
    stages.push(current.join("\n"));
  }
  return stages;
}
