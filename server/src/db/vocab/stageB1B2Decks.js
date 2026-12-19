/**
 * Oxford 3000/5000 B1 & B2 + Cambridge English File (Intermediate & Upper-Intermediate)
 * 12 Dedicated Decks (6 B1 + 6 B2) x 12 Collocations = 144 High-Frequency Chunks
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

export const STAGE_B1_B2_DECKS = [
  // ==================== STAGE 3 · B1 (6 DECKS x 12 = 72 CARDS) ====================
  {
    title: 'Focus & Study Habits (Tập trung & Thói quen học)',
    description: 'Chuẩn Oxford 3000 B1 & English File Intermediate: 12 cụm về tập trung sâu, xây thói quen và chống trì hoãn.',
    category: 'Study & Mindset',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      c('lose focus', '/luːz ˈfoʊ.kəs/', 'verb phrase', 'mất tập trung', 'easily lose focus', 'I easily lose focus when my phone keeps buzzing on the desk.', 'Tôi rất dễ mất tập trung khi điện thoại cứ rung trên bàn.', 'lose = đánh mất; trái nghĩa là "stay focused".'),
      c('get distracted by', '/ɡet dɪˈstræk.tɪd baɪ/', 'verb phrase', 'bị sao nhãng bởi điều gì', 'get distracted by social media', 'It is easy to get distracted by short videos when studying late.', 'Rất dễ bị sao nhãng bởi video ngắn khi học khuya.', 'Trọng âm rơi vào âm 2: dis-TRAC-ted.'),
      c('stick to a plan', '/stɪk tu ə plæn/', 'verb phrase', 'kiên trì bám sát kế hoạch', 'stick to a 25-minute daily plan', 'If you stick to a 25-minute daily plan, your English will grow fast.', 'Nếu bám sát kế hoạch 25 phút mỗi ngày, tiếng Anh sẽ tiến bộ rất nhanh.', 'stick = dán chặt vào -> không bỏ dở giữa chừng.'),
      c('beat procrastination', '/biːt prəˌkræs.təˈneɪ.ʃən/', 'verb phrase', 'vượt qua sự trì hoãn', 'beat procrastination with small steps', 'Starting with just five minutes is the best way to beat procrastination.', 'Bắt đầu chỉ với 5 phút là cách tốt nhất để đánh bại trì hoãn.', 'pro-cras-ti-NA-tion (nhấn âm 4).'),
      c('build a habit', '/bɪld ə ˈhæb.ɪt/', 'verb phrase', 'xây dựng một thói quen bền vững', 'build a daily reading habit', 'Linking study time to morning coffee helps you build a strong habit.', 'Gắn giờ học với ly cà phê sáng giúp bạn tạo thói quen rất chắc.', 'Cũng hay dùng: "form a habit", "break a bad habit".'),
      c('stay consistent', '/steɪ kənˈsɪs.tənt/', 'verb phrase', 'duy trì sự đều đặn, kiên định', 'stay consistent over months', 'Staying consistent beats studying five hours once a month.', 'Học đều mỗi ngày thắng xa việc một tháng mới học dồn 5 tiếng.', 'con-SIS-tent (nhấn âm 2).'),
      c('figure out', '/ˈfɪɡ.jər aʊt/', 'phrasal verb', 'tìm ra cách giải quyết / hiểu ra', 'figure out how it works', 'It took me ten minutes to figure out why the code failed.', 'Tôi mất 10 phút để tìm ra lý do đoạn code bị lỗi.', 'Cực phổ biến trong đời sống và công việc kỹ thuật.'),
      c('break it down', '/breɪk ɪt daʊn/', 'phrasal verb', 'chia nhỏ vấn đề lớn thành bước dễ làm', 'break a big goal down into steps', 'Let us break this big project down into small weekly tasks.', 'Hãy chia nhỏ dự án lớn này thành các đầu việc theo tuần.', 'Vũ khí chống ngợp cực hiệu quả.'),
      c('get the hang of', '/ɡet ðə hæŋ əv/', 'idiom', 'bắt đầu quen tay, nắm được bí quyết', 'get the hang of speaking aloud', 'Pronunciation felt weird at first, but I am getting the hang of it.', 'Ban đầu tập phát âm hơi ngượng nhưng tôi đang quen dần rồi.', 'Thành ngữ cực tự nhiên cho giai đoạn đang học kỹ năng mới.'),
      c('make steady progress', '/meɪk ˈsted.i ˈprɑː.ɡres/', 'verb phrase', 'tiến bộ đều đặn vững chắc', 'make steady progress every week', 'Even twenty minutes a day lets you make steady progress.', 'Dù chỉ 20 phút mỗi ngày vẫn giúp bạn tiến bộ đều đặn.', 'progress không đếm được — nói "make progress", KHÔNG nói "make a progress".'),
      c('keep track of', '/kiːp træk əv/', 'verb phrase', 'theo dõi tiến độ / ghi nhận sát sao', 'keep track of weekly goals', 'This roadmap helps me keep track of which skills are improving.', 'Lộ trình này giúp tôi theo dõi xem kỹ năng nào đang lên.', 'Trái nghĩa: "lose track of time" (mải mê quên cả thời gian).'),
      c('pay off', '/peɪ ɔːf/', 'phrasal verb', 'đem lại thành quả xứng đáng', 'hard work will pay off', 'All those short daily practice sessions are finally starting to pay off.', 'Mọi buổi luyện tập ngắn mỗi ngày cuối cùng cũng bắt đầu mang lại kết quả.', 'Cụm khích lệ cực hay khi nhìn lại hành trình học.')
    ]
  },
  {
    title: '[B1] Sức khỏe, Cảm xúc & Thói quen sống (Health & Feelings)',
    description: 'Chuẩn Oxford 3000 B1 & English File Intermediate: 12 cụm diễn tả áp lực, giấc ngủ, cảm xúc và lối sống lành mạnh.',
    category: 'Health & Feelings',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      c('burn out', '/bɜːrn aʊt/', 'phrasal verb', 'kiệt sức vì làm việc quá tải', 'avoid burning out at work', 'If you never unplug on weekends, you will eventually burn out.', 'Nếu cuối tuần nào bạn cũng không nghỉ ngơi, bạn sẽ kiệt sức mất.', 'Danh từ viết liền: "burnout" (hội chứng kiệt sức).'),
      c('stressed out', '/strest aʊt/', 'adjective phrase', 'căng thẳng tột độ', 'feel stressed out before deadlines', 'I have been feeling pretty stressed out about the upcoming launch.', 'Gần đây tôi thấy khá căng thẳng vì đợt ra mắt sắp tới.', 'Nhấn mạnh hơn nhiều so với "stressed" đơn thuần.'),
      c('unwind after work', '/ʌnˈwaɪnd ˈæf.tər wɜːrk/', 'verb phrase', 'thả lỏng, xả hơi sau giờ làm', 'unwind with music or a walk', 'Listening to calm jazz helps me unwind after a long day.', 'Nghe nhạc jazz nhẹ giúp tôi thả lỏng sau một ngày dài.', 'un-WIND (nhấn âm 2) = tháo dây cót căng thẳng ra.'),
      c('maintain a healthy routine', '/meɪnˈteɪn ə ˈhel.θi ruːˈtiːn/', 'verb phrase', 'duy trì nếp sinh hoạt lành mạnh', 'maintain a consistent sleep routine', 'Maintaining a healthy routine keeps my energy steady all week.', 'Duy trì nếp sống lành mạnh giúp năng lượng của tôi ổn định cả tuần.', 'routine đọc /ruːˈtiːn/ (nhấn âm 2).'),
      c('pull an all-nighter', '/pʊl ən ˌɔːlˈnaɪ.tər/', 'idiom', 'thức trắng cả đêm để học/làm', 'avoid pulling an all-nighter', 'I used to pull all-nighters in college, but now I value sleep.', 'Hồi đại học tôi hay thức trắng đêm, nhưng giờ tôi coi trọng giấc ngủ.', 'Cụm cực đời thường của sinh viên và lập trình viên.'),
      c('cut back on', '/kʌt bæk ɑːn/', 'phrasal verb', 'cắt giảm bớt thứ không tốt', 'cut back on sugar and caffeine', 'I am trying to cut back on late-night coffee so I sleep better.', 'Tôi đang cố giảm cà phê tối để ngủ ngon hơn.', 'cut back on = giảm bớt; cut out = bỏ hẳn hoàn toàn.'),
      c('boost my mood', '/buːst maɪ muːd/', 'verb phrase', 'cải thiện tâm trạng tích cực hơn', 'exercise boosts my mood instantly', 'Just fifteen minutes of morning sunlight can really boost your mood.', 'Chỉ 15 phút nắng sáng cũng giúp cải thiện tâm trạng rõ rệt.', 'boost = đẩy mạnh, nâng cao (mood, energy, confidence).'),
      c('feel overwhelmed', '/fiːl ˌoʊ.vərˈwelmd/', 'adjective phrase', 'cảm thấy bị quá tải, choáng ngợp', 'feel overwhelmed by too many tasks', 'When I feel overwhelmed, I write down only three priorities.', 'Khi thấy bị ngợp, tôi chỉ viết ra đúng 3 việc ưu tiên nhất.', 'o-ver-WHELMED (nhấn âm 3).'),
      c('cheer someone up', '/tʃɪr ˈsʌm.wʌn ʌp/', 'phrasal verb', 'động viên, làm ai vui lên', 'buy coffee to cheer a friend up', 'Thanks for calling — your jokes really cheered me up today.', 'Cảm ơn đã gọi — chuyện hài của bạn làm mình vui lên hẳn.', 'Dùng khi muốn an ủi bạn bè đang buồn.'),
      c('keep my energy steady', '/kiːp maɪ ˈen.ər.dʒi ˈsted.i/', 'verb phrase', 'giữ mức năng lượng ổn định', 'eat balanced meals to keep energy steady', 'Drinking water and taking short walks help keep my energy steady.', 'Uống nước và đi bộ ngắn giúp giữ năng lượng ổn định cả ngày.', 'steady = đều đặn, không lên xuống thất thường.'),
      c('take care of yourself', '/teɪk ker əv jʊrˈself/', 'phrase', 'nhớ giữ gìn sức khỏe nhé', 'take good care of yourself', 'You have been working nonstop — please take care of yourself!', 'Bạn làm việc không ngừng nghỉ rồi — nhớ giữ gìn sức khỏe nhé!', 'Câu tạm biệt ấm áp dành cho bạn bè, người thân.'),
      c('in high spirits', '/ɪn haɪ ˈspɪr.ɪts/', 'idiom', 'tinh thần phấn chấn, vui vẻ', 'everyone is in high spirits today', 'After the successful demo, the whole team was in high spirits.', 'Sau buổi demo thành công, cả nhóm ai cũng phấn chấn.', 'spirits (luôn số nhiều) = tinh thần/khí sắc.')
    ]
  },
  {
    title: '[B1] Kể chuyện & Kết nối bạn bè (Storytelling & Socializing)',
    description: 'Chuẩn Oxford 3000 B1 & English File Intermediate: 12 cụm kể chuyện cuốn hút, bắt chuyện và duy trì mối quan hệ.',
    category: 'Shopping & Social',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      c('catch up with', '/kætʃ ʌp wɪð/', 'phrasal verb', 'gặp gỡ hàn huyên sau thời gian dài', 'catch up over coffee', "It has been ages! Let's meet up and catch up over coffee.", 'Lâu lắm rồi không gặp! Hẹn cà phê hàn huyên đi nhé.', 'Cụm tự nhiên nhất khi hẹn gặp lại bạn cũ.'),
      c('break the ice', '/breɪk ði aɪs/', 'idiom', 'phá tan bầu không khí ngượng ngùng ban đầu', 'tell a fun story to break the ice', 'Asking about favorite local food is an easy way to break the ice.', 'Hỏi về món ăn địa phương là cách dễ nhất để phá băng cuộc trò chuyện.', 'Rất hữu ích khi gặp đồng nghiệp mới hoặc networking.'),
      c('have a lot in common', '/hæv ə lɑːt ɪn ˈkɑː.mən/', 'phrase', 'có rất nhiều điểm chung', 'we have a lot in common', 'We started chatting about hiking and realized we had a lot in common.', 'Hai đứa nói chuyện về leo núi rồi nhận ra có quá nhiều điểm chung.', 'Trái nghĩa: "have nothing in common".'),
      c('out of the blue', '/aʊt əv ðə bluː/', 'idiom', 'bất ngờ, đột nhiên từ đâu xuất hiện', 'call someone out of the blue', 'Out of the blue, my old university roommate messaged me today.', 'Bất ngờ sao hôm nay bạn cùng phòng đại học cũ lại nhắn tin cho tôi.', 'Tạo độ kịch tính cực hay khi kể chuyện.'),
      c('end up doing', '/end ʌp ˈduː.ɪŋ/', 'phrasal verb', 'cuối cùng lại hóa ra làm việc gì', 'end up talking for three hours', 'We planned a quick lunch, but ended up chatting for three hours.', 'Định ăn trưa nhanh thôi mà cuối cùng lại ngồi tán gẫu tận 3 tiếng.', 'Sau "end up" dùng V-ing!'),
      c('turn out to be', '/tɜːrn aʊt tu bi/', 'phrasal verb', 'hóa ra kết quả lại là', 'turn out better than expected', 'The trip felt risky at first, but it turned out to be unforgettable.', 'Ban đầu chuyến đi hơi mạo hiểm nhưng hóa ra lại đáng nhớ vô cùng.', 'Cụm kể kết cục câu chuyện siêu tự nhiên.'),
      c('keep in touch', '/kiːp ɪn tʌtʃ/', 'phrase', 'giữ liên lạc thường xuyên', 'let us keep in touch!', 'Even after changing jobs, I still keep in touch with my former mentor.', 'Dù đã chuyển việc, tôi vẫn giữ liên lạc với người hướng dẫn cũ.', 'Mất liên lạc là "lose touch with someone".'),
      c('bump into someone', '/bʌmp ˈɪn.tuː ˈsʌm.wʌn/', 'phrasal verb', 'tình cờ đụng mặt ai ngoài đường', 'bump into an old friend', 'Guess who I bumped into at the bookstore this morning?', 'Đoán xem sáng nay tôi tình cờ gặp ai ở hiệu sách nào?', 'Hoặc dùng "run into someone" với nghĩa tương đương.'),
      c('make a good impression', '/meɪk ə ɡʊd ɪmˈpreʃ.ən/', 'verb phrase', 'tạo ấn tượng ban đầu tốt đẹp', 'make a strong first impression', 'Being punctual and listening carefully always makes a good impression.', 'Đúng giờ và biết lắng nghe luôn tạo ấn tượng rất tốt.', 'Động từ luôn là "make", không dùng "do".'),
      c('long story short', '/lɔːŋ ˈstɔːr.i ʃɔːrt/', 'phrase', 'nói ngắn gọn / tóm lại là', 'to make a long story short', 'Long story short, we missed the ferry and discovered a hidden beach.', 'Tóm lại là tụi mình lỡ chuyến phà nhưng lại khám phá ra bãi biển cực đẹp.', 'Dùng khi muốn chốt nhanh phần chính của câu chuyện.'),
      c('hit it off', '/hɪt ɪt ɔːf/', 'idiom', 'vừa gặp đã hợp cạ ngay lập tức', 'hit it off right away', 'From the first conversation, the two teammates really hit it off.', 'Ngay từ lần trò chuyện đầu tiên, hai đồng nghiệp đã rất hợp cạ.', 'Thành ngữ bản xứ cực xịn ở trình độ B1–B2.'),
      c('count on someone', '/kaʊnt ɑːn ˈsʌm.wʌn/', 'phrasal verb', 'tin tưởng, trông cậy vào ai', 'you can always count on me', 'Whenever things get tough, I know I can count on my close friends.', 'Mỗi lúc khó khăn, tôi biết mình luôn có thể trông cậy vào nhóm bạn thân.', 'Đồng nghĩa: "rely on someone".')
    ]
  },
  {
    title: 'Everyday Office & Tech Talk (Giao tiếp hằng ngày)',
    description: 'Chuẩn Oxford 3000 B1 & English File Intermediate: 12 cụm giao tiếp công sở, họp nhóm và báo cáo tiến độ.',
    category: 'Daily & Work',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      c('wrap up', '/ræp ʌp/', 'phrasal verb', 'hoàn tất, gói gọn phần việc/cuộc họp', 'wrap up the sprint / meeting', 'Let me wrap up this feature and push the update before lunch.', 'Để tôi gói gọn tính năng này rồi đẩy bản cập nhật trước bữa trưa.', 'Chữ "w" bị câm: đọc /ræp ʌp/.'),
      c('keep someone in the loop', '/kiːp ˈsʌm.wʌn ɪn ðə luːp/', 'idiom', 'cập nhật thông tin đều cho ai', 'keep the client in the loop', 'Please keep me in the loop once the design team approves the layout.', 'Nhớ cập nhật cho tôi biết khi nhóm thiết kế duyệt giao diện nhé.', 'Cụm email & Slack công sở dùng hàng ngày.'),
      c('touch base', '/tʌtʃ beɪs/', 'idiom', 'trao đổi nhanh để cập nhật tình hình', 'touch base on Monday morning', 'Let us touch base for five minutes tomorrow morning to check progress.', 'Sáng mai mình trao đổi nhanh 5 phút để xem tiến độ nhé.', 'Rất gọn, thân thiện khi nhắn đồng nghiệp.'),
      c('on track', '/ɑːn træk/', 'prepositional phrase', 'đang đi đúng tiến độ kế hoạch', 'stay on track for Friday release', 'Good news — we are right on track to finish before the deadline.', 'Tin vui là chúng ta đang đi đúng tiến độ để xong trước hạn.', 'Trái nghĩa: "behind schedule" (chậm tiến độ).'),
      c('follow up on', '/ˈfɑː.loʊ ʌp ɑːn/', 'phrasal verb', 'theo dõi tiếp, nhắc lại đầu việc', 'follow up on an email / request', 'I am writing to follow up on the invoice we sent last Tuesday.', 'Tôi viết email này để hỏi thăm tiếp về hóa đơn gửi thứ Ba tuần trước.', 'Cụm lịch sự nhất để nhắc việc mà không gây khó chịu.'),
      c('quick heads-up', '/kwɪk hedz ʌp/', 'noun phrase', 'báo trước nhanh một thông tin quan trọng', 'just a quick heads-up', 'Just a quick heads-up: the staging server will restart at 2 PM.', 'Báo trước nhanh nhé: máy chủ staging sẽ khởi động lại lúc 2h chiều.', 'Cực kỳ tự nhiên khi báo tin trong nhóm chat.'),
      c('run into a blocker', '/rʌn ˈɪn.tuː ə ˈblɑː.kər/', 'verb phrase', 'gặp điểm nghẽn / trở ngại làm tắc việc', 'hit a blocker during testing', 'I ran into a small blocker with the payment API credentials.', 'Tôi gặp một trở ngại nhỏ với thông tin xác thực API thanh toán.', 'Từ khóa chuẩn trong các buổi Daily Standup.'),
      c('double-check', '/ˌdʌb.əlˈtʃek/', 'verb', 'kiểm tra kỹ lại lần hai', 'double-check the config before deploy', 'Let me double-check the database connection string before publishing.', 'Để tôi kiểm tra lại chuỗi kết nối DB trước khi xuất bản.', 'Động từ ghép cực hữu ích, ngắn hơn "check again carefully".'),
      c('take ownership of', '/teɪk ˈoʊ.nər.ʃɪp əv/', 'verb phrase', 'chủ động nhận trách nhiệm trọn vẹn', 'take ownership of the module', 'Minh volunteered to take ownership of the notification service.', 'Minh xung phong nhận trách nhiệm trọn vẹn mảng dịch vụ thông báo.', 'Cụm rất được đánh giá cao trong môi trường làm việc chuyên nghiệp.'),
      c('walk someone through', '/wɔːk ˈsʌm.wʌn θruː/', 'phrasal verb', 'hướng dẫn/giải thích cặn kẽ từng bước', 'walk the team through the demo', 'Could you walk me through how the authentication flow works?', 'Bạn giải thích từng bước giúp tôi luồng xác thực này chạy ra sao nhé?', 'Cực hay dùng khi onboarding hoặc demo sản phẩm.'),
      c('prioritize tasks', '/praɪˈɔːr.ə.taɪz tæsks/', 'verb phrase', 'sắp xếp thứ tự ưu tiên đầu việc', 'prioritize high-impact tasks', 'When time is tight, we need to prioritize customer-facing bugs first.', 'Khi thời gian gấp, ta cần ưu tiên sửa các lỗi ảnh hưởng người dùng trước.', 'Nhấn âm 2: pri-OR-i-tize.'),
      c('wrap my head around', '/ræp maɪ hed əˈraʊnd/', 'idiom', 'hiểu thấu được một khái niệm phức tạp', 'wrap my head around the new architecture', 'It took a few hours to wrap my head around this caching pattern.', 'Tôi mất vài tiếng mới hiểu thấu được mô hình cache này.', 'Nói cực tự nhiên khi gặp bài toán kỹ thuật mới.')
    ]
  },
  {
    title: '[B1] Phỏng vấn & Sự nghiệp (Career & Interviews)',
    description: 'Chuẩn Oxford 3000 B1 & English File Intermediate: 12 cụm viết CV, phỏng vấn và phát triển nghề nghiệp.',
    category: 'Daily & Work',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      c('apply for a position', '/əˈplaɪ fɔːr ə pəˈzɪʃ.ən/', 'verb phrase', 'ứng tuyển vào một vị trí công việc', 'apply for a senior role', 'I decided to apply for the full-stack engineer position at that startup.', 'Tôi quyết định ứng tuyển vị trí kỹ sư full-stack ở startup đó.', 'apply FOR + vị trí; apply TO + công ty.'),
      c('hands-on experience', '/ˌhændzˈɑːn ɪkˈspɪr.i.əns/', 'noun phrase', 'kinh nghiệm thực chiến trực tiếp', 'three years of hands-on experience', 'I have three years of hands-on experience building SQL Server APIs.', 'Tôi có 3 năm kinh nghiệm thực chiến xây dựng API với SQL Server.', 'Ấn tượng hơn nhiều so với "experience" chung chung.'),
      c('career growth', '/kəˈrɪr ɡroʊθ/', 'noun phrase', 'sự phát triển, thăng tiến sự nghiệp', 'opportunities for career growth', 'I am looking for a team that supports long-term career growth.', 'Tôi đang tìm một môi trường hỗ trợ phát triển sự nghiệp lâu dài.', 'career nhấn âm 2: ca-REER.'),
      c('strengths and weaknesses', '/streŋθs ænd ˈwiːk.nə.sɪz/', 'noun phrase', 'điểm mạnh và điểm yếu', 'talk honestly about strengths and weaknesses', 'One of my main strengths is staying calm during production incidents.', 'Một trong những điểm mạnh chính của tôi là giữ bình tĩnh khi gặp sự cố.', 'Chú ý âm cuối /θs/ của strengths.'),
      c('stand out from', '/stænd aʊt frʌm/', 'phrasal verb', 'nổi bật hơn so với phần còn lại', 'stand out from other candidates', 'A clear portfolio with real deployed projects helps you stand out.', 'Một hồ sơ có dự án triển khai thật sẽ giúp bạn nổi bật hẳn.', 'stand out = đứng nhô hẳn ra -> nổi bật.'),
      c('transferable skills', '/trænsˈfɜːr.ə.bəl skɪlz/', 'noun phrase', 'kỹ năng áp dụng được ở nhiều vai trò', 'strong transferable skills', 'Clear communication and debugging are valuable transferable skills.', 'Giao tiếp rõ ràng và gỡ lỗi là những kỹ năng dùng được ở mọi vị trí.', 'Cụm cực hay khi chuyển ngành hoặc chuyển vị trí.'),
      c('take the initiative', '/teɪk ði ɪˈnɪʃ.ə.tɪv/', 'verb phrase', 'chủ động đứng ra khởi xướng giải pháp', 'take the initiative to automate deploys', 'I took the initiative to write a deploy script that cut release time in half.', 'Tôi chủ động viết script triển khai giúp giảm một nửa thời gian phát hành.', 'i-NI-tia-tive (nhấn âm 2).'),
      c('work under pressure', '/wɜːrk ˈʌn.dər ˈpreʃ.ər/', 'verb phrase', 'làm việc hiệu quả dưới áp lực cao', 'stay organized under pressure', 'I can work well under pressure as long as priorities are clear.', 'Tôi làm việc tốt dưới áp lực miễn là thứ tự ưu tiên rõ ràng.', 'under pressure (không dùng below/in).'),
      c('long-term goal', '/lɔːŋ tɜːrm ɡoʊl/', 'noun phrase', 'mục tiêu dài hạn', 'my five-year long-term goal', 'My long-term goal is to lead backend architecture for scalable products.', 'Mục tiêu dài hạn của tôi là dẫn dắt kiến trúc backend cho các sản phẩm lớn.', 'Trái nghĩa: "short-term goal".'),
      c('fast learner', '/fæst ˈlɜːr.nər/', 'noun phrase', 'người tiếp thu nhanh', 'a curious and fast learner', 'Although that tool is new to me, I am a fast learner and pick things up quickly.', 'Dù công cụ đó mới với tôi, tôi tiếp thu nhanh và nắm bắt rất lẹ.', 'Kết hợp thêm "pick things up quickly" nghe siêu tự nhiên.'),
      c('negotiate a salary', '/nəˈɡoʊ.ʃi.eɪt ə ˈsæl.ər.i/', 'verb phrase', 'thương lượng mức lương', 'negotiate a fair salary package', 'Research market rates carefully before you negotiate your salary.', 'Hãy tìm hiểu mức lương thị trường kỹ trước khi đàm phán lương.', 'ne-GO-ti-ate (nhấn âm 2).'),
      c('a good cultural fit', '/ə ɡʊd ˈkʌl.tʃər.əl fɪt/', 'noun phrase', 'phù hợp với văn hóa công ty', 'make sure the team is a good fit', 'Interviews help both sides check if we are a good cultural fit.', 'Phỏng vấn giúp hai bên xem có hợp văn hóa làm việc với nhau không.', 'Cụm rất hay dùng khi đặt câu hỏi ngược cho nhà tuyển dụng.')
    ]
  },
  {
    title: '[B1] Tài chính cá nhân & Đời sống tự lập (Finance & Living)',
    description: 'Chuẩn Oxford 3000 B1 & English File Intermediate: 12 cụm quản lý chi tiêu, ngân hàng và thuê nhà tự lập.',
    category: 'Shopping & Social',
    level: 'B1',
    source: 'mcp_teacher',
    cards: [
      c('set a monthly budget', '/set ə ˈmʌnθ.li ˈbʌdʒ.ɪt/', 'verb phrase', 'lập ngân sách chi tiêu hàng tháng', 'stick to a monthly budget', 'Setting a clear monthly budget stopped me from overspending.', 'Lập ngân sách tháng rõ ràng giúp tôi không còn chi quá tay.', 'set a budget / stick to a budget / go over budget.'),
      c('cost of living', '/kɔːst əv ˈlɪv.ɪŋ/', 'noun phrase', 'chi phí sinh hoạt', 'the rising cost of living', 'The cost of living in big cities has increased noticeably this year.', 'Chi phí sinh hoạt ở các thành phố lớn năm nay tăng thấy rõ.', 'Cụm cực hay gặp trong cả đời sống và IELTS.'),
      c('utility bills', '/juːˈtɪl.ə.ti bɪlz/', 'noun phrase', 'hóa đơn điện, nước, internet', 'pay utility bills online', 'Does the monthly rent include utility bills and parking?', 'Tiền thuê nhà hàng tháng đã bao gồm điện nước và gửi xe chưa?', 'utility = tiện ích sinh hoạt thiết yếu.'),
      c('put money aside', '/pʊt ˈmʌn.i əˈsaɪd/', 'phrasal verb', 'để riêng ra một khoản tiết kiệm', 'put aside 20% of my income', 'I automatically put money aside every payday for emergencies.', 'Mỗi kỳ nhận lương tôi đều tự động trích một khoản dự phòng.', 'Hình ảnh rất trực quan: đặt tiền sang một bên không đụng tới.'),
      c('emergency fund', '/ɪˈmɜːr.dʒən.si fʌnd/', 'noun phrase', 'quỹ dự phòng khẩn cấp', 'build a six-month emergency fund', 'Having an emergency fund gives you real peace of mind.', 'Có quỹ dự phòng khẩn cấp mang lại cảm giác an tâm thực sự.', 'peace of mind = sự bình yên trong tâm trí.'),
      c('pay off a loan', '/peɪ ɔːf ə loʊn/', 'phrasal verb', 'trả dứt điểm khoản vay', 'pay off a mortgage / student loan', 'They worked extra hours to pay off their car loan early.', 'Họ làm thêm giờ để trả dứt điểm khoản vay mua xe sớm.', 'pay off + nợ = trả hết sạch nợ.'),
      c('sign a lease', '/saɪn ə liːs/', 'verb phrase', 'ký hợp đồng thuê nhà', 'sign a one-year lease', 'Read every clause carefully before you sign a one-year lease.', 'Đọc kỹ mọi điều khoản trước khi ký hợp đồng thuê nhà 1 năm nhé.', 'lease = hợp đồng thuê nhà/mặt bằng dài hạn.'),
      c('security deposit', '/sɪˈkjʊr.ə.ti dɪˈpɑː.zɪt/', 'noun phrase', 'tiền đặt cọc thuê nhà', 'get the security deposit back', 'We paid one month of rent as a security deposit.', 'Chúng tôi đóng trước một tháng tiền nhà làm tiền cọc.', 'de-POS-it (nhấn âm 2).'),
      c('make ends meet', '/meɪk endz miːt/', 'idiom', 'xoay xở đủ trang trải chi phí sống', 'struggle to make ends meet', 'During my first job, it was tough to make ends meet on a starter salary.', 'Hồi mới đi làm, xoay xở đủ sống với mức lương khởi điểm thật không dễ.', 'Thành ngữ cực hay ở bậc B1–B2.'),
      c('impulse purchase', '/ˈɪm.pʌls ˈpɜːr.tʃəs/', 'noun phrase', 'mua sắm bốc đồng theo cảm hứng', 'avoid late-night impulse purchases', 'Waiting 24 hours before clicking buy prevents most impulse purchases.', 'Đợi 24 tiếng trước khi bấm mua giúp tránh phần lớn việc mua bốc đồng.', 'purchase nhấn âm 1: PUR-chase.'),
      c('value for money', '/ˈvæl.juː fɔːr ˈmʌn.i/', 'noun phrase', 'giá trị tương xứng số tiền bỏ ra', 'great value for money', 'That local restaurant offers generous portions and great value for money.', 'Quán ăn đó suất đầy đặn và cực kỳ đáng đồng tiền.', 'Cụm khen sản phẩm/dịch vụ chuẩn Anh-Mỹ.'),
      c('bank transfer', '/bæŋk ˈtræns.fɜːr/', 'noun phrase', 'chuyển khoản ngân hàng', 'pay via bank transfer', 'I can pay by QR bank transfer right now if that works for you.', 'Tôi có thể chuyển khoản QR ngay bây giờ nếu tiện cho bạn.', 'Rất thực tế với thói quen thanh toán tại Việt Nam.')
    ]
  },

  // ==================== STAGE 4 · B2 (6 DECKS x 12 = 72 CARDS) ====================
  {
    title: '[B2] Giải quyết sự cố & Công việc khéo léo (Problem Solving)',
    description: 'Chuẩn Oxford 3000/5000 B2 & English File Upper-Int: 12 cụm xử lý khủng hoảng, phân tích nguyên nhân và đề xuất giải pháp.',
    category: 'Daily & Work',
    level: 'B2',
    source: 'mcp_teacher',
    cards: [
      c('root cause', '/ruːt kɔːz/', 'noun phrase', 'nguyên nhân gốc rễ', 'identify the root cause', 'Before applying a quick fix, let us identify the true root cause.', 'Trước khi sửa tạm, hãy xác định đúng nguyên nhân gốc rễ đã.', 'Thuật ngữ cốt lõi trong mọi buổi xử lý sự cố.'),
      c('temporary workaround', '/ˈtem.pə.rer.i ˈwɜːr.kə.raʊnd/', 'noun phrase', 'giải pháp tạm thời đi đường vòng', 'provide a temporary workaround', 'We deployed a temporary workaround so users can log in while we patch it.', 'Chúng tôi đã triển khai giải pháp tạm để người dùng đăng nhập trong lúc sửa triệt để.', 'workaround = cách lách tạm để hệ thống tiếp tục chạy.'),
      c('narrow down', '/ˈnær.oʊ daʊn/', 'phrasal verb', 'thu hẹp phạm vi tìm kiếm/nguyên nhân', 'narrow down the possible causes', 'The error logs helped us narrow down the bug to one database query.', 'Nhật ký lỗi giúp chúng tôi khoanh vùng lỗi vào đúng một câu truy vấn DB.', 'narrow = hẹp -> thu hẹp dần danh sách khả năng.'),
      c('nip it in the bud', '/nɪp ɪt ɪn ðə bʌd/', 'idiom', 'ngăn chặn vấn đề ngay từ trong trứng nước', 'nip performance issues in the bud', 'Adding automated checks early helps us nip bugs in the bud.', 'Thêm kiểm thử tự động từ sớm giúp dập lỗi ngay từ đầu.', 'bud = nụ hoa -> ngắt từ khi mới nhú.'),
      c('weigh the pros and cons', '/weɪ ðə proʊz ænd kɑːnz/', 'verb phrase', 'cân nhắc kỹ ưu và nhược điểm', 'weigh the pros and cons carefully', 'Let us weigh the pros and cons before migrating to a new server.', 'Hãy cân nhắc kỹ mặt lợi và hại trước khi chuyển máy chủ mới.', 'weigh đọc là /weɪ/ (cân đo).'),
      c('mitigate the risk', '/ˈmɪt.ɪ.ɡeɪt ðə rɪsk/', 'verb phrase', 'giảm thiểu tác động của rủi ro', 'steps to mitigate operational risk', 'Running a backup before upgrading helps mitigate the risk of data loss.', 'Sao lưu trước khi nâng cấp giúp giảm thiểu rủi ro mất dữ liệu.', 'MIT-i-gate (nhấn âm 1) — từ B2–C1 siêu ăn điểm.'),
      c('escalate the issue', '/ˈes.kə.leɪt ði ˈɪʃ.uː/', 'verb phrase', 'chuyển cấp sự cố lên tuyến cao hơn', 'escalate an urgent outage', 'If the gateway does not recover in five minutes, we will escalate the issue.', 'Nếu cổng kết nối không hồi phục sau 5 phút, ta sẽ báo lên cấp trên.', 'ES-ca-late (nhấn âm 1).'),
      c('come up with a solution', '/kʌm ʌp wɪð ə səˈluː.ʃən/', 'verb phrase', 'nghĩ ra một giải pháp khả thi', 'come up with a practical solution', 'Within an hour, the team came up with a clean solution that saved the launch.', 'Chỉ trong một tiếng, cả nhóm đã nghĩ ra giải pháp gọn gàng cứu đợt ra mắt.', 'come up with = nảy ra ý tưởng/giải pháp.'),
      c('prevent it from recurring', '/prɪˈvent ɪt frʌm rɪˈkɜːr.ɪŋ/', 'verb phrase', 'ngăn chặn sự cố tái diễn', 'add alerts to prevent it from recurring', 'We added port health checks to prevent this crash from recurring.', 'Chúng tôi đã thêm kiểm tra cổng để ngăn sự cố này tái diễn.', 'prevent + O + FROM + V-ing.'),
      c('take responsibility for', '/teɪk rɪˌspɑːn.səˈbɪl.ə.ti fɔːr/', 'verb phrase', 'nhận trách nhiệm thẳng thắn', 'take full responsibility for the delay', 'Instead of blaming anyone, we took responsibility and focused on fixing it.', 'Thay vì đổ lỗi, chúng tôi nhận trách nhiệm và tập trung khắc phục.', 'Tạo độ tin cậy cực cao với khách hàng và sếp.'),
      c('back up and running', '/bæk ʌp ænd ˈrʌn.ɪŋ/', 'phrase', 'hệ thống đã chạy hoạt động trở lại bình thường', 'get the service back up and running', 'Good news — the website is back up and running smoothly now.', 'Tin vui — trang web đã hoạt động trở lại mượt mà rồi.', 'Câu thông báo "hết sự cố" chuẩn nhất của dân kỹ thuật.'),
      c('lesson learned', '/ˈles.ən lɜːrnd/', 'noun phrase', 'bài học kinh nghiệm rút ra', 'document key lessons learned', 'Every incident should end with clear lessons learned for the whole team.', 'Mọi sự cố đều nên khép lại bằng bài học rõ ràng cho cả nhóm.', 'Dùng rất nhiều trong họp tổng kết dự án.')
    ]
  },
  {
    title: '[B2] Tranh luận lịch sự & Nêu quan điểm (Expressing Opinions)',
    description: 'Chuẩn Oxford 3000/5000 B2 & English File Upper-Int: 12 cụm phản biện tinh tế, lập luận 2 chiều và thuyết phục.',
    category: 'Communication',
    level: 'B2',
    source: 'mcp_teacher',
    cards: [
      c('I see your point, however...', '/aɪ siː jʊr pɔɪnt haʊˈev.ər/', 'phrase', 'Tôi hiểu ý bạn, tuy nhiên...', 'I see your point; however, we should consider...', 'I see your point; however, skipping tests now could slow us down later.', 'Tôi hiểu ý bạn; tuy nhiên bỏ qua kiểm thử lúc này có thể làm chậm về sau.', 'Công thức vàng phản biện mà không làm đối phương tự ái.'),
      c('from my perspective', '/frʌm maɪ pərˈspek.tɪv/', 'phrase', 'theo góc nhìn của tôi', 'from a user perspective', 'From a beginner perspective, a visual roadmap is much less intimidating.', 'Từ góc nhìn người mới, lộ trình trực quan đỡ gây ngợp hơn nhiều.', 'Chuyên nghiệp và khách quan hơn "I think" lặp đi lặp lại.'),
      c('on the one hand... on the other hand', '/ɑːn ðə wʌn hænd/', 'phrase', 'một mặt thì... mặt khác thì...', 'weigh both sides fairly', 'On the one hand, it saves time; on the other hand, it costs more.', 'Một mặt nó tiết kiệm thời gian; mặt khác chi phí lại cao hơn.', 'Cấu trúc lập luận 2 chiều chuẩn IELTS Band 6.5+.'),
      c('make a valid point', '/meɪk ə ˈvæl.ɪd pɔɪnt/', 'verb phrase', 'nêu ra một luận điểm rất xác đáng', 'you make a very valid point', 'You make a valid point about mobile usability — let us prioritize iPhone first.', 'Bạn nêu một ý rất xác đáng về trải nghiệm di động — hãy ưu tiên iPhone trước.', 'Ghi nhận ý kiến đồng đội cực khéo léo.'),
      c('it boils down to', '/ɪt bɔɪlz daʊn tu/', 'phrasal verb', 'tựu trung lại, cốt lõi vẫn là', 'it really boils down to consistency', 'Learning English well boils down to daily practice and clear feedback.', 'Học giỏi tiếng Anh tựu trung lại nằm ở luyện đều và có phản hồi chuẩn.', 'boil down = đun cạn lại còn phần tinh túy nhất.'),
      c('agree to disagree', '/əˈɡriː tu ˌdɪs.əˈɡriː/', 'idiom', 'tôn trọng sự khác biệt quan điểm', 'politely agree to disagree', 'We have different design tastes, so let us agree to disagree and test with users.', 'Gu thiết kế hai bên khác nhau, cứ tôn trọng nhau rồi thử nghiệm người dùng nhé.', 'Cách khép tranh luận văn minh, không căng thẳng.'),
      c('a double-edged sword', '/ə ˌdʌb.əl.edʒd sɔːrd/', 'idiom', 'con dao hai lưỡi', 'AI tools can be a double-edged sword', 'Fast automation is a double-edged sword if you stop checking outputs.', 'Tự động hóa nhanh là con dao hai lưỡi nếu bạn ngừng kiểm tra đầu ra.', 'Thành ngữ cực đắt giá cho bài nói B2–C1.'),
      c('in the long run', '/ɪn ðə lɔːŋ rʌn/', 'idiom', 'về lâu dài', 'pay off in the long run', 'Writing clean documentation takes extra time now but saves hours in the long run.', 'Viết tài liệu sạch tốn thêm chút thời gian lúc đầu nhưng tiết kiệm rất nhiều về lâu dài.', 'Trái nghĩa: "in the short term".'),
      c('bear in mind that', '/ber ɪn maɪnd ðæt/', 'phrase', 'cần lưu ý, ghi nhớ rằng', 'bear in mind the budget limit', 'Please bear in mind that many learners open the app on their phones.', 'Hãy nhớ rằng rất nhiều học viên mở ứng dụng trên điện thoại.', 'Trang trọng và mượt mà hơn "remember that".'),
      c('raise a concern', '/reɪz ə kənˈsɜːrn/', 'verb phrase', 'nêu lên một mối lo ngại hợp lý', 'raise a valid security concern', 'Several engineers raised a concern about exposing the database port publicly.', 'Vài kỹ sư nêu lo ngại về việc mở công khai cổng cơ sở dữ liệu.', 'Cụm cực chuẩn khi góp ý trong họp dự án.'),
      c('back up your argument', '/bæk ʌp jʊr ˈɑːr.ɡju.mənt/', 'verb phrase', 'củng cố lập luận bằng bằng chứng/số liệu', 'back it up with real data', 'Always back up your proposal with concrete metrics or user feedback.', 'Luôn củng cố đề xuất bằng số liệu cụ thể hoặc phản hồi người dùng.', 'Làm lập luận sắc bén, khó bác bỏ.'),
      c('be on the same page', '/bi ɑːn ðə seɪm peɪdʒ/', 'idiom', 'cùng chung cách hiểu và định hướng', 'make sure everyone is on the same page', 'Before writing code, let us align on the scope so everyone is on the same page.', 'Trước khi viết code, hãy chốt phạm vi để cả nhóm hiểu giống nhau.', 'Cụm phổ biến số 1 trong các cuộc họp nhóm quốc tế.')
    ]
  },
  {
    title: '[B2] Điều phối họp & Thuyết trình (Meetings & Presentations)',
    description: 'Chuẩn Oxford 3000/5000 B2 & English File Upper-Int: 12 cụm dẫn dắt cuộc họp, chuyển slide và chốt action items.',
    category: 'Communication',
    level: 'B2',
    source: 'mcp_teacher',
    cards: [
      c('kick off the meeting', '/kɪk ɔːf ðə ˈmiː.tɪŋ/', 'phrasal verb', 'bắt đầu khởi động cuộc họp', 'kick off with a quick agenda', 'Thanks for joining — let us kick off the meeting by reviewing today’s goals.', 'Cảm ơn mọi người đã tham gia — hãy bắt đầu họp bằng việc điểm qua mục tiêu nhé.', 'Tự nhiên và năng lượng hơn "start the meeting".'),
      c('stick to the agenda', '/stɪk tu ði əˈdʒen.də/', 'verb phrase', 'bám sát chương trình họp tránh lan man', 'keep the call focused on the agenda', 'To finish on time, let us stick to the agenda and discuss side topics later.', 'Để họp xong đúng giờ, mình bám sát nội dung chính rồi bàn việc phụ sau nhé.', 'agenda nhấn âm 2: a-GEN-da.'),
      c('move on to the next point', '/muːv ɑːn tu ðə nekst pɔɪnt/', 'phrasal verb', 'chuyển sang nội dung tiếp theo', 'if there are no questions, let us move on', 'That covers the backend — now let us move on to the mobile design.', 'Vậy là xong phần backend — giờ ta chuyển sang thiết kế di động nhé.', 'Câu chuyển ý cực mượt khi thuyết trình.'),
      c('put that in the parking lot', '/pʊt ðæt ɪn ðə ˈpɑːr.kɪŋ lɑːt/', 'idiom', 'tạm gác ý hay đó lại để bàn riêng sau', 'park that topic for later', 'That is a great idea — let us put it in the parking lot and revisit it Friday.', 'Ý tưởng đó rất hay — ta tạm ghi lại để bàn kỹ vào thứ Sáu nhé.', 'Cách giữ cuộc họp đúng trọng tâm mà vẫn tôn trọng người nói.'),
      c('highlight the key takeaway', '/ˈhaɪ.laɪt ðə kiː ˈteɪk.ə.weɪ/', 'verb phrase', 'nhấn mạnh thông điệp đúc kết quan trọng nhất', 'the main takeaway from this slide', 'The key takeaway is that user retention doubled after adding the clear roadmap.', 'Điểm đúc kết quan trọng nhất là tỷ lệ giữ chân tăng gấp đôi sau khi có lộ trình rõ.', 'takeaway = điều người nghe mang về được sau bài nói.'),
      c('hand it over to', '/hænd ɪt ˈoʊ.vər tu/', 'phrasal verb', 'chuyển quyền trình bày sang người kế tiếp', 'hand the floor over to Linh', 'Now I will hand it over to Linh to demo the new pronunciation checker.', 'Bây giờ tôi xin nhường phần tiếp theo cho Linh demo bộ chấm phát âm.', 'Câu bàn giao mic chuẩn chuyên nghiệp.'),
      c('dig deeper into', '/dɪɡ ˈdiː.pər ˈɪn.tuː/', 'phrasal verb', 'đào sâu phân tích kỹ hơn', 'dig deeper into the user metrics', 'Let us dig deeper into why learners drop off during week two.', 'Hãy đào sâu xem vì sao học viên hay nản vào tuần thứ hai.', 'Sinh động hơn "analyze more carefully".'),
      c('clarify a detail', '/ˈklær.ə.faɪ ə ˈdiː.teɪl/', 'verb phrase', 'làm rõ thêm một chi tiết dễ hiểu nhầm', 'just to clarify one point', 'Just to clarify, will this update affect existing user flashcards?', 'Xin làm rõ một ý: bản cập nhật này có ảnh hưởng thẻ từ cũ của học viên không?', 'CLAR-i-fy (nhấn âm 1).'),
      c('summarize the action items', '/ˈsʌm.ə.raɪz ði ˈæk.ʃən ˈaɪ.təmz/', 'verb phrase', 'tóm tắt các đầu việc cần làm sau họp', 'recap action items and owners', 'Before we wrap up, let me summarize the action items and deadlines.', 'Trước khi kết thúc, để tôi tóm tắt các đầu việc và hạn chót nhé.', 'Biến cuộc họp thành kết quả hành động thật.'),
      c('open the floor to questions', '/ˈoʊ.pən ðə flɔːr tu ˈkwes.tʃənz/', 'phrase', 'mở phần hỏi đáp Q&A', 'open the floor for Q&A', 'That wraps up my presentation — I would like to open the floor to questions.', 'Phần trình bày của tôi đến đây là hết — xin mời mọi người đặt câu hỏi.', 'Câu kết thuyết trình chuẩn hội nghị quốc tế.'),
      c('give everyone some time back', '/ɡɪv ˈev.ri.wʌn sʌm taɪm bæk/', 'phrase', 'kết thúc họp sớm trả lại thời gian cho mọi người', 'give you ten minutes back', 'Since we covered everything early, I will give everyone ten minutes back!', 'Vì đã chốt xong mọi thứ sớm, tôi xin trả lại mọi người 10 phút nhé!', 'Câu nói được mọi đồng nghiệp yêu thích nhất cuối cuộc họp.'),
      c('stay concise', '/steɪ kənˈsaɪs/', 'verb phrase', 'trình bày súc tích, ngắn gọn đúng trọng tâm', 'keep your slides clean and concise', 'Executive summaries should stay concise and highlight measurable impact.', 'Bản tóm tắt gửi lãnh đạo cần súc tích và nêu bật tác động đo đếm được.', 'con-CISE (nhấn âm 2).')
    ]
  },
  {
    title: '[B2] Trao đổi khách hàng & Phản hồi (Client Communication)',
    description: 'Chuẩn Oxford 3000/5000 B2 & English File Upper-Int: 12 cụm quản trị kỳ vọng, báo trễ khéo léo và xử lý góp ý.',
    category: 'Communication',
    level: 'B2',
    source: 'mcp_teacher',
    cards: [
      c('manage expectations', '/ˈmæn.ɪdʒ ˌek.spekˈteɪ.ʃənz/', 'verb phrase', 'quản trị kỳ vọng thực tế của khách hàng', 'manage client expectations early', 'Being transparent about timelines helps manage expectations from day one.', 'Minh bạch về tiến độ ngay từ ngày đầu giúp quản trị kỳ vọng rất tốt.', 'Kỹ năng mềm số 1 khi làm việc với khách hàng.'),
      c('deliver on a promise', '/dɪˈlɪv.ər ɑːn ə ˈprɑː.mɪs/', 'verb phrase', 'thực hiện đúng cam kết đã hứa', 'consistently deliver on our promises', 'Under-promising and delivering on time builds lasting client trust.', 'Hứa vừa sức và giao đúng hẹn sẽ tạo dựng niềm tin bền vững.', 'de-LIV-er (nhấn âm 2).'),
      c('constructive feedback', '/kənˈstrʌk.tɪv ˈfiːd.bæk/', 'noun phrase', 'lời góp ý mang tính xây dựng', 'welcome constructive feedback', 'Thank you for the constructive feedback — we will refine the icons right away.', 'Cảm ơn góp ý mang tính xây dựng của bạn — chúng tôi sẽ thiết kế lại icon ngay.', 'Trái nghĩa: harsh criticism (chỉ trích gay gắt).'),
      c('tailor to your needs', '/ˈteɪ.lər tu jʊr niːdz/', 'verb phrase', 'tùy chỉnh riêng theo nhu cầu của bạn', 'tailor the roadmap to your goals', 'We can tailor the learning path specifically to backend IT English.', 'Chúng tôi có thể thiết kế riêng lộ trình khớp tiếng Anh IT backend.', 'tailor = thợ may -> may đo vừa vặn.'),
      c('push back the deadline', '/pʊʃ bæk ðə ˈded.laɪn/', 'phrasal verb', 'lùi hạn chót lại sau một chút', 'push back the release by two days', 'To guarantee zero bugs, could we push back the launch by two days?', 'Để đảm bảo không có lỗi, ta có thể lùi ngày ra mắt lại 2 ngày không?', 'push back = đẩy lùi; bring forward = đẩy sớm lên.'),
      c('address your concerns', '/əˈdres jʊr kənˈsɜːrnz/', 'verb phrase', 'giải quyết thỏa đáng các băn khoăn', 'address all client concerns promptly', 'Let me address each of your concerns step by step.', 'Để tôi giải đáp và xử lý từng băn khoăn của bạn theo từng bước.', 'address (động từ, âm 2) = xử lý vấn đề.'),
      c('go the extra mile', '/ɡoʊ ði ˈek.strə maɪl/', 'idiom', 'nỗ lực vượt mong đợi để hỗ trợ', 'go the extra mile for users', 'Our support team went the extra mile to help them configure SSL smoothly.', 'Đội hỗ trợ đã rất tận tâm giúp họ cấu hình SSL trơn tru.', 'Thành ngữ khen sự tận tâm cực ấn tượng.'),
      c('keep things transparent', '/kiːp θɪŋz trænsˈpær.ənt/', 'verb phrase', 'giữ mọi thông tin minh bạch rõ ràng', 'keep communication honest and transparent', 'Clients appreciate it when you keep progress and risks transparent.', 'Khách hàng rất trân trọng khi bạn giữ tiến độ và rủi ro minh bạch.', 'trans-PAR-ent (nhấn âm 2).'),
      c('reach an agreement', '/riːtʃ ən əˈɡriː.mənt/', 'verb phrase', 'đi đến thống nhất chung', 'reach a mutually beneficial agreement', 'After reviewing the options, both teams reached an agreement quickly.', 'Sau khi xem các phương án, hai bên đã nhanh chóng đạt thống nhất.', 'Không dùng "arrive an agreement" — luôn là "reach an agreement".'),
      c('sign off on', '/saɪn ɔːf ɑːn/', 'phrasal verb', 'ký duyệt chính thức cho triển khai', 'wait for the client to sign off on design', 'Once you sign off on the prototype, we will start full development.', 'Ngay khi bạn duyệt bản mẫu, chúng tôi sẽ triển khai toàn bộ.', 'Rất hay dùng trong quy trình làm sản phẩm.'),
      c('at your earliest convenience', '/æt jʊr ˈɜːr.li.əst kənˈviːn.jəns/', 'phrase', 'ngay khi bạn thuận tiện nhất', 'please review at your earliest convenience', 'Could you take a look at the updated mockups at your earliest convenience?', 'Bạn xem qua bản thiết kế cập nhật sớm nhất khi tiện nhé?', 'Câu kết email lịch sự, trang nhã mà không thúc ép thô lỗ.'),
      c('appreciate your patience', '/əˈpriː.ʃi.eɪt jʊr ˈpeɪ.ʃəns/', 'phrase', 'rất cảm kích sự kiên nhẫn của bạn', 'thank you for your patience', 'We truly appreciate your patience while we upgraded the database.', 'Chúng tôi rất cảm kích sự kiên nhẫn của bạn trong lúc nâng cấp DB.', 'Hay hơn nhiều so với chỉ nói "Sorry for waiting".')
    ]
  },
  {
    title: '[B2] Phân tích dữ liệu & Xu hướng (Data & Trends)',
    description: 'Chuẩn Oxford 5000 B2 & IELTS/Work Reports: 12 cụm mô tả biểu đồ, tăng trưởng, suy giảm và suy luận số liệu.',
    category: 'Communication',
    level: 'B2',
    source: 'mcp_teacher',
    cards: [
      c('a sharp increase in', '/ə ʃɑːrp ˈɪn.kriːs ɪn/', 'noun phrase', 'sự tăng mạnh, đột biến ở chỉ số nào', 'a sharp increase in daily sessions', 'There was a sharp increase in completion rates after simplifying navigation.', 'Tỷ lệ hoàn thành bài học tăng mạnh sau khi tinh gọn thanh điều hướng.', 'Danh từ nhấn âm 1 (IN-crease); động từ nhấn âm 2 (in-CREASE).'),
      c('a steady decline in', '/ə ˈsted.i dɪˈklaɪn ɪn/', 'noun phrase', 'sự giảm dần đều theo thời gian', 'a steady decline in grammar errors', 'After three weeks of SRS review, we saw a steady decline in repeated mistakes.', 'Sau 3 tuần ôn SRS, số lỗi lặp lại giảm đều rõ rệt.', 'de-CLINE (nhấn âm 2).'),
      c('level off', '/ˈlev.əl ɔːf/', 'phrasal verb', 'chững lại, đi ngang ổn định', 'traffic leveled off after noon', 'User sign-ups surged in month one and then leveled off steadily.', 'Lượng đăng ký vọt lên ở tháng đầu rồi đi ngang ổn định.', 'Từ mô tả biểu đồ cực chuẩn IELTS Writing Task 1 & báo cáo.'),
      c('peak at', '/piːk æt/', 'verb phrase', 'đạt đỉnh ở mức nào', 'usage peaks at 9 PM', 'Daily study activity typically peaks at around 9 PM after dinner.', 'Hoạt động học tập hàng ngày thường đạt đỉnh lúc khoảng 9h tối.', 'peak (đỉnh cao) phát âm giống peek (nhìn trộm).'),
      c('account for', '/əˈkaʊnt fɔːr/', 'phrasal verb', 'chiếm tỷ trọng bao nhiêu phần trăm', 'mobile users account for 65%', 'Core five tenses account for roughly eighty percent of everyday speech.', '5 thì cốt lõi chiếm khoảng 80% hội thoại hàng ngày.', 'Cụm không thể thiếu khi báo cáo tỷ lệ %.'),
      c('outperform', '/ˌaʊt.pərˈfɔːrm/', 'verb', 'vượt trội hơn về hiệu quả/thành tích', 'outperform traditional rote study', 'Spaced repetition consistently outperforms last-minute cramming.', 'Lặp lại ngắt quãng luôn vượt trội hơn việc học nhồi nhét phút chót.', 'out-per-FORM (nhấn âm 3).'),
      c('key metric', '/kiː ˈmet.rɪk/', 'noun phrase', 'chỉ số đo lường cốt lõi', 'track key learning metrics', 'Retention rate and weekly streak are our two key product metrics.', 'Tỷ lệ ghi nhớ và chuỗi ngày học là hai chỉ số cốt lõi của sản phẩm.', 'metric = chỉ số đo lường định lượng.'),
      c('draw a conclusion', '/drɔː ə kənˈkluː.ʒən/', 'verb phrase', 'rút ra kết luận từ dữ liệu', 'avoid drawing hasty conclusions', 'Let us wait for more sample data before drawing a final conclusion.', 'Hãy chờ thêm dữ liệu mẫu trước khi rút ra kết luận cuối cùng.', 'Động từ luôn là "draw", không dùng "take a conclusion".'),
      c('stand in contrast to', '/stænd ɪn ˈkɑːn.træst tu/', 'phrase', 'tạo nên sự tương phản rõ rệt với', 'stand in sharp contrast to', 'Interactive quizzes stand in sharp contrast to passive textbook reading.', 'Bài tập tương tác tương phản rõ rệt với việc đọc sách thụ động.', 'Tăng độ sắc sảo cho câu so sánh B2.'),
      c('correlation between', '/ˌkɔːr.əˈleɪ.ʃən bɪˈtwiːn/', 'noun phrase', 'mối tương quan giữa hai yếu tố', 'a strong correlation between A and B', 'There is a strong correlation between daily speaking drills and confidence.', 'Có mối tương quan mạnh giữa việc tập nói hàng ngày và sự tự tin.', 'cor-re-LA-tion (nhấn âm 3).'),
      c('a noticeable gap', '/ə ˈnoʊ.tɪ.sə.bəl ɡæp/', 'noun phrase', 'một khoảng cách/chênh lệch đáng chú ý', 'close the gap between reading and speaking', 'Many learners have a noticeable gap between reading skills and speaking fluency.', 'Nhiều người học có khoảng cách rõ giữa kỹ năng đọc và độ trôi chảy khi nói.', 'close the gap / bridge the gap = thu hẹp khoảng cách.'),
      c('measurable progress', '/ˈmeʒ.ər.ə.bəl ˈprɑː.ɡres/', 'noun phrase', 'sự tiến bộ có thể đo lường được', 'see measurable progress every month', 'Milestone tests let you see measurable progress instead of guessing.', 'Các bài Mini-Test giúp bạn thấy tiến bộ đo đếm được thay vì đoán mò.', 'ME-sur-a-ble (nhấn âm 1).')
    ]
  },
  {
    title: '[B2] Công nghệ xã hội & Đổi mới (Society & Innovation)',
    description: 'Chuẩn Oxford 5000 B2 & English File Upper-Int: 12 cụm bàn luận về AI, tự động hóa, làm việc từ xa và giáo dục số.',
    category: 'Communication',
    level: 'B2',
    source: 'mcp_teacher',
    cards: [
      c('transform the way we...', '/trænsˈfɔːrm ðə weɪ wi/', 'verb phrase', 'thay đổi hoàn toàn cách chúng ta...', 'transform the way we learn languages', 'AI voice feedback is transforming the way people practice speaking at home.', 'Phản hồi giọng nói AI đang thay đổi hoàn toàn cách mọi người tự luyện nói.', 'Cụm mở bài cực mạnh cho chủ đề công nghệ & giáo dục.'),
      c('cutting-edge technology', '/ˌkʌt.ɪŋˈedʒ tekˈnɑː.lə.dʒi/', 'noun phrase', 'công nghệ tiên tiến hàng đầu', 'adopt cutting-edge tools', 'Even small teams can now build apps using cutting-edge speech models.', 'Ngay cả nhóm nhỏ giờ cũng có thể xây ứng dụng bằng mô hình giọng nói tiên tiến.', 'cutting-edge = đi đầu xu hướng công nghệ.'),
      c('strike a balance between', '/straɪk ə ˈbæl.əns bɪˈtwiːn/', 'verb phrase', 'tìm điểm cân bằng giữa hai yếu tố', 'strike a balance between speed and quality', 'Good software strikes a balance between rich features and a clean interface.', 'Phần mềm tốt biết cân bằng giữa tính năng phong phú và giao diện gọn gàng.', 'Động từ collocation chuẩn là "strike a balance".'),
      c('digital overload', '/ˈdɪdʒ.ɪ.təl ˈoʊ.vər.loʊd/', 'noun phrase', 'tình trạng quá tải thông tin số', 'combat digital overload', 'Too many buttons on one screen can trigger digital overload for beginners.', 'Quá nhiều nút trên một màn hình dễ gây quá tải thông tin cho người mới.', 'Rất hợp chủ đề UX và tập trung học tập.'),
      c('lifelong learning', '/ˈlaɪf.lɔːŋ ˈlɜːr.nɪŋ/', 'noun phrase', 'tinh thần học tập suốt đời', 'embrace lifelong learning in tech', 'In software engineering, lifelong learning is essential to stay relevant.', 'Trong ngành phần mềm, học tập suốt đời là điều thiết yếu để không tụt hậu.', 'Cụm kinh điển chủ đề Giáo dục & Nghề nghiệp.'),
      c('bridge the divide', '/brɪdʒ ðə dɪˈvaɪd/', 'verb phrase', 'thu hẹp khoảng cách/rào cản', 'bridge the language divide', 'Speaking English fluently bridges the divide to global engineering teams.', 'Nói tiếng Anh trôi chảy giúp xóa bỏ rào cản tới các đội kỹ thuật toàn cầu.', 'bridge (động từ) = bắc cầu nối liền.'),
      c('user-friendly experience', '/ˌjuː.zərˈfrend.li ɪkˈspɪr.i.əns/', 'noun phrase', 'trải nghiệm thân thiện, dễ sử dụng', 'design a user-friendly experience', 'Clear visual paths create a much more user-friendly experience.', 'Lộ trình trực quan tạo ra trải nghiệm thân thiện hơn hẳn.', 'Tính từ ghép cực phổ biến trong sản phẩm số.'),
      c('data privacy', '/ˈdeɪ.tə ˈpraɪ.və.si/', 'noun phrase', 'quyền riêng tư dữ liệu cá nhân', 'protect user data privacy', 'Self-hosting your learning database gives you full control over data privacy.', 'Tự chạy cơ sở dữ liệu học tập giúp bạn làm chủ hoàn toàn quyền riêng tư.', 'privacy đọc /ˈpraɪ.və.si/ (Mỹ) hoặc /ˈprɪv.ə.si/ (Anh).'),
      c('accelerate productivity', '/əkˈsel.ə.reɪt ˌproʊ.dʌkˈtɪv.ə.ti/', 'verb phrase', 'tăng tốc năng suất làm việc', 'AI assistants accelerate productivity', 'Smart templates can accelerate productivity without sacrificing accuracy.', 'Các mẫu thông minh giúp tăng năng suất mà không làm giảm độ chính xác.', 'ac-CEL-er-ate (nhấn âm 2).'),
      c('over-reliance on', '/ˌoʊ.vər.rɪˈlaɪ.əns ɑːn/', 'noun phrase', 'sự phụ thuộc quá mức vào thứ gì', 'avoid over-reliance on machine translation', 'Over-reliance on Google Translate slows down your natural reading speed.', 'Phụ thuộc quá mức vào Google Dịch làm chậm tốc độ đọc tự nhiên của bạn.', 'Cụm lập luận B2–C1 siêu sắc bén.'),
      c('adapt to rapid change', '/əˈdæpt tu ˈræp.ɪd tʃeɪndʒ/', 'verb phrase', 'thích nghi với thay đổi nhanh chóng', 'adapt quickly to new frameworks', 'Teams that adapt to rapid change thrive in competitive markets.', 'Những đội ngũ thích nghi nhanh với biến đổi sẽ bứt phá trên thị trường.', 'adapt TO (thích nghi) — tránh nhầm với adopt (áp dụng/nhận nuôi).'),
      c('make knowledge accessible', '/meɪk ˈnɑː.lɪdʒ əkˈses.ə.bəl/', 'verb phrase', 'giúp tri thức trở nên dễ tiếp cận', 'make technical docs accessible to all', 'Bilingual breakdowns make complex technical docs accessible to everyone.', 'Phân tích song ngữ giúp tài liệu kỹ thuật phức tạp dễ tiếp cận với mọi người.', 'ac-CES-si-ble (nhấn âm 2).')
    ]
  }
];
