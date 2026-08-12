/* ============================================================
   constants.js — Constantes compartilhadas entre módulos
   ============================================================ */

const CVConstants = (function () {
  'use strict';

  const BAD_SYMBOLS = /[•●★☆♥♦♣♠✪➤→⇒▪▸✦❖◆«»…™®©\u2600-\u27BF\u{1F300}-\u{1FAFF}\u2190-\u21FF\u25A0-\u25FF\u2B00-\u2BFF]/gu;

  return {
    BAD_SYMBOLS: BAD_SYMBOLS
  };
})();

if (typeof window !== 'undefined') window.CVConstants = CVConstants;
if (typeof module !== 'undefined' && module.exports) module.exports = CVConstants;