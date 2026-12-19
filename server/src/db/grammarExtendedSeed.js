export const GRAMMAR_CATEGORIES = [
  {
    id: 'foundations',
    shortLabel: 'Cấu trúc & Loại từ',
    label: 'Cấu trúc câu & Loại từ',
    desc: 'Trật tự câu S-V-O, mạo từ a/an/the, danh từ đếm được & không đếm được'
  },
  {
    id: 'tenses',
    shortLabel: '12 Thì động từ',
    label: '12 Thì động từ',
    desc: 'Xương sống thời gian — ưu tiên 5 thì cốt lõi (~80% hội thoại)'
  },
  {
    id: 'modals',
    shortLabel: 'Khuyết thiếu (Modals)',
    label: 'Động từ khuyết thiếu (Modals)',
    desc: 'Nói lịch sự, khuyên nhủ, nghĩa vụ & dự đoán tự nhiên'
  },
  {
    id: 'prepositions',
    shortLabel: 'Giới từ & Mẫu V',
    label: 'Giới từ & Mẫu động từ',
    desc: 'in/on/at, for/since/during và phân biệt V-ing vs to-V'
  },
  {
    id: 'connectors',
    shortLabel: 'So sánh & Nối câu',
    label: 'So sánh & Liên từ nối câu',
    desc: 'Nói câu dài mượt mà với although, despite, because, so sánh hơn/nhất'
  },
  {
    id: 'conditionals',
    shortLabel: 'Điều kiện & Giả định',
    label: 'Câu điều kiện & Điều ước',
    desc: 'Điều kiện 0-1-2-3 và wish / if only trong đàm phán & giải pháp'
  },
  {
    id: 'voice',
    shortLabel: 'Bị động & Tường thuật',
    label: 'Câu bị động & Tường thuật',
    desc: 'Diễn đạt khách quan trong báo cáo, email và thuật lại cuộc họp'
  },
  {
    id: 'clauses',
    shortLabel: 'Mệnh đề & Sắc thái C1',
    label: 'Mệnh đề quan hệ & Sắc thái C1',
    desc: 'who/which/whose/where, rút gọn mệnh đề & cấu trúc nâng cao'
  }
];

export const GRAMMAR_EXTENDED_SEED = [
  // ==================== PILLAR 1: FOUNDATIONS ====================
  {
    slug: 'articles-a-an-the',
    category: 'foundations',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A1-A2',
    sortOrder: 21,
    timelineVisual: 'pattern',
    titleEn: 'Articles: a / an / the / Ø',
    titleVi: 'Mạo từ (a / an / the / không dùng mạo từ)',
    summary:
      'Phân biệt khi nào nói chung chung (a/an), khi nào cả 2 người đều biết rõ đối tượng (the), và khi nào bỏ trống (Ø).',
    formulaPositive: 'a/an + N đếm được số ít (lần đầu)  |  the + N đã xác định',
    formulaNegative: 'Ø (không mạo từ) + N số nhiều / không đếm được khi nói chung chung',
    formulaQuestion: 'Have you seen the + N (xác định)?  |  Do you have a/an + N?',
    signalWords: 'a/an (bất kỳ 1 cái), the (duy nhất / nhắc lần 2), Ø (in general, go to bed/work)',
    usageMarkdown: `- **\`a / an\` (Chưa xác định):** Dùng cho danh từ đếm được số ít khi mới nhắc lần đầu hoặc chưa rõ cái nào (*I need **a** quiet café*). Dùng \`an\` trước **âm** nguyên âm (*an hour, an honest answer, a university*).
- **\`the\` (Đã xác định):** Cả người nói và người nghe đều biết đang nói cái nào (*Close **the** door*), vật duy nhất (*the sun, the internet*), hoặc nhắc lại lần 2 (*I bought a book. **The** book is great*).
- **\`Ø\` (Không mạo từ):** Khi nói thói quen chung chung (*I love **Ø** coffee*), danh từ số nhiều nói chung (*Dogs are friendly*), bữa ăn (*have lunch*), và một số cụm cố định (*go to work / go home / at night*).`,
    commonMistakesMarkdown: `- **Quên mạo từ trước danh từ số ít:** Người Việt hay nói *"I am engineer"* → Đúng: *"I am **an** engineer"*.
- **Dùng \`the\` khi nói sở thích chung:** Sai: *"I like **the** music / **the** cats"* → Đúng: *"I like **music / cats**"*.
- **Nhầm chữ cái và âm thanh với \`a/an\`:** Sai: *an university* → Đúng: ***a** university* (âm /juː/). Ngược lại: ***an** hour* (chữ h câm).`,
    reviewMethodTip:
      'Mỗi lần nhìn 1 đồ vật trên bàn làm việc, tự đặt 2 câu nối nhau: "There is A cup on my desk. THE cup is blue."',
    examples: [
      {
        en: 'I grabbed a sandwich at the café across the street.',
        vi: 'Tôi mua vội một cái bánh mì ở quán cà phê phía bên kia đường.',
        context: 'Lần đầu nhắc (a) vs quán quen cả 2 biết (the)'
      },
      {
        en: 'Wait an hour before you send the final report.',
        vi: 'Hãy đợi một tiếng trước khi gửi bản báo cáo cuối cùng nhé.',
        context: 'An + âm h câm'
      },
      {
        en: 'I usually listen to music when I work from home.',
        vi: 'Tôi thường nghe nhạc khi làm việc ở nhà.',
        context: 'Không mạo từ (music nói chung, work from home)'
      }
    ],
    exercises: [
      {
        prompt: 'My sister works as ______ UX designer for an international company.',
        contextVi: 'Giới thiệu nghề nghiệp với danh từ đếm được số ít.',
        questionType: 'choice',
        options: ['a', 'an', 'the', 'Ø (không cần mạo từ)'],
        correctAnswer: 'a',
        explanationVi: 'UX đọc bắt đầu bằng âm phụ âm /juː/ (/juː-eks/), nên dùng "a" chứ không dùng "an".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "I usually drink the black coffee every morning before work."',
        contextVi: 'Nói về sở thích/thói quen chung với danh từ không đếm được.',
        questionType: 'error_fix',
        options: [
          'I usually drink black coffee every morning before work.',
          'I usually drink a black coffee every mornings before work.',
          'I am usually drinking the black coffee every morning.',
          'I usually drink an black coffee every morning before work.'
        ],
        correctAnswer: 'I usually drink black coffee every morning before work.',
        explanationVi: 'Nói chung về cà phê đen mỗi sáng thì không dùng "the"; bỏ "the" trước "black coffee".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu hoàn chỉnh (chú ý quy tắc lần 1 dùng a, lần 2 dùng the):',
        contextVi: 'Kể về chiếc laptop mới mua hôm qua.',
        questionType: 'word_order',
        options: ['I bought', 'a laptop', 'yesterday,', 'and the laptop', 'is super fast.'],
        correctAnswer: 'I bought a laptop yesterday, and the laptop is super fast.',
        explanationVi: 'Nhắc lần đầu dùng "a laptop", nhắc lại lần hai cả hai đã biết nên dùng "the laptop".',
        difficulty: 'core'
      },
      {
        prompt: 'Could you please pass me ______ salt on the table? Thanks!',
        contextVi: 'Điền đúng mạo từ (a / an / the) vào chỗ trống:',
        questionType: 'fill_blank',
        options: ['the'],
        correctAnswer: 'the',
        explanationVi: 'Lọ muối đang ở ngay trên bàn trước mặt cả hai người (xác định rõ) → dùng "the".',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'countable-uncountable-nouns',
    category: 'foundations',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A1-A2',
    sortOrder: 22,
    timelineVisual: 'pattern',
    titleEn: 'Countable, Uncountable & Quantifiers',
    titleVi: 'Danh từ đếm được & Từ chỉ lượng (many/much/some/any)',
    summary:
      'Biết nhóm từ nào không bao giờ thêm -s (advice, information, traffic, luggage) và chọn đúng many/much, a few/a little.',
    formulaPositive: 'a few / many + N đếm được số nhiều  |  a little / much + N không đếm được',
    formulaNegative: 'not many / not any + N đếm được  |  not much / not any + N không đếm được',
    formulaQuestion: 'How many + N đếm được?  |  How much + N không đếm được?  |  Would you like some...?',
    signalWords: 'information, advice, news, traffic, equipment, feedback, a lot of, some, any',
    usageMarkdown: `- **Danh từ không đếm được "bẫy" hay gặp nhất:** \`advice\` (lời khuyên), \`information\` (thông tin), \`news\` (tin tức), \`traffic\` (giao thông), \`luggage/baggage\` (hành lý), \`feedback\` (góp ý), \`work/homework\`. Các từ này **không có số nhiều** và **đi với động từ số ít (*is*)**.
- **Đếm được số nhiều:** \`many\`, \`a few\` (một vài, đủ dùng), \`few\` (rất ít, gần như không).
- **Không đếm được:** \`much\`, \`a little\` (một chút, đủ dùng), \`little\` (rất ít). Dùng \`a lot of / lots of\` cho cả 2 loại trong câu khẳng định!
- **\`some\` vs \`any\`:** Câu khẳng định hoặc mời lịch sự dùng \`some\` (*Would you like some water?*); câu phủ định và câu hỏi thông thường dùng \`any\`.`,
    commonMistakesMarkdown: `- **Thêm \`-s\` vào danh từ không đếm được:** Sai: *informations, advices, homeworks, feedbacks* → Đúng: *some information, a piece of advice, a lot of feedback*.
- **Dùng \`How many\` với tiền/thời gian/nước:** Sai: *How many money?* → Đúng: *How **much** money / time?*`,
    reviewMethodTip:
      'Gom 5 từ "không bao giờ có chữ s" hay gặp trong công việc: advice, information, feedback, traffic, luggage — đọc nhẩm theo nhịp "is, much, a little".',
    examples: [
      {
        en: 'Could you give me some feedback on my presentation slides?',
        vi: 'Bạn có thể góp ý cho mình một chút về slide thuyết trình không?',
        context: 'Công việc (feedback không đếm được)'
      },
      {
        en: 'There wasn’t much traffic this morning, so I arrived early.',
        vi: 'Sáng nay đường không đông xe lắm nên tôi tới sớm.',
        context: 'Giao thông (much + traffic)'
      },
      {
        en: 'I only have a few minutes before my next call.',
        vi: 'Tôi chỉ còn vài phút trước cuộc gọi tiếp theo thôi.',
        context: 'Minutes đếm được -> a few'
      }
    ],
    exercises: [
      {
        prompt: 'We don’t have ______ time left before the meeting starts, so let’s summarize.',
        contextVi: 'Họp gấp còn ít thời gian (time không đếm được).',
        questionType: 'choice',
        options: ['much', 'many', 'a few', 'several'],
        correctAnswer: 'much',
        explanationVi: '"Time" (thời gian nói chung) là danh từ không đếm được, trong câu phủ định dùng "much".',
        difficulty: 'core'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "My mentor gave me many useful advices before my job interview."',
        contextVi: 'Danh từ không đếm được "advice" và từ chỉ lượng đi kèm.',
        questionType: 'error_fix',
        options: [
          'My mentor gave me some useful advice before my job interview.',
          'My mentor gave me a useful advices before my job interview.',
          'My mentor gave me many useful advice before my job interview.',
          'My mentor gave me a few useful advices before my job interview.'
        ],
        correctAnswer: 'My mentor gave me some useful advice before my job interview.',
        explanationVi: '"Advice" là danh từ không đếm được: không dùng "many" và không thêm "-s". Dùng "some useful advice" hoặc "a lot of useful advice".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu hỏi mời lịch sự ở nhà:',
        contextVi: 'Mời bạn uống thêm trà hoặc nước.',
        questionType: 'word_order',
        options: ['Would', 'you like', 'some more', 'hot tea?'],
        correctAnswer: 'Would you like some more hot tea?',
        explanationVi: 'Trong câu mời lịch sự bắt đầu bằng "Would you like...?", ta dùng "some" thay vì "any".',
        difficulty: 'core'
      },
      {
        prompt: 'How ______ cups of coffee do you usually drink in a day?',
        contextVi: 'Điền từ chỉ lượng đúng (many hoặc much):',
        questionType: 'fill_blank',
        options: ['many'],
        correctAnswer: 'many',
        explanationVi: 'Danh từ được hỏi là "cups" (cốc - đếm được số nhiều), không phải "coffee", nên dùng "How many".',
        difficulty: 'contrast'
      }
    ]
  },

  {
    slug: 'sentence-word-order',
    category: 'foundations',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A1-A2',
    sortOrder: 23,
    timelineVisual: 'pattern',
    titleEn: 'Sentence Word Order & Adverbs',
    titleVi: 'Trật tự câu chuẩn (S-V-O-Place-Time) & Vị trí Trạng từ',
    summary:
      'Sắp xếp đúng thành phần câu tiếng Anh (Ai làm gì - Ở đâu - Khi nào) và đặt đúng chỗ always/usually/very much.',
    formulaPositive: 'Subject + Verb + Object + Place + Time',
    formulaNegative: 'Subject + Aux + Adverbs (always/never) + Main Verb + Object',
    formulaQuestion: 'Wh-word + Aux (do/did/is/can) + Subject + Verb + Place + Time?',
    signalWords: 'S-V-O-Place-Time, always/often/never (trước V thường, sau be), enough (adj + enough)',
    usageMarkdown: `- **Công thức vàng \`Place trước, Time sau\`:** Tiếng Việt hay nói *"Tôi đi cà phê tối nay ở Q1"*, nhưng tiếng Anh phải đặt **nơi chốn trước thời gian**: *I'm going to a café in District 1 **tonight**.*
- **Không tách Động từ và Tân ngữ:** Sai: *I like very much coffee* → Đúng: *I like coffee **very much**.*
- **Vị trí trạng từ tần suất (*always, usually, often, sometimes, never*):** Đứng **sau \`to be\` / trợ động từ** (*I am always on time*) và **trước động từ thường** (*I usually wake up at 6*).
- **\`There is / There are\` vs \`Have\`:** Không dùng *"Have many people here"* mà phải nói ***"There are** many people here"*.`,
    commonMistakesMarkdown: `- **Dùng "Have" thay cho "There is/are":** Sai: *Near my house have a park.* → Đúng: ***There is** a park near my house.*
- **Đặt thời gian chen giữa động từ và nơi chốn:** Sai: *I go every day to the gym.* → Đúng: *I go to the gym **every day**.*`,
    reviewMethodTip:
      'Nhớ thần chú 5 chữ cái: **S - V - O - P - T** (Ai - Làm gì - Cái gì - Ở đâu - Khi nào). Nếu câu có "rất nhiều" (*very much / a lot*), luôn đẩy xuống sau Tân ngữ.',
    examples: [
      {
        en: 'We usually meet at that coffee shop after work.',
        vi: 'Chúng tôi thường gặp nhau ở quán cà phê đó sau giờ làm.',
        context: 'Usually trước V thường + Place trước Time'
      },
      {
        en: 'There is a pharmacy right around the corner.',
        vi: 'Có một hiệu thuốc ngay ở góc đường.',
        context: 'Dùng There is thay cho Have'
      },
      {
        en: 'She speaks English very clearly.',
        vi: 'Cô ấy nói tiếng Anh rất rõ ràng.',
        context: 'Không chèn trạng từ vào giữa speak và English'
      }
    ],
    exercises: [
      {
        prompt: 'Choose the most natural sentence:',
        contextVi: 'Sắp xếp thứ tự đúng của Place (nơi chốn) và Time (thời gian).',
        questionType: 'choice',
        options: [
          'I went to the supermarket yesterday evening.',
          'I went yesterday evening to the supermarket.',
          'Yesterday I went to yesterday the supermarket.',
          'I to the supermarket went yesterday evening.'
        ],
        correctAnswer: 'I went to the supermarket yesterday evening.',
        explanationVi: 'Tiếng Anh đặt Địa điểm (to the supermarket) trước Thời gian (yesterday evening).',
        difficulty: 'core'
      },
      {
        prompt: 'Tìm & sửa lỗi sai kiểu Việt hóa: "In my neighborhood have three convenience stores."',
        contextVi: 'Nói về sự tồn tại ở một địa điểm (There is/are vs Have).',
        questionType: 'error_fix',
        options: [
          'There are three convenience stores in my neighborhood.',
          'Have three convenience stores in my neighborhood.',
          'In my neighborhood there is three convenience stores.',
          'My neighborhood there have three convenience stores.'
        ],
        correctAnswer: 'There are three convenience stores in my neighborhood.',
        explanationVi: 'Khi nói "Ở đâu đó có cái gì" (không có chủ ngữ sở hữu), bắt buộc dùng "There is / There are", số nhiều dùng "There are".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu đúng vị trí trạng từ tần suất & tân ngữ:',
        contextVi: 'Nói về thói quen uống trà chiều ở văn phòng.',
        questionType: 'word_order',
        options: ['My team', 'often', 'drinks green tea', 'at the office', 'in the afternoon.'],
        correctAnswer: 'My team often drinks green tea at the office in the afternoon.',
        explanationVi: 'S (My team) + often + V (drinks) + O (green tea) + Place (at the office) + Time (in the afternoon).',
        difficulty: 'core'
      },
      {
        prompt: 'I like listening to English podcasts ______ much when I commute. (Điền 1 từ)',
        contextVi: 'Cụm "rất nhiều" đứng cuối mệnh đề.',
        questionType: 'fill_blank',
        options: ['very'],
        correctAnswer: 'very',
        explanationVi: 'Cụm "very much" đặt sau tân ngữ/động từ, không chen vào giữa "like" và "listening".',
        difficulty: 'core'
      }
    ]
  },

  // ==================== PILLAR 3: MODALS ====================
  {
    slug: 'modals-ability-polite-requests',
    category: 'modals',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A1-B1',
    sortOrder: 24,
    timelineVisual: 'pattern',
    titleEn: 'Modals: Requests, Permission & Ability',
    titleVi: 'Khuyết thiếu giao tiếp (Can / Could / May / Would you mind)',
    summary:
      'Nói lời nhờ vả, gọi món, xin phép lịch sự và diễn tả khả năng mà không nghe bị cộc lốc.',
    formulaPositive: 'S + can / could / may + V(nguyên thể)',
    formulaNegative: 'S + cannot (can’t) / couldn’t + V(nguyên thể)',
    formulaQuestion: 'Could you / Would you mind + V-ing?  |  Could I / May I + V...?',
    signalWords: 'Can you..., Could you possibly..., Would you mind + V-ing, I’d like..., be able to',
    usageMarkdown: `- **Nhờ vả & gọi món lịch sự:** \`Can I/you...?\` (thân mật với bạn bè) → \`Could I/you...?\` (lịch sự hơn hẳn với đồng nghiệp, nhân viên quán) → \`Would you mind + V-ing?\` (rất lịch sự).
- **Khả năng (\`can\` / \`could\` / \`be able to\`):** Hiện tại dùng \`can\`; quá khứ chung dùng \`could\`; nói khả năng vượt qua 1 tình huống cụ thể trong quá khứ hoặc tương lai dùng \`was/were able to\` hoặc \`will be able to\` (không dùng *will can*).
- **Quy tắc bất biến của Modal:** Sau \`can/could/may/might/should/must\` luôn là **V nguyên thể không \`to\`**, không thêm \`-s/-ed\`.`,
    commonMistakesMarkdown: `- **Dùng "will can":** Sai: *Next year I **will can** speak fluently.* → Đúng: *Next year I **will be able to** speak fluently.*
- **Dùng "Would you mind + to V":** Sai: *Would you mind to open the window?* → Đúng: *Would you mind **opening** the window?*
- **Gọi món dùng "I want":** Nghe khá cộc lốc; hãy thay bằng ***"Could I have..."*** hoặc ***"I'd like..."***.`,
    reviewMethodTip:
      'Mỗi khi đi ăn hoặc nhờ đồng nghiệp gửi file, tập bỏ hẳn "Give me / Send me", tự động bật câu mở đầu bằng "Could I have..." hoặc "Could you possibly...".',
    examples: [
      {
        en: 'Could I have an iced latte with less sugar, please?',
        vi: 'Cho mình gọi một ly latte đá ít đường nhé?',
        context: 'Gọi món lịch sự'
      },
      {
        en: 'Would you mind sending me the updated schedule before 4 p.m.?',
        vi: 'Bạn có phiền gửi giúp mình lịch cập nhật trước 4 giờ chiều không?',
        context: 'Nhờ đồng nghiệp lịch sự'
      },
      {
        en: 'After practicing for three months, I will be able to hold basic conversations.',
        vi: 'Sau 3 tháng luyện tập, tôi sẽ có thể giao tiếp các hội thoại cơ bản.',
        context: 'Khả năng trong tương lai'
      }
    ],
    exercises: [
      {
        prompt: 'You want to ask your colleague politely to double-check a report. What is the best question?',
        contextVi: 'Hỏi nhờ đồng nghiệp kiểm tra giúp báo cáo một cách lịch sự.',
        questionType: 'choice',
        options: [
          'Would you mind checking this report for me?',
          'Would you mind to check this report for me?',
          'Do you mind checked this report for me?',
          'You must checking this report for me.'
        ],
        correctAnswer: 'Would you mind checking this report for me?',
        explanationVi: 'Cấu trúc lịch sự chuẩn là "Would you mind + V-ing?" → checking.',
        difficulty: 'core'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "If I study 25 minutes daily, I will can speak English better."',
        contextVi: 'Diễn tả khả năng ở thì tương lai.',
        questionType: 'error_fix',
        options: [
          'If I study 25 minutes daily, I will be able to speak English better.',
          'If I study 25 minutes daily, I will can speaking English better.',
          'If I study 25 minutes daily, I can will speak English better.',
          'If I study 25 minutes daily, I am can speak English better.'
        ],
        correctAnswer: 'If I study 25 minutes daily, I will be able to speak English better.',
        explanationVi: 'Không bao giờ ghép "will + can". Ở tương lai phải dùng "will be able to + V".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu gọi đồ ăn lịch sự:',
        contextVi: 'Gọi suất cơm gà không quá cay tại quán.',
        questionType: 'word_order',
        options: ['Could', 'I have', 'the chicken rice', 'with less chili,', 'please?'],
        correctAnswer: 'Could I have the chicken rice with less chili, please?',
        explanationVi: '"Could I have + món ăn + please?" là mẫu câu lịch sự chuẩn bản xứ nhất khi gọi món.',
        difficulty: 'core'
      },
      {
        prompt: 'Sorry, I couldn’t ______ your call earlier because I was in a meeting. (Điền động từ "answer" đúng dạng)',
        contextVi: 'Động từ sau Modal "couldn\'t".',
        questionType: 'fill_blank',
        options: ['answer'],
        correctAnswer: 'answer',
        explanationVi: 'Sau động từ khuyết thiếu "couldn\'t", động từ chính luôn ở dạng nguyên thể không to: answer.',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'modals-obligation-advice',
    category: 'modals',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A2-B1',
    sortOrder: 25,
    timelineVisual: 'pattern',
    titleEn: 'Obligation & Advice (Must / Have to / Should)',
    titleVi: 'Khuyên nhủ & Bắt buộc (Should / Must / Have to / Don’t have to)',
    summary:
      'Phân biệt cực chuẩn giữa "cấm làm" (mustn’t) và "không cần phải làm" (don’t have to) — bẫy kinh điển ở B1.',
    formulaPositive: 'S + should / must / have to + V',
    formulaNegative: 'S + shouldn’t + V  |  mustn’t (CẤM) vs don’t have to (KHÔNG CẦN)',
    formulaQuestion: 'Should + S + V?  |  Do/Does + S + have to + V?',
    signalWords: 'should / ought to / had better (lời khuyên), must (nội tâm), have to (quy định), mustn’t vs don’t have to',
    usageMarkdown: `- **Lời khuyên:** \`should\` (khuyên nhẹ nhàng) và \`had better\` (khuyên mạnh hơn, nếu không làm sẽ có rắc rối: *You'd better take an umbrella*).
- **\`must\` vs \`have to\`:** \`must\` thường là tự bản thân thấy cần (*I must call my mom today*); \`have to\` là quy định/hoàn cảnh bên ngoài bắt buộc (*We have to wear a helmet*). Quá khứ dùng \`had to\` (không dùng *musted*).
- **Cặp đối chiếu SỐNG CÒN ở dạng phủ định:**
  - **\`mustn't\`** = **CẤM, tuyệt đối không được làm** (*You mustn't park here*).
  - **\`don't have to\`** = **KHÔNG CẦN PHẢI làm** (tùy ý bạn) (*You don't have to wear a suit on Friday*).`,
    commonMistakesMarkdown: `- **Nhầm \`mustn't\` và \`don't have to\`:** Nói với bạn *"You mustn't bring food"* là CẤM mang; nếu ý bạn là "bạn không cần mang đâu, tôi lo rồi" phải nói ***"You don't have to** bring anything"*.
- **Thêm \`to\` sau \`should / must\`:** Sai: *You should to rest.* → Đúng: *You **should rest**.*`,
    reviewMethodTip:
      'Nhớ cặp đối lập: mustn\'t = Biển CẤM ĐỎ ⛔ | don\'t have to = Thoải mái, KHÔNG CẦN đâu 👌.',
    examples: [
      {
        en: 'You don’t have to wake up early tomorrow—it’s Sunday!',
        vi: 'Mai bạn không cần dậy sớm đâu — Chủ nhật mà!',
        context: 'Không cần thiết (don’t have to)'
      },
      {
        en: 'We mustn’t share customer passwords in public chat channels.',
        vi: 'Chúng ta tuyệt đối không được chia sẻ mật khẩu khách hàng trong kênh chat công khai.',
        context: 'Cấm đoán (mustn’t)'
      },
      {
        en: 'You look tired. You should take a 10-minute break.',
        vi: 'Trông bạn mệt rồi đó. Bạn nên nghỉ 10 phút đi.',
        context: 'Lời khuyên nhẹ (should)'
      }
    ],
    exercises: [
      {
        prompt: 'The entrance is completely free today! You ______ pay anything to get in.',
        contextVi: 'Hôm nay vé vào cửa miễn phí → không cần trả tiền.',
        questionType: 'choice',
        options: ["don't have to", "mustn't", "shouldn't", "couldn't"],
        correctAnswer: "don't have to",
        explanationVi: '"Không cần phải làm gì" (vì được miễn phí) dùng "don\'t have to". Nếu dùng "mustn\'t" nghĩa là bị cấm trả tiền!',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "In my opinion, you should to focus on 5 core tenses first."',
        contextVi: 'Động từ đi sau "should".',
        questionType: 'error_fix',
        options: [
          'In my opinion, you should focus on 5 core tenses first.',
          'In my opinion, you should focusing on 5 core tenses first.',
          'In my opinion, you must to focus on 5 core tenses first.',
          'In my opinion, you should focused on 5 core tenses first.'
        ],
        correctAnswer: 'In my opinion, you should focus on 5 core tenses first.',
        explanationVi: 'Sau modal verb "should" là động từ nguyên thể KHÔNG có "to": should focus.',
        difficulty: 'core'
      },
      {
        prompt: 'Sắp xếp thành câu nhắc đồng nghiệp không cần mang laptop:',
        contextVi: 'Phòng họp đã có sẵn máy chiếu và máy tính.',
        questionType: 'word_order',
        options: ['You', "don't have to", 'bring your laptop', 'to the meeting.'],
        correctAnswer: "You don't have to bring your laptop to the meeting.",
        explanationVi: 'Cấu trúc "don\'t have to + V nguyên thể" để bảo ai đó không cần phải làm gì.',
        difficulty: 'core'
      },
      {
        prompt: 'Yesterday I ______ to stay late at work to finish an urgent task. (Quá khứ của "have to")',
        contextVi: 'Điền đúng dạng quá khứ của "have to":',
        questionType: 'fill_blank',
        options: ['had'],
        correctAnswer: 'had',
        explanationVi: 'Quá khứ bắt buộc phải làm gì ta dùng "had to + V" (không dùng quá khứ của must).',
        difficulty: 'contrast'
      }
    ]
  },

  {
    slug: 'modals-deduction-probability',
    category: 'modals',
    tenseGroup: 'structure',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 26,
    timelineVisual: 'pattern',
    titleEn: 'Modals of Deduction & Past Advice',
    titleVi: 'Suy đoán (Must / Might / Can’t) & Nuối tiếc (Should have V3)',
    summary:
      'Đưa ra phỏng đoán thông minh về hiện tại và quá khứ, đồng thời biết cách nói "Lẽ ra nên..." cực tự nhiên.',
    formulaPositive: 'S + must / might / could + V (hoặc have + V3 cho quá khứ)',
    formulaNegative: 'S + can’t + V (chắc chắn KHÔNG phải)  |  shouldn’t have + V3',
    formulaQuestion: 'Could that be...?  |  Where might he have gone?',
    signalWords: 'must be (chắc chắn 95%), might/could be (có lẽ 40%), can’t be (không thể nào), should have V3',
    usageMarkdown: `- **Suy đoán hiện tại:**
  - **\`must be\`**: Chắc chắn đến 95% dựa trên dấu hiệu (*His car is outside, so he **must be** home*).
  - **\`might / may / could\`**: Có khả năng (~40–50%) (*She's not answering; she **might be** in a meeting*).
  - **\`can't be\`**: Chắc chắn KHÔNG thể là (trái nghĩa với *must be*, **không** dùng *mustn't be* để suy đoán!).
- **Suy đoán & Lẽ ra ở quá khứ:**
  - \`must have V3\` (chắc hẳn đã), \`might have V3\` (có thể đã), \`should have V3\` (lẽ ra nên làm mà đã không làm).`,
    commonMistakesMarkdown: `- **Dùng \`mustn't be\` để đoán phủ định:** Sai: *"He's in Japan, so he **mustn't be** in Hanoi right now."* → Đúng: *"...so he **can't be** in Hanoi right now."*
- **Dùng \`should V\` cho việc đã lỡ trong quá khứ:** Sai: *"Yesterday I forgot my umbrella, I should bring it."* → Đúng: *"I **should have brought** it."*`,
    reviewMethodTip:
      'Gặp bạn mệt bơ phờ -> nghĩ ngay "You must be exhausted!". Thấy tin nhắn chưa rep -> "He might be driving!". Tiếc vì quên -> "I should have checked!".',
    examples: [
      {
        en: 'You’ve been driving for six hours—you must be exhausted!',
        vi: 'Bạn lái xe suốt 6 tiếng rồi — chắc hẳn bạn kiệt sức rồi!',
        context: 'Suy đoán chắc chắn (must be)'
      },
      {
        en: 'That price can’t be right; there must be a typo on the menu.',
        vi: 'Giá đó không thể đúng được; chắc chắn thực đơn bị in nhầm rồi.',
        context: 'Suy đoán không thể (can’t be)'
      },
      {
        en: 'Oops, I missed the train! I should have left home ten minutes earlier.',
        vi: 'Ôi lỡ tàu rồi! Lẽ ra mình nên ra khỏi nhà sớm hơn 10 phút.',
        context: 'Nuối tiếc quá khứ (should have V3)'
      }
    ],
    exercises: [
      {
        prompt: 'Look at the dark clouds, and he’s only wearing a T-shirt. Wait—is that Nam? No, he flew to Tokyo last night, so it ______ be him!',
        contextVi: 'Suy đoán "chắc chắn không thể nào là anh ấy".',
        questionType: 'choice',
        options: ["can't", "mustn't", "shouldn't", "needn't"],
        correctAnswer: "can't",
        explanationVi: 'Trái nghĩa suy đoán của "must be" là "can\'t be" (không thể nào), tuyệt đối không dùng "mustn\'t be".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "The street is all wet this morning. It must rain heavily last night."',
        contextVi: 'Suy đoán việc chắc hẳn ĐÃ xảy ra tối qua.',
        questionType: 'error_fix',
        options: [
          'The street is all wet this morning. It must have rained heavily last night.',
          'The street is all wet this morning. It must rained heavily last night.',
          'The street is all wet this morning. It can have rain heavily last night.',
          'The street is all wet this morning. It must be raining last night.'
        ],
        correctAnswer: 'The street is all wet this morning. It must have rained heavily last night.',
        explanationVi: 'Suy đoán sự việc đã xảy ra trong quá khứ dùng "must have + V3/ed": must have rained.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu tự trách nhẹ nhàng về quá khứ:',
        contextVi: 'Quên lưu file trước khi tắt máy.',
        questionType: 'word_order',
        options: ['I', 'should have', 'saved my work', 'before restarting', 'the computer.'],
        correctAnswer: 'I should have saved my work before restarting the computer.',
        explanationVi: '"should have + V3/ed" diễn tả điều lẽ ra nên làm trong quá khứ nhưng đã không làm.',
        difficulty: 'core'
      },
      {
        prompt: 'She isn’t picking up the phone. She ______ be taking a nap right now. (Điền "might" hoặc "may")',
        contextVi: 'Suy đoán khả năng ~50%:',
        questionType: 'fill_blank',
        options: ['might', 'may', 'could'],
        correctAnswer: 'might',
        explanationVi: 'Dùng might / may / could + V để nói về một khả năng có thể đang xảy ra.',
        difficulty: 'core'
      }
    ]
  },

  // ==================== PILLAR 4: PREPOSITIONS & VERB PATTERNS ====================
  {
    slug: 'prepositions-in-on-at',
    category: 'prepositions',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A1-A2',
    sortOrder: 27,
    timelineVisual: 'pattern',
    titleEn: 'Prepositions: in / on / at',
    titleVi: 'Bộ ba Giới từ in / on / at (Thời gian & Nơi chốn)',
    summary:
      'Quy tắc Kim tự tháp ngược từ rộng đến hẹp giúp chọn đúng in/on/at trong 2 giây mà không cần đoán mò.',
    formulaPositive: 'IN (rộng: tháng/năm/thành phố)  >  ON (ngày/bề mặt/đường)  >  AT (điểm giờ/địa chỉ cụ thể)',
    formulaNegative: 'Không dùng in/on/at trước: today, tomorrow, yesterday, next/last/this/every',
    formulaQuestion: 'What time do we meet? At 7:30  |  On Monday  |  In May',
    signalWords: 'at 8 a.m. / at night / at the office | on Monday / on May 5th / on Nguyen Hue St | in 2026 / in the morning',
    usageMarkdown: `- **Nguyên tắc Kim tự tháp ngược (Lớn → Vừa → Điểm):**
  - **\`IN\` (Lớn / Bên trong không gian kín):** Tháng (*in December*), năm (*in 2026*), mùa (*in summer*), buổi (*in the morning/afternoon/evening*), quốc gia/thành phố/quận (*in Vietnam, in Hanoi*), bên trong phòng/xe hơi (*in a taxi*).
  - **\`ON\` (Vừa / Bề mặt / Phương tiện công cộng):** Thứ trong tuần (*on Monday*), ngày cụ thể (*on May 12th, on my birthday*), tên đường (*on Le Loi Street*), trên bề mặt (*on the desk*), phương tiện đi lại đứng được (*on the bus / train / plane*).
  - **\`AT\` (Điểm nhỏ chính xác):** Giờ (*at 7:30 p.m.*), dịp ngắn (*at night, at noon, at the weekend*), địa chỉ có số nhà hoặc điểm mốc (*at 120 Le Loi St, at the airport, at work, at home*).
- **Ngoại lệ hay quên:** \`next week\`, \`this morning\`, \`every Sunday\` → **KHÔNG dùng giới từ** (*See you **on** Monday* ≠ *See you **Ø** next Monday*).`,
    commonMistakesMarkdown: `- **Nhầm ngày có thứ + buổi:** *Monday morning* có chữ "Monday" nên vẫn dùng **\`on\`** (*on Monday morning*, KHÔNG dùng *in*).
- **Chèn \`on/in\` trước \`this/next/last/every\`:** Sai: *See you on next Friday.* → Đúng: *See you **next Friday**.*
- **Dùng \`in night\`:** Sai: *I study in night.* → Đúng: *I study **at** night.* (nhưng vẫn nói *in the morning/evening*).`,
    reviewMethodTip:
      'Vẽ hình tam giác ngược trong đầu: Đáy rộng ở trên là IN (tháng/năm/TP) → Giữa là ON (ngày/đường/bề mặt) → Đỉnh nhọn ở dưới là AT (giờ chính xác/số nhà).',
    examples: [
      {
        en: 'The workshop starts at 9:00 a.m. on Friday in Room 302.',
        vi: 'Buổi workshop bắt đầu lúc 9 giờ sáng thứ Sáu tại phòng 302.',
        context: 'Kết hợp cả at + on + in trong 1 câu'
      },
      {
        en: 'I’ll text you when I get on the bus.',
        vi: 'Mình sẽ nhắn tin cho bạn khi lên xe buýt nhé.',
        context: 'Phương tiện công cộng (on the bus)'
      },
      {
        en: 'Are you free this Saturday afternoon?',
        vi: 'Chiều thứ Bảy này bạn có rảnh không?',
        context: 'Không dùng giới từ trước "this"'
      }
    ],
    exercises: [
      {
        prompt: 'We’re planning a quick team dinner ______ Friday evening to celebrate.',
        contextVi: 'Hẹn ăn tối vào tối thứ Sáu (có tên Thứ trong tuần).',
        questionType: 'choice',
        options: ['on', 'in', 'at', 'Ø (không dùng giới từ)'],
        correctAnswer: 'on',
        explanationVi: 'Hễ có ngày/thứ cụ thể (kể cả ghép với buổi như "Friday evening"), ta luôn dùng giới từ "on".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "Let’s catch up at a café on next Wednesday afternoon."',
        contextVi: 'Quy tắc giới từ đi với "next / last / this / every".',
        questionType: 'error_fix',
        options: [
          'Let’s catch up at a café next Wednesday afternoon.',
          'Let’s catch up in a café at next Wednesday afternoon.',
          'Let’s catch up at a café in next Wednesday afternoon.',
          'Let’s catch up on a café on next Wednesday afternoon.'
        ],
        correctAnswer: 'Let’s catch up at a café next Wednesday afternoon.',
        explanationVi: 'Trước "next, last, this, every" KHÔNG dùng in/on/at. Bỏ "on" trước "next Wednesday".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu hẹn lịch chuẩn tự nhiên:',
        contextVi: 'Hẹn gặp ở ga tàu lúc 8 giờ sáng.',
        questionType: 'word_order',
        options: ['Let’s meet', 'at the station', 'at 8 a.m.', 'on Saturday.'],
        correctAnswer: 'Let’s meet at the station at 8 a.m. on Saturday.',
        explanationVi: 'Địa điểm (at the station) → Giờ cụ thể (at 8 a.m.) → Thứ/ngày (on Saturday).',
        difficulty: 'core'
      },
      {
        prompt: 'It is much quieter to practice speaking English ______ night when everyone is asleep. (Điền in / on / at)',
        contextVi: 'Cụm cố định với "night".',
        questionType: 'fill_blank',
        options: ['at'],
        correctAnswer: 'at',
        explanationVi: 'Ban sáng/chiều/tối dùng "in the morning/evening", nhưng riêng "night" cố định dùng "at night".',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'gerund-vs-infinitive',
    category: 'prepositions',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A2-B1',
    sortOrder: 28,
    timelineVisual: 'pattern',
    titleEn: 'Verb Patterns: V-ing vs. to-V',
    titleVi: 'Mẫu động từ: V-ing (Danh động từ) vs. to-V',
    summary:
      'Biết nhóm động từ luôn đi với V-ing (enjoy, avoid, finish, suggest) vs nhóm đi với to-V (want, decide, plan, promise) và sau giới từ.',
    formulaPositive: 'V1 (enjoy/avoid/finish) + V-ing  |  V2 (decide/plan/want) + to-V  |  Giới từ + V-ing',
    formulaNegative: 'S + V + not V-ing  |  S + V + not to-V',
    formulaQuestion: 'Do you mind + V-ing?  |  Did you decide + to-V?',
    signalWords: 'enjoy/mind/finish/avoid/suggest + V-ing | want/need/plan/decide/promise + to-V | stop/remember/try',
    usageMarkdown: `- **Luôn đi với \`V-ing\`:** \`enjoy\`, \`finish\`, \`avoid\`, \`keep\`, \`practice\`, \`suggest\`, \`mind\`, \`spend time\`, \`look forward to\`. Đặc biệt: **Sau MỌI giới từ (\`in, on, at, for, about, without, before, after\`) luôn là \`V-ing\`**.
- **Luôn đi với \`to-V\`:** \`want\`, \`need\`, \`decide\`, \`plan\`, \`hope\`, \`expect\`, \`promise\`, \`agree\`, \`learn\`, \`afford\`.
- **Cặp đổi nghĩa hay gặp nhất trong giao tiếp:**
  - \`stop V-ing\` = dừng hẳn việc đang làm (*stop smoking*) ≠ \`stop to V\` = dừng lại để làm việc khác (*stop to buy coffee*).
  - \`remember V-ing\` = nhớ chuyện đã xảy ra rồi ≠ \`remember to V\` = nhớ phải làm việc sắp tới (*Remember to lock the door*).`,
    commonMistakesMarkdown: `- **Quên chia \`V-ing\` sau \`look forward to\`:** Chữ \`to\` ở đây là giới từ! Sai: *I look forward to **hear** from you.* → Đúng: *I look forward to **hearing** from you.*
- **Dùng \`suggest + someone + to V\`:** Sai: *I suggest you to try this.* → Đúng: *I suggest **trying** this* hoặc *I suggest **(that) you try** this.*`,
    reviewMethodTip:
      'Mẹo nhớ nhanh: Việc hướng tới tương lai / kế hoạch (want, plan, decide, promise) → **to-V**; Việc đang tận hưởng, lặp lại hoặc sau giới từ (enjoy, finish, keep, look forward to) → **V-ing**.',
    examples: [
      {
        en: 'Thank you for helping me fix the report.',
        vi: 'Cảm ơn bạn đã giúp tôi sửa bản báo cáo.',
        context: 'Sau giới từ "for" dùng V-ing'
      },
      {
        en: 'I’m looking forward to seeing you at the coffee shop.',
        vi: 'Tôi rất mong được gặp bạn ở quán cà phê.',
        context: 'Cụm "look forward to + V-ing" trong email/tin nhắn'
      },
      {
        en: 'Remember to save your progress before closing the tab.',
        vi: 'Nhớ lưu tiến độ trước khi đóng tab nhé.',
        context: 'Remember + to-V (dặn dò việc cần làm)'
      }
    ],
    exercises: [
      {
        prompt: 'We’ve finished ______ the slides, so let’s grab some lunch!',
        contextVi: 'Động từ đi sau "finish".',
        questionType: 'choice',
        options: ['preparing', 'to prepare', 'prepare', 'prepared'],
        correctAnswer: 'preparing',
        explanationVi: 'Sau "finish" luôn dùng danh động từ V-ing: finished preparing.',
        difficulty: 'core'
      },
      {
        prompt: 'Tìm & sửa lỗi sai kinh điển trong email: "I look forward to meet you next Monday morning."',
        contextVi: 'Cụm "look forward to" kết thúc email/tin nhắn.',
        questionType: 'error_fix',
        options: [
          'I look forward to meeting you next Monday morning.',
          'I looking forward to meet you next Monday morning.',
          'I look forward for meeting you next Monday morning.',
          'I look forward to met you next Monday morning.'
        ],
        correctAnswer: 'I look forward to meeting you next Monday morning.',
        explanationVi: 'Trong "look forward to", chữ "to" là giới từ, nên phía sau bắt buộc là V-ing: meeting.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu hoàn chỉnh:',
        contextVi: 'Trên đường đi làm dừng lại mua cà phê.',
        questionType: 'word_order',
        options: ['On my way', 'to work,', 'I stopped', 'to buy', 'an iced coffee.'],
        correctAnswer: 'On my way to work, I stopped to buy an iced coffee.',
        explanationVi: '"stop + to V" nghĩa là dừng việc đang làm (đi làm) lại để làm việc khác (mua cà phê).',
        difficulty: 'contrast'
      },
      {
        prompt: 'She left the office without ______ goodbye because she was rushing. (Điền dạng đúng của "say")',
        contextVi: 'Động từ đi ngay sau giới từ "without".',
        questionType: 'fill_blank',
        options: ['saying'],
        correctAnswer: 'saying',
        explanationVi: 'Sau giới từ (without, before, after, about, for...) động từ luôn ở dạng V-ing: saying.',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'for-since-during-while',
    category: 'prepositions',
    tenseGroup: 'structure',
    priorityTier: 2,
    level: 'B1',
    sortOrder: 29,
    timelineVisual: 'pattern',
    titleEn: 'Time Links: For / Since / During / While',
    titleVi: 'Khoảng & Mốc thời gian (For / Since / During / While)',
    summary:
      'Không còn lẫn lộn between "trong 2 tiếng" (for), "từ năm 2020" (since), "trong suốt cuộc họp" (during) và "trong lúc đang..." (while).',
    formulaPositive: 'for + khoảng TG  |  since + mốc TG  |  during + Danh từ  |  while + Mệnh đề (S + V)',
    formulaNegative: 'haven’t done X for + khoảng TG  |  haven’t done X since + mốc TG',
    formulaQuestion: 'How long have you lived here? For 3 years / Since 2023.',
    signalWords: 'for (3 years, 20 minutes), since (2021, yesterday, I met you), during (the flight, lunch), while (I was cooking)',
    usageMarkdown: `- **\`for\` + Khoảng thời gian (bao lâu):** *for 25 minutes, for three years, for a long time*.
- **\`since\` + Mốc bắt đầu (từ lúc nào):** *since Monday, since 2022, since I moved to Hanoi*.
- **\`during\` + Danh từ (trong suốt sự kiện gì):** *during the meeting, during the summer*. **KHÔNG** nói *during 2 hours* khi muốn đo thời lượng (dùng *for*), và **KHÔNG** nói *during I was eating* (dùng *while*).
- **\`while\` + Mệnh đề (S + V) hoặc V-ing:** *while I was waiting for the bus, while cooking dinner*.`,
    commonMistakesMarkdown: `- **Dùng \`during\` với khoảng thời gian đếm được:** Sai: *I lived there **during** five years.* → Đúng: *I lived there **for** five years.*
- **Dùng \`during\` thay cho \`while\` trước \`S + V\`:** Sai: ***During** I waited, I read a book.* → Đúng: ***While** I was waiting, I read a book.*`,
    reviewMethodTip:
      'Hỏi 2 câu kiểm tra nhanh: Sau nó là **Con số đếm** (3 ngày, 2 giờ)? → \`for\`. Là **Danh từ sự kiện** (the movie, lunch)? → \`during\`. Là **Cả câu S + V**? → \`while\`.',
    examples: [
      {
        en: 'I’ve been learning English consistently for three months.',
        vi: 'Tôi đã học tiếng Anh đều đặn được 3 tháng nay.',
        context: 'for + khoảng thời gian'
      },
      {
        en: 'No one checked their phone during the workshop.',
        vi: 'Không ai kiểm tra điện thoại trong suốt buổi hội thảo.',
        context: 'during + Danh từ (the workshop)'
      },
      {
        en: 'Listen to an English podcast while you commute.',
        vi: 'Hãy nghe podcast tiếng Anh trong lúc bạn đi làm.',
        context: 'while + Mệnh đề (you commute)'
      }
    ],
    exercises: [
      {
        prompt: 'Please put your phone on silent ______ the presentation.',
        contextVi: 'Theo sau là danh từ "the presentation" (một sự kiện).',
        questionType: 'choice',
        options: ['during', 'while', 'since', 'for'],
        correctAnswer: 'during',
        explanationVi: 'Trước danh từ chỉ sự kiện ("the presentation") dùng "during". "While" cần theo sau bởi mệnh đề S + V.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "We stayed at a cozy homestay in Da Lat during three days."',
        contextVi: 'Nói về thời lượng "trong 3 ngày" (khoảng thời gian có số đếm).',
        questionType: 'error_fix',
        options: [
          'We stayed at a cozy homestay in Da Lat for three days.',
          'We stayed at a cozy homestay in Da Lat since three days.',
          'We stayed at a cozy homestay in Da Lat while three days.',
          'We stayed at a cozy homestay in Da Lat on three days.'
        ],
        correctAnswer: 'We stayed at a cozy homestay in Da Lat for three days.',
        explanationVi: 'Đo độ dài khoảng thời gian có con số ("three days") luôn dùng "for", không dùng "during".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu kể chuyện mượt mà:',
        contextVi: 'Gặp người bạn cũ trong lúc đang xếp hàng mua cà phê.',
        questionType: 'word_order',
        options: ['I ran into', 'an old friend', 'while', 'I was waiting', 'for my coffee.'],
        correctAnswer: 'I ran into an old friend while I was waiting for my coffee.',
        explanationVi: 'Dùng "while" đứng trước mệnh đề nền "I was waiting for my coffee".',
        difficulty: 'core'
      },
      {
        prompt: 'I haven’t eaten out at that restaurant ______ last December. (Điền for hoặc since)',
        contextVi: 'Mốc thời gian bắt đầu "tháng 12 năm ngoái":',
        questionType: 'fill_blank',
        options: ['since'],
        correctAnswer: 'since',
        explanationVi: '"Last December" là một mốc thời gian bắt đầu, nên đi với "since".',
        difficulty: 'core'
      }
    ]
  },

  // ==================== PILLAR 5: COMPARATIVES & CONNECTORS ====================
  {
    slug: 'comparatives-superlatives',
    category: 'connectors',
    tenseGroup: 'structure',
    priorityTier: 1,
    level: 'A2-B1',
    sortOrder: 30,
    timelineVisual: 'pattern',
    titleEn: 'Comparatives & Superlatives',
    titleVi: 'So sánh Hơn, So sánh Nhất & So sánh Bằng',
    summary:
      'Diễn đạt so sánh sản phẩm, giá cả, tốc độ, thói quen chính xác — tránh lỗi ghép thừa "more + taller".',
    formulaPositive: 'Hơn: adj-er / more adj + than  |  Nhất: the adj-est / the most adj  |  Bằng: as + adj + as',
    formulaNegative: 'not as + adj + as  |  much/a bit + adj-er (nhấn mạnh mức độ)',
    formulaQuestion: 'Which one is better / faster / more convenient?',
    signalWords: 'than, the most / the -est, as...as, better/worse/farther, much cheaper, a bit easier',
    usageMarkdown: `- **Tính từ ngắn (1 âm tiết hoặc 2 âm tiết đuôi \`-y\` như *easy, busy, happy*):**
  - So sánh hơn: \`cheaper, easier, busier\`. So sánh nhất: \`the cheapest, the easiest\`.
- **Tính từ dài (từ 2 âm tiết trở lên):**
  - So sánh hơn: \`more convenient, more focused\`. So sánh nhất: \`the most useful\`.
- **Bất quy tắc hay dùng nhất:** \`good → better → the best\`, \`bad → worse → the worst\`, \`far → farther/further\`.
- **So sánh bằng & Nhấn mạnh (nâng level B1–B2):**
  - \`This café isn't as noisy as the one downtown.\`
  - Dùng \`much / a lot / a bit\` (KHÔNG dùng \`very\`) để nhấn mạnh so sánh hơn: ***much** faster* (nhanh hơn nhiều).`,
    commonMistakesMarkdown: `- **Nhân đôi so sánh (\`more\` + \`-er\`):** Sai: *more better, more cheaper, more easier* → Đúng: ***much better, cheaper, easier***.
- **Dùng \`very\` trước so sánh hơn:** Sai: *This app is **very** better.* → Đúng: *This app is **much** better.*
- **Quên \`the\` ở so sánh nhất:** Sai: *This is best restaurant.* → Đúng: *This is **the best** restaurant.*`,
    reviewMethodTip:
      'Khi chọn 2 quán ăn hoặc 2 phần mềm, tập nói 1 câu dùng "much + hơn": "Place A is much quieter than Place B, and the coffee is better too."',
    examples: [
      {
        en: 'Taking the metro is much faster than driving in rush hour.',
        vi: 'Đi tàu điện nhanh hơn nhiều so với lái xe vào giờ cao điểm.',
        context: 'much + tính từ so sánh hơn'
      },
      {
        en: 'Twenty-five minutes a day is easier to stick to than two hours.',
        vi: '25 phút mỗi ngày dễ duy trì hơn là 2 tiếng.',
        context: 'Tính từ 2 âm tiết đuôi -y (easy → easier)'
      },
      {
        en: 'Today’s lesson wasn’t as difficult as I expected.',
        vi: 'Bài học hôm nay không khó như tôi tưởng.',
        context: 'So sánh bằng phủ định (not as...as)'
      }
    ],
    exercises: [
      {
        prompt: 'For daily commuters, this new route is ______ more convenient than the old highway.',
        contextVi: 'Nhấn mạnh "tiện lợi hơn nhiều" bằng trạng từ đúng chuẩn.',
        questionType: 'choice',
        options: ['much', 'very', 'more', 'too'],
        correctAnswer: 'much',
        explanationVi: 'Không dùng "very" hay "more" trước cụm so sánh hơn "more convenient"; ta dùng "much / far / a lot".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "Studying in short 25-minute blocks is more easier to focus."',
        contextVi: 'Tránh lỗi lặp đôi "more + -er" với tính từ "easy".',
        questionType: 'error_fix',
        options: [
          'Studying in short 25-minute blocks is much easier to focus.',
          'Studying in short 25-minute blocks is very easier to focus.',
          'Studying in short 25-minute blocks is more easy to focus.',
          'Studying in short 25-minute blocks is easiest than before.'
        ],
        correctAnswer: 'Studying in short 25-minute blocks is much easier to focus.',
        explanationVi: '"Easy" đã đổi thành "easier", tuyệt đối không thêm "more" phía trước; dùng "much easier" để nhấn mạnh.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu nhận xét quán cà phê (so sánh bằng):',
        contextVi: 'Quán mới này không ồn ào như quán ở trung tâm.',
        questionType: 'word_order',
        options: ['This café', 'is not', 'as noisy as', 'the one downtown.'],
        correctAnswer: 'This café is not as noisy as the one downtown.',
        explanationVi: 'Mẫu so sánh không bằng: S + be + not + as + adj + as + đối tượng.',
        difficulty: 'core'
      },
      {
        prompt: 'That was ______ best TED talk I have watched this month! (Điền mạo từ còn thiếu)',
        contextVi: 'So sánh nhất luôn có mạo từ xác định đi trước:',
        questionType: 'fill_blank',
        options: ['the'],
        correctAnswer: 'the',
        explanationVi: 'Trước dạng so sánh nhất (best, fastest, most useful) luôn có "the".',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'connectors-contrast-reason',
    category: 'connectors',
    tenseGroup: 'structure',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 31,
    timelineVisual: 'pattern',
    titleEn: 'Natural Linking: Although / Despite / Because',
    titleVi: 'Liên từ nối câu tự nhiên (Although / Despite / Because of)',
    summary:
      'Ghép câu mượt mà để nêu lý do, sự tương phản trong hội thoại & email, bỏ hẳn thói quen "Although... but...".',
    formulaPositive: 'Although / Even though / Because + Mệnh đề (S + V)  |  Despite / In spite of / Because of + Danh từ/V-ing',
    formulaNegative: 'KHÔNG ghép "Although ... but ..." hoặc "Because ... so ..." trong cùng 1 câu',
    formulaQuestion: 'Even though it was late, we finished it. / Despite the traffic, we made it.',
    signalWords: 'although, even though, despite, in spite of, however, therefore, because vs because of, so that',
    usageMarkdown: `- **Nhóm tương phản (\`Mặc dù\`):**
  - \`Although / Even though / Though\` + **Mệnh đề (S + V)** (*Although I was tired, I studied 20 minutes*).
  - \`Despite / In spite of\` + **Danh từ / V-ing** (*Despite the rain, we went out*). Nếu muốn kéo thành mệnh đề sau *despite*, dùng \`Despite the fact that + S + V\`.
- **Nhóm nguyên nhân (\`Bởi vì\`):**
  - \`Because / Since / As\` + **Mệnh đề (S + V)**.
  - \`Because of / Due to\` + **Danh từ / V-ing** (*The flight was delayed because of the fog*).
- **Chuyển ý đầu câu (\`Tuy nhiên\`):** Dùng \`However,\` hoặc \`Nevertheless,\` đứng đầu câu mới (sau dấu chấm hoặc chấm phẩy) và có dấu phẩy phía sau.`,
    commonMistakesMarkdown: `- **Ghép đôi \`Although ... but ...\` hoặc \`Because ... so ...\`:** Tiếng Việt nói *"Mặc dù mưa nhưng tôi vẫn đi"*, tiếng Anh chỉ giữ **1 từ nối**! Sai: *Although it rained, **but** I went.* → Đúng: *Although it rained, I went.*
- **Dùng \`Despite\` + \`of\` hoặc \`Although\` + Danh từ:** Không bao giờ nói *despite **of***; và sau *despite* không đặt trực tiếp *S + V*.`,
    reviewMethodTip:
      'Nhớ công thức cặp đôi: **Có chữ \`of\` (because of, in spite of) + \`despite\`** → theo sau chỉ là **Cụm danh từ / V-ing**. Còn **\`although / because\`** → theo sau phải có **Chủ ngữ + Động từ chia thì**.',
    examples: [
      {
        en: 'Even though my schedule was packed, I still reviewed 10 flashcards.',
        vi: 'Dù lịch hôm nay kín mít, tôi vẫn ôn kịp 10 thẻ từ.',
        context: 'Even though + S + V (không có but)'
      },
      {
        en: 'Despite feeling sleepy, she finished her speaking practice.',
        vi: 'Dù thấy buồn ngủ, cô ấy vẫn hoàn thành bài luyện nói.',
        context: 'Despite + V-ing'
      },
      {
        en: 'We moved the meeting online because of the heavy rain.',
        vi: 'Chúng tôi chuyển cuộc họp sang online vì trời mưa to.',
        context: 'because of + Cụm danh từ'
      }
    ],
    exercises: [
      {
        prompt: '______ the heavy traffic on Nguyen Trai Street, the delivery arrived right on time.',
        contextVi: 'Phía sau là cụm danh từ "the heavy traffic...".',
        questionType: 'choice',
        options: ['Despite', 'Although', 'Even though', 'Because'],
        correctAnswer: 'Despite',
        explanationVi: '"The heavy traffic..." là một cụm danh từ (không có động từ chia thì), nên dùng "Despite" (hoặc In spite of).',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai "Việt hóa" trong câu: "Although English grammar looked tricky at first, but I am getting the hang of it."',
        contextVi: 'Lỗi ghép thừa cả "although" và "but".',
        questionType: 'error_fix',
        options: [
          'Although English grammar looked tricky at first, I am getting the hang of it.',
          'Despite English grammar looked tricky at first, but I am getting the hang of it.',
          'Although English grammar looked tricky at first, so I am getting the hang of it.',
          'In spite of English grammar looked tricky at first, I am getting the hang of it.'
        ],
        correctAnswer: 'Although English grammar looked tricky at first, I am getting the hang of it.',
        explanationVi: 'Trong tiếng Anh đã có "Although / Because" thì KHÔNG dùng thêm "but / so" ở mệnh đề còn lại.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu giải thích lý do gọn đẹp:',
        contextVi: 'Cuộc họp phải dời lịch vì mất điện đột xuất.',
        questionType: 'word_order',
        options: ['The meeting', 'was postponed', 'because of', 'a sudden power outage.'],
        correctAnswer: 'The meeting was postponed because of a sudden power outage.',
        explanationVi: '"because of" đi với cụm danh từ "a sudden power outage".',
        difficulty: 'core'
      },
      {
        prompt: 'I missed the morning bus ______ I stayed up too late watching YouTube. (Điền because hoặc so)',
        contextVi: 'Nêu nguyên nhân ở vế sau:',
        questionType: 'fill_blank',
        options: ['because'],
        correctAnswer: 'because',
        explanationVi: 'Vế sau giải thích nguyên nhân (đã thức quá khuya) và là một mệnh đề đầy đủ S+V → dùng "because".',
        difficulty: 'core'
      }
    ]
  },

  // ==================== PILLAR 6: CONDITIONALS ====================
  {
    slug: 'conditionals-0-1-2',
    category: 'conditionals',
    tenseGroup: 'structure',
    priorityTier: 2,
    level: 'A2-B2',
    sortOrder: 32,
    timelineVisual: 'pattern',
    titleEn: 'Conditionals: Type 0, Type 1 & Type 2',
    titleVi: 'Câu điều kiện Loại 0, 1 (Có thật) & Loại 2 (Giả định hiện tại)',
    summary:
      'Phân biệt tình huống có thể xảy ra ở hiện tại/tương lai (Loại 1) với tình huống tưởng tượng, khuyên nhủ khéo (Loại 2: If I were you...).',
    formulaPositive: 'Loại 1: If + S + V(HTĐ), S + will/can + V  |  Loại 2: If + S + V2/were, S + would/could + V',
    formulaNegative: 'Loại 1: If + S + don’t/doesn’t + V, S + won’t + V  |  Unless = If ... not',
    formulaQuestion: 'What would you do if + S + V2/were?',
    signalWords: 'if, unless (= if not), If I were you, Type 1 (thật), Type 2 (giả định/trái hiện tại)',
    usageMarkdown: `- **Loại 0 (Quy luật hiển nhiên):** \`If + HTĐ, HTĐ\` (*If you heat ice, it melts*).
- **Loại 1 (Có thể xảy ra ở hiện tại/tương lai):** \`If + S + V(HTĐ), S + will/can/should + V\` (*If I finish early today, I'll join you for coffee*). **Lưu ý:** Mệnh đề chứa \`If\` KHÔNG chia \`will\`.
- **Loại 2 (Giả định không có thật ở hiện tại hoặc khuyên nhủ):** \`If + S + V2/ed (hoặc were), S + would/could + V\`.
  - Mẫu câu vàng khi khuyên bạn: ***If I were you**, I would back up the file first.*
- **\`Unless\` = \`If ... not\` (Nếu không / Trừ phi):** Theo sau \`unless\` dùng động từ khẳng định (*Unless you hurry, we'll miss the bus*).`,
    commonMistakesMarkdown: `- **Chia \`will\` trong mệnh đề \`If\`:** Sai: *If it **will rain** tomorrow, I'll stay home.* → Đúng: *If it **rains** tomorrow, I'll stay home.*
- **Trộn Loại 1 và Loại 2 tùy tiện:** Nếu vế \`If\` là giả định \`If I had more time\` thì vế sau phải là **\`would\`**, không phải \`will\`.`,
    reviewMethodTip:
      'Nhớ cặp nhịp vần: Loại 1 = **Hiện tại + Will** (Việc thật); Loại 2 = **Quá khứ + Would** (Ước/Giả sử lúc này). Riêng trong mệnh đề If, tuyệt đối không thả "will/would" vào!',
    examples: [
      {
        en: 'If you stick to 25 minutes a day, you’ll notice big progress in a month.',
        vi: 'Nếu bạn duy trì 25 phút mỗi ngày, bạn sẽ thấy tiến bộ rõ rệt sau 1 tháng.',
        context: 'Điều kiện Loại 1 (có thật)'
      },
      {
        en: 'If I had more free time right now, I would learn a third language.',
        vi: 'Nếu bây giờ tôi có nhiều thời gian rảnh hơn, tôi sẽ học thêm ngôn ngữ thứ 3.',
        context: 'Điều kiện Loại 2 (giả định hiện tại)'
      },
      {
        en: 'If I were you, I’d double-check the attachment before hitting Send.',
        vi: 'Nếu mình là bạn, mình sẽ kiểm tra lại file đính kèm trước khi bấm Gửi.',
        context: 'Lời khuyên khéo với "If I were you"'
      }
    ],
    exercises: [
      {
        prompt: 'If I ______ the answer right now, I would gladly tell you immediately.',
        contextVi: 'Giả định trái với hiện tại (thực tế là hiện tại tôi không biết).',
        questionType: 'choice',
        options: ['knew', 'know', 'will know', 'have known'],
        correctAnswer: 'knew',
        explanationVi: 'Vế sau dùng "would tell" (Điều kiện Loại 2 - giả định hiện tại), nên vế "If" chia quá khứ đơn: knew.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "If the client will approve the budget tomorrow, we will start immediately."',
        contextVi: 'Quy tắc thì trong mệnh đề bắt đầu bằng "If" (Loại 1).',
        questionType: 'error_fix',
        options: [
          'If the client approves the budget tomorrow, we will start immediately.',
          'If the client approved the budget tomorrow, we will start immediately.',
          'If the client would approve the budget tomorrow, we will start immediately.',
          'If the client approving the budget tomorrow, we start immediately.'
        ],
        correctAnswer: 'If the client approves the budget tomorrow, we will start immediately.',
        explanationVi: 'Dù nói về "tomorrow", trong mệnh đề "If" của Điều kiện Loại 1 luôn chia Hiện tại đơn (approves), không chia "will".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu khuyên đồng nghiệp theo mẫu Loại 2:',
        contextVi: 'Nếu tôi là bạn, tôi sẽ hỏi lại để làm rõ trước khi làm.',
        questionType: 'word_order',
        options: ['If I were you,', 'I would', 'ask for clarification', 'before starting.'],
        correctAnswer: 'If I were you, I would ask for clarification before starting.',
        explanationVi: 'Cụm "If I were you, I would + V" là cách đưa lời khuyên lịch sự và chuẩn nhất ở Loại 2.',
        difficulty: 'core'
      },
      {
        prompt: '______ you leave right now, you’ll miss the last train home. (= If you don’t leave right now)',
        contextVi: 'Điền 1 liên từ mang nghĩa "Nếu không / Trừ phi":',
        questionType: 'fill_blank',
        options: ['Unless'],
        correctAnswer: 'Unless',
        explanationVi: '"Unless" = "If ... not" (Nếu bạn không đi ngay bây giờ...). Lưu ý viết hoa chữ cái đầu câu: Unless.',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'conditional-3-and-wish',
    category: 'conditionals',
    tenseGroup: 'structure',
    priorityTier: 3,
    level: 'B2-C1',
    sortOrder: 33,
    timelineVisual: 'pattern',
    titleEn: 'Conditional Type 3 & Wish / If only',
    titleVi: 'Điều kiện Loại 3 & Câu điều ước (Wish / If only)',
    summary:
      'Diễn đạt sự tiếc nuối hoặc giả thuyết "giá như chuyện đã qua xảy ra khác đi" ở trình độ B2–C1.',
    formulaPositive: 'Loại 3: If + S + had + V3, S + would/could + have + V3  |  Wish (hiện tại): S + wish + S + V2/were',
    formulaNegative: 'Loại 3: If + S + hadn’t + V3, S + wouldn’t have + V3  |  Wish (quá khứ): S + wish + S + had + V3',
    formulaQuestion: 'What would have happened if you hadn’t checked?',
    signalWords: 'had V3, would have V3, wish + V2/were (ước hiện tại), wish + had V3 (tiếc quá khứ), if only',
    usageMarkdown: `- **Câu điều kiện Loại 3 (Giả định trái với QUÁ KHỨ — chuyện đã chốt rồi):**
  - \`If + S + had (not) + V3/ed, S + would/could (not) + have + V3/ed\`.
  - Ví dụ: *If I **had left** earlier, I **wouldn't have missed** the flight.*
- **Câu điều ước \`Wish / If only\` (Lùi 1 bậc thì):**
  - Ước trái với **hiện tại** → dùng **Quá khứ đơn / \`were\`**: *I wish I **spoke** English more confidently.*
  - Tiếc chuyện **đã qua** → dùng **Quá khứ hoàn thành (\`had + V3\`)**: *I wish I **had started** learning English 5 years ago.*
  - Phàn nàn muốn ai/cái gì thay đổi → dùng **\`would + V\`**: *I wish it **would stop** raining!*`,
    commonMistakesMarkdown: `- **Dùng \`would\` ngay sau \`If\` trong Loại 3:** Sai: *If I **would have known**, I would have called.* → Đúng: *If I **had known**, I would have called.*
- **Dùng Hiện tại đơn sau \`I wish\`:** Sai: *I wish I **have** a bigger desk.* → Đúng: *I wish I **had** a bigger desk.*`,
    reviewMethodTip:
      'Mỗi khi tự nhủ *"Biết thế hồi đó mình..."*, hãy tập dịch ngay sang 1 trong 2 mẫu ngắn gọn: **I wish I had V3** hoặc **If I had V3, I would have V3**.',
    examples: [
      {
        en: 'If I had backed up the folder, I wouldn’t have lost those photos.',
        vi: 'Giá như hồi đó tôi sao lưu thư mục thì đã không mất đống ảnh đó rồi.',
        context: 'Điều kiện Loại 3 (tiếc chuyện quá khứ)'
      },
      {
        en: 'I wish my apartment were closer to the metro station.',
        vi: 'Ước gì căn hộ của tôi gần ga tàu điện hơn.',
        context: 'Wish ước ở hiện tại (dùng were/V2)'
      },
      {
        en: 'I wish I had taken notes during the client call.',
        vi: 'Tiếc quá, giá mà tôi đã ghi chép lại trong cuộc gọi với khách hàng.',
        context: 'Wish tiếc quá khứ (dùng had + V3)'
      }
    ],
    exercises: [
      {
        prompt: 'If you had told me about the traffic jam on the bridge, I ______ a different route.',
        contextVi: 'Vế If đã là "had told" (Loại 3 - chuyện đã xảy ra).',
        questionType: 'choice',
        options: ['would have taken', 'would take', 'will take', 'took'],
        correctAnswer: 'would have taken',
        explanationVi: 'Điều kiện Loại 3 (If + had V3) kết hợp với mệnh đề chính: would have + V3 (would have taken).',
        difficulty: 'core'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "I wish I would have known about this free course last year."',
        contextVi: 'Tiếc nuối một việc đã bỏ lỡ năm ngoái (sau "wish").',
        questionType: 'error_fix',
        options: [
          'I wish I had known about this free course last year.',
          'I wish I knew about this free course last year.',
          'I wish I know about this free course last year.',
          'I wish I would know about this free course last year.'
        ],
        correctAnswer: 'I wish I had known about this free course last year.',
        explanationVi: 'Ước về một sự việc đã qua trong quá khứ ("last year"), sau "wish" dùng Quá khứ hoàn thành: had known (không dùng "would have").',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu ước ở hiện tại:',
        contextVi: 'Ước gì mỗi ngày có nhiều thời gian rảnh hơn.',
        questionType: 'word_order',
        options: ['I wish', 'I had', 'more free time', 'to read every day.'],
        correctAnswer: 'I wish I had more free time to read every day.',
        explanationVi: 'Ước trái với thực tế hiện tại dùng "wish + S + V2 (had)".',
        difficulty: 'core'
      },
      {
        prompt: 'If only I ______ forgotten my umbrella at the café yesterday! (Điền hadn\'t hoặc didn\'t)',
        contextVi: 'Giá mà hôm qua tôi đã không quên ô:',
        questionType: 'fill_blank',
        options: ["hadn't", 'had not'],
        correctAnswer: "hadn't",
        explanationVi: 'Tiếc chuyện đã qua ("yesterday") sau "If only" dùng quá khứ hoàn thành: hadn\'t forgotten.',
        difficulty: 'contrast'
      }
    ]
  },

  // ==================== PILLAR 7: PASSIVE VOICE & REPORTED SPEECH ====================
  {
    slug: 'passive-voice',
    category: 'voice',
    tenseGroup: 'structure',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 34,
    timelineVisual: 'pattern',
    titleEn: 'Passive Voice & Causative (have sth done)',
    titleVi: 'Câu Bị động (be + V3) & Nhờ vả dịch vụ (have/get sth done)',
    summary:
      'Nhấn mạnh kết quả hoặc việc cần làm trong email, thông báo, kỹ thuật và nói tự nhiên khi đi cắt tóc, sửa xe.',
    formulaPositive: 'S + be (chia theo thì) + V3/ed (+ by ...)  |  S + have/get + vật + V3/ed',
    formulaNegative: 'S + be + not + V3/ed  |  S + modal + not + be + V3/ed',
    formulaQuestion: 'Was + S + V3/ed?  |  When will + S + be + V3/ed?',
    signalWords: 'was built, is being updated, has been sent, will be fixed, have my hair cut, get my laptop repaired',
    usageMarkdown: `- **Khi nào người bản xứ dùng Bị động?**
  1. Không biết hoặc không cần nhắc ai làm (*My bike was stolen*).
  2. Muốn nhấn mạnh vào **đối tượng / kết quả** trong báo cáo, thông báo hệ thống (*The app **is being updated** right now*, *The invoice **has been paid***).
- **Công thức chung cho MỌI thì:** Chữ **\`be\`** gánh thì, động từ chính luôn ở dạng **\`V3/ed\`** (*is fixed, was sent, will be reviewed, must be signed*).
- **Cấu trúc Nhờ vả / Dùng dịch vụ (\`have/get + O + V3\`):** Không nói *"I cut my hair"* (tự cầm kéo cắt!), mà nói *"I **had my hair cut**"* (ra tiệm nhờ thợ cắt) hoặc *"I need to **get my laptop fixed**"*.`,
    commonMistakesMarkdown: `- **Quên động từ \`to be\` hoặc quên chuyển \`V3/ed\`:** Sai: *The email sent yesterday* (như thể cái email tự đi gửi!) → Đúng: *The email **was sent** yesterday.*
- **Dùng bị động cho động từ không có tân ngữ (*happen, arrive, agree*):** Sai: *The accident **was happened** at 5 p.m.* → Đúng: *The accident **happened** at 5 p.m.*`,
    reviewMethodTip:
      'Luôn tự hỏi: Chủ ngữ ở đầu câu (email, report, bug, car) **tự làm được hành động đó hay bị người khác làm**? Nếu là vật bị tác động, nhớ ghép ngay **be + V3/ed**!',
    examples: [
      {
        en: 'The bug has been fixed and the new version is live now.',
        vi: 'Lỗi đã được sửa xong và phiên bản mới đang chạy rồi.',
        context: 'Thông báo công việc (Hiện tại hoàn thành bị động)'
      },
      {
        en: 'Our meeting room is being cleaned at the moment.',
        vi: 'Phòng họp của chúng ta hiện đang được dọn dẹp.',
        context: 'Hiện tại tiếp diễn bị động (is being + V3)'
      },
      {
        en: 'I need to get my motorbike checked before the trip.',
        vi: 'Tôi cần mang xe máy đi kiểm tra trước chuyến đi.',
        context: 'Cấu trúc nhờ dịch vụ (get + vật + V3)'
      }
    ],
    exercises: [
      {
        prompt: 'Please wait a few minutes—the system ______ right now and will be back shortly.',
        contextVi: 'Hệ thống ĐANG được cập nhật ngay lúc này (bị động tiếp diễn).',
        questionType: 'choice',
        options: ['is being updated', 'is updating', 'was updated', 'has updated'],
        correctAnswer: 'is being updated',
        explanationVi: 'Chủ ngữ "the system" là vật chịu tác động và có "right now" → Hiện tại tiếp diễn bị động: is being updated.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "Wait—an unexpected error was happened while I was saving the file."',
        contextVi: 'Động từ "happen" là nội động từ, không chia bị động.',
        questionType: 'error_fix',
        options: [
          'Wait—an unexpected error happened while I was saving the file.',
          'Wait—an unexpected error had been happened while I was saving.',
          'Wait—an unexpected error is happened while I was saving.',
          'Wait—an unexpected error was happen while I was saving.'
        ],
        correctAnswer: 'Wait—an unexpected error happened while I was saving the file.',
        explanationVi: 'Các động từ "happen, occur, arrive, sleep, disappear" không bao giờ dùng ở thể bị động (be + V3).',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu nhờ tiệm sửa điện thoại (Causative):',
        contextVi: 'Cuối tuần trước tôi mang màn hình điện thoại đi thay ở tiệm.',
        questionType: 'word_order',
        options: ['I had', 'my phone screen', 'replaced', 'at a repair shop', 'last weekend.'],
        correctAnswer: 'I had my phone screen replaced at a repair shop last weekend.',
        explanationVi: 'Mẫu nhờ người khác/tiệm làm dịch vụ: have + đồ vật + V3/ed (had my phone screen replaced).',
        difficulty: 'core'
      },
      {
        prompt: 'Don’t worry—all the slides were ______ to the client two hours ago. (Điền dạng đúng của "send")',
        contextVi: 'Bị động Quá khứ đơn (were + V3):',
        questionType: 'fill_blank',
        options: ['sent'],
        correctAnswer: 'sent',
        explanationVi: 'Quá khứ phân từ (V3) của "send" là "sent": were sent.',
        difficulty: 'core'
      }
    ]
  },

  {
    slug: 'reported-speech',
    category: 'voice',
    tenseGroup: 'structure',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 35,
    timelineVisual: 'pattern',
    titleEn: 'Reported Speech (Statements, Questions & Requests)',
    titleVi: 'Câu Tường thuật (Thuật lại lời nói, câu hỏi & lời nhắn)',
    summary:
      'Thuật lại chính xác đồng nghiệp, sếp hoặc bạn bè đã nói gì, hỏi gì — nắm rõ quy tắc lùi thì và đảo trật tự câu hỏi gián tiếp.',
    formulaPositive: 'S + said (that) / told + ai đó + S + V(lùi 1 thì)',
    formulaNegative: 'S + asked + ai đó + (not) to-V (thuật lại lời dặn/nhờ)',
    formulaQuestion: 'S + asked + (ai đó) + Wh-word / if + S + V (KHÔNG đảo trợ động từ!)',
    signalWords: 'said (that), told me (that), asked me if/whether, asked me to V, lùi thì (am->was, will->would, V2->had V3)',
    usageMarkdown: `- **Phân biệt \`say\` vs \`tell\`:** \`say\` KHÔNG cần tân ngữ người (*He said he was busy*); \`tell\` BẮT BUỘC có người nghe (*He told **me** he was busy*).
- **Quy tắc Lùi 1 bậc thì** (khi động từ tường thuật ở quá khứ *said / told / asked*):
  - \`is/am\` → \`was\`, \`work\` → \`worked\`, \`will\` → \`would\`, \`can\` → \`could\`, \`have done\` / \`did\` → \`had done\`.
- **Thuật lại câu hỏi & Câu hỏi lịch sự gián tiếp (\`Do you know...?\`):**
  - Mất trợ động từ \`do/does/did\`, đưa **Chủ ngữ ra trước Động từ** như câu khẳng định! (*He asked where I **lived*** — KHÔNG nói *where did I live*). Câu hỏi Yes/No thêm \`if / whether\`.`,
    commonMistakesMarkdown: `- **Đặt người nghe ngay sau \`said\`:** Sai: *She **said me** she was late.* → Đúng: *She **told me** she was late* (hoặc *She **said to me**...*).
- **Vẫn đảo \`did/is\` trong câu hỏi tường thuật:** Sai: *He asked what time **did** the meeting start.* → Đúng: *He asked what time the meeting **started**.*`,
    reviewMethodTip:
      'Với MỌI câu hỏi gián tiếp (*He asked me where... / Can you tell me what...*), hãy kiểm tra ngay 2 giây: **Đã đẩy Chủ ngữ lên trước Động từ chưa? Đã bỏ `do/does/did` chưa?**',
    examples: [
      {
        en: 'Lan told me that she was running 10 minutes late.',
        vi: 'Lan bảo tôi là bạn ấy đang bị trễ 10 phút.',
        context: 'told me + lùi thì (am → was)'
      },
      {
        en: 'The manager asked if everyone had received the agenda.',
        vi: 'Quản lý hỏi xem mọi người đã nhận được chương trình họp chưa.',
        context: 'Câu hỏi Yes/No (asked if + S + had V3)'
      },
      {
        en: 'The teacher reminded us to review 5 cards before bed.',
        vi: 'Giáo viên nhắc chúng tôi ôn 5 thẻ từ trước khi đi ngủ.',
        context: 'Thuật lại lời nhắc (reminded + O + to V)'
      }
    ],
    exercises: [
      {
        prompt: 'Minh asked me what time ______ the next morning.',
        contextVi: 'Thuật lại câu hỏi Wh- (giữ trật tự S + V, không đảo ngữ).',
        questionType: 'choice',
        options: [
          'the train left',
          'did the train leave',
          'does the train leave',
          'will the train leave'
        ],
        correctAnswer: 'the train left',
        explanationVi: 'Trong câu hỏi tường thuật không dùng trợ động từ "did/does", sắp xếp bình thường là S + V (the train left).',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai kinh điển với say/tell: "Tom said me that he would join our call at 3 p.m."',
        contextVi: 'Dùng đúng động từ tường thuật khi có tân ngữ "me".',
        questionType: 'error_fix',
        options: [
          'Tom told me that he would join our call at 3 p.m.',
          'Tom told that he would join our call at 3 p.m.',
          'Tom said me he will join our call at 3 p.m.',
          'Tom asked me that he would join our call at 3 p.m.'
        ],
        correctAnswer: 'Tom told me that he would join our call at 3 p.m.',
        explanationVi: 'Có tân ngữ chỉ người ("me") đi ngay sau thì dùng "told me", không dùng "said me".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu tường thuật lời nhờ giúp đỡ:',
        contextVi: 'Cô ấy nhờ tôi kiểm tra lại đoạn văn ngắn đó.',
        questionType: 'word_order',
        options: ['She asked', 'me', 'to check', 'that short paragraph', 'for her.'],
        correctAnswer: 'She asked me to check that short paragraph for her.',
        explanationVi: 'Thuật lại lời yêu cầu/nhờ vả dùng cấu trúc: ask + someone + (not) to V.',
        difficulty: 'core'
      },
      {
        prompt: 'Yesterday Tuan said he ______ call me back after lunch. (Lùi thì của "will")',
        contextVi: 'Điền 1 từ lùi thì của "will":',
        questionType: 'fill_blank',
        options: ['would'],
        correctAnswer: 'would',
        explanationVi: 'Khi động từ tường thuật ở quá khứ ("said"), "will" lùi một thì thành "would".',
        difficulty: 'core'
      }
    ]
  },

  // ==================== PILLAR 8: RELATIVE CLAUSES & C1 NUANCE ====================
  {
    slug: 'relative-clauses-and-reduction',
    category: 'clauses',
    tenseGroup: 'structure',
    priorityTier: 3,
    level: 'B1-C1',
    sortOrder: 36,
    timelineVisual: 'pattern',
    titleEn: 'Relative Clauses, Reduction & Tag Questions',
    titleVi: 'Mệnh đề quan hệ (who/which/where), Rút gọn & Câu hỏi đuôi',
    summary:
      'Nói câu ghép chặt chẽ, chuyên nghiệp bằng mệnh đề quan hệ, rút gọn V-ing/V3 ở B2–C1 và kiểm tra câu hỏi đuôi tự nhiên.',
    formulaPositive: 'who (người) / which (vật) / whose (của ai) / where (nơi chốn)  |  Rút gọn: V-ing (chủ động) / V3 (bị động)',
    formulaNegative: 'Dấu phẩy (mệnh đề không xác định) → KHÔNG dùng "that"  |  Không lặp lại đại từ it/him/there',
    formulaQuestion: 'You finished the report, didn’t you?  |  Let’s take a break, shall we?',
    signalWords: 'who, which, that, whose, where, V-ing (rút gọn chủ động), V3/ed (rút gọn bị động), question tags',
    usageMarkdown: `- **Đại từ quan hệ cốt lõi:** \`who\` (người), \`which\` (vật), \`that\` (người hoặc vật khi KHÔNG có dấu phẩy), \`whose + N\` (sở hữu của người/vật), \`where\` (= *in/at which* cho nơi chốn).
- **2 bẫy kinh điển ở B1–B2:**
  1. Không dùng \`that\` sau dấu phẩy (\`, which...\`).
  2. Không lặp lại \`it / they / there\` trong mệnh đề quan hệ (*The café **that** we visited **it*** ❌ → Bỏ *it*).
- **Rút gọn Mệnh đề quan hệ (trình độ B2–C1):**
  - Chủ động bỏ *who/which + V* → dùng **\`V-ing\`** (*The guy **sitting** next to me is our new designer*).
  - Bị động bỏ *who/which + be* → dùng **\`V3/ed\`** (*The report **written** by Mai is very clear*).
- **Câu hỏi đuôi tự nhiên:** Khẳng định → đuôi phủ định; Phủ định → đuôi khẳng định. Đặc biệt: \`I'm late, **aren't I**?\` | \`Let's go, **shall we**?\`.`,
    commonMistakesMarkdown: `- **Lặp lại \`it/her/there\`:** Sai: *The podcast which I listen to **it** every day is great.* → Bỏ **\`it\`**.
- **Dùng \`that\` sau dấu phẩy:** Sai: *He moved to Da Nang, **that** has great beaches.* → Đúng: *...Da Nang, **which** has great beaches.*`,
    reviewMethodTip:
      'Tập gộp 2 câu ngắn thành 1 câu có "who/which" hoặc rút gọn: "The girl is talking to Nam. She works in Marketing" → "The girl **talking** to Nam works in Marketing".',
    examples: [
      {
        en: 'The colleague sitting across from me speaks three languages.',
        vi: 'Người đồng nghiệp ngồi đối diện tôi nói được ba thứ tiếng.',
        context: 'Rút gọn mệnh đề quan hệ chủ động (V-ing)'
      },
      {
        en: 'That’s the quiet café where I usually review my flashcards.',
        vi: 'Đó là quán cà phê yên tĩnh nơi tôi thường ôn thẻ từ vựng.',
        context: 'where (= at which) chỉ nơi chốn'
      },
      {
        en: 'You’ve already backed up the database, haven’t you?',
        vi: 'Bạn đã sao lưu cơ sở dữ liệu rồi, đúng không?',
        context: 'Câu hỏi đuôi khẳng định → phủ định'
      }
    ],
    exercises: [
      {
        prompt: 'The summary email ______ by the project lead yesterday answered all our questions.',
        contextVi: 'Rút gọn mệnh đề quan hệ mang nghĩa BỊ ĐỘNG (được viết bởi...).',
        questionType: 'choice',
        options: ['written', 'writing', 'wrote', 'was writing'],
        correctAnswer: 'written',
        explanationVi: 'Rút gọn "...which was written by..." dạng bị động ta giữ lại quá khứ phân từ V3: written.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Tìm & sửa lỗi sai trong câu: "The book that I borrowed it from the library last week is really helpful."',
        contextVi: 'Tránh lỗi lặp lại tân ngữ "it" trong mệnh đề quan hệ.',
        questionType: 'error_fix',
        options: [
          'The book that I borrowed from the library last week is really helpful.',
          'The book what I borrowed from the library last week is really helpful.',
          'The book who I borrowed it from the library last week is really helpful.',
          'The book that I borrowed them from the library last week is really helpful.'
        ],
        correctAnswer: 'The book that I borrowed from the library last week is really helpful.',
        explanationVi: '"That" đã đóng vai trò thay thế cho "The book", nên không lặp lại chữ "it" sau động từ "borrowed".',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu dùng đại từ sở hữu "whose":',
        contextVi: 'Giới thiệu người bạn có phát âm tiếng Anh rất chuẩn.',
        questionType: 'word_order',
        options: ['I have', 'a friend', 'whose', 'English pronunciation', 'is super clear.'],
        correctAnswer: 'I have a friend whose English pronunciation is super clear.',
        explanationVi: '"whose + Danh từ" diễn tả sở hữu ("người bạn mà phát âm tiếng Anh của bạn ấy...").',
        difficulty: 'core'
      },
      {
        prompt: 'I’m on the right track with my study plan, ______ I? (Câu hỏi đuôi cho "I am")',
        contextVi: 'Điền 1 từ phủ định đặc biệt cho đuôi của "I\'m":',
        questionType: 'fill_blank',
        options: ["aren't"],
        correctAnswer: "aren't",
        explanationVi: 'Quy tắc đặc biệt của câu hỏi đuôi: khẳng định "I am..." khi sang đuôi phủ định luôn dùng "aren\'t I?" (không dùng amn\'t).',
        difficulty: 'contrast'
      }
    ]
  }
];

// Multi-format drills appended idempotently to the 5 Core Tenses so all 4 formats work across Tenses too
export const TENSE_MULTI_FORMAT_EXERCISES = [
  {
    topicSlug: 'present-simple',
    exercises: [
      {
        prompt: 'Tìm & sửa lỗi sai hay gặp: "My colleague take the metro to the office every weekday."',
        contextVi: 'Chia động từ Hiện tại đơn ngôi thứ 3 số ít.',
        questionType: 'error_fix',
        options: [
          'My colleague takes the metro to the office every weekday.',
          'My colleague is take the metro to the office every weekday.',
          'My colleague taking the metro to the office every weekday.',
          'My colleague tooks the metro to the office every weekday.'
        ],
        correctAnswer: 'My colleague takes the metro to the office every weekday.',
        explanationVi: 'Chủ ngữ "My colleague" là số ít (ngôi 3), với thói quen "every weekday" động từ phải thêm -s: takes.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu hỏi thói quen bằng Hiện tại đơn:',
        contextVi: 'Hỏi đồng nghiệp thường bắt đầu làm việc lúc mấy giờ.',
        questionType: 'word_order',
        options: ['What time', 'does', 'your team', 'usually', 'start work?'],
        correctAnswer: 'What time does your team usually start work?',
        explanationVi: 'Câu hỏi Hiện tại đơn với danh từ tập thể số ít "your team" mượn trợ động từ "does", động từ chính giữ nguyên thể "start".',
        difficulty: 'core'
      }
    ]
  },
  {
    topicSlug: 'present-continuous',
    exercises: [
      {
        prompt: 'Tìm & sửa lỗi sai: "Right now I am needing a strong cup of coffee to wake up."',
        contextVi: 'Động từ trạng thái (stative verb) không chia tiếp diễn.',
        questionType: 'error_fix',
        options: [
          'Right now I need a strong cup of coffee to wake up.',
          'Right now I needing a strong cup of coffee to wake up.',
          'Right now I am need a strong cup of coffee to wake up.',
          'Right now I have needing a strong cup of coffee to wake up.'
        ],
        correctAnswer: 'Right now I need a strong cup of coffee to wake up.',
        explanationVi: '"Need, want, know, like" là stative verbs — dù có "Right now" vẫn chia Hiện tại đơn: I need.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Be quiet! The manager is ______ an important call right now. (Điền dạng đúng của "take")',
        contextVi: 'Chia động từ Hiện tại tiếp diễn sau "is":',
        questionType: 'fill_blank',
        options: ['taking'],
        correctAnswer: 'taking',
        explanationVi: 'Hành động đang diễn ra lúc nói: is + V-ing → taking (bỏ e thêm ing).',
        difficulty: 'core'
      }
    ]
  },
  {
    topicSlug: 'past-simple',
    exercises: [
      {
        prompt: 'Tìm & sửa lỗi sai: "Did you went to the English workshop last Saturday?"',
        contextVi: 'Chia động từ nguyên thể sau trợ động từ "Did".',
        questionType: 'error_fix',
        options: [
          'Did you go to the English workshop last Saturday?',
          'Did you going to the English workshop last Saturday?',
          'Were you go to the English workshop last Saturday?',
          'Did you gone to the English workshop last Saturday?'
        ],
        correctAnswer: 'Did you go to the English workshop last Saturday?',
        explanationVi: 'Đã mượn trợ động từ "Did" thì động từ chính bắt buộc trả về nguyên thể: go (không dùng went).',
        difficulty: 'contrast'
      },
      {
        prompt: 'Sắp xếp thành câu kể chuyện quá khứ:',
        contextVi: 'Hôm qua bị kẹt xe nên đến trễ 10 phút.',
        questionType: 'word_order',
        options: ['I got stuck', 'in traffic', 'and arrived', 'ten minutes late', 'yesterday.'],
        correctAnswer: 'I got stuck in traffic and arrived ten minutes late yesterday.',
        explanationVi: 'Chuỗi hành động đã xong trong quá khứ: got stuck ... and arrived ... yesterday.',
        difficulty: 'core'
      }
    ]
  },
  {
    topicSlug: 'present-perfect',
    exercises: [
      {
        prompt: 'Tìm & sửa lỗi sai đối chiếu với Past Simple: "I have visited Da Nang last summer with my family."',
        contextVi: 'Có mốc quá khứ đã đóng ("last summer").',
        questionType: 'error_fix',
        options: [
          'I visited Da Nang last summer with my family.',
          'I have visit Da Nang last summer with my family.',
          'I has visited Da Nang last summer with my family.',
          'I am visiting Da Nang last summer with my family.'
        ],
        correctAnswer: 'I visited Da Nang last summer with my family.',
        explanationVi: 'Khi đã nêu mốc thời gian cụ thể đã đóng lại ("last summer"), phải dùng Quá khứ đơn "visited", không dùng Hiện tại hoàn thành.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Have you ______ finished reviewing today’s deck yet? (Điền "already" hoặc "ever" / "just")',
        contextVi: 'Hỏi thăm kết quả vừa mới xong chưa:',
        questionType: 'fill_blank',
        options: ['already', 'just'],
        correctAnswer: 'already',
        explanationVi: '"Already" (hoặc "just") dùng trong câu hỏi Hiện tại hoàn thành với ý ngạc nhiên/xác nhận đã xong rồi chưa.',
        difficulty: 'core'
      }
    ]
  },
  {
    topicSlug: 'future-simple-going-to',
    exercises: [
      {
        prompt: 'Sắp xếp thành câu nêu dự định cuối tuần đã lên kế hoạch trước:',
        contextVi: 'Cuối tuần này mình dự định dọn lại góc bàn học.',
        questionType: 'word_order',
        options: ["I'm going to", 'tidy up', 'my study desk', 'this weekend.'],
        correctAnswer: "I'm going to tidy up my study desk this weekend.",
        explanationVi: 'Dự định có kế hoạch từ trước dùng "be going to + V".',
        difficulty: 'core'
      }
    ]
  }
];
