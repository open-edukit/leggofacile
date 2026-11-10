# 📝 Changelog LeggoFacile

## [2.1.6] - 2026-11-10

### Fixed
- **Riconoscimento Numeri e Cifre Trascritte da WebSpeech (es. "1" per "uno")**:
  - Quando il bambino legge parole numeriche come "uno", il motore WebSpeech trascrive sovente la cifra araba `"1"` invece della forma per esteso.
  - Introdotto mapping automatico delle cifre numeriche trascritti nei corrispettivi lemmi italiani (`1` -> `uno`, `2` -> `due`, ecc.) in `verifyFullWordSpeech()`, sbloccando l'avanzamento corretto.
- **Suite di Test**:
  - Aggiunti test per la trascrizione in cifre di numeri italiani in `test/speech.test.js`.

## [2.1.5] - 2026-10-25

### Fixed
- **Unificazione Parole con Elisione e Prefisso (`l'indomani`, `un'ora`, `c'era`, `d'oro`)**:
  - Risolto lo split anomalo delle parole con elisione in lettere isolate (es. `"L"` + `"indomani"`): ora vengono riconosciute e mantenute come un'unica entità lessicale naturale (`"L'indomani"`).
  - La sillabazione fonetica integrata segmenta fluidamente la parola intera (`l'in-do-ma-ni`, `l'al-be-ro`, `un'-o-ra`, `c'e-ra`) eliminando il blocco sulla singola consonante d'articolo `"L"`.
  - La verifica vocale WebSpeech accetta con successo sia la pronuncia legata (`l'indomani`, `lindomani`), sia la pronuncia scandita (`l indomani`), sia la variante fonetica isolata (`indomani`).
- **Suite di Test**:
  - Aggiunti test di tokenizzazione per elisioni in `test/syllables.test.js`.
  - Aggiunti test di riconoscimento vocale per parole con apostrofo in `test/speech.test.js`.

## [2.1.4] - 2026-10-12

### Fixed
- **Supporto Omofoni e 'H' Muta Italiana (`ho`, `ha`, `hai`, `hanno`)**:
  - Risolto il mancato riconoscimento della parola `ho` quando letta correttamente con il solo fonema `/o/`.
  - Mappati gli omofoni italiani a 'h' muta (`ho` ⇄ `o`/`oh`, `ha` ⇄ `a`/`ah`, `hai` ⇄ `ai`, `hanno` ⇄ `anno`) in `verifyFullWordSpeech()`.
- **Prevenzione Avanzamento Multiplo / Salto di 2-3 Parole**:
  - Introdotto abort immediato del buffer audio (`recognition.abort()`) su `resetBuffer()` al cambio parola.
  - Svuotamento e azzeramento del transcript su conferma parola (`triggerSuccessAdvance`).
  - Aggiunta finestra temporale di guardia (400ms) all'inizio di ciascuna nuova parola per scartare transcript residui della parola precedente e calibrazione della transizione visiva a 650ms.
- **Disattivazione Automatica Auto-Ascolto a Fine Storia**:
  - Al completamento della lettura dell'intero brano, l'auto-ascolto vocale si spegne immediatamente (`speech.stop()`), impostando il flag `isStoryCompleted = true`.
  - Neutralizzate le pernacchie/segnalazioni di errore involontarie durante la schermata riassuntiva dei trofei o mentre si parla e si festeggia a storia ultimata.
- **Suite di Test**:
  - Aggiunti test unitari specifici per omofoni italiani e gestione 'h' muta in `test/speech.test.js`.

## [2.1.3] - 2026-10-08

### Security & Hardening
- **Bonifica CodeQL e Sanitizzazione DOM**:
  - Risolto alert CodeQL su `hintBox.innerHTML` implementando manipolazione sicura dell'albero DOM (`textContent` e `document.createElement`).
  - Bonificati tutti i template literal non sanitizzati in `openProfileModal()` e `renderLogopedistaDashboard()`, eliminando ogni vettore di Stored/DOM-based XSS dai profili o dal registro errori.
- **Protezione da Formula / CSV Injection**:
  - La funzione di esportazione `exportCSV()` in `src/storage.js` neutralizza attacchi di spreadsheet injection su fogli di calcolo Excel/Calc sanitizzando i prefissi `=, +, -, @, \t, \r` con l'apostrofo `'`, effettuando l'escape dei doppi apici `""` e aggiungendo il Byte Order Mark UTF-8 (`\uFEFF`).
- **Mitigazione DoS & Input Flooding**:
  - Aggiunto `maxlength="15000"` su `#storyTextInput` per evitare freeze da parsing regex di brani anomali.
  - Aggiunto `maxlength="30"` su `#newProfileNameInput`.
- **Pipeline di Versioning & Release**:
  - Introdotto `package.json` con script nativi (`npm test`, `npm run version:check`, `npm run version:bump`).
  - Introdotta pipeline `scripts/bump-version.js` per garantire la sincronizzazione atomica tra codice (`index.html`), documentazione (`README.md`, `docs/changelog.md`) e repository (`git tag`).

## [2.1.2] - 2026-10-07

### Added & Improved
- **Uniformazione Globale dei Font (CSS Variables)**: rimossi tutti i font hardcoded; ogni elemento (sillabe, nastro, titoli, pulsanti, dialoghi) eredita e applica coerentemente il font selezionato dall'utente (`Lexend`, `OpenDyslexic`, `Fredoka`).
- **Accessibilità Semantica & Screen Reader (ARIA)**:
  - `role="status"` e `aria-live="polite"` su transcript vocale e feedback toast.
  - `aria-label` descrittivi su tutti i controlli iconici e su ciascun badge sillabico.
- **Touch Targets Ergonomici**: ingranditi i comandi di navigazione a 44x44px (`min-h-[44px]`).
- **Navigazione da Tastiera & Focus Rings**:
  - `focus-visible` ad alto contrasto per navigazione da tastiera e switch.
  - Scorciatoie rapide: `Freccia Destra` (prossima parola), `Freccia Sinistra` (parola precedente), `Barra Spaziatrice` (ascolta TTS).
- **Riduzione Movimento**: supporto a `@media (prefers-reduced-motion: reduce)`.

## [2.1.1] - 2026-10-07


### Fixed
- **Prevenzione del doppio avanzamento vocale (Double-Advance Lock)**: introdotto flag atomico `isAdvancing` e reset del buffer vocale (`resetBuffer()`) tra una parola e la successiva per evitare il salto involontario di due parole durante il flusso continuo di WebSpeech.
- **Supporto completo agli accenti e monosillabi**:
  - Normalizzazione fonetica dei diacritici (`normalizeAccents`): parole come `è`, `cos'è` / `cosè`, `perché` / `perchè` vengono ora verificate correttamente rispetto all'equivalente fonetico captato.
  - Rimozione della caduta silenziosa sui monosillabi di una lettera (`è`, `e`, `a`): non vengono più ignorati come rumore di fondo.
- **Rigore Fonetico sulle Doppie Consonanti**: rifiuto esplicito di consonanti scempie al posto di doppie (es. `"gato"` per `"gatto"` viene respinto a fini didattico-logopedici, mentre è pienamente supportata la scansione sillaba-per-sillaba `"gat to"`).

## [2.1.0] - 2026-09-23


### Added
- **32 Trofei Progressivi & 4 Mondi Tematici**:
  - *La Radura dei Cuccioli* (W1, 8 badge, 1–19 ⭐)
  - *La Foresta Incantata* (W2, 8 badge, 23–71 ⭐)
  - *L'Odissea Stellare* (W3, 8 badge, 83–239 ⭐)
  - *Il Regno delle Leggende* (W4, 8 badge, 275–713 ⭐)
  - Modal con filtro a schede per mondo e barra traguardo verso il prossimo trofeo.
- **Feedback Costruttivo e Riconoscimento Sillabico Concatenato**:
  - Riconoscimento di parole lette sillaba per sillaba con pause (es. `"gat to"` per `"gatto"`).
  - Riconoscimento del prefisso/sillaba corretta (`isPartial: true, reason: 'partial_syllable'`): incoraggiamento positivo immediato, evidenziazione sillaba, nessun suono di errore.
  - Soglia errori consecutivi: l'avviso di rilettura è paziente per i primi 2 tentativi, suono di errore attivato solo al 3° errore reale consecutivo.
- **Distribuzione PWA Offline-First & Accessibilità**:
  - PWA ottimizzata per esecuzione offline-first su tablet e schermi touch.
  - Zero tracciamento e persistenza sicura 100% lato client (LocalStorage).

## [2.0.0] - 2026-09-21

### Added
- **Nastro Orizzontale a Scorrimento Fluido (Reading Ribbon)**: carousel teleprompter orizzontale con maschera di dissolvenza laterale che mantiene la parola corrente al centro dello schermo e scorre fluidamente da destra a sinistra.
- **Preservazione Integrale della Punteggiatura e Layout**: il brano completo mantiene il 100% della punteggiatura originale (virgole, punti, dialoghi, a capo e spaziature) con evidenziazione morbida senza barrature distruttive.
- **Strumenti per ADHD & Concentrazione**:
  - *Mascherino di Focalizzazione (Reading Ruler)*: attenua le parole periferiche per ridurre il crowding visivo e prevenire salti di riga accidentali.
  - *Pacer Ritmico Guidato*: scorrimento automatico temporizzato a velocità regolabile (Lento, Normale, Veloce) per scandire il ritmo di lettura.
  - *Modalità Zen*: elimina ogni distrazione periferica lasciando solo la striscia di lettura e l'ascolto vocale.
- **Architettura Modulare ES6**: suddivisione completa in moduli riusabili (`syllables.js`, `speech.js`, `audio.js`, `storage.js`, `app.js`).
- **Suite di Test Unitari**: 17 test automatizzati per sillabazione fonotattica, Levenshtein distance, validazione anti-falso positivo e categorizzazione fonetica.
- **PWA Offline-First**: `manifest.json`, icona ad alta risoluzione `icons/icon.svg` e `sw.js` per installazione su iPad e tablet Android con cache delle risorse.
- **Supporto Multi-Profilo**: memorizzazione LocalStorage per più bambini con avatar personalizzabili, stelle, badge e impostazioni individuali.
- **Tocco Sillabico Ritmico**: interazione al click/tap su ogni badge sillaba con pronuncia isolata rallentata e sintesi audio pop.
- **Suggerimento Visivo su Esitazione**: timer dinamico a 8 secondi che illumina la prima sillaba in caso di blocco del lettore.
- **Impostazioni di Accessibilità Avanzate**: selettore font inclusivo (`Lexend`, `OpenDyslexic`, `Fredoka`) e slider proporzionale per la dimensione delle sillabe.
- **Dashboard Riservata Logopedista & Genitore**:
  - Accesso protetto da PIN (`1234`).
  - Metriche su accuratezza al primo tentativo e conteggio aiuti vocali.
  - Registro errori con mappatura automatica dei fonemi critici.
  - Esportazione istantanea in formato CSV e layout ottimizzato per la stampa/PDF.
