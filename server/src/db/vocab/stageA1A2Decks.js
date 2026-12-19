/**
 * Oxford 3000 A1 & A2 + Cambridge English File (Beginner & Elementary)
 * 12 Dedicated Decks (6 A1 + 6 A2) x 12 Collocations = 144 High-Frequency Chunks
 * IMPORTANT: Never use console.log inside server/src/db/*
 */

const c = (term, phonetic, partOfSpeech, meaningVi, collocation, exampleEn, exampleVi, memoryTip) => ({
  term,
  phonetic,
  partOfSpeech,
  meaningVi,
  collocation,
  exampleEn,
  exampleVi,
  memoryTip
});

export const STAGE_A1_A2_DECKS = [
  // ==================== STAGE 1 · A1 (6 DECKS x 12 = 72 CARDS) ====================
  {
    title: '[A1] Chào hỏi & Sinh hoạt hằng ngày (Daily Routines)',
    description: 'Chuẩn Oxford 3000 A1 & English File Beginner: 12 cụm chào hỏi và lịch sinh hoạt hằng ngày.',
    category: 'Daily Life',
    level: 'A1',
    source: 'mcp_teacher',
    cards: [
      c("How's it going?", '/haʊz ɪt ˈɡoʊ.ɪŋ/', 'phrase', 'Dạo này sao rồi? / Mọi chuyện ổn chứ?', "How's it going? / Pretty good!", "Hey Minh, how's it going? — Pretty good, thanks!", 'Chào Minh, dạo này sao rồi? — Khá ổn, cảm ơn nhé!', 'Tự nhiên hơn hẳn "How are you?" khi chào đồng nghiệp, bạn bè.'),
      c('wake up early', '/weɪk ʌp ˈɜːr.li/', 'verb phrase', 'thức dậy sớm', 'wake up early on weekdays', 'I usually wake up early at 6:30 before the house gets noisy.', 'Tôi thường thức dậy sớm lúc 6h30 trước khi nhà bắt đầu ồn.', 'wake up = tỉnh mắt dậy; get up = bước chân ra khỏi giường.'),
      c('get ready for work', '/ɡet ˈred.i fɔːr wɜːrk/', 'verb phrase', 'chuẩn bị sẵn sàng đi làm', 'get ready for work / school', 'It takes me twenty minutes to get ready for work every morning.', 'Tôi mất 20 phút để chuẩn bị đi làm mỗi sáng.', 'Cụm cố định: get ready for + công việc/chuyến đi.'),
      c('brush my teeth', '/brʌʃ maɪ tiːθ/', 'verb phrase', 'đánh răng', 'brush my teeth after breakfast', 'I always brush my teeth and wash my face right after waking up.', 'Tôi luôn đánh răng và rửa mặt ngay sau khi thức dậy.', 'Nhớ dùng "teeth" (số nhiều), không nói "brush my tooth".'),
      c('take a shower', '/teɪk ə ˈʃaʊ.ər/', 'verb phrase', 'tắm vòi hoa sen', 'take a quick shower', 'I take a quick shower in the evening to relax after work.', 'Tôi tắm nhanh buổi tối để thư giãn sau giờ làm.', 'Anh-Mỹ dùng "take a shower", Anh-Anh hay dùng "have a shower".'),
      c('make the bed', '/meɪk ðə bed/', 'verb phrase', 'dọn giường gọn gàng', 'make the bed every morning', 'Making the bed takes two minutes and starts my day neatly.', 'Dọn giường chỉ mất 2 phút nhưng giúp bắt đầu ngày mới gọn gàng.', 'Không dùng "do the bed" — luôn là "make the bed".'),
      c('head out', '/hed aʊt/', 'phrasal verb', 'rời nhà / xuất phát đi', 'head out to work / head out now', 'I am about to head out, so call me if you need anything.', 'Tôi sắp ra khỏi nhà rồi, cần gì thì gọi nhé.', 'Tự nhiên và gọn hơn nhiều so với "leave the house".'),
      c('get home late', '/ɡet hoʊm leɪt/', 'verb phrase', 'về đến nhà muộn', 'get home late from work', 'I got home late yesterday because I had to finish a task.', 'Hôm qua tôi về nhà muộn vì phải làm nốt một việc.', 'Không thêm "to" trước home: nói "get home", KHÔNG nói "get to home".'),
      c('do the dishes', '/duː ðə ˈdɪʃ.ɪz/', 'verb phrase', 'rửa bát đĩa', 'do the dishes after dinner', 'My partner cooks dinner and I usually do the dishes.', 'Bạn đời tôi nấu cơm tối còn tôi thường rửa bát.', 'Việc nhà lặp lại thường dùng "do": do the dishes, do the laundry.'),
      c('take a short break', '/teɪk ə ʃɔːrt breɪk/', 'verb phrase', 'nghỉ giải lao ngắn', 'take a short break from screens', 'I take a short break every hour to stretch my legs.', 'Cứ mỗi tiếng tôi nghỉ ngắn một chút để duỗi chân.', 'Cụm cực hay dùng cả khi học lẫn khi làm việc.'),
      c('get some sleep', '/ɡet sʌm sliːp/', 'verb phrase', 'đi ngủ một giấc', 'get some sleep tonight', 'You look exhausted — go home and get some sleep.', 'Bạn trông mệt rồi đấy — về nhà ngủ một giấc đi.', 'Nghe ấm áp, tự nhiên hơn "go to sleep" đơn thuần.'),
      c('Nice to meet you', '/naɪs tu miːt juː/', 'phrase', 'Rất vui được gặp bạn', 'Nice to meet you too', "Hi, I'm Nam. Nice to meet you! — Nice to meet you too!", 'Chào bạn, mình là Nam. Rất vui được gặp bạn!', 'Chỉ dùng lần đầu gặp mặt; lần sau gặp lại nói "Nice to see you again".')
    ]
  },
  {
    title: '[A1] Gọi món, Ăn uống & Quán cà phê (Food & Coffee Shop)',
    description: 'Chuẩn Oxford 3000 A1 & English File Beginner: 12 cụm gọi đồ ăn, cà phê và thanh toán tự nhiên.',
    category: 'Food & Dining',
    level: 'A1',
    source: 'mcp_teacher',
    cards: [
      c('Could I have...?', '/kʊd aɪ hæv/', 'phrase', 'Cho tôi gọi món... được không?', 'Could I have an iced latte, please?', 'Could I have an iced coffee with less sugar, please?', 'Cho tôi một ly cà phê đá ít đường nhé?', 'Lịch sự hơn hẳn "I want..." khi gọi món.'),
      c('for here or to go', '/fɔːr hɪr ɔːr tu ɡoʊ/', 'phrase', 'dùng tại quán hay mang đi', 'Is that for here or to go?', 'To go, please — I am heading to the office.', 'Cho tôi mang đi nhé — tôi đang trên đường đến công ty.', 'Câu nhân viên quán hỏi nhiều nhất tại quán cà phê Mỹ.'),
      c('grab a quick bite', '/ɡræb ə kwɪk baɪt/', 'verb phrase', 'ăn nhanh một chút gì đó', 'grab a quick bite for lunch', "Let's grab a quick bite before the afternoon meeting.", 'Đi ăn nhanh chút gì trước cuộc họp chiều nhé.', 'grab = lấy nhanh, cực phổ biến trong giao tiếp.'),
      c('less sugar, less ice', '/les ˈʃʊɡ.ər les aɪs/', 'phrase', 'ít đường, ít đá', 'make it less sugar and less ice', 'Could you make this milk tea less sugar and less ice?', 'Bạn pha trà sữa này ít đường, ít đá giúp mình nhé?', 'Dùng "less" cho danh từ không đếm được (sugar, ice).'),
      c('on the side', '/ɑːn ðə saɪd/', 'phrase', 'để riêng ra bên cạnh (nước sốt/đá)', 'sauce on the side', 'I will take the grilled chicken with the sauce on the side.', 'Tôi gọi gà nướng và để nước sốt riêng nhé.', 'Rất hữu ích khi ăn ở nhà hàng Tây hoặc gọi salad.'),
      c('eat out', '/iːt aʊt/', 'phrasal verb', 'đi ăn ngoài hàng', 'eat out on weekends', 'We rarely eat out on weekdays to save money.', 'Ngày thường chúng tôi ít đi ăn ngoài để tiết kiệm.', 'Trái nghĩa là "eat in" hoặc "cook at home".'),
      c('order takeout', '/ˈɔːr.dər ˈteɪk.aʊt/', 'verb phrase', 'đặt đồ ăn giao về nhà', 'order takeout tonight', "I'm too tired to cook, so let's order takeout.", 'Hôm nay mệt quá không nấu nổi, đặt đồ giao về ăn nhé.', 'Takeout (Mỹ) = Takeaway (Anh).'),
      c('be allergic to', '/bi əˈlɜːr.dʒɪk tu/', 'adjective phrase', 'bị dị ứng với món gì', 'be allergic to peanuts / seafood', 'Just a note — I am allergic to peanuts.', 'Lưu ý nhỏ nhé — tôi bị dị ứng với đậu phộng.', 'Cụm sinh tồn cực quan trọng khi đi du lịch nước ngoài.'),
      c('taste delicious', '/teɪst dɪˈlɪʃ.əs/', 'verb phrase', 'nếm rất ngon miệng', 'taste really delicious', 'This pho broth tastes delicious and fresh.', 'Nước dùng phở này nếm rất ngon và thanh.', 'Sau "taste" dùng trực tiếp tính từ (delicious), không dùng trạng từ.'),
      c('split the bill', '/splɪt ðə bɪl/', 'verb phrase', 'chia đều hóa đơn tiền ăn', 'split the bill evenly', 'Shall we split the bill, or can I get this one?', 'Chúng ta chia đôi hóa đơn hay để mình mời bữa này?', 'Rất tự nhiên khi đi ăn nhóm với đồng nghiệp.'),
      c('pay by card', '/peɪ baɪ kɑːrd/', 'verb phrase', 'thanh toán bằng thẻ', 'pay by card / pay in cash', 'Can I pay by card, or is this shop cash only?', 'Tôi trả bằng thẻ được không hay quán chỉ nhận tiền mặt?', 'Nhớ cặp chuẩn: "by card" nhưng "in cash".'),
      c('keep the change', '/kiːp ðə tʃeɪndʒ/', 'phrase', 'giữ luôn tiền thừa nhé (tiền tip)', 'Here you go — keep the change', 'Thanks for the fast delivery, please keep the change.', 'Cảm ơn giao hàng nhanh nhé, bạn giữ luôn tiền thừa đi.', 'change ở đây nghĩa là tiền lẻ/tiền thối lại.')
    ]
  },
  {
    title: '[A1] Gia đình, Nhà cửa & Không gian sống (Family & Home)',
    description: 'Chuẩn Oxford 3000 A1 & English File Beginner: 12 cụm mô tả gia đình, căn hộ và sinh hoạt tại nhà.',
    category: 'Daily Life',
    level: 'A1',
    source: 'mcp_teacher',
    cards: [
      c('live with my family', '/lɪv wɪð maɪ ˈfæm.ə.li/', 'verb phrase', 'sống cùng gia đình', 'live with my parents / roommates', 'I live with my family in a quiet neighborhood.', 'Tôi sống cùng gia đình ở một khu phố yên tĩnh.', 'Luôn dùng giới từ "with" khi nói sống cùng ai.'),
      c('close to my parents', '/kloʊs tu maɪ ˈper.ənts/', 'adjective phrase', 'thân thiết với bố mẹ', 'be very close to someone', 'I am very close to my parents and call them every Sunday.', 'Tôi rất thân với bố mẹ và gọi về mỗi Chủ nhật.', 'close /kloʊs/ (tính từ: gần gũi) đọc âm /s/, khác close /kloʊz/ (đóng cửa).'),
      c('get along well with', '/ɡet əˈlɔːŋ wel wɪð/', 'phrasal verb', 'hòa thuận, hợp tính với ai', 'get along well with roommates', 'Luckily, I get along well with all my neighbors.', 'May mắn là tôi rất hòa thuận với hàng xóm xung quanh.', 'Cụm cực hay dùng cho cả gia đình và đồng nghiệp.'),
      c('a cozy apartment', '/ə ˈkoʊ.zi əˈpɑːrt.mənt/', 'noun phrase', 'một căn hộ ấm cúng', 'rent a cozy apartment', 'They moved into a cozy apartment near the park.', 'Họ vừa chuyển vào một căn hộ ấm cúng gần công viên.', 'cozy = nhỏ nhắn nhưng ấm áp, dễ chịu.'),
      c('plenty of natural light', '/ˈplen.ti əv ˈnætʃ.ər.əl laɪt/', 'noun phrase', 'nhiều ánh sáng tự nhiên', 'get plenty of natural light', 'My favorite room is the living room because it gets plenty of natural light.', 'Phòng tôi thích nhất là phòng khách vì có rất nhiều ánh sáng tự nhiên.', 'plenty of = rất nhiều (dùng được cho cả đếm được và không đếm được).'),
      c('tidy up the room', '/ˈtaɪ.di ʌp ðə ruːm/', 'phrasal verb', 'dọn dẹp gọn gàng căn phòng', 'tidy up before guests arrive', 'Let me tidy up my desk before starting the video call.', 'Để tôi dọn gọn bàn làm việc trước khi gọi video.', 'tidy up nghe thân thiện và tự nhiên hơn "clean" chung chung.'),
      c('take out the trash', '/teɪk aʊt ðə træʃ/', 'verb phrase', 'mang rác đi đổ', 'take out the trash at night', 'Do not forget to take out the trash before 8 PM.', 'Đừng quên mang rác đi đổ trước 8 giờ tối nhé.', 'trash (Mỹ) = rubbish (Anh).'),
      c('do the laundry', '/duː ðə ˈlɔːn.dri/', 'verb phrase', 'giặt giũ quần áo', 'do the laundry on Sundays', 'I usually do the laundry and fold my clothes on Sunday mornings.', 'Tôi thường giặt và gấp quần áo vào sáng Chủ nhật.', 'Luôn dùng động từ "do", không dùng "wash the laundry".'),
      c('pay the rent', '/peɪ ðə rent/', 'verb phrase', 'trả tiền thuê nhà', 'pay the rent on the first', 'I transfer money to pay the rent at the start of every month.', 'Tôi chuyển khoản trả tiền thuê nhà vào đầu mỗi tháng.', 'rent (danh từ) = tiền thuê nhà hàng tháng.'),
      c('share a room with', '/ʃer ə ruːm wɪð/', 'verb phrase', 'ở ghép phòng với ai', 'share an apartment with a friend', 'When I was a student, I shared a room with my best friend.', 'Hồi sinh viên tôi ở ghép phòng với bạn thân.', 'share + thứ gì + with + ai.'),
      c('quiet neighborhood', '/ˈkwaɪ.ət ˈneɪ.bər.hʊd/', 'noun phrase', 'khu dân cư yên tĩnh', 'live in a quiet neighborhood', 'It is a safe and quiet neighborhood with many coffee shops.', 'Đây là khu dân cư an toàn, yên tĩnh và có nhiều quán cà phê.', 'Phân biệt quiet (/ˈkwaɪ.ət/ yên tĩnh) vs quite (/kwaɪt/ khá là).'),
      c('feel right at home', '/fiːl raɪt æt hoʊm/', 'idiom', 'cảm thấy thoải mái như ở nhà', 'make yourself feel right at home', 'Please come in, sit down, and feel right at home!', 'Mời vào, cứ ngồi tự nhiên như ở nhà nhé!', 'Câu mời khách cực kỳ lịch sự và ấm áp.')
    ]
  },
  {
    title: '[A1] Thời gian, Lịch hẹn & Thời tiết (Time & Weather)',
    description: 'Chuẩn Oxford 3000 A1 & English File Beginner: 12 cụm nói giờ, hẹn ngày và mở đầu bằng thời tiết.',
    category: 'Daily Life',
    level: 'A1',
    source: 'mcp_teacher',
    cards: [
      c('on time', '/ɑːn taɪm/', 'prepositional phrase', 'đúng giờ (không trễ)', 'arrive on time', 'The morning train always leaves right on time.', 'Chuyến tàu sáng luôn khởi hành đúng giờ.', 'on time = đúng giờ hẹn; in time = vừa kịp lúc.'),
      c('in a hurry', '/ɪn ə ˈhɜːr.i/', 'prepositional phrase', 'đang vội vàng', 'be in a hurry to leave', "Sorry, I'm in a hurry right now — can we talk later?", 'Xin lỗi, giờ tôi đang vội — lát nữa nói chuyện nhé?', 'Cụm cửa miệng siêu hay dùng khi cần rút ngắn cuộc trò chuyện.'),
      c('free this evening', '/friː ðɪs ˈiːv.nɪŋ/', 'adjective phrase', 'rảnh tối nay', 'Are you free this evening?', 'Are you free this evening? Let us grab some noodles.', 'Tối nay bạn có rảnh không? Đi ăn mì nhé.', 'Không thêm "in" trước "this evening" — nói thẳng "this evening".'),
      c('a couple of days', '/ə ˈkʌp.əl əv deɪz/', 'noun phrase', 'một vài ngày (khoảng 2–3 ngày)', 'in a couple of days', 'I will visit my hometown for a couple of days next week.', 'Tuần sau tôi sẽ về quê chơi vài ngày.', 'Nghe tự nhiên hơn hẳn "two or three days".'),
      c('every other day', '/ˈev.ri ˈʌð.ər deɪ/', 'adverb phrase', 'cách ngày (2 ngày một lần)', 'exercise every other day', 'I go jogging in the park every other day.', 'Tôi chạy bộ ở công viên cách ngày một lần.', 'every day = mỗi ngày; every other day = cách 1 ngày.'),
      c('check the weather forecast', '/tʃek ðə ˈweð.ər ˈfɔːr.kæst/', 'verb phrase', 'xem dự báo thời tiết', 'check the weather forecast before leaving', 'Always check the weather forecast before riding a motorbike.', 'Nhớ xem dự báo thời tiết trước khi đi xe máy nhé.', 'forecast = dự báo (dùng cả cho thời tiết và kinh doanh).'),
      c('pouring rain', '/ˈpɔːr.ɪŋ reɪn/', 'noun phrase', 'mưa như trút nước', 'caught in the pouring rain', 'Bring a raincoat — it is pouring rain outside.', 'Mang áo mưa đi — ngoài trời đang mưa như trút nước đấy.', 'Tự nhiên hơn hẳn "raining very heavily".'),
      c('hot and humid', '/hɑːt ænd ˈhjuː.mɪd/', 'adjective phrase', 'nóng và ẩm ướt', 'a hot and humid summer day', 'Summers in Hanoi can be really hot and humid.', 'Mùa hè ở Hà Nội thường rất nóng và oi ẩm.', 'Từ miêu tả thời tiết Việt Nam chuẩn nhất.'),
      c('cool breeze', '/kuːl briːz/', 'noun phrase', 'làn gió mát nhẹ', 'enjoy the cool breeze', 'Walking by the lake feels great with this cool breeze.', 'Đi dạo quanh hồ thật dễ chịu với làn gió mát này.', 'breeze = gió nhẹ dịu mát (khác wind = gió mạnh nói chung).'),
      c('day off', '/deɪ ɔːf/', 'noun phrase', 'ngày nghỉ phép / ngày nghỉ làm', 'have a day off tomorrow', 'Tomorrow is my day off, so I plan to sleep in.', 'Ngày mai là ngày nghỉ của tôi nên tôi định ngủ nướng.', 'take a day off = xin nghỉ một ngày.'),
      c('at the last minute', '/æt ðə læst ˈmɪn.ɪt/', 'prepositional phrase', 'vào phút chót', 'cancel at the last minute', 'They changed the meeting room at the last minute.', 'Họ đổi phòng họp ngay vào phút chót.', 'Dùng giới từ "at": at the last minute.'),
      c('look forward to', '/lʊk ˈfɔːr.wərd tu/', 'phrasal verb', 'rất mong chờ điều gì', 'look forward to seeing you', 'I really look forward to the long holiday next month.', 'Tôi rất mong chờ kỳ nghỉ lễ dài vào tháng tới.', 'Chú ý: sau "look forward to" là Danh từ hoặc V-ing (seeing you)!')
    ]
  },
  {
    title: '[A1] Sở thích, Thể thao & Cuối tuần (Hobbies & Free Time)',
    description: 'Chuẩn Oxford 3000 A1 & English File Beginner: 12 cụm trò chuyện về sở thích, thể thao và thư giãn.',
    category: 'Daily Life',
    level: 'A1',
    source: 'mcp_teacher',
    cards: [
      c('in my free time', '/ɪn maɪ friː taɪm/', 'prepositional phrase', 'vào thời gian rảnh', 'What do you do in your free time?', 'In my free time, I enjoy listening to podcasts and cooking.', 'Lúc rảnh tôi thích nghe podcast và nấu ăn.', 'Cụm mở đầu kinh điển khi hỏi/trả lời về sở thích.'),
      c('be really into', '/bi ˈrɪə.li ˈɪn.tuː/', 'phrase', 'rất mê, cực thích cái gì', 'be really into photography / football', "I'm really into sci-fi movies and board games lately.", 'Gần đây tôi rất mê phim khoa học viễn tưởng và board game.', 'Sống động hơn hẳn "I like..." lặp đi lặp lại.'),
      c('hang out with friends', '/hæŋ aʊt wɪð frendz/', 'phrasal verb', 'đi chơi, tụ tập với bạn bè', 'hang out at a cafe', 'We usually hang out with friends on Saturday nights.', 'Chúng tôi hay tụ tập bạn bè vào tối thứ Bảy.', 'hang out = đi chơi thư giãn không gò bó.'),
      c('work out at the gym', '/wɜːrk aʊt æt ðə dʒɪm/', 'phrasal verb', 'tập thể dục/tập gym', 'work out three times a week', 'I try to work out for thirty minutes after finishing work.', 'Tôi cố tập thể dục 30 phút sau khi xong việc.', 'work out = tập luyện thể chất (khác work = làm việc).'),
      c('go for a walk', '/ɡoʊ fɔːr ə wɔːk/', 'verb phrase', 'đi dạo bộ', 'go for a walk in the park', 'Going for a short walk after dinner helps me digest better.', 'Đi dạo một chút sau bữa tối giúp tôi dễ tiêu hơn.', 'Tương tự: go for a run, go for a swim.'),
      c('binge-watch a series', '/bɪndʒ wɑːtʃ ə ˈsɪr.iːz/', 'verb phrase', 'cày liền nhiều tập phim bộ', 'binge-watch a show on weekends', 'I stayed up late to binge-watch a new detective series.', 'Tôi thức khuya cày liền mấy tập phim trinh thám mới.', 'Từ cực phổ biến trong giao tiếp đời sống hiện đại.'),
      c('listen to podcasts', '/ˈlɪs.ən tu ˈpɑːd.kæsts/', 'verb phrase', 'nghe podcast', 'listen to English podcasts while commuting', 'I listen to short English podcasts on my way to work.', 'Tôi nghe podcast tiếng Anh ngắn trên đường đi làm.', 'Luôn có giới từ "to" sau listen: listen TO music/podcasts.'),
      c('sleep in', '/sliːp ɪn/', 'phrasal verb', 'ngủ nướng (ngủ muộn hơn thường lệ)', 'sleep in on Sunday mornings', 'I love being able to sleep in on rainy Sunday mornings.', 'Tôi thích cảm giác được ngủ nướng vào sáng Chủ nhật mưa.', 'Cụm ngắn 2 từ diễn đạt cực chuẩn nghĩa "ngủ nướng".'),
      c('try something new', '/traɪ ˈsʌm.θɪŋ nuː/', 'verb phrase', 'thử trải nghiệm điều mới mẻ', 'try a new recipe / hobby', 'This year I want to try something new like swimming.', 'Năm nay tôi muốn thử điều mới mẻ như đi bơi.', 'Tính từ đứng SAU "something": something new (không nói new something).'),
      c('stay indoors', '/steɪ ɪnˈdɔːrz/', 'verb phrase', 'ở trong nhà (không ra ngoài)', 'stay indoors on a hot afternoon', 'It was too hot, so we decided to stay indoors and read.', 'Trời nóng quá nên chúng tôi quyết định ở nhà đọc sách.', 'Trái nghĩa: go outdoors / spend time outdoors.'),
      c('recharge my batteries', '/ˌriːˈtʃɑːrdʒ maɪ ˈbæt.ər.iz/', 'idiom', 'nạp lại năng lượng nghỉ ngơi', 'take the weekend to recharge', 'A quiet Sunday at home really helps me recharge my batteries.', 'Một ngày Chủ nhật yên tĩnh ở nhà giúp tôi nạp lại năng lượng.', 'Thành ngữ dễ nhớ, dùng cực hay cho dân công sở.'),
      c('have a great time', '/hæv ə ɡreɪt taɪm/', 'verb phrase', 'có khoảng thời gian thật vui', 'Hope you have a great time!', 'Thanks for inviting me — I had a great time tonight!', 'Cảm ơn đã mời mình — tối nay mình vui lắm!', 'Dùng làm câu cảm ơn cuối buổi đi chơi cực kỳ tự nhiên.')
    ]
  },
  {
    title: '[A1] Phố xá, Địa điểm & Hỏi đường (Places & Directions)',
    description: 'Chuẩn Oxford 3000 A1 & English File Beginner: 12 cụm hỏi đường, mô tả vị trí và nhờ giúp đỡ lịch sự.',
    category: 'Travel & Plans',
    level: 'A1',
    source: 'mcp_teacher',
    cards: [
      c('Excuse me, could you tell me...?', '/ɪkˈskjuːz mi kʊd juː tel mi/', 'phrase', 'Xin lỗi, bạn có thể chỉ cho tôi...?', 'Excuse me, could you tell me where the station is?', 'Excuse me, could you tell me how to get to the nearest ATM?', 'Xin lỗi, bạn chỉ giúp tôi đường ra cây ATM gần nhất được không?', 'Cụm mở lời chuẩn mực nhất khi nhờ người lạ ngoài đường.'),
      c('go straight ahead', '/ɡoʊ streɪt əˈhed/', 'verb phrase', 'đi thẳng về phía trước', 'go straight ahead for two blocks', 'Go straight ahead for two blocks, then turn left.', 'Đi thẳng qua hai dãy nhà rồi rẽ trái nhé.', 'straight đọc /streɪt/ (chữ gh bị câm).'),
      c('turn left / turn right', '/tɜːrn left tɜːrn raɪt/', 'verb phrase', 'rẽ trái / rẽ phải', 'turn right at the traffic light', 'Turn right at the next traffic light and you will see the pharmacy.', 'Rẽ phải ở đèn đỏ kế tiếp là bạn sẽ thấy hiệu thuốc.', 'Luôn dùng "at" với ngã tư/đèn giao thông: at the traffic light.'),
      c('right across from', '/raɪt əˈkrɔːs frʌm/', 'prepositional phrase', 'nằm ngay đối diện', 'right across from the supermarket', 'The coffee shop is right across from the main post office.', 'Quán cà phê nằm ngay đối diện bưu điện trung tâm.', '"right" thêm vào trước giúp nhấn mạnh nghĩa "ngay sát/ngay đối diện".'),
      c('just around the corner', '/dʒʌst əˈraʊnd ðə ˈkɔːr.nər/', 'phrase', 'ngay góc phố gần đây thôi', 'a convenience store just around the corner', 'Do not worry, the pharmacy is just around the corner.', 'Đừng lo, hiệu thuốc nằm ngay góc phố đằng kia thôi.', 'Cũng dùng ẩn dụ cho thời gian: "Tet is just around the corner".'),
      c('within walking distance', '/wɪˈðɪn ˈwɔː.kɪŋ ˈdɪs.təns/', 'phrase', 'trong tầm đi bộ được', 'everything is within walking distance', 'Our hotel is great because the beach is within walking distance.', 'Khách sạn rất tiện vì bãi biển đi bộ vài phút là tới.', 'Cụm cực hay khi khen vị trí nhà ở hoặc khách sạn.'),
      c('take the bus / subway', '/teɪk ðə bʌs/', 'verb phrase', 'bắt xe buýt / đi tàu điện ngầm', 'take the bus downtown', 'You can take bus number 14 straight to the city center.', 'Bạn có thể bắt xe buýt số 14 đi thẳng vào trung tâm.', 'Dùng "take" với phương tiện công cộng: take a taxi/bus/train.'),
      c('get off at the next stop', '/ɡet ɔːf æt ðə nekst stɑːp/', 'phrasal verb', 'xuống xe ở trạm tiếp theo', 'get on / get off the bus', 'Could you tell me if I should get off at the next stop?', 'Bạn cho tôi hỏi trạm tới tôi có nên xuống xe chưa?', 'Xe buýt/tàu lớn dùng get on / get off; xe hơi dùng get in / get out.'),
      c('at the end of the street', '/æt ði end əv ðə striːt/', 'prepositional phrase', 'ở cuối con phố', 'located at the end of the street', 'There is a great bakery right at the end of the street.', 'Có một tiệm bánh rất ngon ngay cuối con phố.', 'Nhớ dùng "at the end of..." (không dùng in).'),
      c('you cannot miss it', '/juː ˈkæn.ɑːt mɪs ɪt/', 'phrase', 'rất dễ thấy, không thể đi nhầm được', 'It is a big blue building — you cannot miss it', 'The library is right next to the park — you cannot miss it.', 'Thư viện nằm sát công viên — rất dễ thấy không thể nhầm được.', 'Câu chốt cực kỳ thân thiện khi chỉ đường xong.'),
      c('ask for directions', '/æsk fɔːr dəˈrek.ʃənz/', 'verb phrase', 'hỏi đường', 'stop and ask for directions', 'My phone battery died, so I had to ask a local for directions.', 'Điện thoại hết pin nên tôi phải hỏi đường người dân địa phương.', 'directions (luôn có s) = lời chỉ đường.'),
      c('open 24/7', '/ˈoʊ.pən ˈtwen.ti fɔːr ˈsev.ən/', 'phrase', 'mở cửa 24/7 cả ngày lẫn đêm', 'a convenience store open 24/7', 'There is a convenience store downstairs that stays open 24/7.', 'Dưới tầng có cửa hàng tiện lợi mở cửa 24/7 luôn.', 'Đọc tự nhiên là "twenty-four seven".')
    ]
  },

  // ==================== STAGE 2 · A2 (6 DECKS x 12 = 72 CARDS) ====================
  {
    title: '[A2] Di chuyển, Hỏi đường & Hẹn lịch (Commuting & Plans)',
    description: 'Chuẩn Oxford 3000 A2 & English File Elementary: 12 cụm xử lý kẹt xe, trễ hẹn và sắp xếp lịch trình.',
    category: 'Travel & Plans',
    level: 'A2',
    source: 'mcp_teacher',
    cards: [
      c('stuck in traffic', '/stʌk ɪn ˈtræf.ɪk/', 'phrase', 'bị kẹt cứng giữa dòng xe', 'get stuck in heavy traffic', "Sorry I'm late — I got stuck in heavy traffic on the bridge.", 'Xin lỗi tôi tới trễ — tôi bị kẹt xe nặng trên cầu.', 'traffic là danh từ không đếm được, không thêm "s".'),
      c('run a bit late', '/rʌn ə bɪt leɪt/', 'verb phrase', 'bị trễ khoảng vài phút', 'running about 10 minutes late', "I'm running about ten minutes late — please go ahead and order.", 'Tôi bị trễ khoảng 10 phút — bạn cứ gọi món trước đi nhé.', 'Mềm mại và lịch sự hơn nói cụt lủn "I am late".'),
      c('make it on time', '/meɪk ɪt ɑːn taɪm/', 'verb phrase', 'đến kịp giờ hẹn', 'barely make it on time', 'Leave now or we will not make it to the airport on time.', 'Đi ngay kẻo chúng ta không ra sân bay kịp giờ đâu.', '"make it" = xoay xở đến được / thành công.'),
      c('reschedule a meeting', '/ˌriːˈskedʒ.uːl ə ˈmiː.tɪŋ/', 'verb phrase', 'dời lịch cuộc họp/cuộc hẹn', 'reschedule to Thursday afternoon', 'Something came up — could we reschedule our coffee chat to Friday?', 'Có việc đột xuất — mình dời buổi cà phê sang thứ Sáu được không?', 're- (lại) + schedule (lịch) = đặt lại lịch.'),
      c('something came up', '/ˈsʌm.θɪŋ keɪm ʌp/', 'phrase', 'có việc đột xuất phát sinh', 'sorry, something urgent came up', 'I have to head back early — something urgent just came up at work.', 'Tôi phải về sớm — công ty vừa phát sinh việc gấp.', 'Cách xin hủy/dời hẹn lịch sự mà không cần kể lể quá dài.'),
      c('pick someone up', '/pɪk ˈsʌm.wʌn ʌp/', 'phrasal verb', 'đón ai đó bằng xe', 'pick you up at 7 PM', 'I can pick you up at your office around six thirty.', 'Tôi có thể qua công ty đón bạn lúc khoảng 6h30.', 'Trái nghĩa là "drop someone off" (thả/đưa ai xuống điểm đến).'),
      c('rush hour', '/rʌʃ aʊər/', 'noun phrase', 'giờ cao điểm kẹt xe', 'avoid driving during rush hour', 'I try to leave before five to avoid rush hour traffic.', 'Tôi cố rời công ty trước 5 giờ để tránh kẹt xe giờ cao điểm.', 'rush = vội vã; rush hour = giờ tan tầm đông đúc.'),
      c('shortcut', '/ˈʃɔːrt.kʌt/', 'noun', 'đường tắt', 'take a shortcut through the alley', 'I know a shortcut that saves us at least ten minutes.', 'Tôi biết một đường tắt tiết kiệm được ít nhất 10 phút.', 'Cũng dùng trong IT: keyboard shortcut (phím tắt).'),
      c('confirm the details', '/kənˈfɜːrm ðə ˈdiː.teɪlz/', 'verb phrase', 'xác nhận lại chi tiết lịch hẹn', 'confirm the time and location', 'Let me text him to confirm the time and address.', 'Để tôi nhắn tin xác nhận lại giờ và địa chỉ với anh ấy.', 'Cụm cực hay dùng trước buổi gặp khách hoặc hẹn bạn.'),
      c('cancel at short notice', '/ˈkæn.səl æt ʃɔːrt ˈnoʊ.tɪs/', 'verb phrase', 'hủy hẹn gấp sát giờ', 'apologize for canceling at short notice', 'I am really sorry to cancel at such short notice.', 'Tôi thật sự xin lỗi vì phải hủy hẹn gấp như vậy.', 'short notice = báo trước quá ít thời gian.'),
      c('drop someone off', '/drɑːp ˈsʌm.wʌn ɔːf/', 'phrasal verb', 'đưa ai đó đến tận nơi rồi đi', 'drop me off near the gate', 'Could you drop me off right in front of the main entrance?', 'Bạn cho tôi xuống ngay trước cổng chính được không?', 'Câu siêu thực dụng khi đi taxi hoặc đi nhờ xe bạn.'),
      c('be on my way', '/bi ɑːn maɪ weɪ/', 'phrase', 'đang trên đường tới rồi', "I'm on my way now!", "Just left the house — I'm on my way and will be there in 15 minutes.", 'Vừa ra khỏi nhà rồi — tôi đang trên đường tới, 15 phút nữa có mặt.', 'Tin nhắn báo lịch chuẩn nhất của người bản xứ.')
    ]
  },
  {
    title: '[A2] Mua sắm, Tiền bạc & Cuối tuần (Shopping & Weekend)',
    description: 'Chuẩn Oxford 3000 A2 & English File Elementary: 12 cụm hỏi giá, thử đồ, so sánh và chi tiêu thông minh.',
    category: 'Shopping & Social',
    level: 'A2',
    source: 'mcp_teacher',
    cards: [
      c('just looking, thanks', '/dʒʌst ˈlʊk.ɪŋ θæŋks/', 'phrase', 'mình chỉ đang xem qua thôi, cảm ơn', 'I am just looking, thank you', 'Can I help you find anything? — Just looking, thanks!', 'Em giúp gì được ạ? — Mình chỉ xem qua thôi, cảm ơn nhé!', 'Câu từ chối khéo nhân viên bán hàng cực tự nhiên.'),
      c('try it on', '/traɪ ɪt ɑːn/', 'phrasal verb', 'mặc thử quần áo/giày dép', 'try this jacket on in medium', 'Excuse me, where is the fitting room? I would like to try this on.', 'Xin lỗi, phòng thử đồ ở đâu ạ? Tôi muốn mặc thử cái này.', 'Đại từ "it" luôn đứng giữa: try IT on (không nói try on it).'),
      c('fit my budget', '/fɪt maɪ ˈbʌdʒ.ɪt/', 'verb phrase', 'phù hợp với túi tiền / ngân sách', 'find a laptop that fits my budget', 'This monitor has great quality and still fits my budget.', 'Màn hình này chất lượng tốt mà vẫn vừa túi tiền của tôi.', 'Tự nhiên hơn hẳn "not too expensive for my money".'),
      c('on sale', '/ɑːn seɪl/', 'prepositional phrase', 'đang được giảm giá', 'buy winter coats on sale', 'I waited until the headphones went on sale to buy them.', 'Tôi đợi tai nghe giảm giá rồi mới mua.', 'on sale = đang giảm giá; for sale = đang rao bán.'),
      c('worth the price', '/wɜːrθ ðə praɪs/', 'adjective phrase', 'đáng đồng tiền bát gạo', 'definitely worth the price', 'The chair is pricey, but it is definitely worth the price for back support.', 'Chiếc ghế hơi đắt nhưng hoàn toàn đáng tiền vì đỡ lưng rất tốt.', 'Sau "worth" dùng Danh từ hoặc V-ing: worth buying!'),
      c('out of stock', '/aʊt əv stɑːk/', 'phrase', 'hết hàng trong kho', 'sold out / out of stock', 'Sorry, that size is currently out of stock online.', 'Xin lỗi, cỡ đó hiện đã hết hàng trên web rồi.', 'Trái nghĩa là "in stock" (còn hàng).'),
      c('keep the receipt', '/kiːp ðə rɪˈsiːt/', 'verb phrase', 'giữ lại hóa đơn mua hàng', 'keep the receipt for returns', 'Make sure you keep the receipt in case you want to exchange it.', 'Nhớ giữ lại hóa đơn phòng khi bạn muốn đổi trả nhé.', 'Chú ý phát âm: chữ "p" trong receipt bị câm (/rɪˈsiːt/)!'),
      c('get a refund', '/ɡet ə ˈriː.fʌnd/', 'verb phrase', 'được hoàn tiền lại', 'ask for a full refund', 'The package arrived damaged, so I requested a full refund.', 'Kiện hàng giao tới bị hỏng nên tôi yêu cầu hoàn tiền 100%.', 'refund = hoàn tiền; exchange = đổi sang món khác.'),
      c('save up for', '/seɪv ʌp fɔːr/', 'phrasal verb', 'tiết kiệm dần tiền để mua gì', 'save up for a new laptop', 'I am saving up for a trip to Japan next spring.', 'Tôi đang để dành tiền cho chuyến đi Nhật mùa xuân tới.', 'Nhấn mạnh việc tích góp dần theo thời gian.'),
      c('spend too much on', '/spend tuː mʌtʃ ɑːn/', 'verb phrase', 'tiêu quá nhiều tiền vào việc gì', 'spend too much on delivery fees', 'I realized I spend way too much on coffee every month.', 'Tôi nhận ra mỗi tháng mình tiêu hơi nhiều tiền vào cà phê.', 'Cấu trúc chuẩn: spend + tiền/thời gian + ON + danh từ / V-ing.'),
      c('a good deal', '/ə ɡʊd diːl/', 'noun phrase', 'một món hời / mức giá tốt', 'get a really good deal', 'Forty percent off for these running shoes is a really good deal.', 'Giảm 40% cho đôi giày chạy bộ này đúng là món hời.', 'deal = thỏa thuận mua bán, khuyến mãi.'),
      c('compare prices', '/kəmˈper ˈpraɪ.sɪz/', 'verb phrase', 'so sánh giá trước khi mua', 'compare prices across websites', 'I always compare prices and read reviews before buying electronics.', 'Tôi luôn so sánh giá và đọc đánh giá trước khi mua đồ điện tử.', 'Trọng âm rơi vào âm 2: com-PARE.')
    ]
  },
  {
    title: '[A2] Du lịch, Sân bay & Đặt phòng (Travel & Booking)',
    description: 'Chuẩn Oxford 3000 A2 & English File Elementary: 12 cụm sinh tồn ở sân bay, khách sạn và đặt vé.',
    category: 'Travel & Plans',
    level: 'A2',
    source: 'mcp_teacher',
    cards: [
      c('book in advance', '/bʊk ɪn ədˈvæns/', 'verb phrase', 'đặt vé/phòng trước từ sớm', 'book flights in advance', 'Book your hotel in advance to avoid high holiday prices.', 'Hãy đặt khách sạn trước để tránh giá cao dịp lễ.', 'in advance = trước một khoảng thời gian.'),
      c('check in / check out', '/tʃek ɪn tʃek aʊt/', 'phrasal verb', 'làm thủ tục nhận phòng / trả phòng', 'check in online before the flight', 'You can check in online 24 hours before departure.', 'Bạn có thể làm thủ tục trực tuyến 24 giờ trước khi bay.', 'Dùng được cho cả sân bay và khách sạn.'),
      c('boarding pass', '/ˈbɔːr.dɪŋ pæs/', 'noun phrase', 'thẻ lên máy bay', 'show your boarding pass at the gate', 'Please have your passport and boarding pass ready at security.', 'Vui lòng cầm sẵn hộ chiếu và thẻ lên máy bay ở cửa an ninh.', 'board = lên tàu/máy bay.'),
      c('carry-on luggage', '/ˈkær.i ɑːn ˈlʌɡ.ɪdʒ/', 'noun phrase', 'hành lý xách tay', 'pack light with carry-on luggage', 'For a three-day trip, carry-on luggage is more than enough.', 'Đi công tác 3 ngày thì chỉ cần hành lý xách tay là dư sức.', 'Hành lý ký gửi gọi là "checked luggage / checked bag".'),
      c('flight delay', '/flaɪt dɪˈleɪ/', 'noun phrase', 'chuyến bay bị hoãn/trễ giờ', 'a two-hour flight delay', 'Because of bad weather, there was a one-hour flight delay.', 'Do thời tiết xấu nên chuyến bay bị trễ mất một tiếng.', 'Hoặc nói dạng bị động: "My flight was delayed".'),
      c('window or aisle seat', '/ˈwɪn.doʊ ɔːr aɪl siːt/', 'noun phrase', 'ghế gần cửa sổ hay gần lối đi', 'prefer an aisle seat', 'Would you like a window seat or an aisle seat?', 'Quý khách muốn ngồi ghế cửa sổ hay ghế lối đi ạ?', 'Chú ý phát âm: "aisle" đọc là /aɪl/ (chữ s bị câm)!'),
      c('under the name of', '/ˈʌn.dər ðə neɪm əv/', 'phrase', 'đặt chỗ dưới tên ai', 'a reservation under the name of...', 'Hi, I have a room reservation under the name of Nguyen.', 'Chào bạn, tôi có đặt phòng dưới tên Nguyễn.', 'Câu chuẩn nhất khi đứng trước quầy lễ tân khách sạn.'),
      c('included in the price', '/ɪnˈkluː.dɪd ɪn ðə praɪs/', 'phrase', 'đã bao gồm trong giá phòng', 'Is breakfast included in the price?', 'Excuse me, is buffet breakfast included in the room rate?', 'Cho tôi hỏi bữa sáng buffet đã tính trong giá phòng chưa ạ?', 'Tránh bị tính thêm phụ phí khi trả phòng.'),
      c('late check-out', '/leɪt ˈtʃek.aʊt/', 'noun phrase', 'trả phòng muộn', 'request a late check-out', 'Would it be possible to request a late check-out until 2 PM?', 'Tôi có thể xin trả phòng muộn đến 2 giờ chiều được không?', 'Rất tiện khi chuyến bay về vào buổi tối.'),
      c('go sightseeing', '/ɡoʊ ˈsaɪtˌsiː.ɪŋ/', 'verb phrase', 'đi tham quan ngắm cảnh', 'go sightseeing around the old town', 'We spent the whole morning going sightseeing around the ancient streets.', 'Chúng tôi dành cả buổi sáng đi tham quan khu phố cổ.', 'sight (cảnh đẹp) + seeing = ngắm cảnh.'),
      c('pack light', '/pæk laɪt/', 'verb phrase', 'đóng hành lý gọn nhẹ', 'try to pack light for short trips', 'I always pack light so I can move around easily.', 'Tôi luôn gói đồ gọn nhẹ để di chuyển cho thoải mái.', 'Cụm cực ngắn mà rất "tây".'),
      c('local cuisine', '/ˈloʊ.kəl kwɪˈziːn/', 'noun phrase', 'ẩm thực địa phương', 'try the local cuisine', 'The best part of traveling is trying authentic local cuisine.', 'Phần thích nhất khi du lịch là thưởng thức ẩm thực bản địa.', 'cuisine đọc là /kwɪˈziːn/ (nhấn âm 2).')
    ]
  },
  {
    title: '[A2] Sức khỏe, Triệu chứng & Đi khám (Health & Clinic)',
    description: 'Chuẩn Oxford 3000 A2 & English File Elementary: 12 cụm mô tả triệu chứng cảm cúm, mua thuốc và chăm sóc sức khỏe.',
    category: 'Health & Feelings',
    level: 'A2',
    source: 'mcp_teacher',
    cards: [
      c('catch a cold', '/kætʃ ə koʊld/', 'verb phrase', 'bị cảm lạnh', 'catch a bad cold', 'Wear a warm jacket or you might catch a cold.', 'Mặc áo ấm vào kẻo bị cảm lạnh đấy.', 'Dùng "catch" (bắt/nhiễm): catch a cold / catch the flu.'),
      c('have a sore throat', '/hæv ə sɔːr θroʊt/', 'verb phrase', 'bị đau rát họng', 'wake up with a sore throat', 'I woke up with a sore throat and a mild cough today.', 'Sáng nay tôi dậy thấy đau họng và ho nhẹ.', 'sore = đau rát, nhức mỏi (sore throat, sore muscles).'),
      c('have a runny nose', '/hæv ə ˈrʌn.i noʊz/', 'verb phrase', 'bị sổ mũi', 'a runny nose and sneezing', 'Whenever the weather changes, I get a runny nose.', 'Cứ mỗi lần trở trời là tôi lại bị sổ mũi.', 'Nghẹt mũi là "a stuffy nose".'),
      c('feel under the weather', '/fiːl ˈʌn.dər ðə ˈweð.ər/', 'idiom', 'cảm thấy hơi mệt, không khỏe trong người', 'feeling a bit under the weather', "I'm feeling a bit under the weather today, so I will work from home.", 'Hôm nay tôi hơi mệt trong người nên xin làm việc tại nhà.', 'Thành ngữ cực kỳ phổ biến khi xin nghỉ ốm nhẹ ở công ty.'),
      c('take some medicine', '/teɪk sʌm ˈmed.ɪ.sən/', 'verb phrase', 'uống thuốc', 'take medicine after meals', 'Remember to drink plenty of water and take your medicine after meals.', 'Nhớ uống nhiều nước và uống thuốc sau bữa ăn nhé.', 'KHÔNG nói "drink medicine" — luôn dùng "take medicine"!'),
      c('make an appointment', '/meɪk ən əˈpɔɪnt.mənt/', 'verb phrase', 'đặt lịch hẹn khám bệnh', 'make an appointment with the dentist', 'I need to make an appointment with the doctor for a check-up.', 'Tôi cần đặt lịch hẹn với bác sĩ để khám tổng quát.', 'Luôn dùng động từ "make" với appointment.'),
      c('stay hydrated', '/steɪ ˈhaɪ.dreɪ.tɪd/', 'verb phrase', 'uống đủ nước cho cơ thể', 'remember to stay hydrated', 'Keep a water bottle on your desk to stay hydrated all day.', 'Đặt chai nước trên bàn để uống đủ nước cả ngày nhé.', 'Cụm hiện đại, rất hay gặp trong chủ đề sức khỏe.'),
      c('get plenty of rest', '/ɡet ˈplen.ti əv rest/', 'verb phrase', 'nghỉ ngơi thật nhiều', 'go home and get plenty of rest', 'The doctor told me to stay off screens and get plenty of rest.', 'Bác sĩ dặn tôi hạn chế nhìn màn hình và nghỉ ngơi nhiều.', 'plenty of rest = nghỉ ngơi đầy đủ.'),
      c('relieve pain', '/rɪˈliːv peɪn/', 'verb phrase', 'giảm đau', 'help relieve a headache', 'Warm tea with honey really helps relieve a sore throat.', 'Trà ấm pha mật ong giúp dịu đau họng rất tốt.', 'relieve (âm 2) = làm dịu bớt cơn đau/căng thẳng.'),
      c('side effects', '/saɪd ɪˈfekts/', 'noun phrase', 'tác dụng phụ của thuốc', 'possible side effects like drowsiness', 'Does this allergy pill have any side effects like making me sleepy?', 'Thuốc dị ứng này có tác dụng phụ gây buồn ngủ không ạ?', 'Câu hỏi cực cần thiết khi mua thuốc ở nước ngoài.'),
      c('get back on my feet', '/ɡet bæk ɑːn maɪ fiːt/', 'idiom', 'khỏe lại, hồi phục sau trận ốm', 'back on my feet in a few days', 'After two days of rest, I am finally back on my feet.', 'Sau hai ngày nghỉ ngơi, cuối cùng tôi cũng khỏe hẳn lại rồi.', 'Nghĩa đen: đứng vững lại trên đôi chân mình.'),
      c('regular check-up', '/ˈreɡ.jə.lər ˈtʃek.ʌp/', 'noun phrase', 'khám sức khỏe định kỳ', 'go for an annual check-up', 'Our company covers a regular health check-up once a year.', 'Công ty chúng tôi tài trợ khám sức khỏe định kỳ mỗi năm một lần.', 'check-up (danh từ có gạch nối) = đợt kiểm tra sức khỏe.')
    ]
  },
  {
    title: '[A2] Nghề nghiệp & Giao tiếp văn phòng cơ bản (Jobs & Office)',
    description: 'Chuẩn Oxford 3000 A2 & English File Elementary: 12 cụm giới thiệu công việc, đồng nghiệp và email cơ bản.',
    category: 'Daily & Work',
    level: 'A2',
    source: 'mcp_teacher',
    cards: [
      c('work as a...', '/wɜːrk æz ə/', 'verb phrase', 'làm nghề gì đó', 'work as a software developer', 'I work as a backend developer at a local tech company.', 'Tôi làm lập trình viên backend tại một công ty công nghệ.', 'work AS + nghề nghiệp; work FOR / AT + tên công ty.'),
      c('be in charge of', '/bi ɪn tʃɑːrdʒ əv/', 'phrase', 'phụ trách, chịu trách nhiệm mảng gì', 'be in charge of customer support', 'She is in charge of testing all new features before release.', 'Cô ấy phụ trách kiểm thử mọi tính năng mới trước khi phát hành.', 'Cụm ngắn gọn, cực hữu ích khi giới thiệu vai trò.'),
      c('work from home', '/wɜːrk frʌm hoʊm/', 'verb phrase', 'làm việc tại nhà (WFH)', 'work from home twice a week', 'Our team has a hybrid schedule, so we work from home on Fridays.', 'Nhóm tôi làm việc kết hợp nên thứ Sáu được làm tại nhà.', 'Hay viết tắt là WFH trong chat công ty.'),
      c('meet a deadline', '/miːt ə ˈded.laɪn/', 'verb phrase', 'hoàn thành đúng hạn chót', 'work hard to meet the deadline', 'Everyone focused all afternoon to meet the Friday deadline.', 'Cả nhóm tập trung suốt buổi chiều để kịp hạn chót thứ Sáu.', 'Kịp hạn = meet a deadline; trễ hạn = miss a deadline.'),
      c('take notes', '/teɪk noʊts/', 'verb phrase', 'ghi chép lại nội dung', 'take notes during the meeting', 'I always take quick notes during calls so I do not miss action items.', 'Tôi luôn ghi chú nhanh khi họp để không sót đầu việc.', 'Dùng "take notes" (có s), không nói "write note".'),
      c('get back to you', '/ɡet bæk tu juː/', 'phrasal verb', 'phản hồi lại cho bạn sau', 'check and get back to you soon', 'Let me double-check the numbers and get back to you this afternoon.', 'Để tôi kiểm tra lại số liệu rồi báo lại cho bạn chiều nay nhé.', 'Câu vàng trong email và chat công việc.'),
      c('give someone a hand', '/ɡɪv ˈsʌm.wʌn ə hænd/', 'idiom', 'giúp đỡ ai một tay', 'could you give me a hand with this?', 'Hey, could you give me a quick hand checking this report?', 'Này, bạn phụ mình xem nhanh bản báo cáo này một chút được không?', 'Thân thiện và tự nhiên hơn "help me" rất nhiều.'),
      c('attach a file', '/əˈtætʃ ə faɪl/', 'verb phrase', 'đính kèm tệp trong email', 'please find the attached file', 'I have attached the updated schedule to this email.', 'Tôi đã đính kèm lịch trình cập nhật trong email này.', 'Trọng âm rơi vào âm 2: at-TACH.'),
      c('team player', '/tiːm ˈpleɪ.ər/', 'noun phrase', 'người có tinh thần phối hợp nhóm tốt', 'a reliable team player', 'Nam is a great team player who always supports new colleagues.', 'Nam là người làm việc nhóm rất tốt, luôn hỗ trợ đồng nghiệp mới.', 'Cụm điểm cộng cực lớn khi phỏng vấn xin việc.'),
      c('work overtime', '/wɜːrk ˈoʊ.vər.taɪm/', 'verb phrase', 'làm thêm giờ (OT)', 'work overtime before a launch', 'We had to work overtime yesterday to fix an urgent client issue.', 'Hôm qua chúng tôi phải tăng ca để xử lý sự cố gấp cho khách.', 'Không có giới từ giữa work và overtime.'),
      c('ask for feedback', '/æsk fɔːr ˈfiːd.bæk/', 'verb phrase', 'xin ý kiến đóng góp/nhận xét', 'ask your manager for feedback', 'Do not be shy to ask for feedback after finishing your first draft.', 'Đừng ngại xin góp ý sau khi hoàn thành bản nháp đầu tiên.', 'feedback không đếm được, KHÔNG thêm "s" (không nói feedbacks).'),
      c('call it a day', '/kɔːl ɪt ə deɪ/', 'idiom', 'kết thúc ngày làm việc tại đây', "let's call it a day", 'We finished all priority tasks — let us call it a day!', 'Xong hết các việc ưu tiên rồi — nghỉ tay kết thúc ngày làm việc thôi!', 'Câu nói cửa miệng kinh điển vào cuối ngày công sở.')
    ]
  },
  {
    title: '[A2] Công nghệ hằng ngày & Nhắn tin (Everyday Tech)',
    description: 'Chuẩn Oxford 3000 A2 & English File Elementary: 12 cụm về pin, Wi-Fi, ứng dụng và họp trực tuyến.',
    category: 'Daily & Work',
    level: 'A2',
    source: 'mcp_teacher',
    cards: [
      c('run out of battery', '/rʌn aʊt əv ˈbæt.ər.i/', 'verb phrase', 'hết pin điện thoại/laptop', 'my phone is running out of battery', 'Hold on, my phone is about to run out of battery — let me plug it in.', 'Chờ chút, điện thoại tôi sắp hết pin — để tôi cắm sạc đã.', 'run out of = cạn kiệt (battery, time, paper, coffee).'),
      c('connect to Wi-Fi', '/kəˈnekt tu ˈwaɪ.faɪ/', 'verb phrase', 'kết nối mạng Wi-Fi', 'cannot connect to the Wi-Fi', 'Excuse me, what is the password to connect to the Wi-Fi here?', 'Cho mình hỏi mật khẩu kết nối Wi-Fi ở đây là gì vậy?', 'Luôn dùng giới từ "to": connect TO the internet/Wi-Fi.'),
      c('poor connection', '/pʊr kəˈnek.ʃən/', 'noun phrase', 'mạng yếu, tín hiệu kém', 'sorry, I have a poor connection', 'You are breaking up a bit — I think I have a poor connection.', 'Tiếng bạn hơi bị giật — chắc mạng bên tôi đang yếu.', '"You are breaking up" = tiếng cuộc gọi bị đứt quãng.'),
      c('share my screen', '/ʃer maɪ skriːn/', 'verb phrase', 'chia sẻ màn hình khi họp online', 'let me share my screen', 'Can everyone see my slides? Let me share my screen now.', 'Mọi người thấy slide chưa? Để tôi chia sẻ màn hình ngay nhé.', 'Câu mở đầu 90% buổi họp Zoom/Google Meet.'),
      c('on mute', '/ɑːn mjuːt/', 'prepositional phrase', 'đang tắt tiếng micro', 'sorry, I was on mute!', 'Hey Minh, you are on mute — we cannot hear you yet.', 'Minh ơi bạn đang tắt mic kìa — tụi mình chưa nghe thấy gì.', 'Câu nói phổ biến nhất thời đại họp online!'),
      c('back up your files', '/bæk ʌp jʊr faɪlz/', 'phrasal verb', 'sao lưu dữ liệu dự phòng', 'back up photos to the cloud', 'Always back up your important files before updating the system.', 'Luôn sao lưu dữ liệu quan trọng trước khi cập nhật hệ thống.', 'Động từ tách 2 chữ "back up"; danh từ ghép liền "a backup".'),
      c('freeze / crash', '/friːz kræʃ/', 'verb', 'bị đơ màn hình / bị văng ứng dụng', 'the app keeps crashing', 'My browser froze for a few seconds when I opened too many tabs.', 'Trình duyệt của tôi bị đơ vài giây khi mở quá nhiều tab.', 'freeze -> froze (đơ cứng); crash (tự tắt/văng app).'),
      c('restart the device', '/ˌriːˈstɑːrt ðə dɪˈvaɪs/', 'verb phrase', 'khởi động lại thiết bị', 'try restarting the router', 'Have you tried turning it off and restarting the device?', 'Bạn đã thử tắt đi khởi động lại thiết bị chưa?', 'Câu "thần chú" kinh điển của dân IT Support!'),
      c('silence notifications', '/ˈsaɪ.ləns ˌnoʊ.tə.fəˈkeɪ.ʃənz/', 'verb phrase', 'tắt thông báo để tập trung', 'silence phone notifications while studying', 'I silence my notifications whenever I study English for 25 minutes.', 'Tôi tắt thông báo mỗi khi tập trung học tiếng Anh 25 phút.', 'silence (động từ) = làm im lặng.'),
      c('log in / sign out', '/lɔːɡ ɪn saɪn aʊt/', 'phrasal verb', 'đăng nhập / đăng xuất', 'log in with your email', 'Remember to sign out of your account when using a shared computer.', 'Nhớ đăng xuất tài khoản khi dùng máy tính chung nhé.', 'log in / sign in gần như thay thế được cho nhau.'),
      c('update the app', '/ʌpˈdeɪt ði æp/', 'verb phrase', 'cập nhật ứng dụng phiên bản mới', 'update to the latest version', 'Update the app to the latest version to get the new voice feature.', 'Cập nhật ứng dụng lên bản mới nhất để dùng tính năng giọng nói nhé.', 'Động từ nhấn âm 2: up-DATE; danh từ nhấn âm 1: UP-date.'),
      c('text me when you arrive', '/tekst mi wen juː əˈraɪv/', 'phrase', 'nhắn tin cho tôi khi bạn tới nơi', 'text me when you get home', 'Drive safely and text me when you get home!', 'Lái xe cẩn thận và về đến nhà nhắn mình biết nhé!', 'text (động từ) = gửi tin nhắn ngắn.')
    ]
  }
];
