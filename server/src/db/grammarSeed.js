export const GRAMMAR_TOPICS_SEED = [
  {
    slug: 'present-simple',
    titleEn: 'Present Simple',
    titleVi: 'Hiện tại đơn',
    tenseGroup: 'present',
    priorityTier: 1,
    level: 'A1-A2',
    sortOrder: 1,
    timelineVisual: 'present-simple',
    summary: 'Diễn tả thói quen hằng ngày, lịch trình cố định và sự thật hiển nhiên.',
    formulaPositive: 'S + V(s/es)  |  S + am/is/are + ...',
    formulaNegative: 'S + do/does + not + V  |  S + am/is/are + not',
    formulaQuestion: 'Do/Does + S + V?  |  Am/Is/Are + S + ...?',
    signalWords: 'every day, usually, often, sometimes, never, on Mondays, twice a week',
    usageMarkdown: `- **Thói quen & lặp lại hằng ngày:** Nói về lịch sinh hoạt, giờ làm việc, thói quen học tiếng Anh.
- **Sự thật hiển nhiên / trạng thái ổn định:** Sở thích, nghề nghiệp, nơi sống, cảm giác (*like, know, want, need*).
- **Lịch trình cố định:** Giờ tàu xe, giờ họp định kỳ, giờ mở cửa quán.`,
    commonMistakesMarkdown: `- **Quên thêm \`-s/-es\` với ngôi thứ 3 số ít (he/she/it):** Nói *She work here* thay vì *She **works** here*.
- **Phân biệt với Present Continuous:** Hiện tại đơn là **thói quen lâu dài** (*I drink coffee every morning*), còn Hiện tại tiếp diễn là **ngay lúc này / tạm thời** (*I am drinking iced coffee right now*).
- **Động từ trạng thái (stative verbs):** *know, want, like, understand, belong* hầu như không chia tiếp diễn.`,
    reviewMethodTip: 'Hãy tự nói to 3 câu về thói quen buổi sáng của chính bạn dùng thì Hiện tại đơn, sau đó đối chiếu với việc bạn đang làm ngay lúc này (Present Continuous).',
    examples: [
      {
        en: 'I usually study English for 25 minutes before I go to bed.',
        vi: 'Tôi thường học tiếng Anh 25 phút trước khi đi ngủ.',
        context: 'Thói quen hằng ngày'
      },
      {
        en: 'My coworker takes the bus to the office every morning.',
        vi: 'Đồng nghiệp của tôi đi xe buýt đến văn phòng mỗi sáng.',
        context: 'Đi lại & Công việc'
      },
      {
        en: 'The coffee shop near my house opens at 7 a.m.',
        vi: 'Quán cà phê gần nhà tôi mở cửa lúc 7 giờ sáng.',
        context: 'Lịch trình cố định'
      }
    ],
    exercises: [
      {
        prompt: 'My manager usually ______ our team meeting at 9 a.m. every Monday.',
        contextVi: 'Lịch họp cố định hằng tuần (Present Simple với ngôi thứ 3 số ít).',
        options: ['starts', 'is starting', 'started', 'has started'],
        correctAnswer: 'starts',
        explanationVi: 'Có "usually" và "every Monday" chỉ thói quen lặp lại; chủ ngữ "My manager" (số ít) nên động từ thêm -s: starts.',
        difficulty: 'core'
      },
      {
        prompt: 'Look! Everyone is waiting for you. Why ______ you still ______ your shoes?',
        contextVi: 'Phân biệt hành động đang xảy ra ngay lúc nói vs thói quen.',
        options: ['are / tying', 'do / tie', 'did / tie', 'have / tied'],
        correctAnswer: 'are / tying',
        explanationVi: 'Tình huống có "Look!" và "still" ngay thời điểm nói → dùng Hiện tại tiếp diễn, không dùng Hiện tại đơn.',
        difficulty: 'contrast'
      },
      {
        prompt: 'I ______ spicy food very much, so please make it mild.',
        contextVi: 'Sở thích cá nhân khi gọi món ở quán ăn (stative verb).',
        options: ["don't like", "am not liking", "didn't liked", "haven't liked"],
        correctAnswer: "don't like",
        explanationVi: '"Like" là động từ chỉ trạng thái/sở thích (stative verb), dùng Hiện tại đơn "don\'t like".',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'present-continuous',
    titleEn: 'Present Continuous',
    titleVi: 'Hiện tại tiếp diễn',
    tenseGroup: 'present',
    priorityTier: 1,
    level: 'A1-A2',
    sortOrder: 2,
    timelineVisual: 'present-continuous',
    summary: 'Diễn tả hành động đang diễn ra ngay lúc nói, tình huống tạm thời hoặc kế hoạch đã chốt gần.',
    formulaPositive: 'S + am/is/are + V-ing',
    formulaNegative: 'S + am/is/are + not + V-ing',
    formulaQuestion: 'Am/Is/Are + S + V-ing?',
    signalWords: 'now, right now, at the moment, today, this week, Look!, Listen!',
    usageMarkdown: `- **Đang diễn ra ngay lúc nói:** *I am ordering a coffee right now.*
- **Tình huống tạm thời trong giai đoạn này:** *I am staying at my friend's place this week.*
- **Kế hoạch cá nhân đã sắp xếp chắc chắn (thường có thời gian cụ thể):** *We are meeting for dinner tonight.*`,
    commonMistakesMarkdown: `- **Thiếu động từ to be:** Nói *I working now* thay vì *I **am** working now*.
- **Nhầm với Hiện tại đơn khi nói về tạm thời:** *This month I'm commuting by motorbike* (tạm thời tháng này) ≠ *I commute by bus* (thói quen lâu nay).`,
    reviewMethodTip: 'Mỗi khi mở app học, hãy tự nhẩm 1 câu mô tả cảnh xung quanh bạn ngay lúc này bằng "I am ... / People around me are ...".',
    examples: [
      {
        en: "Sorry, I can't talk right now. I'm driving to a client meeting.",
        vi: 'Xin lỗi, tôi không nghe máy lúc này được. Tôi đang lái xe tới gặp khách hàng.',
        context: 'Nghe điện thoại'
      },
      {
        en: "I'm trying to cut down on sugar this month.",
        vi: 'Tháng này tôi đang cố gắng giảm đường.',
        context: 'Mục tiêu tạm thời'
      },
      {
        en: "We're having lunch together at 12:30. Want to join?",
        vi: 'Trưa nay 12:30 tụi mình ăn cùng nhau đấy. Tham gia không?',
        context: 'Hẹn bạn bè'
      }
    ],
    exercises: [
      {
        prompt: 'Please keep your voice down. The baby ______ in the next room.',
        contextVi: 'Hành động đang diễn ra ngay thời điểm hiện tại.',
        options: ['is sleeping', 'sleeps', 'slept', 'has slept'],
        correctAnswer: 'is sleeping',
        explanationVi: 'Tình huống nhắc giữ yên lặng ngay lúc nói → hành động đang diễn ra: is sleeping.',
        difficulty: 'core'
      },
      {
        prompt: 'Normally I work from home, but this week I ______ at the downtown office.',
        contextVi: 'Phân biệt thói quen bình thường (Present Simple) và việc tạm thời tuần này.',
        options: ['am working', 'work', 'worked', 'will have worked'],
        correctAnswer: 'am working',
        explanationVi: 'Vế đầu nói thói quen ("Normally I work"), vế sau nói trạng thái tạm thời ("this week") → am working.',
        difficulty: 'contrast'
      },
      {
        prompt: 'Lan and I ______ dinner at a new Vietnamese restaurant tonight at 7.',
        contextVi: 'Kế hoạch đã hẹn sẵn tối nay.',
        options: ['are having', 'have had', 'had', 'has'],
        correctAnswer: 'are having',
        explanationVi: 'Cuộc hẹn đã lên lịch cụ thể ("tonight at 7") rất tự nhiên khi dùng Hiện tại tiếp diễn.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'past-simple',
    titleEn: 'Past Simple',
    titleVi: 'Quá khứ đơn',
    tenseGroup: 'past',
    priorityTier: 1,
    level: 'A2',
    sortOrder: 3,
    timelineVisual: 'past-simple',
    summary: 'Diễn tả hành động đã xảy ra và kết thúc hoàn toàn tại một thời điểm xác định trong quá khứ.',
    formulaPositive: 'S + V2/ed  |  S + was/were + ...',
    formulaNegative: 'S + did not (didn’t) + V  |  S + was/were + not',
    formulaQuestion: 'Did + S + V?  |  Was/Were + S + ...?',
    signalWords: 'yesterday, last night, last week, two days ago, in 2022, when I was...',
    usageMarkdown: `- **Sự việc đã chốt xong trong quá khứ có mốc thời gian:** *I met Nam yesterday.*
- **Chuỗi hành động nối tiếp khi kể chuyện:** *I got home, took a shower, and cooked dinner.*`,
    commonMistakesMarkdown: `- **Dùng V2/ed sau \`didn't\` hoặc \`Did\`:** Sai: *Did you went?* → Đúng: *Did you **go**?*
- **Nhầm với Present Perfect:** Khi câu có mốc thời gian quá khứ đã đóng lại (*yesterday, last year, in 2020*), bắt buộc dùng **Past Simple**, không dùng *have/has*.`,
    reviewMethodTip: 'Cuối mỗi ngày, viết hoặc nói nhanh 3 câu kể lại 3 việc bạn đã làm hôm nay bằng động từ quá khứ (got up, finished, talked, ate...).',
    examples: [
      {
        en: 'I missed the morning bus, so I ordered a motorbike taxi.',
        vi: 'Tôi bị lỡ chuyến xe buýt sáng nên đã đặt xe ôm công nghệ.',
        context: 'Kể chuyện đi làm'
      },
      {
        en: 'Did you get a chance to check my message last night?',
        vi: 'Tối qua bạn đã kịp xem tin nhắn của tôi chưa?',
        context: 'Hỏi thăm đồng nghiệp/bạn'
      },
      {
        en: 'We had a great meal at that street food stall two days ago.',
        vi: 'Hai ngày trước tụi mình ăn một bữa rất ngon ở quán ăn vỉa hè đó.',
        context: 'Ăn uống cuối tuần'
      }
    ],
    exercises: [
      {
        prompt: 'I ______ my keys at the café yesterday afternoon and had to go back.',
        contextVi: 'Có mốc thời gian xác định đã kết thúc ("yesterday afternoon").',
        options: ['left', 'have left', 'leave', 'was leaving'],
        correctAnswer: 'left',
        explanationVi: 'Có "yesterday afternoon" là mốc quá khứ đã đóng → dùng Quá khứ đơn: left (V2 của leave).',
        difficulty: 'core'
      },
      {
        prompt: '______ you ______ the presentation slides before the meeting started?',
        contextVi: 'Câu hỏi ở thì Quá khứ đơn.',
        options: ['Did / finish', 'Did / finished', 'Have / finish', 'Were / finish'],
        correctAnswer: 'Did / finish',
        explanationVi: 'Sau trợ động từ "Did", động từ chính luôn trở về nguyên mẫu: Did you finish...?',
        difficulty: 'core'
      },
      {
        prompt: 'She ______ in Da Nang for three years, and then she moved to Ho Chi Minh City in 2021.',
        contextVi: 'Phân biệt quãng thời gian đã kết thúc hẳn trong quá khứ vs còn kéo dài tới hiện tại.',
        options: ['lived', 'has lived', 'is living', 'lives'],
        correctAnswer: 'lived',
        explanationVi: 'Cô ấy đã chuyển đi năm 2021 → việc sống ở Đà Nẵng đã kết thúc hoàn toàn trong quá khứ → Past Simple (lived).',
        difficulty: 'contrast'
      }
    ]
  },
  {
    slug: 'present-perfect',
    titleEn: 'Present Perfect',
    titleVi: 'Hiện tại hoàn thành',
    tenseGroup: 'present',
    priorityTier: 1,
    level: 'A2-B1',
    sortOrder: 4,
    timelineVisual: 'present-perfect',
    summary: 'Cầu nối giữa quá khứ và hiện tại: trải nghiệm sống, việc vừa mới xong, hoặc kéo dài từ quá khứ đến nay.',
    formulaPositive: 'S + have/has + V3/ed',
    formulaNegative: 'S + have/has + not + V3/ed',
    formulaQuestion: 'Have/Has + S + V3/ed?',
    signalWords: 'already, yet, just, ever, never, recently, so far, since + mốc, for + khoảng',
    usageMarkdown: `- **Trải nghiệm đời sống (không nêu rõ lúc nào):** *Have you ever tried Vietnamese egg coffee?*
- **Việc vừa xảy ra / kết quả ảnh hưởng hiện tại:** *I have just finished my lunch.*
- **Bắt đầu trong quá khứ và vẫn tiếp tục đến hiện tại:** *I have lived here for 5 years.*`,
    commonMistakesMarkdown: `- **Đặt mốc thời gian quá khứ cụ thể vào Present Perfect:** Sai: *I have seen him yesterday.* → Đúng: *I **saw** him yesterday.*
- **Nhầm \`since\` và \`for\`:** \`since\` + mốc thời gian (*since 2022, since Monday*), \`for\` + khoảng thời gian (*for 3 months, for 2 hours*).`,
    reviewMethodTip: 'Hãy luyện hỏi đáp cặp đôi: "Have you ever...?" (trải nghiệm chung → Present Perfect), nếu người kia trả lời "Yes, I have", câu hỏi tiếp theo về chi tiết thời gian phải chuyển sang Past Simple ("When did you...?").',
    examples: [
      {
        en: "I've just sent you the file. Let me know if you can open it.",
        vi: 'Mình vừa gửi file cho bạn rồi đó. Báo mình biết nếu mở được nhé.',
        context: 'Nhắn tin công việc'
      },
      {
        en: 'Have you ever been to Phu Quoc Island?',
        vi: 'Bạn đã bao giờ đi đảo Phú Quốc chưa?',
        context: 'Hỏi trải nghiệm du lịch'
      },
      {
        en: 'We have worked together since 2023, so we understand each other well.',
        vi: 'Tụi mình đã làm việc cùng nhau từ năm 2023 nên rất hiểu ý nhau.',
        context: 'Mối quan hệ đồng nghiệp'
      }
    ],
    exercises: [
      {
        prompt: 'A: "Are you hungry?" — B: "No, thanks. I ______ just ______ lunch."',
        contextVi: 'Hành động vừa mới xảy ra và kết quả là hiện tại không đói.',
        options: ['have / had', 'did / have', 'am / having', 'had / had'],
        correctAnswer: 'have / had',
        explanationVi: 'Từ "just" + kết quả ở hiện tại ("No, thanks") → Hiện tại hoàn thành: have just had.',
        difficulty: 'core'
      },
      {
        prompt: 'I ______ this movie three times, and I still love the ending.',
        contextVi: 'Trải nghiệm tích lũy đến hiện tại (không có mốc thời gian quá khứ cụ thể).',
        options: ['have watched', 'watched', 'am watching', 'watch'],
        correctAnswer: 'have watched',
        explanationVi: 'Nói số lần trải nghiệm cho tới hiện tại ("three times", chưa đóng mốc quá khứ) → Present Perfect.',
        difficulty: 'contrast'
      },
      {
        prompt: 'They haven’t replied to my email ______ Monday.',
        contextVi: 'Phân biệt since (mốc thời gian) và for (khoảng thời gian).',
        options: ['since', 'for', 'ago', 'during'],
        correctAnswer: 'since',
        explanationVi: '"Monday" là một mốc thời gian bắt đầu → dùng since.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'future-simple-going-to',
    titleEn: 'Future Simple & Be Going To',
    titleVi: 'Tương lai đơn & Dự định',
    tenseGroup: 'future',
    priorityTier: 1,
    level: 'A2-B1',
    sortOrder: 5,
    timelineVisual: 'future-simple',
    summary: 'Phân biệt quyết định tức thì / lời hứa (will) và kế hoạch đã dự định trước / dấu hiệu rõ ràng (be going to).',
    formulaPositive: 'S + will + V  |  S + am/is/are + going to + V',
    formulaNegative: "S + will not (won't) + V  |  S + am/is/are + not + going to + V",
    formulaQuestion: 'Will + S + V?  |  Am/Is/Are + S + going to + V?',
    signalWords: 'tomorrow, next week, soon, in a few minutes, I think, probably',
    usageMarkdown: `- **\`will + V\`:** Quyết định ngay tại thời điểm nói (*Oh, it's raining! I'll grab an umbrella*), lời hứa, đề nghị giúp đỡ (*I'll help you carry that*).
- **\`be going to + V\`:** Dự định đã suy nghĩ từ trước (*I'm going to start a 25-minute English routine tonight*), hoặc dự đoán có bằng chứng trước mắt (*Look at those dark clouds — it's going to rain*).`,
    commonMistakesMarkdown: `- **Dùng \`will\` cho mọi thứ ở tương lai:** Khi bạn đã lên kế hoạch từ trước (*cuối tuần đi Đà Lạt*), người bản xứ dùng *I'm going to travel...* (hoặc *I'm traveling...*), không dùng *I will* nghe hơi cứng.
- **Thêm \`to\` sau \`will\`:** Sai: *I will to call you.* → Đúng: *I will call you.*`,
    reviewMethodTip: 'Ghi nhớ mẹo 2 giây: "Nghĩ ra ngay lúc nói → **will**; Đã tính trước hoặc thấy bằng chứng trước mắt → **going to**."',
    examples: [
      {
        en: "Hold on, my phone is ringing. I'll call you back in five minutes.",
        vi: 'Đợi chút, điện thoại mình đang reo. Mình sẽ gọi lại cho bạn sau 5 phút nhé.',
        context: 'Quyết định tức thì'
      },
      {
        en: "I'm going to cook pho at home this Sunday. I already bought the ingredients.",
        vi: 'Chủ nhật này mình định tự nấu phở ở nhà. Mình mua sẵn nguyên liệu rồi.',
        context: 'Kế hoạch đã chuẩn bị'
      },
      {
        en: "Look at the traffic jam! We're going to be late for the movie.",
        vi: 'Nhìn kẹt xe kìa! Tụi mình sắp trễ giờ chiếu phim rồi.',
        context: 'Dự đoán có dấu hiệu rõ'
      }
    ],
    exercises: [
      {
        prompt: 'A: "We ran out of milk!" — B: "Really? Wait here, I ______ to the convenience store."',
        contextVi: 'Quyết định nảy ra ngay tại thời điểm nghe tin.',
        options: ["'ll go", 'am going to go', 'went', 'have gone'],
        correctAnswer: "'ll go",
        explanationVi: 'Người B mới biết thông tin và quyết định ngay lúc nói → dùng will (\'ll go).',
        difficulty: 'contrast'
      },
      {
        prompt: 'Why did you buy paint and brushes? — I ______ my bedroom this weekend.',
        contextVi: 'Kế hoạch đã chuẩn bị sẵn dụng cụ từ trước.',
        options: ['am going to paint', 'will paint', 'painted', 'paint'],
        correctAnswer: 'am going to paint',
        explanationVi: 'Đã mua sơn và cọ trước đó chứng tỏ đây là dự định có kế hoạch sẵn → am going to paint.',
        difficulty: 'contrast'
      },
      {
        prompt: "Don't worry about the heavy bag. I ______ it upstairs for you.",
        contextVi: 'Lời đề nghị giúp đỡ tự nguyện.',
        options: ['will carry', 'am carrying', 'carried', 'carry'],
        correctAnswer: 'will carry',
        explanationVi: 'Đề nghị giúp đỡ người khác ngay lúc đó dùng will: I will carry...',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'past-continuous',
    titleEn: 'Past Continuous',
    titleVi: 'Quá khứ tiếp diễn',
    tenseGroup: 'past',
    priorityTier: 2,
    level: 'B1',
    sortOrder: 6,
    timelineVisual: 'past-continuous',
    summary: 'Hành động đang diễn ra tại một thời điểm cụ thể trong quá khứ, hoặc làm nền cho hành động khác xen vào.',
    formulaPositive: 'S + was/were + V-ing',
    formulaNegative: 'S + was/were + not + V-ing',
    formulaQuestion: 'Was/Were + S + V-ing?',
    signalWords: 'at 8 p.m. last night, when + Past Simple, while + Past Continuous',
    usageMarkdown: `- **Đang xảy ra tại một giờ cụ thể trong quá khứ:** *At 9 p.m. yesterday, I was reviewing flashcards.*
- **Hành động nền bị cắt ngang:** *I was walking home when it started to rain.* (Đang đi = Past Continuous; trời đổ mưa = Past Simple).
- **Hai việc song song trong quá khứ:** *While I was cooking, my roommate was washing dishes.*`,
    commonMistakesMarkdown: `- **Nhầm hai vế \`when\` và \`while\`:** Hành động dài đang diễn ra chia **was/were + V-ing**; hành động ngắn xen vào chia **V2/ed**.`,
    reviewMethodTip: 'Hãy tưởng tượng như một thước phim: cảnh nền đang chạy (was/were V-ing), đột nhiên có tiếng chuông/sự cố cắt ngang (V2/ed).',
    examples: [
      {
        en: 'I was having dinner when my boss called about an urgent bug.',
        vi: 'Tôi đang ăn tối thì sếp gọi báo có lỗi khẩn cấp.',
        context: 'Việc đang làm bị cắt ngang'
      },
      {
        en: 'What were you doing at 10 p.m. last night? I texted you twice.',
        vi: '10 giờ tối qua bạn đang làm gì thế? Mình nhắn 2 lần liền.',
        context: 'Hỏi bạn bè'
      },
      {
        en: 'While she was waiting for her coffee, she listened to a short English podcast.',
        vi: 'Trong lúc chờ cà phê, cô ấy nghe một đoạn podcast tiếng Anh ngắn.',
        context: 'Hai việc song song'
      }
    ],
    exercises: [
      {
        prompt: 'I ______ to music on the train when someone tapped my shoulder.',
        contextVi: 'Hành động nền đang diễn ra thì có hành động khác xen vào.',
        options: ['was listening', 'listened', 'have listened', 'am listening'],
        correctAnswer: 'was listening',
        explanationVi: 'Việc nghe nhạc đang diễn ra làm nền, bị hành động "tapped" (Past Simple) xen vào → was listening.',
        difficulty: 'contrast'
      },
      {
        prompt: 'At 8:30 yesterday evening, we ______ a movie at home.',
        contextVi: 'Mốc giờ cụ thể trong quá khứ.',
        options: ['were watching', 'watched', 'have watched', 'watch'],
        correctAnswer: 'were watching',
        explanationVi: 'Có giờ cụ thể trong quá khứ ("At 8:30 yesterday evening") → hành động đang diễn ra: were watching.',
        difficulty: 'core'
      },
      {
        prompt: 'While Tom was fixing the bike, Anna ______ lunch.',
        contextVi: 'Hai hành động diễn ra song song trong quá khứ.',
        options: ['was making', 'makes', 'has made', 'will make'],
        correctAnswer: 'was making',
        explanationVi: '"While" nối hai hành động song song đang diễn ra trong quá khứ → was making.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'present-perfect-continuous',
    titleEn: 'Present Perfect Continuous',
    titleVi: 'Hiện tại hoàn thành tiếp diễn',
    tenseGroup: 'present',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 7,
    timelineVisual: 'present-perfect-continuous',
    summary: 'Nhấn mạnh quá trình liên tục của hành động từ quá khứ tới hiện tại (và dấu hiệu vừa diễn ra).',
    formulaPositive: 'S + have/has + been + V-ing',
    formulaNegative: 'S + have/has + not + been + V-ing',
    formulaQuestion: 'Have/Has + S + been + V-ing?',
    signalWords: 'for + khoảng thời gian, since, all morning, lately, how long',
    usageMarkdown: `- **Nhấn mạnh độ dài liên tục của quá trình:** *I have been waiting for the bus for 30 minutes!*
- **Giải thích kết quả thấy rõ ngay trước mắt:** *Your eyes are red. Have you been staring at the screen all day?*`,
    commonMistakesMarkdown: `- **Phân biệt với Present Perfect:** Khi nhấn mạnh **số lượng / kết quả xong** (*I have learned 15 words today*), dùng Present Perfect; khi nhấn mạnh **quá trình / sự liên tục** (*I have been studying for 2 hours*), dùng Present Perfect Continuous.`,
    reviewMethodTip: 'Dùng câu hỏi "How long have you been ...?" để hỏi thăm công việc, chỗ ở hoặc quá trình học của người khác.',
    examples: [
      {
        en: "I've been waiting in line at this coffee shop for 20 minutes.",
        vi: 'Tôi đã đứng xếp hàng ở quán cà phê này suốt 20 phút rồi.',
        context: 'Chờ đợi hằng ngày'
      },
      {
        en: 'She looks tired because she has been working on that report all morning.',
        vi: 'Cô ấy trông mệt vì đã làm báo cáo đó suốt cả buổi sáng.',
        context: 'Công sở'
      },
      {
        en: 'How long have you been practicing English with flashcards?',
        vi: 'Bạn đã luyện tiếng Anh bằng flashcard được bao lâu rồi?',
        context: 'Hỏi thăm việc học'
      }
    ],
    exercises: [
      {
        prompt: 'Sorry I’m out of breath! I ______ up the stairs.',
        contextVi: 'Giải thích nguyên nhân vừa mới diễn ra dẫn tới trạng thái thở dốc hiện tại.',
        options: ['have been running', 'ran', 'run', 'had run'],
        correctAnswer: 'have been running',
        explanationVi: 'Trạng thái thở dốc ở hiện tại do hành động chạy liên tục ngay trước đó → Present Perfect Continuous.',
        difficulty: 'core'
      },
      {
        prompt: 'I ______ 10 new collocations today, and now I am going to take a break.',
        contextVi: 'Phân biệt nhấn mạnh số lượng kết quả (Present Perfect) vs quá trình (Continuous).',
        options: ['have learned', 'have been learning', 'am learning', 'had been learning'],
        correctAnswer: 'have learned',
        explanationVi: 'Có số lượng kết quả cụ thể ("10 new collocations") → ưu tiên dùng Present Perfect (have learned).',
        difficulty: 'contrast'
      },
      {
        prompt: 'How long ______ you ______ for the delivery driver?',
        contextVi: 'Hỏi khoảng thời gian chờ đợi liên tục tới bây giờ.',
        options: ['have / been waiting', 'did / wait', 'are / waiting', 'were / waiting'],
        correctAnswer: 'have / been waiting',
        explanationVi: '"How long" hỏi quá trình kéo dài từ quá khứ đến hiện tại → have you been waiting.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'past-perfect',
    titleEn: 'Past Perfect',
    titleVi: 'Quá khứ hoàn thành',
    tenseGroup: 'past',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 8,
    timelineVisual: 'past-perfect',
    summary: 'Diễn tả hành động đã xảy ra và hoàn tất TRƯỚC một hành động hoặc mốc thời gian khác trong quá khứ.',
    formulaPositive: 'S + had + V3/ed',
    formulaNegative: 'S + had not (hadn’t) + V3/ed',
    formulaQuestion: 'Had + S + V3/ed?',
    signalWords: 'before, after, by the time, when, already, never... before',
    usageMarkdown: `- **Quá khứ của quá khứ ("xảy ra trước"):** *When I arrived at the station, the train had already left.*
- **Giải thích lý do trong quá khứ:** *I wasn't hungry because I had eaten earlier.*`,
    commonMistakesMarkdown: `- **Lạm dụng \`had + V3\` cho 1 sự kiện đứng một mình:** Past Perfect chỉ cần thiết khi bạn so sánh **2 mốc trong quá khứ** (việc xảy ra trước dùng \`had V3\`, việc xảy ra sau dùng \`V2/ed\`).`,
    reviewMethodTip: 'Nhớ công thức "2 sự kiện quá khứ": Việc A xảy ra trước (Had + V3) → Việc B xảy ra sau (V2/ed).',
    examples: [
      {
        en: 'By the time I got to the restaurant, my friends had already ordered.',
        vi: 'Lúc tôi tới nhà hàng thì bạn bè đã gọi món xong rồi.',
        context: 'Kể chuyện đi ăn muộn'
      },
      {
        en: 'She realized she had left her laptop charger at home.',
        vi: 'Cô ấy nhận ra mình đã để quên sạc laptop ở nhà.',
        context: 'Tình huống công sở'
      },
      {
        en: 'I had never spoken to a native speaker before I joined that club.',
        vi: 'Trước khi tham gia câu lạc bộ đó, tôi chưa từng nói chuyện với người bản xứ.',
        context: 'Trải nghiệm trước một mốc quá khứ'
      }
    ],
    exercises: [
      {
        prompt: 'When we reached the cinema, the movie ______ 10 minutes earlier.',
        contextVi: 'Phim bắt đầu trước thời điểm chúng tôi tới rạp trong quá khứ.',
        options: ['had started', 'started', 'has started', 'starts'],
        correctAnswer: 'had started',
        explanationVi: 'Việc chiếu phim xảy ra TRƯỚC hành động "reached" (Quá khứ đơn) → dùng Quá khứ hoàn thành: had started.',
        difficulty: 'contrast'
      },
      {
        prompt: 'He felt nervous on the plane because he ______ never ______ before.',
        contextVi: 'Trải nghiệm tính đến trước một thời điểm trong quá khứ.',
        options: ['had / flown', 'has / flown', 'did / fly', 'was / flying'],
        correctAnswer: 'had / flown',
        explanationVi: 'Ngữ cảnh quá khứ ("felt nervous") + việc chưa từng làm trước thời điểm đó → had never flown.',
        difficulty: 'core'
      },
      {
        prompt: 'After she ______ the email, she turned off her computer.',
        contextVi: 'Việc gửi email hoàn thành trước khi tắt máy.',
        options: ['had sent', 'sends', 'is sending', 'has sent'],
        correctAnswer: 'had sent',
        explanationVi: 'Nhấn mạnh hoàn tất việc gửi trước khi thực hiện hành động quá khứ tiếp theo ("turned off") → had sent.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'future-continuous',
    titleEn: 'Future Continuous',
    titleVi: 'Tương lai tiếp diễn',
    tenseGroup: 'future',
    priorityTier: 2,
    level: 'B1-B2',
    sortOrder: 9,
    timelineVisual: 'future-continuous',
    summary: 'Hành động sẽ đang diễn ra tại một thời điểm xác định trong tương lai, hoặc hỏi lịch trình một cách lịch sự.',
    formulaPositive: 'S + will + be + V-ing',
    formulaNegative: "S + will not (won't) + be + V-ing",
    formulaQuestion: 'Will + S + be + V-ing?',
    signalWords: 'at this time tomorrow, at 9 a.m. next Monday, this time next week',
    usageMarkdown: `- **Đang diễn ra vào một thời điểm tương lai:** *At 8 p.m. tonight, I'll be studying English.*
- **Hỏi lịch sự kế hoạch người khác (không gây áp lực):** *Will you be using the meeting room later?*`,
    commonMistakesMarkdown: `- **Quên \`be\` trước \`V-ing\`:** Sai: *I will working at 9.* → Đúng: *I will **be** working at 9.*`,
    reviewMethodTip: 'Dùng thì này để báo khéo giờ bạn bận trong tương lai: "Don\'t call at 8 PM, I\'ll be having dinner with family."',
    examples: [
      {
        en: "This time tomorrow, I'll be sitting on a beach in Nha Trang.",
        vi: 'Giờ này ngày mai là tôi đang ngồi ngoài bãi biển Nha Trang rồi.',
        context: 'Du lịch & Háo hức'
      },
      {
        en: "Don't call me at 7:30 tonight—I'll be driving through heavy traffic.",
        vi: 'Đừng gọi tôi lúc 7:30 tối nay nhé, lúc đó tôi đang lái xe qua đoạn kẹt xe.',
        context: 'Hẹn giờ gọi điện'
      },
      {
        en: 'Will you be staying in town this weekend?',
        vi: 'Cuối tuần này bạn có ở lại thành phố không?',
        context: 'Hỏi lịch sự'
      }
    ],
    exercises: [
      {
        prompt: 'At 10 a.m. tomorrow, we ______ our weekly project review.',
        contextVi: 'Hành động sẽ đang diễn ra tại một giờ cụ thể ngày mai.',
        options: ['will be having', 'will have had', 'had', 'are have'],
        correctAnswer: 'will be having',
        explanationVi: 'Có mốc giờ cụ thể trong tương lai ("At 10 a.m. tomorrow") → will be having.',
        difficulty: 'core'
      },
      {
        prompt: 'This time next month, Minh ______ in Tokyo for his new job.',
        contextVi: 'Trạng thái đang diễn ra vào thời điểm tương ứng tháng sau.',
        options: ['will be living', 'lived', 'has lived', 'lives'],
        correctAnswer: 'will be living',
        explanationVi: 'Cụm "This time next month" là dấu hiệu kinh điển của Tương lai tiếp diễn.',
        difficulty: 'core'
      },
      {
        prompt: '______ you ______ past the post office on your way home?',
        contextVi: 'Hỏi lịch sự xem ai đó có đi ngang qua đâu không.',
        options: ['Will / be going', 'Did / went', 'Have / been going', 'Do / going'],
        correctAnswer: 'Will / be going',
        explanationVi: 'Hỏi lịch sự về hành trình dự kiến trong tương lai gần → Will you be going...?',
        difficulty: 'contrast'
      }
    ]
  },
  {
    slug: 'past-perfect-continuous',
    titleEn: 'Past Perfect Continuous',
    titleVi: 'Quá khứ hoàn thành tiếp diễn',
    tenseGroup: 'past',
    priorityTier: 3,
    level: 'B2-C1',
    sortOrder: 10,
    timelineVisual: 'past-perfect-continuous',
    summary: 'Nhấn mạnh hành động đã diễn ra liên tục trong một khoảng thời gian trước khi có một sự kiện quá khứ khác xảy ra.',
    formulaPositive: 'S + had + been + V-ing',
    formulaNegative: "S + hadn't + been + V-ing",
    formulaQuestion: 'Had + S + been + V-ing?',
    signalWords: 'for + khoảng thời gian + before/when + Past Simple, all day before...',
    usageMarkdown: `- **Kéo dài liên tục trước 1 mốc quá khứ:** *I had been waiting for 45 minutes before the taxi finally arrived.*
- **Nguyên nhân của tình trạng quá khứ:** *His hands were dirty because he had been gardening.*`,
    commonMistakesMarkdown: `- **Phân biệt với Past Perfect:** Nếu nói **tổng số lượng** (*She had written 3 emails before lunch*), dùng Past Perfect; nếu nhấn mạnh **khoảng thời gian liên tục** (*She had been writing for 2 hours*), dùng Past Perfect Continuous.`,
    reviewMethodTip: 'Chỉ cần dùng khi muốn kể rõ bạn đã phải làm/chờ việc gì đó suốt bao lâu trước lúc sự kiện quá khứ xảy ra.',
    examples: [
      {
        en: 'We had been walking for almost an hour before we found an open pharmacy.',
        vi: 'Chúng tôi đã đi bộ suốt gần một tiếng trước khi tìm thấy hiệu thuốc còn mở.',
        context: 'Kể chuyện trải nghiệm'
      },
      {
        en: 'She was exhausted because she had been staring at spreadsheets all afternoon.',
        vi: 'Cô ấy kiệt sức vì đã dán mắt vào bảng tính suốt cả buổi chiều.',
        context: 'Nguyên nhân trong quá khứ'
      },
      {
        en: 'How long had you been learning English before you got your first remote job?',
        vi: 'Bạn đã học tiếng Anh bao lâu trước khi có công việc remote đầu tiên?',
        context: 'Phỏng vấn / Chia sẻ'
      }
    ],
    exercises: [
      {
        prompt: 'The streets were wet because it ______ heavily all night.',
        contextVi: 'Giải thích trạng thái trong quá khứ ("were wet") bằng quá trình trước đó.',
        options: ['had been raining', 'has been raining', 'is raining', 'will rain'],
        correctAnswer: 'had been raining',
        explanationVi: 'Kết quả ở quá khứ ("were wet") do trời mưa liên tục suốt đêm trước đó → had been raining.',
        difficulty: 'core'
      },
      {
        prompt: 'I ______ at the company for five years before I decided to switch careers.',
        contextVi: 'Quá trình làm việc liên tục kéo dài 5 năm trước mốc quyết định trong quá khứ.',
        options: ['had been working', 'have been working', 'am working', 'will work'],
        correctAnswer: 'had been working',
        explanationVi: 'Có khoảng thời gian "for five years" kéo dài trước hành động quá khứ "decided" → had been working.',
        difficulty: 'contrast'
      },
      {
        prompt: 'By the time the technician arrived, our team ______ to fix the Wi-Fi for 40 minutes.',
        contextVi: 'Cố gắng liên tục trong 40 phút trước lúc kỹ thuật viên đến.',
        options: ['had been trying', 'tried', 'tries', 'have tried'],
        correctAnswer: 'had been trying',
        explanationVi: 'Nhấn mạnh quãng thời gian 40 phút liên tục trước mốc quá khứ "arrived" → had been trying.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'future-perfect',
    titleEn: 'Future Perfect',
    titleVi: 'Tương lai hoàn thành',
    tenseGroup: 'future',
    priorityTier: 3,
    level: 'B2',
    sortOrder: 11,
    timelineVisual: 'future-perfect',
    summary: 'Diễn tả hành động sẽ được hoàn tất trước một mốc thời gian hoặc sự kiện khác trong tương lai.',
    formulaPositive: 'S + will + have + V3/ed',
    formulaNegative: "S + won't + have + V3/ed",
    formulaQuestion: 'Will + S + have + V3/ed?',
    signalWords: 'by + mốc tương lai (by Friday, by next month), by the time + Hiện tại đơn',
    usageMarkdown: `- **Đặt deadline / mục tiêu hoàn thành:** *By Friday, I will have reviewed all 30 flashcards.*
- **Mệnh đề trạng ngữ chỉ thời gian:** Sau *by the time*, dùng Hiện tại đơn (không dùng *will*): *By the time you arrive, I will have finished dinner.*`,
    commonMistakesMarkdown: `- **Dùng \`will\` trong mệnh đề \`by the time\`:** Sai: *By the time you will arrive...* → Đúng: *By the time you **arrive**...*`,
    reviewMethodTip: 'Thì này cực hợp để tự đặt cam kết mục tiêu cuối tuần: "By Sunday night, I will have completed 5 study sessions."',
    examples: [
      {
        en: "By 6 p.m., I'll have finished all my tasks, so let's grab dinner.",
        vi: 'Đến 6 giờ tối là mình sẽ làm xong hết việc rồi, đi ăn tối nhé.',
        context: 'Hẹn sau giờ làm'
      },
      {
        en: 'By the end of this month, I will have learned 60 practical phrases.',
        vi: 'Đến cuối tháng này, tôi sẽ học xong 60 cụm từ thực tế.',
        context: 'Đặt mục tiêu học tập'
      },
      {
        en: 'Will you have packed your bags before the taxi gets here?',
        vi: 'Bạn có đóng gói hành lý xong trước khi taxi tới không?',
        context: 'Chuẩn bị đi xa'
      }
    ],
    exercises: [
      {
        prompt: 'By the end of this week, we ______ all five core tenses.',
        contextVi: 'Hoàn thành trước một mốc thời gian trong tương lai ("By the end of this week").',
        options: ['will have reviewed', 'will be reviewing', 'reviewed', 'have reviewed'],
        correctAnswer: 'will have reviewed',
        explanationVi: 'Cụm "By + mốc tương lai" nhấn mạnh kết quả hoàn tất trước mốc đó → Future Perfect (will have reviewed).',
        difficulty: 'core'
      },
      {
        prompt: 'By the time the guests ______, we will have decorated the living room.',
        contextVi: 'Mệnh đề sau "By the time" nói về tương lai luôn chia Hiện tại đơn.',
        options: ['arrive', 'will arrive', 'arrived', 'will have arrived'],
        correctAnswer: 'arrive',
        explanationVi: 'Trong mệnh đề trạng ngữ thời gian ("by the time / when / before"), dùng Hiện tại đơn thay cho will.',
        difficulty: 'contrast'
      },
      {
        prompt: "Don't worry—by tomorrow morning, the technician ______ the air conditioner.",
        contextVi: 'Cam kết hoàn thành xong trước sáng mai.',
        options: ['will have repaired', 'repaired', 'is repairing', 'had repaired'],
        correctAnswer: 'will have repaired',
        explanationVi: '"By tomorrow morning" → hoàn thành trước sáng mai: will have repaired.',
        difficulty: 'core'
      }
    ]
  },
  {
    slug: 'future-perfect-continuous',
    titleEn: 'Future Perfect Continuous',
    titleVi: 'Tương lai hoàn thành tiếp diễn',
    tenseGroup: 'future',
    priorityTier: 3,
    level: 'B2-C1',
    sortOrder: 12,
    timelineVisual: 'future-perfect-continuous',
    summary: 'Nhấn mạnh khoảng thời gian một hành động đã diễn ra liên tục tính đến một mốc trong tương lai.',
    formulaPositive: 'S + will + have + been + V-ing',
    formulaNegative: "S + won't + have + been + V-ing",
    formulaQuestion: 'Will + S + have + been + V-ing?',
    signalWords: 'by + mốc tương lai + for + khoảng thời gian',
    usageMarkdown: `- **Kỷ niệm cột mốc thời gian trong tương lai:** *By next July, I will have been living in Hanoi for 5 years.*
- **Nhấn mạnh độ dài nỗ lực đến 1 mốc tương lai:** *At 5 p.m., I will have been coding for 8 hours straight.*`,
    commonMistakesMarkdown: `- **Không dùng với động từ trạng thái (stative verbs):** Nói *By June, I will have **known** him for 10 years* (Future Perfect), không nói *will have been knowing*.`,
    reviewMethodTip: 'Bạn chỉ cần nhận biết thì này khi thấy cặp dấu hiệu **"By [mốc tương lai] ... for [khoảng thời gian]"**.',
    examples: [
      {
        en: 'By next month, my sister will have been working at that hospital for ten years.',
        vi: 'Đến tháng sau là chị tôi đã làm việc ở bệnh viện đó được 10 năm rồi.',
        context: 'Cột mốc nghề nghiệp'
      },
      {
        en: 'When the flight lands, we will have been traveling for nearly 14 hours.',
        vi: 'Khi máy bay hạ cánh, chúng tôi sẽ đã di chuyển liên tục gần 14 tiếng.',
        context: 'Chuyến bay dài'
      },
      {
        en: 'By midnight, he will have been studying for four hours without a break.',
        vi: 'Đến nửa đêm là anh ấy đã học liên tục 4 tiếng không nghỉ rồi.',
        context: 'Thói quen học tập'
      }
    ],
    exercises: [
      {
        prompt: 'By December, I ______ English consistently for six months.',
        contextVi: 'Nhấn mạnh khoảng thời gian liên tục ("for six months") tính tới mốc tương lai ("By December").',
        options: ['will have been practicing', 'will practice', 'practiced', 'am practicing'],
        correctAnswer: 'will have been practicing',
        explanationVi: 'Có đủ cả "By + mốc tương lai" lẫn "for + khoảng thời gian" → Future Perfect Continuous.',
        difficulty: 'core'
      },
      {
        prompt: 'By next Friday, we ______ each other for exactly five years.',
        contextVi: 'Động từ trạng thái "know" không chia tiếp diễn dù có By + for.',
        options: ['will have known', 'will have been knowing', 'are knowing', 'knew'],
        correctAnswer: 'will have known',
        explanationVi: '"Know" là stative verb không dùng dạng V-ing → lùi về Future Perfect: will have known.',
        difficulty: 'contrast'
      },
      {
        prompt: 'At 4 p.m. today, the volunteers ______ meals since 7 a.m.',
        contextVi: 'Hành động kéo dài từ 7h sáng đến mốc 4h chiều hôm nay.',
        options: ['will have been serving', 'served', 'serve', 'had served'],
        correctAnswer: 'will have been serving',
        explanationVi: 'Tính đến mốc 4 p.m. thì việc phục vụ vẫn đang nối tiếp từ 7 a.m. → will have been serving.',
        difficulty: 'core'
      }
    ]
  }
];
