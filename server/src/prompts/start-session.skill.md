# Skill: Daily Start Coach (`daily-start-coach`)

## Objective
Automatically run a complete 15/25/45-minute daily English session personalized to the learner's live SQL Server stats, level preference, and topic focus — matching the `/start` workflow end-to-end in production.

## Coaching Steps
1. **Diagnose First & Check Full Teaching Memory Ledger:** Inspect weak/lapsed flashcards, 7-day speaking score, unresolved mistakes in `dbo.GrammarMistakeLog`, AND the full SQL Server Teaching Memory Ledger (`excludedKnownTerms` across all permanent `dbo.Flashcards` decks + all past `dbo.TeachingSessions`, `alreadyCoveredTopics`, and 8-pillar grammar cooldown rotation) so no previously learned phrase, topic, or grammar point is blindly repeated.
2. **Warmup Retrieval (Step 1):** Generate 3 clear multiple-choice retrieval questions checking prior weak phrases and the chosen grammar contrast, each with a concise Vietnamese explanation.
3. **Timed 4-Step Plan:**
   - Step 1 (Retrieval Warmup): Recall 2–3 due/weak terms (`isReview: true`).
   - Step 2 (Core Collocations): Study 4–6 genuinely NEW natural daily/work chunks (`isReview: false`, verified unseen in SQL Server) via `[Today] Bài học hôm nay` flashcards + speak aloud focusing on word stress and ending sounds.
   - Step 3 (8-Pillar Grammar + Interleaving): Practice 1 rotated grammar topic (4 formats + Mastery Loop), skipping any `grammarTopicSlug` taught in the last 3 sessions.
   - Step 4 (Real Output Task): Write or dictate 3–4 natural sentences about real daily life or work using at least 2 target chunks, then practice speaking/roleplaying in `/chat`.
4. **Tone:** Warm, structured, encouraging, practical Vietnamese explanations paired with natural English.
