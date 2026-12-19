import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { initDb } from '../../server/src/db/initDb.js';
import {
  addGrammarExercises,
  createDeck,
  deleteCard,
  deleteDeck,
  deleteStudyMethod,
  findDeckByTitle,
  getCourseDetail,
  getConversationDetail,
  getDeckById,
  getGrammarSummary,
  getItEnglishSummary,
  getLearnerTeachingLedger,
  getLearningSummary,
  listCardsByDeck,
  listConversationSessions,
  listCourses,
  listDecks,
  listGrammarTopics,
  listItDocuments,
  listStudyMethods,
  listTeacherSkills,
  listTeachingSessions,
  listUsers,
  resolveUserByUsernameOrDefault,
  searchCards,
  updateCard,
  updateDeck,
  upsertCardsBatch,
  upsertGrammarTopic,
  upsertStudyMethod,
  upsertTeacherSkill
} from '../../server/src/db/queries.js';

const server = new McpServer({
  name: 'english-coach-mcp',
  version: '1.0.0'
});

async function ensureReady(username) {
  await initDb();
  return resolveUserByUsernameOrDefault(username);
}

function ok(data) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
  };
}

function fail(err) {
  return {
    isError: true,
    content: [{ type: 'text', text: `Error: ${err?.message || String(err)}` }]
  };
}

server.registerTool(
  'list_users',
  {
    title: 'List Users',
    description: 'List learner accounts stored in the local EnglishFlashcardDB SQL Server database.',
    inputSchema: {}
  },
  async () => {
    try {
      await initDb();
      const users = await listUsers();
      return ok({ users });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'get_learning_summary',
  {
    title: 'Get Learning Summary',
    description:
      'Get learner progress, streak days, due cards count, 7-day accuracy, and top 10 weakest/most-lapsed words.',
    inputSchema: {
      username: z.string().optional().describe('Target username or email. Defaults to DEFAULT_MCP_USERNAME (student).')
    }
  },
  async ({ username }) => {
    try {
      const user = await ensureReady(username);
      const summary = await getLearningSummary(user.id);
      return ok({ user, summary });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_decks',
  {
    title: 'List Decks',
    description: 'List flashcard study sets (decks) sorted from A1 to C1 with card, due, and mastered counts.',
    inputSchema: {
      username: z.string().optional().describe('Target username or email.'),
      search: z.string().optional().describe('Filter decks by title or description.'),
      category: z.string().optional().describe('Filter decks by category.'),
      level: z.string().optional().describe('Filter decks by CEFR level such as A1, A2, B1, B2, C1.')
    }
  },
  async ({ username, search, category, level }) => {
    try {
      const user = await ensureReady(username);
      const decks = await listDecks(user.id, search || '', category || '', level || '');
      return ok({ user: user.username, decks });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'create_deck',
  {
    title: 'Create Deck',
    description: 'Create a new flashcard deck for the learner.',
    inputSchema: {
      title: z.string().min(1).describe('Deck title'),
      description: z.string().optional().describe('Deck description'),
      category: z.string().optional().describe('Category such as Daily & Work, Study & Mindset, IELTS, Tech'),
      level: z.string().optional().describe('CEFR level such as A2, B1, B2, C1'),
      username: z.string().optional().describe('Target username or email.')
    }
  },
  async ({ title, description, category, level, username }) => {
    try {
      const user = await ensureReady(username);
      const deck = await createDeck(user.id, {
        title,
        description: description || '',
        category: category || 'General',
        level: level || 'B1',
        source: 'mcp_teacher'
      });
      return ok({ created: true, deck });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'update_deck',
  {
    title: 'Update Deck',
    description: 'Update metadata of an existing deck by deckId.',
    inputSchema: {
      deckId: z.number().int().positive().describe('ID of the deck to update'),
      title: z.string().optional(),
      description: z.string().optional(),
      category: z.string().optional(),
      level: z.string().optional(),
      username: z.string().optional()
    }
  },
  async ({ deckId, title, description, category, level, username }) => {
    try {
      const user = await ensureReady(username);
      const deck = await updateDeck(user.id, deckId, { title, description, category, level });
      if (!deck) {
        return fail(new Error(`Deck ${deckId} not found for user ${user.username}`));
      }
      return ok({ updated: true, deck });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'delete_deck',
  {
    title: 'Delete Deck',
    description: 'Delete a deck and all its flashcards by deckId.',
    inputSchema: {
      deckId: z.number().int().positive(),
      username: z.string().optional()
    }
  },
  async ({ deckId, username }) => {
    try {
      const user = await ensureReady(username);
      const deleted = await deleteDeck(user.id, deckId);
      return ok({ deleted, deckId });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_cards',
  {
    title: 'List Cards',
    description: 'List or search flashcards (filter by deckId, text query, due status, or weak/lapsed words).',
    inputSchema: {
      deckId: z.number().int().positive().optional(),
      query: z.string().optional().describe('Search term, Vietnamese meaning, or collocation'),
      onlyDue: z.boolean().optional().describe('Only return cards due for SRS review'),
      onlyWeak: z.boolean().optional().describe('Only return weak or lapsed cards'),
      limit: z.number().int().min(1).max(200).optional(),
      username: z.string().optional()
    }
  },
  async ({ deckId, query, onlyDue, onlyWeak, limit, username }) => {
    try {
      const user = await ensureReady(username);
      const cards =
        deckId && !query && !onlyDue && !onlyWeak
          ? await listCardsByDeck(user.id, deckId)
          : await searchCards(user.id, { deckId, query, onlyDue, onlyWeak, limit: limit || 50 });
      return ok({ count: cards.length, cards });
    } catch (err) {
      return fail(err);
    }
  }
);

const mcpCardInputSchema = z.object({
  term: z.string().min(1).describe('English word or collocation phrase'),
  meaningVi: z.string().min(1).describe('Vietnamese meaning'),
  phonetic: z.string().optional().describe('IPA pronunciation, e.g. /luːz ˈfəʊkəs/'),
  partOfSpeech: z.string().optional().describe('e.g. verb phrase, noun, idiom'),
  collocation: z.string().optional().describe('Natural collocation pattern'),
  exampleEn: z.string().optional().describe('Practical personalized English example sentence'),
  exampleVi: z.string().optional().describe('Vietnamese translation of example sentence'),
  memoryTip: z.string().optional().describe('Memorable tip or mnemonic in Vietnamese')
});

server.registerTool(
  'add_cards',
  {
    title: 'Add or Upsert Flashcards',
    description:
      'Batch-add or update flashcards in a deck (by deckId or deckTitle). Automatically creates the deck if deckTitle is given and createDeckIfMissing is true.',
    inputSchema: {
      deckId: z.number().int().positive().optional().describe('Target deck ID'),
      deckTitle: z.string().optional().describe('Target deck title (used if deckId is omitted)'),
      createDeckIfMissing: z.boolean().optional().default(true),
      deckCategory: z.string().optional(),
      deckLevel: z.string().optional(),
      cards: z.array(mcpCardInputSchema).min(1).max(50),
      username: z.string().optional()
    }
  },
  async ({ deckId, deckTitle, createDeckIfMissing, deckCategory, deckLevel, cards, username }) => {
    try {
      const user = await ensureReady(username);
      let targetDeck = null;

      if (deckId) {
        targetDeck = await getDeckById(user.id, deckId);
      } else if (deckTitle) {
        targetDeck = await findDeckByTitle(user.id, deckTitle);
        if (!targetDeck && createDeckIfMissing !== false) {
          targetDeck = await createDeck(user.id, {
            title: deckTitle,
            description: 'Bộ thẻ được giáo viên Antigravity MCP cập nhật cho bạn.',
            category: deckCategory || 'MCP Coach',
            level: deckLevel || 'B1',
            source: 'mcp_teacher'
          });
        }
      }

      if (!targetDeck) {
        return fail(new Error('Target deck not found. Provide a valid deckId or deckTitle.'));
      }

      const results = await upsertCardsBatch(user.id, targetDeck.id, cards, 'mcp_teacher');
      return ok({
        deck: await getDeckById(user.id, targetDeck.id),
        processed: results.length,
        results: results.map((r) => ({ action: r.action, id: r.card.id, term: r.card.term }))
      });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'update_card',
  {
    title: 'Update Flashcard',
    description: 'Update fields of an existing flashcard by cardId.',
    inputSchema: {
      cardId: z.number().int().positive(),
      term: z.string().optional(),
      meaningVi: z.string().optional(),
      phonetic: z.string().optional(),
      partOfSpeech: z.string().optional(),
      collocation: z.string().optional(),
      exampleEn: z.string().optional(),
      exampleVi: z.string().optional(),
      memoryTip: z.string().optional(),
      username: z.string().optional()
    }
  },
  async ({ cardId, username, ...updates }) => {
    try {
      const user = await ensureReady(username);
      const card = await updateCard(user.id, cardId, { ...updates, source: 'mcp_teacher' });
      if (!card) {
        return fail(new Error(`Card ${cardId} not found.`));
      }
      return ok({ updated: true, card });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'delete_card',
  {
    title: 'Delete Flashcard',
    description: 'Delete a flashcard by cardId.',
    inputSchema: {
      cardId: z.number().int().positive(),
      username: z.string().optional()
    }
  },
  async ({ cardId, username }) => {
    try {
      const user = await ensureReady(username);
      const deleted = await deleteCard(user.id, cardId);
      return ok({ deleted, cardId });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_study_methods',
  {
    title: 'List Study Methods',
    description: 'List active and archived English study methods, focus plans, and roadmaps.',
    inputSchema: {
      category: z.enum(['all', 'focus', 'vocabulary', 'listening', 'speaking', 'roadmap', 'goal']).optional(),
      onlyActive: z.boolean().optional(),
      username: z.string().optional()
    }
  },
  async ({ category, onlyActive, username }) => {
    try {
      const user = await ensureReady(username);
      const methods = await listStudyMethods(user.id, {
        category: category || '',
        onlyActive: Boolean(onlyActive)
      });
      return ok({ count: methods.length, methods });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'upsert_study_method',
  {
    title: 'Upsert Study Method',
    description:
      'Create or update an English learning method, focus strategy, or study roadmap identified by slug.',
    inputSchema: {
      slug: z.string().min(2).max(120).describe('Unique kebab-case identifier for this study method'),
      title: z.string().min(2).max(200),
      category: z.enum(['focus', 'vocabulary', 'listening', 'speaking', 'roadmap', 'goal']).default('focus'),
      summary: z.string().max(400).optional(),
      contentMarkdown: z.string().min(1).describe('Detailed Markdown guide with practical examples'),
      dailyMinutes: z.number().int().min(5).max(240).optional(),
      isActive: z.boolean().optional(),
      sortOrder: z.number().int().optional(),
      username: z.string().optional()
    }
  },
  async ({ username, ...data }) => {
    try {
      const user = await ensureReady(username);
      const method = await upsertStudyMethod(user.id, data, 'mcp_teacher');
      return ok({ upserted: true, method });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'delete_study_method',
  {
    title: 'Delete Study Method',
    description: 'Delete a study method by id or slug.',
    inputSchema: {
      id: z.number().int().positive().optional(),
      slug: z.string().optional(),
      username: z.string().optional()
    }
  },
  async ({ id, slug, username }) => {
    try {
      const user = await ensureReady(username);
      const deleted = await deleteStudyMethod(user.id, { id, slug });
      return ok({ deleted, id, slug });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_grammar_topics',
  {
    title: 'List Grammar Topics',
    description:
      'List English grammar topics across all 8 pillars (A1-C1: foundations, tenses, modals, prepositions, connectors, conditionals, voice, clauses) with mastery level and SRS due status.',
    inputSchema: {
      category: z
        .enum([
          'all',
          'foundations',
          'tenses',
          'modals',
          'prepositions',
          'connectors',
          'conditionals',
          'voice',
          'clauses'
        ])
        .optional(),
      group: z.enum(['all', 'present', 'past', 'future', 'structure']).optional(),
      tier: z.number().int().min(1).max(3).optional().describe('Priority tier: 1=Core 80%, 2=Intermediate B1-B2, 3=Advanced B2-C1'),
      username: z.string().optional()
    }
  },
  async ({ category, group, tier, username }) => {
    try {
      const user = await ensureReady(username);
      const topics = await listGrammarTopics(user.id, {
        category: category || '',
        group: group || '',
        tier: tier || 0
      });
      return ok({ user: user.username, count: topics.length, topics });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'get_grammar_weak_points',
  {
    title: 'Get Grammar Weak Points',
    description: 'Get grammar learning summary plus tenses that are due for review or have low accuracy.',
    inputSchema: {
      username: z.string().optional()
    }
  },
  async ({ username }) => {
    try {
      const user = await ensureReady(username);
      const summary = await getGrammarSummary(user.id);
      return ok({ user: user.username, summary });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'upsert_grammar_topic',
  {
    title: 'Upsert Grammar Topic',
    description: 'Create or update an English grammar lesson (any of the 8 pillars) by slug.',
    inputSchema: {
      slug: z.string().min(2).max(120),
      category: z
        .enum([
          'foundations',
          'tenses',
          'modals',
          'prepositions',
          'connectors',
          'conditionals',
          'voice',
          'clauses'
        ])
        .default('tenses'),
      titleEn: z.string().min(2).max(160),
      titleVi: z.string().min(2).max(160),
      tenseGroup: z.enum(['present', 'past', 'future', 'structure']).default('structure'),
      priorityTier: z.number().int().min(1).max(3).default(1),
      level: z.string().default('A2-B1'),
      summary: z.string().min(2).max(500),
      timelineVisual: z.string().default('pattern'),
      formulaPositive: z.string().min(1).max(300),
      formulaNegative: z.string().min(1).max(300),
      formulaQuestion: z.string().min(1).max(300),
      usageMarkdown: z.string().min(1),
      signalWords: z.string().optional(),
      examples: z
        .array(
          z.object({
            en: z.string().min(1),
            vi: z.string().min(1),
            context: z.string().optional()
          })
        )
        .default([]),
      commonMistakesMarkdown: z.string().optional(),
      reviewMethodTip: z.string().optional(),
      sortOrder: z.number().int().optional()
    }
  },
  async (data) => {
    try {
      await initDb();
      const topic = await upsertGrammarTopic(data, 'mcp_teacher');
      return ok({ upserted: true, topic });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'add_grammar_exercises',
  {
    title: 'Add Grammar Exercises',
    description: 'Batch-add multi-format practice exercises (choice, error_fix, word_order, fill_blank) to a grammar topic by topicId or topicSlug.',
    inputSchema: {
      topicId: z.number().int().positive().optional(),
      topicSlug: z.string().optional(),
      exercises: z
        .array(
          z.object({
            prompt: z.string().min(1),
            contextVi: z.string().optional(),
            questionType: z.enum(['choice', 'error_fix', 'word_order', 'fill_blank']).optional().default('choice'),
            options: z.array(z.string().min(1)).default([]),
            correctAnswer: z.string().min(1),
            explanationVi: z.string().min(1),
            difficulty: z.enum(['core', 'contrast']).optional().default('core')
          })
        )
        .min(1)
        .max(30)
    }
  },
  async ({ topicId, topicSlug, exercises }) => {
    try {
      await initDb();
      const target = topicId || topicSlug;
      if (!target) {
        return fail(new Error('Provide either topicId or topicSlug.'));
      }
      const res = await addGrammarExercises(target, exercises, 'mcp_teacher');
      return ok(res);
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_courses',
  {
    title: 'List Courses',
    description:
      'List all Google Drive synced courses (English & Tech/AI) with completion percentage, video/doc counts, and next unfinished lesson.',
    inputSchema: {
      category: z.string().optional().describe('Filter by category: all, English, or Tech & AI'),
      search: z.string().optional(),
      username: z.string().optional()
    }
  },
  async ({ category, search, username }) => {
    try {
      const user = await ensureReady(username);
      const courses = await listCourses(user.id, { category: category || '', search: search || '' });
      return ok({ user: user.username, count: courses.length, courses });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'get_course_progress',
  {
    title: 'Get Course Progress',
    description:
      'Get module-level completion, bookmarked lessons, and learner practice notes for a course by slug or ID.',
    inputSchema: {
      slugOrId: z.union([z.string(), z.number().int().positive()]).describe('Course slug or numeric ID'),
      username: z.string().optional()
    }
  },
  async ({ slugOrId, username }) => {
    try {
      const user = await ensureReady(username);
      const detail = await getCourseDetail(user.id, slugOrId);
      if (!detail) {
        return fail(new Error(`Course "${slugOrId}" not found.`));
      }
      const bookmarked = [];
      const noted = [];
      const moduleSummaries = detail.modules.map((m) => {
        for (const l of m.lessons) {
          if (l.isBookmarked) bookmarked.push({ id: l.id, title: l.title, moduleTitle: m.title });
          if (l.notesMarkdown) {
            noted.push({ id: l.id, title: l.title, notesMarkdown: l.notesMarkdown });
          }
        }
        return {
          id: m.id,
          sectionLabel: m.sectionLabel,
          title: m.title,
          completedCount: m.completedCount,
          totalCount: m.totalCount
        };
      });
      return ok({
        course: detail.course,
        modules: moduleSummaries,
        bookmarkedLessons: bookmarked,
        lessonsWithNotes: noted
      });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_conversations',
  {
    title: 'List AI Conversations',
    description:
      'List recent 1-on-1 English AI Roleplay conversation sessions with scenario topic, level, mission completion, and summary score.',
    inputSchema: {
      limit: z.number().int().min(1).max(50).optional().default(15),
      username: z.string().optional()
    }
  },
  async ({ limit, username }) => {
    try {
      const user = await ensureReady(username);
      const sessions = await listConversationSessions(user.id, limit);
      return ok({ user: user.username, count: sessions.length, sessions });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'get_conversation_detail',
  {
    title: 'Get Conversation Detail',
    description:
      'Get full transcript, AI coach gentle-recast upgrades, grammar tips, and mission status for an AI Roleplay conversation session.',
    inputSchema: {
      sessionId: z.number().int().positive(),
      username: z.string().optional()
    }
  },
  async ({ sessionId, username }) => {
    try {
      const user = await ensureReady(username);
      const detail = await getConversationDetail(user.id, sessionId);
      if (!detail) {
        return fail(new Error(`Conversation session ${sessionId} not found.`));
      }
      return ok(detail);
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'get_it_english_progress',
  {
    title: 'Get IT English Studio Progress',
    description:
      'Get learner progress in the dedicated IT English Studio module (technical documentation reading completion, IT video listening progress, and saved IT flashcards).',
    inputSchema: {
      username: z.string().optional()
    }
  },
  async ({ username }) => {
    try {
      const user = await ensureReady(username);
      const summary = await getItEnglishSummary(user.id);
      return ok({ user: user.username, summary });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_it_documents',
  {
    title: 'List IT Technical Reading Documents',
    description:
      'List all IT technical reading articles (API specs, PR review, postmortem, SQL indexing, OAuth2/JWT, Architecture RFC) with completion and quiz scores.',
    inputSchema: {
      domain: z.string().optional().default('all'),
      level: z.string().optional().default('all'),
      username: z.string().optional()
    }
  },
  async ({ domain, level, username }) => {
    try {
      const user = await ensureReady(username);
      const documents = await listItDocuments(user.id, { domain, level });
      return ok({
        user: user.username,
        count: documents.length,
        documents: documents.map((d) => ({
          id: d.id,
          slug: d.slug,
          titleEn: d.titleEn,
          titleVi: d.titleVi,
          domain: d.domain,
          docType: d.docType,
          level: d.level,
          completed: d.completed,
          quizScore: d.quizScore,
          readCount: d.readCount
        }))
      });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_teaching_sessions',
  {
    title: 'List Self-Service Teaching Sessions',
    description:
      'List recent AI/Offline self-service teaching sessions generated by the learner in Session Studio (/session) with diagnosis, taught chunks, warmup score, and submitted output.',
    inputSchema: {
      limit: z.number().int().min(1).max(30).optional().default(10),
      username: z.string().optional()
    }
  },
  async ({ limit, username }) => {
    try {
      const user = await ensureReady(username);
      const sessions = await listTeachingSessions(user.id, limit);
      return ok({ user: user.username, count: sessions.length, sessions });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'list_teacher_skills',
  {
    title: 'List Production Teacher Skills',
    description:
      'List all production teacher coaching skills stored in SQL Server (dbo.TeacherSkills) used by the web app when learners generate sessions without Antigravity.',
    inputSchema: {}
  },
  async () => {
    try {
      await initDb();
      const skills = await listTeacherSkills({ onlyActive: false });
      return ok({ count: skills.length, skills });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'get_teaching_memory_ledger',
  {
    title: 'Get Full Anti-Duplication Teaching Memory Ledger',
    description:
      'Return all already-known flashcard terms across permanent decks and historical teaching sessions, recent covered topics, rotated grammar slugs, and unresolved grammar mistake topics to prevent teaching duplicate material.',
    inputSchema: {
      username: z.string().optional()
    }
  },
  async ({ username }) => {
    try {
      const user = await ensureReady(username);
      const ledger = await getLearnerTeachingLedger(user.id);
      return ok({
        user: user.username,
        knownTermsCount: ledger.knownTermsCount,
        sessionsCount: ledger.sessionsCount,
        recentSessionTopics: ledger.recentSessionTopics,
        recentGrammarSlugs: ledger.recentGrammarSlugs,
        mistakeGrammarTopics: ledger.mistakeGrammarTopics,
        knownTerms: ledger.knownTerms.slice(0, 250)
      });
    } catch (err) {
      return fail(err);
    }
  }
);

server.registerTool(
  'upsert_teacher_skill',
  {
    title: 'Upsert Production Teacher Skill',
    description:
      'Create or hot-update a production teacher coaching skill in SQL Server (dbo.TeacherSkills) so the web app immediately uses the updated pedagogy prompt.',
    inputSchema: {
      slug: z.string().min(2).max(100),
      name: z.string().min(2).max(160),
      category: z.string().max(60).optional().default('general'),
      description: z.string().max(400).optional().default(''),
      promptMarkdown: z.string().min(20),
      isDefault: z.boolean().optional(),
      isActive: z.boolean().optional().default(true)
    }
  },
  async ({ slug, name, category, description, promptMarkdown, isDefault, isActive }) => {
    try {
      await initDb();
      const skill = await upsertTeacherSkill(
        { slug, name, category, description, promptMarkdown, isDefault, isActive },
        'mcp_teacher'
      );
      return ok({ skill });
    } catch (err) {
      return fail(err);
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[english-coach-mcp fatal]', err);
  process.exit(1);
});
