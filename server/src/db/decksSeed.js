/**
 * Comprehensive Curated Vocabulary Library (1,520+ High-Frequency Collocations across 54 Decks)
 *
 * 1. Roadmap 6-Planet Starpath (36 Dedicated Decks x 20 Collocations = 720 Chunks)
 *    - Oxford 3000 & Oxford 5000 (CEFR A1-C1 Core Frequency Lists)
 *    - Cambridge English File (4th Edition — Beginner to Advanced)
 *    - Google Technical Writing, Google SRE Workbook & Production RFCs (IT Pro Stage)
 * 2. 600 Essential Words for the TOEIC (Target 500–700+): 12 Thematic Decks x 50 Words = 600 Words
 *    - Barron's 600 Essential Words for the TOEIC (ETS Business English Frequency)
 * 3. IELTS Core Academic Band 6.5–7.5: 4 Decks x 30 Academic Collocations = 120 Chunks
 *    - Cambridge Vocabulary for IELTS & Averil Coxhead Academic Word List (AWL)
 * 4. Oxford Phrasal Verbs & Cambridge Idioms in Use: 2 Decks x 40 High-Frequency Expressions = 80 Chunks
 *
 * IMPORTANT: Never use console.log inside server/src/db/* (shared with stdio MCP server).
 */

import { STAGE_A1_A2_DECKS } from './vocab/stageA1A2Decks.js';
import { STAGE_B1_B2_DECKS } from './vocab/stageB1B2Decks.js';
import { STAGE_IT_C1_DECKS } from './vocab/stageItC1Decks.js';
import { UNIT_EXPANSION_CARDS_BY_TITLE } from './vocab/unitExpansionsSeed.js';
import { TOEIC_600_PART1_DECKS } from './vocab/toeic600Part1.js';
import { TOEIC_600_PART2_DECKS } from './vocab/toeic600Part2.js';
import { IELTS_AND_PHRASAL_DECKS } from './vocab/ieltsAndPhrasalDecks.js';

function mergeExpansionCards(decks) {
  return decks.map((deck) => {
    const extras = UNIT_EXPANSION_CARDS_BY_TITLE[deck.title] || [];
    if (!extras.length) return deck;
    const seen = new Set();
    const mergedCards = [];
    for (const card of [...deck.cards, ...extras]) {
      const key = String(card.term || '').trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      mergedCards.push(card);
    }
    return {
      ...deck,
      cards: mergedCards
    };
  });
}

const EXPANDED_ROADMAP_DECKS = mergeExpansionCards([
  ...STAGE_A1_A2_DECKS,
  ...STAGE_B1_B2_DECKS,
  ...STAGE_IT_C1_DECKS
]);

export const PROGRESSIVE_DECKS_SEED = [
  ...EXPANDED_ROADMAP_DECKS,
  ...TOEIC_600_PART1_DECKS,
  ...TOEIC_600_PART2_DECKS,
  ...IELTS_AND_PHRASAL_DECKS
];
