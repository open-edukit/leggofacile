import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLevenshteinDistance, calculateWordSimilarity, verifyFullWordSpeech } from '../src/speech.js';

test('Levenshtein distance & word similarity', () => {
  assert.equal(computeLevenshteinDistance('gatto', 'gatto'), 0);
  assert.equal(computeLevenshteinDistance('gatto', 'gattoh'), 1);
  assert.equal(calculateWordSimilarity('gatto', 'gatto'), 1.0);
  assert.ok(calculateWordSimilarity('gatto', 'gato') >= 0.8);
});

test('verifyFullWordSpeech - Exact matches', () => {
  const res = verifyFullWordSpeech('gatto', 'gatto');
  assert.equal(res.isMatch, true);
  assert.equal(res.heardWord, 'gatto');
});

test('verifyFullWordSpeech - Prevents single syllable false-advance', () => {
  // If child says only "gat" for "gatto"
  const res = verifyFullWordSpeech('gat', 'gatto');
  assert.equal(res.isMatch, false);
  assert.equal(res.reason, 'partial_syllable');

  // If child says only "scuo" for "scuola"
  const res2 = verifyFullWordSpeech('scuo', 'scuola');
  assert.equal(res2.isMatch, false);
  assert.equal(res2.reason, 'partial_syllable');
});

test('verifyFullWordSpeech - Strictly rejects missing double consonants (logopedic rigor)', () => {
  // Child says "gato" (single t) instead of "gatto"
  const res = verifyFullWordSpeech('gato', 'gatto');
  assert.equal(res.isMatch, false);

  // Child says "bala" instead of "palla"
  const res2 = verifyFullWordSpeech('pala', 'palla');
  assert.equal(res2.isMatch, false);

  // Still accepts correct target within spoken sentence
  const res3 = verifyFullWordSpeech('ho detto albero', 'albero');
  assert.equal(res3.isMatch, true);
});

test('verifyFullWordSpeech - Handles Italian accents and single-letter words', () => {
  // Single letter words like "è" / "e"
  assert.equal(verifyFullWordSpeech('e', 'è').isMatch, true);
  assert.equal(verifyFullWordSpeech('è', 'e').isMatch, true);
  assert.equal(verifyFullWordSpeech('a', 'a').isMatch, true);

  // Truncated / accented words: "perché" vs "perchè" / "perche"
  assert.equal(verifyFullWordSpeech('perche', 'perché').isMatch, true);
  assert.equal(verifyFullWordSpeech('perché', 'perchè').isMatch, true);

  // "cos'è" vs "cosè" vs "cose"
  assert.equal(verifyFullWordSpeech("cos'è", 'cosè').isMatch, true);
  assert.equal(verifyFullWordSpeech("cos'è", 'cosa').isMatch, false);
  assert.equal(verifyFullWordSpeech('cosè', 'cosè').isMatch, true);
});

test('verifyFullWordSpeech - Accepts syllable-by-syllable reading (e.g. "gat to" for "gatto")', () => {
  const res = verifyFullWordSpeech('gat to', 'gatto');
  assert.equal(res.isMatch, true);

  const res2 = verifyFullWordSpeech('fe sta', 'festa');
  assert.equal(res2.isMatch, true);
});

test('verifyFullWordSpeech - Handles Italian homophones and silent-H (ho vs o, ha vs a)', () => {
  // Child reads 'ho' as 'o' or WebSpeech returns 'o' / 'oh' / 'ho'
  assert.equal(verifyFullWordSpeech('o', 'ho').isMatch, true);
  assert.equal(verifyFullWordSpeech('oh', 'ho').isMatch, true);
  assert.equal(verifyFullWordSpeech('ho', 'ho').isMatch, true);
  assert.equal(verifyFullWordSpeech('ho', 'o').isMatch, true);

  // 'ha' vs 'a' / 'ah'
  assert.equal(verifyFullWordSpeech('a', 'ha').isMatch, true);
  assert.equal(verifyFullWordSpeech('ah', 'ha').isMatch, true);
  assert.equal(verifyFullWordSpeech('ha', 'ha').isMatch, true);

  // 'hai' vs 'ai'
  assert.equal(verifyFullWordSpeech('ai', 'hai').isMatch, true);
  assert.equal(verifyFullWordSpeech('hai', 'hai').isMatch, true);

  // 'hanno' vs 'anno'
  assert.equal(verifyFullWordSpeech('anno', 'hanno').isMatch, true);
  assert.equal(verifyFullWordSpeech('hanno', 'anno').isMatch, true);
});

test('verifyFullWordSpeech - Handles elisions with apostrophes (e.g. l\'indomani, l\'albero, c\'era, un\'ora)', () => {
  // Spoken as l'indomani or lindomani or separate tokens
  assert.equal(verifyFullWordSpeech("l'indomani", "l'indomani").isMatch, true);
  assert.equal(verifyFullWordSpeech("lindomani", "l'indomani").isMatch, true);
  assert.equal(verifyFullWordSpeech("l indomani", "l'indomani").isMatch, true);
  assert.equal(verifyFullWordSpeech("indomani", "l'indomani").isMatch, true);

  // Spoken as l'albero or lalbero or albero
  assert.equal(verifyFullWordSpeech("l'albero", "l'albero").isMatch, true);
  assert.equal(verifyFullWordSpeech("lalbero", "l'albero").isMatch, true);
  assert.equal(verifyFullWordSpeech("albero", "l'albero").isMatch, true);

  // Spoken as c'era or cera
  assert.equal(verifyFullWordSpeech("c'era", "c'era").isMatch, true);
  assert.equal(verifyFullWordSpeech("cera", "c'era").isMatch, true);

  // Spoken as un'ora or unora
  assert.equal(verifyFullWordSpeech("un'ora", "un'ora").isMatch, true);
  assert.equal(verifyFullWordSpeech("unora", "un'ora").isMatch, true);
});

test('verifyFullWordSpeech - Handles digits and number transcriptions (e.g. "1" for "uno", "2" for "due")', () => {
  // WebSpeech API transcribing spoken "uno" as "1" or "1."
  assert.equal(verifyFullWordSpeech('1', 'uno').isMatch, true);
  assert.equal(verifyFullWordSpeech('1', 'uno').heardWord, 'uno');
  assert.equal(verifyFullWordSpeech('2', 'due').isMatch, true);
  assert.equal(verifyFullWordSpeech('3', 'tre').isMatch, true);
  assert.equal(verifyFullWordSpeech('ho detto 1', 'uno').isMatch, true);
  assert.equal(verifyFullWordSpeech('10', 'dieci').isMatch, true);
});

test('verifyFullWordSpeech - Rejects completely wrong words', () => {
  const res = verifyFullWordSpeech('casa', 'gatto');
  assert.equal(res.isMatch, false);
  assert.equal(res.reason, 'wrong_word');
});



