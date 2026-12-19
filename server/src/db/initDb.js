import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { closeAllPools, getPool, sql } from './connection.js';
import { PROGRESSIVE_DECKS_SEED } from './decksSeed.js';
import { GRAMMAR_EXTENDED_SEED, TENSE_MULTI_FORMAT_EXERCISES } from './grammarExtendedSeed.js';
import { GRAMMAR_TOPICS_SEED } from './grammarSeed.js';
import { IT_DOCUMENTS_SEED, IT_LISTENING_SEED } from './itEnglishSeed.js';
import { LISTENING_LESSONS_SEED } from './listeningSeed.js';

export const STARTER_METHODS = [
  {
    slug: 'smart-goal-focus',
    title: 'Đặt mục tiêu đúng & Chống mất tập trung (25 phút/ngày)',
    category: 'focus',
    summary:
      'Chuyển từ mục tiêu mơ hồ sang thói quen tối thiểu 25 phút/ngày kết hợp Pomodoro ngắn và nội dung yêu thích.',
    dailyMinutes: 25,
    sortOrder: 1,
    contentMarkdown: `### 1. Bỏ mục tiêu mơ hồ, đặt mục tiêu quá trình
- **Không đặt:** *"Giỏi tiếng Anh trong 3 tháng"* hoặc *"Học 50 từ/ngày"* (não quá tải, rất dễ bỏ).
- **Hãy đặt:** *"Mỗi tối 21:00 học tối thiểu 20–25 phút: 10 phút nghe-nhại + 8 phút học 4 cụm từ mới + 7 phút ôn thẻ cũ."*

### 2. Kỹ thuật giữ tập trung cho người hay xao nhãng
1. **Hiệp ngắn 15–20 phút:** Bật Pomodoro Timer ngay trên thanh điều hướng của ứng dụng. Hết hiệp được nghỉ 3–5 phút.
2. **Giảm ma sát:** Tắt thông báo điện thoại, mở sẵn đúng 1 bộ thẻ hoặc 1 video ngắn 2–3 phút về chủ đề bạn thích.
3. **Quy tắc 2 ngày:** Có thể bận 1 ngày, nhưng tuyệt đối không nghỉ 2 ngày liên tiếp.`
  },
  {
    slug: 'spaced-repetition-4-rules',
    title: '4 nguyên tắc ghi nhớ từ vựng lâu dài (SRS + Collocations)',
    category: 'vocabulary',
    summary:
      'Ghi nhớ sâu bằng cụm từ tự nhiên (collocation), ví dụ gắn với bản thân, Active Recall và lặp lại ngắt quãng.',
    dailyMinutes: 15,
    sortOrder: 2,
    contentMarkdown: `### 4 nguyên tắc cốt lõi
1. **Học theo Cụm từ (Collocation), không học từ đơn lẻ:**
   - Thay vì học \`decision = quyết định\`, hãy học \`make a decision\` *(đưa ra quyết định)*.
2. **Cá nhân hóa ví dụ (Self-Reference):**
   - Đặt câu gắn với chính cuộc sống hôm nay của bạn: *"I easily get distracted by notifications when studying."*
3. **Gợi nhớ chủ động (Active Recall):**
   - Dùng chế độ **Flashcards**, **Gõ từ** và **Quiz Trắc nghiệm** để tự moi từ ra khỏi trí nhớ thay vì đọc lướt thụ động.
4. **Lặp lại ngắt quãng (Spaced Repetition):**
   - Khi ôn thẻ, hãy chấm thật lòng: **Quên (1)**, **Khó (2)**, **Nhớ (3)**, **Dễ (4)** để hệ thống tự hẹn ngày ôn tối ưu (1 ngày → 3 ngày → 7 ngày → 14 ngày).`
  },
  {
    slug: 'weekly-25min-roadmap',
    title: 'Lộ trình 4 tuần khởi động (Thứ 2 – Chủ nhật)',
    category: 'roadmap',
    summary:
      'Lịch học nhẹ nhàng 25 phút/ngày từ Thứ 2 đến Thứ 6, tổng ôn Thứ 7 và giải trí bằng tiếng Anh vào Chủ nhật.',
    dailyMinutes: 25,
    sortOrder: 3,
    contentMarkdown: `### Cấu trúc 25 phút mỗi ngày (Thứ 2 – Thứ 6)
- **Phút 0–10 | Nghe & Nhại (Shadowing):** Nghe 1 đoạn video ngắn 1–2 phút có phụ đề EN, dừng từng câu và nhại đúng ngữ điệu.
- **Phút 10–18 | Nạp 3–5 cụm từ thực tế:** Mở bộ thẻ hôm nay hoặc nhờ giáo viên AI (Antigravity MCP) thêm các cụm từ bạn vừa gặp.
- **Phút 18–25 | Ôn thẻ đến hạn & Output:** Hoàn thành thẻ đến hạn bằng Flashcards hoặc Gõ từ, sau đó tự nói to 2–3 câu về ngày hôm nay.

### Cuối tuần
- **Thứ 7:** Không thêm từ mới. Chơi 2 vòng **Ghép cặp (Match)** + ôn lại các từ hay quên.
- **Chủ nhật:** Xem 1 tập phim / YouTube chủ đề yêu thích bằng phụ đề tiếng Anh để giữ hứng thú.`
  },
  {
    slug: 'university-evidence-based-method',
    title: 'Phương pháp học & ôn ngữ pháp chuẩn nghiên cứu Đại học',
    category: 'roadmap',
    summary:
      'Kết hợp 5 nguyên lý khoa học từ Cambridge, Oxford, Harvard, UCLA Bjork Lab, Washington Univ. và Paul Nation.',
    dailyMinutes: 25,
    sortOrder: 4,
    contentMarkdown: `### 5 nguyên lý học tiếng Anh được chứng minh hiệu quả
1. **Retrieval Practice (ĐH Washington — Roediger & Karpicke):**
   - Đọc lại lý thuyết nhiều lần tạo cảm giác "ảo tưởng biết rồi". Hãy ép não tự nhớ lại qua **Flashcards**, **Gõ từ** và **Quiz ngữ pháp** ngay sau khi xem công thức.
2. **Interleaving / Học xen kẽ đối chiếu (UCLA Bjork Lab):**
   - Thay vì làm 20 câu liên tiếp chỉ 1 thì, hãy **luyện trộn các cặp thì dễ nhầm** (*Past Simple vs Present Perfect*, *Present Simple vs Continuous*) để não biết phân biệt ngữ cảnh thật.
3. **Spaced Repetition (Tâm lý học nhận thức — Ebbinghaus):**
   - Ôn đúng lúc sắp quên (1 ngày → 3 ngày → 7 ngày → 14 ngày) giúp giảm 70% thời gian học vẹt.
4. **Contextualized Task-Based Learning (Cambridge ELT / Oxford / Harvard Derek Bok Center):**
   - Mọi từ vựng và thì ngữ pháp đều phải gắn vào tình huống giao tiếp đời sống (gọi món, họp nhóm, kể chuyện cuối tuần), ưu tiên **5 thì cốt lõi (chiếm ~80% giao tiếp)** trước khi học các thì nâng cao.
5. **Paul Nation's Four Strands & Cognitive Load (ĐH Victoria Wellington / MIT):**
   - Chia đều 4 nhánh: *Nghe/Đọc hiểu (25%) + Tự nói/Viết (25%) + Học có chủ đích (25%) + Luyện phản xạ trôi chảy (25%)*. Mỗi phiên tối đa 20–25 phút, chỉ nạp 4–6 cụm từ mới để không quá tải.`
  }
];

const SEED_DECKS = [
  {
    title: 'Focus & Study Habits (Tập trung & Thói quen học)',
    description:
      'Các cụm từ thực chiến về sự tập trung, trì hoãn và xây dựng thói quen học tiếng Anh mỗi ngày.',
    category: 'Study & Mindset',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      {
        term: 'lose focus',
        phonetic: '/luːz ˈfəʊkəs/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'mất tập trung',
        collocation: 'lose focus after + khoảng thời gian',
        exampleEn: 'I usually lose focus after 15 minutes if my phone is nearby.',
        exampleVi: 'Tôi thường mất tập trung sau 15 phút nếu để điện thoại ở gần.',
        memoryTip: 'Nhớ cặp đối lập: keep focus (giữ tập trung) ↔ lose focus (mất tập trung).'
      },
      {
        term: 'get distracted by',
        phonetic: '/ɡet dɪˈstræktɪd baɪ/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'bị phân tâm, xao nhãng bởi',
        collocation: 'easily get distracted by notifications',
        exampleEn: 'I easily get distracted by social media notifications while studying.',
        exampleVi: 'Tôi rất dễ bị xao nhãng bởi thông báo mạng xã hội khi đang học.',
        memoryTip: 'Luôn đi kèm giới từ BY + thứ gây xao nhãng (notifications, noise...).'
      },
      {
        term: 'stick to a plan',
        phonetic: '/stɪk tuː ə plæn/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'kiên trì bám sát kế hoạch',
        collocation: 'stick to a study plan / routine',
        exampleEn: 'It is much easier to stick to a 25-minute plan than a 2-hour one.',
        exampleVi: 'Bám sát kế hoạch 25 phút dễ hơn nhiều so với kế hoạch 2 tiếng.',
        memoryTip: 'Stick nghĩa là dính chặt; "dính" vào kế hoạch = kiên trì bám sát.'
      },
      {
        term: 'procrastinate',
        phonetic: '/prəˈkræstɪneɪt/',
        partOfSpeech: 'verb',
        meaningVi: 'trì hoãn, lần lữa',
        collocation: 'stop procrastinating on + việc gì',
        exampleEn: 'Whenever I scroll short videos instead of reviewing flashcards, I am procrastinating.',
        exampleVi: 'Mỗi khi tôi lướt video ngắn thay vì ôn flashcard, đó là lúc tôi đang trì hoãn.',
        memoryTip: 'Pro- (đẩy về phía trước) + crastinus (ngày mai) → đẩy việc sang ngày mai.'
      },
      {
        term: 'figure out',
        phonetic: '/ˈfɪɡər aʊt/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'tìm ra cách, hiểu ra vấn đề',
        collocation: 'figure out how to + V',
        exampleEn: 'I finally figured out how to remember vocabulary for a long time.',
        exampleVi: 'Cuối cùng tôi cũng tìm ra cách ghi nhớ từ vựng lâu dài.',
        memoryTip: 'Thay thế cực tự nhiên cho "understand" hoặc "find a solution" trong giao tiếp.'
      },
      {
        term: 'take a short break',
        phonetic: '/teɪk ə ʃɔːrt breɪk/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'nghỉ giải lao ngắn',
        collocation: 'take a 5-minute break',
        exampleEn: 'After one Pomodoro session, take a short break to recharge your brain.',
        exampleVi: 'Sau một hiệp Pomodoro, hãy nghỉ giải lao ngắn để nạp lại năng lượng cho não.',
        memoryTip: 'Dùng động từ TAKE (không dùng do/make): take a break.'
      },
      {
        term: 'make a decision',
        phonetic: '/meɪk ə dɪˈsɪʒən/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đưa ra quyết định',
        collocation: 'make a clear decision about',
        exampleEn: 'I made a decision to study English every night at 9 PM.',
        exampleVi: 'Tôi đã quyết định học tiếng Anh mỗi tối lúc 9 giờ.',
        memoryTip: 'Luôn dùng MAKE với decision: make a decision (không nói do a decision).'
      },
      {
        term: 'build a habit',
        phonetic: '/bɪld ə ˈhæbɪt/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xây dựng thói quen',
        collocation: 'build a daily learning habit',
        exampleEn: 'Small daily reviews help you build a lasting English habit.',
        exampleVi: 'Những lần ôn tập nhỏ mỗi ngày giúp bạn xây dựng thói quen học tiếng Anh bền vững.',
        memoryTip: 'Gắn với hình ảnh xây từng viên gạch nhỏ (build) mỗi ngày thành thói quen.'
      }
    ]
  },
  {
    title: 'Everyday Office & Tech Talk (Giao tiếp hằng ngày)',
    description:
      'Cụm động từ và collocation tần suất cao dùng trong công việc, học tập và trò chuyện tự nhiên.',
    category: 'Daily & Work',
    level: 'B1-B2',
    source: 'mcp_teacher',
    cards: [
      {
        term: 'catch up on',
        phonetic: '/kætʃ ʌp ɒn/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'làm bù, cập nhật lại phần bị lỡ',
        collocation: 'catch up on missed reviews / emails',
        exampleEn: 'I missed yesterday’s session, so today I need to catch up on 10 flashcards.',
        exampleVi: 'Hôm qua tôi lỡ buổi học nên hôm nay cần ôn bù 10 thẻ.',
        memoryTip: 'Catch up = đuổi kịp; + on + việc bị trễ.'
      },
      {
        term: 'run out of time',
        phonetic: '/rʌn aʊt əv taɪm/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'hết giờ, không còn đủ thời gian',
        collocation: 'run out of time before + việc gì',
        exampleEn: 'We ran out of time during the meeting, so we will continue tomorrow.',
        exampleVi: 'Chúng tôi bị hết giờ trong cuộc họp nên sẽ tiếp tục vào ngày mai.',
        memoryTip: 'Run out of = cạn kiệt (time, money, energy, coffee).'
      },
      {
        term: 'keep track of',
        phonetic: '/kiːp træk əv/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'theo dõi, nắm bắt tiến độ',
        collocation: 'keep track of daily progress',
        exampleEn: 'This dashboard helps me keep track of the words I often forget.',
        exampleVi: 'Bảng điều khiển này giúp tôi theo dõi những từ mình hay quên.',
        memoryTip: 'Track = dấu vết/lộ trình; giữ theo dấu = theo dõi tiến độ.'
      },
      {
        term: 'break it down',
        phonetic: '/breɪk ɪt daʊn/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'chia nhỏ ra (để dễ hiểu/dễ làm)',
        collocation: 'break a big goal down into small steps',
        exampleEn: 'If a task feels overwhelming, break it down into 15-minute chunks.',
        exampleVi: 'Nếu một việc thấy quá ngợp, hãy chia nhỏ nó thành từng phần 15 phút.',
        memoryTip: 'Bẻ tảng đá lớn xuống (down) thành từng mảnh nhỏ dễ xử lý.'
      },
      {
        term: 'get the hang of',
        phonetic: '/ɡet ðə hæŋ əv/',
        partOfSpeech: 'idiom',
        meaningVi: 'bắt đầu quen tay, nắm được cách làm',
        collocation: 'get the hang of speaking / using something',
        exampleEn: 'It felt tricky at first, but now I am getting the hang of spaced repetition.',
        exampleVi: 'Ban đầu thấy hơi khó, nhưng giờ tôi đang bắt đầu quen với lặp lại ngắt quãng.',
        memoryTip: 'Cụm cực tự nhiên của người bản xứ khi nói "mình bắt đầu quen rồi".'
      },
      {
        term: 'pay off',
        phonetic: '/peɪ ɒf/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'đem lại kết quả xứng đáng, bõ công',
        collocation: 'hard work / consistency pays off',
        exampleEn: 'Studying 25 minutes every day will pay off in just a few weeks.',
        exampleVi: 'Học 25 phút mỗi ngày sẽ đem lại kết quả xứng đáng chỉ sau vài tuần.',
        memoryTip: 'Công sức bạn bỏ ra được "trả công" xứng đáng → pay off.'
      }
    ]
  }
];

let initPromise = null;

export async function seedStarterMethodsForUser(userId, poolInstance) {
  const pool = poolInstance || (await getPool());
  for (const method of STARTER_METHODS) {
    await pool
      .request()
      .input('UserId', sql.Int, userId)
      .input('Slug', sql.NVarChar(120), method.slug)
      .input('Title', sql.NVarChar(200), method.title)
      .input('Category', sql.NVarChar(60), method.category)
      .input('Summary', sql.NVarChar(400), method.summary)
      .input('ContentMarkdown', sql.NVarChar(sql.MAX), method.contentMarkdown)
      .input('DailyMinutes', sql.Int, method.dailyMinutes)
      .input('SortOrder', sql.Int, method.sortOrder)
      .input('UpdatedBy', sql.NVarChar(40), 'mcp_teacher').query(`
        IF NOT EXISTS (SELECT 1 FROM dbo.StudyMethods WHERE UserId = @UserId AND Slug = @Slug)
        BEGIN
          INSERT INTO dbo.StudyMethods (UserId, Slug, Title, Category, Summary, ContentMarkdown, DailyMinutes, IsActive, SortOrder, UpdatedBy)
          VALUES (@UserId, @Slug, @Title, @Category, @Summary, @ContentMarkdown, @DailyMinutes, 1, @SortOrder, @UpdatedBy);
        END
      `);
  }
}

export async function seedProgressiveDecksForUser(userId, poolInstance) {
  const pool = poolInstance || (await getPool());

  // 1) Load all existing decks & existing card terms for this user in just 2 queries
  const existingDecksRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query('SELECT Id, Title FROM dbo.Decks WHERE UserId = @UserId;');

  const deckIdByTitle = new Map();
  for (const row of existingDecksRes.recordset || []) {
    const key = String(row.Title || '').trim().toLowerCase();
    if (key && !deckIdByTitle.has(key)) {
      deckIdByTitle.set(key, row.Id);
    }
  }

  const existingTermsRes = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query(`
      SELECT f.DeckId, LOWER(LTRIM(RTRIM(f.Term))) AS TermKey
      FROM dbo.Flashcards f
      INNER JOIN dbo.Decks d ON d.Id = f.DeckId
      WHERE d.UserId = @UserId;
    `);

  const existingTermsByDeck = new Map();
  for (const row of existingTermsRes.recordset || []) {
    let set = existingTermsByDeck.get(row.DeckId);
    if (!set) {
      set = new Set();
      existingTermsByDeck.set(row.DeckId, set);
    }
    const key = String(row.TermKey || '').trim();
    if (key) set.add(key);
  }

  const BATCH_SIZE = 25; // 25 rows x 10 params = 250 params (safely under SQL Server 2100 limit)

  for (const deck of PROGRESSIVE_DECKS_SEED) {
    const titleStr = String(deck.title || '').trim().slice(0, 160);
    const titleKey = titleStr.toLowerCase();
    let deckId = deckIdByTitle.get(titleKey) || null;

    if (!deckId) {
      const insertedDeck = await pool
        .request()
        .input('UserId', sql.Int, userId)
        .input('Title', sql.NVarChar(160), titleStr)
        .input('Description', sql.NVarChar(500), String(deck.description || '').slice(0, 500))
        .input('Category', sql.NVarChar(80), String(deck.category || 'General').slice(0, 80))
        .input('Level', sql.NVarChar(40), String(deck.level || 'B1').slice(0, 40))
        .input('Source', sql.NVarChar(32), String(deck.source || 'mcp_teacher').slice(0, 32)).query(`
          INSERT INTO dbo.Decks (UserId, Title, Description, Category, Level, Source)
          OUTPUT INSERTED.Id
          VALUES (@UserId, @Title, @Description, @Category, @Level, @Source);
        `);

      deckId = insertedDeck.recordset[0].Id;
      deckIdByTitle.set(titleKey, deckId);
    }

    let existingTermKeys = existingTermsByDeck.get(deckId);
    if (!existingTermKeys) {
      existingTermKeys = new Set();
      existingTermsByDeck.set(deckId, existingTermKeys);
    }

    // Filter only missing cards (preserves 100% of existing SRS review history)
    const missingCards = [];
    for (const card of deck.cards || []) {
      const termKey = String(card.term || '').trim().toLowerCase();
      if (!termKey || existingTermKeys.has(termKey)) continue;
      existingTermKeys.add(termKey);
      missingCards.push(card);
    }

    // Batched parameterized multi-row inserts
    for (let i = 0; i < missingCards.length; i += BATCH_SIZE) {
      const chunk = missingCards.slice(i, i + BATCH_SIZE);
      const req = pool.request().input('DeckId', sql.Int, deckId);
      const valueClauses = [];

      chunk.forEach((card, idx) => {
        req.input(`Term_${idx}`, sql.NVarChar(200), String(card.term || '').trim().slice(0, 200));
        req.input(`Phonetic_${idx}`, sql.NVarChar(120), String(card.phonetic || '').slice(0, 120));
        req.input(`Pos_${idx}`, sql.NVarChar(60), String(card.partOfSpeech || '').slice(0, 60));
        req.input(`Meaning_${idx}`, sql.NVarChar(300), String(card.meaningVi || '').slice(0, 300));
        req.input(`Colloc_${idx}`, sql.NVarChar(250), String(card.collocation || '').slice(0, 250));
        req.input(`ExEn_${idx}`, sql.NVarChar(600), String(card.exampleEn || '').slice(0, 600));
        req.input(`ExVi_${idx}`, sql.NVarChar(600), String(card.exampleVi || '').slice(0, 600));
        req.input(`Tip_${idx}`, sql.NVarChar(500), String(card.memoryTip || '').slice(0, 500));
        req.input(`Src_${idx}`, sql.NVarChar(32), 'mcp_teacher');

        valueClauses.push(
          `(@DeckId, @Term_${idx}, @Phonetic_${idx}, @Pos_${idx}, @Meaning_${idx}, @Colloc_${idx}, @ExEn_${idx}, @ExVi_${idx}, @Tip_${idx}, @Src_${idx})`
        );
      });

      await req.query(`
        INSERT INTO dbo.Flashcards (
          DeckId, Term, Phonetic, PartOfSpeech, MeaningVi, Collocation, ExampleEn, ExampleVi, MemoryTip, Source
        )
        VALUES ${valueClauses.join(',\n               ')};
      `);
    }
  }
}

async function runInitDb() {
  const dbName = config.db.database;
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error(`Invalid database name: ${dbName}`);
  }

  const masterPool = await getPool('master');
  await masterPool
    .request()
    .input('DbName', sql.NVarChar(128), dbName)
    .query(`IF DB_ID(@DbName) IS NULL CREATE DATABASE [${dbName}];`);

  const pool = await getPool(dbName);

  await pool.request().query(`
    IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Username NVARCHAR(80) NOT NULL CONSTRAINT UQ_Users_Username UNIQUE,
        Email NVARCHAR(160) NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
        DisplayName NVARCHAR(120) NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        DailyGoalMinutes INT NOT NULL CONSTRAINT DF_Users_DailyGoal DEFAULT 25,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.Decks', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.Decks (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_Decks_Users FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        Title NVARCHAR(160) NOT NULL,
        Description NVARCHAR(500) NULL,
        Category NVARCHAR(80) NOT NULL CONSTRAINT DF_Decks_Category DEFAULT N'General',
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_Decks_Level DEFAULT N'B1',
        Source NVARCHAR(32) NOT NULL CONSTRAINT DF_Decks_Source DEFAULT N'user',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Decks_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Decks_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.Flashcards', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.Flashcards (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        DeckId INT NOT NULL CONSTRAINT FK_Flashcards_Decks FOREIGN KEY REFERENCES dbo.Decks(Id) ON DELETE CASCADE,
        Term NVARCHAR(200) NOT NULL,
        Phonetic NVARCHAR(120) NULL,
        PartOfSpeech NVARCHAR(60) NULL,
        MeaningVi NVARCHAR(300) NOT NULL,
        Collocation NVARCHAR(250) NULL,
        ExampleEn NVARCHAR(600) NULL,
        ExampleVi NVARCHAR(600) NULL,
        MemoryTip NVARCHAR(500) NULL,
        AudioUrl NVARCHAR(500) NULL,
        Repetitions INT NOT NULL CONSTRAINT DF_Flashcards_Reps DEFAULT 0,
        IntervalDays INT NOT NULL CONSTRAINT DF_Flashcards_Interval DEFAULT 0,
        EaseFactor FLOAT NOT NULL CONSTRAINT DF_Flashcards_Ease DEFAULT 2.5,
        LapseCount INT NOT NULL CONSTRAINT DF_Flashcards_Lapses DEFAULT 0,
        NextReviewAt DATETIME2 NOT NULL CONSTRAINT DF_Flashcards_NextReview DEFAULT SYSUTCDATETIME(),
        LastReviewedAt DATETIME2 NULL,
        Source NVARCHAR(32) NOT NULL CONSTRAINT DF_Flashcards_Source DEFAULT N'user',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Flashcards_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Flashcards_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.ReviewLogs', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ReviewLogs (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_ReviewLogs_Users FOREIGN KEY REFERENCES dbo.Users(Id),
        FlashcardId INT NOT NULL CONSTRAINT FK_ReviewLogs_Flashcards FOREIGN KEY REFERENCES dbo.Flashcards(Id) ON DELETE CASCADE,
        Mode NVARCHAR(32) NOT NULL,
        Rating INT NOT NULL,
        IsCorrect BIT NOT NULL,
        ReviewedAt DATETIME2 NOT NULL CONSTRAINT DF_ReviewLogs_ReviewedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.StudyMethods', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.StudyMethods (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_StudyMethods_Users FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        Slug NVARCHAR(120) NOT NULL,
        Title NVARCHAR(200) NOT NULL,
        Category NVARCHAR(60) NOT NULL CONSTRAINT DF_StudyMethods_Category DEFAULT N'focus',
        Summary NVARCHAR(400) NULL,
        ContentMarkdown NVARCHAR(MAX) NOT NULL,
        DailyMinutes INT NOT NULL CONSTRAINT DF_StudyMethods_DailyMin DEFAULT 25,
        IsActive BIT NOT NULL CONSTRAINT DF_StudyMethods_IsActive DEFAULT 1,
        SortOrder INT NOT NULL CONSTRAINT DF_StudyMethods_SortOrder DEFAULT 0,
        UpdatedBy NVARCHAR(40) NOT NULL CONSTRAINT DF_StudyMethods_UpdatedBy DEFAULT N'user',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_StudyMethods_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_StudyMethods_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_StudyMethods_User_Slug UNIQUE (UserId, Slug)
      );
    END

    IF OBJECT_ID(N'dbo.GrammarTopics', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.GrammarTopics (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(120) NOT NULL CONSTRAINT UQ_GrammarTopics_Slug UNIQUE,
        TitleEn NVARCHAR(160) NOT NULL,
        TitleVi NVARCHAR(160) NOT NULL,
        TenseGroup NVARCHAR(32) NOT NULL,
        PriorityTier INT NOT NULL CONSTRAINT DF_GrammarTopics_Tier DEFAULT 1,
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarTopics_Level DEFAULT N'A2-B1',
        Summary NVARCHAR(500) NOT NULL,
        TimelineVisual NVARCHAR(60) NOT NULL,
        FormulaPositive NVARCHAR(300) NOT NULL,
        FormulaNegative NVARCHAR(300) NOT NULL,
        FormulaQuestion NVARCHAR(300) NOT NULL,
        UsageMarkdown NVARCHAR(MAX) NOT NULL,
        SignalWords NVARCHAR(400) NULL,
        ExamplesJson NVARCHAR(MAX) NOT NULL,
        CommonMistakesMarkdown NVARCHAR(MAX) NULL,
        ReviewMethodTip NVARCHAR(500) NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_GrammarTopics_SortOrder DEFAULT 0,
        UpdatedBy NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarTopics_UpdatedBy DEFAULT N'mcp_teacher',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarTopics_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarTopics_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF COL_LENGTH(N'dbo.GrammarTopics', N'Category') IS NULL
    BEGIN
      ALTER TABLE dbo.GrammarTopics
      ADD Category NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarTopics_Category DEFAULT N'tenses';
    END

    IF OBJECT_ID(N'dbo.GrammarExercises', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.GrammarExercises (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TopicId INT NOT NULL CONSTRAINT FK_GrammarExercises_Topic FOREIGN KEY REFERENCES dbo.GrammarTopics(Id) ON DELETE CASCADE,
        Prompt NVARCHAR(500) NOT NULL,
        ContextVi NVARCHAR(300) NULL,
        QuestionType NVARCHAR(32) NOT NULL CONSTRAINT DF_GrammarExercises_Type DEFAULT N'choice',
        OptionsJson NVARCHAR(MAX) NOT NULL,
        CorrectAnswer NVARCHAR(250) NOT NULL,
        ExplanationVi NVARCHAR(600) NOT NULL,
        Difficulty NVARCHAR(32) NOT NULL CONSTRAINT DF_GrammarExercises_Difficulty DEFAULT N'core',
        Source NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarExercises_Source DEFAULT N'mcp_teacher',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarExercises_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.GrammarUserProgress', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.GrammarUserProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_GrammarProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        TopicId INT NOT NULL CONSTRAINT FK_GrammarProgress_Topic FOREIGN KEY REFERENCES dbo.GrammarTopics(Id) ON DELETE CASCADE,
        MasteryLevel INT NOT NULL CONSTRAINT DF_GrammarProgress_Mastery DEFAULT 0,
        Attempts INT NOT NULL CONSTRAINT DF_GrammarProgress_Attempts DEFAULT 0,
        CorrectCount INT NOT NULL CONSTRAINT DF_GrammarProgress_Correct DEFAULT 0,
        Streak INT NOT NULL CONSTRAINT DF_GrammarProgress_Streak DEFAULT 0,
        IntervalDays INT NOT NULL CONSTRAINT DF_GrammarProgress_Interval DEFAULT 0,
        NextReviewAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarProgress_NextReview DEFAULT SYSUTCDATETIME(),
        LastPracticedAt DATETIME2 NULL,
        CONSTRAINT UQ_GrammarProgress_User_Topic UNIQUE (UserId, TopicId)
      );
    END

    IF OBJECT_ID(N'dbo.GrammarMistakeLog', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.GrammarMistakeLog (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_GrammarMistakes_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        TopicId INT NOT NULL CONSTRAINT FK_GrammarMistakes_Topic FOREIGN KEY REFERENCES dbo.GrammarTopics(Id),
        ExerciseId INT NOT NULL CONSTRAINT FK_GrammarMistakes_Exercise FOREIGN KEY REFERENCES dbo.GrammarExercises(Id) ON DELETE CASCADE,
        WrongCount INT NOT NULL CONSTRAINT DF_GrammarMistakes_WrongCount DEFAULT 1,
        ResolvedStreak INT NOT NULL CONSTRAINT DF_GrammarMistakes_ResolvedStreak DEFAULT 0,
        IsResolved BIT NOT NULL CONSTRAINT DF_GrammarMistakes_IsResolved DEFAULT 0,
        LastWrongAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarMistakes_LastWrong DEFAULT SYSUTCDATETIME(),
        LastReviewedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarMistakes_LastReviewed DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_GrammarMistakes_User_Exercise UNIQUE (UserId, ExerciseId)
      );
    END

    IF OBJECT_ID(N'dbo.SpeakingLogs', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.SpeakingLogs (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_SpeakingLogs_Users FOREIGN KEY REFERENCES dbo.Users(Id),
        FlashcardId INT NULL CONSTRAINT FK_SpeakingLogs_Flashcards FOREIGN KEY REFERENCES dbo.Flashcards(Id) ON DELETE CASCADE,
        TargetType NVARCHAR(20) NOT NULL CONSTRAINT DF_SpeakingLogs_Type DEFAULT N'term',
        TargetText NVARCHAR(500) NOT NULL,
        SpokenText NVARCHAR(500) NULL,
        Score INT NOT NULL,
        WeakWordsJson NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_SpeakingLogs_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.Courses (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(140) NOT NULL CONSTRAINT UQ_Courses_Slug UNIQUE,
        Title NVARCHAR(250) NOT NULL,
        Instructor NVARCHAR(160) NULL,
        Category NVARCHAR(80) NOT NULL CONSTRAINT DF_Courses_Category DEFAULT N'English',
        Level NVARCHAR(60) NOT NULL CONSTRAINT DF_Courses_Level DEFAULT N'All Levels',
        Description NVARCHAR(600) NULL,
        DriveFolderId NVARCHAR(120) NOT NULL,
        DriveAccount NVARCHAR(160) NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_Courses_SortOrder DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Courses_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Courses_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.CourseModules', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.CourseModules (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CourseId INT NOT NULL CONSTRAINT FK_CourseModules_Course FOREIGN KEY REFERENCES dbo.Courses(Id) ON DELETE CASCADE,
        DriveFolderId NVARCHAR(120) NOT NULL,
        SectionLabel NVARCHAR(250) NULL,
        Title NVARCHAR(250) NOT NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_CourseModules_SortOrder DEFAULT 0,
        CONSTRAINT UQ_CourseModules_Course_Drive UNIQUE (CourseId, DriveFolderId)
      );
    END

    IF OBJECT_ID(N'dbo.CourseLessons', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.CourseLessons (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ModuleId INT NOT NULL CONSTRAINT FK_CourseLessons_Module FOREIGN KEY REFERENCES dbo.CourseModules(Id) ON DELETE CASCADE,
        CourseId INT NOT NULL CONSTRAINT FK_CourseLessons_Course FOREIGN KEY REFERENCES dbo.Courses(Id),
        DriveFileId NVARCHAR(120) NOT NULL,
        Title NVARCHAR(300) NOT NULL,
        OriginalName NVARCHAR(300) NOT NULL,
        MimeType NVARCHAR(150) NOT NULL,
        ResourceType NVARCHAR(32) NOT NULL CONSTRAINT DF_CourseLessons_ResourceType DEFAULT N'video',
        FileSizeBytes BIGINT NOT NULL CONSTRAINT DF_CourseLessons_Size DEFAULT 0,
        SortOrder INT NOT NULL CONSTRAINT DF_CourseLessons_SortOrder DEFAULT 0,
        CONSTRAINT UQ_CourseLessons_Course_DriveFile UNIQUE (CourseId, DriveFileId)
      );
    END

    IF OBJECT_ID(N'dbo.CourseLessonProgress', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.CourseLessonProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_CourseProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        LessonId INT NOT NULL CONSTRAINT FK_CourseProgress_Lesson FOREIGN KEY REFERENCES dbo.CourseLessons(Id) ON DELETE CASCADE,
        IsCompleted BIT NOT NULL CONSTRAINT DF_CourseProgress_Completed DEFAULT 0,
        IsBookmarked BIT NOT NULL CONSTRAINT DF_CourseProgress_Bookmark DEFAULT 0,
        NotesMarkdown NVARCHAR(MAX) NULL,
        PracticeChecklistJson NVARCHAR(MAX) NULL,
        CompletedAt DATETIME2 NULL,
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_CourseProgress_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_CourseProgress_User_Lesson UNIQUE (UserId, LessonId)
      );
    END

    IF OBJECT_ID(N'dbo.ListeningLessons', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ListeningLessons (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(140) NOT NULL UNIQUE,
        TitleEn NVARCHAR(240) NOT NULL,
        TitleVi NVARCHAR(240) NOT NULL,
        Topic NVARCHAR(100) NOT NULL,
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_ListeningLessons_Level DEFAULT N'B1',
        Speaker NVARCHAR(140) NULL,
        ChannelName NVARCHAR(120) NULL,
        YoutubeId NVARCHAR(32) NOT NULL,
        DurationMinutes INT NOT NULL CONSTRAINT DF_ListeningLessons_Duration DEFAULT 5,
        HasViSub BIT NOT NULL CONSTRAINT DF_ListeningLessons_ViSub DEFAULT 1,
        HasEnSub BIT NOT NULL CONSTRAINT DF_ListeningLessons_EnSub DEFAULT 1,
        SummaryVi NVARCHAR(600) NULL,
        KeyPhrasesJson NVARCHAR(MAX) NOT NULL,
        QuestionsJson NVARCHAR(MAX) NOT NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_ListeningLessons_SortOrder DEFAULT 0,
        Source NVARCHAR(32) NOT NULL CONSTRAINT DF_ListeningLessons_Source DEFAULT N'curated',
        CreatedByUserId INT NULL CONSTRAINT FK_ListeningLessons_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE SET NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_ListeningLessons_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.ListeningUserProgress', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ListeningUserProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_ListeningProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        LessonId INT NOT NULL CONSTRAINT FK_ListeningProgress_Lesson FOREIGN KEY REFERENCES dbo.ListeningLessons(Id) ON DELETE CASCADE,
        Completed BIT NOT NULL CONSTRAINT DF_ListeningProgress_Completed DEFAULT 0,
        QuizScore INT NOT NULL CONSTRAINT DF_ListeningProgress_Score DEFAULT 0,
        ListenCount INT NOT NULL CONSTRAINT DF_ListeningProgress_Count DEFAULT 0,
        Notes NVARCHAR(MAX) NULL,
        LastStudiedAt DATETIME2 NOT NULL CONSTRAINT DF_ListeningProgress_Last DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_ListeningProgress_User_Lesson UNIQUE (UserId, LessonId)
      );
    END

    IF OBJECT_ID(N'dbo.ConversationSessions', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ConversationSessions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_ConvSessions_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        ScenarioSlug NVARCHAR(120) NOT NULL,
        TitleVi NVARCHAR(200) NOT NULL,
        TitleEn NVARCHAR(200) NOT NULL,
        Topic NVARCHAR(100) NOT NULL,
        Level NVARCHAR(32) NOT NULL CONSTRAINT DF_ConvSessions_Level DEFAULT N'A2',
        Persona NVARCHAR(160) NOT NULL,
        CustomContext NVARCHAR(600) NULL,
        MissionsJson NVARCHAR(MAX) NOT NULL,
        Status NVARCHAR(32) NOT NULL CONSTRAINT DF_ConvSessions_Status DEFAULT N'active',
        EngineUsed NVARCHAR(32) NOT NULL CONSTRAINT DF_ConvSessions_Engine DEFAULT N'offline',
        TurnCount INT NOT NULL CONSTRAINT DF_ConvSessions_Turns DEFAULT 0,
        SummaryJson NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_ConvSessions_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_ConvSessions_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.ConversationMessages', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ConversationMessages (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        SessionId INT NOT NULL CONSTRAINT FK_ConvMessages_Session FOREIGN KEY REFERENCES dbo.ConversationSessions(Id) ON DELETE CASCADE,
        Role NVARCHAR(16) NOT NULL,
        ContentEn NVARCHAR(MAX) NOT NULL,
        ContentVi NVARCHAR(MAX) NULL,
        FeedbackJson NVARCHAR(MAX) NULL,
        HintsJson NVARCHAR(MAX) NULL,
        PronunciationScore INT NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_ConvMessages_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.ItDocuments', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ItDocuments (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(140) NOT NULL CONSTRAINT UQ_ItDocuments_Slug UNIQUE,
        TitleEn NVARCHAR(240) NOT NULL,
        TitleVi NVARCHAR(240) NOT NULL,
        Domain NVARCHAR(80) NOT NULL,
        DocType NVARCHAR(60) NOT NULL CONSTRAINT DF_ItDocuments_DocType DEFAULT N'Tech Guide',
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_ItDocuments_Level DEFAULT N'B1',
        EstimatedMinutes INT NOT NULL CONSTRAINT DF_ItDocuments_Minutes DEFAULT 6,
        SummaryVi NVARCHAR(600) NOT NULL,
        ReadingStrategyVi NVARCHAR(600) NOT NULL,
        ParagraphsJson NVARCHAR(MAX) NOT NULL,
        TermsJson NVARCHAR(MAX) NOT NULL,
        QuestionsJson NVARCHAR(MAX) NOT NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_ItDocuments_SortOrder DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_ItDocuments_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.ItDocProgress', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ItDocProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_ItDocProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        DocumentId INT NOT NULL CONSTRAINT FK_ItDocProgress_Doc FOREIGN KEY REFERENCES dbo.ItDocuments(Id) ON DELETE CASCADE,
        Completed BIT NOT NULL CONSTRAINT DF_ItDocProgress_Completed DEFAULT 0,
        QuizScore INT NOT NULL CONSTRAINT DF_ItDocProgress_QuizScore DEFAULT 0,
        ReadCount INT NOT NULL CONSTRAINT DF_ItDocProgress_ReadCount DEFAULT 0,
        SavedNotes NVARCHAR(MAX) NULL,
        LastStudiedAt DATETIME2 NOT NULL CONSTRAINT DF_ItDocProgress_LastStudied DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_ItDocProgress_User_Doc UNIQUE (UserId, DocumentId)
      );
    END

    IF OBJECT_ID(N'dbo.ItListeningLessons', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ItListeningLessons (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(140) NOT NULL CONSTRAINT UQ_ItListening_Slug UNIQUE,
        TitleEn NVARCHAR(240) NOT NULL,
        TitleVi NVARCHAR(240) NOT NULL,
        Topic NVARCHAR(100) NOT NULL,
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_ItListening_Level DEFAULT N'B1',
        Speaker NVARCHAR(140) NULL,
        ChannelName NVARCHAR(120) NULL,
        YoutubeId NVARCHAR(32) NOT NULL,
        DurationMinutes INT NOT NULL CONSTRAINT DF_ItListening_Duration DEFAULT 5,
        HasViSub BIT NOT NULL CONSTRAINT DF_ItListening_ViSub DEFAULT 1,
        HasEnSub BIT NOT NULL CONSTRAINT DF_ItListening_EnSub DEFAULT 1,
        SummaryVi NVARCHAR(600) NULL,
        KeyPhrasesJson NVARCHAR(MAX) NOT NULL,
        QuestionsJson NVARCHAR(MAX) NOT NULL,
        DictationClipsJson NVARCHAR(MAX) NOT NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_ItListening_SortOrder DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_ItListening_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.ItListeningProgress', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.ItListeningProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_ItListProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        LessonId INT NOT NULL CONSTRAINT FK_ItListProgress_Lesson FOREIGN KEY REFERENCES dbo.ItListeningLessons(Id) ON DELETE CASCADE,
        Completed BIT NOT NULL CONSTRAINT DF_ItListProgress_Completed DEFAULT 0,
        QuizScore INT NOT NULL CONSTRAINT DF_ItListProgress_QuizScore DEFAULT 0,
        DictationScore INT NOT NULL CONSTRAINT DF_ItListProgress_DictScore DEFAULT 0,
        ListenCount INT NOT NULL CONSTRAINT DF_ItListProgress_Count DEFAULT 0,
        Notes NVARCHAR(MAX) NULL,
        LastStudiedAt DATETIME2 NOT NULL CONSTRAINT DF_ItListProgress_Last DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_ItListProgress_User_Lesson UNIQUE (UserId, LessonId)
      );
    END

    IF OBJECT_ID(N'dbo.TeacherSkills', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.TeacherSkills (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(100) NOT NULL CONSTRAINT UQ_TeacherSkills_Slug UNIQUE,
        Name NVARCHAR(160) NOT NULL,
        Category NVARCHAR(60) NOT NULL CONSTRAINT DF_TeacherSkills_Category DEFAULT N'general',
        Description NVARCHAR(400) NULL,
        PromptMarkdown NVARCHAR(MAX) NOT NULL,
        IsDefault BIT NOT NULL CONSTRAINT DF_TeacherSkills_IsDefault DEFAULT 0,
        IsActive BIT NOT NULL CONSTRAINT DF_TeacherSkills_IsActive DEFAULT 1,
        Version INT NOT NULL CONSTRAINT DF_TeacherSkills_Version DEFAULT 1,
        UpdatedBy NVARCHAR(40) NOT NULL CONSTRAINT DF_TeacherSkills_UpdatedBy DEFAULT N'system',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_TeacherSkills_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_TeacherSkills_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.TeachingSessions', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.TeachingSessions (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_TeachingSessions_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        SkillSlug NVARCHAR(100) NOT NULL CONSTRAINT DF_TeachingSessions_Skill DEFAULT N'daily-start-coach',
        TitleVi NVARCHAR(240) NOT NULL,
        FocusMode NVARCHAR(60) NOT NULL CONSTRAINT DF_TeachingSessions_Focus DEFAULT N'auto',
        Topic NVARCHAR(160) NOT NULL,
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_TeachingSessions_Level DEFAULT N'B1',
        DurationMinutes INT NOT NULL CONSTRAINT DF_TeachingSessions_Duration DEFAULT 25,
        EngineUsed NVARCHAR(32) NOT NULL CONSTRAINT DF_TeachingSessions_Engine DEFAULT N'offline',
        DiagnosisVi NVARCHAR(1000) NULL,
        SummaryVi NVARCHAR(600) NULL,
        TodayDeckId INT NULL,
        GrammarTopicSlug NVARCHAR(120) NULL,
        GrammarTopicTitle NVARCHAR(160) NULL,
        PlanStepsJson NVARCHAR(MAX) NOT NULL,
        TaughtChunksJson NVARCHAR(MAX) NOT NULL,
        WarmupJson NVARCHAR(MAX) NOT NULL,
        OutputTaskJson NVARCHAR(MAX) NULL,
        WarmupScore INT NOT NULL CONSTRAINT DF_TeachingSessions_WarmupScore DEFAULT 0,
        CompletedStepsCount INT NOT NULL CONSTRAINT DF_TeachingSessions_StepsDone DEFAULT 0,
        Status NVARCHAR(32) NOT NULL CONSTRAINT DF_TeachingSessions_Status DEFAULT N'active',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_TeachingSessions_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_TeachingSessions_UpdatedAt DEFAULT SYSUTCDATETIME()
      );
    END

    IF OBJECT_ID(N'dbo.LearnerRoadmapProfiles', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.LearnerRoadmapProfiles (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_RoadmapProfile_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        PlacementCompleted BIT NOT NULL CONSTRAINT DF_RoadmapProfile_Placement DEFAULT 0,
        CurrentLevel NVARCHAR(20) NOT NULL CONSTRAINT DF_RoadmapProfile_CurrentLevel DEFAULT N'A1',
        EstimatedBand DECIMAL(3,1) NOT NULL CONSTRAINT DF_RoadmapProfile_EstBand DEFAULT 3.0,
        TargetLevel NVARCHAR(20) NOT NULL CONSTRAINT DF_RoadmapProfile_TargetLevel DEFAULT N'B1',
        TargetBand DECIMAL(3,1) NOT NULL CONSTRAINT DF_RoadmapProfile_TargetBand DEFAULT 5.5,
        FocusTrack NVARCHAR(40) NOT NULL CONSTRAINT DF_RoadmapProfile_Track DEFAULT N'general',
        DailyGoalMinutes INT NOT NULL CONSTRAINT DF_RoadmapProfile_DailyGoal DEFAULT 25,
        VocabScore INT NOT NULL CONSTRAINT DF_RoadmapProfile_Vocab DEFAULT 0,
        GrammarScore INT NOT NULL CONSTRAINT DF_RoadmapProfile_Grammar DEFAULT 0,
        ListeningScore INT NOT NULL CONSTRAINT DF_RoadmapProfile_Listening DEFAULT 0,
        SpeakingScore INT NOT NULL CONSTRAINT DF_RoadmapProfile_Speaking DEFAULT 0,
        RecommendedStageId NVARCHAR(60) NOT NULL CONSTRAINT DF_RoadmapProfile_Stage DEFAULT N'stage-a1',
        RecommendedUnitSlug NVARCHAR(100) NOT NULL CONSTRAINT DF_RoadmapProfile_Unit DEFAULT N'a1-daily-routines',
        LastDiagnosticJson NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_RoadmapProfile_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_RoadmapProfile_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_LearnerRoadmapProfiles_User UNIQUE (UserId)
      );
    END

    IF OBJECT_ID(N'dbo.RoadmapUnitProgress', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.RoadmapUnitProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_RoadmapUnit_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        UnitSlug NVARCHAR(100) NOT NULL,
        StageId NVARCHAR(60) NOT NULL,
        CompletedTasksJson NVARCHAR(MAX) NOT NULL CONSTRAINT DF_RoadmapUnit_Tasks DEFAULT N'[]',
        Status NVARCHAR(24) NOT NULL CONSTRAINT DF_RoadmapUnit_Status DEFAULT N'not_started',
        Score INT NOT NULL CONSTRAINT DF_RoadmapUnit_Score DEFAULT 0,
        CompletedAt DATETIME2 NULL,
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_RoadmapUnit_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_RoadmapUnitProgress_User_Unit UNIQUE (UserId, UnitSlug)
      );
    END

    IF OBJECT_ID(N'dbo.AssessmentAttempts', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.AssessmentAttempts (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_Assessment_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        AssessmentType NVARCHAR(32) NOT NULL,
        StageId NVARCHAR(60) NULL,
        TotalScore INT NOT NULL CONSTRAINT DF_Assessment_Total DEFAULT 0,
        VocabScore INT NOT NULL CONSTRAINT DF_Assessment_Vocab DEFAULT 0,
        GrammarScore INT NOT NULL CONSTRAINT DF_Assessment_Grammar DEFAULT 0,
        ListeningScore INT NOT NULL CONSTRAINT DF_Assessment_Listening DEFAULT 0,
        SpeakingScore INT NOT NULL CONSTRAINT DF_Assessment_Speaking DEFAULT 0,
        AssignedLevel NVARCHAR(20) NOT NULL CONSTRAINT DF_Assessment_Level DEFAULT N'A1',
        EstimatedBand DECIMAL(3,1) NOT NULL CONSTRAINT DF_Assessment_Band DEFAULT 3.0,
        Passed BIT NOT NULL CONSTRAINT DF_Assessment_Passed DEFAULT 1,
        BreakdownJson NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Assessment_CreatedAt DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const userCheck = await pool.request().query('SELECT COUNT(*) AS Total FROM dbo.Users');
  if (userCheck.recordset[0].Total === 0) {
    const passwordHash = await bcrypt.hash('password123', 10);
    const insertedUser = await pool
      .request()
      .input('Username', sql.NVarChar(80), 'student')
      .input('Email', sql.NVarChar(160), 'student@local.dev')
      .input('DisplayName', sql.NVarChar(120), 'Học viên Demo')
      .input('PasswordHash', sql.NVarChar(255), passwordHash)
      .input('DailyGoalMinutes', sql.Int, 25).query(`
        INSERT INTO dbo.Users (Username, Email, DisplayName, PasswordHash, DailyGoalMinutes)
        OUTPUT INSERTED.Id
        VALUES (@Username, @Email, @DisplayName, @PasswordHash, @DailyGoalMinutes);
      `);

    const userId = insertedUser.recordset[0].Id;

    for (const deck of SEED_DECKS) {
      const insertedDeck = await pool
        .request()
        .input('UserId', sql.Int, userId)
        .input('Title', sql.NVarChar(160), deck.title)
        .input('Description', sql.NVarChar(500), deck.description)
        .input('Category', sql.NVarChar(80), deck.category)
        .input('Level', sql.NVarChar(40), deck.level)
        .input('Source', sql.NVarChar(32), deck.source).query(`
          INSERT INTO dbo.Decks (UserId, Title, Description, Category, Level, Source)
          OUTPUT INSERTED.Id
          VALUES (@UserId, @Title, @Description, @Category, @Level, @Source);
        `);

      const deckId = insertedDeck.recordset[0].Id;

      for (const card of deck.cards) {
        await pool
          .request()
          .input('DeckId', sql.Int, deckId)
          .input('Term', sql.NVarChar(200), card.term)
          .input('Phonetic', sql.NVarChar(120), card.phonetic)
          .input('PartOfSpeech', sql.NVarChar(60), card.partOfSpeech)
          .input('MeaningVi', sql.NVarChar(300), card.meaningVi)
          .input('Collocation', sql.NVarChar(250), card.collocation)
          .input('ExampleEn', sql.NVarChar(600), card.exampleEn)
          .input('ExampleVi', sql.NVarChar(600), card.exampleVi)
          .input('MemoryTip', sql.NVarChar(500), card.memoryTip)
          .input('Source', sql.NVarChar(32), 'mcp_teacher').query(`
            INSERT INTO dbo.Flashcards (
              DeckId, Term, Phonetic, PartOfSpeech, MeaningVi, Collocation, ExampleEn, ExampleVi, MemoryTip, Source
            )
            VALUES (
              @DeckId, @Term, @Phonetic, @PartOfSpeech, @MeaningVi, @Collocation, @ExampleEn, @ExampleVi, @MemoryTip, @Source
            );
          `);
      }
    }

    await seedStarterMethodsForUser(userId, pool);
  }

  // Ensure all existing users also receive starter study methods & progressive A1-C1 decks (idempotent)
  const allUsersRes = await pool.request().query('SELECT Id FROM dbo.Users');
  for (const row of allUsersRes.recordset) {
    await seedStarterMethodsForUser(row.Id, pool);
    await seedProgressiveDecksForUser(row.Id, pool);
  }

  // Idempotent seed for all 8-pillar GrammarTopics & GrammarExercises (preserves existing 12-tense mastery)
  for (const topic of [...GRAMMAR_TOPICS_SEED, ...GRAMMAR_EXTENDED_SEED]) {
    const existsRes = await pool
      .request()
      .input('Slug', sql.NVarChar(120), topic.slug)
      .query('SELECT TOP 1 Id FROM dbo.GrammarTopics WHERE Slug = @Slug;');

    if (existsRes.recordset.length > 0) {
      continue;
    }

    const insertedTopic = await pool
      .request()
      .input('Slug', sql.NVarChar(120), topic.slug)
      .input('Category', sql.NVarChar(40), topic.category || 'tenses')
      .input('TitleEn', sql.NVarChar(160), topic.titleEn)
      .input('TitleVi', sql.NVarChar(160), topic.titleVi)
      .input('TenseGroup', sql.NVarChar(32), topic.tenseGroup || 'structure')
      .input('PriorityTier', sql.Int, topic.priorityTier)
      .input('Level', sql.NVarChar(40), topic.level)
      .input('Summary', sql.NVarChar(500), topic.summary)
      .input('TimelineVisual', sql.NVarChar(60), topic.timelineVisual || 'pattern')
      .input('FormulaPositive', sql.NVarChar(300), topic.formulaPositive)
      .input('FormulaNegative', sql.NVarChar(300), topic.formulaNegative)
      .input('FormulaQuestion', sql.NVarChar(300), topic.formulaQuestion)
      .input('UsageMarkdown', sql.NVarChar(sql.MAX), topic.usageMarkdown)
      .input('SignalWords', sql.NVarChar(400), topic.signalWords || '')
      .input('ExamplesJson', sql.NVarChar(sql.MAX), JSON.stringify(topic.examples || []))
      .input('CommonMistakesMarkdown', sql.NVarChar(sql.MAX), topic.commonMistakesMarkdown || '')
      .input('ReviewMethodTip', sql.NVarChar(500), topic.reviewMethodTip || '')
      .input('SortOrder', sql.Int, topic.sortOrder)
      .input('UpdatedBy', sql.NVarChar(40), 'mcp_teacher').query(`
        INSERT INTO dbo.GrammarTopics (
          Slug, Category, TitleEn, TitleVi, TenseGroup, PriorityTier, Level, Summary, TimelineVisual,
          FormulaPositive, FormulaNegative, FormulaQuestion, UsageMarkdown, SignalWords,
          ExamplesJson, CommonMistakesMarkdown, ReviewMethodTip, SortOrder, UpdatedBy
        )
        OUTPUT INSERTED.Id
        VALUES (
          @Slug, @Category, @TitleEn, @TitleVi, @TenseGroup, @PriorityTier, @Level, @Summary, @TimelineVisual,
          @FormulaPositive, @FormulaNegative, @FormulaQuestion, @UsageMarkdown, @SignalWords,
          @ExamplesJson, @CommonMistakesMarkdown, @ReviewMethodTip, @SortOrder, @UpdatedBy
        );
      `);

    const topicId = insertedTopic.recordset[0].Id;

    for (const ex of topic.exercises || []) {
      await pool
        .request()
        .input('TopicId', sql.Int, topicId)
        .input('Prompt', sql.NVarChar(500), ex.prompt)
        .input('ContextVi', sql.NVarChar(300), ex.contextVi || '')
        .input('QuestionType', sql.NVarChar(32), ex.questionType || 'choice')
        .input('OptionsJson', sql.NVarChar(sql.MAX), JSON.stringify(ex.options || []))
        .input('CorrectAnswer', sql.NVarChar(250), ex.correctAnswer)
        .input('ExplanationVi', sql.NVarChar(600), ex.explanationVi)
        .input('Difficulty', sql.NVarChar(32), ex.difficulty || 'core')
        .input('Source', sql.NVarChar(40), 'mcp_teacher').query(`
          INSERT INTO dbo.GrammarExercises (
            TopicId, Prompt, ContextVi, QuestionType, OptionsJson, CorrectAnswer, ExplanationVi, Difficulty, Source
          )
          VALUES (
            @TopicId, @Prompt, @ContextVi, @QuestionType, @OptionsJson, @CorrectAnswer, @ExplanationVi, @Difficulty, @Source
          );
        `);
    }
  }

  // Idempotent seed for multi-format drills on the 5 Core Tenses
  for (const group of TENSE_MULTI_FORMAT_EXERCISES) {
    const topicRes = await pool
      .request()
      .input('Slug', sql.NVarChar(120), group.topicSlug)
      .query('SELECT TOP 1 Id FROM dbo.GrammarTopics WHERE Slug = @Slug;');
    const topicId = topicRes.recordset[0]?.Id;
    if (!topicId) continue;

    for (const ex of group.exercises || []) {
      const dupRes = await pool
        .request()
        .input('TopicId', sql.Int, topicId)
        .input('Prompt', sql.NVarChar(500), ex.prompt)
        .query('SELECT TOP 1 Id FROM dbo.GrammarExercises WHERE TopicId = @TopicId AND Prompt = @Prompt;');
      if (dupRes.recordset.length > 0) continue;

      await pool
        .request()
        .input('TopicId', sql.Int, topicId)
        .input('Prompt', sql.NVarChar(500), ex.prompt)
        .input('ContextVi', sql.NVarChar(300), ex.contextVi || '')
        .input('QuestionType', sql.NVarChar(32), ex.questionType || 'choice')
        .input('OptionsJson', sql.NVarChar(sql.MAX), JSON.stringify(ex.options || []))
        .input('CorrectAnswer', sql.NVarChar(250), ex.correctAnswer)
        .input('ExplanationVi', sql.NVarChar(600), ex.explanationVi)
        .input('Difficulty', sql.NVarChar(32), ex.difficulty || 'core')
        .input('Source', sql.NVarChar(40), 'mcp_teacher').query(`
          INSERT INTO dbo.GrammarExercises (
            TopicId, Prompt, ContextVi, QuestionType, OptionsJson, CorrectAnswer, ExplanationVi, Difficulty, Source
          )
          VALUES (
            @TopicId, @Prompt, @ContextVi, @QuestionType, @OptionsJson, @CorrectAnswer, @ExplanationVi, @Difficulty, @Source
          );
        `);
    }
  }

  // Idempotent seed for YouTube Listening Lessons with verified Vietnamese subtitles
  for (const lesson of LISTENING_LESSONS_SEED) {
    const existsRes = await pool
      .request()
      .input('Slug', sql.NVarChar(140), lesson.slug)
      .query('SELECT TOP 1 Id, YoutubeId, ChannelName, Source FROM dbo.ListeningLessons WHERE Slug = @Slug;');

    if (existsRes.recordset.length === 0) {
      await pool
        .request()
        .input('Slug', sql.NVarChar(140), lesson.slug)
        .input('TitleEn', sql.NVarChar(240), lesson.titleEn)
        .input('TitleVi', sql.NVarChar(240), lesson.titleVi)
        .input('Topic', sql.NVarChar(100), lesson.topic)
        .input('Level', sql.NVarChar(40), lesson.level)
        .input('Speaker', sql.NVarChar(140), lesson.speaker || '')
        .input('ChannelName', sql.NVarChar(120), lesson.channelName || '')
        .input('YoutubeId', sql.NVarChar(32), lesson.youtubeId)
        .input('DurationMinutes', sql.Int, lesson.durationMinutes || 5)
        .input('HasViSub', sql.Bit, lesson.hasViSub ? 1 : 0)
        .input('HasEnSub', sql.Bit, lesson.hasEnSub ? 1 : 0)
        .input('SummaryVi', sql.NVarChar(600), lesson.summaryVi || '')
        .input('KeyPhrasesJson', sql.NVarChar(sql.MAX), JSON.stringify(lesson.keyPhrases || []))
        .input('QuestionsJson', sql.NVarChar(sql.MAX), JSON.stringify(lesson.questions || []))
        .input('SortOrder', sql.Int, lesson.sortOrder || 0)
        .input('Source', sql.NVarChar(32), 'curated').query(`
          INSERT INTO dbo.ListeningLessons (
            Slug, TitleEn, TitleVi, Topic, Level, Speaker, ChannelName, YoutubeId,
            DurationMinutes, HasViSub, HasEnSub, SummaryVi, KeyPhrasesJson, QuestionsJson, SortOrder, Source
          )
          VALUES (
            @Slug, @TitleEn, @TitleVi, @Topic, @Level, @Speaker, @ChannelName, @YoutubeId,
            @DurationMinutes, @HasViSub, @HasEnSub, @SummaryVi, @KeyPhrasesJson, @QuestionsJson, @SortOrder, @Source
          );
        `);
    } else {
      const existing = existsRes.recordset[0];
      const nextChannel = lesson.channelName || '';
      if (
        existing.Source === 'curated' &&
        (existing.YoutubeId !== lesson.youtubeId || (existing.ChannelName || '') !== nextChannel)
      ) {
        await pool
          .request()
          .input('Id', sql.Int, existing.Id)
          .input('YoutubeId', sql.NVarChar(32), lesson.youtubeId)
          .input('ChannelName', sql.NVarChar(120), nextChannel)
          .input('HasViSub', sql.Bit, lesson.hasViSub ? 1 : 0)
          .input('HasEnSub', sql.Bit, lesson.hasEnSub ? 1 : 0).query(`
            UPDATE dbo.ListeningLessons
            SET YoutubeId = @YoutubeId,
                ChannelName = @ChannelName,
                HasViSub = @HasViSub,
                HasEnSub = @HasEnSub
            WHERE Id = @Id;
          `);
      }
    }
  }

  await seedItEnglishData(pool);
  await seedTeacherSkills(pool);
}

async function seedItEnglishData(pool) {
  for (const doc of IT_DOCUMENTS_SEED) {
    const existsRes = await pool
      .request()
      .input('Slug', sql.NVarChar(140), doc.slug)
      .query('SELECT TOP 1 Id FROM dbo.ItDocuments WHERE Slug = @Slug;');

    if (existsRes.recordset.length === 0) {
      await pool
        .request()
        .input('Slug', sql.NVarChar(140), doc.slug)
        .input('TitleEn', sql.NVarChar(240), doc.titleEn)
        .input('TitleVi', sql.NVarChar(240), doc.titleVi)
        .input('Domain', sql.NVarChar(80), doc.domain)
        .input('DocType', sql.NVarChar(60), doc.docType || 'Tech Guide')
        .input('Level', sql.NVarChar(40), doc.level || 'B1')
        .input('EstimatedMinutes', sql.Int, doc.estimatedMinutes || 6)
        .input('SummaryVi', sql.NVarChar(600), doc.summaryVi)
        .input('ReadingStrategyVi', sql.NVarChar(600), doc.readingStrategyVi)
        .input('ParagraphsJson', sql.NVarChar(sql.MAX), JSON.stringify(doc.paragraphs || []))
        .input('TermsJson', sql.NVarChar(sql.MAX), JSON.stringify(doc.terms || []))
        .input('QuestionsJson', sql.NVarChar(sql.MAX), JSON.stringify(doc.questions || []))
        .input('SortOrder', sql.Int, doc.sortOrder || 0).query(`
          INSERT INTO dbo.ItDocuments (
            Slug, TitleEn, TitleVi, Domain, DocType, Level, EstimatedMinutes,
            SummaryVi, ReadingStrategyVi, ParagraphsJson, TermsJson, QuestionsJson, SortOrder
          )
          VALUES (
            @Slug, @TitleEn, @TitleVi, @Domain, @DocType, @Level, @EstimatedMinutes,
            @SummaryVi, @ReadingStrategyVi, @ParagraphsJson, @TermsJson, @QuestionsJson, @SortOrder
          );
        `);
    }
  }

  for (const lesson of IT_LISTENING_SEED) {
    const existsRes = await pool
      .request()
      .input('Slug', sql.NVarChar(140), lesson.slug)
      .query('SELECT TOP 1 Id FROM dbo.ItListeningLessons WHERE Slug = @Slug;');

    if (existsRes.recordset.length === 0) {
      await pool
        .request()
        .input('Slug', sql.NVarChar(140), lesson.slug)
        .input('TitleEn', sql.NVarChar(240), lesson.titleEn)
        .input('TitleVi', sql.NVarChar(240), lesson.titleVi)
        .input('Topic', sql.NVarChar(100), lesson.topic)
        .input('Level', sql.NVarChar(40), lesson.level || 'B1')
        .input('Speaker', sql.NVarChar(140), lesson.speaker || '')
        .input('ChannelName', sql.NVarChar(120), lesson.channelName || '')
        .input('YoutubeId', sql.NVarChar(32), lesson.youtubeId)
        .input('DurationMinutes', sql.Int, lesson.durationMinutes || 5)
        .input('HasViSub', sql.Bit, lesson.hasViSub ? 1 : 0)
        .input('HasEnSub', sql.Bit, lesson.hasEnSub ? 1 : 0)
        .input('SummaryVi', sql.NVarChar(600), lesson.summaryVi || '')
        .input('KeyPhrasesJson', sql.NVarChar(sql.MAX), JSON.stringify(lesson.keyPhrases || []))
        .input('QuestionsJson', sql.NVarChar(sql.MAX), JSON.stringify(lesson.questions || []))
        .input('DictationClipsJson', sql.NVarChar(sql.MAX), JSON.stringify(lesson.dictationClips || []))
        .input('SortOrder', sql.Int, lesson.sortOrder || 0).query(`
          INSERT INTO dbo.ItListeningLessons (
            Slug, TitleEn, TitleVi, Topic, Level, Speaker, ChannelName, YoutubeId,
            DurationMinutes, HasViSub, HasEnSub, SummaryVi, KeyPhrasesJson, QuestionsJson, DictationClipsJson, SortOrder
          )
          VALUES (
            @Slug, @TitleEn, @TitleVi, @Topic, @Level, @Speaker, @ChannelName, @YoutubeId,
            @DurationMinutes, @HasViSub, @HasEnSub, @SummaryVi, @KeyPhrasesJson, @QuestionsJson, @DictationClipsJson, @SortOrder
          );
        `);
    }
  }
}

async function seedTeacherSkills(pool) {
  const promptsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../prompts');
  const starterSkills = [
    {
      slug: 'daily-start-coach',
      name: 'Giảng viên Tổng hợp (/start 25p)',
      category: 'general',
      description: 'Soạn giáo án 4 bước chuẩn Đại học: Warmup SRS + Collocations đời sống/công việc + 8 Trụ cột Ngữ pháp + Output thực chiến.',
      file: 'start-session.skill.md',
      isDefault: true
    },
    {
      slug: 'it-english-coach',
      name: 'Giảng viên Tiếng Anh Chuyên ngành IT',
      category: 'it_english',
      description: 'Tập trung collocation kỹ thuật, False Friends IT, đọc hiểu API/RFC/Postmortem, Standup & PR Review.',
      file: 'it-english-session.skill.md',
      isDefault: false
    },
    {
      slug: 'speaking-fluency-coach',
      name: 'Giảng viên Luyện Nói & Trọng âm',
      category: 'speaking',
      description: 'Sửa âm cuối, trọng âm từ/câu, luyện đọc chậm-nhanh Shadowing và chuẩn bị hội thoại phản xạ.',
      file: 'speaking-fluency.skill.md',
      isDefault: false
    },
    {
      slug: 'curriculum-memory-guard',
      name: 'Sổ Trí Nhớ & Chống Trùng Lặp Lộ Trình',
      category: 'memory_guard',
      description: 'Luôn chạy kèm mọi buổi học: quét toàn bộ thẻ đã học & lịch sử buổi dạy trong SQL Server để khóa trùng từ vựng mới, xoay vòng chủ đề A1→C1 và luân chuyển 8 trụ cột ngữ pháp.',
      file: 'curriculum-memory-guard.skill.md',
      isDefault: false
    }
  ];

  for (const sk of starterSkills) {
    const promptPath = path.join(promptsDir, sk.file);
    let promptMarkdown = sk.description;
    if (fs.existsSync(promptPath)) {
      promptMarkdown = fs.readFileSync(promptPath, 'utf8');
    }

    const existsRes = await pool
      .request()
      .input('Slug', sql.NVarChar(100), sk.slug)
      .query('SELECT TOP 1 Id, UpdatedBy, Version FROM dbo.TeacherSkills WHERE Slug = @Slug;');
    if (existsRes.recordset.length > 0) {
      const row = existsRes.recordset[0];
      if (sk.slug === 'daily-start-coach' && row.UpdatedBy === 'system_seed' && Number(row.Version ?? 1) === 1) {
        await pool
          .request()
          .input('Id', sql.Int, row.Id)
          .input('PromptMarkdown', sql.NVarChar(sql.MAX), promptMarkdown).query(`
            UPDATE dbo.TeacherSkills
            SET PromptMarkdown = @PromptMarkdown,
                Version = 2,
                UpdatedAt = SYSUTCDATETIME()
            WHERE Id = @Id;
          `);
      }
      continue;
    }

    await pool
      .request()
      .input('Slug', sql.NVarChar(100), sk.slug)
      .input('Name', sql.NVarChar(160), sk.name)
      .input('Category', sql.NVarChar(60), sk.category)
      .input('Description', sql.NVarChar(400), sk.description)
      .input('PromptMarkdown', sql.NVarChar(sql.MAX), promptMarkdown)
      .input('IsDefault', sql.Bit, sk.isDefault ? 1 : 0)
      .input('IsActive', sql.Bit, 1)
      .input('UpdatedBy', sql.NVarChar(40), 'system_seed').query(`
        INSERT INTO dbo.TeacherSkills (
          Slug, Name, Category, Description, PromptMarkdown, IsDefault, IsActive, UpdatedBy
        )
        VALUES (
          @Slug, @Name, @Category, @Description, @PromptMarkdown, @IsDefault, @IsActive, @UpdatedBy
        );
      `);
  }
}

export async function initDb() {
  if (!initPromise) {
    initPromise = runInitDb().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

const isCliExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliExecution) {
  initDb()
    .then(async () => {
      console.error(`Initialized SQL Server database [${config.db.database}] successfully.`);
      await closeAllPools();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Failed to initialize SQL Server database:', err);
      await closeAllPools();
      process.exit(1);
    });
}
