export const CONVERSATION_SCENARIOS = [
  {
    slug: 'coffee-shop-order',
    titleVi: 'Gọi cà phê & Thanh toán tại quán',
    titleEn: 'Ordering at a Coffee Shop',
    topic: 'Food & Dining',
    level: 'A1',
    persona: 'Barista thân thiện ở quán cà phê',
    descriptionVi:
      'Luyện chào hỏi tự nhiên, gọi đồ uống ít đường, chọn uống tại quán hay mang đi và hỏi thanh toán bằng thẻ.',
    targetPhrases: ['Could I have...', 'less sugar', 'for here or to go', 'pay by card'],
    missions: [
      {
        id: 'm1',
        textVi: 'Chào & gọi 1 đồ uống (nói rõ ít đá/ít đường)',
        keywords: ['coffee', 'latte', 'tea', 'espresso', 'matcha', 'have', 'like', 'sugar', 'ice', 'order']
      },
      {
        id: 'm2',
        textVi: 'Chọn uống tại quán (for here) hoặc mang đi (to go)',
        keywords: ['for here', 'to go', 'take away', 'takeaway', 'here', 'stay']
      },
      {
        id: 'm3',
        textVi: 'Hỏi giá hoặc thanh toán bằng thẻ / QR',
        keywords: ['card', 'cash', 'pay', 'how much', 'total', 'bill', 'check']
      }
    ],
    openingEn: 'Good morning! Welcome to Sunshine Café. What can I get started for you today?',
    openingVi: 'Chào buổi sáng! Chào mừng đến với Sunshine Café. Hôm nay mình pha gì cho bạn nhé?',
    initialHints: {
      level1Keywords: ['Could I have...', 'an iced latte', 'with less sugar'],
      level2Frame: 'Hi! Could I have ______ with ______, please?',
      level3Model: 'Hi! Could I have an iced latte with less sugar, please?'
    },
    offlineTurns: [
      {
        replyEn: 'Sure thing, one iced latte with less sugar! Would that be for here or to go?',
        replyVi: 'Dạ được ạ, một ly latte đá ít đường! Bạn dùng tại quán hay mang đi ạ?',
        hints: {
          level1Keywords: ['for here', 'to go', 'please'],
          level2Frame: "It's ______, please. Oh, do you also have any pastries?",
          level3Model: 'To go, please. I’m heading to the office soon.'
        }
      },
      {
        replyEn: 'Got it! That comes to 65,000 VND. How would you like to pay today?',
        replyVi: 'Rõ rồi ạ! Tổng cộng là 65.000 đồng. Hôm nay bạn muốn thanh toán bằng cách nào ạ?',
        hints: {
          level1Keywords: ['pay by card', 'contactless', 'receipt'],
          level2Frame: 'Can I ______? Also, could I have ______?',
          level3Model: 'Can I pay by card, please? Thanks so much!'
        }
      },
      {
        replyEn: 'Of course! Just tap your card right here. Your drink will be ready in two minutes—have a great day!',
        replyVi: 'Tất nhiên rồi ạ! Bạn chỉ cần chạm thẻ ở đây nhé. Đồ uống sẽ xong trong 2 phút nữa — chúc bạn một ngày tốt lành!',
        hints: {
          level1Keywords: ['Thank you', 'Have a nice day', 'See you'],
          level2Frame: 'Thank you so much! ______!',
          level3Model: 'Thank you so much! Have a wonderful day!'
        }
      }
    ]
  },
  {
    slug: 'running-late-commute',
    titleVi: 'Báo trễ giờ & Hẹn gặp bạn bè',
    titleEn: 'Running Late & Rescheduling',
    topic: 'Travel & Plans',
    level: 'A2',
    persona: 'Lan — người bạn đang đợi ở quán',
    descriptionVi:
      'Gọi điện/nhắn tin báo đang kẹt xe, nói thời gian dự kiến tới và nhờ bạn gọi món trước thật tự nhiên.',
    targetPhrases: ['get stuck in traffic', 'running late', 'on my way', 'make it on time'],
    missions: [
      {
        id: 'm1',
        textVi: 'Xin lỗi & báo đang bị trễ vì kẹt xe',
        keywords: ['sorry', 'late', 'traffic', 'stuck', 'missed', 'bus']
      },
      {
        id: 'm2',
        textVi: 'Báo đang trên đường tới và mấy phút nữa có mặt',
        keywords: ['on my way', 'minutes', 'arrive', 'there', 'soon', '10', '15', '5']
      },
      {
        id: 'm3',
        textVi: 'Nhờ bạn gọi nước trước hoặc chọn chỗ ngồi',
        keywords: ['order', 'ahead', 'first', 'seat', 'table', 'wait', 'mind']
      }
    ],
    openingEn: "Hey! I just arrived at the café and grabbed a table near the window. Where are you now?",
    openingVi: 'Này! Mình vừa tới quán và giữ được bàn cạnh cửa sổ rồi. Bạn đang ở đâu rồi?',
    initialHints: {
      level1Keywords: ["I'm running late", 'got stuck in traffic', 'sorry'],
      level2Frame: "Hey, I'm so sorry! I ______ near downtown, so I'm ______.",
      level3Model: "Hey, I'm so sorry! I got stuck in heavy traffic, so I'm running about 10 minutes late."
    },
    offlineTurns: [
      {
        replyEn: 'No worries at all! The traffic at this hour is crazy. Roughly how many minutes until you get here?',
        replyVi: 'Không sao đâu! Giờ này đường đông kinh khủng. Khoảng mấy phút nữa bạn tới nơi?',
        hints: {
          level1Keywords: ["I'm on my way", 'in about 10 minutes', 'hopefully'],
          level2Frame: "I'm ______ right now. I should be there ______.",
          level3Model: "I'm on my way right now. I should be there in about 10 minutes."
        }
      },
      {
        replyEn: "Sounds good, take your time and drive safely! Should I go ahead and order a drink for you so you don't have to wait?",
        replyVi: 'Okie, cứ đi từ từ cẩn thận nhé! Mình gọi sẵn đồ uống cho bạn luôn để khỏi phải đợi không?',
        hints: {
          level1Keywords: ['That would be great', 'iced tea', 'pay you back'],
          level2Frame: 'Yes, please! Could you order ______? I will ______ when I arrive.',
          level3Model: 'That would be awesome! Could you order an iced peach tea for me? I’ll pay you back when I get there.'
        }
      },
      {
        replyEn: 'Done! Just ordered it for you. Text me when you park your bike outside!',
        replyVi: 'Xong rồi nhé! Mình vừa gọi cho bạn rồi. Khi nào dựng xe bên ngoài thì nhắn mình nha!',
        hints: {
          level1Keywords: ['Thanks a lot', 'See you in a bit', 'almost there'],
          level2Frame: 'Thanks a ton! ______!',
          level3Model: 'Thanks a ton! See you in just a few minutes!'
        }
      }
    ]
  },
  {
    slug: 'shopping-tight-budget',
    titleVi: 'Mua sắm, Thử đồ & So sánh giá',
    titleEn: 'Shopping on a Tight Budget',
    topic: 'Shopping & Social',
    level: 'A2',
    persona: 'Nhân viên tư vấn cửa hàng thời trang',
    descriptionVi:
      'Hỏi món nào đang giảm giá, xin vào phòng thử đồ, dùng so sánh giá và cân nhắc ngân sách hợp lý.',
    targetPhrases: ['be on sale', 'try it on', 'on a tight budget', 'worth the money'],
    missions: [
      {
        id: 'm1',
        textVi: 'Hỏi sản phẩm có đang giảm giá hoặc vừa ngân sách không',
        keywords: ['sale', 'discount', 'price', 'budget', 'much', 'cheaper', 'cost']
      },
      {
        id: 'm2',
        textVi: 'Hỏi phòng thử đồ & xin mặc thử một cỡ khác',
        keywords: ['try', 'fitting room', 'size', 'medium', 'large', 'small']
      },
      {
        id: 'm3',
        textVi: 'Nhận xét chất lượng (đáng tiền / chưa hợp) & quyết định mua hay không',
        keywords: ['worth', 'take', 'buy', 'look', 'comfortable', 'fits', 'think']
      }
    ],
    openingEn: 'Hi there! Welcome to Urban Style. Are you looking for anything specific today, or just browsing?',
    openingVi: 'Chào bạn! Chào mừng tới Urban Style. Hôm nay bạn đang tìm món đồ cụ thể nào hay chỉ xem qua ạ?',
    initialHints: {
      level1Keywords: ['looking for a jacket', 'on a tight budget', 'on sale'],
      level2Frame: "I'm looking for ______, but I'm ______. Do you have anything ______?",
      level3Model: "I'm looking for a casual jacket, and I'm on a tight budget. Are any of these on sale?"
    },
    offlineTurns: [
      {
        replyEn: 'Yes! This whole rack on your left is 30% off this weekend. Would you like to try one on?',
        replyVi: 'Có ạ! Cả dãy bên trái của bạn đang giảm 30% cuối tuần này. Bạn có muốn mặc thử một chiếc không?',
        hints: {
          level1Keywords: ['try it on', 'fitting room', 'size M'],
          level2Frame: 'Yes, I’d love to ______! Where is the ______? Do you have ______?',
          level3Model: 'Yes, I’d love to try this blue one on in size M. Where is the fitting room?'
        }
      },
      {
        replyEn: 'Right over there on the left! Here is a size M for you. How does it look and feel?',
        replyVi: 'Ngay đằng kia bên tay trái ạ! Đây là cỡ M của bạn. Bạn thấy phom dáng và chất vải thế nào ạ?',
        hints: {
          level1Keywords: ['worth the money', 'much lighter', 'comfortable'],
          level2Frame: 'It feels ______ and it’s ______ than the black one. I think it’s ______.',
          level3Model: 'It fits really well and feels much lighter than the black one. It’s totally worth the money—I’ll take it!'
        }
      },
      {
        replyEn: 'Awesome choice! Follow me to the counter and I’ll wrap it up for you right away.',
        replyVi: 'Lựa chọn tuyệt vời ạ! Mời bạn đi theo mình ra quầy thu ngân để đóng gói ngay nhé.',
        hints: {
          level1Keywords: ['Thank you', 'pay by card', 'receipt'],
          level2Frame: 'Great, thanks! ______.',
          level3Model: 'Great, thank you for your help!'
        }
      }
    ]
  },
  {
    slug: 'weekend-catchup',
    titleVi: 'Tâm sự cuối tuần & Hẹn tụ tập',
    titleEn: 'Weekend Catch-up with a Friend',
    topic: 'Shopping & Social',
    level: 'B1',
    persona: 'Alex — bạn thân lâu ngày chưa gặp',
    descriptionVi:
      'Kết hợp thì Quá khứ đơn & Hiện tại hoàn thành để kể lại cuối tuần vừa qua và rủ nhau đi ăn uống.',
    targetPhrases: ["How's it going?", 'hang out with friends', 'be in the mood for', 'have a great time'],
    missions: [
      {
        id: 'm1',
        textVi: 'Hỏi thăm tự nhiên và kể 1 việc đã làm cuối tuần trước (Past Simple)',
        keywords: ['went', 'visited', 'watched', 'did', 'weekend', 'hung out', 'great time']
      },
      {
        id: 'm2',
        textVi: 'Chia sẻ sở thích hoặc món đang thèm ăn (in the mood for)',
        keywords: ['mood', 'food', 'hotpot', 'coffee', 'movie', 'like', 'prefer']
      },
      {
        id: 'm3',
        textVi: 'Chốt lịch hẹn cụ thể dùng in / on / at chuẩn',
        keywords: ['saturday', 'sunday', 'friday', 'at ', 'on ', 'this weekend', '7', '6']
      }
    ],
    openingEn: "Hey! Long time no see! How's it going with you lately? Did you do anything fun last weekend?",
    openingVi: 'Này! Lâu quá không gặp! Dạo này mọi việc ổn chứ? Cuối tuần vừa rồi có đi đâu vui không?',
    initialHints: {
      level1Keywords: ['Pretty good', 'hung out with friends', 'had a great time'],
      level2Frame: 'Pretty good, thanks! Last weekend I ______ and we ______.',
      level3Model: 'Pretty good, thanks! Last weekend I hung out with some old friends and we had a great time.'
    },
    offlineTurns: [
      {
        replyEn: "That sounds awesome! I've been super busy at work, so I definitely need to relax this weekend. What are you in the mood for?",
        replyVi: 'Nghe đã thế! Mình dạo này bận sấp mặt ở công ty nên cuối tuần này nhất định phải xả hơi. Bạn đang có hứng làm gì hoặc ăn gì không?',
        hints: {
          level1Keywords: ["I'm in the mood for", 'grab dinner', 'hang out'],
          level2Frame: "I'm really ______! How about meeting ______?",
          level3Model: "I'm really in the mood for spicy hotpot! How about hanging out this Saturday evening?"
        }
      },
      {
        replyEn: 'Hotpot sounds amazing! Let’s meet on Saturday evening—maybe at 7:00 p.m. near the mall?',
        replyVi: 'Lẩu nghe đỉnh đấy! Hẹn tối thứ Bảy đi — tầm 7 giờ tối gần trung tâm thương mại nhé?',
        hints: {
          level1Keywords: ['Works for me', 'See you on Saturday at 7', 'invite'],
          level2Frame: '7 p.m. on Saturday ______! Should we ______?',
          level3Model: '7 p.m. on Saturday works great for me! Let’s invite Minh too if he’s free.'
        }
      },
      {
        replyEn: "Perfect, I'll message Minh right away. Can't wait to catch up properly!",
        replyVi: 'Tuyệt vời, mình nhắn cho Minh luôn đây. Hóng tới hôm đó buôn chuyện quá!',
        hints: {
          level1Keywords: ['Looking forward to seeing you', 'See you then'],
          level2Frame: 'Awesome! I’m looking forward to ______!',
          level3Model: 'Awesome! I’m looking forward to seeing you on Saturday!'
        }
      }
    ]
  },
  {
    slug: 'daily-standup-tech',
    titleVi: 'Họp Daily Standup & Báo tiến độ Công việc',
    titleEn: 'Daily Standup & Work Progress',
    topic: 'Daily & Work',
    level: 'B1',
    persona: 'Sarah — Tech Lead / Project Manager',
    descriptionVi:
      'Báo cáo gọn gàng 3 ý chuẩn quốc tế: Hôm qua đã làm gì (Past Simple), Hôm nay làm gì (be going to / will), và Có vướng mắc gì không.',
    targetPhrases: ['figure out', 'catch up on', 'run into a blocker', 'keep track of'],
    missions: [
      {
        id: 'm1',
        textVi: 'Báo việc đã xong hôm qua bằng Quá khứ đơn (fixed, finished, tested...)',
        keywords: ['yesterday', 'finished', 'fixed', 'updated', 'completed', 'tested', 'did']
      },
      {
        id: 'm2',
        textVi: 'Nêu kế hoạch hôm nay và 1 khó khăn nhỏ (nếu có)',
        keywords: ['today', 'going to', 'working on', 'focus', 'blocker', 'issue', 'need']
      },
      {
        id: 'm3',
        textVi: 'Đề xuất thời gian trao đổi thêm sau họp',
        keywords: ['after', 'call', 'sync', 'minutes', 'help', 'discuss', 'pm', 'am']
      }
    ],
    openingEn: "Morning everyone! Ready for our quick standup? Tell me—what did you finish yesterday and what's your plan today?",
    openingVi: 'Chào buổi sáng cả nhóm! Sẵn sàng cho buổi họp nhanh chưa? Kể mình nghe hôm qua bạn đã làm xong gì và kế hoạch hôm nay thế nào?',
    initialHints: {
      level1Keywords: ['Yesterday I finished', 'Today I am going to', 'figure out'],
      level2Frame: 'Yesterday I ______. Today I’m going to focus on ______.',
      level3Model: 'Yesterday I finished updating the login page. Today I’m going to focus on fixing the mobile layout.'
    },
    offlineTurns: [
      {
        replyEn: 'Great progress! Did you run into any blockers or need support from anyone on the team?',
        replyVi: 'Tiến độ tốt đấy! Bạn có gặp trở ngại nào hoặc cần ai trong team hỗ trợ thêm không?',
        hints: {
          level1Keywords: ['a small issue', 'figure out', 'help me check'],
          level2Frame: "Yes, I ran into ______. Could someone ______ after the standup?",
          level3Model: "Yes, I ran into a minor API timeout issue. Could David spare 10 minutes after standup to help me figure it out?"
        }
      },
      {
        replyEn: "Sure, David and I can hop on a quick call with you at 10:30 a.m. Anything else before we wrap up?",
        replyVi: 'Được chứ, 10:30 sáng mình và David có thể gọi nhanh với bạn. Còn gì nữa trước khi kết thúc không?',
        hints: {
          level1Keywords: ['keep track of', 'on schedule', 'by end of day'],
          level2Frame: "That's all from me. Everything else should be ______.",
          level3Model: "That's all from me! Once we fix that, everything else should stay right on schedule."
        }
      },
      {
        replyEn: 'Awesome, let’s keep up the momentum and talk at 10:30!',
        replyVi: 'Tuyệt vời, giữ vững nhịp độ nhé và 10:30 mình trao đổi tiếp!',
        hints: {
          level1Keywords: ['Sounds good', 'Talk soon'],
          level2Frame: 'Sounds great, ______!',
          level3Model: 'Sounds great, talk to you at 10:30!'
        }
      }
    ]
  },
  {
    slug: 'hotel-airport-checkin',
    titleVi: 'Check-in Khách sạn & Xử lý Yêu cầu Du lịch',
    titleEn: 'Hotel Check-in & Travel Requests',
    topic: 'Travel & Plans',
    level: 'B1',
    persona: 'Lễ tân khách sạn 4 sao',
    descriptionVi:
      'Check-in phòng đã đặt, hỏi thông tin bữa sáng & Wi-Fi, và khéo léo nhờ đổi phòng yên tĩnh hơn bằng Modals lịch sự.',
    targetPhrases: ['I have a reservation under...', 'Would it be possible to...', 'quiet room', 'included'],
    missions: [
      {
        id: 'm1',
        textVi: 'Báo tên đặt phòng & số đêm lưu trú',
        keywords: ['reservation', 'booked', 'name', 'nights', 'check in', 'passport']
      },
      {
        id: 'm2',
        textVi: 'Hỏi giờ ăn sáng, mật khẩu Wi-Fi hoặc trả phòng muộn',
        keywords: ['breakfast', 'wifi', 'wi-fi', 'checkout', 'check-out', 'included', 'time']
      },
      {
        id: 'm3',
        textVi: 'Dùng "Could you / Would it be possible..." xin phòng yên tĩnh',
        keywords: ['could', 'would', 'possible', 'quiet', 'floor', 'away from', 'elevator']
      }
    ],
    openingEn: 'Good afternoon and welcome to Riverside Hotel! How may I assist you today?',
    openingVi: 'Chào buổi chiều và chào mừng quý khách tới khách sạn Riverside! Tôi có thể hỗ trợ gì cho bạn ạ?',
    initialHints: {
      level1Keywords: ['check in', 'reservation under', 'three nights'],
      level2Frame: "Hi! I'd like to ______. I have a ______ under the name ______.",
      level3Model: "Hi! I'd like to check in. I have a reservation for three nights under Minh Nguyen."
    },
    offlineTurns: [
      {
        replyEn: 'Welcome, Minh! Yes, I see your booking for a Deluxe Queen room for three nights. Do you have any room preferences?',
        replyVi: 'Chào mừng anh Minh! Vâng, tôi thấy đơn đặt phòng Deluxe Queen 3 đêm của anh. Anh có yêu cầu gì thêm về phòng không ạ?',
        hints: {
          level1Keywords: ['Would it be possible', 'quiet room', 'high floor'],
          level2Frame: '______ to get a ______? I work online in the evenings.',
          level3Model: 'Would it be possible to have a quiet room on a higher floor, away from the elevator?'
        }
      },
      {
        replyEn: "Certainly! We have Room 805 on the top floor overlooking the river—super quiet. Would you like to know about breakfast and Wi-Fi?",
        replyVi: 'Chắc chắn rồi ạ! Chúng tôi có phòng 805 ở tầng cao nhất nhìn ra sông — cực kỳ yên tĩnh. Anh có cần hỏi thêm về bữa sáng và Wi-Fi không ạ?',
        hints: {
          level1Keywords: ['Is breakfast included', 'What time', 'Wi-Fi password'],
          level2Frame: 'Yes, ______? And what time ______?',
          level3Model: 'Yes, is breakfast included, and what time is check-out on Sunday?'
        }
      },
      {
        replyEn: "Breakfast is included from 6:30 to 10:00 a.m. on the 2nd floor, and check-out is at noon. Here is your key card—enjoy your stay!",
        replyVi: 'Bữa sáng đã bao gồm từ 6:30 đến 10:00 tại tầng 2, và giờ trả phòng là 12 giờ trưa ạ. Đây là thẻ phòng của anh — chúc anh kỳ nghỉ vui vẻ!',
        hints: {
          level1Keywords: ['Thank you', 'helpful'],
          level2Frame: 'Thank you so much, ______!',
          level3Model: 'Thank you so much, you’ve been super helpful!'
        }
      }
    ]
  },
  {
    slug: 'problem-solving-client',
    titleVi: 'Xử lý sự cố & Thương lượng Deadline với Khách hàng',
    titleEn: 'Problem Solving & Client Negotiation',
    topic: 'Communication',
    level: 'B2',
    persona: 'David — Khách hàng doanh nghiệp khó tính nhưng hợp lý',
    descriptionVi:
      'Giữ bình tĩnh xin lỗi chuyên nghiệp, giải thích nguyên nhân (because of / passive voice) và đề xuất phương án bù đắp (Conditional Type 1–2).',
    targetPhrases: ['unexpected delay', 'because of', 'if we prioritize', 'look forward to'],
    missions: [
      {
        id: 'm1',
        textVi: 'Thừa nhận sự chậm trễ lịch sự & nêu lý do khách quan',
        keywords: ['apologize', 'sorry', 'delay', 'because', 'due to', 'unexpected']
      },
      {
        id: 'm2',
        textVi: 'Đề xuất phương án khắc phục cụ thể (dùng Câu điều kiện / Timeline)',
        keywords: ['if', 'can', 'deliver', 'send', 'prioritize', 'tomorrow', 'would', 'solution']
      },
      {
        id: 'm3',
        textVi: 'Cam kết cập nhật tiến độ đều đặn để giữ niềm tin',
        keywords: ['update', 'keep you posted', 'ensure', 'track', 'forward']
      }
    ],
    openingEn: "Hi there. Thanks for hopping on this call. Honestly, we're a bit worried because the updated prototype hasn't arrived yet. What happened?",
    openingVi: 'Chào bạn. Cảm ơn đã vào cuộc gọi này. Thực lòng chúng tôi hơi lo vì bản mẫu cập nhật vẫn chưa gửi tới. Đã có chuyện gì vậy?',
    initialHints: {
      level1Keywords: ['sincerely apologize', 'unexpected issue', 'due to'],
      level2Frame: 'I sincerely ______ for the delay. Due to ______, the testing took longer than expected.',
      level3Model: 'I sincerely apologize for the delay, David. Due to an unexpected server issue, our final testing took longer than planned.'
    },
    offlineTurns: [
      {
        replyEn: 'I see, things happen in tech—but our executive demo is on Thursday morning. What can we realistically expect by tomorrow?',
        replyVi: 'Tôi hiểu, làm kỹ thuật thì hay phát sinh — nhưng buổi demo cho ban giám đốc diễn ra sáng thứ Năm. Thực tế đến ngày mai các bạn giao được gì?',
        hints: {
          level1Keywords: ['If we prioritize', 'core features', 'by 2 p.m. tomorrow'],
          level2Frame: 'If we ______, we can deliver ______ by tomorrow afternoon.',
          level3Model: 'If we prioritize the three core demo flows first, we can deliver a stable link by 2 p.m. tomorrow so you have time to review.'
        }
      },
      {
        replyEn: "That actually sounds reasonable if the core demo flows work smoothly. How will we stay aligned until then?",
        replyVi: 'Nghe hợp lý đấy nếu 3 luồng demo chính chạy mượt. Từ giờ đến lúc đó hai bên phối hợp cập nhật thế nào?',
        hints: {
          level1Keywords: ['keep you updated', 'every four hours', 'look forward to'],
          level2Frame: "I'll ______ every few hours and ______.",
          level3Model: "I'll send you a quick progress update at 10 a.m. and 2 p.m., and I look forward to showing you the build tomorrow."
        }
      },
      {
        replyEn: 'Appreciate your transparency and clear action plan. Speak tomorrow at 2 p.m.!',
        replyVi: 'Đánh giá cao sự minh bạch và kế hoạch hành động rõ ràng của bạn. Hẹn mai 2 giờ chiều trao đổi nhé!',
        hints: {
          level1Keywords: ['Thank you for understanding', 'Speak tomorrow'],
          level2Frame: 'Thank you for ______! Speak tomorrow.',
          level3Model: 'Thank you for your patience and understanding! Speak tomorrow.'
        }
      }
    ]
  },
  {
    slug: 'job-interview-intro',
    titleVi: 'Phỏng vấn Xin việc: Giới thiệu & Xử lý Câu hỏi Khó',
    titleEn: 'Job Interview & Behavioral Answers',
    topic: 'Communication',
    level: 'B2-C1',
    persona: 'Ms. Rachel — Trưởng phòng Nhân sự (Hiring Manager)',
    descriptionVi:
      'Trình bày thế mạnh cô đọng (STAR), giải thích một thử thách đã vượt qua và đặt lại 1 câu hỏi sắc sảo cho nhà tuyển dụng.',
    targetPhrases: ['specialize in', 'challenging situation', 'turned out to be', 'could you share'],
    missions: [
      {
        id: 'm1',
        textVi: 'Giới thiệu bản thân ngắn gọn trong 2–3 câu gắn kết quả cụ thể',
        keywords: ['years', 'experience', 'focus', 'work', 'built', 'background', 'specialize']
      },
      {
        id: 'm2',
        textVi: 'Kể 1 tình huống giải quyết vấn đề & bài học rút ra',
        keywords: ['challenge', 'problem', 'solved', 'learned', 'team', 'result', 'improved']
      },
      {
        id: 'm3',
        textVi: 'Đặt lại 1 câu hỏi thông minh về đội ngũ hoặc kỳ vọng vị trí',
        keywords: ['question', 'team', 'success', 'culture', 'first 90 days', 'expect']
      }
    ],
    openingEn: "Welcome! Thanks so much for making time today. To kick things off, could you briefly walk me through your background?",
    openingVi: 'Chào mừng bạn! Cảm ơn rất nhiều đã dành thời gian hôm nay. Để bắt đầu, bạn có thể giới thiệu ngắn gọn về kinh nghiệm của mình không?',
    initialHints: {
      level1Keywords: ['years of experience', 'focus on', 'enjoy solving'],
      level2Frame: 'Thanks for having me! I have ______ working in ______, and recently I focused on ______.',
      level3Model: 'Thanks for having me! I have several years of experience building web applications, and recently I focused on improving reliability and user experience.'
    },
    offlineTurns: [
      {
        replyEn: "Great summary! Tell me about a time you faced a tight deadline or tough bug—how did you handle it?",
        replyVi: 'Tóm tắt rất hay! Hãy kể về một lần bạn đối mặt với deadline gấp hoặc lỗi hóc búa — bạn đã xử lý thế nào?',
        hints: {
          level1Keywords: ['broke it down', 'collaborated with', 'turned out'],
          level2Frame: 'Once we faced ______. I ______ with the team, and it ______ smoothly.',
          level3Model: 'Once we had an urgent production issue before launch. I broke it down step by step with my team, stayed calm, and we shipped on time.'
        }
      },
      {
        replyEn: 'Love that structured approach! Before we wrap up, do you have any questions for me about the team or the role?',
        replyVi: 'Tôi rất thích cách tiếp cận có hệ thống đó! Trước khi kết thúc, bạn có câu hỏi nào cho tôi về đội ngũ hay vị trí này không?',
        hints: {
          level1Keywords: ['What does success look like', 'first 90 days', 'team culture'],
          level2Frame: 'Yes, I’d love to ask: ______ in the first three months?',
          level3Model: 'Yes, could you share what success looks like for someone in this role during their first 90 days?'
        }
      },
      {
        replyEn: "That's a thoughtful question! Our priority in the first 90 days is smooth onboarding and owning one end-to-end feature. We'll be in touch soon!",
        replyVi: 'Câu hỏi rất sâu sắc! Ưu tiên trong 90 ngày đầu là làm quen mượt mà và làm chủ trọn vẹn 1 tính năng. Chúng tôi sẽ liên hệ bạn sớm nhé!',
        hints: {
          level1Keywords: ['Thank you for your time', 'look forward to hearing from you'],
          level2Frame: 'Thank you so much for ______, Rachel! I ______.',
          level3Model: 'Thank you so much for your time today, Rachel! I look forward to hearing from you.'
        }
      }
    ]
  }
];

export function getScenarioBySlug(slug) {
  return CONVERSATION_SCENARIOS.find((s) => s.slug === slug) || null;
}

export function buildCustomScenario({
  titleVi = '',
  topic = 'Giao tiếp tự do',
  level = 'B1',
  persona = 'Giáo viên Tiếng Anh bản xứ thân thiện',
  customContext = ''
}) {
  const cleanTopic = String(topic || 'Giao tiếp thực tế').trim();
  const cleanTitle = String(titleVi || cleanTopic).trim();
  const cleanLevel = String(level || 'B1').trim();
  const cleanPersona = String(persona || 'Giáo viên Tiếng Anh thân thiện').trim();
  const cleanContext = String(customContext || cleanTopic).trim();

  return {
    slug: `custom-${Date.now()}`,
    titleVi: cleanTitle,
    titleEn: `Custom Roleplay: ${cleanTopic}`,
    topic: cleanTopic,
    level: cleanLevel,
    persona: cleanPersona,
    customContext: cleanContext,
    descriptionVi: cleanContext,
    targetPhrases: ['Could you clarify...', 'In my opinion...', 'That makes sense', 'Thank you for helping'],
    missions: [
      {
        id: 'm1',
        textVi: 'Mở đầu tình huống & nêu rõ mục tiêu cuộc trò chuyện',
        keywords: ['hi', 'hello', 'today', 'want', 'would like', 'need', 'about']
      },
      {
        id: 'm2',
        textVi: 'Trao đổi chi tiết bằng ít nhất 2 câu hoàn chỉnh',
        keywords: ['because', 'so', 'think', 'prefer', 'could', 'when', 'if', 'we']
      },
      {
        id: 'm3',
        textVi: 'Chốt lại giải pháp hoặc lời chào kết thúc lịch sự',
        keywords: ['thank', 'thanks', 'great', 'agree', 'plan', 'soon', 'bye', 'day']
      }
    ],
    openingEn: `Hi! Let's practice your scenario (${cleanTopic}) at ${cleanLevel} level. I'll play "${cleanPersona}". Whenever you're ready, go ahead and start the conversation!`,
    openingVi: `Chào bạn! Mình cùng luyện tình huống "${cleanTopic}" ở trình độ ${cleanLevel} nhé. Mình sẽ đóng vai "${cleanPersona}". Bất cứ khi nào sẵn sàng, bạn hãy mở lời trước nhé!`,
    initialHints: {
      level1Keywords: ['Hi, nice to meet you', 'I want to talk about...', 'Could you help me with...'],
      level2Frame: "Hi! Today I'd like to discuss ______. Could we ______?",
      level3Model: `Hi! Thanks for taking the time to talk with me about ${cleanTopic}. How are things going on your side?`
    },
    offlineTurns: [
      {
        replyEn: "That's super clear! Tell me a little more detail about what you prefer or need next.",
        replyVi: 'Rõ ràng lắm! Bạn chia sẻ thêm chút chi tiết xem bước tiếp theo bạn mong muốn hoặc cần gì nhé.',
        hints: {
          level1Keywords: ['Actually', 'because', 'I would prefer'],
          level2Frame: 'Actually, I would prefer ______ because ______.',
          level3Model: 'Actually, I would prefer to keep things simple first because we only have a few days left.'
        }
      },
      {
        replyEn: 'That makes total sense! What do you suggest we agree on so both sides feel comfortable?',
        replyVi: 'Hoàn toàn hợp lý! Vậy bạn đề xuất chúng ta chốt phương án nào để cả hai bên đều thoải mái?',
        hints: {
          level1Keywords: ['How about', 'Does that work for you?', 'Sounds like a plan'],
          level2Frame: 'How about we ______? Does that work for you?',
          level3Model: 'How about we start with that plan tomorrow morning? Does that work for you?'
        }
      },
      {
        replyEn: "Sounds like a solid plan! You expressed your ideas clearly—thank you and talk soon!",
        replyVi: 'Chốt phương án đó nhé! Bạn diễn đạt ý rất rõ ràng — cảm ơn bạn và hẹn gặp lại sớm!',
        hints: {
          level1Keywords: ['Thanks so much', 'Have a great day'],
          level2Frame: 'Thank you so much! ______!',
          level3Model: 'Thank you so much for your help! Have a great day!'
        }
      }
    ]
  };
}
