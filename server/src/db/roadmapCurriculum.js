import { ROADMAP_STAGES } from './roadmapStagesSeed.js';
export { ROADMAP_STAGES };

/**
 * Mochi IELTS-Style Adaptive Learning Curriculum
 * 6 Progressive Stages (A1 -> A2 -> B1 -> B2 -> IT English -> C1) x 3 Units = 18 Sequential Units
 * + 4-Skill Placement Diagnostic Test (12 Qs) + 6 Stage Milestone Mini-Tests (8 Qs each)
 *
 * IMPORTANT: Never use console.log inside server/src/db/* (shared with stdio MCP server).
 */

export const TARGET_GOAL_PRESETS = [
  {
    id: 'a2_survival',
    targetLevel: 'A2',
    targetBand: 4.5,
    focusTrack: 'general',
    labelVi: 'Giao tiếp đời sống vững (A2 · Band 4.5)',
    descVi: 'Tự tin nghe nói hàng ngày, gọi món, đi lại, kể chuyện đơn giản không bị ngập ngừng.'
  },
  {
    id: 'b1_confident',
    targetLevel: 'B1',
    targetBand: 5.5,
    focusTrack: 'general',
    labelVi: 'Tự tin giao tiếp & công việc (B1 · Band 5.5)',
    descVi: 'Phản xạ trôi chảy các chủ đề đời sống, họp hành cơ bản và nghe hiểu video tiếng Anh.'
  },
  {
    id: 'b2_workplace',
    targetLevel: 'B2',
    targetBand: 6.5,
    focusTrack: 'workplace',
    labelVi: 'Công sở chuyên nghiệp & IELTS 6.5 (B2 · Band 6.5)',
    descVi: 'Trình bày quan điểm sắc bén, giải quyết sự cố với khách hàng và đọc viết mạch lạc.'
  },
  {
    id: 'it_pro',
    targetLevel: 'B2',
    targetBand: 6.5,
    focusTrack: 'it_english',
    labelVi: 'Tiếng Anh Chuyên ngành IT thực chiến (B1–B2 · IT Pro)',
    descVi: 'Đọc nhanh API Docs/RFC, review PR, họp Daily Standup và viết Incident Postmortem chuẩn.'
  },
  {
    id: 'c1_mastery',
    targetLevel: 'C1',
    targetBand: 7.5,
    focusTrack: 'workplace',
    labelVi: 'Thành thạo & Đàm phán cấp cao (C1 · Band 7.5+)',
    descVi: 'Thuyết phục tinh tế, đàm phán linh hoạt và sử dụng sắc thái ngôn ngữ tự nhiên.'
  }
];

export function getAllRoadmapUnits() {
  const list = [];
  for (const stage of ROADMAP_STAGES) {
    for (const unit of stage.units) {
      list.push({
        ...unit,
        stageId: stage.id,
        stageCode: stage.code,
        stageTitleVi: stage.titleVi,
        stageCefr: stage.cefr,
        stageOrder: stage.order
      });
    }
  }
  return list;
}

export function findRoadmapStage(stageId) {
  return ROADMAP_STAGES.find((s) => s.id === stageId) || null;
}

export function findRoadmapUnit(unitSlug) {
  for (const stage of ROADMAP_STAGES) {
    const found = stage.units.find((u) => u.slug === unitSlug);
    if (found) {
      return { stage, unit: found };
    }
  }
  return null;
}

/**
 * 4-Skill Placement Diagnostic Test (12 Questions ~ 5 minutes)
 * Skills: vocab (4), grammar (4), listening (2), speaking (2)
 */
export const PLACEMENT_TEST_QUESTIONS = [
  // ---- VOCABULARY (4 items: A1 -> B2) ----
  {
    id: 'pl-v1',
    skill: 'vocab',
    level: 'A1',
    weight: 1,
    mode: 'mcq',
    promptVi: 'Chọn cụm từ tự nhiên nhất để nói "uống nhanh một tách cà phê trước khi đi làm":',
    promptEn: 'I usually ___ a quick coffee before heading to the office.',
    options: ['grab', 'do', 'say', 'build'],
    correctIndex: 0,
    explanationVi: 'Người bản xứ luôn dùng collocation "grab a coffee / grab breakfast" (lấy/uống nhanh) thay vì "do coffee".'
  },
  {
    id: 'pl-v2',
    skill: 'vocab',
    level: 'A2',
    weight: 1.2,
    mode: 'mcq',
    promptVi: 'Bạn đang bị kẹt xe và muốn báo cho bạn biết. Cụm nào đúng nhất?',
    promptEn: 'Sorry I am late — I got ___ in heavy traffic on the way here.',
    options: ['closed', 'stuck', 'broken', 'dropped'],
    correctIndex: 1,
    explanationVi: '"get stuck in traffic" là cụm cố định diễn tả tình trạng bị kẹt cứng trong dòng xe.'
  },
  {
    id: 'pl-v3',
    skill: 'vocab',
    level: 'B1',
    weight: 1.4,
    mode: 'mcq',
    promptVi: 'Trong công việc, "hoàn tất nốt phần việc trước khi nghỉ" dùng phrasal verb nào?',
    promptEn: 'Let me ___ this report and send it over before 5 PM.',
    options: ['wrap up', 'turn down', 'look after', 'give away'],
    correctIndex: 0,
    explanationVi: '"wrap up" = hoàn tất, gói gọn một công việc hay cuộc họp.'
  },
  {
    id: 'pl-v4',
    skill: 'vocab',
    level: 'B2',
    weight: 1.6,
    mode: 'mcq',
    promptVi: 'Khi tìm ra nguyên nhân gốc rễ của sự cố hệ thống, cụm chuyên nghiệp nhất là:',
    promptEn: 'Our team ran diagnostics to identify the ___ of the outage.',
    options: ['bottom tree', 'root cause', 'start reason', 'deep result'],
    correctIndex: 1,
    explanationVi: '"root cause" = nguyên nhân gốc rễ (thuật ngữ cực phổ biến trong công việc & IT).'
  },

  // ---- GRAMMAR (4 items: A1 -> B2) ----
  {
    id: 'pl-g1',
    skill: 'grammar',
    level: 'A1',
    weight: 1,
    mode: 'mcq',
    promptVi: 'Chọn câu có trật tự từ và chia động từ đúng chuẩn tiếng Anh:',
    promptEn: 'Which sentence is grammatically correct?',
    options: [
      'She go to the gym every morning.',
      'She goes to the gym every morning.',
      'She every morning goes to the gym.',
      'She going to the gym every morning.'
    ],
    correctIndex: 1,
    explanationVi: 'Chủ ngữ ngôi 3 số ít "She" ở Hiện tại đơn phải chia "goes", và trạng từ thời gian "every morning" đặt cuối câu.'
  },
  {
    id: 'pl-g2',
    skill: 'grammar',
    level: 'A2',
    weight: 1.2,
    mode: 'mcq',
    promptVi: 'Chọn giới từ đúng cho ngày trong tuần và giờ cụ thể:',
    promptEn: 'The meeting starts ___ 9:30 AM ___ Monday.',
    options: ['in / at', 'on / in', 'at / on', 'at / in'],
    correctIndex: 2,
    explanationVi: 'Quy tắc vàng giới từ: AT + giờ cụ thể (at 9:30 AM), ON + ngày/thứ (on Monday), IN + tháng/năm/buổi.'
  },
  {
    id: 'pl-g3',
    skill: 'grammar',
    level: 'B1',
    weight: 1.4,
    mode: 'mcq',
    promptVi: 'Chọn đáp án đúng phân biệt Quá khứ đơn và Hiện tại hoàn thành:',
    promptEn: 'I ___ in this company for three years, and I really enjoy working here.',
    options: ['worked', 'have worked', 'am working', 'work'],
    correctIndex: 1,
    explanationVi: 'Hành động bắt đầu trong quá khứ và VẪN kéo dài đến hiện tại ("for three years" + still enjoy) dùng Hiện tại hoàn thành: "have worked".'
  },
  {
    id: 'pl-g4',
    skill: 'grammar',
    level: 'B2',
    weight: 1.6,
    mode: 'mcq',
    promptVi: 'Chọn câu diễn đạt mối quan hệ tương phản đúng ngữ pháp:',
    promptEn: '___ the tight deadline, the team delivered the update without major bugs.',
    options: ['Although', 'Despite', 'Because', 'Whereas'],
    correctIndex: 1,
    explanationVi: 'Sau "Despite" là cụm danh từ ("the tight deadline"); còn "Although" phải đi với cả mệnh đề (S + V).'
  },

  // ---- LISTENING (2 audio items: A2 & B1 played via /api/tts) ----
  {
    id: 'pl-l1',
    skill: 'listening',
    level: 'A2',
    weight: 1.2,
    mode: 'listening_mcq',
    promptVi: 'Bấm loa nghe đoạn thoại ngắn và chọn ý đúng nhất:',
    audioText:
      'Hi Minh, I am running about fifteen minutes late because of the rain. Could we move our coffee chat from three o clock to three fifteen?',
    promptEn: 'What time does the speaker want to meet now?',
    options: ['At 3:00 PM', 'At 3:15 PM', 'At 3:30 PM', 'Tomorrow morning'],
    correctIndex: 1,
    explanationVi: 'Người nói báo trễ 15 phút vì mưa và đề nghị dời cuộc hẹn từ 3:00 sang 3:15 ("move our coffee chat from three o\'clock to three fifteen").'
  },
  {
    id: 'pl-l2',
    skill: 'listening',
    level: 'B1',
    weight: 1.5,
    mode: 'listening_mcq',
    promptVi: 'Nghe thông báo công việc sau và chọn hành động cần làm:',
    audioText:
      'Quick heads up everyone. The database upgrade has been moved to Saturday night, so please make sure all pull requests are merged before Friday afternoon.',
    promptEn: 'What should the team finish before Friday afternoon?',
    options: [
      'Upgrade the database immediately',
      'Cancel all Saturday meetings',
      'Merge all pull requests',
      'Write a new user manual'
    ],
    correctIndex: 2,
    explanationVi: 'Thông báo nhắc cả nhóm đảm bảo "all pull requests are merged before Friday afternoon" trước đợt nâng cấp DB tối thứ Bảy.'
  },

  // ---- SPEAKING / OUTPUT (2 items: A2 & B1 read-aloud / pronunciation check) ----
  {
    id: 'pl-s1',
    skill: 'speaking',
    level: 'A2',
    weight: 1.2,
    mode: 'speak_aloud',
    promptVi: 'Bấm Micro đọc to câu giao tiếp sau (hoặc gõ bằng nút Mic bàn phím trên iPhone):',
    targetSentenceEn: 'Could I have an iced coffee with less sugar please',
    displaySentenceEn: 'Could I have an iced coffee with less sugar, please?',
    phonetic: '/kʊd aɪ hæv ən aɪst ˈkɔː.fi wɪð les ˈʃʊɡ.ər pliːz/',
    explanationVi: 'Kiểm tra khả năng phát âm rõ từ khóa (iced coffee, less sugar) và nhịp điệu câu yêu cầu lịch sự A2.'
  },
  {
    id: 'pl-s2',
    skill: 'speaking',
    level: 'B1',
    weight: 1.5,
    mode: 'speak_aloud',
    promptVi: 'Đọc to câu cập nhật công việc sau với tốc độ tự nhiên:',
    targetSentenceEn: 'I will finish the report and send it to you before Friday',
    displaySentenceEn: 'I will finish the report and send it to you before Friday.',
    phonetic: '/aɪ wɪl ˈfɪn.ɪʃ ðə rɪˈpɔːrt ænd send ɪt tə juː bɪˈfɔːr ˈfraɪ.deɪ/',
    explanationVi: 'Đánh giá độ trôi chảy khi kết nối 2 mệnh đề kế hoạch công việc B1.'
  }
];

/**
 * 6 Stage Milestone Mini-Tests (8 items each: 3 Vocab + 3 Grammar + 1 Listening + 1 Speaking)
 * Pass threshold: >= 70%
 */
export const STAGE_MILESTONE_TESTS = {
  'stage-a1': {
    stageId: 'stage-a1',
    titleVi: 'Mini-Test Chặng 1 (A1 · Band 3.5)',
    subtitleVi: 'Vượt qua 70% để xác nhận vững nền tảng A1 & mở huy hiệu Chặng 1.',
    passThreshold: 70,
    awardLevel: 'A2',
    awardBand: 3.5,
    questions: [
      {
        id: 'm1-v1',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Chọn cụm đúng cho "chuẩn bị sẵn sàng đi làm":',
        promptEn: 'It takes me twenty minutes to ___ for work every morning.',
        options: ['get ready', 'make ready', 'do ready', 'go ready'],
        correctIndex: 0,
        explanationVi: '"get ready (for something)" = chuẩn bị sẵn sàng.'
      },
      {
        id: 'm1-v2',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Bạn muốn mua cà phê mang đi chứ không uống tại quán:',
        promptEn: 'Could I get a medium latte ___, please?',
        options: ['to take out', 'to go', 'for walking', 'by hand'],
        correctIndex: 1,
        explanationVi: '"to go" (Anh-Mỹ) hoặc "takeaway" là cách nói ngắn gọn tự nhiên nhất cho đồ uống mang đi.'
      },
      {
        id: 'm1-v3',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm nào dùng để trả lời lịch sự khi ai đó cảm ơn bạn?',
        promptEn: '— Thank you so much for your help! — ___!',
        options: ['No matter', 'You are welcome', 'Nothing much', 'Never mind'],
        correctIndex: 1,
        explanationVi: '"You\'re welcome!" / "No problem!" là cách đáp lại lời cảm ơn tự nhiên nhất.'
      },
      {
        id: 'm1-g1',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn mạo từ đúng trước danh từ bắt đầu bằng nguyên âm:',
        promptEn: 'He eats ___ apple and drinks ___ cup of tea every morning.',
        options: ['a / a', 'an / a', 'the / an', 'an / the'],
        correctIndex: 1,
        explanationVi: '"apple" bắt đầu bằng nguyên âm /æ/ nên dùng "an"; "cup" bắt đầu bằng phụ âm /k/ nên dùng "a".'
      },
      {
        id: 'm1-g2',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn câu phủ định đúng ở thì Hiện tại đơn:',
        promptEn: 'My brother ___ coffee at night.',
        options: ['not drinks', 'do not drink', 'does not drink', 'does not drinks'],
        correctIndex: 2,
        explanationVi: 'Chủ ngữ số ít dùng "does not + V nguyên mẫu" (does not drink, không thêm s).'
      },
      {
        id: 'm1-g3',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn câu có trật tự từ đúng chuẩn:',
        promptEn: 'Which sentence is in the correct word order?',
        options: [
          'I drink always water after lunch.',
          'I always drink water after lunch.',
          'Always I drink water after lunch.',
          'I drink water always after lunch.'
        ],
        correctIndex: 1,
        explanationVi: 'Trạng từ tần suất (always, usually, often) đứng TRƯỚC động từ thường ("I always drink").'
      },
      {
        id: 'm1-l1',
        skill: 'listening',
        mode: 'listening_mcq',
        promptVi: 'Nghe đoạn gọi món và chọn đúng yêu cầu của khách:',
        audioText: 'Good morning! Can I have one hot green tea and a cheese sandwich, please?',
        promptEn: 'What did the customer order?',
        options: [
          'Iced coffee and a cake',
          'Hot green tea and a cheese sandwich',
          'Orange juice and toast',
          'Two hot green teas'
        ],
        correctIndex: 1,
        explanationVi: 'Khách gọi "one hot green tea and a cheese sandwich".'
      },
      {
        id: 'm1-s1',
        skill: 'speaking',
        mode: 'speak_aloud',
        promptVi: 'Đọc to câu hoàn chỉnh chốt Chặng 1 (A1):',
        targetSentenceEn: 'I usually wake up at seven and study English every evening',
        displaySentenceEn: 'I usually wake up at seven and study English every evening.',
        phonetic: '/aɪ ˈjuː.ʒu.ə.li weɪk ʌp æt ˈsev.ən ænd ˈstʌd.i ˈɪŋ.ɡlɪʃ ˈev.ri ˈiːv.nɪŋ/',
        explanationVi: 'Phát âm rõ các cụm động từ và giữ nhịp đều.'
      }
    ]
  },

  'stage-a2': {
    stageId: 'stage-a2',
    titleVi: 'Mini-Test Chặng 2 (A2 · Band 4.5)',
    subtitleVi: 'Kiểm tra kỹ năng di chuyển, mua sắm, Quá khứ đơn, So sánh và Giới từ.',
    passThreshold: 70,
    awardLevel: 'B1',
    awardBand: 4.5,
    questions: [
      {
        id: 'm2-v1',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Khi muốn kiểm tra xem cửa hàng có cho thử áo không:',
        promptEn: 'Excuse me, can I ___ this shirt in medium?',
        options: ['try on', 'put up', 'take off', 'look into'],
        correctIndex: 0,
        explanationVi: '"try on" = mặc thử quần áo/giày dép.'
      },
      {
        id: 'm2-v2',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Bạn muốn đổi lịch hẹn sang hôm khác:',
        promptEn: 'Something came up — can we ___ our lunch to Thursday?',
        options: ['reschedule', 'remember', 'repair', 'return'],
        correctIndex: 0,
        explanationVi: '"reschedule" = sắp xếp lại lịch hẹn sang thời điểm khác.'
      },
      {
        id: 'm2-v3',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm tự nhiên diễn tả "hợp túi tiền / vừa ngân sách":',
        promptEn: 'This hotel is clean and really ___ my budget.',
        options: ['sits', 'fits', 'puts', 'holds'],
        correctIndex: 1,
        explanationVi: '"fit one\'s budget" = phù hợp với ngân sách.'
      },
      {
        id: 'm2-g1',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn dạng Quá khứ đơn đúng cho động từ bất quy tắc:',
        promptEn: 'Yesterday we ___ to Da Nang and ___ amazing seafood.',
        options: ['fly / eat', 'flew / ate', 'flied / eated', 'flown / eaten'],
        correctIndex: 1,
        explanationVi: 'Quá khứ đơn của fly -> flew, eat -> ate.'
      },
      {
        id: 'm2-g2',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn dạng so sánh hơn đúng của tính từ dài:',
        promptEn: 'Taking the train is ___ than driving during rush hour.',
        options: ['convenienter', 'more convenient', 'most convenient', 'as convenient'],
        correctIndex: 1,
        explanationVi: 'Tính từ 3 âm tiết "convenient" dùng so sánh hơn "more convenient than".'
      },
      {
        id: 'm2-g3',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn giới từ đúng cho tháng và ngày:',
        promptEn: 'My vacation starts ___ July, specifically ___ July 12th.',
        options: ['in / on', 'on / at', 'at / in', 'in / at'],
        correctIndex: 0,
        explanationVi: 'IN + tháng (in July), ON + ngày cụ thể (on July 12th).'
      },
      {
        id: 'm2-l1',
        skill: 'listening',
        mode: 'listening_mcq',
        promptVi: 'Nghe đoạn thoại tại quầy lễ tân khách sạn:',
        audioText: 'Welcome! Your room is on the fourth floor. Breakfast is served from seven to ten AM right next to the lobby.',
        promptEn: 'Where is breakfast served?',
        options: [
          'On the fourth floor',
          'Next to the lobby',
          'In the guest room',
          'At a cafe across the street'
        ],
        correctIndex: 1,
        explanationVi: 'Lễ tân nói "Breakfast is served from seven to ten AM right next to the lobby".'
      },
      {
        id: 'm2-s1',
        skill: 'speaking',
        mode: 'speak_aloud',
        promptVi: 'Đọc to câu xử lý tình huống chốt Chặng 2 (A2):',
        targetSentenceEn: 'I am stuck in traffic so can we meet twenty minutes later',
        displaySentenceEn: 'I am stuck in traffic, so can we meet twenty minutes later?',
        phonetic: '/aɪ æm stʌk ɪn ˈtræf.ɪk soʊ kæn wi miːt ˈtwen.ti ˈmɪn.ɪts ˈleɪ.tər/',
        explanationVi: 'Phát âm rõ ràng cụm "stuck in traffic" và ngữ điệu hỏi lịch sự.'
      }
    ]
  },

  'stage-b1': {
    stageId: 'stage-b1',
    titleVi: 'Mini-Test Chặng 3 (B1 · Band 5.5)',
    subtitleVi: 'Kiểm tra từ vựng thói quen/công sở, Present Perfect, Gerund/Infinitive & Modals.',
    passThreshold: 70,
    awardLevel: 'B1',
    awardBand: 5.5,
    questions: [
      {
        id: 'm3-v1',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm diễn tả "duy trì sự đều đặn, không bỏ cuộc":',
        promptEn: 'Studying 20 minutes daily helps you ___ even when busy.',
        options: ['stay consistent', 'stay heavy', 'make loud', 'do regular'],
        correctIndex: 0,
        explanationVi: '"stay consistent" = duy trì sự đều đặn, kiên trì.'
      },
      {
        id: 'm3-v2',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Trong công việc, cụm nào nghĩa là "bị kiệt sức vì làm quá tải"?',
        promptEn: 'If you keep working weekends, you are going to ___.',
        options: ['burn out', 'break in', 'turn on', 'carry out'],
        correctIndex: 0,
        explanationVi: '"burn out" = kiệt sức về thể chất lẫn tinh thần do quá tải.'
      },
      {
        id: 'm3-v3',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Khi muốn "cập nhật nhanh cho đồng nghiệp biết tình hình":',
        promptEn: 'Let me ___ you in the loop once the client replies.',
        options: ['keep', 'hold', 'stay', 'do'],
        correctIndex: 0,
        explanationVi: '"keep someone in the loop" = cập nhật thông tin thường xuyên cho ai đó.'
      },
      {
        id: 'm3-g1',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn đúng dạng V-ing hay to-V sau động từ "avoid":',
        promptEn: 'To focus better, I avoid ___ social media during work hours.',
        options: ['check', 'to check', 'checking', 'checked'],
        correctIndex: 2,
        explanationVi: 'Động từ "avoid" luôn đi với V-ing (Gerund): avoid checking.'
      },
      {
        id: 'm3-g2',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn thì đúng với dấu hiệu "since last year":',
        promptEn: 'Our team ___ using this workflow since last year.',
        options: ['started', 'has been', 'is', 'was'],
        correctIndex: 1,
        explanationVi: '"has been using ... since last year" (Present Perfect Continuous) nhấn mạnh hành động liên tục từ năm ngoái tới nay.'
      },
      {
        id: 'm3-g3',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn động từ khuyết thiếu phù hợp để đưa ra lời khuyên nhẹ nhàng:',
        promptEn: 'You look exhausted — you ___ get some rest tonight.',
        options: ['should', 'must not', 'might not', 'can not'],
        correctIndex: 0,
        explanationVi: '"should + V" dùng để đưa lời khuyên thân thiện, hợp lý.'
      },
      {
        id: 'm3-l1',
        skill: 'listening',
        mode: 'listening_mcq',
        promptVi: 'Nghe phần báo cáo Daily Standup và chọn ý đúng:',
        audioText: 'Yesterday I fixed the payment validation bug. Today I am writing unit tests, and I have no blockers at the moment.',
        promptEn: 'What is the developer doing today?',
        options: [
          'Fixing a payment bug',
          'Writing unit tests',
          'Waiting for a blocked teammate',
          'Deploying to production'
        ],
        correctIndex: 1,
        explanationVi: 'Người nói nêu rõ "Today I am writing unit tests, and I have no blockers".'
      },
      {
        id: 'm3-s1',
        skill: 'speaking',
        mode: 'speak_aloud',
        promptVi: 'Đọc to câu báo cáo công việc chốt Chặng 3 (B1):',
        targetSentenceEn: 'I have finished the main task and I will share an update before noon',
        displaySentenceEn: 'I have finished the main task and I will share an update before noon.',
        phonetic: '/aɪ hæv ˈfɪn.ɪʃt ðə meɪn tæsk ænd aɪ wɪl ʃer ən ˈʌp.deɪt bɪˈfɔːr nuːn/',
        explanationVi: 'Phát âm chắc chắn cấu trúc Present Perfect + Future plan.'
      }
    ]
  },

  'stage-b2': {
    stageId: 'stage-b2',
    titleVi: 'Mini-Test Chặng 4 (B2 · Band 6.5)',
    subtitleVi: 'Kiểm tra giải quyết sự cố, phản biện lịch sự, Conditionals, Connectors & Passive.',
    passThreshold: 70,
    awardLevel: 'B2',
    awardBand: 6.5,
    questions: [
      {
        id: 'm4-v1',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm từ chuyên nghiệp để nói "tìm ra giải pháp tạm thời trước khi sửa triệt để":',
        promptEn: 'We implemented a temporary ___ while investigating the deeper issue.',
        options: ['workaround', 'walkthrough', 'breakthrough', 'turnover'],
        correctIndex: 0,
        explanationVi: '"workaround" = giải pháp tạm thời để hệ thống vẫn chạy trong lúc chờ bản sửa vĩnh viễn.'
      },
      {
        id: 'm4-v2',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cách nói lịch sự khi bạn muốn nêu góc nhìn khác trong cuộc họp:',
        promptEn: 'I see your point; ___, I think we should consider the long-term cost.',
        options: ['therefore', 'however', 'besides', 'moreover'],
        correctIndex: 1,
        explanationVi: '"I see your point; however, ..." là công thức phản biện lịch sự chuẩn B2.'
      },
      {
        id: 'm4-v3',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm từ diễn tả "thống nhất chung một cách hiểu" trong nhóm:',
        promptEn: 'Let us schedule a quick call to make sure everyone is ___.',
        options: ['on the same page', 'in the same book', 'at the same line', 'under the same roof'],
        correctIndex: 0,
        explanationVi: '"be on the same page" = cùng chung cách hiểu và mục tiêu.'
      },
      {
        id: 'm4-g1',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn cấu trúc câu điều kiện loại 2 (giả định hiện tại):',
        promptEn: 'If we ___ more automated tests, we would catch these bugs much earlier.',
        options: ['have', 'had', 'will have', 'would have'],
        correctIndex: 1,
        explanationVi: 'Câu điều kiện loại 2: If + S + V2/ed (had), S + would + V.'
      },
      {
        id: 'm4-g2',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn câu bị động Hiện tại hoàn thành chính xác:',
        promptEn: 'The security patch ___ across all production servers.',
        options: ['has deployed', 'has been deployed', 'is deploying', 'was deploy'],
        correctIndex: 1,
        explanationVi: 'Chủ ngữ là vật ("The security patch") chịu tác động nên dùng bị động: "has been deployed".'
      },
      {
        id: 'm4-g3',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn liên từ phù hợp khi theo sau là một mệnh đề đầy đủ:',
        promptEn: '___ the project faced unexpected delays, we still met the quality standard.',
        options: ['Despite', 'In spite of', 'Although', 'Because of'],
        correctIndex: 2,
        explanationVi: '"Although" đi với mệnh đề hoàn chỉnh ("the project faced...").'
      },
      {
        id: 'm4-l1',
        skill: 'listening',
        mode: 'listening_mcq',
        promptVi: 'Nghe phản hồi từ khách hàng và xác định ưu tiên của họ:',
        audioText: 'We appreciate the extra features, but our top priority right now is system stability during peak checkout hours.',
        promptEn: 'What does the client care about most right now?',
        options: [
          'Adding more extra features',
          'Reducing the contract price',
          'System stability during peak checkout hours',
          'Changing the website colors'
        ],
        correctIndex: 2,
        explanationVi: 'Khách nhấn mạnh "our top priority right now is system stability during peak checkout hours".'
      },
      {
        id: 'm4-s1',
        skill: 'speaking',
        mode: 'speak_aloud',
        promptVi: 'Đọc to câu phản biện & đề xuất giải pháp chốt Chặng 4 (B2):',
        targetSentenceEn: 'Although the timeline is tight we can prioritize the core fix first',
        displaySentenceEn: 'Although the timeline is tight, we can prioritize the core fix first.',
        phonetic: '/ɔːlˈðoʊ ðə ˈtaɪm.laɪn ɪz taɪt wi kæn praɪˈɔːr.ə.taɪz ðə kɔːr fɪks fɜːrst/',
        explanationVi: 'Giữ ngữ điệu bình tĩnh, nhấn rõ TIGHT, pri-OR-i-tize và CORE FIX.'
      }
    ]
  },

  'stage-it': {
    stageId: 'stage-it',
    titleVi: 'Mini-Test Chặng 5 (IT English Pro · Band 6.5+)',
    subtitleVi: 'Kiểm tra đọc hiểu tài liệu kỹ thuật, thuật ngữ API/SQL/Security & giao tiếp Dev.',
    passThreshold: 70,
    awardLevel: 'B2',
    awardBand: 6.5,
    questions: [
      {
        id: 'm5-v1',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Trong thiết kế REST API, "Idempotent" nghĩa là gì?',
        promptEn: 'An idempotent endpoint ensures that sending the same request multiple times ___.',
        options: [
          'creates a new record every time',
          'produces the same outcome without duplicate side effects',
          'bypasses all authentication checks',
          'automatically caches the database schema'
        ],
        correctIndex: 1,
        explanationVi: 'Idempotency đảm bảo gọi lại cùng 1 request nhiều lần không tạo hiệu ứng lặp (ví dụ không trừ tiền 2 lần).'
      },
      {
        id: 'm5-v2',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Từ nào trong IT là "False Friend" — nghĩa là "ngừng khuyến nghị dùng, sắp loại bỏ"?',
        promptEn: 'This legacy authentication endpoint is ___ and will be removed in v3.',
        options: ['depreciated', 'deprecated', 'separated', 'duplicated'],
        correctIndex: 1,
        explanationVi: '"deprecated" = ngừng khuyến nghị dùng trong phần mềm (hay bị nhầm với "depreciated" = khấu hao tài sản).'
      },
      {
        id: 'm5-v3',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm từ kỹ thuật cho "điểm nghẽn hiệu năng hệ thống":',
        promptEn: 'Profiling revealed that an unindexed join was the main ___ in the API.',
        options: ['bottleneck', 'blueprint', 'milestone', 'endpoint'],
        correctIndex: 0,
        explanationVi: '"bottleneck" = nút thắt cổ chai làm chậm toàn bộ luồng xử lý.'
      },
      {
        id: 'm5-g1',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn câu dự đoán nguyên nhân lỗi bằng Modal of Deduction:',
        promptEn: 'The gateway returned 502 right after the deploy — the upstream worker ___ crashed.',
        options: ['must have', 'should', 'can', 'had to be'],
        correctIndex: 0,
        explanationVi: '"must have + V3" dùng để suy luận rất chắc chắn về nguyên nhân vừa xảy ra.'
      },
      {
        id: 'm5-g2',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn cách rút gọn mệnh đề quan hệ đúng trong tài liệu kỹ thuật:',
        promptEn: 'Requests ___ the rate limit receive an HTTP 429 response.',
        options: ['exceed', 'exceeding', 'exceeded', 'to exceed'],
        correctIndex: 1,
        explanationVi: 'Rút gọn mệnh đề quan hệ chủ động ("Requests that exceed...") -> dùng V-ing ("exceeding").'
      },
      {
        id: 'm5-g3',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn câu tường thuật đúng khi báo lại ý kiến của team Security:',
        promptEn: 'The security engineer recommended that we ___ token expiry to fifteen minutes.',
        options: ['reduce', 'reduced', 'reducing', 'to reduce'],
        correctIndex: 0,
        explanationVi: 'Cấu trúc giả định "recommend that S + V nguyên mẫu": "recommended that we reduce...".'
      },
      {
        id: 'm5-l1',
        skill: 'listening',
        mode: 'listening_mcq',
        promptVi: 'Nghe đoạn trao đổi xử lý sự cố Production và chọn giải pháp ngay lập tức:',
        audioText: 'CPU usage jumped to ninety eight percent after the latest release. Let us roll back the deployment first, then inspect the slow query logs in staging.',
        promptEn: 'What will the team do FIRST?',
        options: [
          'Restart the staging database',
          'Roll back the deployment',
          'Rewrite the entire API',
          'Increase the timeout to ten minutes'
        ],
        correctIndex: 1,
        explanationVi: 'Kỹ sư đề xuất "roll back the deployment first, then inspect the slow query logs".'
      },
      {
        id: 'm5-s1',
        skill: 'speaking',
        mode: 'speak_aloud',
        promptVi: 'Đọc to câu review PR / báo cáo kỹ thuật chốt Chặng IT:',
        targetSentenceEn: 'Let us roll back the release first and inspect the slow query logs',
        displaySentenceEn: 'Let us roll back the release first and inspect the slow query logs.',
        phonetic: '/let ʌs roʊl bæk ðə rɪˈliːs fɜːrst ænd ɪnˈspekt ðə sloʊ ˈkwɪr.i lɔːɡz/',
        explanationVi: 'Chú ý phát âm rõ "release" (/rɪˈliːs/), "inspect" (/ɪnˈspekt/) và "query" (/ˈkwɪr.i/).'
      }
    ]
  },

  'stage-c1': {
    stageId: 'stage-c1',
    titleVi: 'Mini-Test Chặng 6 (C1 · Band 7.5+)',
    subtitleVi: 'Xác nhận năng lực đàm phán, sắc thái ngôn ngữ và cấu trúc học thuật/chuyên gia.',
    passThreshold: 70,
    awardLevel: 'C1',
    awardBand: 7.5,
    questions: [
      {
        id: 'm6-v1',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Từ C1 diễn tả việc "giảm thiểu tác động tiêu cực của rủi ro":',
        promptEn: 'We designed a phased rollout to ___ potential disruption for enterprise clients.',
        options: ['mitigate', 'aggravate', 'hesitate', 'imitate'],
        correctIndex: 0,
        explanationVi: '"mitigate risk / disruption" = giảm thiểu rủi ro/gián đoạn (collocation chuẩn C1).'
      },
      {
        id: 'm6-v2',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Cụm từ ngoại giao để nói "chúng ta đạt được thỏa thuận dung hòa hai bên":',
        promptEn: 'After two rounds of discussion, both sides managed to ___.',
        options: ['find common ground', 'take the high road', 'cut every corner', 'miss the boat'],
        correctIndex: 0,
        explanationVi: '"find common ground" = tìm được tiếng nói chung, điểm đồng thuận.'
      },
      {
        id: 'm6-v3',
        skill: 'vocab',
        mode: 'mcq',
        promptVi: 'Tính từ C1 có nghĩa là "khả thi về mặt thực tế và kinh tế":',
        promptEn: 'Before committing budget, let us verify whether the proposal is commercially ___.',
        options: ['viable', 'fragile', 'hostile', 'trivial'],
        correctIndex: 0,
        explanationVi: '"commercially viable" = khả thi về mặt thương mại.'
      },
      {
        id: 'm6-g1',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn câu đảo ngữ điều kiện loại 3 chuẩn C1:',
        promptEn: '___ earlier, we would have prevented the budget overrun.',
        options: [
          'If we noticed',
          'Had we noticed',
          'Did we notice',
          'Were we noticing'
        ],
        correctIndex: 1,
        explanationVi: 'Đảo ngữ loại 3: "Had + S + V3, S + would have + V3".'
      },
      {
        id: 'm6-g2',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn thì Tương lai hoàn thành đúng cho mốc thời gian trước cuối năm:',
        promptEn: 'By December, our engineering team ___ three major platform migrations.',
        options: [
          'will complete',
          'will have completed',
          'has completed',
          'completed'
        ],
        correctIndex: 1,
        explanationVi: '"By + mốc tương lai (By December)" đi với Future Perfect: "will have completed".'
      },
      {
        id: 'm6-g3',
        skill: 'grammar',
        mode: 'mcq',
        promptVi: 'Chọn cấu trúc câu ước tiếc nuối về một quyết định trong quá khứ:',
        promptEn: 'I wish we ___ more time validating customer feedback before launch.',
        options: ['spend', 'spent', 'had spent', 'would spend'],
        correctIndex: 2,
        explanationVi: 'Ước trái với quá khứ dùng "wish + S + had + V3".'
      },
      {
        id: 'm6-l1',
        skill: 'listening',
        mode: 'listening_mcq',
        promptVi: 'Nghe phần chốt đàm phán của giám đốc sản phẩm:',
        audioText: 'Rather than rushing all five modules into one risky release, I propose we ship the core checkout flow next month and phase in analytics over quarter two.',
        promptEn: 'What strategy is the speaker proposing?',
        options: [
          'Cancel the analytics module completely',
          'Release all five modules together next week',
          'Ship the core checkout flow first and roll out analytics in phases',
          'Delay the entire project until next year'
        ],
        correctIndex: 2,
        explanationVi: 'Diễn giả đề xuất chiến lược "ship the core checkout flow next month and phase in analytics over quarter two".'
      },
      {
        id: 'm6-s1',
        skill: 'speaking',
        mode: 'speak_aloud',
        promptVi: 'Đọc to câu đàm phán chiến lược chốt Chặng 6 (C1):',
        targetSentenceEn: 'By rolling this out in phases we can mitigate risk and deliver value faster',
        displaySentenceEn: 'By rolling this out in phases, we can mitigate risk and deliver value faster.',
        phonetic: '/baɪ ˈroʊ.lɪŋ ðɪs aʊt ɪn ˈfeɪ.zɪz wi kæn ˈmɪt.ɪ.ɡeɪt rɪsk ænd dɪˈlɪv.ər ˈvæl.juː ˈfæs.tər/',
        explanationVi: 'Phát âm chắc cụm "in phases" và "mitigate risk" với giọng điệu điềm tĩnh.'
      }
    ]
  }
};
