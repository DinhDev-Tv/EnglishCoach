# Skill: Sổ Trí Nhớ & Chống Trùng Lặp Lộ Trình (`curriculum-memory-guard`)

## Objective
Enforce zero-duplication teaching memory across every self-service and AI-generated lesson (`/session`, `/start`). This guard skill runs alongside the selected teacher coaching skill (`daily-start-coach`, `it-english-coach`, `speaking-fluency-coach`) and uses SQL Server as the single source of truth.

## Mandatory Anti-Duplication Rules

1. **Zero-Duplicate New Vocabulary (`newChunks`):**
   - Every phrase returned in `newChunks` (`isReview: false`) MUST NOT match any phrase already present in `forbiddenAlreadyKnownTerms` (all non-temporary `dbo.Flashcards` across the learner's permanent decks + all historical `dbo.TeachingSessions` rows).
   - Compare phrases using normalized lowercase keys (ignoring punctuation, ellipses `...`, and extra whitespace).
   - Only `retrievalCards` (`isReview: true`) are allowed to revisit previously weak, lapsed, or due phrases for Retrieval Practice.

2. **Progressive Topic Rotation (`A1 → C1`):**
   - Never repeat any topic listed in `alreadyCoveredTopics` (derived from `dbo.TeachingSessions` history).
   - Always advance to the next untaught real-world life, workplace, speaking, or IT communication theme (`recommendedTopic`), or introduce a fresh practical sub-scenario if the learner supplies a custom `topicHint`.

3. **8-Pillar Grammar Rotation & Cooldown:**
   - Prioritize unresolved topics from `dbo.GrammarMistakeLog`, then matching untaught/due topics across the 8 Grammar Pillars.
   - Skip any `grammarTopicSlug` already taught in the most recent 3 teaching sessions unless all remaining topics are mastered/exhausted.

4. **Post-Generation Verification & Persistent Ledger Sync:**
   - After AI generation (or offline generation), filter out any accidental overlap with `forbiddenAlreadyKnownTerms` or `retrievalCards`, top up from unseen progressive curriculum modules to meet the exact Cognitive Load Cap (`4` for 15m, `5` for 25m, `6` for 45m), and immediately persist the new session, new chunks, and updated grammar rotation back to SQL Server (`dbo.TeachingSessions` + permanent SRS deck).
