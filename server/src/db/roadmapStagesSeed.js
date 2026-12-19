/**
 * 6 Named Planets (Sections) x 6 Distinct Units = 36 Sequential Units
 * Zero Shared Decks: Every single Unit links 1-to-1 to its own dedicated 12-card Deck!
 * Curriculum Standards: Oxford 3000/5000 + Cambridge English File (4th Ed.) + Google Tech Docs
 *
 * IMPORTANT: Never use console.log inside server/src/db/*
 */

const u = ({
  slug,
  order,
  cefr,
  estimatedMinutes = 22,
  titleVi,
  subtitleVi,
  outcomeVi,
  sourceStandard,
  vocabDeckTitle,
  grammarSlug,
  inputType = 'listening',
  listeningSlug = null,
  itDocSlug = null,
  chatPreset,
  outputDrill
}) => ({
  slug,
  order,
  cefr,
  estimatedMinutes,
  titleVi,
  subtitleVi,
  outcomeVi,
  sourceStandard,
  vocabDeckTitle,
  grammarSlug,
  inputType,
  listeningSlug,
  itDocSlug,
  chatPreset,
  outputDrill
});

export const ROADMAP_STAGES = [
  // ==================== PLANET 1 · A1 (6 UNITS) ====================
  {
    id: 'stage-a1',
    order: 1,
    code: 'Chặng 1',
    planetKey: 'origin',
    planetNameVi: 'Hành Tinh Khởi Nguyên',
    cefr: 'A1',
    bandRange: '2.5 → 3.5',
    targetBand: 3.5,
    estimatedWeeks: '3–4 tuần',
    colorTheme: 'cobalt',
    sourceStandard: 'Oxford 3000 A1 · Cambridge English File Beginner',
    titleVi: 'Xây Nền & Giao Tiếp Sinh Tồn',
    subtitleVi: 'Vượt qua nỗi sợ mất gốc: 6 chủ đề đời sống nền tảng (72 cụm collocation chuẩn Oxford A1) + cấu trúc câu cơ bản.',
    goalVi: 'Tự tin chào hỏi, gọi món, kể sinh hoạt, hỏi đường và đặt câu đúng trật tự S-V-O.',
    milestoneSummaryVi: 'Mini-test Chặng 1: Từ vựng A1 cốt lõi, Hiện tại đơn, Trật tự câu & Mạo từ a/an/the.',
    units: [
      u({
        slug: 'a1-daily-routines',
        order: 1,
        cefr: 'A1',
        estimatedMinutes: 20,
        titleVi: 'Unit 1.1: Chào hỏi & Nhịp sống hàng ngày',
        subtitleVi: 'Giới thiệu bản thân, thói quen sáng tối và câu trần thuật Hiện tại đơn.',
        outcomeVi: 'Tự kể được lịch trình 1 ngày bằng cụm tự nhiên (wake up early, get ready for work, head out).',
        sourceStandard: 'Oxford 3000 A1 · English File Beginner 1A–2B',
        vocabDeckTitle: '[A1] Chào hỏi & Sinh hoạt hằng ngày (Daily Routines)',
        grammarSlug: 'present-simple',
        listeningSlug: 'try-something-new-for-30-days',
        chatPreset: {
          customTopic: 'Giới thiệu bản thân & lịch sinh hoạt hàng ngày',
          customLevel: 'A1',
          customPersona: 'Người bạn đồng nghiệp mới thân thiện',
          customContext: 'Bạn vừa gặp một đồng nghiệp mới buổi sáng và kể về nhịp sinh hoạt hàng ngày của mình.',
          labelVi: 'Nhập vai làm quen & kể lịch sinh hoạt'
        },
        outputDrill: {
          promptVi: 'Đọc to câu kể thói quen buổi sáng thật rõ trọng âm:',
          targetSentenceEn: 'I usually wake up early and get ready for work before seven.',
          phonetic: '/aɪ ˈjuː.ʒu.ə.li weɪk ʌp ˈɜːr.li ænd ɡet ˈred.i fɔːr wɜːrk bɪˈfɔːr ˈsev.ən/',
          tipVi: 'Nhấn rõ WAKE UP, EAR-ly, READ-y và SEV-en.'
        }
      }),
      u({
        slug: 'a1-food-coffee-shop',
        order: 2,
        cefr: 'A1',
        estimatedMinutes: 20,
        titleVi: 'Unit 1.2: Quán cà phê, Gọi món & Thanh toán',
        subtitleVi: 'Đặt đồ uống ít đường/ít đá, hỏi dị ứng, chia hóa đơn và dùng mạo từ a/an/the.',
        outcomeVi: 'Tự tin bước vào quán cà phê/nhà hàng nước ngoài gọi món và thanh toán trôi chảy.',
        sourceStandard: 'Oxford 3000 A1 · English File Beginner 3A–4B',
        vocabDeckTitle: '[A1] Gọi món, Ăn uống & Quán cà phê (Food & Coffee Shop)',
        grammarSlug: 'articles-a-an-the',
        listeningSlug: 'how-to-practice-effectively',
        chatPreset: {
          scenarioSlug: 'coffee-shop-order',
          labelVi: 'Nhập vai gọi cà phê & bánh với Barista'
        },
        outputDrill: {
          promptVi: 'Đọc to câu gọi đồ uống lịch sự tại quán cà phê:',
          targetSentenceEn: 'Could I have an iced latte with less sugar to go, please?',
          phonetic: '/kʊd aɪ hæv ən aɪst ˈlɑː.teɪ wɪð les ˈʃʊɡ.ər tə ɡoʊ pliːz/',
          tipVi: 'Nối nhẹ "Could I" (/kʊdaɪ/) và lên giọng thân thiện ở "please?".'
        }
      }),
      u({
        slug: 'a1-family-home',
        order: 3,
        cefr: 'A1',
        estimatedMinutes: 20,
        titleVi: 'Unit 1.3: Gia đình, Nhà cửa & Không gian sống',
        subtitleVi: 'Mô tả căn hộ, việc nhà hàng ngày và làm chủ khung trật tự câu S-V-O chuẩn.',
        outcomeVi: 'Kể được về gia đình, căn hộ đang ở và việc nhà mà không bị dịch từng từ.',
        sourceStandard: 'Oxford 3000 A1 · English File Beginner 4C–5A',
        vocabDeckTitle: '[A1] Gia đình, Nhà cửa & Không gian sống (Family & Home)',
        grammarSlug: 'sentence-word-order',
        listeningSlug: 'what-makes-a-good-life',
        chatPreset: {
          customTopic: 'Kể về gia đình và không gian sống hiện tại của bạn',
          customLevel: 'A1',
          customPersona: 'Người bạn ngoại quốc vừa tới thăm nhà bạn',
          customContext: 'Bạn mời bạn vào chơi nhà, giới thiệu căn hộ và thói quen sống cùng gia đình.',
          labelVi: 'Nhập vai đón khách & kể chuyện gia đình'
        },
        outputDrill: {
          promptVi: 'Đọc to câu mô tả đúng trật tự Ai - Làm gì - Ở đâu - Khi nào:',
          targetSentenceEn: 'I live in a cozy apartment with plenty of natural light.',
          phonetic: '/aɪ lɪv ɪn ə ˈkoʊ.zi əˈpɑːrt.mənt wɪð ˈplen.ti əv ˈnætʃ.ər.əl laɪt/',
          tipVi: 'Nhấn mạnh CO-zy a-PART-ment và NAT-u-ral LIGHT.'
        }
      }),
      u({
        slug: 'a1-time-weather-schedule',
        order: 4,
        cefr: 'A1',
        estimatedMinutes: 20,
        titleVi: 'Unit 1.4: Giờ giấc, Lịch hẹn & Thời tiết',
        subtitleVi: 'Hỏi lịch rảnh, bắt chuyện bằng thời tiết và dùng chuẩn giới từ in, on, at.',
        outcomeVi: 'Đặt hẹn đúng giờ giấc, báo bận và trò chuyện mở đầu tự nhiên về thời tiết.',
        sourceStandard: 'Oxford 3000 A1 · English File Beginner 6A–6C',
        vocabDeckTitle: '[A1] Thời gian, Lịch hẹn & Thời tiết (Time & Weather)',
        grammarSlug: 'prepositions-in-on-at',
        listeningSlug: 'secrets-of-learning-new-language',
        chatPreset: {
          customTopic: 'Hẹn lịch gặp cuối tuần và hỏi thời tiết hôm nay',
          customLevel: 'A1',
          customPersona: 'Người bạn cùng lớp tiếng Anh',
          customContext: 'Hai bạn nhắn tin hỏi nhau có rảnh tối thứ Sáu không và xem thời tiết có mưa không.',
          labelVi: 'Nhập vai hẹn lịch & nói chuyện thời tiết'
        },
        outputDrill: {
          promptVi: 'Đọc to câu hẹn lịch có đủ giới từ AT và ON chuẩn xác:',
          targetSentenceEn: 'Are you free at seven on Friday evening? I look forward to seeing you.',
          phonetic: '/ɑːr juː friː æt ˈsev.ən ɑːn ˈfraɪ.deɪ ˈiːv.nɪŋ aɪ lʊk ˈfɔːr.wərd tu ˈsiː.ɪŋ juː/',
          tipVi: 'Nhớ AT + giờ (at seven), ON + thứ (on Friday) và look forward to + V-ing.'
        }
      }),
      u({
        slug: 'a1-hobbies-free-time',
        order: 5,
        cefr: 'A1',
        estimatedMinutes: 20,
        titleVi: 'Unit 1.5: Sở thích, Thể thao & Đang làm gì',
        subtitleVi: 'Chia sẻ sở thích cuối tuần và phân biệt Hiện tại đơn vs Hiện tại tiếp diễn.',
        outcomeVi: 'Kể tự nhiên bạn thích làm gì lúc rảnh và mô tả việc đang diễn ra ngay lúc nói.',
        sourceStandard: 'Oxford 3000 A1 · English File Beginner 7A–8B',
        vocabDeckTitle: '[A1] Sở thích, Thể thao & Cuối tuần (Hobbies & Free Time)',
        grammarSlug: 'present-continuous',
        listeningSlug: 'try-something-new-for-30-days',
        chatPreset: {
          customTopic: 'Trò chuyện về sở thích cuối tuần và kế hoạch thư giãn',
          customLevel: 'A1',
          customPersona: 'Người bạn mới quen tại câu lạc bộ chạy bộ',
          customContext: 'Hai bạn chia sẻ sở thích lúc rảnh như nghe podcast, tập gym và ngủ nướng Chủ nhật.',
          labelVi: 'Nhập vai chia sẻ sở thích & cuối tuần'
        },
        outputDrill: {
          promptVi: 'Đọc to câu chia sẻ sở thích tự nhiên với "really into":',
          targetSentenceEn: 'In my free time, I am really into listening to English podcasts and going for walks.',
          phonetic: '/ɪn maɪ friː taɪm aɪm ˈrɪə.li ˈɪn.tuː ˈlɪs.ən.ɪŋ tu ˈɪŋ.ɡlɪʃ ˈpɑːd.kæsts ænd ˈɡoʊ.ɪŋ fɔːr wɔːks/',
          tipVi: 'Nhấn rõ REAL-ly IN-to và POD-casts.'
        }
      }),
      u({
        slug: 'a1-places-directions',
        order: 6,
        cefr: 'A1',
        estimatedMinutes: 22,
        titleVi: 'Unit 1.6: Phố xá, Chỉ đường & Yêu cầu lịch sự',
        subtitleVi: 'Hỏi đường, đi xe buýt, mô tả vị trí và dùng Can/Could lịch sự.',
        outcomeVi: 'Tự tin hỏi đường, nghe hiểu chỉ dẫn rẽ trái/phải và nhờ người bản xứ giúp đỡ.',
        sourceStandard: 'Oxford 3000 A1 · English File Beginner 9A–10B',
        vocabDeckTitle: '[A1] Phố xá, Địa điểm & Hỏi đường (Places & Directions)',
        grammarSlug: 'modals-ability-polite-requests',
        listeningSlug: 'benefits-of-a-bilingual-brain',
        chatPreset: {
          customTopic: 'Hỏi đường ra ga tàu và tìm hiệu thuốc gần nhất',
          customLevel: 'A1',
          customPersona: 'Người dân địa phương nhiệt tình trên phố',
          customContext: 'Bạn lần đầu tới thành phố mới, hỏi đường ra trạm xe buýt và quán cà phê gần đó.',
          labelVi: 'Nhập vai hỏi đường ngoài phố'
        },
        outputDrill: {
          promptVi: 'Đọc to câu hỏi đường siêu lịch sự và tự nhiên:',
          targetSentenceEn: 'Excuse me, could you tell me how to get to the nearest subway station?',
          phonetic: '/ɪkˈskjuːz mi kʊd juː tel mi haʊ tu ɡet tu ðə ˈnɪr.ɪst ˈsʌb.weɪ ˈsteɪ.ʃən/',
          tipVi: 'Mở đầu nhẹ nhàng bằng "Excuse me," và nhấn rõ NEAR-est SUB-way.'
        }
      })
    ]
  },

  // ==================== PLANET 2 · A2 (6 UNITS) ====================
  {
    id: 'stage-a2',
    order: 2,
    code: 'Chặng 2',
    planetKey: 'aqua',
    planetNameVi: 'Hành Tinh Đại Dương',
    cefr: 'A2',
    bandRange: '3.5 → 4.5',
    targetBand: 4.5,
    estimatedWeeks: '4–5 tuần',
    colorTheme: 'cyan',
    sourceStandard: 'Oxford 3000 A2 · Cambridge English File Elementary',
    titleVi: 'Giao Tiếp Đời Sống & Xử Lý Tình Huống',
    subtitleVi: '6 chủ đề thực tế nhất khi sống và đi làm (72 cụm Oxford A2): kẹt xe, mua sắm, sân bay, khám bệnh, văn phòng & công nghệ.',
    goalVi: 'Kể chuyện quá khứ, hẹn lịch tương lai, so sánh lựa chọn và xử lý tình huống bất ngờ.',
    milestoneSummaryVi: 'Mini-test Chặng 2: Từ vựng A2, Quá khứ đơn, So sánh & Giới từ thời gian.',
    units: [
      u({
        slug: 'a2-commuting-plans',
        order: 1,
        cefr: 'A2',
        estimatedMinutes: 22,
        titleVi: 'Unit 2.1: Di chuyển, Kẹt xe & Đổi lịch hẹn',
        subtitleVi: 'Báo đến trễ, dời hẹn khi có việc đột xuất và nói dự định với will / going to.',
        outcomeVi: 'Xử lý mượt mà khi kẹt xe giờ cao điểm hoặc cần hẹn lại lịch gặp.',
        sourceStandard: 'Oxford 3000 A2 · English File Elementary 10B',
        vocabDeckTitle: '[A2] Di chuyển, Hỏi đường & Hẹn lịch (Commuting & Plans)',
        grammarSlug: 'future-simple-going-to',
        listeningSlug: 'benefits-of-a-bilingual-brain',
        chatPreset: {
          scenarioSlug: 'running-late-commute',
          labelVi: 'Nhập vai báo kẹt xe & hẹn lại giờ gặp'
        },
        outputDrill: {
          promptVi: 'Đọc to câu báo trễ hẹn tự nhiên như người bản xứ:',
          targetSentenceEn: 'Sorry, I am stuck in heavy traffic and will be there in ten minutes.',
          phonetic: '/ˈsɑːr.i aɪm stʌk ɪn ˈhev.i ˈtræf.ɪk ænd wɪl bi ðer ɪn ten ˈmɪn.ɪts/',
          tipVi: 'Đọc liền nhịp "stuck in heavy traffic", nhấn rõ STUCK và TRAF-fic.'
        }
      }),
      u({
        slug: 'a2-shopping-weekend',
        order: 2,
        cefr: 'A2',
        estimatedMinutes: 22,
        titleVi: 'Unit 2.2: Mua sắm, Đổi trả & Ngân sách',
        subtitleVi: 'Thử đồ, hỏi hoàn tiền, so sánh giá và phân biệt danh từ đếm được / không đếm được.',
        outcomeVi: 'Tự tin mua sắm, mặc cả nhẹ, kiểm tra hóa đơn và quản lý ngân sách.',
        sourceStandard: 'Oxford 3000 A2 · English File Elementary 9A–9B',
        vocabDeckTitle: '[A2] Mua sắm, Tiền bạc & Cuối tuần (Shopping & Weekend)',
        grammarSlug: 'countable-uncountable-nouns',
        listeningSlug: 'what-makes-a-good-life',
        chatPreset: {
          scenarioSlug: 'shopping-tight-budget',
          labelVi: 'Nhập vai mua sắm trong ngân sách có hạn'
        },
        outputDrill: {
          promptVi: 'Đọc to câu hỏi thử đồ và kiểm tra ngân sách:',
          targetSentenceEn: 'Could I try this jacket on? It looks great and fits my budget well.',
          phonetic: '/kʊd aɪ traɪ ðɪs ˈdʒæk.ɪt ɑːn ɪt lʊks ɡreɪt ænd fɪts maɪ ˈbʌdʒ.ɪt wel/',
          tipVi: 'Nhấn mạnh TRY ... ON và FITS my BUD-get.'
        }
      }),
      u({
        slug: 'a2-travel-hotel-airport',
        order: 3,
        cefr: 'A2',
        estimatedMinutes: 25,
        titleVi: 'Unit 2.3: Sân bay, Khách sạn & Kể chuyện du lịch',
        subtitleVi: 'Check-in, đổi giờ trả phòng, hỏi bữa sáng và kể trải nghiệm bằng Quá khứ đơn.',
        outcomeVi: 'Tự đi du lịch nước ngoài từ quầy sân bay đến khách sạn và kể lại chuyến đi mạch lạc.',
        sourceStandard: 'Oxford 3000 A2 · English File Elementary 7A–7C',
        vocabDeckTitle: '[A2] Du lịch, Sân bay & Đặt phòng (Travel & Booking)',
        grammarSlug: 'past-simple',
        listeningSlug: 'ten-ways-better-conversation',
        chatPreset: {
          scenarioSlug: 'hotel-airport-checkin',
          labelVi: 'Nhập vai check-in khách sạn & yêu cầu trả phòng muộn'
        },
        outputDrill: {
          promptVi: 'Đọc to câu kể lại chuyến đi quá khứ rõ đuôi -ed:',
          targetSentenceEn: 'Last month I booked the hotel in advance and tried amazing local cuisine.',
          phonetic: '/læst mʌnθ aɪ bʊkt ðə hoʊˈtel ɪn ədˈvæns ænd traɪd əˈmeɪ.zɪŋ ˈloʊ.kəl kwɪˈziːn/',
          tipVi: 'booked kết thúc âm /t/, tried kết thúc âm /d/, cuisine nhấn âm 2.'
        }
      }),
      u({
        slug: 'a2-health-doctor-clinic',
        order: 4,
        cefr: 'A2',
        estimatedMinutes: 22,
        titleVi: 'Unit 2.4: Sức khỏe, Triệu chứng & Đi khám',
        subtitleVi: 'Mô tả đau họng/sổ mũi, mua thuốc, hỏi tác dụng phụ và dùng should / have to.',
        outcomeVi: 'Biết xin nghỉ ốm lịch sự, trao đổi với bác sĩ/dược sĩ và hỏi cách uống thuốc.',
        sourceStandard: 'Oxford 3000 A2 · English File Elementary Practical Health',
        vocabDeckTitle: '[A2] Sức khỏe, Triệu chứng & Đi khám (Health & Clinic)',
        grammarSlug: 'modals-obligation-advice',
        listeningSlug: 'how-stress-affects-your-brain',
        chatPreset: {
          customTopic: 'Đi mua thuốc cảm cúm tại hiệu thuốc và hỏi tác dụng phụ',
          customLevel: 'A2',
          customPersona: 'Dược sĩ thân thiện tại hiệu thuốc',
          customContext: 'Bạn bị đau họng, sổ mũi và cần mua thuốc không gây buồn ngủ để vẫn làm việc được.',
          labelVi: 'Nhập vai mua thuốc & mô tả triệu chứng'
        },
        outputDrill: {
          promptVi: 'Đọc to câu xin làm ở nhà khi hơi mệt thật tự nhiên:',
          targetSentenceEn: 'I am feeling a bit under the weather today, so I should stay home and rest.',
          phonetic: '/aɪm ˈfiː.lɪŋ ə bɪt ˈʌn.dər ðə ˈweð.ər təˈdeɪ soʊ aɪ ʃʊd steɪ hoʊm ænd rest/',
          tipVi: 'Cụm "under the weather" đọc mượt thành một nhịp.'
        }
      }),
      u({
        slug: 'a2-work-jobs-office',
        order: 5,
        cefr: 'A2',
        estimatedMinutes: 22,
        titleVi: 'Unit 2.5: Nghề nghiệp & Giao tiếp văn phòng cơ bản',
        subtitleVi: 'Giới thiệu vai trò, nhờ hỗ trợ, báo phản hồi và so sánh phương án (Comparatives).',
        outcomeVi: 'Tự giới thiệu công việc, trao đổi ngắn bằng tiếng Anh với đồng nghiệp trong văn phòng.',
        sourceStandard: 'Oxford 3000 A2 · English File Elementary 3B & 9C',
        vocabDeckTitle: '[A2] Nghề nghiệp & Giao tiếp văn phòng cơ bản (Jobs & Office)',
        grammarSlug: 'comparatives-superlatives',
        listeningSlug: 'how-to-practice-effectively',
        chatPreset: {
          customTopic: 'Giới thiệu công việc và nhờ đồng nghiệp xem giúp báo cáo',
          customLevel: 'A2',
          customPersona: 'Đồng nghiệp cùng nhóm vui vẻ',
          customContext: 'Bạn trao đổi về lịch làm WFH, deadline cuối tuần và nhờ đồng nghiệp góp ý bản nháp.',
          labelVi: 'Nhập vai trao đổi công việc văn phòng'
        },
        outputDrill: {
          promptVi: 'Đọc to câu hẹn phản hồi chuẩn dân văn phòng:',
          targetSentenceEn: 'Let me double-check the schedule and get back to you before five.',
          phonetic: '/let mi ˌdʌb.əlˈtʃek ðə ˈskedʒ.uːl ænd ɡet bæk tu juː bɪˈfɔːr faɪv/',
          tipVi: 'Nhấn rõ DOU-ble-CHECK và GET BACK.'
        }
      }),
      u({
        slug: 'a2-everyday-tech-calls',
        order: 6,
        cefr: 'A2',
        estimatedMinutes: 22,
        titleVi: 'Unit 2.6: Công nghệ hằng ngày & Họp trực tuyến',
        subtitleVi: 'Xử lý quên bật mic, share màn hình, mạng lag và phân biệt for / since / during / while.',
        outcomeVi: 'Không bao giờ lúng túng khi họp Zoom/Google Meet hay gặp lỗi Wi-Fi, hết pin.',
        sourceStandard: 'Oxford 3000 A2 · English File Elementary 11C',
        vocabDeckTitle: '[A2] Công nghệ hằng ngày & Nhắn tin (Everyday Tech)',
        grammarSlug: 'for-since-during-while',
        listeningSlug: 'secrets-of-learning-new-language',
        chatPreset: {
          customTopic: 'Họp online bị rớt mạng và chia sẻ màn hình trình bày',
          customLevel: 'A2',
          customPersona: 'Đồng nghiệp ở đầu cầu họp trực tuyến',
          customContext: 'Đầu buổi họp online bạn quên mở mic, sau đó share màn hình và xử lý sự cố mạng yếu.',
          labelVi: 'Nhập vai xử lý tình huống họp online'
        },
        outputDrill: {
          promptVi: 'Đọc to câu cứu nguy kinh điển trong mọi buổi họp online:',
          targetSentenceEn: 'Sorry, I was on mute — let me share my screen so everyone can see.',
          phonetic: '/ˈsɑːr.i aɪ wʌz ɑːn mjuːt let mi ʃer maɪ skriːn soʊ ˈev.ri.wʌn kæn siː/',
          tipVi: 'Phát âm rõ âm /t/ cuối "mute" và nối mượt "let me".'
        }
      })
    ]
  },

  // ==================== PLANET 3 · B1 (6 UNITS) ====================
  {
    id: 'stage-b1',
    order: 3,
    code: 'Chặng 3',
    planetKey: 'nebula',
    planetNameVi: 'Hành Tinh Tinh Vân',
    cefr: 'B1',
    bandRange: '4.5 → 5.5',
    targetBand: 5.5,
    estimatedWeeks: '5–6 tuần',
    colorTheme: 'violet',
    sourceStandard: 'Oxford 3000 B1 · Cambridge English File Intermediate',
    titleVi: 'Tự Tin Giao Tiếp & Công Việc Hằng Ngày',
    subtitleVi: 'Bước ngoặt nói có chiều sâu: 6 chủ đề B1 cốt lõi (72 cụm Oxford B1) — tập trung, cảm xúc, kể chuyện, công sở, phỏng vấn & tài chính.',
    goalVi: 'Giao tiếp thoải mái trong họp nhóm, phỏng vấn cơ bản và làm chủ Hiện tại hoàn thành + V-ing/To-V.',
    milestoneSummaryVi: 'Mini-test Chặng 3: Từ vựng B1, Present Perfect, Gerund vs Infinitive & Modals.',
    units: [
      u({
        slug: 'b1-focus-study-habits',
        order: 1,
        cefr: 'B1',
        estimatedMinutes: 25,
        titleVi: 'Unit 3.1: Tập trung, Thói quen học & V-ing / To-V',
        subtitleVi: 'Chống trì hoãn, duy trì sự đều đặn và phân biệt chuẩn Gerund vs Infinitive.',
        outcomeVi: 'Chia sẻ chiến lược học tập, cách chống sao nhãng và chia đúng avoid/enjoy/decide/manage.',
        sourceStandard: 'Oxford 3000 B1 · English File Intermediate 8B',
        vocabDeckTitle: 'Focus & Study Habits (Tập trung & Thói quen học)',
        grammarSlug: 'gerund-vs-infinitive',
        listeningSlug: 'inside-mind-master-procrastinator',
        chatPreset: {
          customTopic: 'Chia sẻ cách chống trì hoãn và giữ thói quen học 25 phút mỗi ngày',
          customLevel: 'B1',
          customPersona: 'Coach năng suất học tập',
          customContext: 'Bạn chia sẻ khó khăn khi hay bị sao nhãng điện thoại và cách chia nhỏ mục tiêu.',
          labelVi: 'Nhập vai bàn kế hoạch học tập cùng Coach'
        },
        outputDrill: {
          promptVi: 'Đọc to câu dùng chuẩn Gerund (V-ing) và Infinitive (to V):',
          targetSentenceEn: 'I try to avoid checking my phone while I focus on staying consistent.',
          phonetic: '/aɪ traɪ tu əˈvɔɪd ˈtʃek.ɪŋ maɪ foʊn waɪl aɪ ˈfoʊ.kəs ɑːn ˈsteɪ.ɪŋ kənˈsɪs.tənt/',
          tipVi: 'Nhớ cặp cố định: avoid + V-ing và focus on + V-ing.'
        }
      }),
      u({
        slug: 'b1-health-feelings',
        order: 2,
        cefr: 'B1',
        estimatedMinutes: 25,
        titleVi: 'Unit 3.2: Cảm xúc, Cân bằng & Chống kiệt sức',
        subtitleVi: 'Diễn đạt trạng thái quá tải, giấc ngủ và dùng Hiện tại hoàn thành tiếp diễn.',
        outcomeVi: 'Nói tự nhiên về áp lực công việc, cách thả lỏng và chăm sóc năng lượng tinh thần.',
        sourceStandard: 'Oxford 3000 B1 · English File Intermediate 2B',
        vocabDeckTitle: '[B1] Sức khỏe, Cảm xúc & Thói quen sống (Health & Feelings)',
        grammarSlug: 'present-perfect-continuous',
        listeningSlug: 'how-stress-affects-your-brain',
        chatPreset: {
          scenarioSlug: 'weekend-catchup',
          labelVi: 'Nhập vai hỏi thăm sức khỏe & chuyện cuối tuần'
        },
        outputDrill: {
          promptVi: 'Đọc to câu dùng Hiện tại hoàn thành tiếp diễn tự nhiên:',
          targetSentenceEn: 'I have been working nonstop all week, so I really need to unwind tonight.',
          phonetic: '/aɪ hæv bɪn ˈwɜːr.kɪŋ ˌnɑːnˈstɑːp ɔːl wiːk soʊ aɪ ˈrɪə.li niːd tu ʌnˈwaɪnd təˈnaɪt/',
          tipVi: 'Nhấn rõ NON-stop, REAL-ly và un-WIND.'
        }
      }),
      u({
        slug: 'b1-storytelling-social',
        order: 3,
        cefr: 'B1',
        estimatedMinutes: 25,
        titleVi: 'Unit 3.3: Kể chuyện cuốn hút & Kết nối bạn bè',
        subtitleVi: 'Phá băng, kể tình huống bất ngờ và phối hợp Quá khứ đơn + Quá khứ tiếp diễn.',
        outcomeVi: 'Kể lại một kỷ niệm hay tình huống bất ngờ mạch lạc, sinh động với người đối diện.',
        sourceStandard: 'Oxford 3000 B1 · English File Intermediate 5A',
        vocabDeckTitle: '[B1] Kể chuyện & Kết nối bạn bè (Storytelling & Socializing)',
        grammarSlug: 'past-continuous',
        listeningSlug: 'ten-ways-better-conversation',
        chatPreset: {
          customTopic: 'Gặp lại bạn cũ bất ngờ và kể kỷ niệm vui cuối tuần',
          customLevel: 'B1',
          customPersona: 'Người bạn đại học lâu ngày mới gặp lại',
          customContext: 'Hai bạn tình cờ gặp nhau ở quán cà phê và hàn huyên chuyện gần đây.',
          labelVi: 'Nhập vai hàn huyên cùng bạn cũ'
        },
        outputDrill: {
          promptVi: 'Đọc to câu kể chuyện kết hợp Past Continuous + Past Simple:',
          targetSentenceEn: 'I was walking to the bookstore when I bumped into my old roommate out of the blue.',
          phonetic: '/aɪ wʌz ˈwɔː.kɪŋ tu ðə ˈbʊk.stɔːr wen aɪ bʌmpt ˈɪn.tuː maɪ oʊld ˈruːm.meɪt aʊt əv ðə bluː/',
          tipVi: 'Đọc "bumped into" nối nhẹ và nhấn rõ "out of the BLUE".'
        }
      }),
      u({
        slug: 'b1-office-tech-talk',
        order: 4,
        cefr: 'B1',
        estimatedMinutes: 25,
        titleVi: 'Unit 3.4: Giao tiếp công sở & Họp Daily Standup',
        subtitleVi: 'Báo tiến độ, nêu blocker và làm chủ Hiện tại hoàn thành (Present Perfect).',
        outcomeVi: 'Tự tin báo cáo 60 giây trong buổi họp nhóm và giữ đồng nghiệp luôn nắm tiến độ.',
        sourceStandard: 'Oxford 3000 B1 · English File Intermediate 2A',
        vocabDeckTitle: 'Everyday Office & Tech Talk (Giao tiếp hằng ngày)',
        grammarSlug: 'present-perfect',
        listeningSlug: 'how-to-speak-so-people-listen',
        chatPreset: {
          scenarioSlug: 'daily-standup-tech',
          labelVi: 'Nhập vai họp Daily Standup báo tiến độ'
        },
        outputDrill: {
          promptVi: 'Đọc to câu cập nhật tiến độ chuẩn cuộc họp nhóm:',
          targetSentenceEn: 'I have already wrapped up the login update and we are right on track for Friday.',
          phonetic: '/aɪ hæv ɔːlˈred.i ræpt ʌp ðə ˈlɑːɡ.ɪn ˈʌp.deɪt ænd wi ɑːr raɪt ɑːn træk fɔːr ˈfraɪ.deɪ/',
          tipVi: 'wrap up đọc /ræpt ʌp/ (chữ w câm).'
        }
      }),
      u({
        slug: 'b1-career-interview',
        order: 5,
        cefr: 'B1',
        estimatedMinutes: 25,
        titleVi: 'Unit 3.5: CV, Phỏng vấn & Kinh nghiệm làm việc',
        subtitleVi: 'Nói về điểm mạnh, thành tích thực chiến và kể mốc sự kiện bằng Quá khứ hoàn thành.',
        outcomeVi: 'Trả lời trôi chảy 5 câu hỏi phỏng vấn phổ biến nhất bằng từ vựng chuyên nghiệp.',
        sourceStandard: 'Oxford 3000 B1 · English File Intermediate 8A',
        vocabDeckTitle: '[B1] Phỏng vấn & Sự nghiệp (Career & Interviews)',
        grammarSlug: 'past-perfect',
        listeningSlug: 'how-great-leaders-inspire-action',
        chatPreset: {
          scenarioSlug: 'job-interview-intro',
          labelVi: 'Nhập vai phỏng vấn giới thiệu kinh nghiệm'
        },
        outputDrill: {
          promptVi: 'Đọc to câu giới thiệu thành tích khi phỏng vấn:',
          targetSentenceEn: 'Before joining that project, I had built three production APIs with hands-on experience.',
          phonetic: '/bɪˈfɔːr ˈdʒɔɪ.nɪŋ ðæt ˈprɑː.dʒekt aɪ hæd bɪlt θriː prəˈdʌk.ʃən eɪ.piːˈaɪz wɪð ˌhændzˈɑːn ɪkˈspɪr.i.əns/',
          tipVi: 'Dùng "had built" để nhấn mạnh việc xảy ra trước mốc quá khứ khác.'
        }
      }),
      u({
        slug: 'b1-finance-living',
        order: 6,
        cefr: 'B1',
        estimatedMinutes: 24,
        titleVi: 'Unit 3.6: Tài chính cá nhân & Đời sống tự lập',
        subtitleVi: 'Lập ngân sách, thuê nhà, quỹ dự phòng và luyện Câu điều kiện loại 0–1–2.',
        outcomeVi: 'Trao đổi tự tin về hợp đồng thuê nhà, chi phí sinh hoạt và kế hoạch tiết kiệm.',
        sourceStandard: 'Oxford 3000 B1 · English File Intermediate 2A & 7B',
        vocabDeckTitle: '[B1] Tài chính cá nhân & Đời sống tự lập (Finance & Living)',
        grammarSlug: 'conditionals-0-1-2',
        listeningSlug: 'sleep-is-your-superpower',
        chatPreset: {
          customTopic: 'Thương lượng hợp đồng thuê căn hộ và hỏi về tiền cọc, hóa đơn điện nước',
          customLevel: 'B1',
          customPersona: 'Chủ căn hộ cho thuê thân thiện',
          customContext: 'Bạn xem một căn hộ mới, hỏi xem giá thuê đã gồm utility bills chưa và điều kiện ký lease.',
          labelVi: 'Nhập vai hỏi thuê nhà & chi phí sinh hoạt'
        },
        outputDrill: {
          promptVi: 'Đọc to câu kế hoạch tài chính dùng câu điều kiện loại 1:',
          targetSentenceEn: 'If I set a clear monthly budget, I can put money aside for an emergency fund.',
          phonetic: '/ɪf aɪ set ə klɪr ˈmʌnθ.li ˈbʌdʒ.ɪt aɪ kæn pʊt ˈmʌn.i əˈsaɪd fɔːr ən ɪˈmɜːr.dʒən.si fʌnd/',
          tipVi: 'Nhấn rõ BUD-get, a-SIDE và e-MER-gen-cy.'
        }
      })
    ]
  },

  // ==================== PLANET 4 · B2 (6 UNITS) ====================
  {
    id: 'stage-b2',
    order: 4,
    code: 'Chặng 4',
    planetKey: 'solar',
    planetNameVi: 'Hành Tinh Vành Đai',
    cefr: 'B2',
    bandRange: '5.5 → 6.5',
    targetBand: 6.5,
    estimatedWeeks: '5–6 tuần',
    colorTheme: 'amber',
    sourceStandard: 'Oxford 3000/5000 B2 · Cambridge English File Upper-Intermediate',
    titleVi: 'Công Sở Chuyên Nghiệp & Lập Luận Sắc Bén',
    subtitleVi: 'Đạt chuẩn giao tiếp công việc độc lập & Band 6.5: 6 chủ đề B2 (72 cụm) — giải quyết sự cố, phản biện, thuyết trình, khách hàng, dữ liệu & công nghệ.',
    goalVi: 'Trình bày mạch lạc, phản biện lịch sự, phân tích số liệu và làm chủ câu phức B2.',
    milestoneSummaryVi: 'Mini-test Chặng 4: Từ vựng B2 công sở, Conditionals, Connectors & Passive Voice.',
    units: [
      u({
        slug: 'b2-problem-solving',
        order: 1,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 4.1: Giải quyết sự cố & Quản trị rủi ro',
        subtitleVi: 'Tìm root cause, đưa giải pháp tạm workaround và dùng Conditionals đề xuất phương án.',
        outcomeVi: 'Bình tĩnh phân tích sự cố, giảm thiểu rủi ro và báo cáo hồi phục hệ thống chuyên nghiệp.',
        sourceStandard: 'Oxford 5000 B2 · English File Upper-Int 4B',
        vocabDeckTitle: '[B2] Giải quyết sự cố & Công việc khéo léo (Problem Solving)',
        grammarSlug: 'conditionals-0-1-2',
        listeningSlug: 'how-to-make-stress-your-friend',
        chatPreset: {
          scenarioSlug: 'problem-solving-client',
          labelVi: 'Nhập vai xử lý sự cố trễ tiến độ với khách hàng'
        },
        outputDrill: {
          promptVi: 'Đọc to câu xử lý sự cố bình tĩnh, có phương án rõ ràng:',
          targetSentenceEn: 'We deployed a temporary workaround while we narrow down the true root cause.',
          phonetic: '/wi dɪˈplɔɪd ə ˈtem.pə.rer.i ˈwɜːr.kə.raʊnd waɪl wi ˈnær.oʊ daʊn ðə truː ruːt kɔːz/',
          tipVi: 'Nhấn rõ de-PLOYED, WORK-a-round và ROOT CAUSE.'
        }
      }),
      u({
        slug: 'b2-expressing-opinions',
        order: 2,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 4.2: Tranh luận lịch sự & Lập luận 2 chiều',
        subtitleVi: 'Phản biện không gây mất lòng với although, despite, whereas và cụm chuyển ý sắc bén.',
        outcomeVi: 'Đưa ra lập luận 2 chiều cân bằng trong cuộc họp chiến lược hoặc IELTS Speaking Part 3.',
        sourceStandard: 'Oxford 5000 B2 · English File Upper-Int 9A',
        vocabDeckTitle: '[B2] Tranh luận lịch sự & Nêu quan điểm (Expressing Opinions)',
        grammarSlug: 'connectors-contrast-reason',
        listeningSlug: 'sleep-is-your-superpower',
        chatPreset: {
          customTopic: 'Tranh luận lịch sự về việc ưu tiên chất lượng hay tốc độ ra mắt sản phẩm',
          customLevel: 'B2',
          customPersona: 'Product Manager muốn ra mắt thật nhanh',
          customContext: 'Bạn đồng tình với mục tiêu ra mắt nhanh nhưng nêu góc nhìn về rủi ro kỹ thuật về lâu dài.',
          labelVi: 'Nhập vai phản biện lịch sự với PM'
        },
        outputDrill: {
          promptVi: 'Đọc to câu phản biện 2 chiều mượt mà:',
          targetSentenceEn: 'I see your point; however, investing in clean design pays off in the long run.',
          phonetic: '/aɪ siː jʊr pɔɪnt haʊˈev.ər ɪnˈves.tɪŋ ɪn kliːn dɪˈzaɪn peɪz ɔːf ɪn ðə lɔːŋ rʌn/',
          tipVi: 'Ngắt nhẹ sau "point;" và nhấn rõ how-EV-er, PAYS OFF.'
        }
      }),
      u({
        slug: 'b2-meetings-presentations',
        order: 3,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 4.3: Điều phối họp & Thuyết trình mạch lạc',
        subtitleVi: 'Mở họp, chuyển slide, chốt action items và báo cáo khách quan bằng Câu bị động.',
        outcomeVi: 'Tự tin dẫn dắt buổi họp 15–30 phút và kết thúc gọn gàng có đầu việc rõ ràng.',
        sourceStandard: 'Oxford 5000 B2 · English File Upper-Int 8A',
        vocabDeckTitle: '[B2] Điều phối họp & Thuyết trình (Meetings & Presentations)',
        grammarSlug: 'passive-voice',
        listeningSlug: 'how-to-speak-so-people-listen',
        chatPreset: {
          customTopic: 'Điều phối buổi họp tổng kết Sprint và thuyết trình tính năng mới',
          customLevel: 'B2',
          customPersona: 'Nhóm đồng nghiệp & Manager tham dự Demo Day',
          customContext: 'Bạn mở đầu họp, trình bày key takeaway và mở phần hỏi đáp Q&A cuối buổi.',
          labelVi: 'Nhập vai dẫn dắt buổi Demo & Q&A'
        },
        outputDrill: {
          promptVi: 'Đọc to câu báo cáo trạng thái dùng thể bị động chuyên nghiệp:',
          targetSentenceEn: 'All action items have been summarized, and the updated slides will be shared shortly.',
          phonetic: '/ɔːl ˈæk.ʃən ˈaɪ.təmz hæv bɪn ˈsʌm.ə.raɪzd ænd ði ʌpˈdeɪ.tɪd slaɪdz wɪl bi ʃerd ˈʃɔːrt.li/',
          tipVi: 'Nhấn rõ SUM-ma-rized và SHARED SHORT-ly.'
        }
      }),
      u({
        slug: 'b2-client-communication',
        order: 4,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 4.4: Giao tiếp khách hàng & Xử lý góp ý',
        subtitleVi: 'Quản trị kỳ vọng, xin lùi hạn khéo léo và thuật lại yêu cầu bằng Câu tường thuật.',
        outcomeVi: 'Trao đổi email & cuộc gọi với khách hàng nước ngoài tinh tế, giữ uy tín lâu dài.',
        sourceStandard: 'Oxford 5000 B2 · English File Upper-Int 8B',
        vocabDeckTitle: '[B2] Trao đổi khách hàng & Phản hồi (Client Communication)',
        grammarSlug: 'reported-speech',
        listeningSlug: 'ten-ways-better-conversation',
        chatPreset: {
          customTopic: 'Trao đổi với khách hàng về phản hồi thiết kế và xin thêm 2 ngày kiểm thử',
          customLevel: 'B2',
          customPersona: 'Khách hàng doanh nghiệp kỹ tính nhưng thiện chí',
          customContext: 'Khách góp ý icon cần mang bản sắc riêng; bạn cảm ơn phản hồi và chốt lịch bàn giao mới.',
          labelVi: 'Nhập vai xử lý góp ý & chốt tiến độ với khách'
        },
        outputDrill: {
          promptVi: 'Đọc to câu quản trị kỳ vọng cực khéo với khách hàng:',
          targetSentenceEn: 'Thank you for the constructive feedback — we will tailor the design to your needs.',
          phonetic: '/θæŋk juː fɔːr ðə kənˈstrʌk.tɪv ˈfiːd.bæk wi wɪl ˈteɪ.lər ðə dɪˈzaɪn tu jʊr niːdz/',
          tipVi: 'Nhấn mạnh con-STRUC-tive FEED-back và TAI-lor.'
        }
      }),
      u({
        slug: 'b2-data-trends-analysis',
        order: 5,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 4.5: Phân tích số liệu, Xu hướng & Suy luận',
        subtitleVi: 'Mô tả tăng giảm, tỷ trọng và đưa suy luận xác suất bằng Modals of Deduction.',
        outcomeVi: 'Đọc biểu đồ, giải thích nguyên nhân tăng/giảm chỉ số và rút kết luận có dẫn chứng.',
        sourceStandard: 'Oxford 5000 B2 · IELTS & Workplace Analytics',
        vocabDeckTitle: '[B2] Phân tích dữ liệu & Xu hướng (Data & Trends)',
        grammarSlug: 'modals-deduction-probability',
        listeningSlug: 'how-stress-affects-your-brain',
        chatPreset: {
          customTopic: 'Phân tích số liệu tỷ lệ hoàn thành bài học tăng mạnh sau bản cập nhật',
          customLevel: 'B2',
          customPersona: 'Giám đốc vận hành hỏi về số liệu tuần qua',
          customContext: 'Bạn trình bày chỉ số retention tăng, lượng lỗi ngữ pháp giảm và giải thích lý do.',
          labelVi: 'Nhập vai phân tích báo cáo số liệu'
        },
        outputDrill: {
          promptVi: 'Đọc to câu phân tích số liệu dùng động từ suy luận:',
          targetSentenceEn: 'There was a sharp increase in daily sessions, which must have been driven by the new tree.',
          phonetic: '/ðer wʌz ə ʃɑːrp ˈɪn.kriːs ɪn ˈdeɪ.li ˈseʃ.ənz wɪtʃ mʌst hæv bɪn ˈdrɪv.ən baɪ ðə nuː triː/',
          tipVi: 'Danh từ "IN-crease" nhấn âm 1; "must have been" đọc liền mạch.'
        }
      }),
      u({
        slug: 'b2-society-innovation',
        order: 6,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 4.6: Công nghệ xã hội, AI & Đổi mới',
        subtitleVi: 'Thảo luận về AI, quyền riêng tư dữ liệu và viết gọn bằng Mệnh đề quan hệ rút gọn.',
        outcomeVi: 'Bàn luận tự tin các chủ đề thời sự về công nghệ, giáo dục số và trải nghiệm người dùng.',
        sourceStandard: 'Oxford 5000 B2 · English File Upper-Int 10A',
        vocabDeckTitle: '[B2] Công nghệ xã hội & Đổi mới (Society & Innovation)',
        grammarSlug: 'relative-clauses-and-reduction',
        listeningSlug: 'how-great-leaders-inspire-action',
        chatPreset: {
          customTopic: 'Thảo luận về cách AI hỗ trợ học ngoại ngữ và quyền riêng tư dữ liệu',
          customLevel: 'B2',
          customPersona: 'Host podcast công nghệ giáo dục',
          customContext: 'Bạn chia sẻ quan điểm về cân bằng giữa tự động hóa AI và luyện tập chủ động.',
          labelVi: 'Nhập vai khách mời podcast về AI & Giáo dục'
        },
        outputDrill: {
          promptVi: 'Đọc to câu cân bằng góc nhìn về sản phẩm số:',
          targetSentenceEn: 'Great apps strike a balance between cutting-edge features and a user-friendly experience.',
          phonetic: '/ɡreɪt æps straɪk ə ˈbæl.əns bɪˈtwiːn ˌkʌt.ɪŋˈedʒ ˈfiː.tʃərz ænd ə ˌjuː.zərˈfrend.li ɪkˈspɪr.i.əns/',
          tipVi: 'Nhấn rõ STRIKE a BAL-ance và CUT-ting-EDGE.'
        }
      })
    ]
  },

  // ==================== PLANET 5 · IT ENGLISH STATION (6 UNITS) ====================
  {
    id: 'stage-it',
    order: 5,
    code: 'Chặng 5',
    planetKey: 'cyber',
    planetNameVi: 'Trạm Không Gian IT',
    cefr: 'IT B1–B2',
    bandRange: '5.5 → 6.5+',
    targetBand: 6.5,
    estimatedWeeks: '4–5 tuần',
    colorTheme: 'teal',
    sourceStandard: 'Google Technical Writing · Google SRE · Production RFCs',
    titleVi: 'Tiếng Anh Chuyên Ngành IT Thực Chiến',
    subtitleVi: '6 chuyên đề kỹ thuật trọn bộ (72 thuật ngữ + 6 tài liệu đọc gốc): REST API, Git/PR, Postmortem 502, SQL Perf, Security JWT & System Design.',
    goalVi: 'Đọc thẳng tài liệu kỹ thuật gốc không cần dịch từng dòng, review PR sắc gọn và tự tin họp kiến trúc.',
    milestoneSummaryVi: 'Mini-test Trạm IT: Thuật ngữ API/SQL/Security, đọc hiểu Doc kỹ thuật & câu review PR.',
    units: [
      u({
        slug: 'it-api-backend-design',
        order: 1,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 5.1: REST API, Idempotency & Rate Limits',
        subtitleVi: 'Đọc tài liệu API chuẩn Production: Idempotency, HTTP 429, Pagination và Backward Compatibility.',
        outcomeVi: 'Hiểu sâu tài liệu REST API và trình bày rõ ràng các quy ước thiết kế endpoint.',
        sourceStandard: 'Google API Design Guide · Stripe API Docs',
        vocabDeckTitle: '[IT] REST API & Thiết kế Backend (API Design)',
        grammarSlug: 'modals-deduction-probability',
        inputType: 'it_doc',
        itDocSlug: 'rest-api-idempotency-rate-limits',
        chatPreset: {
          customTopic: 'Thảo luận thiết kế REST API thanh toán có Idempotency và Rate Limiting',
          customLevel: 'B2',
          customPersona: 'Staff Backend Engineer',
          customContext: 'Bạn giải thích vì sao API thanh toán cần idempotency key và trả 429 khi vượt hạn mức.',
          labelVi: 'Nhập vai thiết kế REST API cùng Staff Engineer'
        },
        outputDrill: {
          promptVi: 'Đọc to câu giải thích thiết kế API chuẩn kỹ sư Backend:',
          targetSentenceEn: 'Adding an idempotency key guarantees network retries will never create duplicate orders.',
          phonetic: '/ˈæd.ɪŋ ən ˌaɪ.demˈpoʊ.tən.si kiː ˌɡær.ənˈtiːz ˈnet.wɜːrk ˈriː.traɪz wɪl ˈnev.ər kriˈeɪt ˈduː.plɪ.kət ˈɔːr.dərz/',
          tipVi: 'Phát âm rõ i-dem-PO-ten-cy (âm 3) và DU-pli-cate.'
        }
      }),
      u({
        slug: 'it-git-pr-code-review',
        order: 2,
        cefr: 'B1–B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 5.2: Git Workflow & Góp ý Pull Request',
        subtitleVi: 'Viết mô tả PR mạch lạc, dùng Nit/LGTM tinh tế và phát hiện edge cases.',
        outcomeVi: 'Góp ý code review mang tính xây dựng, tránh gây căng thẳng khi làm việc nhóm quốc tế.',
        sourceStandard: 'Google Engineering Practices · Code Review Guide',
        vocabDeckTitle: '[IT] Git, Pull Request & Code Review',
        grammarSlug: 'modals-obligation-advice',
        inputType: 'it_doc',
        itDocSlug: 'git-pr-review-guidelines',
        chatPreset: {
          customTopic: 'Review Pull Request và góp ý xử lý edge case lịch sự với đồng nghiệp',
          customLevel: 'B2',
          customPersona: 'Frontend/Backend Developer vừa mở PR mới',
          customContext: 'Bạn góp ý một edge case mảng rỗng, nhắc tách hardcoded config sang .env và duyệt LGTM.',
          labelVi: 'Nhập vai buổi Code Review Pull Request'
        },
        outputDrill: {
          promptVi: 'Đọc to câu góp ý Pull Request cực lịch sự chuẩn Google:',
          targetSentenceEn: 'Nit: consider moving this hardcoded port into an environment variable to handle edge cases.',
          phonetic: '/nɪt kənˈsɪd.ər ˈmuː.vɪŋ ðɪs ˌhɑːrdˈkoʊ.dɪd pɔːrt ˈɪn.tuː ən ɪnˈvaɪ.rən.mənt ˈver.i.ə.bəl/',
          tipVi: 'Mở đầu bằng "Nit: consider + V-ing" tạo thiện cảm rất lớn.'
        }
      }),
      u({
        slug: 'it-incident-postmortem',
        order: 3,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 5.3: Sự cố Production, 502 & Postmortem',
        subtitleVi: 'Điều tra lỗi 502 Bad Gateway, quyết định rollback và viết Blameless Postmortem.',
        outcomeVi: 'Báo cáo sự cố Production gãy gọn: tác động, nguyên nhân gốc và biện pháp phòng ngừa.',
        sourceStandard: 'Google SRE Workbook · Blameless Postmortem',
        vocabDeckTitle: '[IT] Xử lý sự cố & Incident Postmortem',
        grammarSlug: 'passive-voice',
        inputType: 'it_doc',
        itDocSlug: 'incident-postmortem-502-gateway',
        chatPreset: {
          customTopic: 'Họp Postmortem xử lý sự cố 502 Bad Gateway và xung đột cổng trên IIS',
          customLevel: 'B2',
          customPersona: 'Tech Lead phụ trách hệ thống Production',
          customContext: 'Bạn báo cáo quy trình rollback, tìm lỗi WinNAT port exclusion và cách ngăn tái diễn.',
          labelVi: 'Nhập vai họp Incident Postmortem'
        },
        outputDrill: {
          promptVi: 'Đọc to câu xử lý sự cố chuẩn SRE:',
          targetSentenceEn: 'Let us roll back the deployment first to limit the blast radius, then inspect the error logs.',
          phonetic: '/let ʌs roʊl bæk ðə dɪˈplɔɪ.mənt fɜːrst tu ˈlɪm.ɪt ðə blæst ˈreɪ.di.əs ðen ɪnˈspekt ði ˈer.ər lɔːɡz/',
          tipVi: 'Nhấn rõ ROLL BACK, BLAST RA-di-us và in-SPECT.'
        }
      }),
      u({
        slug: 'it-sql-database-perf',
        order: 4,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 5.4: SQL Server Indexing & Tối ưu hiệu năng DB',
        subtitleVi: 'Đọc Execution Plan, tránh Full Table Scan, diệt lỗi N+1 và viết Idempotent Migration.',
        outcomeVi: 'Đọc hiểu tài liệu Microsoft SQL Server và giải thích phương án tối ưu câu truy vấn chậm.',
        sourceStandard: 'Microsoft SQL Server Docs · Use The Index, Luke',
        vocabDeckTitle: '[IT] Cơ sở dữ liệu & Tối ưu SQL (Database Perf)',
        grammarSlug: 'relative-clauses-and-reduction',
        inputType: 'it_doc',
        itDocSlug: 'sql-indexing-query-optimization',
        chatPreset: {
          customTopic: 'Tối ưu câu truy vấn SQL chậm do thiếu Composite Index',
          customLevel: 'B2',
          customPersona: 'Database Architect review schema của bạn',
          customContext: 'Bạn giải thích Execution Plan bị full table scan và đề xuất thêm composite index + parameterized query.',
          labelVi: 'Nhập vai review hiệu năng SQL Server'
        },
        outputDrill: {
          promptVi: 'Đọc to câu giải thích tối ưu truy vấn SQL:',
          targetSentenceEn: 'Adding a composite index eliminated the full table scan and cut query latency sharply.',
          phonetic: '/ˈæd.ɪŋ ə kəmˈpɑː.zɪt ˈɪn.deks ɪˈlɪm.ə.neɪ.tɪd ðə fʊl ˈteɪ.bəl skæn ænd kʌt ˈkwɪr.i ˈleɪ.tən.si ˈʃɑːrp.li/',
          tipVi: 'Nhấn rõ com-POS-ite IN-dex và e-LIM-i-na-ted.'
        }
      }),
      u({
        slug: 'it-security-oauth-jwt',
        order: 5,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 5.5: Bảo mật Web, HTTPS/TLS, OAuth2 & JWT',
        subtitleVi: 'Token rotation, chứng chỉ SSL trên IIS, tường lửa inbound và nguyên tắc Least Privilege.',
        outcomeVi: 'Đọc nhanh tài liệu bảo mật OWASP/OAuth2 và thảo luận biện pháp bảo vệ API an toàn.',
        sourceStandard: 'OWASP Top 10 · RFC 6749 OAuth 2.0 Security',
        vocabDeckTitle: '[IT] Bảo mật Web, OAuth2 & JWT (Security)',
        grammarSlug: 'reported-speech',
        inputType: 'it_doc',
        itDocSlug: 'oauth2-jwt-security-guide',
        chatPreset: {
          customTopic: 'Review bảo mật JWT, chứng chỉ HTTPS trên IIS và quy tắc tường lửa SQL',
          customLevel: 'B2',
          customPersona: 'Security Engineer thực hiện Audit trước Go-Live',
          customContext: 'Bạn trình bày cách dùng reverse proxy giấu port nội bộ, bcrypt hash mật khẩu và least privilege.',
          labelVi: 'Nhập vai buổi Security Audit trước Go-Live'
        },
        outputDrill: {
          promptVi: 'Đọc to câu trình bày giải pháp bảo mật chuẩn chuyên gia:',
          targetSentenceEn: 'Short-lived access tokens and refresh token rotation reduce risk if a credential is compromised.',
          phonetic: '/ʃɔːrt lɪvd ˈæk.ses ˈtoʊ.kənz ænd rɪˈfreʃ ˈtoʊ.kən roʊˈteɪ.ʃən rɪˈduːs rɪsk ɪf ə krəˈden.ʃəl ɪz ˈkɑːm.prə.maɪzd/',
          tipVi: 'Nhấn rõ ro-TA-tion và COM-pro-mised.'
        }
      }),
      u({
        slug: 'it-architecture-caching',
        order: 6,
        cefr: 'B2',
        estimatedMinutes: 25,
        titleVi: 'Unit 5.6: Kiến trúc Hệ thống, Caching & Event-Driven',
        subtitleVi: 'Cache invalidation, xử lý bất đồng bộ, mở rộng ngang và phân tích Trade-offs trong RFC.',
        outcomeVi: 'Tự tin đọc Design RFC và trình bày trade-off kiến trúc trong buổi Design Review.',
        sourceStandard: 'Designing Data-Intensive Applications · Architecture RFCs',
        vocabDeckTitle: '[IT] Kiến trúc Hệ thống, Caching & Event-Driven',
        grammarSlug: 'conditionals-0-1-2',
        inputType: 'it_doc',
        itDocSlug: 'caching-event-driven-rfc',
        chatPreset: {
          customTopic: 'Bảo vệ bản thiết kế RFC về Caching và Stateless Horizontal Scaling',
          customLevel: 'B2',
          customPersona: 'Solutions Architect đặt câu hỏi về trade-offs',
          customContext: 'Bạn trình bày ưu nhược điểm giữa cache hit ratio và cache invalidation cho hệ thống nhiều người dùng.',
          labelVi: 'Nhập vai buổi Architecture Design Review'
        },
        outputDrill: {
          promptVi: 'Đọc to câu nêu đánh đổi kiến trúc chuẩn Senior:',
          targetSentenceEn: 'Every architectural choice involves a trade-off between simplicity, throughput, and low latency.',
          phonetic: '/ˈev.ri ˌɑːr.kəˈtek.tʃər.əl tʃɔɪs ɪnˈvɑːlvz ə ˈtreɪd.ɔːf bɪˈtwiːn sɪmˈplɪs.ə.ti ˈθruː.pʊt ænd loʊ ˈleɪ.tən.si/',
          tipVi: 'Phát âm chắc cụm TRADE-off, THROUG-put và LA-ten-cy.'
        }
      })
    ]
  },

  // ==================== PLANET 6 · C1 (6 UNITS) ====================
  {
    id: 'stage-c1',
    order: 6,
    code: 'Chặng 6',
    planetKey: 'apex',
    planetNameVi: 'Thiên Hà Đỉnh Cao',
    cefr: 'C1',
    bandRange: '6.5 → 7.5+',
    targetBand: 7.5,
    estimatedWeeks: '6–8 tuần',
    colorTheme: 'indigo',
    sourceStandard: 'Oxford 5000 C1 · Cambridge English File Advanced',
    titleVi: 'Thuyết Phục, Đàm Phán & Tầm Nhìn Cấp Cao',
    subtitleVi: 'Đẳng cấp chuyên gia & Band 7.5+: 6 chủ đề C1 (72 cụm Oxford 5000 C1) — ngoại giao sắc sảo, đàm phán, lãnh đạo, phản biện, chiến lược & diễn thuyết.',
    goalVi: 'Làm chủ sắc thái ngôn ngữ tinh tế, cấu trúc đảo ngữ/giả định cao cấp và thuyết phục lãnh đạo/đối tác.',
    milestoneSummaryVi: 'Mini-test Thiên Hà C1: Từ vựng đàm phán/chiến lược, Conditional 3 & Wish, Future Perfect.',
    units: [
      u({
        slug: 'c1-persuasion-nuance',
        order: 1,
        cefr: 'C1',
        estimatedMinutes: 25,
        titleVi: 'Unit 6.1: Thuyết phục tinh tế & Ngôn ngữ ngoại giao',
        subtitleVi: 'Xây lập luận khó bác bỏ, dùng sắc thái mềm mỏng và đảo ngữ Điều kiện loại 3.',
        outcomeVi: 'Đưa ra phản biện gai góc một cách ngoại giao và thuyết phục đối phương tự nguyện đồng thuận.',
        sourceStandard: 'Oxford 5000 C1 · English File Advanced 5B',
        vocabDeckTitle: '[C1] Giao tiếp sắc sảo & Thuyết phục (Persuasion & Nuance)',
        grammarSlug: 'conditional-3-and-wish',
        listeningSlug: 'how-great-leaders-inspire-action',
        chatPreset: {
          customTopic: 'Thuyết phục ban giám đốc đầu tư thời gian nâng chất lượng kiến trúc',
          customLevel: 'C1',
          customPersona: 'VP of Product chú trọng hiệu quả kinh doanh',
          customContext: 'Bạn đưa ra lập luận tinh tế thuyết phục dành 20% sprint trả nợ kỹ thuật để tránh sự cố tốn kém.',
          labelVi: 'Nhập vai thuyết phục lãnh đạo duyệt đề xuất'
        },
        outputDrill: {
          promptVi: 'Đọc to câu đảo ngữ loại 3 tạo ấn tượng C1 sắc nét:',
          targetSentenceEn: 'Had we addressed that subtle bottleneck earlier, we would have avoided the costly outage.',
          phonetic: '/hæd wi əˈdrest ðæt ˈsʌt.əl ˈbɑː.təl.nek ˈɜːr.li.ər wi wʊd hæv əˈvɔɪ.dɪd ðə ˈkɔːst.li ˈaʊ.tɪdʒ/',
          tipVi: 'Chữ "b" trong subtle bị câm (/ˈsʌt.əl/); nhấn mạnh HAD we.'
        }
      }),
      u({
        slug: 'c1-negotiation-strategy',
        order: 2,
        cefr: 'C1',
        estimatedMinutes: 25,
        titleVi: 'Unit 6.2: Đàm phán chiến lược & Thỏa thuận Win-Win',
        subtitleVi: 'Tìm điểm chung, nhượng bộ thông minh, chốt lộ trình cuốn chiếu và dùng Future Perfect.',
        outcomeVi: 'Đàm phán phạm vi, ngân sách hay hợp đồng win-win giữ vững ranh giới không nhân nhượng.',
        sourceStandard: 'Oxford 5000 C1 · English File Advanced 6A',
        vocabDeckTitle: '[C1] Tư duy, Đàm phán & Phản xạ nâng cao (Advanced Work & Life)',
        grammarSlug: 'future-perfect',
        listeningSlug: 'ten-ways-better-conversation',
        chatPreset: {
          customTopic: 'Đàm phán mốc bàn giao cuốn chiếu (phased rollout) với đối tác chiến lược',
          customLevel: 'C1',
          customPersona: 'Giám đốc đối tác thương mại sắc bén',
          customContext: 'Đối tác đòi rút ngắn 2 tuần; bạn đề xuất nhượng bộ gặp nhau ở giữa bằng cách giao bản lõi trước.',
          labelVi: 'Nhập vai đàm phán mốc bàn giao win-win'
        },
        outputDrill: {
          promptVi: 'Đọc to câu chốt mốc cam kết bằng Tương lai hoàn thành:',
          targetSentenceEn: 'By the end of this quarter, we will have rolled out a mutually beneficial phased release.',
          phonetic: '/baɪ ði end əv ðɪs ˈkwɔːr.tər wi wɪl hæv roʊld aʊt ə ˈmjuː.tʃu.ə.li ˌben.əˈfɪʃ.əl feɪzd rɪˈliːs/',
          tipVi: 'Cặp chuẩn C1: "By the end of..." + "will have + V3".'
        }
      }),
      u({
        slug: 'c1-leadership-alignment',
        order: 3,
        cefr: 'C1',
        estimatedMinutes: 25,
        titleVi: 'Unit 6.3: Lãnh đạo, Trao quyền & Gắn kết đội ngũ',
        subtitleVi: 'Xây an toàn tâm lý, góp ý thẳng thắn và dùng Future Continuous diễn tả kế hoạch song song.',
        outcomeVi: 'Dẫn dắt nhóm kỹ thuật/sản phẩm phối hợp liên phòng ban mà vẫn giữ tinh thần cao.',
        sourceStandard: 'Oxford 5000 C1 · Harvard Business Communication',
        vocabDeckTitle: '[C1] Lãnh đạo & Gắn kết tổ chức (Leadership & Alignment)',
        grammarSlug: 'future-continuous',
        listeningSlug: 'how-to-speak-so-people-listen',
        chatPreset: {
          customTopic: 'Họp 1-on-1 góp ý thẳng thắn và trao quyền chủ động cho thành viên nhóm',
          customLevel: 'C1',
          customPersona: 'Kỹ sư tiềm năng đang hơi thiếu tự tin nhận dự án lớn',
          customContext: 'Bạn tạo không gian an toàn tâm lý, chia sẻ north star và trao quyền để bạn ấy dẫn dắt module mới.',
          labelVi: 'Nhập vai buổi Coaching lãnh đạo 1-on-1'
        },
        outputDrill: {
          promptVi: 'Đọc to câu dẫn dắt đội ngũ chuẩn phong thái Leader:',
          targetSentenceEn: 'Next quarter, our cross-functional teams will be aligning closely around one clear north star.',
          phonetic: '/nekst ˈkwɔːr.tər ˈaʊ.ər krɔːs ˈfʌŋk.ʃən.əl tiːmz wɪl bi əˈlaɪ.nɪŋ ˈkloʊs.li əˈraʊnd wʌn klɪr nɔːrθ stɑːr/',
          tipVi: 'aligning đọc /əˈlaɪ.nɪŋ/ (chữ g câm).'
        }
      }),
      u({
        slug: 'c1-critical-thinking',
        order: 4,
        cefr: 'C1',
        estimatedMinutes: 25,
        titleVi: 'Unit 6.4: Tư duy phản biện & Lập luận khoa học',
        subtitleVi: 'Kiểm chứng giả định, nhận diện thiên kiến và dùng Quá khứ hoàn thành tiếp diễn.',
        outcomeVi: 'Đánh giá lập luận sắc bén, phân biệt tương quan – nhân quả và phản biện có dẫn chứng.',
        sourceStandard: 'Oxford 5000 C1 · IELTS Band 7.5+ Academic Skills',
        vocabDeckTitle: '[C1] Tư duy phản biện & Học thuật (Critical Thinking)',
        grammarSlug: 'past-perfect-continuous',
        listeningSlug: 'inside-mind-master-procrastinator',
        chatPreset: {
          customTopic: 'Phản biện một giả định sản phẩm bằng phương pháp dựa trên bằng chứng',
          customLevel: 'C1',
          customPersona: 'Nhà nghiên cứu UX tranh luận về tải nhận thức',
          customContext: 'Bạn chỉ ra thiên kiến xác nhận và giải thích vì sao giảm cognitive load giúp người học bền bỉ hơn.',
          labelVi: 'Nhập vai tranh biện tư duy phản biện'
        },
        outputDrill: {
          promptVi: 'Đọc to câu phân tích phản biện chuẩn C1:',
          targetSentenceEn: 'We had been testing old assumptions for months before an evidence-based approach shed light on the gap.',
          phonetic: '/wi hæd bɪn ˈtes.tɪŋ oʊld əˈsʌmp.ʃənz fɔːr mʌnθs bɪˈfɔːr ən ˈev.ə.dəns beɪst əˈproʊtʃ ʃed laɪt ɑːn ðə ɡæp/',
          tipVi: 'Giữ nhịp vững, nhấn vào a-SUMP-tions và EV-i-dence-BASED.'
        }
      }),
      u({
        slug: 'c1-product-strategy',
        order: 5,
        cefr: 'C1',
        estimatedMinutes: 25,
        titleVi: 'Unit 6.5: Chiến lược Sản phẩm, Bản sắc & ROI',
        subtitleVi: 'Xây bản sắc thương hiệu khác biệt, tối ưu retention và dùng Future Perfect Continuous.',
        outcomeVi: 'Trình bày chiến lược sản phẩm, giá trị cốt lõi và tăng trưởng bền vững như một Founder.',
        sourceStandard: 'Oxford 5000 C1 · Product & Business Strategy',
        vocabDeckTitle: '[C1] Chiến lược Kinh doanh & Sản phẩm (Strategy & ROI)',
        grammarSlug: 'future-perfect-continuous',
        listeningSlug: 'how-to-make-stress-your-friend',
        chatPreset: {
          customTopic: 'Trình bày bản sắc thương hiệu và chiến lược giữ chân người dùng cho nhà đầu tư',
          customLevel: 'C1',
          customPersona: 'Cố vấn sản phẩm & Nhà đầu tư Thiên thần',
          customContext: 'Bạn giải thích lợi thế cạnh tranh, frictionless onboarding và cách tối ưu ROI học tập.',
          labelVi: 'Nhập vai Pitching chiến lược sản phẩm'
        },
        outputDrill: {
          promptVi: 'Đọc to câu tầm nhìn chiến lược sản phẩm:',
          targetSentenceEn: 'A distinctive brand identity and frictionless onboarding give our product a lasting competitive edge.',
          phonetic: '/ə dɪˈstɪŋk.tɪv brænd aɪˈden.tə.ti ænd ˈfrɪk.ʃən.ləs ˈɑːn.bɔːr.dɪŋ ɡɪv ˈaʊ.ər ˈprɑː.dʌkt ə ˈlæs.tɪŋ kəmˈpet.ə.tɪv edʒ/',
          tipVi: 'Nhấn rõ dis-TINC-tive, FRIC-tion-less và com-PET-i-tive EDGE.'
        }
      }),
      u({
        slug: 'c1-executive-storytelling',
        order: 6,
        cefr: 'C1',
        estimatedMinutes: 25,
        titleVi: 'Unit 6.6: Diễn thuyết, Kể chuyện tầm nhìn & Tác động',
        subtitleVi: 'Làm chủ khán phòng, cắt nhiễu, kết nối bức tranh lớn và liên kết diễn ngôn C1.',
        outcomeVi: 'Tự tin thuyết trình tầm nhìn hoặc phỏng vấn vòng cuối CTO hoàn toàn bằng tiếng Anh sắc sảo.',
        sourceStandard: 'Oxford 5000 C1 · Executive Presence & Storytelling',
        vocabDeckTitle: '[C1] Diễn thuyết & Tầm nhìn cấp cao (Executive Presence)',
        grammarSlug: 'connectors-contrast-reason',
        listeningSlug: 'what-makes-a-good-life',
        chatPreset: {
          customTopic: 'Phỏng vấn vòng cuối vị trí Tech Lead / Giám đốc kỹ thuật với CTO',
          customLevel: 'C1',
          customPersona: 'CTO sắc sảo đánh giá tầm nhìn chiến lược',
          customContext: 'Bạn kể lại hành trình xây sản phẩm từ con số 0, kết nối kỹ thuật với giá trị người dùng.',
          labelVi: 'Nhập vai phỏng vấn vòng cuối với CTO'
        },
        outputDrill: {
          promptVi: 'Đọc to câu diễn thuyết chốt chặng C1 đầy uy lực:',
          targetSentenceEn: 'Great leaders cut through the noise, anchor one clear message, and drive meaningful impact.',
          phonetic: '/ɡreɪt ˈliː.dərz kʌt θruː ðə nɔɪz ˈæŋ.kər wʌn klɪr ˈmes.ɪdʒ ænd draɪv ˈmiː.nɪŋ.fəl ˈɪm.pækt/',
          tipVi: 'Dừng 0.5 giây giữa 3 vế song song để tạo nhịp diễn thuyết cực cuốn.'
        }
      })
    ]
  }
];
