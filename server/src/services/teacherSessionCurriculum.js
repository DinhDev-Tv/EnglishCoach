import { normalizePhraseKey } from '../db/queries.js';

export const CURRICULUM_LADDER = [
  // ==================== A1 (4 Modules) ====================
  {
    id: 'a1-morning-errands',
    level: 'A1',
    focusModes: ['auto', 'daily_life', 'speaking_fix', 'weak_review'],
    topic: 'Morning Habits & Quick Errands',
    preferredGrammarSlugs: ['present-simple', 'sentence-word-order', 'prepositions-in-on-at'],
    persona: 'Friendly English Coach practicing simple daily morning routines',
    chunks: [
      {
        term: 'make my bed',
        phonetic: '/meɪk maɪ bed/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'dọn gọn giường ngủ mỗi sáng',
        collocation: 'Daily morning routine',
        exampleEn: 'I always make my bed right after I get up.',
        exampleVi: 'Mình luôn dọn gọn giường ngay sau khi thức dậy.',
        memoryTip: 'Nhấn rõ từ BED (/bed/), bật nhẹ âm /d/ ở cuối.'
      },
      {
        term: 'pack my bag',
        phonetic: '/pæk maɪ bæɡ/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xếp đồ vào cặp / ba lô chuẩn bị đi làm',
        collocation: 'Morning preparation',
        exampleEn: 'I pack my bag the night before so I never forget my charger.',
        exampleVi: 'Mình xếp cặp từ tối hôm trước để không bao giờ quên sạc.',
        memoryTip: 'Bật âm /k/ ở PACK và âm /ɡ/ nhẹ ở BAG.'
      },
      {
        term: 'check the weather forecast',
        phonetic: '/tʃek ðə ˈweðər ˈfɔːrkæst/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xem dự báo thời tiết trước khi ra ngoài',
        collocation: 'Before leaving home',
        exampleEn: 'Let me check the weather forecast before we ride the motorbike.',
        exampleVi: 'Để mình xem dự báo thời tiết trước khi tụi mình chạy xe máy nhé.',
        memoryTip: 'FORECAST nhấn âm 1 (/ˈfɔːrkæst/), rõ âm /st/ ở cuối.'
      },
      {
        term: 'stop by a convenience store',
        phonetic: '/stɒp baɪ ə kənˈviːniəns stɔːr/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'ghé nhanh vào cửa hàng tiện lợi',
        collocation: 'Quick errands',
        exampleEn: 'I need to stop by a convenience store to buy bottled water.',
        exampleVi: 'Mình cần ghé nhanh cửa hàng tiện lợi mua chai nước suối.',
        memoryTip: 'con-VE-nience nhấn âm 2 (/kənˈviːniəns/).'
      },
      {
        term: 'drop off a package',
        phonetic: '/drɒp ɒf ə ˈpækɪdʒ/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'gửi / thả bưu kiện tại điểm giao hàng',
        collocation: 'Running errands',
        exampleEn: 'Can you drop off this package on your way to the office?',
        exampleVi: 'Bạn gửi giúp mình kiện hàng này trên đường đến văn phòng được không?',
        memoryTip: 'PACK-age kết thúc bằng âm /dʒ/ (giống chữ "j").'
      },
      {
        term: 'pick up some groceries',
        phonetic: '/pɪk ʌp sʌm ˈɡrəʊsəriz/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'mua vài món đồ ăn / nhu yếu phẩm mang về',
        collocation: 'Evening errands',
        exampleEn: 'On the way home, I usually pick up some groceries for dinner.',
        exampleVi: 'Trên đường về nhà, mình thường ghé mua ít đồ nấu bữa tối.',
        memoryTip: 'GRO-ce-ries nhấn âm 1, đọc /z/ nhẹ ở cuối số nhiều.'
      }
    ]
  },
  {
    id: 'a1-dining-out',
    level: 'A1',
    focusModes: ['auto', 'daily_life', 'speaking_fix'],
    topic: 'Ordering & Dining Out Smoothly',
    preferredGrammarSlugs: ['articles-a-an-the', 'modals-ability-polite-requests', 'countable-uncountable-nouns'],
    persona: 'Polite Cafe & Restaurant Server',
    chunks: [
      {
        term: 'ask for the menu',
        phonetic: '/æsk fɔːr ðə ˈmenjuː/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xin xem thực đơn gọi món',
        collocation: 'At a restaurant',
        exampleEn: 'Excuse me, could we ask for the English menu, please?',
        exampleVi: 'Xin lỗi, cho tụi mình xin thực đơn tiếng Anh được không ạ?',
        memoryTip: 'ME-nu đọc là /ˈmenjuː/, đừng đọc là "mê-nu".'
      },
      {
        term: 'split the bill',
        phonetic: '/splɪt ðə bɪl/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'chia đều hóa đơn trả chung',
        collocation: 'Paying at a restaurant',
        exampleEn: 'Let us split the bill equally by QR transfer.',
        exampleVi: 'Tụi mình chia đều hóa đơn rồi chuyển khoản QR nhé.',
        memoryTip: 'Bật rõ cụm /spl/ và âm /t/ cuối SPLIT.'
      },
      {
        term: 'leave a quick tip',
        phonetic: '/liːv ə kwɪk tɪp/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'để lại tiền thưởng nhỏ cho phục vụ',
        collocation: 'Dining etiquette',
        exampleEn: 'The service was super friendly, so let us leave a quick tip.',
        exampleVi: 'Phục vụ ở đây rất thân thiện, tụi mình để lại chút tiền tip nhé.',
        memoryTip: 'LEAVE kéo dài âm /iː/ để phân biệt với LIVE (/ɪ/).'
      },
      {
        term: 'book a table for two',
        phonetic: '/bʊk ə ˈteɪbl fɔːr tuː/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đặt trước một bàn cho 2 người',
        collocation: 'Restaurant reservation',
        exampleEn: 'I want to book a table for two at seven tonight.',
        exampleVi: 'Tôi muốn đặt một bàn cho 2 người lúc 7 giờ tối nay.',
        memoryTip: 'BOOK dùng như động từ nghĩa là "đặt chỗ".'
      },
      {
        term: 'have something spicy',
        phonetic: '/hæv ˈsʌmθɪŋ ˈspaɪsi/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'ăn món gì đó có vị cay',
        collocation: 'Food preferences',
        exampleEn: 'I love noodles, especially when I have something spicy on rainy days.',
        exampleVi: 'Mình thích ăn mì, nhất là được ăn món cay vào ngày mưa.',
        memoryTip: 'SPI-cy nhấn âm 1 (/ˈspaɪsi/), bật rõ âm /s/.'
      },
      {
        term: 'save room for dessert',
        phonetic: '/seɪv ruːm fɔːr dɪˈzɜːrt/',
        partOfSpeech: 'idiom',
        meaningVi: 'chừa bụng để ăn món tráng miệng',
        collocation: 'Dining conversation',
        exampleEn: 'Do not eat too much rice; save room for dessert!',
        exampleVi: 'Đừng ăn no quá nhé, chừa bụng ăn tráng miệng nữa!',
        memoryTip: 'des-SERT (tráng miệng) nhấn âm 2 (/dɪˈzɜːrt/), khác DE-sert (sa mạc).'
      }
    ]
  },
  {
    id: 'a1-home-chores',
    level: 'A1',
    focusModes: ['auto', 'daily_life', 'weak_review'],
    topic: 'Home Organization & Daily Chores',
    preferredGrammarSlugs: ['present-continuous', 'present-simple', 'prepositions-in-on-at'],
    persona: 'Helpful Roommate chatting about home life',
    chunks: [
      {
        term: 'do the laundry',
        phonetic: '/duː ðə ˈlɔːndri/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'giặt quần áo',
        collocation: 'Housework',
        exampleEn: 'I usually do the laundry on Saturday mornings.',
        exampleVi: 'Mình thường giặt đồ vào sáng thứ Bảy.',
        memoryTip: 'LAUN-dry nhấn âm 1 (/ˈlɔːndri/).'
      },
      {
        term: 'take out the trash',
        phonetic: '/teɪk aʊt ðə træʃ/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'đem rác đi đổ',
        collocation: 'Housework',
        exampleEn: 'It is my turn to take out the trash tonight.',
        exampleVi: 'Tối nay đến lượt mình đem rác đi đổ.',
        memoryTip: 'TRASH kết thúc bằng âm /ʃ/ (chu môi nhẹ như "sh").'
      },
      {
        term: 'wipe down the desk',
        phonetic: '/waɪp daʊn ðə desk/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'lau sạch mặt bàn làm việc',
        collocation: 'Cleaning workspace',
        exampleEn: 'I wipe down the desk before starting my study session.',
        exampleVi: 'Mình lau sạch mặt bàn trước khi bắt đầu buổi học.',
        memoryTip: 'DESK bật đủ âm /sk/ ở cuối, tránh đọc thành "đét".'
      },
      {
        term: 'run out of milk',
        phonetic: '/rʌn aʊt əv mɪlk/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'hết sạch sữa (trong tủ lạnh)',
        collocation: 'Kitchen inventory',
        exampleEn: 'Oh no, we just ran out of milk for morning coffee.',
        exampleVi: 'Ôi không, tụi mình vừa hết sạch sữa pha cà phê sáng rồi.',
        memoryTip: 'Nối âm tự nhiên: run-OUT-of.'
      },
      {
        term: 'turn down the volume',
        phonetic: '/tɜːrn daʊn ðə ˈvɒljuːm/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'vặn nhỏ âm lượng lại',
        collocation: 'Polite home request',
        exampleEn: 'Could you turn down the volume? I am on a quick call.',
        exampleVi: 'Bạn vặn nhỏ tiếng xuống một chút được không? Mình đang nghe điện thoại.',
        memoryTip: 'VOL-ume nhấn âm 1 (/ˈvɒljuːm/).'
      },
      {
        term: 'charge my phone overnight',
        phonetic: '/tʃɑːrdʒ maɪ fəʊn ˌəʊvərˈnaɪt/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'sạc điện thoại qua đêm',
        collocation: 'Daily tech habit',
        exampleEn: 'I prefer not to charge my phone overnight to protect the battery.',
        exampleVi: 'Mình thích không sạc điện thoại qua đêm để bảo vệ pin.',
        memoryTip: 'CHARGE kết thúc bằng âm /dʒ/ rõ ràng.'
      }
    ]
  },
  {
    id: 'a1-directions-weather',
    level: 'A1',
    focusModes: ['auto', 'daily_life', 'speaking_fix'],
    topic: 'Asking Directions & Small Talk',
    preferredGrammarSlugs: ['future-simple-going-to', 'modals-ability-polite-requests', 'sentence-word-order'],
    persona: 'Friendly Local Guide helping with directions',
    chunks: [
      {
        term: 'turn left at the corner',
        phonetic: '/tɜːrn left æt ðə ˈkɔːrnər/',
        partOfSpeech: 'phrase',
        meaningVi: 'rẽ trái ở góc đường phía trước',
        collocation: 'Giving directions',
        exampleEn: 'Walk straight ahead and turn left at the corner.',
        exampleVi: 'Đi thẳng phía trước rồi rẽ trái ở góc đường nhé.',
        memoryTip: 'LEFT bật âm /ft/ cuối, không nuốt âm /t/.'
      },
      {
        term: 'cross the street safely',
        phonetic: '/krɒs ðə striːt ˈseɪfli/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'băng qua đường an toàn',
        collocation: 'City walking',
        exampleEn: 'Wait for the green signal before you cross the street safely.',
        exampleVi: 'Chờ đèn xanh rồi mới sang đường an toàn nhé.',
        memoryTip: 'STREET bật cả 3 phụ âm đầu /str/ và âm /t/ cuối.'
      },
      {
        term: 'take the elevator up',
        phonetic: '/teɪk ði ˈelɪveɪtər ʌp/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đi thang máy lên tầng trên',
        collocation: 'Inside a building',
        exampleEn: 'Let us take the elevator up to the fifth floor.',
        exampleVi: 'Tụi mình đi thang máy lên tầng năm nhé.',
        memoryTip: 'EL-e-va-tor nhấn âm 1 (/ˈelɪveɪtər/).'
      },
      {
        term: 'cool down outside',
        phonetic: '/kuːl daʊn ˌaʊtˈsaɪd/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'trời bên ngoài dịu mát xuống',
        collocation: 'Weather small talk',
        exampleEn: 'After the evening rain, it really cooled down outside.',
        exampleVi: 'Sau cơn mưa tối, thời tiết bên ngoài dịu mát hẳn xuống.',
        memoryTip: 'out-SIDE nhấn âm 2.'
      },
      {
        term: 'bring an umbrella along',
        phonetic: '/brɪŋ ən ʌmˈbrelə əˈlɒŋ/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'mang theo một chiếc ô (dù)',
        collocation: 'Rainy season preparation',
        exampleEn: 'It looks cloudy, so bring an umbrella along just in case.',
        exampleVi: 'Trời nhiều mây đấy, mang theo cái ô phòng hờ nhé.',
        memoryTip: 'um-BREL-la nhấn âm 2 (/ʌmˈbrelə/).'
      },
      {
        term: 'have a nice weekend ahead',
        phonetic: '/hæv ə naɪs ˈwiːkend əˈhed/',
        partOfSpeech: 'greeting phrase',
        meaningVi: 'chúc cuối tuần sắp tới thật vui nhé',
        collocation: 'Friday farewells',
        exampleEn: 'See you on Monday — have a nice weekend ahead!',
        exampleVi: 'Hẹn gặp lại thứ Hai — chúc bạn cuối tuần thật vui nhé!',
        memoryTip: 'a-HEAD nhấn âm 2 (/əˈhed/), bật âm /d/ cuối.'
      }
    ]
  },

  // ==================== A2 (4 Modules) ====================
  {
    id: 'a2-health-pharmacy',
    level: 'A2',
    focusModes: ['auto', 'daily_life', 'speaking_fix', 'weak_review'],
    topic: 'Health, Pharmacy & Staying Energetic',
    preferredGrammarSlugs: ['modals-obligation-advice', 'for-since-during-while', 'present-perfect'],
    persona: 'Caring Pharmacist & Wellness Coach',
    chunks: [
      {
        term: 'come down with a cold',
        phonetic: '/kʌm daʊn wɪð ə kəʊld/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'bắt đầu bị cảm lạnh / chớm ốm',
        collocation: 'Health symptoms',
        exampleEn: 'I think I am coming down with a cold because my throat feels dry.',
        exampleVi: 'Mình nghĩ mình sắp bị cảm rồi vì họng bắt đầu rát.',
        memoryTip: 'COLD kết thúc bằng âm /ld/ (uốn lưỡi nhẹ lên chữ L rồi bật D).'
      },
      {
        term: 'take medicine after meals',
        phonetic: '/teɪk ˈmedɪsn ˈæftər miːlz/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'uống thuốc sau khi ăn no',
        collocation: 'Doctor instructions',
        exampleEn: 'Remember to take this medicine after meals twice a day.',
        exampleVi: 'Nhớ uống thuốc này sau bữa ăn ngày 2 lần nhé.',
        memoryTip: 'MED-i-cine nhấn âm 1 (/ˈmedɪsn/ — thường đọc 2 hoặc 3 âm tiết).'
      },
      {
        term: 'stay hydrated all day',
        phonetic: '/steɪ ˈhaɪdreɪtɪd ɔːl deɪ/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'uống đủ nước cả ngày',
        collocation: 'Healthy habits',
        exampleEn: 'Keep a water bottle beside your laptop to stay hydrated all day.',
        exampleVi: 'Để một bình nước cạnh laptop để uống đủ nước suốt cả ngày.',
        memoryTip: 'HY-dra-ted nhấn âm 1 (/ˈhaɪdreɪtɪd/).'
      },
      {
        term: 'stretch my shoulders',
        phonetic: '/stretʃ maɪ ˈʃəʊldərz/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'giãn cơ vai cho đỡ mỏi khi ngồi lâu',
        collocation: 'Office health',
        exampleEn: 'Every hour, I stand up and stretch my shoulders for two minutes.',
        exampleVi: 'Mỗi tiếng mình đều đứng dậy giãn cơ vai 2 phút.',
        memoryTip: 'STRETCH có âm /tʃ/ ở cuối, giống từ CATCH.'
      },
      {
        term: 'get a good check-up',
        phonetic: '/ɡet ə ɡʊd ˈtʃek ʌp/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đi khám sức khỏe tổng quát',
        collocation: 'Medical visit',
        exampleEn: 'My company schedules a general health check-up every October.',
        exampleVi: 'Công ty mình sắp xếp khám sức khỏe tổng quát mỗi tháng Mười.',
        memoryTip: 'Nối âm tự nhiên: CHECK-up.'
      },
      {
        term: 'recover much faster',
        phonetic: '/rɪˈkʌvər mʌtʃ ˈfæstər/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'hồi phục sức khỏe nhanh hơn nhiều',
        collocation: 'Health progress',
        exampleEn: 'Going to bed before eleven helps your body recover much faster.',
        exampleVi: 'Đi ngủ trước 11 giờ giúp cơ thể hồi phục nhanh hơn nhiều.',
        memoryTip: 're-COV-er nhấn âm 2 (/rɪˈkʌvər/).'
      }
    ]
  },
  {
    id: 'a2-travel-troubleshooting',
    level: 'A2',
    focusModes: ['auto', 'daily_life', 'speaking_fix'],
    topic: 'Travel Troubleshooting & Bookings',
    preferredGrammarSlugs: ['past-simple', 'past-continuous', 'prepositions-in-on-at'],
    persona: 'Airport & Hotel Support Agent',
    chunks: [
      {
        term: 'check in online early',
        phonetic: '/tʃek ɪn ˈɒnlaɪn ˈɜːrli/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'làm thủ tục lên máy bay / nhận phòng online trước',
        collocation: 'Air travel',
        exampleEn: 'Let us check in online early so we can pick window seats.',
        exampleVi: 'Tụi mình làm thủ tục online sớm để chọn được ghế cạnh cửa sổ.',
        memoryTip: 'EAR-ly nhấn âm 1 (/ˈɜːrli/).'
      },
      {
        term: 'get delayed by rain',
        phonetic: '/ɡet dɪˈleɪd baɪ reɪn/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'bị hoãn chuyến do thời tiết mưa',
        collocation: 'Flight status',
        exampleEn: 'Our evening flight got delayed by heavy rain for forty minutes.',
        exampleVi: 'Chuyến bay tối của tụi mình bị hoãn 40 phút vì mưa lớn.',
        memoryTip: 'de-LAYED nhấn âm 2, bật âm /d/ cuối.'
      },
      {
        term: 'confirm the booking details',
        phonetic: '/kənˈfɜːrm ðə ˈbʊkɪŋ ˈdiːteɪlz/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xác nhận lại chi tiết đặt chỗ',
        collocation: 'Hotel & tickets',
        exampleEn: 'Please confirm the booking details before we send the invoice.',
        exampleVi: 'Vui lòng xác nhận lại thông tin đặt phòng trước khi tụi em xuất hóa đơn.',
        memoryTip: 'con-FIRM nhấn âm 2, DE-tails nhấn âm 1.'
      },
      {
        term: 'ask for a late checkout',
        phonetic: '/æsk fɔːr ə leɪt ˈtʃek aʊt/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xin trả phòng khách sạn muộn hơn giờ quy định',
        collocation: 'Hotel stay',
        exampleEn: 'Could we ask for a late checkout at two PM tomorrow?',
        exampleVi: 'Cho tụi mình xin trả phòng muộn lúc 2 giờ chiều mai được không?',
        memoryTip: 'LATE bật rõ âm /t/ cuối để phân biệt với LAY.'
      },
      {
        term: 'carry a backup charger',
        phonetic: '/ˈkæri ə ˈbækʌp ˈtʃɑːrdʒər/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'mang theo sạc dự phòng',
        collocation: 'Travel packing',
        exampleEn: 'Always carry a backup charger in your backpack during trips.',
        exampleVi: 'Luôn mang theo sạc dự phòng trong ba lô mỗi khi đi xa nhé.',
        memoryTip: 'BACK-up nhấn âm 1, CHAR-ger nhấn âm 1.'
      },
      {
        term: 'find the nearest exit',
        phonetic: '/faɪnd ðə ˈnɪərɪst ˈeksɪt/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'tìm lối ra gần nhất',
        collocation: 'Station & mall navigation',
        exampleEn: 'Follow the green signs to find the nearest exit.',
        exampleVi: 'Đi theo biển chỉ dẫn màu xanh để tìm lối ra gần nhất.',
        memoryTip: 'EX-it nhấn âm 1 (/ˈeksɪt/).'
      }
    ]
  },
  {
    id: 'a2-shopping-returns',
    level: 'A2',
    focusModes: ['auto', 'daily_life', 'weak_review'],
    topic: 'Smart Shopping, Warranties & Returns',
    preferredGrammarSlugs: ['comparatives-superlatives', 'countable-uncountable-nouns', 'modals-ability-polite-requests'],
    persona: 'Helpful Electronics & Retail Store Staff',
    chunks: [
      {
        term: 'compare the prices first',
        phonetic: '/kəmˈper ðə ˈpraɪsɪz fɜːrst/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'so sánh giá các nơi trước khi mua',
        collocation: 'Smart consumer',
        exampleEn: 'I always compare the prices first before buying tech gear online.',
        exampleVi: 'Mình luôn so sánh giá trước khi đặt mua đồ công nghệ trên mạng.',
        memoryTip: 'com-PARE nhấn âm 2; PRI-ces thêm âm /ɪz/ ở số nhiều.'
      },
      {
        term: 'keep the paper receipt',
        phonetic: '/kiːp ðə ˈpeɪpər rɪˈsiːt/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'giữ lại hóa đơn giấy để bảo hành/đổi trả',
        collocation: 'After checkout',
        exampleEn: 'Make sure you keep the paper receipt in case you need a refund.',
        exampleVi: 'Nhớ giữ hóa đơn giấy phòng trường hợp bạn cần hoàn tiền.',
        memoryTip: 're-CEIPT chữ p câm! Đọc là /rɪˈsiːt/, nhấn âm 2.'
      },
      {
        term: 'exchange it for another size',
        phonetic: '/ɪksˈtʃeɪndʒ ɪt fɔːr əˈnʌðər saɪz/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đổi món đồ sang kích cỡ khác',
        collocation: 'Store return policy',
        exampleEn: 'Can I exchange this jacket for another size within seven days?',
        exampleVi: 'Tôi có thể đổi chiếc áo khoác này sang size khác trong vòng 7 ngày không?',
        memoryTip: 'ex-CHANGE nhấn âm 2 (/ɪksˈtʃeɪndʒ/).'
      },
      {
        term: 'offer a one-year warranty',
        phonetic: '/ˈɒfər ə wʌn jɪr ˈwɒrənti/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'cung cấp gói bảo hành 1 năm',
        collocation: 'Electronics purchase',
        exampleEn: 'Does this keyboard offer a one-year warranty for hardware defects?',
        exampleVi: 'Bàn phím này có bảo hành 1 năm cho lỗi phần cứng không?',
        memoryTip: 'WAR-ran-ty nhấn âm 1 (/ˈwɒrənti/).'
      },
      {
        term: 'read customer reviews carefully',
        phonetic: '/riːd ˈkʌstəmər rɪˈvjuːz ˈkerfəli/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đọc kỹ đánh giá của khách đã mua',
        collocation: 'Online shopping',
        exampleEn: 'Read customer reviews carefully to spot hidden battery issues.',
        exampleVi: 'Đọc kỹ nhận xét người mua để phát hiện các lỗi pin ẩn.',
        memoryTip: 'CUS-to-mer nhấn âm 1, re-VIEWS nhấn âm 2.'
      },
      {
        term: 'stick within my budget',
        phonetic: '/stɪk wɪˈðɪn maɪ ˈbʌdʒɪt/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'chi tiêu gói gọn trong ngân sách đặt ra',
        collocation: 'Personal finance',
        exampleEn: 'Bringing a shopping list helps me stick within my monthly budget.',
        exampleVi: 'Mang theo danh sách mua sắm giúp mình chi tiêu đúng ngân sách tháng.',
        memoryTip: 'BUD-get nhấn âm 1 (/ˈbʌdʒɪt/).'
      }
    ]
  },
  {
    id: 'a2-tech-daily-basics',
    level: 'A2',
    focusModes: ['auto', 'daily_life', 'it_english', 'speaking_fix'],
    topic: 'Everyday Tech & Wi-Fi Troubleshooting',
    preferredGrammarSlugs: ['conditionals-0-1-2', 'gerund-vs-infinitive', 'present-continuous'],
    persona: 'Friendly IT Support Colleague',
    chunks: [
      {
        term: 'restart the router',
        phonetic: '/ˌriːˈstɑːrt ðə ˈraʊtər/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'khởi động lại cục phát Wi-Fi',
        collocation: 'Home internet fix',
        exampleEn: 'When the Wi-Fi drops, try to restart the router and wait thirty seconds.',
        exampleVi: 'Khi rớt mạng Wi-Fi, hãy thử khởi động lại router rồi chờ 30 giây.',
        memoryTip: 'ROU-ter đọc kiểu Mỹ là /ˈraʊtər/ (giống "rao-tờ").'
      },
      {
        term: 'share my screen now',
        phonetic: '/ʃer maɪ skriːn naʊ/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'chia sẻ màn hình ngay lúc này (khi họp online)',
        collocation: 'Online meetings',
        exampleEn: 'Let me share my screen now so you can see the error popup.',
        exampleVi: 'Để mình chia sẻ màn hình ngay bây giờ cho bạn xem thông báo lỗi.',
        memoryTip: 'SHARE âm đầu /ʃ/, SCREEN bật rõ /skr/.'
      },
      {
        term: 'mute my microphone',
        phonetic: '/mjuːt maɪ ˈmaɪkrəfəʊn/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'tắt tiếng micro trong cuộc họp',
        collocation: 'Video call etiquette',
        exampleEn: 'I will mute my microphone while you explain the architecture.',
        exampleVi: 'Mình sẽ tắt mic trong lúc bạn trình bày kiến trúc hệ thống nhé.',
        memoryTip: 'MUTE đọc là /mjuːt/, nhớ bật âm /t/ cuối.'
      },
      {
        term: 'back up important files',
        phonetic: '/bæk ʌp ɪmˈpɔːrtnt faɪlz/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'sao lưu các tệp tin quan trọng',
        collocation: 'Data safety',
        exampleEn: 'Always back up important files to cloud storage before updating Windows.',
        exampleVi: 'Luôn sao lưu file quan trọng lên cloud trước khi cập nhật Windows.',
        memoryTip: 'im-POR-tant nhấn âm 2, BACK up nhấn vào BACK.'
      },
      {
        term: 'clear the browser cache',
        phonetic: '/klɪr ðə ˈbraʊzər kæʃ/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xóa bộ nhớ đệm của trình duyệt',
        collocation: 'Web troubleshooting',
        exampleEn: 'If the old page still shows up, clear the browser cache and reload.',
        exampleVi: 'Nếu trang cũ vẫn hiện ra, hãy xóa cache trình duyệt rồi tải lại.',
        memoryTip: 'CACHE đọc giống chữ "cash" (/kæʃ/), không đọc là "kết-chơ".'
      },
      {
        term: 'switch to mobile data',
        phonetic: '/swɪtʃ tuː ˈməʊbaɪl ˈdeɪtə/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'chuyển sang dùng mạng 4G/5G di động',
        collocation: 'Mobile connectivity',
        exampleEn: 'The cafe Wi-Fi is slow, so I will switch to mobile data.',
        exampleVi: 'Wi-Fi quán cà phê hơi chậm nên mình sẽ chuyển sang dùng 4G.',
        memoryTip: 'SWITCH kết thúc bằng âm /tʃ/.'
      }
    ]
  },

  // ==================== B1 (4 Modules) ====================
  {
    id: 'b1-deep-work',
    level: 'B1',
    focusModes: ['auto', 'workplace', 'daily_life', 'weak_review'],
    topic: 'Time Management & Deep Work Sprints',
    preferredGrammarSlugs: ['present-perfect', 'gerund-vs-infinitive', 'for-since-during-while'],
    persona: 'Productive Team Mentor discussing focus strategies',
    chunks: [
      {
        term: 'block out distraction-free time',
        phonetic: '/blɒk aʊt dɪˈstrækʃən friː taɪm/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'chặn riêng một khung giờ làm việc tập trung không bị làm phiền',
        collocation: 'Focus management',
        exampleEn: 'I block out two hours of distraction-free time every morning for coding.',
        exampleVi: 'Mình luôn khóa riêng 2 tiếng tập trung không bị làm phiền mỗi sáng để code.',
        memoryTip: 'dis-TRAC-tion nhấn âm 2 (/dɪˈstrækʃən/).'
      },
      {
        term: 'tackle the hardest task first',
        phonetic: '/ˈtækl ðə ˈhɑːrdɪst tæsk fɜːrst/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'xử lý đầu việc khó nhằn nhất trước tiên',
        collocation: 'Daily prioritization',
        exampleEn: 'When your energy is fresh, tackle the hardest task first.',
        exampleVi: 'Khi năng lượng còn dồi dào, hãy giải quyết việc khó nhất trước tiên.',
        memoryTip: 'TAC-kle nhấn âm 1 (/ˈtækl/).'
      },
      {
        term: 'set clear boundaries',
        phonetic: '/set klɪr ˈbaʊndəriz/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'đặt ra ranh giới thời gian/công việc rõ ràng',
        collocation: 'Work-life balance',
        exampleEn: 'Remote workers need to set clear boundaries between work and rest.',
        exampleVi: 'Người làm việc từ xa cần đặt ranh giới rõ ràng giữa làm việc và nghỉ ngơi.',
        memoryTip: 'BOUN-da-ries nhấn âm 1 (/ˈbaʊndəriz/).'
      },
      {
        term: 'wrap up before noon',
        phonetic: '/ræp ʌp bɪˈfɔːr nuːn/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'hoàn tất gọn gàng trước buổi trưa',
        collocation: 'Meeting & task deadlines',
        exampleEn: 'Let us wrap up the documentation update before noon.',
        exampleVi: 'Tụi mình hoàn tất phần cập nhật tài liệu trước 12 giờ trưa nhé.',
        memoryTip: 'WRAP chữ W câm, đọc như "rap" (/ræp/).'
      },
      {
        term: 'jot down quick notes',
        phonetic: '/dʒɒt daʊn kwɪk nəʊts/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'ghi chú nhanh những ý chính để khỏi quên',
        collocation: 'Meetings & study',
        exampleEn: 'Always jot down quick notes while listening to client feedback.',
        exampleVi: 'Luôn ghi nhanh vài dòng ý chính trong lúc nghe khách hàng góp ý.',
        memoryTip: 'JOT bật âm /dʒ/ đầu và /t/ cuối.'
      },
      {
        term: 'recharge my batteries',
        phonetic: '/ˌriːˈtʃɑːrdʒ maɪ ˈbætəriz/',
        partOfSpeech: 'idiom',
        meaningVi: 'nạp lại năng lượng tinh thần sau giờ căng thẳng',
        collocation: 'Rest & recovery',
        exampleEn: 'A twenty-minute walk outside really helps me recharge my batteries.',
        exampleVi: 'Đi bộ ngoài trời 20 phút thực sự giúp mình nạp lại năng lượng.',
        memoryTip: 'BAT-te-ries nhấn âm 1, thường đọc gọn 2–3 âm tiết.'
      }
    ]
  },
  {
    id: 'b1-async-team-chat',
    level: 'B1',
    focusModes: ['auto', 'workplace', 'it_english', 'speaking_fix'],
    topic: 'Async Team Chat & Smooth Hand-offs',
    preferredGrammarSlugs: ['passive-voice', 'modals-obligation-advice', 'reported-speech'],
    persona: 'Senior Teammate collaborating across Slack / Teams',
    chunks: [
      {
        term: 'loop someone in',
        phonetic: '/luːp ˈsʌmwʌn ɪn/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'thêm ai đó vào luồng trao đổi / email để cùng nắm thông tin',
        collocation: 'Team communication',
        exampleEn: 'Let me loop the backend lead in so we get approval faster.',
        exampleVi: 'Để mình thêm trưởng nhóm backend vào luồng chat để duyệt nhanh hơn.',
        memoryTip: 'LOOP kéo dài âm /uː/, bật âm /p/ nhẹ.'
      },
      {
        term: 'keep everyone posted',
        phonetic: '/kiːp ˈevriwʌn ˈpəʊstɪd/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'liên tục cập nhật tình hình mới cho cả nhóm nắm',
        collocation: 'Status updates',
        exampleEn: 'I am deploying the hotfix now and will keep everyone posted.',
        exampleVi: 'Mình đang triển khai bản vá ngay và sẽ báo cập nhật cho cả team.',
        memoryTip: 'POS-ted nhấn âm 1 (/ˈpəʊstɪd/).'
      },
      {
        term: 'hand off the task cleanly',
        phonetic: '/hænd ɒf ðə tæsk ˈkliːnli/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'bàn giao lại công việc gọn gàng, đầy đủ ngữ cảnh',
        collocation: 'Shift & task handover',
        exampleEn: 'Write clear reproduction steps before you hand off the ticket cleanly.',
        exampleVi: 'Hãy ghi rõ các bước tái hiện lỗi trước khi bàn giao ticket gọn gàng.',
        memoryTip: 'Nối nhẹ: hand-OFF.'
      },
      {
        term: 'ping someone on Slack',
        phonetic: '/pɪŋ ˈsʌmwʌn ɒn slæk/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'nhắn tin nhanh gọi ai đó trên Slack/chat nội bộ',
        collocation: 'Remote office chat',
        exampleEn: 'Feel free to ping me on Slack if the staging URL goes down.',
        exampleVi: 'Cứ nhắn ping mình trên Slack nếu link staging bị sập nhé.',
        memoryTip: 'PING đọc âm /ŋ/ mũi ở cuối.'
      },
      {
        term: 'flag a potential risk',
        phonetic: '/flæɡ ə pəˈtenʃəl rɪsk/',
        partOfSpeech: 'collocation',
        meaningVi: 'gắn cờ cảnh báo sớm một rủi ro tiềm ẩn',
        collocation: 'Project management',
        exampleEn: 'Thanks for flagging that SSL certificate expiry risk early.',
        exampleVi: 'Cảm ơn bạn đã cảnh báo sớm rủi ro hết hạn chứng chỉ SSL đó.',
        memoryTip: 'po-TEN-tial nhấn âm 2 (/pəˈtenʃəl/).'
      },
      {
        term: 'follow up next morning',
        phonetic: '/ˈfɒləʊ ʌp nekst ˈmɔːrnɪŋ/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'hỏi thăm / theo sát tiếp vào sáng hôm sau',
        collocation: 'Client & team follow-up',
        exampleEn: 'If they have not replied today, I will follow up next morning.',
        exampleVi: 'Nếu hôm nay họ chưa trả lời, sáng mai mình sẽ nhắn hỏi lại.',
        memoryTip: 'FOL-low nhấn âm 1, UP nhẹ nhàng.'
      }
    ]
  },
  {
    id: 'b1-customer-expectations',
    level: 'B1',
    focusModes: ['auto', 'workplace', 'daily_life'],
    topic: 'Handling Delays & Customer Expectations',
    preferredGrammarSlugs: ['conditionals-0-1-2', 'connectors-contrast-reason', 'modals-ability-polite-requests'],
    persona: 'Patient Customer Success Lead',
    chunks: [
      {
        term: 'apologize for the inconvenience',
        phonetic: '/əˈpɒlədʒaɪz fɔːr ði ˌɪnkənˈviːniəns/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'chân thành xin lỗi vì sự bất tiện đã gây ra',
        collocation: 'Professional apology',
        exampleEn: 'We sincerely apologize for the inconvenience during the server upgrade.',
        exampleVi: 'Chúng tôi chân thành xin lỗi vì sự bất tiện trong lúc nâng cấp máy chủ.',
        memoryTip: 'a-POL-o-gize nhấn âm 2, in-con-VE-nience nhấn âm 3.'
      },
      {
        term: 'give a realistic timeline',
        phonetic: '/ɡɪv ə ˌrɪəˈlɪstɪk ˈtaɪmlaɪn/',
        partOfSpeech: 'collocation',
        meaningVi: 'đưa ra mốc thời gian hoàn thành thực tế, khả thi',
        collocation: 'Expectation setting',
        exampleEn: 'Instead of guessing, give the client a realistic timeline with buffer.',
        exampleVi: 'Thay vì đoán mò, hãy cho khách mốc thời gian thực tế có trừ hao.',
        memoryTip: 're-a-LIS-tic nhấn âm 3 (/ˌrɪəˈlɪstɪk/).'
      },
      {
        term: 'provide a temporary workaround',
        phonetic: '/prəˈvaɪd ə ˈtempəreri ˈwɜːrkəraʊnd/',
        partOfSpeech: 'collocation',
        meaningVi: 'cung cấp giải pháp tạm thời để người dùng dùng được ngay',
        collocation: 'Support & incident handling',
        exampleEn: 'While we patch the Safari bug, we provided a keyboard dictation workaround.',
        exampleVi: 'Trong lúc vá lỗi Safari, tụi mình đã có giải pháp tạm dùng micro bàn phím.',
        memoryTip: 'WORK-a-round ghép từ work + around, nhấn âm 1.'
      },
      {
        term: 'keep the client updated',
        phonetic: '/kiːp ðə ˈklaɪənt ʌpˈdeɪtɪd/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'giữ liên lạc thông báo tiến độ liên tục cho khách hàng',
        collocation: 'Client communication',
        exampleEn: 'Even if the fix takes longer, keep the client updated every two hours.',
        exampleVi: 'Dù sửa mất thời gian hơn dự kiến, hãy cập nhật cho khách mỗi 2 giờ.',
        memoryTip: 'up-DA-ted khi làm tính từ thường nhấn âm 2.'
      },
      {
        term: 'clarify the exact requirements',
        phonetic: '/ˈklærəfaɪ ði ɪɡˈzækt rɪˈkwaɪərmənts/',
        partOfSpeech: 'verb phrase',
        meaningVi: 'làm rõ chính xác các yêu cầu đầu bài ngay từ đầu',
        collocation: 'Project kickoff',
        exampleEn: 'Let us clarify the exact requirements before writing any backend code.',
        exampleVi: 'Tụi mình làm rõ yêu cầu chính xác trước khi bắt tay vào code backend nhé.',
        memoryTip: 'CLA-ri-fy nhấn âm 1, ex-ACT nhấn âm 2.'
      },
      {
        term: 'earn long-term trust',
        phonetic: '/ɜːrn lɒŋ tɜːrm trʌst/',
        partOfSpeech: 'collocation',
        meaningVi: 'xây dựng được niềm tin bền vững lâu dài',
        collocation: 'Business relationships',
        exampleEn: 'Being honest about trade-offs helps you earn long-term trust.',
        exampleVi: 'Trung thực về các điểm đánh đổi giúp bạn giành được niềm tin lâu dài.',
        memoryTip: 'TRUST bật đủ âm /tr/ đầu và /st/ cuối.'
      }
    ]
  },
  {
    id: 'b1-storytelling-reflection',
    level: 'B1',
    focusModes: ['auto', 'daily_life', 'speaking_fix'],
    topic: 'Storytelling, Past Experiences & Lessons Learned',
    preferredGrammarSlugs: ['past-continuous', 'present-perfect-continuous', 'past-perfect'],
    persona: 'Curious Friend listening to your experience story',
    chunks: [
      {
        term: 'learn the hard way',
        phonetic: '/lɜːrn ðə hɑːrd weɪ/',
        partOfSpeech: 'idiom',
        meaningVi: 'rút ra bài học nhớ đời sau khi tự vấp phải sai lầm',
        collocation: 'Sharing life lessons',
        exampleEn: 'I learned the hard way why you should never skip database backups.',
        exampleVi: 'Mình đã trả giá để nhớ đời lý do không bao giờ được bỏ qua backup database.',
        memoryTip: 'HARD kéo dài âm /ɑːr/, bật âm /d/ cuối.'
      },
      {
        term: 'pay off sooner than expected',
        phonetic: '/peɪ ɒf ˈsuːnər ðæn ɪkˈspektɪd/',
        partOfSpeech: 'phrase',
        meaningVi: 'mang lại thành quả sớm hơn mong đợi',
        collocation: 'Progress & motivation',
        exampleEn: 'Daily listening practice paid off sooner than expected during my trip.',
        exampleVi: 'Việc luyện nghe hằng ngày mang lại kết quả sớm hơn mong đợi trong chuyến đi.',
        memoryTip: 'SOON-er nhấn âm 1, ex-PEC-ted nhấn âm 2.'
      },
      {
        term: 'step outside my comfort zone',
        phonetic: '/step ˌaʊtˈsaɪd maɪ ˈkʌmfərt zəʊn/',
        partOfSpeech: 'idiom',
        meaningVi: 'bước ra khỏi vùng an toàn của bản thân',
        collocation: 'Personal growth',
        exampleEn: 'Speaking English with native colleagues pushed me to step outside my comfort zone.',
        exampleVi: 'Nói tiếng Anh với đồng nghiệp bản xứ giúp mình bước ra khỏi vùng an toàn.',
        memoryTip: 'COM-fort đọc là /ˈkʌmfərt/ (2 âm tiết, đừng đọc "com-fót").'
      },
      {
        term: 'overcome a major hurdle',
        phonetic: '/ˌəʊvərˈkʌm ə ˈmeɪdʒər ˈhɜːrdl/',
        partOfSpeech: 'collocation',
        meaningVi: 'vượt qua được một trở ngại lớn',
        collocation: 'Achievement stories',
        exampleEn: 'Passing the live demo helped our small team overcome a major hurdle.',
        exampleVi: 'Vượt qua buổi demo trực tiếp giúp nhóm nhỏ tụi mình qua được rào cản lớn.',
        memoryTip: 'HUR-dle nhấn âm 1 (/ˈhɜːrdl/).'
      },
      {
        term: 'look back with pride',
        phonetic: '/lʊk bæk wɪð praɪd/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'nhìn lại chặng đường đã qua với niềm tự hào',
        collocation: 'Reflecting on progress',
        exampleEn: 'In six months, you will look back with pride at your study streak.',
        exampleVi: 'Sáu tháng nữa, bạn sẽ nhìn lại chuỗi ngày học của mình với đầy tự hào.',
        memoryTip: 'PRIDE có nguyên âm đôi /aɪ/ và âm /d/ cuối.'
      },
      {
        term: 'make steady progress',
        phonetic: '/meɪk ˈstedi ˈprɒɡres/',
        partOfSpeech: 'collocation',
        meaningVi: 'tiến bộ đều đặn từng bước vững chắc',
        collocation: 'Learning mindset',
        exampleEn: 'Studying 20 minutes daily guarantees you make steady progress.',
        exampleVi: 'Học 20 phút mỗi ngày đảm bảo bạn tiến bộ đều đặn vững vàng.',
        memoryTip: 'STEA-dy đọc âm ngắn /e/ (/ˈstedi/), PRO-gress nhấn âm 1 khi là danh từ.'
      }
    ]
  },

  // ==================== B2 (4 Modules) ====================
  {
    id: 'b2-pr-code-review',
    level: 'B2',
    focusModes: ['auto', 'it_english', 'workplace'],
    topic: 'Code Review & Pull Request Etiquette',
    preferredGrammarSlugs: ['relative-clauses-and-reduction', 'modals-deduction-probability', 'conditionals-0-1-2'],
    persona: 'Constructive Staff Engineer reviewing your Pull Request',
    chunks: [
      {
        term: 'keep the diff focused',
        phonetic: '/kiːp ðə dɪf ˈfəʊkəst/',
        partOfSpeech: 'collocation',
        meaningVi: 'giữ thay đổi trong PR gọn gàng, tập trung đúng một mục tiêu',
        collocation: 'Git & PR hygiene',
        exampleEn: 'Please keep the diff focused on the iOS audio fix without unrelated formatting edits.',
        exampleVi: 'Hãy giữ diff gọn vào phần sửa audio iOS, tránh sửa format lan man nhé.',
        memoryTip: 'FO-cused kết thúc bằng âm /t/ (/ˈfəʊkəst/).'
      },
      {
        term: 'point out a subtle edge case',
        phonetic: '/pɔɪnt aʊt ə ˈsʌtl edʒ keɪs/',
        partOfSpeech: 'collocation',
        meaningVi: 'chỉ ra một tình huống biên tinh vi dễ bỏ sót',
        collocation: 'Review feedback',
        exampleEn: 'The reviewer pointed out a subtle edge case when Chrome runs on iOS.',
        exampleVi: 'Người review đã chỉ ra một tình huống biên tinh vi khi Chrome chạy trên iOS.',
        memoryTip: 'SUB-tle chữ b hoàn toàn CÂM! Đọc là /ˈsʌtl/.'
      },
      {
        term: 'extract a reusable helper',
        phonetic: '/ɪkˈstrækt ə riːˈjuːzəbl ˈhelpər/',
        partOfSpeech: 'collocation',
        meaningVi: 'tách phần logic lặp thành hàm dùng chung gọn sạch',
        collocation: 'Code refactoring',
        exampleEn: 'Let us extract a reusable helper instead of duplicating audio logic across four pages.',
        exampleVi: 'Tụi mình tách ra helper dùng chung thay vì nhân bản logic audio ở 4 trang nhé.',
        memoryTip: 'ex-TRACT nhấn âm 2, re-U-sa-ble nhấn âm 2.'
      },
      {
        term: 'justify an architectural choice',
        phonetic: '/ˈdʒʌstɪfaɪ ən ˌɑːrkɪˈtektʃərəl tʃɔɪs/',
        partOfSpeech: 'collocation',
        meaningVi: 'giải trình lý do thuyết phục cho một lựa chọn kiến trúc',
        collocation: 'Design discussions',
        exampleEn: 'Add a short PR note to justify the architectural choice for future maintainers.',
        exampleVi: 'Thêm ghi chú ngắn trong PR để giải thích lựa chọn kiến trúc cho người bảo trì sau.',
        memoryTip: 'JUS-ti-fy nhấn âm 1 (/ˈdʒʌstɪfaɪ/).'
      },
      {
        term: 'address all review comments',
        phonetic: '/əˈdres ɔːl rɪˈvjuː ˈkɒments/',
        partOfSpeech: 'collocation',
        meaningVi: 'xử lý và phản hồi đầy đủ tất cả góp ý review',
        collocation: 'Merging PRs',
        exampleEn: 'Once you address all review comments, feel free to squash and merge.',
        exampleVi: 'Sau khi xử lý hết các bình luận review, cứ squash và merge nhé.',
        memoryTip: 'ad-DRESS (động từ "xử lý") nhấn âm 2 (/əˈdres/).'
      },
      {
        term: 'prevent silent regressions',
        phonetic: '/prɪˈvent ˈsaɪlənt rɪˈɡreʃənz/',
        partOfSpeech: 'collocation',
        meaningVi: 'ngăn chặn lỗi tái phát âm thầm ở tính năng cũ',
        collocation: 'Testing & QA',
        exampleEn: 'Automated smoke tests prevent silent regressions right after deployment.',
        exampleVi: 'Bài smoke test tự động giúp ngăn lỗi tái phát âm thầm ngay sau khi deploy.',
        memoryTip: 're-GRES-sions nhấn âm 2 (/rɪˈɡreʃənz/).'
      }
    ]
  },
  {
    id: 'b2-incident-triage',
    level: 'B2',
    focusModes: ['auto', 'it_english', 'workplace'],
    topic: 'Incident Triage & Root-Cause Sync',
    preferredGrammarSlugs: ['passive-voice', 'past-perfect', 'reported-speech'],
    persona: 'Incident Commander coordinating live troubleshooting',
    chunks: [
      {
        term: 'reproduce the issue locally',
        phonetic: '/ˌriːprəˈduːs ði ˈɪʃuː ˈləʊkəli/',
        partOfSpeech: 'collocation',
        meaningVi: 'tái hiện lại lỗi trên máy cá nhân để dễ debug',
        collocation: 'Debugging workflow',
        exampleEn: 'Were you able to reproduce the SSL binding issue locally?',
        exampleVi: 'Bạn có tái hiện lại được lỗi SSL binding đó trên máy local không?',
        memoryTip: 're-pro-DUCE nhấn âm 3, IS-sue đọc nhẹ âm /ʃ/.'
      },
      {
        term: 'narrow down the blast radius',
        phonetic: '/ˈnærəʊ daʊn ðə blæst ˈreɪdiəs/',
        partOfSpeech: 'collocation',
        meaningVi: 'khoanh vùng giảm phạm vi ảnh hưởng của sự cố',
        collocation: 'Production reliability',
        exampleEn: 'Isolating IIS static hosting from the Node service narrowed down the blast radius.',
        exampleVi: 'Tách IIS tĩnh khỏi dịch vụ Node giúp thu hẹp phạm vi ảnh hưởng khi sự cố.',
        memoryTip: 'RA-di-us nhấn âm 1 (/ˈreɪdiəs/).'
      },
      {
        term: 'inspect the structured logs',
        phonetic: '/ɪnˈspekt ðə ˈstrʌktʃərd lɒɡz/',
        partOfSpeech: 'collocation',
        meaningVi: 'kiểm tra kỹ nhật ký hệ thống có cấu trúc',
        collocation: 'Observability',
        exampleEn: 'Always inspect the structured logs before restarting a crashed worker.',
        exampleVi: 'Luôn soi log trước khi khởi động lại một worker bị sập.',
        memoryTip: 'in-SPECT nhấn âm 2, STRUC-tured nhấn âm 1.'
      },
      {
        term: 'mitigate the immediate impact',
        phonetic: '/ˈmɪtɪɡeɪt ði ɪˈmiːdiət ˈɪmpækt/',
        partOfSpeech: 'collocation',
        meaningVi: 'giảm nhẹ tác động tức thời cho người dùng trước khi sửa triệt để',
        collocation: 'Incident response',
        exampleEn: 'Switching to cached fallback data helped mitigate the immediate impact.',
        exampleVi: 'Chuyển sang dữ liệu đệm dự phòng đã giảm nhẹ tác động ngay lập tức.',
        memoryTip: 'MI-ti-gate nhấn âm 1 (/ˈmɪtɪɡeɪt/).'
      },
      {
        term: 'conduct a blameless postmortem',
        phonetic: '/kənˈdʌkt ə ˈbleɪmləs ˌpəʊstˈmɔːrtəm/',
        partOfSpeech: 'collocation',
        meaningVi: 'họp mổ xẻ sự cố tập trung sửa hệ thống chứ không đổ lỗi cá nhân',
        collocation: 'Engineering culture',
        exampleEn: 'Every severity-one incident deserves a blameless postmortem within 48 hours.',
        exampleVi: 'Mọi sự cố nghiêm trọng đều cần buổi phân tích không đổ lỗi trong vòng 48 giờ.',
        memoryTip: 'con-DUCT (động từ) nhấn âm 2, BLAME-less nhấn âm 1.'
      },
      {
        term: 'add an automated safeguard',
        phonetic: '/æd ən ˈɔːtəmeɪtɪd ˈseɪfɡɑːrd/',
        partOfSpeech: 'collocation',
        meaningVi: 'bổ sung chốt chặn tự động để sự cố không lặp lại',
        collocation: 'Follow-up actions',
        exampleEn: 'We added an automated safeguard in the pack script so locked folders never fail builds.',
        exampleVi: 'Tụi mình đã thêm chốt bảo vệ vào script đóng gói để thư mục khóa quyền không làm sập build.',
        memoryTip: 'AU-to-ma-ted nhấn âm 1 (/ˈɔːtəmeɪtɪd/).'
      }
    ]
  },
  {
    id: 'b2-cross-team-alignment',
    level: 'B2',
    focusModes: ['auto', 'workplace', 'speaking_fix'],
    topic: 'Cross-Team Alignment & Negotiating Deadlines',
    preferredGrammarSlugs: ['connectors-contrast-reason', 'conditionals-0-1-2', 'comparatives-superlatives'],
    persona: 'Product Manager syncing scope with Engineering',
    chunks: [
      {
        term: 'align on measurable goals',
        phonetic: '/əˈlaɪn ɒn ˈmeʒərəbl ɡəʊlz/',
        partOfSpeech: 'collocation',
        meaningVi: 'thống nhất với nhau các mục tiêu đo lường được cụ thể',
        collocation: 'Quarterly planning',
        exampleEn: 'Before kickoff, stakeholders must align on measurable launch goals.',
        exampleVi: 'Trước khi khởi động, các bên phải thống nhất mục tiêu đo lường được.',
        memoryTip: 'a-LIGN chữ g câm! Đọc là /əˈlaɪn/, nhấn âm 2.'
      },
      {
        term: 'push back respectfully',
        phonetic: '/pʊʃ bæk rɪˈspektfəli/',
        partOfSpeech: 'phrasal verb',
        meaningVi: 'phản biện / từ chối khéo léo nhưng vẫn tôn trọng',
        collocation: 'Stakeholder management',
        exampleEn: 'Learn to push back respectfully when someone adds urgent tasks mid-sprint.',
        exampleVi: 'Hãy học cách từ chối khéo khi có người nhồi thêm việc gấp giữa tuần.',
        memoryTip: 're-SPECT-ful-ly nhấn âm 2.'
      },
      {
        term: 'propose a phased rollout',
        phonetic: '/prəˈpəʊz ə feɪzd ˈrəʊlaʊt/',
        partOfSpeech: 'collocation',
        meaningVi: 'đề xuất kế hoạch phát hành cuốn chiếu từng giai đoạn',
        collocation: 'Release strategy',
        exampleEn: 'To lower risk, we can propose a phased rollout starting with internal testers.',
        exampleVi: 'Để giảm rủi ro, mình có thể đề xuất ra mắt theo từng đợt bắt đầu từ nhóm nội bộ.',
        memoryTip: 'pro-POSE nhấn âm 2 (/prəˈpəʊz/).'
      },
      {
        term: 'surface dependencies early',
        phonetic: '/ˈsɜːrfɪs dɪˈpendənsiz ˈɜːrli/',
        partOfSpeech: 'collocation',
        meaningVi: 'chỉ rõ các đầu việc phụ thuộc lẫn nhau từ sớm',
        collocation: 'Sprint planning',
        exampleEn: 'Surface third-party API dependencies early so frontend work does not stall.',
        exampleVi: 'Nêu rõ các phần phụ thuộc API sớm để đội frontend không bị kẹt chờ.',
        memoryTip: 'SUR-face nhấn âm 1 (/ˈsɜːrfɪs/), de-PEN-den-cies nhấn âm 2.'
      },
      {
        term: 'balance urgency against quality',
        phonetic: '/ˈbæləns ˈɜːrdʒənsi əˈɡenst ˈkwɒləti/',
        partOfSpeech: 'collocation',
        meaningVi: 'cân bằng giữa độ gấp rút và chất lượng sản phẩm',
        collocation: 'Decision making',
        exampleEn: 'Experienced leads balance urgency against long-term code quality.',
        exampleVi: 'Trưởng nhóm có kinh nghiệm luôn cân bằng giữa độ gấp và chất lượng dài hạn.',
        memoryTip: 'UR-gen-cy nhấn âm 1 (/ˈɜːrdʒənsi/).'
      },
      {
        term: 'summarize key takeaways',
        phonetic: '/ˈsʌməraɪz kiː ˈteɪkəweɪz/',
        partOfSpeech: 'collocation',
        meaningVi: 'tóm tắt gọn những điểm cốt lõi rút ra sau cuộc họp',
        collocation: 'Meeting wrap-up',
        exampleEn: 'Send a three-bullet note to summarize key takeaways right after the call.',
        exampleVi: 'Gửi tin nhắn 3 gạch đầu dòng tóm tắt các chốt chính ngay sau cuộc họp.',
        memoryTip: 'SUM-ma-rize nhấn âm 1 (/ˈsʌməraɪz/).'
      }
    ]
  },
  {
    id: 'b2-technical-proposals',
    level: 'B2',
    focusModes: ['auto', 'it_english', 'speaking_fix'],
    topic: 'System Design & Technical Proposals',
    preferredGrammarSlugs: ['relative-clauses-and-reduction', 'future-continuous', 'future-perfect'],
    persona: 'Principal Architect discussing system proposals',
    chunks: [
      {
        term: 'decouple critical components',
        phonetic: '/ˌdiːˈkʌpl ˈkrɪtɪkl kəmˈpəʊnənts/',
        partOfSpeech: 'collocation',
        meaningVi: 'tách rời sự phụ thuộc chặt giữa các thành phần trọng yếu',
        collocation: 'Software architecture',
        exampleEn: 'Using a message queue helps decouple email delivery from checkout latency.',
        exampleVi: 'Dùng hàng đợi tin nhắn giúp tách khâu gửi mail khỏi độ trễ thanh toán.',
        memoryTip: 'de-COU-ple nhấn âm 2 (/diːˈkʌpl/).'
      },
      {
        term: 'benchmark baseline performance',
        phonetic: '/ˈbentʃmɑːrk ˈbeɪslaɪn pərˈfɔːrməns/',
        partOfSpeech: 'collocation',
        meaningVi: 'đo đạc hiệu năng chuẩn nền trước khi tối ưu',
        collocation: 'Performance tuning',
        exampleEn: 'Benchmark baseline performance before spending two days caching database queries.',
        exampleVi: 'Hãy đo hiệu năng gốc trước khi tốn 2 ngày đi tối ưu cache truy vấn.',
        memoryTip: 'per-FOR-mance nhấn âm 2.'
      },
      {
        term: 'gracefully degrade under load',
        phonetic: '/ˈɡreɪsfəli dɪˈɡreɪd ˈʌndər ləʊd/',
        partOfSpeech: 'collocation',
        meaningVi: 'hạ cấp tính năng khéo léo khi hệ thống quá tải thay vì sập hoàn toàn',
        collocation: 'Resilient systems',
        exampleEn: 'Our voice module degrades gracefully to keyboard dictation if Gemini hits quota.',
        exampleVi: 'Module luyện nói tự chuyển sang chế độ dự phòng mượt mà khi AI chạm giới hạn.',
        memoryTip: 'de-GRADE nhấn âm 2, GRACE-ful-ly nhấn âm 1.'
      },
      {
        term: 'keep operational overhead low',
        phonetic: '/kiːp ˌɒpəˈreɪʃənl ˈəʊvərhed ləʊ/',
        partOfSpeech: 'collocation',
        meaningVi: 'giữ chi phí vận hành và bảo trì hệ thống ở mức thấp',
        collocation: 'Architecture trade-offs',
        exampleEn: 'For a two-person team, choose managed services to keep operational overhead low.',
        exampleVi: 'Với nhóm 2 người, nên chọn dịch vụ sẵn có để chi phí vận hành thật thấp.',
        memoryTip: 'o-pe-RA-tio-nal nhấn âm 3 (/ˌɒpəˈreɪʃənl/).'
      },
      {
        term: 'enforce strict validation',
        phonetic: '/ɪnˈfɔːrs strɪkt ˌvælɪˈdeɪʃən/',
        partOfSpeech: 'collocation',
        meaningVi: 'áp đặt kiểm tra tính hợp lệ đầu vào chặt chẽ',
        collocation: 'API security',
        exampleEn: 'Enforce strict schema validation at every public API boundary.',
        exampleVi: 'Áp dụng kiểm tra schema chặt chẽ tại mọi cửa ngõ API công khai.',
        memoryTip: 'en-FORCE nhấn âm 2, va-li-DA-tion nhấn âm 3.'
      },
      {
        term: 'future-proof the data schema',
        phonetic: '/ˈfjuːtʃər pruːf ðə ˈdeɪtə ˈskiːmə/',
        partOfSpeech: 'collocation',
        meaningVi: 'thiết kế cấu trúc dữ liệu linh hoạt để dễ mở rộng về sau',
        collocation: 'Database design',
        exampleEn: 'Adding versioned metadata columns helps future-proof the SQL schema.',
        exampleVi: 'Thêm cột phiên bản giúp thiết kế bảng SQL dễ nâng cấp về sau.',
        memoryTip: 'SCHE-ma đọc là /ˈskiːmə/ (ch âm /k/, không đọc "sê-ma").'
      }
    ]
  },

  // ==================== C1 (4 Modules) ====================
  {
    id: 'c1-executive-persuasion',
    level: 'C1',
    focusModes: ['auto', 'workplace', 'speaking_fix'],
    topic: 'Executive Updates & Persuasive Pitching',
    preferredGrammarSlugs: ['conditional-3-and-wish', 'connectors-contrast-reason', 'relative-clauses-and-reduction'],
    persona: 'VP of Engineering listening to a concise proposal',
    chunks: [
      {
        term: 'distill complex details cleanly',
        phonetic: '/dɪˈstɪl ˈkɒmpleks ˈdiːteɪlz ˈkliːnli/',
        partOfSpeech: 'collocation',
        meaningVi: 'chắt lọc thông tin kỹ thuật phức tạp thành ý súc tích dễ hiểu',
        collocation: 'Executive communication',
        exampleEn: 'Great leaders distill complex engineering details cleanly for non-technical partners.',
        exampleVi: 'Lãnh đạo giỏi biết chắt lọc chi tiết kỹ thuật phức tạp cho đối tác không chuyên hiểu nhanh.',
        memoryTip: 'dis-TILL nhấn âm 2 (/dɪˈstɪl/).'
      },
      {
        term: 'frame the business upside',
        phonetic: '/freɪm ðə ˈbɪznəs ˈʌpsaɪd/',
        partOfSpeech: 'collocation',
        meaningVi: 'trình bày nổi bật giá trị lợi ích kinh doanh mang lại',
        collocation: 'Stakeholder pitching',
        exampleEn: 'Before listing server costs, frame the business upside of faster mobile onboarding.',
        exampleVi: 'Trước khi nêu chi phí server, hãy nhấn mạnh giá trị kinh doanh từ trải nghiệm mobile mượt hơn.',
        memoryTip: 'BUSI-ness chỉ có 2 âm tiết: /ˈbɪznəs/.'
      },
      {
        term: 'anticipate tough objections',
        phonetic: '/ænˈtɪsɪpeɪt tʌf əbˈdʒekʃənz/',
        partOfSpeech: 'collocation',
        meaningVi: 'lường trước và chuẩn bị sẵn phương án đáp trả các câu hỏi hóc búa',
        collocation: 'High-stakes meetings',
        exampleEn: 'Prepare a one-slide appendix to anticipate tough security objections.',
        exampleVi: 'Chuẩn bị 1 slide phụ lục để đón đầu các câu hỏi phản biện gắt về bảo mật.',
        memoryTip: 'an-TI-ci-pate nhấn âm 2, TOUGH đọc là /tʌf/ (âm gh đọc /f/).'
      },
      {
        term: 'build consensus across teams',
        phonetic: '/bɪld kənˈsensəs əˈkrɒs tiːmz/',
        partOfSpeech: 'collocation',
        meaningVi: 'xây dựng sự đồng thuận cao giữa nhiều phòng ban',
        collocation: 'Leadership & influence',
        exampleEn: 'Sharing live metrics helped build consensus across product and ops teams.',
        exampleVi: 'Chia sẻ số liệu thực tế giúp tạo sự đồng thuận giữa đội sản phẩm và vận hành.',
        memoryTip: 'con-SEN-sus nhấn âm 2 (/kənˈsensəs/).'
      },
      {
        term: 'steer the discussion back',
        phonetic: '/stɪr ðə dɪˈskʌʃən bæk/',
        partOfSpeech: 'collocation',
        meaningVi: 'lái cuộc thảo luận quay về đúng trọng tâm khi bị lạc đề',
        collocation: 'Meeting facilitation',
        exampleEn: 'When debates drift into minor styling, steer the discussion back to user impact.',
        exampleVi: 'Khi tranh luận trôi sang tiểu tiết, hãy lái câu chuyện về lại giá trị người dùng.',
        memoryTip: 'STEER phát âm gần giống "stia" (/stɪr/).'
      },
      {
        term: 'secure executive buy-in',
        phonetic: '/sɪˈkjʊr ɪɡˈzekjətɪv ˈbaɪ ɪn/',
        partOfSpeech: 'collocation',
        meaningVi: 'giành được cái gật đầu ủng hộ từ cấp lãnh đạo',
        collocation: 'Proposal approval',
        exampleEn: 'A working prototype is the fastest way to secure executive buy-in.',
        exampleVi: 'Một bản chạy thử thực tế là cách nhanh nhất để thuyết phục ban lãnh đạo duyệt.',
        memoryTip: 'ex-EC-u-tive nhấn âm 2 (/ɪɡˈzekjətɪv/).'
      }
    ]
  },
  {
    id: 'c1-negotiation-diplomacy',
    level: 'C1',
    focusModes: ['auto', 'workplace', 'daily_life'],
    topic: 'High-Stakes Negotiation & Diplomatic Tact',
    preferredGrammarSlugs: ['conditional-3-and-wish', 'modals-deduction-probability', 'reported-speech'],
    persona: 'Senior Partner negotiating contract terms',
    chunks: [
      {
        term: 'leave room for compromise',
        phonetic: '/liːv ruːm fɔːr ˈkɒmprəmaɪz/',
        partOfSpeech: 'collocation',
        meaningVi: 'chừa khoảng không gian linh hoạt để đôi bên nhượng bộ',
        collocation: 'Negotiation skills',
        exampleEn: 'Phrase your opening offer firmly yet leave room for compromise.',
        exampleVi: 'Hãy đưa đề nghị mở đầu chắc chắn nhưng vẫn chừa đường thương lượng cho hai bên.',
        memoryTip: 'COM-pro-mise nhấn âm 1, âm cuối /z/.'
      },
      {
        term: 'cushion constructive feedback',
        phonetic: '/ˈkʊʃən kənˈstrʌktɪv ˈfiːdbæk/',
        partOfSpeech: 'collocation',
        meaningVi: 'nói khéo léo làm dịu lời góp ý thẳng để người nghe dễ tiếp thu',
        collocation: 'Mentoring & diplomacy',
        exampleEn: 'Cushion constructive feedback with specific praise on what worked well.',
        exampleVi: 'Hãy làm mềm lời góp ý xây dựng bằng việc khen cụ thể những điểm đã làm tốt.',
        memoryTip: 'CU-shion nhấn âm 1 (/ˈkʊʃən/).'
      },
      {
        term: 'de-escalate a tense exchange',
        phonetic: '/ˌdiːˈeskəleɪt ə tens ɪksˈtʃeɪndʒ/',
        partOfSpeech: 'collocation',
        meaningVi: 'hạ nhiệt một cuộc tranh luận đang căng thẳng',
        collocation: 'Conflict resolution',
        exampleEn: 'Acknowledging valid concerns first is the surest way to de-escalate a tense exchange.',
        exampleVi: 'Ghi nhận điểm hợp lý của đối phương trước là cách chắc nhất để hạ nhiệt căng thẳng.',
        memoryTip: 'ES-ca-late nhấn ở ES (/ˌdiːˈeskəleɪt/).'
      },
      {
        term: 'reiterate shared priorities',
        phonetic: '/riˈɪtəreɪt ʃerd praɪˈɒrətiz/',
        partOfSpeech: 'collocation',
        meaningVi: 'nhắc nhấn mạnh lại các ưu tiên chung của cả hai phía',
        collocation: 'Partner alignment',
        exampleEn: 'Before closing the meeting, reiterate shared priorities so everyone leaves aligned.',
        exampleVi: 'Trước khi kết thúc họp, hãy nhấn mạnh lại mục tiêu chung để mọi người đồng lòng.',
        memoryTip: 're-IT-er-ate nhấn âm 2, pri-OR-i-ties nhấn âm 2.'
      },
      {
        term: 'navigate ambiguity calmly',
        phonetic: '/ˈnævɪɡeɪt ˌæmbɪˈɡjuːəti ˈkɑːmli/',
        partOfSpeech: 'collocation',
        meaningVi: 'bình tĩnh xoay xở hiệu quả giữa tình huống thiếu thông tin rõ ràng',
        collocation: 'Senior leadership',
        exampleEn: 'Senior roles require professionals who navigate ambiguity calmly.',
        exampleVi: 'Vị trí cấp cao đòi hỏi người biết bình tĩnh định hướng khi bài toán chưa rõ ràng.',
        memoryTip: 'CALM-ly chữ L câm! Đọc là /ˈkɑːmli/.'
      },
      {
        term: 'deliver on every commitment',
        phonetic: '/dɪˈlɪvər ɒn ˈevri kəˈmɪtmənt/',
        partOfSpeech: 'collocation',
        meaningVi: 'thực hiện trọn vẹn đúng như mọi điều đã cam kết',
        collocation: 'Credibility',
        exampleEn: 'Under-promise slightly so you reliably deliver on every commitment.',
        exampleVi: 'Hứa vừa tầm một chút để luôn hoàn thành trọn vẹn mọi cam kết của mình.',
        memoryTip: 'de-LIV-er nhấn âm 2, com-MIT-ment nhấn âm 2.'
      }
    ]
  },
  {
    id: 'c1-technical-interview',
    level: 'C1',
    focusModes: ['auto', 'it_english', 'speaking_fix'],
    topic: 'Senior Tech Interviews & Deep Explanations',
    preferredGrammarSlugs: ['past-perfect-continuous', 'future-perfect-continuous', 'relative-clauses-and-reduction'],
    persona: 'Principal Interviewer evaluating senior problem solving',
    chunks: [
      {
        term: 'walk through my thought process',
        phonetic: '/wɔːk θruː maɪ θɔːt ˈprɒses/',
        partOfSpeech: 'collocation',
        meaningVi: 'trình bày mạch lạc từng bước tư duy giải bài toán',
        collocation: 'System design interview',
        exampleEn: 'Before jumping to code, let me walk through my thought process out loud.',
        exampleVi: 'Trước khi lao vào viết code, để mình trình bày luồng tư duy từng bước nhé.',
        memoryTip: 'WALK chữ L câm (/wɔːk/); chú ý hai âm /θ/ liên tiếp ở through & thought.'
      },
      {
        term: 'quantify measurable impact',
        phonetic: '/ˈkwɒntɪfaɪ ˈmeʒərəbl ˈɪmpækt/',
        partOfSpeech: 'collocation',
        meaningVi: 'lượng hóa tác động thành con số cụ thể trong CV/phỏng vấn',
        collocation: 'Behavioral interview',
        exampleEn: 'Quantify your measurable impact—for example, cutting API p95 latency by 45 percent.',
        exampleVi: 'Hãy lượng hóa kết quả thành số cụ thể—ví dụ giảm 45% độ trễ API p95.',
        memoryTip: 'QUAN-ti-fy nhấn âm 1, IM-pact nhấn âm 1 khi là danh từ.'
      },
      {
        term: 'highlight lessons from setbacks',
        phonetic: '/ˈhaɪlaɪt ˈlesənz frɒm ˈsetbæks/',
        partOfSpeech: 'collocation',
        meaningVi: 'nêu bật bài học trưởng thành rút ra từ những lần vấp ngã',
        collocation: 'Career storytelling',
        exampleEn: 'Strong candidates highlight concrete lessons from setbacks instead of making excuses.',
        exampleVi: 'Ứng viên bản lĩnh luôn nêu rõ bài học từ sự cố thay vì đổ thừa hoàn cảnh.',
        memoryTip: 'SET-backs nhấn âm 1 (/ˈsetbæks/).'
      },
      {
        term: 'probe underlying assumptions',
        phonetic: '/prəʊb ˌʌndərˈlaɪɪŋ əˈsʌmpʃənz/',
        partOfSpeech: 'collocation',
        meaningVi: 'đặt câu hỏi đào sâu kiểm chứng các giả định nền tảng',
        collocation: 'Critical engineering',
        exampleEn: 'Probe underlying assumptions about peak traffic before sizing database pools.',
        exampleVi: 'Kiểm chứng kỹ các giả định về tải đỉnh trước khi cấu hình connection pool.',
        memoryTip: 'as-SUMP-tions nhấn âm 2 (/əˈsʌmpʃənz/).'
      },
      {
        term: 'synthesize conflicting viewpoints',
        phonetic: '/ˈsɪnθəsaɪz kənˈflɪktɪŋ ˈvjuːpɔɪnts/',
        partOfSpeech: 'collocation',
        meaningVi: 'tổng hợp hài hòa các quan điểm trái chiều thành hướng đi chung',
        collocation: 'Architecture review',
        exampleEn: 'A staff engineer knows how to synthesize conflicting viewpoints into an actionable plan.',
        exampleVi: 'Kỹ sư cấp cao biết tổng hợp các ý kiến trái chiều thành kế hoạch hành động rõ ràng.',
        memoryTip: 'SYN-the-size nhấn âm 1, âm đầu /θ/ ở "the".'
      },
      {
        term: 'articulate a clear fallback plan',
        phonetic: '/ɑːrˈtɪkjuleɪt ə klɪr ˈfɔːlbæk plæn/',
        partOfSpeech: 'collocation',
        meaningVi: 'diễn đạt rành mạch phương án dự phòng B nếu phương án chính trục trặc',
        collocation: 'Risk readiness',
        exampleEn: 'In deployment interviews, always articulate a clear rollback and fallback plan.',
        exampleVi: 'Khi phỏng vấn về triển khai hệ thống, luôn trình bày rõ phương án rollback dự phòng.',
        memoryTip: 'FALL-back nhấn âm 1 (/ˈfɔːlbæk/).'
      }
    ]
  },
  {
    id: 'c1-nuanced-debate',
    level: 'C1',
    focusModes: ['auto', 'daily_life', 'speaking_fix', 'weak_review'],
    topic: 'Nuanced Opinions & Critical Thinking',
    preferredGrammarSlugs: ['connectors-contrast-reason', 'passive-voice', 'conditional-3-and-wish'],
    persona: 'Thoughtful Podcast Host exploring modern topics',
    chunks: [
      {
        term: 'draw a subtle distinction',
        phonetic: '/drɔː ə ˈsʌtl dɪˈstɪŋkʃən/',
        partOfSpeech: 'collocation',
        meaningVi: 'phân biệt tinh tế sự khác nhau mong manh giữa hai khái niệm',
        collocation: 'Precision in speech',
        exampleEn: 'We should draw a subtle distinction between being busy and making real progress.',
        exampleVi: 'Ta nên phân biệt tinh tế giữa việc bận rộn và việc thực sự tiến bộ.',
        memoryTip: 'dis-TINC-tion nhấn âm 2 (/dɪˈstɪŋkʃən/).'
      },
      {
        term: 'challenge conventional wisdom',
        phonetic: '/ˈtʃælɪndʒ kənˈvenʃənl ˈwɪzdəm/',
        partOfSpeech: 'collocation',
        meaningVi: 'đặt nghi vấn khéo léo với quan niệm số đông mặc định xưa nay',
        collocation: 'Critical thinking',
        exampleEn: 'Evidence-based learning challenges conventional wisdom about passive re-reading.',
        exampleVi: 'Phương pháp học dựa trên khoa học phản biện lại lối mòn đọc đi đọc lại thụ động.',
        memoryTip: 'CHAL-lenge nhấn âm 1, con-VEN-tio-nal nhấn âm 2.'
      },
      {
        term: 'strike a cautionary note',
        phonetic: '/straɪk ə ˈkɔːʃəneri nəʊt/',
        partOfSpeech: 'idiom',
        meaningVi: 'đưa ra một lưu ý thận trọng mang tính cảnh báo nhẹ',
        collocation: 'Balanced commentary',
        exampleEn: 'While praising AI speed, the speaker struck a cautionary note about verification.',
        exampleVi: 'Dù khen tốc độ của AI, diễn giả vẫn lưu ý cẩn trọng về khâu kiểm chứng.',
        memoryTip: 'CAU-tio-nary nhấn âm 1 (/ˈkɔːʃəneri/).'
      },
      {
        term: 'see the bigger picture',
        phonetic: '/siː ðə ˈbɪɡər ˈpɪktʃər/',
        partOfSpeech: 'idiom',
        meaningVi: 'nhìn bao quát bức tranh tổng thể thay vì sa đà chi tiết nhỏ',
        collocation: 'Strategic mindset',
        exampleEn: 'Stepping back for a day helps you see the bigger picture clearly.',
        exampleVi: 'Lùi lại một ngày giúp bạn nhìn bức tranh tổng thể sáng rõ hơn nhiều.',
        memoryTip: 'PIC-ture nhấn âm 1 (/ˈpɪktʃər/).'
      },
      {
        term: 'underscore a critical point',
        phonetic: '/ˌʌndərˈskɔːr ə ˈkrɪtɪkl pɔɪnt/',
        partOfSpeech: 'collocation',
        meaningVi: 'nhấn mạnh tầm quan trọng cốt lõi của một luận điểm',
        collocation: 'Persuasive speaking',
        exampleEn: 'That outage underscored a critical point about keeping local server logs.',
        exampleVi: 'Sự cố đó nhấn mạnh một điểm sống còn về việc phải lưu log trên máy chủ.',
        memoryTip: 'un-der-SCORE nhấn âm 3 (/ˌʌndərˈskɔːr/).'
      },
      {
        term: 'adapt effortlessly to change',
        phonetic: '/əˈdæpt ˈefərtləsli tuː tʃeɪndʒ/',
        partOfSpeech: 'collocation',
        meaningVi: 'thích nghi nhẹ nhàng, trơn tru với những thay đổi mới',
        collocation: 'Growth & resilience',
        exampleEn: 'Teams that document clearly adapt effortlessly when requirements shift.',
        exampleVi: 'Những đội nhóm ghi tài liệu rõ ràng thích nghi rất nhẹ nhàng khi yêu cầu đổi.',
        memoryTip: 'EF-fort-less-ly nhấn âm 1 (/ˈefərtləsli/).'
      }
    ]
  }
];

function normalizeCefrBucket(level) {
  const upper = String(level || '').toUpperCase();
  if (upper.startsWith('A1')) return 'A1';
  if (upper.startsWith('A2')) return 'A2';
  if (upper.startsWith('B2')) return 'B2';
  if (upper.startsWith('C1')) return 'C1';
  return 'B1';
}

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];

export function pickNextCurriculumModule({
  focusMode = 'auto',
  effectiveLevel = 'B1',
  topicHint = '',
  coveredTopics = [],
  knownTermKeysSet = new Set()
}) {
  const targetBucket = normalizeCefrBucket(effectiveLevel);
  const targetLevelIdx = LEVEL_ORDER.indexOf(targetBucket);
  const coveredLower = (coveredTopics || []).map((t) => String(t || '').toLowerCase().trim()).filter(Boolean);
  const cleanHint = String(topicHint || '').toLowerCase().trim();

  let bestEntry = null;

  for (const mod of CURRICULUM_LADDER) {
    const unseenCount = (mod.chunks || []).filter((c) => {
      const k = normalizePhraseKey(c.term);
      return k && !knownTermKeysSet.has(k);
    }).length;

    const modTopicLower = mod.topic.toLowerCase();
    const isAlreadyCovered = coveredLower.some(
      (ct) => ct === modTopicLower || ct.includes(modTopicLower) || modTopicLower.includes(ct)
    );

    const modLevelIdx = LEVEL_ORDER.indexOf(mod.level);
    const levelDistance = Math.abs(modLevelIdx - targetLevelIdx);
    const matchesFocus = focusMode === 'auto' || mod.focusModes.includes(focusMode);
    const matchesHint =
      Boolean(cleanHint) &&
      (modTopicLower.includes(cleanHint) ||
        mod.chunks.some((c) => c.term.toLowerCase().includes(cleanHint) || c.meaningVi.toLowerCase().includes(cleanHint)));

    let score = 0;
    score += unseenCount * 100;
    if (unseenCount === 0) score -= 5000;
    if (!isAlreadyCovered) score += 600;
    if (mod.level === targetBucket) score += 250;
    else score -= levelDistance * 60;
    if (matchesFocus) score += 200;
    if (matchesHint) score += 350;

    if (!bestEntry || score > bestEntry.score) {
      bestEntry = { module: mod, unseenChunksCount: unseenCount, isAlreadyCovered, score };
    }
  }

  return bestEntry || { module: CURRICULUM_LADDER[0], unseenChunksCount: 6, isAlreadyCovered: false, score: 0 };
}

export function pickRotatedGrammarTopic({
  grammarTopics = [],
  recentGrammarSlugs = [],
  mistakeGrammarTopics = [],
  preferredGrammarSlugs = []
}) {
  if (!Array.isArray(grammarTopics) || grammarTopics.length === 0) return null;

  const cooldownSet = new Set((recentGrammarSlugs || []).slice(0, 3).filter(Boolean));
  const lastOne = (recentGrammarSlugs || [])[0] || '';
  const mistakeOrder = (mistakeGrammarTopics || []).map((m) => m.slug).filter(Boolean);
  const preferredSet = new Set((preferredGrammarSlugs || []).filter(Boolean));

  const topicBySlug = new Map(grammarTopics.map((t) => [t.slug, t]));

  // Pass 1: Enforce 3-session cooldown strictly
  for (const slug of mistakeOrder) {
    const t = topicBySlug.get(slug);
    if (t && !cooldownSet.has(t.slug)) return t;
  }

  const preferredMatch = grammarTopics.find(
    (t) => preferredSet.has(t.slug) && t.masteryLevel < 2 && !cooldownSet.has(t.slug)
  );
  if (preferredMatch) return preferredMatch;

  const dueUnmastered = grammarTopics.find(
    (t) => t.masteryLevel < 2 && t.isDue && !cooldownSet.has(t.slug)
  );
  if (dueUnmastered) return dueUnmastered;

  const anyUnmastered = grammarTopics.find(
    (t) => t.masteryLevel < 2 && !cooldownSet.has(t.slug)
  );
  if (anyUnmastered) return anyUnmastered;

  const anyNotRecent = grammarTopics.find((t) => !cooldownSet.has(t.slug));
  if (anyNotRecent) return anyNotRecent;

  // Pass 2 fallback: avoid at least the immediate last topic
  return grammarTopics.find((t) => t.slug !== lastOne) || grammarTopics[0];
}
