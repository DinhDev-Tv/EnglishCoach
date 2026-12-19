import { config } from '../config.js';
import { getPool, sql } from './connection.js';
import { seedProgressiveDecksForUser, seedStarterMethodsForUser } from './initDb.js';

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.Id,
    username: row.Username,
    email: row.Email,
    displayName: row.DisplayName,
    dailyGoalMinutes: row.DailyGoalMinutes,
    createdAt: row.CreatedAt
  };
}

function mapDeck(row) {
  if (!row) return null;
  return {
    id: row.Id,
    userId: row.UserId,
    title: row.Title,
    description: row.Description || '',
    category: row.Category,
    level: row.Level,
    source: row.Source,
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt,
    cardCount: Number(row.CardCount ?? 0),
    dueCount: Number(row.DueCount ?? 0),
    masteredCount: Number(row.MasteredCount ?? 0),
    studiedCount: Number(row.StudiedCount ?? 0),
    rememberedCount: Number(row.RememberedCount ?? 0)
  };
}

function mapCard(row) {
  if (!row) return null;
  return {
    id: row.Id,
    deckId: row.DeckId,
    deckTitle: row.DeckTitle || undefined,
    deckLevel: row.DeckLevel || undefined,
    term: row.Term,
    phonetic: row.Phonetic || '',
    partOfSpeech: row.PartOfSpeech || '',
    meaningVi: row.MeaningVi,
    collocation: row.Collocation || '',
    exampleEn: row.ExampleEn || '',
    exampleVi: row.ExampleVi || '',
    memoryTip: row.MemoryTip || '',
    audioUrl: row.AudioUrl || '',
    repetitions: Number(row.Repetitions ?? 0),
    intervalDays: Number(row.IntervalDays ?? 0),
    easeFactor: Number(row.EaseFactor ?? 2.5),
    lapseCount: Number(row.LapseCount ?? 0),
    nextReviewAt: row.NextReviewAt,
    lastReviewedAt: row.LastReviewedAt,
    source: row.Source,
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

function mapMethod(row) {
  if (!row) return null;
  return {
    id: row.Id,
    userId: row.UserId,
    slug: row.Slug,
    title: row.Title,
    category: row.Category,
    summary: row.Summary || '',
    contentMarkdown: row.ContentMarkdown,
    dailyMinutes: Number(row.DailyMinutes ?? 25),
    isActive: Boolean(row.IsActive),
    sortOrder: Number(row.SortOrder ?? 0),
    updatedBy: row.UpdatedBy,
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

// ---------------- Users ----------------

export async function findUserByIdentifier(identifier) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('Identifier', sql.NVarChar(160), identifier.trim()).query(`
      SELECT TOP 1 Id, Username, Email, DisplayName, PasswordHash, DailyGoalMinutes, CreatedAt
      FROM dbo.Users
      WHERE LOWER(Username) = LOWER(@Identifier) OR LOWER(Email) = LOWER(@Identifier);
    `);
  return res.recordset[0] || null;
}

export async function findUserById(userId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('Id', sql.Int, userId).query(`
      SELECT Id, Username, Email, DisplayName, DailyGoalMinutes, CreatedAt
      FROM dbo.Users
      WHERE Id = @Id;
    `);
  return mapUser(res.recordset[0]);
}

export async function listUsers() {
  const pool = await getPool();
  const res = await pool.request().query(`
    SELECT Id, Username, Email, DisplayName, DailyGoalMinutes, CreatedAt
    FROM dbo.Users
    ORDER BY Id ASC;
  `);
  return res.recordset.map(mapUser);
}

export async function resolveUserByUsernameOrDefault(username) {
  const target = (username || config.defaultMcpUsername || 'student').trim();
  const byIdentifier = await findUserByIdentifier(target);
  if (byIdentifier) return mapUser(byIdentifier);

  const pool = await getPool();
  const fallback = await pool.request().query(`
    SELECT TOP 1 Id, Username, Email, DisplayName, DailyGoalMinutes, CreatedAt
    FROM dbo.Users
    ORDER BY Id ASC;
  `);
  if (!fallback.recordset[0]) {
    throw new Error('No users found in database. Run db:init or register a user first.');
  }
  return mapUser(fallback.recordset[0]);
}

export async function createUser({ username, email, displayName, passwordHash, dailyGoalMinutes = 25 }) {
  const pool = await getPool();
  const inserted = await pool
    .request()
    .input('Username', sql.NVarChar(80), username.trim())
    .input('Email', sql.NVarChar(160), email.trim())
    .input('DisplayName', sql.NVarChar(120), displayName.trim())
    .input('PasswordHash', sql.NVarChar(255), passwordHash)
    .input('DailyGoalMinutes', sql.Int, dailyGoalMinutes).query(`
      INSERT INTO dbo.Users (Username, Email, DisplayName, PasswordHash, DailyGoalMinutes)
      OUTPUT INSERTED.Id, INSERTED.Username, INSERTED.Email, INSERTED.DisplayName, INSERTED.DailyGoalMinutes, INSERTED.CreatedAt
      VALUES (@Username, @Email, @DisplayName, @PasswordHash, @DailyGoalMinutes);
    `);

  const user = mapUser(inserted.recordset[0]);
  await seedStarterMethodsForUser(user.id, pool);
  await seedProgressiveDecksForUser(user.id, pool);
  return user;
}

// ---------------- Decks ----------------

export async function listDecks(userId, search = '', category = '', level = '') {
  const pool = await getPool();
  const req = pool.request().input('UserId', sql.Int, userId);

  let where = 'WHERE d.UserId = @UserId';
  if (search && search.trim()) {
    req.input('Search', sql.NVarChar(200), `%${search.trim()}%`);
    where += ' AND (d.Title LIKE @Search OR d.Description LIKE @Search)';
  }
  if (category && category.trim() && category !== 'all') {
    req.input('Category', sql.NVarChar(80), category.trim());
    where += ' AND d.Category = @Category';
  }
  if (level && level.trim() && level !== 'all') {
    const lvl = level.trim().toUpperCase();
    req.input('Level', sql.NVarChar(40), lvl);
    req.input('LevelLike', sql.NVarChar(40), `${lvl}%`);
    where += ' AND (UPPER(d.Level) = @Level OR UPPER(d.Level) LIKE @LevelLike)';
  }

  const res = await req.query(`
    SELECT
      d.Id, d.UserId, d.Title, d.Description, d.Category, d.Level, d.Source, d.CreatedAt, d.UpdatedAt,
      COUNT(f.Id) AS CardCount,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.NextReviewAt <= SYSUTCDATETIME() THEN 1 ELSE 0 END) AS DueCount,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.Repetitions >= 2 AND f.IntervalDays >= 3 THEN 1 ELSE 0 END) AS MasteredCount,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.LastReviewedAt IS NOT NULL THEN 1 ELSE 0 END) AS StudiedCount,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.Repetitions >= 1 THEN 1 ELSE 0 END) AS RememberedCount
    FROM dbo.Decks d
    LEFT JOIN dbo.Flashcards f ON f.DeckId = d.Id
    ${where}
    GROUP BY d.Id, d.UserId, d.Title, d.Description, d.Category, d.Level, d.Source, d.CreatedAt, d.UpdatedAt
    ORDER BY
      CASE
        WHEN d.Title LIKE N'%Today%' OR d.Title LIKE N'%Hôm nay%' OR d.Category = N'Today Session' THEN 0
        WHEN d.Level LIKE N'A1%' THEN 1
        WHEN d.Level LIKE N'A2%' THEN 2
        WHEN d.Level = N'B1' THEN 3
        WHEN d.Level = N'B1-B2' THEN 4
        WHEN d.Level LIKE N'B2%' THEN 5
        WHEN d.Level LIKE N'C1%' THEN 6
        ELSE 7
      END ASC,
      d.Id ASC;
  `);

  return res.recordset.map(mapDeck);
}

export async function getDeckById(userId, deckId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DeckId', sql.Int, deckId).query(`
      SELECT
        d.Id, d.UserId, d.Title, d.Description, d.Category, d.Level, d.Source, d.CreatedAt, d.UpdatedAt,
        COUNT(f.Id) AS CardCount,
        SUM(CASE WHEN f.Id IS NOT NULL AND f.NextReviewAt <= SYSUTCDATETIME() THEN 1 ELSE 0 END) AS DueCount,
        SUM(CASE WHEN f.Id IS NOT NULL AND f.Repetitions >= 2 AND f.IntervalDays >= 3 THEN 1 ELSE 0 END) AS MasteredCount,
        SUM(CASE WHEN f.Id IS NOT NULL AND f.LastReviewedAt IS NOT NULL THEN 1 ELSE 0 END) AS StudiedCount,
        SUM(CASE WHEN f.Id IS NOT NULL AND f.Repetitions >= 1 THEN 1 ELSE 0 END) AS RememberedCount
      FROM dbo.Decks d
      LEFT JOIN dbo.Flashcards f ON f.DeckId = d.Id
      WHERE d.UserId = @UserId AND d.Id = @DeckId
      GROUP BY d.Id, d.UserId, d.Title, d.Description, d.Category, d.Level, d.Source, d.CreatedAt, d.UpdatedAt;
    `);
  return mapDeck(res.recordset[0]);
}

export async function findDeckByTitle(userId, title) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Title', sql.NVarChar(160), title.trim()).query(`
      SELECT TOP 1 Id, UserId, Title, Description, Category, Level, Source, CreatedAt, UpdatedAt
      FROM dbo.Decks
      WHERE UserId = @UserId AND LOWER(Title) = LOWER(@Title);
    `);
  return mapDeck(res.recordset[0]);
}

export async function createDeck(userId, { title, description = '', category = 'General', level = 'B1', source = 'user' }) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Title', sql.NVarChar(160), title.trim())
    .input('Description', sql.NVarChar(500), description || '')
    .input('Category', sql.NVarChar(80), category || 'General')
    .input('Level', sql.NVarChar(40), level || 'B1')
    .input('Source', sql.NVarChar(32), source || 'user').query(`
      INSERT INTO dbo.Decks (UserId, Title, Description, Category, Level, Source)
      OUTPUT INSERTED.*
      VALUES (@UserId, @Title, @Description, @Category, @Level, @Source);
    `);
  return mapDeck({ ...res.recordset[0], CardCount: 0, DueCount: 0, MasteredCount: 0 });
}

export async function updateDeck(userId, deckId, { title, description, category, level }) {
  const existing = await getDeckById(userId, deckId);
  if (!existing) return null;

  const pool = await getPool();
  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DeckId', sql.Int, deckId)
    .input('Title', sql.NVarChar(160), title !== undefined ? title.trim() : existing.title)
    .input('Description', sql.NVarChar(500), description !== undefined ? description : existing.description)
    .input('Category', sql.NVarChar(80), category !== undefined ? category : existing.category)
    .input('Level', sql.NVarChar(40), level !== undefined ? level : existing.level).query(`
      UPDATE dbo.Decks
      SET Title = @Title,
          Description = @Description,
          Category = @Category,
          Level = @Level,
          UpdatedAt = SYSUTCDATETIME()
      WHERE Id = @DeckId AND UserId = @UserId;
    `);

  return getDeckById(userId, deckId);
}

export async function deleteDeck(userId, deckId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DeckId', sql.Int, deckId).query(`
      DELETE FROM dbo.Decks WHERE Id = @DeckId AND UserId = @UserId;
      SELECT @@ROWCOUNT AS Affected;
    `);
  return res.recordset[0].Affected > 0;
}

// ---------------- Flashcards ----------------

export async function listCardsByDeck(userId, deckId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DeckId', sql.Int, deckId).query(`
      SELECT f.*, d.Title AS DeckTitle
      FROM dbo.Flashcards f
      INNER JOIN dbo.Decks d ON d.Id = f.DeckId
      WHERE d.UserId = @UserId AND f.DeckId = @DeckId
      ORDER BY f.Id ASC;
    `);
  return res.recordset.map(mapCard);
}

export async function searchCards(userId, { deckId = null, query = '', onlyDue = false, onlyWeak = false, limit = 50 } = {}) {
  const pool = await getPool();
  const safeLimit = Math.min(Math.max(Number(limit || 50), 1), 200);
  const req = pool.request().input('UserId', sql.Int, userId).input('Limit', sql.Int, safeLimit);

  let where = 'WHERE d.UserId = @UserId';
  if (deckId) {
    req.input('DeckId', sql.Int, deckId);
    where += ' AND f.DeckId = @DeckId';
  }
  if (query && query.trim()) {
    req.input('Query', sql.NVarChar(200), `%${query.trim()}%`);
    where += ' AND (f.Term LIKE @Query OR f.MeaningVi LIKE @Query OR f.Collocation LIKE @Query)';
  }
  if (onlyDue) {
    where += ' AND f.NextReviewAt <= SYSUTCDATETIME()';
  }
  if (onlyWeak) {
    where += ' AND (f.LapseCount > 0 OR f.EaseFactor < 2.3 OR f.Repetitions = 0)';
  }

  const orderBy = onlyWeak
    ? 'ORDER BY f.LapseCount DESC, f.EaseFactor ASC, f.NextReviewAt ASC'
    : 'ORDER BY f.NextReviewAt ASC, f.Id DESC';

  const res = await req.query(`
    SELECT TOP (@Limit) f.*, d.Title AS DeckTitle
    FROM dbo.Flashcards f
    INNER JOIN dbo.Decks d ON d.Id = f.DeckId
    ${where}
    ${orderBy};
  `);
  return res.recordset.map(mapCard);
}

export async function getCardById(userId, cardId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('CardId', sql.Int, cardId).query(`
      SELECT f.*, d.Title AS DeckTitle
      FROM dbo.Flashcards f
      INNER JOIN dbo.Decks d ON d.Id = f.DeckId
      WHERE d.UserId = @UserId AND f.Id = @CardId;
    `);
  return mapCard(res.recordset[0]);
}

export async function createCard(userId, deckId, cardData, source = 'user') {
  const deck = await getDeckById(userId, deckId);
  if (!deck) return null;

  const pool = await getPool();
  const res = await pool
    .request()
    .input('DeckId', sql.Int, deckId)
    .input('Term', sql.NVarChar(200), cardData.term.trim())
    .input('Phonetic', sql.NVarChar(120), cardData.phonetic || '')
    .input('PartOfSpeech', sql.NVarChar(60), cardData.partOfSpeech || '')
    .input('MeaningVi', sql.NVarChar(300), cardData.meaningVi.trim())
    .input('Collocation', sql.NVarChar(250), cardData.collocation || '')
    .input('ExampleEn', sql.NVarChar(600), cardData.exampleEn || '')
    .input('ExampleVi', sql.NVarChar(600), cardData.exampleVi || '')
    .input('MemoryTip', sql.NVarChar(500), cardData.memoryTip || '')
    .input('AudioUrl', sql.NVarChar(500), cardData.audioUrl || '')
    .input('Source', sql.NVarChar(32), cardData.source || source).query(`
      INSERT INTO dbo.Flashcards (
        DeckId, Term, Phonetic, PartOfSpeech, MeaningVi, Collocation, ExampleEn, ExampleVi, MemoryTip, AudioUrl, Source
      )
      OUTPUT INSERTED.*
      VALUES (
        @DeckId, @Term, @Phonetic, @PartOfSpeech, @MeaningVi, @Collocation, @ExampleEn, @ExampleVi, @MemoryTip, @AudioUrl, @Source
      );
      UPDATE dbo.Decks SET UpdatedAt = SYSUTCDATETIME() WHERE Id = @DeckId;
    `);

  return mapCard({ ...res.recordset[0], DeckTitle: deck.title });
}

export async function upsertCardsBatch(userId, deckId, cards, source = 'mcp_teacher') {
  const deck = await getDeckById(userId, deckId);
  if (!deck) return null;

  const pool = await getPool();
  const results = [];

  for (const item of cards) {
    const existingRes = await pool
      .request()
      .input('DeckId', sql.Int, deckId)
      .input('Term', sql.NVarChar(200), item.term.trim()).query(`
        SELECT TOP 1 Id FROM dbo.Flashcards
        WHERE DeckId = @DeckId AND LOWER(Term) = LOWER(@Term);
      `);

    if (existingRes.recordset[0]) {
      const updated = await updateCard(userId, existingRes.recordset[0].Id, {
        ...item,
        source
      });
      results.push({ action: 'updated', card: updated });
    } else {
      const created = await createCard(userId, deckId, item, source);
      results.push({ action: 'created', card: created });
    }
  }

  return results;
}

export async function updateCard(userId, cardId, updates) {
  const existing = await getCardById(userId, cardId);
  if (!existing) return null;

  const pool = await getPool();
  await pool
    .request()
    .input('CardId', sql.Int, cardId)
    .input('Term', sql.NVarChar(200), updates.term !== undefined ? updates.term.trim() : existing.term)
    .input('Phonetic', sql.NVarChar(120), updates.phonetic !== undefined ? updates.phonetic : existing.phonetic)
    .input('PartOfSpeech', sql.NVarChar(60), updates.partOfSpeech !== undefined ? updates.partOfSpeech : existing.partOfSpeech)
    .input('MeaningVi', sql.NVarChar(300), updates.meaningVi !== undefined ? updates.meaningVi.trim() : existing.meaningVi)
    .input('Collocation', sql.NVarChar(250), updates.collocation !== undefined ? updates.collocation : existing.collocation)
    .input('ExampleEn', sql.NVarChar(600), updates.exampleEn !== undefined ? updates.exampleEn : existing.exampleEn)
    .input('ExampleVi', sql.NVarChar(600), updates.exampleVi !== undefined ? updates.exampleVi : existing.exampleVi)
    .input('MemoryTip', sql.NVarChar(500), updates.memoryTip !== undefined ? updates.memoryTip : existing.memoryTip)
    .input('AudioUrl', sql.NVarChar(500), updates.audioUrl !== undefined ? updates.audioUrl : existing.audioUrl)
    .input('Source', sql.NVarChar(32), updates.source !== undefined ? updates.source : existing.source).query(`
      UPDATE dbo.Flashcards
      SET Term = @Term,
          Phonetic = @Phonetic,
          PartOfSpeech = @PartOfSpeech,
          MeaningVi = @MeaningVi,
          Collocation = @Collocation,
          ExampleEn = @ExampleEn,
          ExampleVi = @ExampleVi,
          MemoryTip = @MemoryTip,
          AudioUrl = @AudioUrl,
          Source = @Source,
          UpdatedAt = SYSUTCDATETIME()
      WHERE Id = @CardId;

      UPDATE dbo.Decks
      SET UpdatedAt = SYSUTCDATETIME()
      WHERE Id = (SELECT DeckId FROM dbo.Flashcards WHERE Id = @CardId);
    `);

  return getCardById(userId, cardId);
}

export async function deleteCard(userId, cardId) {
  const existing = await getCardById(userId, cardId);
  if (!existing) return false;

  const pool = await getPool();
  const res = await pool
    .request()
    .input('CardId', sql.Int, cardId)
    .input('DeckId', sql.Int, existing.deckId).query(`
      DELETE FROM dbo.Flashcards WHERE Id = @CardId;
      SELECT @@ROWCOUNT AS Affected;
      UPDATE dbo.Decks SET UpdatedAt = SYSUTCDATETIME() WHERE Id = @DeckId;
    `);
  return res.recordset[0].Affected > 0;
}

// ---------------- SRS & Study ----------------

export function computeNextSrs(card, rating) {
  const now = new Date();
  const prevReps = Number(card.repetitions ?? 0);
  const prevInterval = Number(card.intervalDays ?? 0);
  const prevEase = Number(card.easeFactor ?? 2.5);
  const prevLapses = Number(card.lapseCount ?? 0);

  let repetitions = prevReps;
  let intervalDays = prevInterval;
  let easeFactor = prevEase;
  let lapseCount = prevLapses;
  let nextReviewAt;

  if (rating === 1) {
    repetitions = 0;
    intervalDays = 0;
    lapseCount = prevLapses + 1;
    easeFactor = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    nextReviewAt = new Date(now.getTime() + 10 * 60 * 1000);
  } else if (rating === 2) {
    repetitions = Math.max(1, prevReps);
    intervalDays = Math.max(1, Math.round((prevInterval || 1) * 1.2));
    easeFactor = Math.max(1.3, Number((prevEase - 0.15).toFixed(2)));
    nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  } else if (rating === 3) {
    repetitions = prevReps + 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.max(1, Math.round((prevInterval || 3) * prevEase));
    easeFactor = prevEase;
    nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  } else {
    repetitions = prevReps + 1;
    if (repetitions === 1) intervalDays = 4;
    else intervalDays = Math.max(2, Math.round((prevInterval || 3) * prevEase * 1.3));
    easeFactor = Math.min(3.0, Number((prevEase + 0.15).toFixed(2)));
    nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  }

  return {
    repetitions,
    intervalDays,
    easeFactor,
    lapseCount,
    nextReviewAt,
    lastReviewedAt: now,
    isCorrect: rating >= 3
  };
}

export async function recordCardReview(userId, cardId, rating, mode = 'flashcard') {
  const card = await getCardById(userId, cardId);
  if (!card) return null;

  const next = computeNextSrs(card, rating);
  const pool = await getPool();

  await pool
    .request()
    .input('CardId', sql.Int, cardId)
    .input('UserId', sql.Int, userId)
    .input('Repetitions', sql.Int, next.repetitions)
    .input('IntervalDays', sql.Int, next.intervalDays)
    .input('EaseFactor', sql.Float, next.easeFactor)
    .input('LapseCount', sql.Int, next.lapseCount)
    .input('NextReviewAt', sql.DateTime2, next.nextReviewAt)
    .input('LastReviewedAt', sql.DateTime2, next.lastReviewedAt)
    .input('Mode', sql.NVarChar(32), mode)
    .input('Rating', sql.Int, rating)
    .input('IsCorrect', sql.Bit, next.isCorrect ? 1 : 0).query(`
      UPDATE dbo.Flashcards
      SET Repetitions = @Repetitions,
          IntervalDays = @IntervalDays,
          EaseFactor = @EaseFactor,
          LapseCount = @LapseCount,
          NextReviewAt = @NextReviewAt,
          LastReviewedAt = @LastReviewedAt,
          UpdatedAt = SYSUTCDATETIME()
      WHERE Id = @CardId;

      INSERT INTO dbo.ReviewLogs (UserId, FlashcardId, Mode, Rating, IsCorrect)
      VALUES (@UserId, @CardId, @Mode, @Rating, @IsCorrect);
    `);

  return getCardById(userId, cardId);
}

export async function getDueCards(userId, deckId = null, limit = 30) {
  const pool = await getPool();
  const safeLimit = Math.min(Math.max(Number(limit || 30), 1), 100);
  const req = pool.request().input('UserId', sql.Int, userId).input('Limit', sql.Int, safeLimit);

  let deckFilter = '';
  if (deckId) {
    req.input('DeckId', sql.Int, deckId);
    deckFilter = 'AND f.DeckId = @DeckId';
  }

  const res = await req.query(`
    SELECT TOP (@Limit) f.*, d.Title AS DeckTitle
    FROM dbo.Flashcards f
    INNER JOIN dbo.Decks d ON d.Id = f.DeckId
    WHERE d.UserId = @UserId
      AND f.NextReviewAt <= SYSUTCDATETIME()
      ${deckFilter}
    ORDER BY f.NextReviewAt ASC, f.LapseCount DESC, f.Id ASC;
  `);

  return res.recordset.map(mapCard);
}

const FALLBACK_DISTRACTORS_VI = [
  'quản lý thời gian',
  'đạt được mục tiêu',
  'làm việc nhóm hiệu quả',
  'giải quyết vấn đề',
  'giữ bình tĩnh',
  'cải thiện kỹ năng'
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const VALID_REVIEW_SCOPES = new Set(['remembered', 'mastered', 'studied', 'weak', 'due', 'unstudied', 'all']);

export async function getReviewCards(
  userId,
  { scope = 'remembered', deckIds = [], limit = 40, shuffleCards = true } = {}
) {
  const safeScope = VALID_REVIEW_SCOPES.has(scope) ? scope : 'remembered';
  const safeLimit = Math.min(Math.max(Number(limit || 40), 1), 100);
  const cleanDeckIds = [
    ...new Set(
      (Array.isArray(deckIds) ? deckIds : [])
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n > 0)
    )
  ].slice(0, 50);

  const pool = await getPool();
  const req = pool.request().input('UserId', sql.Int, userId);

  let scopeFilter = '';
  if (safeScope === 'remembered') {
    scopeFilter = 'AND f.Repetitions >= 1';
  } else if (safeScope === 'mastered') {
    scopeFilter = 'AND f.Repetitions >= 2 AND f.IntervalDays >= 3';
  } else if (safeScope === 'studied') {
    scopeFilter = 'AND (f.LastReviewedAt IS NOT NULL OR f.Repetitions >= 1 OR f.LapseCount > 0)';
  } else if (safeScope === 'weak') {
    scopeFilter = 'AND (f.LapseCount > 0 OR f.EaseFactor < 2.4 OR (f.LastReviewedAt IS NOT NULL AND f.Repetitions = 0))';
  } else if (safeScope === 'due') {
    scopeFilter = 'AND f.NextReviewAt <= SYSUTCDATETIME()';
  } else if (safeScope === 'unstudied') {
    scopeFilter = 'AND f.LastReviewedAt IS NULL AND f.Repetitions = 0 AND f.LapseCount = 0';
  }

  let deckFilter = '';
  if (cleanDeckIds.length > 0) {
    const paramNames = cleanDeckIds.map((id, idx) => {
      const pName = `DeckId${idx}`;
      req.input(pName, sql.Int, id);
      return `@${pName}`;
    });
    deckFilter = `AND f.DeckId IN (${paramNames.join(', ')})`;
  }

  const res = await req.query(`
    SELECT f.*, d.Title AS DeckTitle, d.Level AS DeckLevel
    FROM dbo.Flashcards f
    INNER JOIN dbo.Decks d ON d.Id = f.DeckId
    WHERE d.UserId = @UserId
      ${scopeFilter}
      ${deckFilter}
    ORDER BY f.Repetitions DESC, f.LastReviewedAt DESC, f.Id ASC;
  `);

  let cards = res.recordset.map(mapCard);

  // Deduplicate overlapping terms (e.g. [Today] + permanent deck) when reviewing across multiple decks
  if (cleanDeckIds.length !== 1) {
    const seenTerms = new Set();
    const uniqueCards = [];
    for (const card of cards) {
      const key = (card.term || '').trim().toLowerCase();
      if (key && seenTerms.has(key)) continue;
      if (key) seenTerms.add(key);
      uniqueCards.push(card);
    }
    cards = uniqueCards;
  }

  const decksMap = new Map();
  for (const card of cards) {
    if (!decksMap.has(card.deckId)) {
      decksMap.set(card.deckId, {
        id: card.deckId,
        title: card.deckTitle || `Deck #${card.deckId}`,
        level: card.deckLevel || ''
      });
    }
  }
  const decksIncluded = [...decksMap.values()];
  const totalMatching = cards.length;

  const ordered = shuffleCards
    ? shuffle(cards)
    : [...cards].sort((a, b) => {
        const ta = a.lastReviewedAt ? new Date(a.lastReviewedAt).getTime() : 0;
        const tb = b.lastReviewedAt ? new Date(b.lastReviewedAt).getTime() : 0;
        return ta - tb || a.id - b.id;
      });

  return {
    scope: safeScope,
    totalMatching,
    cards: ordered.slice(0, safeLimit),
    decksIncluded
  };
}

function buildQuizQuestionsFromCards(selectedCards, distractorPool) {
  return selectedCards.map((card) => {
    const candidatePool = distractorPool.filter((c) => c.id !== card.id);

    const distractorMeanings = [];
    for (const c of shuffle(candidatePool)) {
      if (
        c.meaningVi !== card.meaningVi &&
        !distractorMeanings.includes(c.meaningVi)
      ) {
        distractorMeanings.push(c.meaningVi);
      }
      if (distractorMeanings.length === 3) break;
    }
    for (const fallback of shuffle(FALLBACK_DISTRACTORS_VI)) {
      if (distractorMeanings.length >= 3) break;
      if (fallback !== card.meaningVi && !distractorMeanings.includes(fallback)) {
        distractorMeanings.push(fallback);
      }
    }

    const distractorTerms = [];
    for (const c of shuffle(candidatePool)) {
      if (c.term !== card.term && !distractorTerms.includes(c.term)) {
        distractorTerms.push(c.term);
      }
      if (distractorTerms.length === 3) break;
    }

    return {
      card,
      optionsVi: shuffle([card.meaningVi, ...distractorMeanings]),
      optionsEn: shuffle([card.term, ...distractorTerms])
    };
  });
}

export async function getQuizQuestions(userId, deckId, count = 15) {
  const deck = await getDeckById(userId, deckId);
  if (!deck) return null;

  const deckCards = await listCardsByDeck(userId, deckId);
  if (deckCards.length === 0) {
    return { deck, questions: [] };
  }

  const pool = await getPool();
  const otherRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DeckId', sql.Int, deckId).query(`
      SELECT TOP 40 f.*
      FROM dbo.Flashcards f
      INNER JOIN dbo.Decks d ON d.Id = f.DeckId
      WHERE d.UserId = @UserId AND f.DeckId <> @DeckId
      ORDER BY NEWID();
    `);
  const otherCards = otherRes.recordset.map(mapCard);

  const selected = shuffle(deckCards).slice(0, Math.min(count, deckCards.length));
  const questions = buildQuizQuestionsFromCards(selected, [...deckCards, ...otherCards]);

  return { deck, questions };
}

export async function getReviewQuizQuestions(
  userId,
  { scope = 'remembered', deckIds = [], limit = 20, shuffleCards = true } = {}
) {
  const safeLimit = Math.min(Math.max(Number(limit || 20), 1), 50);
  const reviewData = await getReviewCards(userId, {
    scope,
    deckIds,
    limit: safeLimit,
    shuffleCards
  });

  if (reviewData.cards.length === 0) {
    return {
      scope: reviewData.scope,
      totalMatching: reviewData.totalMatching,
      decksIncluded: reviewData.decksIncluded,
      questions: []
    };
  }

  const pool = await getPool();
  const otherRes = await pool
    .request()
    .input('UserId', sql.Int, userId).query(`
      SELECT TOP 40 f.*
      FROM dbo.Flashcards f
      INNER JOIN dbo.Decks d ON d.Id = f.DeckId
      WHERE d.UserId = @UserId
      ORDER BY NEWID();
    `);
  const otherCards = otherRes.recordset.map(mapCard);

  const questions = buildQuizQuestionsFromCards(reviewData.cards, [
    ...reviewData.cards,
    ...otherCards
  ]);

  return {
    scope: reviewData.scope,
    totalMatching: reviewData.totalMatching,
    decksIncluded: reviewData.decksIncluded,
    questions
  };
}

export async function getLearningSummary(userId) {
  const pool = await getPool();

  const countsRes = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT
      (SELECT COUNT(*) FROM dbo.Decks WHERE UserId = @UserId) AS TotalDecks,
      COUNT(f.Id) AS TotalCards,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.NextReviewAt <= SYSUTCDATETIME() THEN 1 ELSE 0 END) AS DueToday,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.Repetitions >= 2 AND f.IntervalDays >= 3 THEN 1 ELSE 0 END) AS MasteredCards,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.LastReviewedAt IS NOT NULL THEN 1 ELSE 0 END) AS StudiedCards,
      SUM(CASE WHEN f.Id IS NOT NULL AND f.Repetitions >= 1 THEN 1 ELSE 0 END) AS RememberedCards
    FROM dbo.Decks d
    LEFT JOIN dbo.Flashcards f ON f.DeckId = d.Id
    WHERE d.UserId = @UserId;
  `);

  const review7Res = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT
      COUNT(*) AS TotalReviews,
      SUM(CASE WHEN IsCorrect = 1 THEN 1 ELSE 0 END) AS CorrectReviews
    FROM dbo.ReviewLogs
    WHERE UserId = @UserId AND ReviewedAt >= DATEADD(day, -7, SYSUTCDATETIME());
  `);

  const daysRes = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT DISTINCT CAST(ReviewedAt AS DATE) AS StudyDate
    FROM dbo.ReviewLogs
    WHERE UserId = @UserId
    ORDER BY StudyDate DESC;
  `);

  const weakRes = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT TOP 10 f.*, d.Title AS DeckTitle
    FROM dbo.Flashcards f
    INNER JOIN dbo.Decks d ON d.Id = f.DeckId
    WHERE d.UserId = @UserId AND (f.LapseCount > 0 OR f.EaseFactor < 2.4)
    ORDER BY f.LapseCount DESC, f.EaseFactor ASC, f.NextReviewAt ASC;
  `);

  const speaking7Res = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT COUNT(*) AS Attempts7d, AVG(CAST(Score AS FLOAT)) AS AvgScore7d
    FROM dbo.SpeakingLogs
    WHERE UserId = @UserId AND CreatedAt >= DATEADD(day, -7, SYSUTCDATETIME());
  `);

  const dates = daysRes.recordset.map((r) => new Date(r.StudyDate).toISOString().slice(0, 10));
  let streakDays = 0;
  if (dates.length > 0) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    if (dates[0] === todayStr || dates[0] === yesterdayStr) {
      let expected = new Date(dates[0] + 'T00:00:00Z').getTime();
      for (const dStr of dates) {
        const current = new Date(dStr + 'T00:00:00Z').getTime();
        if (current === expected) {
          streakDays += 1;
          expected -= 86400000;
        } else {
          break;
        }
      }
    }
  }

  const c = countsRes.recordset[0];
  const r7 = review7Res.recordset[0];
  const sp7 = speaking7Res.recordset[0];
  const totalReviews7 = Number(r7.TotalReviews ?? 0);
  const correctReviews7 = Number(r7.CorrectReviews ?? 0);

  return {
    totalDecks: Number(c.TotalDecks ?? 0),
    totalCards: Number(c.TotalCards ?? 0),
    dueToday: Number(c.DueToday ?? 0),
    masteredCards: Number(c.MasteredCards ?? 0),
    studiedCards: Number(c.StudiedCards ?? 0),
    rememberedCards: Number(c.RememberedCards ?? 0),
    reviewsLast7Days: totalReviews7,
    accuracy7d: totalReviews7 > 0 ? Math.round((correctReviews7 / totalReviews7) * 100) : 0,
    speakingAttempts7d: Number(sp7?.Attempts7d ?? 0),
    speakingAvg7d: sp7?.AvgScore7d !== null && sp7?.AvgScore7d !== undefined ? Math.round(Number(sp7.AvgScore7d)) : 0,
    streakDays,
    weakCards: weakRes.recordset.map(mapCard)
  };
}

export async function recordSpeakingAttempt(
  userId,
  { flashcardId = null, targetType = 'term', targetText, spokenText = '', score, weakWords = [] }
) {
  const pool = await getPool();
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score || 0))));
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('FlashcardId', sql.Int, flashcardId || null)
    .input('TargetType', sql.NVarChar(20), targetType === 'sentence' ? 'sentence' : 'term')
    .input('TargetText', sql.NVarChar(500), targetText.trim())
    .input('SpokenText', sql.NVarChar(500), (spokenText || '').trim())
    .input('Score', sql.Int, safeScore)
    .input('WeakWordsJson', sql.NVarChar(sql.MAX), JSON.stringify(Array.isArray(weakWords) ? weakWords : [])).query(`
      INSERT INTO dbo.SpeakingLogs (UserId, FlashcardId, TargetType, TargetText, SpokenText, Score, WeakWordsJson)
      OUTPUT INSERTED.*
      VALUES (@UserId, @FlashcardId, @TargetType, @TargetText, @SpokenText, @Score, @WeakWordsJson);
    `);

  const row = res.recordset[0];
  return {
    id: row.Id,
    userId: row.UserId,
    flashcardId: row.FlashcardId,
    targetType: row.TargetType,
    targetText: row.TargetText,
    spokenText: row.SpokenText || '',
    score: Number(row.Score),
    weakWords: safeParseJsonArray(row.WeakWordsJson),
    createdAt: row.CreatedAt
  };
}

export async function getSpeakingSummary(userId) {
  const pool = await getPool();
  const statsRes = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT
      COUNT(*) AS TotalAttempts,
      SUM(CASE WHEN CreatedAt >= DATEADD(day, -7, SYSUTCDATETIME()) THEN 1 ELSE 0 END) AS Attempts7d,
      AVG(CASE WHEN CreatedAt >= DATEADD(day, -7, SYSUTCDATETIME()) THEN CAST(Score AS FLOAT) ELSE NULL END) AS AvgScore7d
    FROM dbo.SpeakingLogs
    WHERE UserId = @UserId;
  `);

  const logsRes = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT TOP 30 WeakWordsJson
    FROM dbo.SpeakingLogs
    WHERE UserId = @UserId
    ORDER BY Id DESC;
  `);

  const counts = new Map();
  for (const row of logsRes.recordset) {
    for (const w of safeParseJsonArray(row.WeakWordsJson)) {
      const clean = String(w).trim().toLowerCase();
      if (!clean) continue;
      counts.set(clean, (counts.get(clean) || 0) + 1);
    }
  }

  const recentWeakWords = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }));

  const s = statsRes.recordset[0];
  return {
    totalAttempts: Number(s.TotalAttempts ?? 0),
    attempts7d: Number(s.Attempts7d ?? 0),
    avgScore7d: s.AvgScore7d !== null && s.AvgScore7d !== undefined ? Math.round(Number(s.AvgScore7d)) : 0,
    recentWeakWords
  };
}

// ---------------- Study Methods ----------------

export async function listStudyMethods(userId, { category = '', onlyActive = false } = {}) {
  const pool = await getPool();
  const req = pool.request().input('UserId', sql.Int, userId);

  let where = 'WHERE UserId = @UserId';
  if (category && category.trim() && category !== 'all') {
    req.input('Category', sql.NVarChar(60), category.trim());
    where += ' AND Category = @Category';
  }
  if (onlyActive) {
    where += ' AND IsActive = 1';
  }

  const res = await req.query(`
    SELECT *
    FROM dbo.StudyMethods
    ${where}
    ORDER BY IsActive DESC, SortOrder ASC, UpdatedAt DESC, Id ASC;
  `);

  return res.recordset.map(mapMethod);
}

export async function upsertStudyMethod(userId, data, updatedBy = 'user') {
  const pool = await getPool();
  const slug = data.slug.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-');

  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Slug', sql.NVarChar(120), slug)
    .input('Title', sql.NVarChar(200), data.title.trim())
    .input('Category', sql.NVarChar(60), data.category || 'focus')
    .input('Summary', sql.NVarChar(400), data.summary || '')
    .input('ContentMarkdown', sql.NVarChar(sql.MAX), data.contentMarkdown)
    .input('DailyMinutes', sql.Int, Number(data.dailyMinutes ?? 25))
    .input('IsActive', sql.Bit, data.isActive === false ? 0 : 1)
    .input('SortOrder', sql.Int, Number(data.sortOrder ?? 10))
    .input('UpdatedBy', sql.NVarChar(40), data.updatedBy || updatedBy).query(`
      IF EXISTS (SELECT 1 FROM dbo.StudyMethods WHERE UserId = @UserId AND Slug = @Slug)
      BEGIN
        UPDATE dbo.StudyMethods
        SET Title = @Title,
            Category = @Category,
            Summary = @Summary,
            ContentMarkdown = @ContentMarkdown,
            DailyMinutes = @DailyMinutes,
            IsActive = @IsActive,
            SortOrder = @SortOrder,
            UpdatedBy = @UpdatedBy,
            UpdatedAt = SYSUTCDATETIME()
        WHERE UserId = @UserId AND Slug = @Slug;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.StudyMethods (UserId, Slug, Title, Category, Summary, ContentMarkdown, DailyMinutes, IsActive, SortOrder, UpdatedBy)
        VALUES (@UserId, @Slug, @Title, @Category, @Summary, @ContentMarkdown, @DailyMinutes, @IsActive, @SortOrder, @UpdatedBy);
      END
    `);

  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Slug', sql.NVarChar(120), slug).query(`
      SELECT TOP 1 * FROM dbo.StudyMethods WHERE UserId = @UserId AND Slug = @Slug;
    `);
  return mapMethod(res.recordset[0]);
}

export async function updateStudyMethodById(userId, methodId, updates, updatedBy = 'user') {
  const pool = await getPool();
  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, methodId)
    .query('SELECT TOP 1 * FROM dbo.StudyMethods WHERE UserId = @UserId AND Id = @Id;');

  const existing = existingRes.recordset[0];
  if (!existing) return null;

  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, methodId)
    .input('Title', sql.NVarChar(200), updates.title !== undefined ? updates.title.trim() : existing.Title)
    .input('Category', sql.NVarChar(60), updates.category !== undefined ? updates.category : existing.Category)
    .input('Summary', sql.NVarChar(400), updates.summary !== undefined ? updates.summary : existing.Summary)
    .input('ContentMarkdown', sql.NVarChar(sql.MAX), updates.contentMarkdown !== undefined ? updates.contentMarkdown : existing.ContentMarkdown)
    .input('DailyMinutes', sql.Int, updates.dailyMinutes !== undefined ? Number(updates.dailyMinutes) : existing.DailyMinutes)
    .input('IsActive', sql.Bit, updates.isActive !== undefined ? (updates.isActive ? 1 : 0) : existing.IsActive ? 1 : 0)
    .input('SortOrder', sql.Int, updates.sortOrder !== undefined ? Number(updates.sortOrder) : existing.SortOrder)
    .input('UpdatedBy', sql.NVarChar(40), updates.updatedBy || updatedBy).query(`
      UPDATE dbo.StudyMethods
      SET Title = @Title,
          Category = @Category,
          Summary = @Summary,
          ContentMarkdown = @ContentMarkdown,
          DailyMinutes = @DailyMinutes,
          IsActive = @IsActive,
          SortOrder = @SortOrder,
          UpdatedBy = @UpdatedBy,
          UpdatedAt = SYSUTCDATETIME()
      WHERE UserId = @UserId AND Id = @Id;
    `);

  const updatedRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, methodId)
    .query('SELECT TOP 1 * FROM dbo.StudyMethods WHERE UserId = @UserId AND Id = @Id;');
  return mapMethod(updatedRes.recordset[0]);
}

export async function deleteStudyMethod(userId, { id = null, slug = null }) {
  const pool = await getPool();
  if (id) {
    const res = await pool
      .request()
      .input('UserId', sql.Int, userId)
      .input('Id', sql.Int, id).query(`
        DELETE FROM dbo.StudyMethods WHERE UserId = @UserId AND Id = @Id;
        SELECT @@ROWCOUNT AS Affected;
      `);
    return res.recordset[0].Affected > 0;
  }
  if (slug) {
    const res = await pool
      .request()
      .input('UserId', sql.Int, userId)
      .input('Slug', sql.NVarChar(120), slug.trim().toLowerCase()).query(`
        DELETE FROM dbo.StudyMethods WHERE UserId = @UserId AND Slug = @Slug;
        SELECT @@ROWCOUNT AS Affected;
      `);
    return res.recordset[0].Affected > 0;
  }
  return false;
}

// ---------------- Grammar (12 Tenses & Practice) ----------------

function safeParseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapGrammarTopic(row) {
  if (!row) return null;
  const attempts = Number(row.Attempts ?? 0);
  const correctCount = Number(row.CorrectCount ?? 0);
  return {
    id: row.Id,
    slug: row.Slug,
    category: row.Category || 'tenses',
    titleEn: row.TitleEn,
    titleVi: row.TitleVi,
    tenseGroup: row.TenseGroup,
    priorityTier: Number(row.PriorityTier ?? 1),
    level: row.Level,
    summary: row.Summary,
    timelineVisual: row.TimelineVisual,
    formulaPositive: row.FormulaPositive,
    formulaNegative: row.FormulaNegative,
    formulaQuestion: row.FormulaQuestion,
    usageMarkdown: row.UsageMarkdown,
    signalWords: row.SignalWords || '',
    examples: safeParseJsonArray(row.ExamplesJson),
    commonMistakesMarkdown: row.CommonMistakesMarkdown || '',
    reviewMethodTip: row.ReviewMethodTip || '',
    sortOrder: Number(row.SortOrder ?? 0),
    updatedBy: row.UpdatedBy,
    exerciseCount: Number(row.ExerciseCount ?? 0),
    masteryLevel: Number(row.MasteryLevel ?? 0),
    attempts,
    correctCount,
    accuracy: attempts > 0 ? Math.round((correctCount / attempts) * 100) : 0,
    streak: Number(row.Streak ?? 0),
    intervalDays: Number(row.IntervalDays ?? 0),
    nextReviewAt: row.NextReviewAt || null,
    lastPracticedAt: row.LastPracticedAt || null,
    isDue: row.NextReviewAt ? new Date(row.NextReviewAt).getTime() <= Date.now() : true
  };
}

function mapGrammarExercise(row) {
  if (!row) return null;
  return {
    id: row.Id,
    topicId: row.TopicId,
    topicSlug: row.TopicSlug || undefined,
    topicCategory: row.TopicCategory || 'tenses',
    topicTitleEn: row.TopicTitleEn || undefined,
    topicTitleVi: row.TopicTitleVi || undefined,
    prompt: row.Prompt,
    contextVi: row.ContextVi || '',
    questionType: row.QuestionType || 'choice',
    options: safeParseJsonArray(row.OptionsJson),
    correctAnswer: row.CorrectAnswer,
    explanationVi: row.ExplanationVi,
    difficulty: row.Difficulty || 'core',
    source: row.Source || 'mcp_teacher'
  };
}

export async function listGrammarTopics(
  userId,
  { category = '', group = '', tier = 0, level = '' } = {}
) {
  const pool = await getPool();
  const req = pool.request().input('UserId', sql.Int, userId);

  let where = 'WHERE 1 = 1';
  if (category && category !== 'all') {
    req.input('Category', sql.NVarChar(40), category.trim());
    where += ' AND t.Category = @Category';
  }
  if (group && group !== 'all') {
    req.input('Group', sql.NVarChar(32), group.trim());
    where += ' AND t.TenseGroup = @Group';
  }
  const tierNum = Number(tier);
  if (tierNum >= 1 && tierNum <= 3) {
    req.input('Tier', sql.Int, tierNum);
    where += ' AND t.PriorityTier = @Tier';
  }
  if (level && level !== 'all') {
    req.input('LevelPattern', sql.NVarChar(40), `%${level.trim()}%`);
    where += ' AND t.Level LIKE @LevelPattern';
  }

  const res = await req.query(`
    SELECT
      t.*,
      p.MasteryLevel, p.Attempts, p.CorrectCount, p.Streak, p.IntervalDays, p.NextReviewAt, p.LastPracticedAt,
      (SELECT COUNT(*) FROM dbo.GrammarExercises e WHERE e.TopicId = t.Id) AS ExerciseCount
    FROM dbo.GrammarTopics t
    LEFT JOIN dbo.GrammarUserProgress p ON p.TopicId = t.Id AND p.UserId = @UserId
    ${where}
    ORDER BY t.PriorityTier ASC, t.SortOrder ASC, t.Id ASC;
  `);

  return res.recordset.map(mapGrammarTopic);
}

export async function getGrammarTopicDetail(userId, slugOrId) {
  const pool = await getPool();
  const numericId = Number(slugOrId);
  const isNumeric = Number.isInteger(numericId) && numericId > 0 && String(numericId) === String(slugOrId).trim();

  const req = pool.request().input('UserId', sql.Int, userId);
  if (isNumeric) {
    req.input('TopicId', sql.Int, numericId);
  } else {
    req.input('Slug', sql.NVarChar(120), String(slugOrId).trim().toLowerCase());
  }

  const topicRes = await req.query(`
    SELECT TOP 1
      t.*,
      p.MasteryLevel, p.Attempts, p.CorrectCount, p.Streak, p.IntervalDays, p.NextReviewAt, p.LastPracticedAt,
      (SELECT COUNT(*) FROM dbo.GrammarExercises e WHERE e.TopicId = t.Id) AS ExerciseCount
    FROM dbo.GrammarTopics t
    LEFT JOIN dbo.GrammarUserProgress p ON p.TopicId = t.Id AND p.UserId = @UserId
    WHERE ${isNumeric ? 't.Id = @TopicId' : 'LOWER(t.Slug) = @Slug'};
  `);

  const topic = mapGrammarTopic(topicRes.recordset[0]);
  if (!topic) return null;

  const exRes = await pool
    .request()
    .input('TopicId', sql.Int, topic.id).query(`
      SELECT e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE e.TopicId = @TopicId
      ORDER BY e.Id ASC;
    `);

  return {
    topic,
    exercises: exRes.recordset.map(mapGrammarExercise)
  };
}

export async function getGrammarPracticeSet(
  userId,
  { mode = 'tier1', category = '', topicId = null, questionType = '', limit = 10 } = {}
) {
  const pool = await getPool();
  const safeLimit = Math.min(Math.max(Number(limit || 10), 1), 40);
  const req = pool.request().input('UserId', sql.Int, userId).input('Limit', sql.Int, safeLimit);

  let extraWhere = '';
  const cleanCat = typeof category === 'string' ? category.trim() : '';
  if (cleanCat && cleanCat !== 'all') {
    req.input('Category', sql.NVarChar(40), cleanCat);
    extraWhere += ' AND t.Category = @Category';
  }

  const cleanType = typeof questionType === 'string' ? questionType.trim() : '';
  if (['choice', 'error_fix', 'word_order', 'fill_blank'].includes(cleanType)) {
    req.input('QuestionType', sql.NVarChar(32), cleanType);
    extraWhere += ' AND e.QuestionType = @QuestionType';
  }

  let sqlQuery = '';
  if (mode === 'topic' && topicId) {
    req.input('TopicId', sql.Int, Number(topicId));
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE e.TopicId = @TopicId ${extraWhere}
      ORDER BY NEWID();
    `;
  } else if (mode === 'mistakes') {
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarMistakeLog m
      INNER JOIN dbo.GrammarExercises e ON e.Id = m.ExerciseId
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE m.UserId = @UserId AND m.IsResolved = 0 ${extraWhere}
      ORDER BY m.WrongCount DESC, m.LastWrongAt DESC;
    `;
  } else if (mode === 'category' && cleanCat && cleanCat !== 'all') {
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE 1 = 1 ${extraWhere}
      ORDER BY NEWID();
    `;
  } else if (mode === 'contrast') {
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE 1 = 1 ${extraWhere}
      ORDER BY CASE WHEN e.Difficulty = N'contrast' OR e.QuestionType = N'error_fix' THEN 0 ELSE 1 END, NEWID();
    `;
  } else if (mode === 'due') {
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      LEFT JOIN dbo.GrammarUserProgress p ON p.TopicId = t.Id AND p.UserId = @UserId
      WHERE 1 = 1 ${extraWhere}
      ORDER BY
        CASE WHEN p.Id IS NULL OR p.NextReviewAt <= SYSUTCDATETIME() THEN 0 ELSE 1 END,
        t.PriorityTier ASC,
        NEWID();
    `;
  } else if (mode === 'all') {
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE 1 = 1 ${extraWhere}
      ORDER BY NEWID();
    `;
  } else {
    // Default: 'tier1' interleaved across all Tier 1 communication essentials (~80% of speech)
    sqlQuery = `
      SELECT TOP (@Limit) e.*, t.Slug AS TopicSlug, t.Category AS TopicCategory, t.TitleEn AS TopicTitleEn, t.TitleVi AS TopicTitleVi
      FROM dbo.GrammarExercises e
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE t.PriorityTier = 1 ${extraWhere}
      ORDER BY NEWID();
    `;
  }

  const res = await req.query(sqlQuery);
  return res.recordset.map((row) => {
    const mapped = mapGrammarExercise(row);
    const shouldKeepOrder = mapped.questionType === 'fill_blank';
    return {
      ...mapped,
      options: shouldKeepOrder ? mapped.options : shuffle(mapped.options)
    };
  });
}

export async function recordGrammarPractice(userId, { topicId, exerciseId = null, isCorrect }) {
  const pool = await getPool();
  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('TopicId', sql.Int, topicId)
    .query('SELECT TOP 1 * FROM dbo.GrammarUserProgress WHERE UserId = @UserId AND TopicId = @TopicId;');

  const prev = existingRes.recordset[0];
  const prevAttempts = Number(prev?.Attempts ?? 0);
  const prevCorrect = Number(prev?.CorrectCount ?? 0);
  const prevStreak = Number(prev?.Streak ?? 0);

  const attempts = prevAttempts + 1;
  const correctCount = prevCorrect + (isCorrect ? 1 : 0);
  const streak = isCorrect ? prevStreak + 1 : 0;

  let intervalDays = 0;
  let nextReviewAt;
  if (!isCorrect) {
    intervalDays = 0;
    nextReviewAt = new Date(Date.now() + 15 * 60 * 1000);
  } else if (streak === 1) {
    intervalDays = 1;
    nextReviewAt = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
  } else if (streak === 2) {
    intervalDays = 3;
    nextReviewAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  } else if (streak === 3) {
    intervalDays = 7;
    nextReviewAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  } else {
    intervalDays = 14;
    nextReviewAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  }

  const accuracy = attempts > 0 ? correctCount / attempts : 0;
  let masteryLevel = 1;
  if (streak >= 3 && accuracy >= 0.8) masteryLevel = 3;
  else if (streak >= 2 || (correctCount >= 2 && accuracy >= 0.65)) masteryLevel = 2;

  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('TopicId', sql.Int, topicId)
    .input('MasteryLevel', sql.Int, masteryLevel)
    .input('Attempts', sql.Int, attempts)
    .input('CorrectCount', sql.Int, correctCount)
    .input('Streak', sql.Int, streak)
    .input('IntervalDays', sql.Int, intervalDays)
    .input('NextReviewAt', sql.DateTime2, nextReviewAt).query(`
      IF EXISTS (SELECT 1 FROM dbo.GrammarUserProgress WHERE UserId = @UserId AND TopicId = @TopicId)
      BEGIN
        UPDATE dbo.GrammarUserProgress
        SET MasteryLevel = @MasteryLevel,
            Attempts = @Attempts,
            CorrectCount = @CorrectCount,
            Streak = @Streak,
            IntervalDays = @IntervalDays,
            NextReviewAt = @NextReviewAt,
            LastPracticedAt = SYSUTCDATETIME()
        WHERE UserId = @UserId AND TopicId = @TopicId;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.GrammarUserProgress (
          UserId, TopicId, MasteryLevel, Attempts, CorrectCount, Streak, IntervalDays, NextReviewAt, LastPracticedAt
        )
        VALUES (
          @UserId, @TopicId, @MasteryLevel, @Attempts, @CorrectCount, @Streak, @IntervalDays, @NextReviewAt, SYSUTCDATETIME()
        );
      END
    `);

  const numericExId = Number(exerciseId);
  if (Number.isInteger(numericExId) && numericExId > 0) {
    if (!isCorrect) {
      await pool
        .request()
        .input('UserId', sql.Int, userId)
        .input('TopicId', sql.Int, topicId)
        .input('ExerciseId', sql.Int, numericExId).query(`
          IF EXISTS (SELECT 1 FROM dbo.GrammarMistakeLog WHERE UserId = @UserId AND ExerciseId = @ExerciseId)
          BEGIN
            UPDATE dbo.GrammarMistakeLog
            SET WrongCount = WrongCount + 1,
                ResolvedStreak = 0,
                IsResolved = 0,
                LastWrongAt = SYSUTCDATETIME(),
                LastReviewedAt = SYSUTCDATETIME()
            WHERE UserId = @UserId AND ExerciseId = @ExerciseId;
          END
          ELSE
          BEGIN
            INSERT INTO dbo.GrammarMistakeLog (
              UserId, TopicId, ExerciseId, WrongCount, ResolvedStreak, IsResolved, LastWrongAt, LastReviewedAt
            )
            VALUES (
              @UserId, @TopicId, @ExerciseId, 1, 0, 0, SYSUTCDATETIME(), SYSUTCDATETIME()
            );
          END
        `);
    } else {
      await pool
        .request()
        .input('UserId', sql.Int, userId)
        .input('ExerciseId', sql.Int, numericExId).query(`
          UPDATE dbo.GrammarMistakeLog
          SET ResolvedStreak = ResolvedStreak + 1,
              IsResolved = CASE WHEN ResolvedStreak + 1 >= 2 THEN 1 ELSE 0 END,
              LastReviewedAt = SYSUTCDATETIME()
          WHERE UserId = @UserId AND ExerciseId = @ExerciseId AND IsResolved = 0;
        `);
    }
  }

  const detail = await getGrammarTopicDetail(userId, topicId);
  return detail?.topic || null;
}

export async function listGrammarMistakes(userId) {
  const pool = await getPool();
  const res = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT
      m.Id AS MistakeId,
      m.WrongCount,
      m.ResolvedStreak,
      m.LastWrongAt,
      m.LastReviewedAt,
      e.*,
      t.Slug AS TopicSlug,
      t.Category AS TopicCategory,
      t.TitleEn AS TopicTitleEn,
      t.TitleVi AS TopicTitleVi
    FROM dbo.GrammarMistakeLog m
    INNER JOIN dbo.GrammarExercises e ON e.Id = m.ExerciseId
    INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
    WHERE m.UserId = @UserId AND m.IsResolved = 0
    ORDER BY m.WrongCount DESC, m.LastWrongAt DESC;
  `);

  return res.recordset.map((row) => ({
    mistakeId: row.MistakeId,
    wrongCount: Number(row.WrongCount ?? 1),
    resolvedStreak: Number(row.ResolvedStreak ?? 0),
    lastWrongAt: row.LastWrongAt,
    lastReviewedAt: row.LastReviewedAt,
    ...mapGrammarExercise(row)
  }));
}

export async function rateGrammarTopic(userId, topicId, rating) {
  const pool = await getPool();
  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('TopicId', sql.Int, topicId)
    .query('SELECT TOP 1 * FROM dbo.GrammarUserProgress WHERE UserId = @UserId AND TopicId = @TopicId;');

  const prev = existingRes.recordset[0];
  const prevAttempts = Number(prev?.Attempts ?? 0);
  const prevCorrect = Number(prev?.CorrectCount ?? 0);
  const prevStreak = Number(prev?.Streak ?? 0);

  const ratingNum = Number(rating);
  let intervalDays = 1;
  let streak = prevStreak;
  let masteryLevel = Number(prev?.MasteryLevel ?? 1);
  let nextReviewAt;

  if (ratingNum === 1) {
    intervalDays = 0;
    streak = 0;
    masteryLevel = 1;
    nextReviewAt = new Date(Date.now() + 15 * 60 * 1000);
  } else if (ratingNum === 2) {
    intervalDays = 1;
    streak = Math.max(1, prevStreak);
    masteryLevel = Math.max(1, masteryLevel);
    nextReviewAt = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
  } else if (ratingNum === 3) {
    intervalDays = 3;
    streak = prevStreak + 1;
    masteryLevel = Math.max(2, masteryLevel);
    nextReviewAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  } else {
    intervalDays = 7;
    streak = prevStreak + 1;
    masteryLevel = 3;
    nextReviewAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('TopicId', sql.Int, topicId)
    .input('MasteryLevel', sql.Int, masteryLevel)
    .input('Attempts', sql.Int, prevAttempts)
    .input('CorrectCount', sql.Int, prevCorrect)
    .input('Streak', sql.Int, streak)
    .input('IntervalDays', sql.Int, intervalDays)
    .input('NextReviewAt', sql.DateTime2, nextReviewAt).query(`
      IF EXISTS (SELECT 1 FROM dbo.GrammarUserProgress WHERE UserId = @UserId AND TopicId = @TopicId)
      BEGIN
        UPDATE dbo.GrammarUserProgress
        SET MasteryLevel = @MasteryLevel,
            Streak = @Streak,
            IntervalDays = @IntervalDays,
            NextReviewAt = @NextReviewAt,
            LastPracticedAt = SYSUTCDATETIME()
        WHERE UserId = @UserId AND TopicId = @TopicId;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.GrammarUserProgress (
          UserId, TopicId, MasteryLevel, Attempts, CorrectCount, Streak, IntervalDays, NextReviewAt, LastPracticedAt
        )
        VALUES (
          @UserId, @TopicId, @MasteryLevel, @Attempts, @CorrectCount, @Streak, @IntervalDays, @NextReviewAt, SYSUTCDATETIME()
        );
      END
    `);

  const detail = await getGrammarTopicDetail(userId, topicId);
  return detail?.topic || null;
}

export async function getGrammarSummary(userId) {
  const pool = await getPool();
  const [topics, mistakeRes] = await Promise.all([
    listGrammarTopics(userId),
    pool
      .request()
      .input('UserId', sql.Int, userId)
      .query('SELECT COUNT(*) AS ActiveMistakes FROM dbo.GrammarMistakeLog WHERE UserId = @UserId AND IsResolved = 0;')
  ]);
  const totalTopics = topics.length;
  const masteredTopics = topics.filter((t) => t.masteryLevel >= 3).length;
  const dueTopics = topics.filter((t) => t.isDue).length;
  const totalAttempts = topics.reduce((sum, t) => sum + t.attempts, 0);
  const totalCorrect = topics.reduce((sum, t) => sum + t.correctCount, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const activeMistakes = Number(mistakeRes.recordset[0]?.ActiveMistakes ?? 0);

  const categoryStats = {};
  for (const t of topics) {
    const cat = t.category || 'tenses';
    if (!categoryStats[cat]) {
      categoryStats[cat] = { total: 0, mastered: 0, due: 0 };
    }
    categoryStats[cat].total += 1;
    if (t.masteryLevel >= 3) categoryStats[cat].mastered += 1;
    if (t.isDue) categoryStats[cat].due += 1;
  }

  const weakTopics = [...topics]
    .filter((t) => t.isDue || (t.attempts > 0 && t.accuracy < 80))
    .sort((a, b) => a.accuracy - b.accuracy || a.priorityTier - b.priorityTier)
    .slice(0, 5);

  return {
    totalTopics,
    masteredTopics,
    dueTopics,
    totalAttempts,
    accuracy,
    activeMistakes,
    categoryStats,
    weakTopics
  };
}

export async function upsertGrammarTopic(data, updatedBy = 'mcp_teacher') {
  const pool = await getPool();
  const slug = data.slug.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  const category = (data.category || 'tenses').trim().toLowerCase();

  await pool
    .request()
    .input('Slug', sql.NVarChar(120), slug)
    .input('Category', sql.NVarChar(40), category)
    .input('TitleEn', sql.NVarChar(160), data.titleEn.trim())
    .input('TitleVi', sql.NVarChar(160), data.titleVi.trim())
    .input('TenseGroup', sql.NVarChar(32), data.tenseGroup || 'structure')
    .input('PriorityTier', sql.Int, Number(data.priorityTier ?? 1))
    .input('Level', sql.NVarChar(40), data.level || 'A2-B1')
    .input('Summary', sql.NVarChar(500), data.summary.trim())
    .input('TimelineVisual', sql.NVarChar(60), data.timelineVisual || (category === 'tenses' ? slug : 'pattern'))
    .input('FormulaPositive', sql.NVarChar(300), data.formulaPositive)
    .input('FormulaNegative', sql.NVarChar(300), data.formulaNegative)
    .input('FormulaQuestion', sql.NVarChar(300), data.formulaQuestion)
    .input('UsageMarkdown', sql.NVarChar(sql.MAX), data.usageMarkdown)
    .input('SignalWords', sql.NVarChar(400), data.signalWords || '')
    .input('ExamplesJson', sql.NVarChar(sql.MAX), JSON.stringify(data.examples || []))
    .input('CommonMistakesMarkdown', sql.NVarChar(sql.MAX), data.commonMistakesMarkdown || '')
    .input('ReviewMethodTip', sql.NVarChar(500), data.reviewMethodTip || '')
    .input('SortOrder', sql.Int, Number(data.sortOrder ?? 40))
    .input('UpdatedBy', sql.NVarChar(40), updatedBy).query(`
      IF EXISTS (SELECT 1 FROM dbo.GrammarTopics WHERE Slug = @Slug)
      BEGIN
        UPDATE dbo.GrammarTopics
        SET Category = @Category,
            TitleEn = @TitleEn,
            TitleVi = @TitleVi,
            TenseGroup = @TenseGroup,
            PriorityTier = @PriorityTier,
            Level = @Level,
            Summary = @Summary,
            TimelineVisual = @TimelineVisual,
            FormulaPositive = @FormulaPositive,
            FormulaNegative = @FormulaNegative,
            FormulaQuestion = @FormulaQuestion,
            UsageMarkdown = @UsageMarkdown,
            SignalWords = @SignalWords,
            ExamplesJson = @ExamplesJson,
            CommonMistakesMarkdown = @CommonMistakesMarkdown,
            ReviewMethodTip = @ReviewMethodTip,
            SortOrder = @SortOrder,
            UpdatedBy = @UpdatedBy,
            UpdatedAt = SYSUTCDATETIME()
        WHERE Slug = @Slug;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.GrammarTopics (
          Slug, Category, TitleEn, TitleVi, TenseGroup, PriorityTier, Level, Summary, TimelineVisual,
          FormulaPositive, FormulaNegative, FormulaQuestion, UsageMarkdown, SignalWords,
          ExamplesJson, CommonMistakesMarkdown, ReviewMethodTip, SortOrder, UpdatedBy
        )
        VALUES (
          @Slug, @Category, @TitleEn, @TitleVi, @TenseGroup, @PriorityTier, @Level, @Summary, @TimelineVisual,
          @FormulaPositive, @FormulaNegative, @FormulaQuestion, @UsageMarkdown, @SignalWords,
          @ExamplesJson, @CommonMistakesMarkdown, @ReviewMethodTip, @SortOrder, @UpdatedBy
        );
      END
    `);

  const res = await pool
    .request()
    .input('Slug', sql.NVarChar(120), slug)
    .query('SELECT TOP 1 * FROM dbo.GrammarTopics WHERE Slug = @Slug;');
  return mapGrammarTopic(res.recordset[0]);
}

export async function addGrammarExercises(topicIdentifier, exercises, source = 'mcp_teacher') {
  const pool = await getPool();
  const numericId = Number(topicIdentifier);
  const isNumeric =
    Number.isInteger(numericId) && numericId > 0 && String(numericId) === String(topicIdentifier).trim();

  const topicRes = isNumeric
    ? await pool
        .request()
        .input('Id', sql.Int, numericId)
        .query('SELECT TOP 1 Id, Slug, TitleEn FROM dbo.GrammarTopics WHERE Id = @Id;')
    : await pool
        .request()
        .input('Slug', sql.NVarChar(120), String(topicIdentifier).trim().toLowerCase())
        .query('SELECT TOP 1 Id, Slug, TitleEn FROM dbo.GrammarTopics WHERE LOWER(Slug) = @Slug;');

  const topicRow = topicRes.recordset[0];
  if (!topicRow) {
    throw new Error(`Grammar topic "${topicIdentifier}" not found.`);
  }

  const inserted = [];
  for (const ex of exercises) {
    const res = await pool
      .request()
      .input('TopicId', sql.Int, topicRow.Id)
      .input('Prompt', sql.NVarChar(500), ex.prompt)
      .input('ContextVi', sql.NVarChar(300), ex.contextVi || '')
      .input('QuestionType', sql.NVarChar(32), ex.questionType || 'choice')
      .input('OptionsJson', sql.NVarChar(sql.MAX), JSON.stringify(ex.options || []))
      .input('CorrectAnswer', sql.NVarChar(250), ex.correctAnswer)
      .input('ExplanationVi', sql.NVarChar(600), ex.explanationVi)
      .input('Difficulty', sql.NVarChar(32), ex.difficulty || 'core')
      .input('Source', sql.NVarChar(40), source).query(`
        INSERT INTO dbo.GrammarExercises (
          TopicId, Prompt, ContextVi, QuestionType, OptionsJson, CorrectAnswer, ExplanationVi, Difficulty, Source
        )
        OUTPUT INSERTED.*
        VALUES (
          @TopicId, @Prompt, @ContextVi, @QuestionType, @OptionsJson, @CorrectAnswer, @ExplanationVi, @Difficulty, @Source
        );
      `);
    inserted.push(mapGrammarExercise(res.recordset[0]));
  }

  return { topic: topicRow, insertedCount: inserted.length, exercises: inserted };
}

// ---------------- Courses (Google Drive Synced Courses) ----------------

function mapCourse(row) {
  if (!row) return null;
  const totalLessons = Number(row.TotalLessons ?? 0);
  const completedLessons = Number(row.CompletedLessons ?? 0);
  return {
    id: row.Id,
    slug: row.Slug,
    title: row.Title,
    instructor: row.Instructor || '',
    category: row.Category,
    level: row.Level,
    description: row.Description || '',
    driveFolderId: row.DriveFolderId,
    driveAccount: row.DriveAccount || '',
    sortOrder: Number(row.SortOrder ?? 0),
    moduleCount: Number(row.ModuleCount ?? 0),
    videoCount: Number(row.VideoCount ?? 0),
    docCount: Number(row.DocCount ?? 0),
    totalLessons,
    completedLessons,
    progressPct: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

function mapCourseLesson(row) {
  if (!row) return null;
  let checklist = [];
  if (row.PracticeChecklistJson) {
    try {
      const parsed = JSON.parse(row.PracticeChecklistJson);
      if (Array.isArray(parsed)) checklist = parsed;
    } catch {
      checklist = [];
    }
  }

  return {
    id: row.Id,
    moduleId: row.ModuleId,
    courseId: row.CourseId,
    driveFileId: row.DriveFileId,
    title: row.Title,
    originalName: row.OriginalName,
    mimeType: row.MimeType,
    resourceType: row.ResourceType,
    fileSizeBytes: Number(row.FileSizeBytes ?? 0),
    sortOrder: Number(row.SortOrder ?? 0),
    isCompleted: Boolean(row.IsCompleted),
    isBookmarked: Boolean(row.IsBookmarked),
    notesMarkdown: row.NotesMarkdown || '',
    practiceChecklist: checklist,
    completedAt: row.CompletedAt || null,
    embedUrl: `https://drive.google.com/file/d/${row.DriveFileId}/preview`,
    viewUrl: `https://drive.google.com/file/d/${row.DriveFileId}/view`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${row.DriveFileId}`
  };
}

export async function listCourses(userId, { category = '', search = '' } = {}) {
  const pool = await getPool();
  const req = pool.request().input('UserId', sql.Int, userId);

  let where = 'WHERE 1 = 1';
  if (category && category !== 'all') {
    req.input('Category', sql.NVarChar(80), category.trim());
    where += ' AND c.Category = @Category';
  }
  if (search && search.trim()) {
    req.input('Search', sql.NVarChar(200), `%${search.trim()}%`);
    where += ' AND (c.Title LIKE @Search OR c.Instructor LIKE @Search OR c.Description LIKE @Search)';
  }

  const res = await req.query(`
    SELECT
      c.*,
      (SELECT COUNT(*) FROM dbo.CourseModules m WHERE m.CourseId = c.Id) AS ModuleCount,
      SUM(CASE WHEN l.Id IS NOT NULL AND l.ResourceType = N'video' THEN 1 ELSE 0 END) AS VideoCount,
      SUM(CASE WHEN l.Id IS NOT NULL AND l.ResourceType <> N'video' THEN 1 ELSE 0 END) AS DocCount,
      COUNT(l.Id) AS TotalLessons,
      SUM(CASE WHEN p.IsCompleted = 1 THEN 1 ELSE 0 END) AS CompletedLessons
    FROM dbo.Courses c
    LEFT JOIN dbo.CourseLessons l ON l.CourseId = c.Id
    LEFT JOIN dbo.CourseLessonProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
    ${where}
    GROUP BY c.Id, c.Slug, c.Title, c.Instructor, c.Category, c.Level, c.Description,
             c.DriveFolderId, c.DriveAccount, c.SortOrder, c.CreatedAt, c.UpdatedAt
    ORDER BY c.SortOrder ASC, c.Id ASC;
  `);

  const courses = res.recordset.map(mapCourse);

  // Attach next uncompleted lesson (preferring video) for each course
  for (const course of courses) {
    const nextRes = await pool
      .request()
      .input('CourseId', sql.Int, course.id)
      .input('UserId', sql.Int, userId).query(`
        SELECT TOP 1 l.Id, l.Title, l.ResourceType, m.Title AS ModuleTitle
        FROM dbo.CourseLessons l
        INNER JOIN dbo.CourseModules m ON m.Id = l.ModuleId
        LEFT JOIN dbo.CourseLessonProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
        WHERE l.CourseId = @CourseId
        ORDER BY
          CASE WHEN ISNULL(p.IsCompleted, 0) = 0 THEN 0 ELSE 1 END ASC,
          CASE WHEN l.ResourceType = N'video' THEN 0 ELSE 1 END ASC,
          m.SortOrder ASC,
          l.SortOrder ASC,
          l.Id ASC;
      `);
    const nr = nextRes.recordset[0];
    course.nextLesson = nr
      ? { id: nr.Id, title: nr.Title, resourceType: nr.ResourceType, moduleTitle: nr.ModuleTitle }
      : null;
  }

  return courses;
}

export async function getCourseDetail(userId, slugOrId) {
  const pool = await getPool();
  const numericId = Number(slugOrId);
  const isNumeric =
    Number.isInteger(numericId) && numericId > 0 && String(numericId) === String(slugOrId).trim();

  const req = pool.request().input('UserId', sql.Int, userId);
  if (isNumeric) {
    req.input('CourseId', sql.Int, numericId);
  } else {
    req.input('Slug', sql.NVarChar(140), String(slugOrId).trim().toLowerCase());
  }

  const courseRes = await req.query(`
    SELECT TOP 1
      c.*,
      (SELECT COUNT(*) FROM dbo.CourseModules m WHERE m.CourseId = c.Id) AS ModuleCount,
      (SELECT COUNT(*) FROM dbo.CourseLessons l WHERE l.CourseId = c.Id AND l.ResourceType = N'video') AS VideoCount,
      (SELECT COUNT(*) FROM dbo.CourseLessons l WHERE l.CourseId = c.Id AND l.ResourceType <> N'video') AS DocCount,
      (SELECT COUNT(*) FROM dbo.CourseLessons l WHERE l.CourseId = c.Id) AS TotalLessons,
      (
        SELECT COUNT(*)
        FROM dbo.CourseLessons l
        INNER JOIN dbo.CourseLessonProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
        WHERE l.CourseId = c.Id AND p.IsCompleted = 1
      ) AS CompletedLessons
    FROM dbo.Courses c
    WHERE ${isNumeric ? 'c.Id = @CourseId' : 'LOWER(c.Slug) = @Slug'};
  `);

  const courseRow = courseRes.recordset[0];
  if (!courseRow) return null;

  const course = mapCourse(courseRow);

  const modRes = await pool
    .request()
    .input('CourseId', sql.Int, course.id).query(`
      SELECT * FROM dbo.CourseModules
      WHERE CourseId = @CourseId
      ORDER BY SortOrder ASC, Id ASC;
    `);

  const lessonRes = await pool
    .request()
    .input('CourseId', sql.Int, course.id)
    .input('UserId', sql.Int, userId).query(`
      SELECT
        l.*,
        p.IsCompleted, p.IsBookmarked, p.NotesMarkdown, p.PracticeChecklistJson, p.CompletedAt
      FROM dbo.CourseLessons l
      LEFT JOIN dbo.CourseLessonProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
      WHERE l.CourseId = @CourseId
      ORDER BY l.SortOrder ASC, l.Id ASC;
    `);

  const lessonsByModule = new Map();
  for (const row of lessonRes.recordset) {
    const mapped = mapCourseLesson(row);
    if (!lessonsByModule.has(mapped.moduleId)) {
      lessonsByModule.set(mapped.moduleId, []);
    }
    lessonsByModule.get(mapped.moduleId).push(mapped);
  }

  const modules = modRes.recordset.map((m) => {
    const lessons = lessonsByModule.get(m.Id) || [];
    const completedCount = lessons.filter((l) => l.isCompleted).length;
    return {
      id: m.Id,
      courseId: m.CourseId,
      driveFolderId: m.DriveFolderId,
      sectionLabel: m.SectionLabel || '',
      title: m.Title,
      sortOrder: Number(m.SortOrder ?? 0),
      completedCount,
      totalCount: lessons.length,
      lessons
    };
  });

  return { course, modules };
}

export async function upsertCourseLessonProgress(
  userId,
  lessonId,
  { isCompleted, isBookmarked, notesMarkdown, practiceChecklist }
) {
  const pool = await getPool();
  const lessonRes = await pool
    .request()
    .input('LessonId', sql.Int, lessonId)
    .query('SELECT TOP 1 * FROM dbo.CourseLessons WHERE Id = @LessonId;');

  const lesson = lessonRes.recordset[0];
  if (!lesson) return null;

  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('LessonId', sql.Int, lessonId)
    .query('SELECT TOP 1 * FROM dbo.CourseLessonProgress WHERE UserId = @UserId AND LessonId = @LessonId;');

  const prev = existingRes.recordset[0];
  const nextCompleted = isCompleted !== undefined ? Boolean(isCompleted) : Boolean(prev?.IsCompleted);
  const nextBookmarked = isBookmarked !== undefined ? Boolean(isBookmarked) : Boolean(prev?.IsBookmarked);
  const nextNotes = notesMarkdown !== undefined ? notesMarkdown : prev?.NotesMarkdown || '';
  const nextChecklistJson =
    practiceChecklist !== undefined
      ? JSON.stringify(Array.isArray(practiceChecklist) ? practiceChecklist : [])
      : prev?.PracticeChecklistJson || '[]';

  const completedAt =
    nextCompleted && !prev?.CompletedAt
      ? new Date()
      : nextCompleted
      ? prev?.CompletedAt || new Date()
      : null;

  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('LessonId', sql.Int, lessonId)
    .input('IsCompleted', sql.Bit, nextCompleted ? 1 : 0)
    .input('IsBookmarked', sql.Bit, nextBookmarked ? 1 : 0)
    .input('NotesMarkdown', sql.NVarChar(sql.MAX), nextNotes)
    .input('PracticeChecklistJson', sql.NVarChar(sql.MAX), nextChecklistJson)
    .input('CompletedAt', sql.DateTime2, completedAt).query(`
      IF EXISTS (SELECT 1 FROM dbo.CourseLessonProgress WHERE UserId = @UserId AND LessonId = @LessonId)
      BEGIN
        UPDATE dbo.CourseLessonProgress
        SET IsCompleted = @IsCompleted,
            IsBookmarked = @IsBookmarked,
            NotesMarkdown = @NotesMarkdown,
            PracticeChecklistJson = @PracticeChecklistJson,
            CompletedAt = @CompletedAt,
            UpdatedAt = SYSUTCDATETIME()
        WHERE UserId = @UserId AND LessonId = @LessonId;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.CourseLessonProgress (
          UserId, LessonId, IsCompleted, IsBookmarked, NotesMarkdown, PracticeChecklistJson, CompletedAt
        )
        VALUES (
          @UserId, @LessonId, @IsCompleted, @IsBookmarked, @NotesMarkdown, @PracticeChecklistJson, @CompletedAt
        );
      END
    `);

  const updatedDetail = await pool
    .request()
    .input('LessonId', sql.Int, lessonId)
    .input('UserId', sql.Int, userId).query(`
      SELECT l.*, p.IsCompleted, p.IsBookmarked, p.NotesMarkdown, p.PracticeChecklistJson, p.CompletedAt
      FROM dbo.CourseLessons l
      LEFT JOIN dbo.CourseLessonProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
      WHERE l.Id = @LessonId;
    `);

  const statsRes = await pool
    .request()
    .input('CourseId', sql.Int, lesson.CourseId)
    .input('UserId', sql.Int, userId).query(`
      SELECT
        COUNT(l.Id) AS TotalLessons,
        SUM(CASE WHEN p.IsCompleted = 1 THEN 1 ELSE 0 END) AS CompletedLessons
      FROM dbo.CourseLessons l
      LEFT JOIN dbo.CourseLessonProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
      WHERE l.CourseId = @CourseId;
    `);

  const st = statsRes.recordset[0];
  const totalLessons = Number(st.TotalLessons ?? 0);
  const completedLessons = Number(st.CompletedLessons ?? 0);

  return {
    progress: mapCourseLesson(updatedDetail.recordset[0]),
    courseStats: {
      courseId: lesson.CourseId,
      totalLessons,
      completedLessons,
      progressPct: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0
    }
  };
}

// ---------------- Listening Lessons (YouTube + Vietnamese Subtitles) ----------------

function mapListeningLesson(row) {
  if (!row) return null;
  let keyPhrases = [];
  let questions = [];
  try {
    keyPhrases = JSON.parse(row.KeyPhrasesJson || '[]');
  } catch {
    keyPhrases = [];
  }
  try {
    questions = JSON.parse(row.QuestionsJson || '[]');
  } catch {
    questions = [];
  }

  return {
    id: row.Id,
    slug: row.Slug,
    titleEn: row.TitleEn,
    titleVi: row.TitleVi,
    topic: row.Topic,
    level: row.Level,
    speaker: row.Speaker || '',
    channelName: row.ChannelName || '',
    youtubeId: row.YoutubeId,
    durationMinutes: Number(row.DurationMinutes ?? 5),
    hasViSub: Boolean(row.HasViSub),
    hasEnSub: Boolean(row.HasEnSub),
    summaryVi: row.SummaryVi || '',
    keyPhrases: Array.isArray(keyPhrases) ? keyPhrases : [],
    questions: Array.isArray(questions) ? questions : [],
    sortOrder: Number(row.SortOrder ?? 0),
    source: row.Source,
    createdByUserId: row.CreatedByUserId || null,
    createdAt: row.CreatedAt,
    completed: Boolean(row.Completed),
    quizScore: Number(row.QuizScore ?? 0),
    listenCount: Number(row.ListenCount ?? 0),
    notes: row.Notes || '',
    lastStudiedAt: row.LastStudiedAt || null
  };
}

export async function listListeningLessons(
  userId,
  { topic = '', level = '', search = '', status = 'all' } = {}
) {
  const pool = await getPool();
  const res = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT
      l.*,
      ISNULL(p.Completed, 0) AS Completed,
      ISNULL(p.QuizScore, 0) AS QuizScore,
      ISNULL(p.ListenCount, 0) AS ListenCount,
      p.Notes,
      p.LastStudiedAt
    FROM dbo.ListeningLessons l
    LEFT JOIN dbo.ListeningUserProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
    WHERE l.CreatedByUserId IS NULL OR l.CreatedByUserId = @UserId
    ORDER BY l.SortOrder ASC, l.Id ASC;
  `);

  const allLessons = res.recordset.map(mapListeningLesson);
  const topics = [...new Set(allLessons.map((item) => item.topic).filter(Boolean))];
  const summary = {
    totalLessons: allLessons.length,
    completedCount: allLessons.filter((item) => item.completed).length,
    totalMinutes: allLessons.reduce((sum, item) => sum + item.durationMinutes, 0),
    topicsCount: topics.length
  };

  let filtered = allLessons;
  if (topic && topic !== 'all') {
    filtered = filtered.filter((item) => item.topic === topic);
  }
  if (level && level !== 'all') {
    const upper = level.toUpperCase();
    filtered = filtered.filter((item) => item.level.toUpperCase().includes(upper));
  }
  if (status === 'completed') {
    filtered = filtered.filter((item) => item.completed);
  } else if (status === 'pending') {
    filtered = filtered.filter((item) => !item.completed);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.titleEn.toLowerCase().includes(q) ||
        item.titleVi.toLowerCase().includes(q) ||
        item.speaker.toLowerCase().includes(q) ||
        item.channelName.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
    );
  }

  return {
    summary,
    topics,
    lessons: filtered
  };
}

export async function createListeningLesson(userId, data) {
  const pool = await getPool();
  const slugBase = `custom-${userId}-${data.youtubeId}-${Date.now()}`;
  const inserted = await pool
    .request()
    .input('Slug', sql.NVarChar(140), slugBase)
    .input('TitleEn', sql.NVarChar(240), data.titleEn)
    .input('TitleVi', sql.NVarChar(240), data.titleVi)
    .input('Topic', sql.NVarChar(100), data.topic)
    .input('Level', sql.NVarChar(40), data.level || 'B1')
    .input('Speaker', sql.NVarChar(140), data.speaker || '')
    .input('ChannelName', sql.NVarChar(120), data.channelName || 'YouTube')
    .input('YoutubeId', sql.NVarChar(32), data.youtubeId)
    .input('DurationMinutes', sql.Int, Math.max(1, Number(data.durationMinutes || 5)))
    .input('HasViSub', sql.Bit, 1)
    .input('HasEnSub', sql.Bit, data.hasEnSub ? 1 : 0)
    .input('SummaryVi', sql.NVarChar(600), data.summaryVi || '')
    .input('KeyPhrasesJson', sql.NVarChar(sql.MAX), JSON.stringify(data.keyPhrases || []))
    .input('QuestionsJson', sql.NVarChar(sql.MAX), JSON.stringify(data.questions || []))
    .input('SortOrder', sql.Int, 999)
    .input('Source', sql.NVarChar(32), 'user')
    .input('CreatedByUserId', sql.Int, userId).query(`
      INSERT INTO dbo.ListeningLessons (
        Slug, TitleEn, TitleVi, Topic, Level, Speaker, ChannelName, YoutubeId,
        DurationMinutes, HasViSub, HasEnSub, SummaryVi, KeyPhrasesJson, QuestionsJson,
        SortOrder, Source, CreatedByUserId
      )
      OUTPUT INSERTED.*
      VALUES (
        @Slug, @TitleEn, @TitleVi, @Topic, @Level, @Speaker, @ChannelName, @YoutubeId,
        @DurationMinutes, @HasViSub, @HasEnSub, @SummaryVi, @KeyPhrasesJson, @QuestionsJson,
        @SortOrder, @Source, @CreatedByUserId
      );
    `);

  return mapListeningLesson(inserted.recordset[0]);
}

export async function deleteListeningLesson(userId, lessonId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('LessonId', sql.Int, lessonId)
    .input('UserId', sql.Int, userId).query(`
      DELETE FROM dbo.ListeningLessons
      WHERE Id = @LessonId AND CreatedByUserId = @UserId;
    `);
  return (res.rowsAffected?.[0] || 0) > 0;
}

export async function upsertListeningProgress(
  userId,
  lessonId,
  { completed, quizScore, incrementListen = false, notes }
) {
  const pool = await getPool();
  const lessonRes = await pool
    .request()
    .input('LessonId', sql.Int, lessonId)
    .query('SELECT TOP 1 Id FROM dbo.ListeningLessons WHERE Id = @LessonId;');
  if (lessonRes.recordset.length === 0) return null;

  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('LessonId', sql.Int, lessonId)
    .query(
      'SELECT TOP 1 * FROM dbo.ListeningUserProgress WHERE UserId = @UserId AND LessonId = @LessonId;'
    );

  const prev = existingRes.recordset[0];
  const nextCompleted = completed !== undefined ? Boolean(completed) : Boolean(prev?.Completed);
  const nextQuizScore =
    quizScore !== undefined
      ? Math.max(Number(prev?.QuizScore ?? 0), Math.min(100, Math.max(0, Number(quizScore))))
      : Number(prev?.QuizScore ?? 0);
  const nextListenCount = Number(prev?.ListenCount ?? 0) + (incrementListen ? 1 : 0);
  const nextNotes = notes !== undefined ? String(notes) : prev?.Notes || '';

  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('LessonId', sql.Int, lessonId)
    .input('Completed', sql.Bit, nextCompleted ? 1 : 0)
    .input('QuizScore', sql.Int, nextQuizScore)
    .input('ListenCount', sql.Int, nextListenCount)
    .input('Notes', sql.NVarChar(sql.MAX), nextNotes).query(`
      IF EXISTS (SELECT 1 FROM dbo.ListeningUserProgress WHERE UserId = @UserId AND LessonId = @LessonId)
      BEGIN
        UPDATE dbo.ListeningUserProgress
        SET Completed = @Completed,
            QuizScore = @QuizScore,
            ListenCount = @ListenCount,
            Notes = @Notes,
            LastStudiedAt = SYSUTCDATETIME()
        WHERE UserId = @UserId AND LessonId = @LessonId;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.ListeningUserProgress (UserId, LessonId, Completed, QuizScore, ListenCount, Notes)
        VALUES (@UserId, @LessonId, @Completed, @QuizScore, @ListenCount, @Notes);
      END
    `);

  return {
    lessonId,
    completed: nextCompleted,
    quizScore: nextQuizScore,
    listenCount: nextListenCount,
    notes: nextNotes
  };
}

// ---------------- AI Roleplay Conversations ----------------

function safeParseJsonObject(raw) {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function mapConversationSession(row) {
  if (!row) return null;
  return {
    id: row.Id,
    userId: row.UserId,
    scenarioSlug: row.ScenarioSlug,
    titleVi: row.TitleVi,
    titleEn: row.TitleEn,
    topic: row.Topic,
    level: row.Level,
    persona: row.Persona,
    customContext: row.CustomContext || '',
    missions: safeParseJsonArray(row.MissionsJson),
    status: row.Status || 'active',
    engineUsed: row.EngineUsed || 'offline',
    turnCount: Number(row.TurnCount ?? 0),
    summary: safeParseJsonObject(row.SummaryJson),
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

function mapConversationMessage(row) {
  if (!row) return null;
  return {
    id: row.Id,
    sessionId: row.SessionId,
    role: row.Role,
    contentEn: row.ContentEn,
    contentVi: row.ContentVi || '',
    feedback: safeParseJsonObject(row.FeedbackJson),
    hints: safeParseJsonObject(row.HintsJson),
    pronunciationScore:
      row.PronunciationScore !== null && row.PronunciationScore !== undefined
        ? Number(row.PronunciationScore)
        : null,
    createdAt: row.CreatedAt
  };
}

export async function createConversationSession(userId, data) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('ScenarioSlug', sql.NVarChar(120), data.scenarioSlug)
    .input('TitleVi', sql.NVarChar(200), data.titleVi)
    .input('TitleEn', sql.NVarChar(200), data.titleEn)
    .input('Topic', sql.NVarChar(100), data.topic)
    .input('Level', sql.NVarChar(32), data.level || 'A2')
    .input('Persona', sql.NVarChar(160), data.persona)
    .input('CustomContext', sql.NVarChar(600), data.customContext || '')
    .input('MissionsJson', sql.NVarChar(sql.MAX), JSON.stringify(data.missions || []))
    .input('Status', sql.NVarChar(32), 'active')
    .input('EngineUsed', sql.NVarChar(32), data.engineUsed || 'offline')
    .input('TurnCount', sql.Int, 0).query(`
      INSERT INTO dbo.ConversationSessions (
        UserId, ScenarioSlug, TitleVi, TitleEn, Topic, Level, Persona,
        CustomContext, MissionsJson, Status, EngineUsed, TurnCount
      )
      OUTPUT INSERTED.*
      VALUES (
        @UserId, @ScenarioSlug, @TitleVi, @TitleEn, @Topic, @Level, @Persona,
        @CustomContext, @MissionsJson, @Status, @EngineUsed, @TurnCount
      );
    `);
  return mapConversationSession(res.recordset[0]);
}

export async function listConversationSessions(userId, limit = 20) {
  const pool = await getPool();
  const safeLimit = Math.min(Math.max(Number(limit || 20), 1), 100);
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Limit', sql.Int, safeLimit).query(`
      SELECT TOP (@Limit) *
      FROM dbo.ConversationSessions
      WHERE UserId = @UserId
      ORDER BY UpdatedAt DESC, Id DESC;
    `);
  return res.recordset.map(mapConversationSession);
}

export async function getConversationDetail(userId, sessionId) {
  const pool = await getPool();
  const sessionRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId)
    .query('SELECT TOP 1 * FROM dbo.ConversationSessions WHERE UserId = @UserId AND Id = @Id;');

  const sessionRow = sessionRes.recordset[0];
  if (!sessionRow) return null;

  const msgRes = await pool
    .request()
    .input('SessionId', sql.Int, sessionRow.Id)
    .query('SELECT * FROM dbo.ConversationMessages WHERE SessionId = @SessionId ORDER BY Id ASC;');

  return {
    session: mapConversationSession(sessionRow),
    messages: msgRes.recordset.map(mapConversationMessage)
  };
}

export async function appendConversationMessage(
  sessionId,
  { role, contentEn, contentVi = '', feedback = null, hints = null, pronunciationScore = null }
) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('SessionId', sql.Int, sessionId)
    .input('Role', sql.NVarChar(16), role)
    .input('ContentEn', sql.NVarChar(sql.MAX), contentEn)
    .input('ContentVi', sql.NVarChar(sql.MAX), contentVi || '')
    .input('FeedbackJson', sql.NVarChar(sql.MAX), feedback ? JSON.stringify(feedback) : null)
    .input('HintsJson', sql.NVarChar(sql.MAX), hints ? JSON.stringify(hints) : null)
    .input(
      'PronunciationScore',
      sql.Int,
      pronunciationScore !== null && pronunciationScore !== undefined
        ? Math.max(0, Math.min(100, Math.round(Number(pronunciationScore))))
        : null
    ).query(`
      INSERT INTO dbo.ConversationMessages (
        SessionId, Role, ContentEn, ContentVi, FeedbackJson, HintsJson, PronunciationScore
      )
      OUTPUT INSERTED.*
      VALUES (
        @SessionId, @Role, @ContentEn, @ContentVi, @FeedbackJson, @HintsJson, @PronunciationScore
      );
    `);

  return mapConversationMessage(res.recordset[0]);
}

export async function updateConversationMessageFeedback(messageId, feedback) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('Id', sql.Int, messageId)
    .input('FeedbackJson', sql.NVarChar(sql.MAX), feedback ? JSON.stringify(feedback) : null).query(`
      UPDATE dbo.ConversationMessages
      SET FeedbackJson = @FeedbackJson
      OUTPUT INSERTED.*
      WHERE Id = @Id;
    `);
  return mapConversationMessage(res.recordset[0]);
}

export async function updateConversationSession(
  userId,
  sessionId,
  { missions, status, engineUsed, turnCount, summary }
) {
  const pool = await getPool();
  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId)
    .query('SELECT TOP 1 * FROM dbo.ConversationSessions WHERE UserId = @UserId AND Id = @Id;');

  const prev = existingRes.recordset[0];
  if (!prev) return null;

  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId)
    .input(
      'MissionsJson',
      sql.NVarChar(sql.MAX),
      missions !== undefined ? JSON.stringify(missions) : prev.MissionsJson
    )
    .input('Status', sql.NVarChar(32), status !== undefined ? status : prev.Status)
    .input('EngineUsed', sql.NVarChar(32), engineUsed !== undefined ? engineUsed : prev.EngineUsed)
    .input('TurnCount', sql.Int, turnCount !== undefined ? Number(turnCount) : Number(prev.TurnCount))
    .input(
      'SummaryJson',
      sql.NVarChar(sql.MAX),
      summary !== undefined ? (summary ? JSON.stringify(summary) : null) : prev.SummaryJson
    ).query(`
      UPDATE dbo.ConversationSessions
      SET MissionsJson = @MissionsJson,
          Status = @Status,
          EngineUsed = @EngineUsed,
          TurnCount = @TurnCount,
          SummaryJson = @SummaryJson,
          UpdatedAt = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE UserId = @UserId AND Id = @Id;
    `);

  return mapConversationSession(res.recordset[0]);
}

export async function deleteConversationSession(userId, sessionId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId).query(`
      DELETE FROM dbo.ConversationSessions
      WHERE UserId = @UserId AND Id = @Id;
    `);
  return (res.rowsAffected?.[0] || 0) > 0;
}

// ---------------- IT English Studio ----------------

function parseJsonSafe(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapItDocument(row) {
  if (!row) return null;
  return {
    id: row.Id,
    slug: row.Slug,
    titleEn: row.TitleEn,
    titleVi: row.TitleVi,
    domain: row.Domain,
    docType: row.DocType,
    level: row.Level,
    estimatedMinutes: Number(row.EstimatedMinutes ?? 6),
    summaryVi: row.SummaryVi || '',
    readingStrategyVi: row.ReadingStrategyVi || '',
    paragraphs: parseJsonSafe(row.ParagraphsJson, []),
    terms: parseJsonSafe(row.TermsJson, []),
    questions: parseJsonSafe(row.QuestionsJson, []),
    sortOrder: Number(row.SortOrder ?? 0),
    completed: Boolean(row.Completed),
    quizScore: Number(row.QuizScore ?? 0),
    readCount: Number(row.ReadCount ?? 0),
    savedNotes: row.SavedNotes || '',
    lastStudiedAt: row.LastStudiedAt || null
  };
}

function mapItListeningLesson(row) {
  if (!row) return null;
  return {
    id: row.Id,
    slug: row.Slug,
    titleEn: row.TitleEn,
    titleVi: row.TitleVi,
    topic: row.Topic,
    level: row.Level,
    speaker: row.Speaker || '',
    channelName: row.ChannelName || '',
    youtubeId: row.YoutubeId,
    durationMinutes: Number(row.DurationMinutes ?? 5),
    hasViSub: Boolean(row.HasViSub),
    hasEnSub: Boolean(row.HasEnSub),
    summaryVi: row.SummaryVi || '',
    keyPhrases: parseJsonSafe(row.KeyPhrasesJson, []),
    questions: parseJsonSafe(row.QuestionsJson, []),
    dictationClips: parseJsonSafe(row.DictationClipsJson, []),
    sortOrder: Number(row.SortOrder ?? 0),
    completed: Boolean(row.Completed),
    quizScore: Number(row.QuizScore ?? 0),
    dictationScore: Number(row.DictationScore ?? 0),
    listenCount: Number(row.ListenCount ?? 0),
    notes: row.Notes || '',
    lastStudiedAt: row.LastStudiedAt || null
  };
}

export async function listItDocuments(userId, { domain = '', level = '', search = '' } = {}) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId).query(`
      SELECT
        d.*,
        ISNULL(p.Completed, 0) AS Completed,
        ISNULL(p.QuizScore, 0) AS QuizScore,
        ISNULL(p.ReadCount, 0) AS ReadCount,
        p.SavedNotes,
        p.LastStudiedAt
      FROM dbo.ItDocuments d
      LEFT JOIN dbo.ItDocProgress p ON p.DocumentId = d.Id AND p.UserId = @UserId
      ORDER BY d.SortOrder ASC, d.Id ASC;
    `);

  let items = res.recordset.map(mapItDocument);
  if (domain && domain !== 'all') {
    items = items.filter((d) => d.domain.toLowerCase() === domain.trim().toLowerCase());
  }
  if (level && level !== 'all') {
    const lvl = level.trim().toUpperCase();
    items = items.filter((d) => d.level.toUpperCase().includes(lvl));
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (d) =>
        d.titleEn.toLowerCase().includes(q) ||
        d.titleVi.toLowerCase().includes(q) ||
        d.domain.toLowerCase().includes(q) ||
        d.summaryVi.toLowerCase().includes(q) ||
        (d.terms || []).some((t) => String(t.term || '').toLowerCase().includes(q))
    );
  }
  return items;
}

export async function getItDocumentBySlugOrId(userId, slugOrId) {
  const pool = await getPool();
  const numId = Number(slugOrId);
  const isNum = Number.isInteger(numId) && numId > 0;
  const req = pool.request().input('UserId', sql.Int, userId);

  let sqlText = '';
  if (isNum) {
    req.input('Id', sql.Int, numId);
    sqlText = `
      SELECT TOP 1
        d.*,
        ISNULL(p.Completed, 0) AS Completed,
        ISNULL(p.QuizScore, 0) AS QuizScore,
        ISNULL(p.ReadCount, 0) AS ReadCount,
        p.SavedNotes,
        p.LastStudiedAt
      FROM dbo.ItDocuments d
      LEFT JOIN dbo.ItDocProgress p ON p.DocumentId = d.Id AND p.UserId = @UserId
      WHERE d.Id = @Id;
    `;
  } else {
    req.input('Slug', sql.NVarChar(140), String(slugOrId || '').trim());
    sqlText = `
      SELECT TOP 1
        d.*,
        ISNULL(p.Completed, 0) AS Completed,
        ISNULL(p.QuizScore, 0) AS QuizScore,
        ISNULL(p.ReadCount, 0) AS ReadCount,
        p.SavedNotes,
        p.LastStudiedAt
      FROM dbo.ItDocuments d
      LEFT JOIN dbo.ItDocProgress p ON p.DocumentId = d.Id AND p.UserId = @UserId
      WHERE d.Slug = @Slug;
    `;
  }

  const res = await req.query(sqlText);
  return mapItDocument(res.recordset[0]);
}

export async function upsertItDocProgress(
  userId,
  documentId,
  { completed, quizScore, incrementRead, savedNotes } = {}
) {
  const pool = await getPool();
  const docCheck = await pool
    .request()
    .input('DocumentId', sql.Int, documentId)
    .query('SELECT TOP 1 Id FROM dbo.ItDocuments WHERE Id = @DocumentId;');
  if (docCheck.recordset.length === 0) return null;

  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DocumentId', sql.Int, documentId)
    .query('SELECT TOP 1 * FROM dbo.ItDocProgress WHERE UserId = @UserId AND DocumentId = @DocumentId;');

  const prev = existingRes.recordset[0];
  const nextCompleted = completed !== undefined ? (completed ? 1 : 0) : prev ? (prev.Completed ? 1 : 0) : 0;
  const nextQuizScore =
    quizScore !== undefined
      ? Math.max(prev ? Number(prev.QuizScore || 0) : 0, Math.min(100, Math.max(0, Number(quizScore))))
      : prev
      ? Number(prev.QuizScore || 0)
      : 0;
  const nextReadCount = (prev ? Number(prev.ReadCount || 0) : 0) + (incrementRead ? 1 : 0);
  const nextNotes = savedNotes !== undefined ? savedNotes : prev ? prev.SavedNotes || '' : '';

  if (prev) {
    await pool
      .request()
      .input('Id', sql.Int, prev.Id)
      .input('Completed', sql.Bit, nextCompleted)
      .input('QuizScore', sql.Int, nextQuizScore)
      .input('ReadCount', sql.Int, nextReadCount)
      .input('SavedNotes', sql.NVarChar(sql.MAX), nextNotes).query(`
        UPDATE dbo.ItDocProgress
        SET Completed = @Completed,
            QuizScore = @QuizScore,
            ReadCount = @ReadCount,
            SavedNotes = @SavedNotes,
            LastStudiedAt = SYSUTCDATETIME()
        WHERE Id = @Id;
      `);
  } else {
    await pool
      .request()
      .input('UserId', sql.Int, userId)
      .input('DocumentId', sql.Int, documentId)
      .input('Completed', sql.Bit, nextCompleted)
      .input('QuizScore', sql.Int, nextQuizScore)
      .input('ReadCount', sql.Int, nextReadCount)
      .input('SavedNotes', sql.NVarChar(sql.MAX), nextNotes).query(`
        INSERT INTO dbo.ItDocProgress (
          UserId, DocumentId, Completed, QuizScore, ReadCount, SavedNotes
        )
        VALUES (
          @UserId, @DocumentId, @Completed, @QuizScore, @ReadCount, @SavedNotes
        );
      `);
  }

  return getItDocumentBySlugOrId(userId, documentId);
}

export async function listItListeningLessons(userId, { topic = '', level = '', search = '' } = {}) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId).query(`
      SELECT
        l.*,
        ISNULL(p.Completed, 0) AS Completed,
        ISNULL(p.QuizScore, 0) AS QuizScore,
        ISNULL(p.DictationScore, 0) AS DictationScore,
        ISNULL(p.ListenCount, 0) AS ListenCount,
        p.Notes,
        p.LastStudiedAt
      FROM dbo.ItListeningLessons l
      LEFT JOIN dbo.ItListeningProgress p ON p.LessonId = l.Id AND p.UserId = @UserId
      ORDER BY l.SortOrder ASC, l.Id ASC;
    `);

  let items = res.recordset.map(mapItListeningLesson);
  if (topic && topic !== 'all') {
    items = items.filter((l) => l.topic.toLowerCase() === topic.trim().toLowerCase());
  }
  if (level && level !== 'all') {
    const lvl = level.trim().toUpperCase();
    items = items.filter((l) => l.level.toUpperCase().includes(lvl));
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (l) =>
        l.titleEn.toLowerCase().includes(q) ||
        l.titleVi.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q) ||
        l.speaker.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function upsertItListeningProgress(
  userId,
  lessonId,
  { completed, quizScore, dictationScore, incrementListen, notes } = {}
) {
  const pool = await getPool();
  const lessonCheck = await pool
    .request()
    .input('LessonId', sql.Int, lessonId)
    .query('SELECT TOP 1 Id FROM dbo.ItListeningLessons WHERE Id = @LessonId;');
  if (lessonCheck.recordset.length === 0) return null;

  const existingRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('LessonId', sql.Int, lessonId)
    .query('SELECT TOP 1 * FROM dbo.ItListeningProgress WHERE UserId = @UserId AND LessonId = @LessonId;');

  const prev = existingRes.recordset[0];
  const nextCompleted = completed !== undefined ? (completed ? 1 : 0) : prev ? (prev.Completed ? 1 : 0) : 0;
  const nextQuizScore =
    quizScore !== undefined
      ? Math.max(prev ? Number(prev.QuizScore || 0) : 0, Math.min(100, Math.max(0, Number(quizScore))))
      : prev
      ? Number(prev.QuizScore || 0)
      : 0;
  const nextDictationScore =
    dictationScore !== undefined
      ? Math.max(prev ? Number(prev.DictationScore || 0) : 0, Math.min(100, Math.max(0, Number(dictationScore))))
      : prev
      ? Number(prev.DictationScore || 0)
      : 0;
  const nextListenCount = (prev ? Number(prev.ListenCount || 0) : 0) + (incrementListen ? 1 : 0);
  const nextNotes = notes !== undefined ? notes : prev ? prev.Notes || '' : '';

  if (prev) {
    await pool
      .request()
      .input('Id', sql.Int, prev.Id)
      .input('Completed', sql.Bit, nextCompleted)
      .input('QuizScore', sql.Int, nextQuizScore)
      .input('DictationScore', sql.Int, nextDictationScore)
      .input('ListenCount', sql.Int, nextListenCount)
      .input('Notes', sql.NVarChar(sql.MAX), nextNotes).query(`
        UPDATE dbo.ItListeningProgress
        SET Completed = @Completed,
            QuizScore = @QuizScore,
            DictationScore = @DictationScore,
            ListenCount = @ListenCount,
            Notes = @Notes,
            LastStudiedAt = SYSUTCDATETIME()
        WHERE Id = @Id;
      `);
  } else {
    await pool
      .request()
      .input('UserId', sql.Int, userId)
      .input('LessonId', sql.Int, lessonId)
      .input('Completed', sql.Bit, nextCompleted)
      .input('QuizScore', sql.Int, nextQuizScore)
      .input('DictationScore', sql.Int, nextDictationScore)
      .input('ListenCount', sql.Int, nextListenCount)
      .input('Notes', sql.NVarChar(sql.MAX), nextNotes).query(`
        INSERT INTO dbo.ItListeningProgress (
          UserId, LessonId, Completed, QuizScore, DictationScore, ListenCount, Notes
        )
        VALUES (
          @UserId, @LessonId, @Completed, @QuizScore, @DictationScore, @ListenCount, @Notes
        );
      `);
  }

  const updatedList = await listItListeningLessons(userId);
  return updatedList.find((item) => item.id === lessonId) || null;
}

export async function getItEnglishSummary(userId) {
  const pool = await getPool();
  const docsStats = await pool
    .request()
    .input('UserId', sql.Int, userId).query(`
      SELECT
        COUNT(d.Id) AS TotalDocs,
        SUM(CASE WHEN p.Completed = 1 THEN 1 ELSE 0 END) AS CompletedDocs,
        AVG(CASE WHEN p.QuizScore > 0 THEN CAST(p.QuizScore AS FLOAT) ELSE NULL END) AS AvgDocQuiz
      FROM dbo.ItDocuments d
      LEFT JOIN dbo.ItDocProgress p ON p.DocumentId = d.Id AND p.UserId = @UserId;
    `);

  const listStats = await pool
    .request()
    .input('UserId', sql.Int, userId).query(`
      SELECT
        COUNT(l.Id) AS TotalVideos,
        SUM(CASE WHEN p.Completed = 1 THEN 1 ELSE 0 END) AS CompletedVideos,
        AVG(CASE WHEN p.QuizScore > 0 THEN CAST(p.QuizScore AS FLOAT) ELSE NULL END) AS AvgVideoQuiz
      FROM dbo.ItListeningLessons l
      LEFT JOIN dbo.ItListeningProgress p ON p.LessonId = l.Id AND p.UserId = @UserId;
    `);

  const deckTitle = '[IT English] Từ vựng chuyên ngành';
  const deck = await findDeckByTitle(userId, deckTitle);
  let itSavedCardsCount = 0;
  if (deck) {
    const cardCountRes = await pool
      .request()
      .input('DeckId', sql.Int, deck.id)
      .query('SELECT COUNT(*) AS Total FROM dbo.Flashcards WHERE DeckId = @DeckId;');
    itSavedCardsCount = Number(cardCountRes.recordset[0]?.Total ?? 0);
  }

  const dRow = docsStats.recordset[0] || {};
  const lRow = listStats.recordset[0] || {};

  return {
    totalDocs: Number(dRow.TotalDocs ?? 0),
    completedDocs: Number(dRow.CompletedDocs ?? 0),
    avgDocQuiz: Math.round(Number(dRow.AvgDocQuiz ?? 0)),
    totalVideos: Number(lRow.TotalVideos ?? 0),
    completedVideos: Number(lRow.CompletedVideos ?? 0),
    avgVideoQuiz: Math.round(Number(lRow.AvgVideoQuiz ?? 0)),
    itDeckId: deck ? deck.id : null,
    itDeckTitle: deckTitle,
    itSavedCardsCount
  };
}

export async function saveItTermsToDeck(
  userId,
  terms,
  deckTitle = '[IT English] Từ vựng chuyên ngành'
) {
  let deck = await findDeckByTitle(userId, deckTitle);
  if (!deck) {
    deck = await createDeck(userId, {
      title: deckTitle,
      description:
        'Các thuật ngữ, collocation và False Friends tiếng Anh chuyên ngành IT được lưu từ IT English Studio.',
      category: 'IT English',
      level: 'B1-B2',
      source: 'it_studio'
    });
  }

  const normalizedCards = (terms || [])
    .filter((t) => t && t.term && t.meaningVi)
    .map((t) => ({
      term: String(t.term).trim().slice(0, 200),
      phonetic: String(t.phonetic || '').trim().slice(0, 120),
      partOfSpeech: String(t.partOfSpeech || 'IT term').trim().slice(0, 60),
      meaningVi: String(t.meaningVi).trim().slice(0, 300),
      collocation: String(t.domain || 'IT English').trim().slice(0, 250),
      exampleEn: String(t.exampleEn || '').trim().slice(0, 600),
      exampleVi: String(t.exampleVi || '').trim().slice(0, 600),
      memoryTip: String(t.falseFriendNoteVi || t.memoryTip || '').trim().slice(0, 500)
    }));

  const results = await upsertCardsBatch(userId, deck.id, normalizedCards, 'it_studio');
  const addedCount = (results || []).filter((r) => r.action === 'created').length;
  const updatedCount = (results || []).filter((r) => r.action === 'updated').length;
  const updatedDeck = await getDeckById(userId, deck.id);

  return {
    deck: updatedDeck,
    addedCount,
    updatedCount,
    totalInDeck: updatedDeck?.cardCount ?? addedCount + updatedCount
  };
}

// ---------------- Production Teacher Skills & Teaching Sessions ----------------

function mapTeacherSkill(row) {
  if (!row) return null;
  return {
    id: row.Id,
    slug: row.Slug,
    name: row.Name,
    category: row.Category,
    description: row.Description || '',
    promptMarkdown: row.PromptMarkdown || '',
    isDefault: Boolean(row.IsDefault),
    isActive: Boolean(row.IsActive),
    version: Number(row.Version ?? 1),
    updatedBy: row.UpdatedBy || 'system',
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

function mapTeachingSession(row) {
  if (!row) return null;
  return {
    id: row.Id,
    userId: row.UserId,
    skillSlug: row.SkillSlug,
    titleVi: row.TitleVi,
    focusMode: row.FocusMode,
    topic: row.Topic,
    level: row.Level,
    durationMinutes: Number(row.DurationMinutes ?? 25),
    engineUsed: row.EngineUsed || 'offline',
    diagnosisVi: row.DiagnosisVi || '',
    summaryVi: row.SummaryVi || '',
    todayDeckId: row.TodayDeckId ? Number(row.TodayDeckId) : null,
    grammarTopicSlug: row.GrammarTopicSlug || '',
    grammarTopicTitle: row.GrammarTopicTitle || '',
    planSteps: parseJsonSafe(row.PlanStepsJson, []),
    taughtChunks: parseJsonSafe(row.TaughtChunksJson, []),
    warmupQuestions: parseJsonSafe(row.WarmupJson, []),
    outputTask: parseJsonSafe(row.OutputTaskJson, null),
    warmupScore: Number(row.WarmupScore ?? 0),
    completedStepsCount: Number(row.CompletedStepsCount ?? 0),
    status: row.Status || 'active',
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

export async function listTeacherSkills({ onlyActive = false } = {}) {
  const pool = await getPool();
  const where = onlyActive ? 'WHERE IsActive = 1' : '';
  const res = await pool.request().query(`
    SELECT *
    FROM dbo.TeacherSkills
    ${where}
    ORDER BY IsDefault DESC, Id ASC;
  `);
  return res.recordset.map(mapTeacherSkill);
}

export async function getTeacherSkillBySlug(slug) {
  const pool = await getPool();
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return null;
  const res = await pool
    .request()
    .input('Slug', sql.NVarChar(100), cleanSlug)
    .query('SELECT TOP 1 * FROM dbo.TeacherSkills WHERE LOWER(Slug) = @Slug;');
  return mapTeacherSkill(res.recordset[0]);
}

export async function upsertTeacherSkill(
  { slug, name, category = 'general', description = '', promptMarkdown, isDefault, isActive = true },
  updatedBy = 'user'
) {
  const pool = await getPool();
  const cleanSlug = String(slug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-');
  if (!cleanSlug) throw new Error('Skill slug is required.');

  const existing = await getTeacherSkillBySlug(cleanSlug);
  if (isDefault) {
    await pool.request().query('UPDATE dbo.TeacherSkills SET IsDefault = 0 WHERE IsDefault = 1;');
  }

  if (existing) {
    await pool
      .request()
      .input('Slug', sql.NVarChar(100), cleanSlug)
      .input('Name', sql.NVarChar(160), (name || existing.name).trim())
      .input('Category', sql.NVarChar(60), category || existing.category)
      .input('Description', sql.NVarChar(400), description !== undefined ? description : existing.description)
      .input('PromptMarkdown', sql.NVarChar(sql.MAX), promptMarkdown !== undefined ? promptMarkdown : existing.promptMarkdown)
      .input('IsDefault', sql.Bit, isDefault !== undefined ? (isDefault ? 1 : 0) : existing.isDefault ? 1 : 0)
      .input('IsActive', sql.Bit, isActive !== undefined ? (isActive ? 1 : 0) : existing.isActive ? 1 : 0)
      .input('UpdatedBy', sql.NVarChar(40), updatedBy).query(`
        UPDATE dbo.TeacherSkills
        SET Name = @Name,
            Category = @Category,
            Description = @Description,
            PromptMarkdown = @PromptMarkdown,
            IsDefault = @IsDefault,
            IsActive = @IsActive,
            Version = Version + 1,
            UpdatedBy = @UpdatedBy,
            UpdatedAt = SYSUTCDATETIME()
        WHERE Slug = @Slug;
      `);
  } else {
    await pool
      .request()
      .input('Slug', sql.NVarChar(100), cleanSlug)
      .input('Name', sql.NVarChar(160), (name || cleanSlug).trim())
      .input('Category', sql.NVarChar(60), category || 'general')
      .input('Description', sql.NVarChar(400), description || '')
      .input('PromptMarkdown', sql.NVarChar(sql.MAX), promptMarkdown || '')
      .input('IsDefault', sql.Bit, isDefault ? 1 : 0)
      .input('IsActive', sql.Bit, isActive ? 1 : 0)
      .input('UpdatedBy', sql.NVarChar(40), updatedBy).query(`
        INSERT INTO dbo.TeacherSkills (
          Slug, Name, Category, Description, PromptMarkdown, IsDefault, IsActive, UpdatedBy
        )
        VALUES (
          @Slug, @Name, @Category, @Description, @PromptMarkdown, @IsDefault, @IsActive, @UpdatedBy
        );
      `);
  }

  return getTeacherSkillBySlug(cleanSlug);
}

export async function listTeachingSessions(userId, limit = 15) {
  const pool = await getPool();
  const safeLimit = Math.min(Math.max(Number(limit || 15), 1), 50);
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Limit', sql.Int, safeLimit).query(`
      SELECT TOP (@Limit) *
      FROM dbo.TeachingSessions
      WHERE UserId = @UserId
      ORDER BY CreatedAt DESC, Id DESC;
    `);
  return res.recordset.map(mapTeachingSession);
}

export async function getTeachingSessionById(userId, sessionId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId).query(`
      SELECT TOP 1 *
      FROM dbo.TeachingSessions
      WHERE UserId = @UserId AND Id = @Id;
    `);
  return mapTeachingSession(res.recordset[0]);
}

export async function createTeachingSession(userId, data) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('SkillSlug', sql.NVarChar(100), data.skillSlug || 'daily-start-coach')
    .input('TitleVi', sql.NVarChar(240), data.titleVi)
    .input('FocusMode', sql.NVarChar(60), data.focusMode || 'auto')
    .input('Topic', sql.NVarChar(160), data.topic || 'Daily Communication')
    .input('Level', sql.NVarChar(40), data.level || 'B1')
    .input('DurationMinutes', sql.Int, Number(data.durationMinutes || 25))
    .input('EngineUsed', sql.NVarChar(32), data.engineUsed || 'offline')
    .input('DiagnosisVi', sql.NVarChar(1000), data.diagnosisVi || '')
    .input('SummaryVi', sql.NVarChar(600), data.summaryVi || '')
    .input('TodayDeckId', sql.Int, data.todayDeckId || null)
    .input('GrammarTopicSlug', sql.NVarChar(120), data.grammarTopicSlug || '')
    .input('GrammarTopicTitle', sql.NVarChar(160), data.grammarTopicTitle || '')
    .input('PlanStepsJson', sql.NVarChar(sql.MAX), JSON.stringify(data.planSteps || []))
    .input('TaughtChunksJson', sql.NVarChar(sql.MAX), JSON.stringify(data.taughtChunks || []))
    .input('WarmupJson', sql.NVarChar(sql.MAX), JSON.stringify(data.warmupQuestions || []))
    .input('OutputTaskJson', sql.NVarChar(sql.MAX), data.outputTask ? JSON.stringify(data.outputTask) : null)
    .input('Status', sql.NVarChar(32), data.status || 'active').query(`
      INSERT INTO dbo.TeachingSessions (
        UserId, SkillSlug, TitleVi, FocusMode, Topic, Level, DurationMinutes, EngineUsed,
        DiagnosisVi, SummaryVi, TodayDeckId, GrammarTopicSlug, GrammarTopicTitle,
        PlanStepsJson, TaughtChunksJson, WarmupJson, OutputTaskJson, Status
      )
      OUTPUT INSERTED.*
      VALUES (
        @UserId, @SkillSlug, @TitleVi, @FocusMode, @Topic, @Level, @DurationMinutes, @EngineUsed,
        @DiagnosisVi, @SummaryVi, @TodayDeckId, @GrammarTopicSlug, @GrammarTopicTitle,
        @PlanStepsJson, @TaughtChunksJson, @WarmupJson, @OutputTaskJson, @Status
      );
    `);

  return mapTeachingSession(res.recordset[0]);
}

export async function updateTeachingSession(
  userId,
  sessionId,
  { planSteps, warmupQuestions, outputTask, warmupScore, completedStepsCount, status } = {}
) {
  const existing = await getTeachingSessionById(userId, sessionId);
  if (!existing) return null;

  const pool = await getPool();
  const nextSteps = planSteps !== undefined ? planSteps : existing.planSteps;
  const nextCompletedCount =
    completedStepsCount !== undefined
      ? Number(completedStepsCount)
      : Array.isArray(nextSteps)
      ? nextSteps.filter((s) => Boolean(s.completed)).length
      : existing.completedStepsCount;

  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId)
    .input('PlanStepsJson', sql.NVarChar(sql.MAX), JSON.stringify(nextSteps || []))
    .input(
      'WarmupJson',
      sql.NVarChar(sql.MAX),
      JSON.stringify(warmupQuestions !== undefined ? warmupQuestions : existing.warmupQuestions || [])
    )
    .input(
      'OutputTaskJson',
      sql.NVarChar(sql.MAX),
      outputTask !== undefined
        ? outputTask
          ? JSON.stringify(outputTask)
          : null
        : existing.outputTask
        ? JSON.stringify(existing.outputTask)
        : null
    )
    .input(
      'WarmupScore',
      sql.Int,
      warmupScore !== undefined ? Number(warmupScore) : existing.warmupScore
    )
    .input('CompletedStepsCount', sql.Int, nextCompletedCount)
    .input('Status', sql.NVarChar(32), status !== undefined ? status : existing.status).query(`
      UPDATE dbo.TeachingSessions
      SET PlanStepsJson = @PlanStepsJson,
          WarmupJson = @WarmupJson,
          OutputTaskJson = @OutputTaskJson,
          WarmupScore = @WarmupScore,
          CompletedStepsCount = @CompletedStepsCount,
          Status = @Status,
          UpdatedAt = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE UserId = @UserId AND Id = @Id;
    `);

  return mapTeachingSession(res.recordset[0]);
}

export async function deleteTeachingSession(userId, sessionId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Id', sql.Int, sessionId).query(`
      DELETE FROM dbo.TeachingSessions
      WHERE UserId = @UserId AND Id = @Id;
    `);
  return (res.rowsAffected?.[0] || 0) > 0;
}

export function normalizePhraseKey(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/\.\.\./g, ' ')
    .replace(/[.?!,;:"'“”‘’()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getLearnerTeachingLedger(userId) {
  const pool = await getPool();

  const [cardsRes, sessionsRes, mistakesRes] = await Promise.all([
    pool.request().input('UserId', sql.Int, userId).query(`
      SELECT f.Term, d.Title AS DeckTitle, d.Category
      FROM dbo.Flashcards f
      INNER JOIN dbo.Decks d ON d.Id = f.DeckId
      WHERE d.UserId = @UserId AND d.Category <> N'Today Session'
      ORDER BY f.Id DESC;
    `),
    pool.request().input('UserId', sql.Int, userId).query(`
      SELECT TOP (100)
        Id, Topic, TitleVi, Level, FocusMode, GrammarTopicSlug, GrammarTopicTitle, TaughtChunksJson, CreatedAt
      FROM dbo.TeachingSessions
      WHERE UserId = @UserId
      ORDER BY CreatedAt DESC, Id DESC;
    `),
    pool.request().input('UserId', sql.Int, userId).query(`
      SELECT t.Slug, t.TitleEn, t.TitleVi, SUM(m.WrongCount) AS TotalWrong
      FROM dbo.GrammarMistakeLog m
      INNER JOIN dbo.GrammarExercises e ON e.Id = m.ExerciseId
      INNER JOIN dbo.GrammarTopics t ON t.Id = e.TopicId
      WHERE m.UserId = @UserId AND m.IsResolved = 0
      GROUP BY t.Slug, t.TitleEn, t.TitleVi
      ORDER BY SUM(m.WrongCount) DESC;
    `)
  ]);

  const termMap = new Map();
  const recentSessionTopics = [];
  const seenSessionTopicKeys = new Set();
  const recentGrammarSlugs = [];

  for (const row of sessionsRes.recordset || []) {
    const topic = String(row.Topic || '').trim();
    if (topic) {
      const topicKey = topic.toLowerCase();
      if (!seenSessionTopicKeys.has(topicKey)) {
        seenSessionTopicKeys.add(topicKey);
        recentSessionTopics.push(topic);
      }
    }

    const grammarSlug = String(row.GrammarTopicSlug || '').trim();
    if (grammarSlug) {
      recentGrammarSlugs.push(grammarSlug);
    }

    const chunks = parseJsonSafe(row.TaughtChunksJson, []);
    for (const c of Array.isArray(chunks) ? chunks : []) {
      const term = String(c?.term || '').trim();
      const key = normalizePhraseKey(term);
      if (key && !termMap.has(key)) {
        termMap.set(key, term);
      }
    }
  }

  const coveredDeckTitles = [];
  const seenDeckKeys = new Set();

  for (const row of cardsRes.recordset || []) {
    const term = String(row.Term || '').trim();
    const key = normalizePhraseKey(term);
    if (key && !termMap.has(key)) {
      termMap.set(key, term);
    }

    const deckTitle = String(row.DeckTitle || '').trim();
    if (deckTitle) {
      const dk = deckTitle.toLowerCase();
      if (!seenDeckKeys.has(dk)) {
        seenDeckKeys.add(dk);
        coveredDeckTitles.push(deckTitle);
      }
    }
  }

  const coveredTopics = [];
  const seenCovered = new Set();
  for (const item of [...recentSessionTopics, ...coveredDeckTitles]) {
    const k = item.toLowerCase();
    if (!seenCovered.has(k)) {
      seenCovered.add(k);
      coveredTopics.push(item);
    }
  }

  const mistakeGrammarTopics = (mistakesRes.recordset || []).map((r) => ({
    slug: r.Slug,
    titleEn: r.TitleEn,
    titleVi: r.TitleVi,
    totalWrong: Number(r.TotalWrong ?? 1)
  }));

  return {
    knownTerms: Array.from(termMap.values()),
    knownTermKeys: Array.from(termMap.keys()),
    knownTermsCount: termMap.size,
    sessionsCount: (sessionsRes.recordset || []).length,
    recentSessionTopics,
    coveredTopics,
    recentGrammarSlugs,
    mistakeGrammarTopics
  };
}

// ---------------- Mochi IELTS Adaptive Roadmap, Placement & 5-Level SRS ----------------

function mapRoadmapProfile(row) {
  if (!row) return null;
  let lastDiagnostic = null;
  try {
    lastDiagnostic = row.LastDiagnosticJson ? JSON.parse(row.LastDiagnosticJson) : null;
  } catch {
    lastDiagnostic = null;
  }
  return {
    id: row.Id,
    userId: row.UserId,
    placementCompleted: Boolean(row.PlacementCompleted),
    currentLevel: row.CurrentLevel || 'A1',
    estimatedBand: Number(row.EstimatedBand ?? 3.0),
    targetLevel: row.TargetLevel || 'B1',
    targetBand: Number(row.TargetBand ?? 5.5),
    focusTrack: row.FocusTrack || 'general',
    dailyGoalMinutes: Number(row.DailyGoalMinutes ?? 25),
    vocabScore: Number(row.VocabScore ?? 0),
    grammarScore: Number(row.GrammarScore ?? 0),
    listeningScore: Number(row.ListeningScore ?? 0),
    speakingScore: Number(row.SpeakingScore ?? 0),
    recommendedStageId: row.RecommendedStageId || 'stage-a1',
    recommendedUnitSlug: row.RecommendedUnitSlug || 'a1-daily-routines',
    lastDiagnostic,
    createdAt: row.CreatedAt,
    updatedAt: row.UpdatedAt
  };
}

export async function getOrCreateRoadmapProfile(userId) {
  const pool = await getPool();
  const existing = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query('SELECT TOP 1 * FROM dbo.LearnerRoadmapProfiles WHERE UserId = @UserId;');

  if (existing.recordset.length > 0) {
    return mapRoadmapProfile(existing.recordset[0]);
  }

  const userRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query('SELECT TOP 1 DailyGoalMinutes FROM dbo.Users WHERE Id = @UserId;');
  const dailyGoal = Number(userRes.recordset[0]?.DailyGoalMinutes ?? 25);

  const inserted = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('DailyGoalMinutes', sql.Int, dailyGoal).query(`
      INSERT INTO dbo.LearnerRoadmapProfiles (UserId, DailyGoalMinutes)
      OUTPUT INSERTED.*
      VALUES (@UserId, @DailyGoalMinutes);
    `);

  return mapRoadmapProfile(inserted.recordset[0]);
}

export async function updateRoadmapProfile(userId, patch = {}) {
  const current = await getOrCreateRoadmapProfile(userId);
  const pool = await getPool();

  const nextPlacement =
    patch.placementCompleted !== undefined ? Boolean(patch.placementCompleted) : current.placementCompleted;
  const nextCurrentLevel = patch.currentLevel || current.currentLevel;
  const nextEstimatedBand =
    patch.estimatedBand !== undefined ? Number(patch.estimatedBand) : current.estimatedBand;
  const nextTargetLevel = patch.targetLevel || current.targetLevel;
  const nextTargetBand =
    patch.targetBand !== undefined ? Number(patch.targetBand) : current.targetBand;
  const nextFocusTrack = patch.focusTrack || current.focusTrack;
  const nextDailyGoal =
    patch.dailyGoalMinutes !== undefined
      ? Math.min(120, Math.max(10, Number(patch.dailyGoalMinutes)))
      : current.dailyGoalMinutes;
  const nextVocab =
    patch.vocabScore !== undefined
      ? Math.min(100, Math.max(0, Math.round(Number(patch.vocabScore))))
      : current.vocabScore;
  const nextGrammar =
    patch.grammarScore !== undefined
      ? Math.min(100, Math.max(0, Math.round(Number(patch.grammarScore))))
      : current.grammarScore;
  const nextListening =
    patch.listeningScore !== undefined
      ? Math.min(100, Math.max(0, Math.round(Number(patch.listeningScore))))
      : current.listeningScore;
  const nextSpeaking =
    patch.speakingScore !== undefined
      ? Math.min(100, Math.max(0, Math.round(Number(patch.speakingScore))))
      : current.speakingScore;
  const nextStageId = patch.recommendedStageId || current.recommendedStageId;
  const nextUnitSlug = patch.recommendedUnitSlug || current.recommendedUnitSlug;
  const nextDiagnostic =
    patch.lastDiagnostic !== undefined ? patch.lastDiagnostic : current.lastDiagnostic;

  const updated = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('PlacementCompleted', sql.Bit, nextPlacement ? 1 : 0)
    .input('CurrentLevel', sql.NVarChar(20), nextCurrentLevel)
    .input('EstimatedBand', sql.Decimal(3, 1), nextEstimatedBand)
    .input('TargetLevel', sql.NVarChar(20), nextTargetLevel)
    .input('TargetBand', sql.Decimal(3, 1), nextTargetBand)
    .input('FocusTrack', sql.NVarChar(40), nextFocusTrack)
    .input('DailyGoalMinutes', sql.Int, nextDailyGoal)
    .input('VocabScore', sql.Int, nextVocab)
    .input('GrammarScore', sql.Int, nextGrammar)
    .input('ListeningScore', sql.Int, nextListening)
    .input('SpeakingScore', sql.Int, nextSpeaking)
    .input('RecommendedStageId', sql.NVarChar(60), nextStageId)
    .input('RecommendedUnitSlug', sql.NVarChar(100), nextUnitSlug)
    .input(
      'LastDiagnosticJson',
      sql.NVarChar(sql.MAX),
      nextDiagnostic ? JSON.stringify(nextDiagnostic) : null
    ).query(`
      UPDATE dbo.LearnerRoadmapProfiles
      SET PlacementCompleted = @PlacementCompleted,
          CurrentLevel = @CurrentLevel,
          EstimatedBand = @EstimatedBand,
          TargetLevel = @TargetLevel,
          TargetBand = @TargetBand,
          FocusTrack = @FocusTrack,
          DailyGoalMinutes = @DailyGoalMinutes,
          VocabScore = @VocabScore,
          GrammarScore = @GrammarScore,
          ListeningScore = @ListeningScore,
          SpeakingScore = @SpeakingScore,
          RecommendedStageId = @RecommendedStageId,
          RecommendedUnitSlug = @RecommendedUnitSlug,
          LastDiagnosticJson = @LastDiagnosticJson,
          UpdatedAt = SYSUTCDATETIME()
      OUTPUT INSERTED.*
      WHERE UserId = @UserId;
    `);

  // Also sync Users.DailyGoalMinutes when changed
  if (patch.dailyGoalMinutes !== undefined) {
    await pool
      .request()
      .input('UserId', sql.Int, userId)
      .input('DailyGoalMinutes', sql.Int, nextDailyGoal)
      .query('UPDATE dbo.Users SET DailyGoalMinutes = @DailyGoalMinutes WHERE Id = @UserId;');
  }

  return mapRoadmapProfile(updated.recordset[0]);
}

function mapRoadmapUnitProgress(row) {
  let completedTasks = [];
  try {
    completedTasks = JSON.parse(row.CompletedTasksJson || '[]');
  } catch {
    completedTasks = [];
  }
  return {
    id: row.Id,
    userId: row.UserId,
    unitSlug: row.UnitSlug,
    stageId: row.StageId,
    completedTasks: Array.isArray(completedTasks) ? completedTasks : [],
    status: row.Status || 'not_started',
    score: Number(row.Score ?? 0),
    completedAt: row.CompletedAt || null,
    updatedAt: row.UpdatedAt
  };
}

export async function listRoadmapUnitProgress(userId) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query('SELECT * FROM dbo.RoadmapUnitProgress WHERE UserId = @UserId;');
  return res.recordset.map(mapRoadmapUnitProgress);
}

export async function upsertRoadmapUnitProgress(
  userId,
  { unitSlug, stageId, completedTasks = [], status = 'in_progress', score = 0 }
) {
  const pool = await getPool();
  const cleanTasks = [...new Set((completedTasks || []).map((t) => String(t).trim()).filter(Boolean))];
  const isCompleted = status === 'completed';

  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('UnitSlug', sql.NVarChar(100), unitSlug)
    .input('StageId', sql.NVarChar(60), stageId)
    .input('CompletedTasksJson', sql.NVarChar(sql.MAX), JSON.stringify(cleanTasks))
    .input('Status', sql.NVarChar(24), status)
    .input('Score', sql.Int, Math.min(100, Math.max(0, Math.round(Number(score || 0)))))
    .input('IsCompleted', sql.Bit, isCompleted ? 1 : 0).query(`
      IF EXISTS (SELECT 1 FROM dbo.RoadmapUnitProgress WHERE UserId = @UserId AND UnitSlug = @UnitSlug)
      BEGIN
        UPDATE dbo.RoadmapUnitProgress
        SET StageId = @StageId,
            CompletedTasksJson = @CompletedTasksJson,
            Status = @Status,
            Score = CASE WHEN @Score > Score THEN @Score ELSE Score END,
            CompletedAt = CASE
              WHEN @IsCompleted = 1 AND CompletedAt IS NULL THEN SYSUTCDATETIME()
              WHEN @IsCompleted = 0 THEN NULL
              ELSE CompletedAt
            END,
            UpdatedAt = SYSUTCDATETIME()
        OUTPUT INSERTED.*
        WHERE UserId = @UserId AND UnitSlug = @UnitSlug;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.RoadmapUnitProgress (
          UserId, UnitSlug, StageId, CompletedTasksJson, Status, Score, CompletedAt
        )
        OUTPUT INSERTED.*
        VALUES (
          @UserId, @UnitSlug, @StageId, @CompletedTasksJson, @Status, @Score,
          CASE WHEN @IsCompleted = 1 THEN SYSUTCDATETIME() ELSE NULL END
        );
      END
    `);

  return mapRoadmapUnitProgress(res.recordset[0]);
}

function mapAssessmentAttempt(row) {
  let breakdown = null;
  try {
    breakdown = row.BreakdownJson ? JSON.parse(row.BreakdownJson) : null;
  } catch {
    breakdown = null;
  }
  return {
    id: row.Id,
    userId: row.UserId,
    assessmentType: row.AssessmentType,
    stageId: row.StageId || null,
    totalScore: Number(row.TotalScore ?? 0),
    vocabScore: Number(row.VocabScore ?? 0),
    grammarScore: Number(row.GrammarScore ?? 0),
    listeningScore: Number(row.ListeningScore ?? 0),
    speakingScore: Number(row.SpeakingScore ?? 0),
    assignedLevel: row.AssignedLevel || 'A1',
    estimatedBand: Number(row.EstimatedBand ?? 3.0),
    passed: Boolean(row.Passed),
    breakdown,
    createdAt: row.CreatedAt
  };
}

export async function recordAssessmentAttempt(
  userId,
  {
    assessmentType,
    stageId = null,
    totalScore = 0,
    vocabScore = 0,
    grammarScore = 0,
    listeningScore = 0,
    speakingScore = 0,
    assignedLevel = 'A1',
    estimatedBand = 3.0,
    passed = true,
    breakdown = null
  }
) {
  const pool = await getPool();
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('AssessmentType', sql.NVarChar(32), assessmentType)
    .input('StageId', sql.NVarChar(60), stageId)
    .input('TotalScore', sql.Int, Math.round(Number(totalScore)))
    .input('VocabScore', sql.Int, Math.round(Number(vocabScore)))
    .input('GrammarScore', sql.Int, Math.round(Number(grammarScore)))
    .input('ListeningScore', sql.Int, Math.round(Number(listeningScore)))
    .input('SpeakingScore', sql.Int, Math.round(Number(speakingScore)))
    .input('AssignedLevel', sql.NVarChar(20), assignedLevel)
    .input('EstimatedBand', sql.Decimal(3, 1), Number(estimatedBand))
    .input('Passed', sql.Bit, passed ? 1 : 0)
    .input('BreakdownJson', sql.NVarChar(sql.MAX), breakdown ? JSON.stringify(breakdown) : null).query(`
      INSERT INTO dbo.AssessmentAttempts (
        UserId, AssessmentType, StageId, TotalScore, VocabScore, GrammarScore,
        ListeningScore, SpeakingScore, AssignedLevel, EstimatedBand, Passed, BreakdownJson
      )
      OUTPUT INSERTED.*
      VALUES (
        @UserId, @AssessmentType, @StageId, @TotalScore, @VocabScore, @GrammarScore,
        @ListeningScore, @SpeakingScore, @AssignedLevel, @EstimatedBand, @Passed, @BreakdownJson
      );
    `);

  return mapAssessmentAttempt(res.recordset[0]);
}

export async function listAssessmentAttempts(userId, limit = 20) {
  const pool = await getPool();
  const safeLimit = Math.min(50, Math.max(1, Number(limit || 20)));
  const res = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('Limit', sql.Int, safeLimit).query(`
      SELECT TOP (@Limit) *
      FROM dbo.AssessmentAttempts
      WHERE UserId = @UserId
      ORDER BY CreatedAt DESC, Id DESC;
    `);
  return res.recordset.map(mapAssessmentAttempt);
}

/**
 * Mochi 5 Memory Levels + Golden Time ("Thời điểm vàng") computed directly from dbo.Flashcards SRS state
 */
export async function getMemoryLevelsSummary(userId) {
  const pool = await getPool();
  const res = await pool.request().input('UserId', sql.Int, userId).query(`
    SELECT
      f.Id,
      f.Repetitions,
      f.IntervalDays,
      f.EaseFactor,
      f.LapseCount,
      f.NextReviewAt,
      f.LastReviewedAt,
      CASE WHEN f.NextReviewAt <= SYSUTCDATETIME() THEN 1 ELSE 0 END AS IsDue
    FROM dbo.Flashcards f
    INNER JOIN dbo.Decks d ON d.Id = f.DeckId
    WHERE d.UserId = @UserId;
  `);

  const rows = res.recordset || [];
  const levels = [
    { level: 1, labelVi: 'Cấp 1 · Mới/Hay quên', count: 0, dueCount: 0, color: 'rose' },
    { level: 2, labelVi: 'Cấp 2 · Nhớ tạm', count: 0, dueCount: 0, color: 'amber' },
    { level: 3, labelVi: 'Cấp 3 · Nhớ khá', count: 0, dueCount: 0, color: 'sky' },
    { level: 4, labelVi: 'Cấp 4 · Nhớ vững', count: 0, dueCount: 0, color: 'indigo' },
    { level: 5, labelVi: 'Cấp 5 · Thành thạo', count: 0, dueCount: 0, color: 'emerald' }
  ];

  let goldenDueCount = 0; // Studied cards right at forgetting threshold!
  let newDueCount = 0;
  let studiedTotal = 0;
  let nextGoldenAt = null;
  const nowMs = Date.now();

  for (const r of rows) {
    const reps = Number(r.Repetitions ?? 0);
    const interval = Number(r.IntervalDays ?? 0);
    const ease = Number(r.EaseFactor ?? 2.5);
    const lapses = Number(r.LapseCount ?? 0);
    const studied = Boolean(r.LastReviewedAt);
    const isDue = Boolean(r.IsDue);

    let lvlIdx = 0;
    if (!studied || reps === 0 || (lapses >= 2 && interval <= 1)) {
      lvlIdx = 0; // Level 1
    } else if (reps === 1 || interval <= 3) {
      lvlIdx = 1; // Level 2
    } else if (interval <= 10) {
      lvlIdx = 2; // Level 3
    } else if (interval <= 25 && !(reps >= 4 && ease >= 2.3)) {
      lvlIdx = 3; // Level 4
    } else {
      lvlIdx = 4; // Level 5
    }

    levels[lvlIdx].count += 1;
    if (isDue) {
      levels[lvlIdx].dueCount += 1;
      if (studied) goldenDueCount += 1;
      else newDueCount += 1;
    } else if (studied && r.NextReviewAt) {
      const nextMs = new Date(r.NextReviewAt).getTime();
      if (Number.isFinite(nextMs) && nextMs > nowMs) {
        if (!nextGoldenAt || nextMs < nextGoldenAt) {
          nextGoldenAt = nextMs;
        }
      }
    }

    if (studied) studiedTotal += 1;
  }

  return {
    totalCards: rows.length,
    studiedTotal,
    masteredTotal: levels[3].count + levels[4].count,
    goldenDueCount,
    newDueCount,
    totalDueCount: goldenDueCount + newDueCount,
    nextGoldenAt: nextGoldenAt ? new Date(nextGoldenAt).toISOString() : null,
    levels
  };
}
