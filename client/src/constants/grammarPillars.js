export const GRAMMAR_PILLARS = [
  {
    id: 'foundations',
    shortLabel: 'Cấu trúc & Loại từ',
    label: '1. Cấu trúc câu & Loại từ',
    desc: 'Trật tự câu S-V-O-Place-Time, mạo từ a/an/the, danh từ đếm được/không đếm được',
    badgeCls: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  {
    id: 'tenses',
    shortLabel: '12 Thì động từ',
    label: '2. 12 Thì động từ',
    desc: 'Xương sống thời gian — ưu tiên 5 thì cốt lõi (~80% hội thoại)',
    badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    id: 'modals',
    shortLabel: 'Khuyết thiếu (Modals)',
    label: '3. Động từ khuyết thiếu (Modals)',
    desc: 'Nói lịch sự, khuyên nhủ, nghĩa vụ & suy đoán tự nhiên',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'prepositions',
    shortLabel: 'Giới từ & Mẫu V',
    label: '4. Giới từ & Mẫu động từ',
    desc: 'in/on/at, for/since/during và phân biệt V-ing vs to-V',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  {
    id: 'connectors',
    shortLabel: 'So sánh & Nối câu',
    label: '5. So sánh & Liên từ nối câu',
    desc: 'So sánh hơn/nhất/bằng, although, despite, because of',
    badgeCls: 'bg-teal-50 text-teal-700 border-teal-200'
  },
  {
    id: 'conditionals',
    shortLabel: 'Điều kiện & Giả định',
    label: '6. Câu điều kiện & Điều ước',
    desc: 'Điều kiện 0-1-2-3 và wish / if only trong giải pháp & đàm phán',
    badgeCls: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  {
    id: 'voice',
    shortLabel: 'Bị động & Tường thuật',
    label: '7. Bị động & Tường thuật',
    desc: 'Diễn đạt khách quan trong báo cáo, email & thuật lại cuộc họp',
    badgeCls: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    id: 'clauses',
    shortLabel: 'Mệnh đề & Sắc thái C1',
    label: '8. Mệnh đề quan hệ & Sắc thái C1',
    desc: 'who/which/whose/where, rút gọn V-ing/V3 & câu hỏi đuôi',
    badgeCls: 'bg-violet-50 text-violet-700 border-violet-200'
  }
];

export const PILLAR_BY_ID = Object.fromEntries(GRAMMAR_PILLARS.map((p) => [p.id, p]));

export const UNIVERSITY_PRINCIPLES = [
  {
    uni: 'Univ. of Hawaiʻi (Richard Schmidt)',
    name: '1. Noticing & Guided Discovery',
    desc: 'Xem tình huống giao tiếp thật trước 30 giây để não tự nhận ra quy luật ngữ pháp, rồi mới đọc công thức rút gọn.'
  },
  {
    uni: 'UCLA Bjork Learning & Forgetting Lab',
    name: '2. Interleaving (Luyện trộn & Đối chiếu)',
    desc: 'Trộn các cặp dễ nhầm (in/on/at, a/an/the, V-ing vs to-V, Past Simple vs Present Perfect) giúp chọn đúng cấu trúc ngoài đời thực.'
  },
  {
    uni: 'Univ. of Toronto (Merrill Swain) & Oxford',
    name: '3. Output Hypothesis (4 Dạng bài + Đọc to)',
    desc: 'Vượt qua trắc nghiệm thụ động bằng Sửa lỗi sai, Ghép trật tự câu, Điền khuyết chủ động và Đọc to mẫu câu chấm phát âm.'
  },
  {
    uni: 'Washington University (Roediger & Karpicke)',
    name: '4. Retrieval Practice + Mastery Loop',
    desc: 'Câu trả lời sai tự quay lại cuối vòng. Chỉ kết thúc phiên khi bạn thực sự làm đúng 100% số câu.'
  },
  {
    uni: 'Ebbinghaus SRS & Carnegie Mellon KT',
    name: '5. Adaptive SRS & Sổ Lỗi Hay Sai',
    desc: 'Tự động ghi lại từng câu sai vào "Sổ lỗi hay sai" và chỉ gỡ khi bạn trả lời đúng lại 2 lần theo nhịp 1d → 3d → 7d → 14d.'
  },
  {
    uni: 'Paul Nation (Victoria Univ.) & MIT',
    name: '6. Four Strands & Ghép cặp Nghe-Từ-Nói',
    desc: 'Giới hạn 20–25 phút/ngày, mỗi buổi nạp đúng 1 trọng tâm ngữ pháp gắn liền chủ đề từ vựng đời sống cùng ngày.'
  }
];

export const MINIMAL_CONTRAST_PAIRS = [
  {
    pair: 'a / an / the / Ø (Mạo từ)',
    rule: 'Chưa xác định nhắc lần đầu (a/an) ↔ Cả 2 đã biết rõ (the) ↔ Nói chung chung (Ø)',
    exA: 'I bought a laptop. The laptop is super fast.',
    exB: 'I like Ø black coffee. (nói chung, không dùng the)'
  },
  {
    pair: 'in / on / at (Giới từ Thời gian & Nơi chốn)',
    rule: 'Lớn: tháng/năm/TP (in) → Vừa: ngày/đường/bề mặt (on) → Điểm: giờ/số nhà (at)',
    exA: 'The workshop starts at 9 a.m. on Friday in Room 302.',
    exB: 'See you Ø next Monday. (trước next/this/every KHÔNG dùng in/on/at)'
  },
  {
    pair: 'V-ing vs. to-V (Mẫu động từ)',
    rule: 'Sau enjoy/finish/look forward to/giới từ (+ V-ing) ↔ want/plan/decide (+ to-V)',
    exA: 'I look forward to seeing you on Monday. ("to" là giới từ!)',
    exB: 'Remember to save your file before closing it.'
  },
  {
    pair: "mustn't vs. don't have to",
    rule: "Cấm tuyệt đối (mustn't) ↔ Không cần thiết phải làm (don't have to)",
    exA: "We mustn't share customer passwords publicly. (cấm)",
    exB: "The ticket is free—you don't have to pay! (không cần)"
  },
  {
    pair: 'Past Simple vs. Present Perfect',
    rule: 'Mốc quá khứ đã đóng (yesterday, in 2022) ↔ Trải nghiệm / kết quả nối tới hiện tại',
    exA: 'I visited Da Nang in 2023. (đã đóng mốc 2023)',
    exB: 'I have visited Da Nang twice. (trải nghiệm tới hiện tại)'
  },
  {
    pair: 'Conditional Type 1 vs. Type 2',
    rule: 'Khả năng có thật ở tương lai (If HTĐ, will) ↔ Giả định trái hiện tại / khuyên khéo (If V2/were, would)',
    exA: 'If the client approves tomorrow, we will start. (có thật)',
    exB: 'If I were you, I would double-check the file. (khuyên/giả định)'
  },
  {
    pair: 'Although / Because vs. Despite / Because of',
    rule: 'Although/Because + Mệnh đề (S+V) ↔ Despite/Because of + Danh từ/V-ing (KHÔNG ghép "although...but")',
    exA: 'Although it rained, I still walked to work. (bỏ "but")',
    exB: 'Despite the heavy traffic, the package arrived on time.'
  }
];
