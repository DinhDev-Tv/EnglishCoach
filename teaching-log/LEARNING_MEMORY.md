# Nhật Ký Học Tập & Trí Nhớ Giáo Viên (Teaching Memory Log)

> **Quy tắc bắt buộc:** Trước khi dạy bài mới, giáo viên AI phải đọc file này và kiểm tra trạng thái thực tế qua MCP (`get_learning_summary`, `get_grammar_weak_points`). Sau mỗi buổi dạy hoặc cập nhật từ vựng/ngữ pháp, phải ghi nối tiếp vào đây để tránh dạy trùng hoặc quên nội dung buổi trước.

---

## 1. Hồ sơ học viên & Nguyên tắc sư phạm
- **Mục tiêu trọng tâm:** Giao tiếp tiếng Anh tự nhiên trong đời sống & công việc, chống mất tập trung bằng phiên học ngắn **20–25 phút/ngày**.
- **Nhịp nạp kiến thức (Cognitive Load Cap):** Tối đa **4–6 cụm từ collocation mới** + **1 trọng tâm ngữ pháp** mỗi buổi.
- **Khung phương pháp từ các Đại học danh tiếng đang áp dụng:**
  1. **Retrieval Practice** *(Washington University — Roediger & Karpicke)*: Mở đầu mỗi buổi 3–5 phút bằng việc tự nhớ lại từ cũ/thì cũ trước khi nạp bài mới.
  2. **Interleaving & Contrastive Learning** *(UCLA Bjork Lab)*: Luyện trộn các cặp thì dễ nhầm (*Present Simple vs Continuous*, *Past Simple vs Present Perfect*) thay vì học vẹt đơn lẻ.
  3. **Spaced Repetition (SRS)** *(Tâm lý học nhận thức)*: Ôn theo chu kỳ giãn cách (1d → 3d → 7d → 14d).
  4. **Contextualized Task-Based Input → Output** *(Cambridge ELT / Oxford / Harvard Derek Bok Center)*: Mọi từ và thì phải gắn vào tình huống giao tiếp đời sống thật, ưu tiên **5 thì cốt lõi (chiếm ~80% giao tiếp)** trước.
  5. **Paul Nation's Four Strands** *(Victoria Univ. of Wellington)*: Cân bằng Nghe/Đọc hiểu – Nói/Viết – Học có chủ đích – Luyện trôi chảy.

---

## 2. Nhật ký các buổi đã dạy

### Buổi 01 — 2026-12-09 | Khởi tạo nền tảng, mục tiêu & 12 thì ngữ pháp
- **Nội dung đã triển khai:**
  - Thiết lập mục tiêu quá trình **25 phút/ngày** (Nghe-nhại 10p + Từ vựng theo cụm 8p + Ôn SRS/Output 7p) + Pomodoro Timer trên web app.
  - **Bộ từ vựng 1 (Đời sống & Thói quen học):** 8 cụm collocations (`lose focus`, `get distracted by`, `stick to a plan`, `procrastinate`, `figure out`, `take a short break`, `make a decision`, `build a habit`).
  - **Bộ từ vựng 2 (Giao tiếp hằng ngày & Công việc):** 6 cụm (`catch up on`, `run out of time`, `keep track of`, `break it down`, `get the hang of`, `pay off`).
  - **Module Ngữ pháp:** Khởi tạo đủ **12 thì tiếng Anh** chia 3 tầng ưu tiên + 36 bài tập tình huống thực tế.
  - **Phương pháp học đã lưu (4 bài):** Đặt mục tiêu chống xao nhãng, 4 nguyên tắc nhớ từ lâu, lộ trình tuần 25 phút, phương pháp học & ôn ngữ pháp chuẩn Đại học.
- **Điểm cần chú ý:** Học viên dễ mất tập trung nếu bài quá dài hoặc lý thuyết hàn lâm → luôn giữ câu ví dụ gắn với sinh hoạt hằng ngày.
- **Định hướng Buổi 02 (buổi kế tiếp):**
  1. **Ôn lại (Retrieval 5p):** Kiểm tra 5 cụm từ trong Bộ 1 + làm 3 câu đối chiếu *Present Simple vs Present Continuous*.
  2. **Chủ đề từ vựng đời sống mới (Chủ đề 3 trong `CURRICULUM_TOPICS.md`):** *Sinh hoạt hằng ngày, Ăn uống & Quán cà phê* (5–6 cụm thực tế).
  3. **Ngữ pháp trọng tâm:** Nhóm 1 — *Present Simple* vs *Present Continuous* qua hội thoại gọi món & mô tả thói quen.

### Cập nhật hệ thống — 2026-12-09 | Mở rộng kho thẻ A1 → C1 & Skill `/start`
- **Đã bổ sung:** 10 bộ thẻ mới phân cấp từ `A1` → `C1` (tổng 12 bộ thẻ / 82 cụm từ collocation gắn ngữ cảnh đời sống).
- **Skill `/start`:** Đã thiết lập tại `english-coach/skills/start/SKILL.md` — mỗi khi học viên gõ `/start`, giáo viên AI sẽ tự động lập kế hoạch 25 phút, cập nhật deck `[Today] Bài học hôm nay`, đồng bộ `today-session-plan` và khởi động phần Retrieval 5 phút.
- **Khuyến nghị khi bắt đầu với `/start`:** Nếu học viên muốn củng cố nền tảng từ đầu, bắt đầu từ **`[A1] Chào hỏi & Sinh hoạt hằng ngày`** + *Present Simple vs Present Continuous*; hoặc chạy `/start <cấp độ>` (vd: `/start A1`, `/start B1`).

### Buổi 02 — 2026-12-09 | [A1] Gọi món, Ăn uống & Quán cà phê + Present Continuous vs Present Simple
- **Tiến độ đầu buổi (kiểm tra SQL Server):**
  - Ngữ pháp: Đã nắm vững `Present Simple` (3/3 đúng, Mastery = 3).
  - Từ vựng: Đã nhớ 4 cụm ở Deck 4 (`wake up early`, `have breakfast`, `go to work`, `Nice to meet you`); có 3 cụm bị quên (`brush my teeth`, `How's it going?`, `get some sleep`).
- **Nội dung đã đồng bộ lên Web App qua MCP:**
  - Bộ thẻ **`[Today] Bài học hôm nay`** (8 thẻ A1: 3 thẻ ôn lại + 5 cụm mới: `Can I have...?`, `for here or to go`, `grab a coffee`, `pay by card`, `check, please`), đồng thời bổ sung `check, please` vào Deck 5 (`[A1] Gọi món, Ăn uống & Quán cà phê`).
  - Kế hoạch ngày **`today-session-plan`** (25 phút).
  - Trọng tâm ngữ pháp: `Present Continuous` đối chiếu với `Present Simple`.
- **Định hướng Buổi 03:** Chuyển sang **`[A2] Di chuyển, Hỏi đường & Hẹn lịch`** kết hợp thì **`Past Simple`** (đối chiếu với `Present Simple`).

### Buổi 03 — 2026-12-10 | [A2] Di chuyển, Hỏi đường & Hẹn lịch (Commuting & Plans) + Past Simple vs Present Simple/Continuous
- **Tiến độ đầu buổi (kiểm tra SQL Server):**
  - Chuỗi ngày học: **2 ngày liên tiếp**, `8/8` thẻ trong `[Today]` Buổi 02 đã mastered (`accuracy 7 ngày: 85%`), **57 lượt luyện nói** (điểm phát âm trung bình `65%`).
  - Từ vựng yếu cần ôn lại: `lose focus` (Deck 1), `for here or to go` (từng lapse 1 lần).
  - Ngữ pháp: `Present Simple` đã nắm (`3/3` đúng), `Present Continuous` và `Past Simple` chưa làm bài tập.
- **Nội dung đã đồng bộ lên Web App qua MCP:**
  - Làm mới bộ thẻ **`[Today] Bài học hôm nay`** (`A2`, 8 thẻ: 2 thẻ ôn lại `lose focus`, `for here or to go` + 6 cụm di chuyển/hẹn lịch: `get stuck in traffic`, `miss the bus`, `on my way`, `make it on time`, `head back home`, `run late`) và bổ sung `run late` vào Deck 6 (`[A2] Di chuyển, Hỏi đường & Hẹn lịch`).
  - Thêm 3 bài tập tình huống mới vào chủ đề **`Past Simple`** (`catch`, `got` đối chiếu Present Simple, `am running` đối chiếu Present Continuous).
  - Cập nhật kế hoạch ngày **`today-session-plan`** (`2026-12-10`, 25 phút).
- **Điểm cần lưu ý:** Điểm luyện nói trung bình đang ở `65%` → buổi hôm nay chú ý luyện bật rõ âm cuối (`/t/`, `/st/`, nối âm `stuck in`) để kéo điểm lên `80%+`.
- **Định hướng Buổi 04:** Chuyển sang **`[A2] Mua sắm, Tiền bạc & Cuối tuần`** kết hợp đối chiếu **Countable/Uncountable & Comparatives** (hoặc ôn lại các thì/lỗi trong Sổ lỗi hay sai).

### Cập nhật hệ thống — 2026-12-10 | Nâng cấp Module Ngữ pháp Toàn diện (8 Trụ cột · 4 Dạng bài · Mastery Loop · Sổ Lỗi SRS)
- **Đã triển khai:**
  - Mở rộng kho Ngữ pháp từ 12 thì lên **28 chủ điểm thuộc 8 Trụ cột** chuẩn Cambridge (`foundations`, `tenses`, `modals`, `prepositions`, `connectors`, `conditionals`, `voice`, `clauses`) mà vẫn bảo toàn 100% tiến độ cũ (`present-simple`, `present-continuous`).
  - Nâng cấp luyện tập lên **4 dạng Output** (`choice`, `error_fix`, `word_order`, `fill_blank`) + **Đọc to mẫu câu chấm phát âm** ngay trong từng ví dụ và đáp án, áp dụng **Mastery Loop** (sai quay lại cuối vòng đến khi đúng 100%) + **Sổ Lỗi Hay Sai (`dbo.GrammarMistakeLog`)** (tự lưu câu sai, chỉ gỡ khi sửa đúng 2 lần liên tiếp).
  - Bổ sung bước **Noticing (30 giây quan sát ngữ cảnh)** trên trang chi tiết bài học và cập nhật bảng lộ trình `CURRICULUM_TOPICS.md` + skill `/start`.

### Buổi 04 — 2026-12-12 | [A2] Mua sắm, Tiền bạc & Cuối tuần (Shopping & Weekend) + Countable/Uncountable & Comparatives
- **Tiến độ đầu buổi (kiểm tra SQL Server):**
  - Chuỗi ngày học: **4 ngày liên tiếp**, `8/8` thẻ trong `[Today]` Buổi 03 đã mastered (`accuracy 7 ngày: 85%`, `114` lượt ôn), **39 lượt luyện nói** (điểm phát âm trung bình `52%`).
  - Từ vựng yếu/cần củng cố: `How's it going?` (lapse 2 lần, chưa mastered), `lose focus` (lapse 2 lần).
  - Ngữ pháp: **3/28 chủ điểm** đã vững (`present-simple`, `present-continuous`, `articles-a-an-the`), độ chính xác `92%`, `0` lỗi tồn đọng trong Sổ lỗi hay sai.
- **Nội dung đã đồng bộ lên Web App qua MCP:**
  - Làm mới bộ thẻ **`[Today] Bài học hôm nay`** (`A2`, 8 thẻ: 2 thẻ ôn lại `How's it going?`, `lose focus` + 6 cụm Mua sắm & Cuối tuần: `try it on`, `be on sale`, `worth the money`, `hang out with friends`, `be in the mood for`, `on a tight budget`) và bổ sung `on a tight budget` vào Deck 7 (`[A2] Mua sắm, Tiền bạc & Cuối tuần`).
  - Thêm 3 bài tập đa dạng (`choice`, `fill_blank`, `error_fix`) gắn với chủ đề Mua sắm vào `countable-uncountable-nouns` và `comparatives-superlatives`.
  - Cập nhật kế hoạch ngày **`today-session-plan`** (`2026-12-12`, 25 phút).
- **Điểm cần lưu ý:** Điểm luyện nói 7 ngày đang ở `52%` → buổi hôm nay luyện nói chậm ở tốc độ `0.85x`, bật rõ âm cuối (`/t/`, `/d/`, `/s/`, `/z/`) ở phần **Đọc to** trong cả Flashcard và Ngữ pháp để nâng điểm lên `75%+`.
- **Định hướng Buổi 05:** Chuyển sang **`[B1] Focus & Study Habits`** kết hợp **`Present Perfect`** & **`Modals (should / must / don't have to)`**.

### Cập nhật hệ thống — 2026-12-12 | Ra mắt Module IT English Studio (`/it-english`)
- **Đã triển khai:**
  - Xây dựng module **IT English Studio** chuyên biệt cho kỹ sư phần mềm giúp cải thiện đồng thời **đọc tài liệu kỹ thuật**, **nghe tiếng Anh công nghệ** và **từ vựng IT + False Friends**.
  - **Đọc tài liệu IT (6 tài liệu chuẩn `A2-B1 → C1`):** API Idempotency & Rate Limits, Pull Request & Code Review, Production 502 Postmortem, SQL Indexing, OAuth2/JWT Security, Caching & Event-Driven RFC — hỗ trợ bật/tắt dịch song ngữ từng đoạn, bấm vào thuật ngữ để soi **IPA + Trọng âm + Cảnh báo False Friend**, xem code snippet và làm quiz đọc hiểu lưu vào `dbo.ItDocProgress`.
  - **Phân tích Doc thật (Hybrid Gemini AI / Offline IT Parser):** Cho phép dán README, API spec, stack trace thật để giải phẫu câu dài khó đọc, tóm tắt tiếng Việt, trích thuật ngữ và tự tạo câu hỏi tự kiểm tra.
  - **Nghe IT & Chép từ khóa:** Gồm **8 video YouTube CS/IT đã xác minh phụ đề Tiếng Việt & Tiếng Anh** (Vint Cerf, TED-Ed, Code.org, Linus Torvalds TED) + **12 bài audio Cloze Dictation & Shadowing** (Standup, Code Review, Bug Triage, System Design, Tech Interview) lưu tiến độ vào `dbo.ItListeningProgress`.
  - **Từ điển IT (54 thuật ngữ, 14 False Friends) & 6 Mẫu câu giao tiếp công việc:** Bấm 1 chạm để lưu vào bộ thẻ SRS `[IT English] Từ vựng chuyên ngành` và mở thẳng sang `/chat` nhập vai thực hành.
  - Bổ sung 2 MCP tools mới: `get_it_english_progress` và `list_it_documents`.
- **Gợi ý lồng ghép các buổi `/start` tiếp theo:** Có thể kết hợp 1 bài đọc ngắn ở `/it-english` hoặc 2–3 thuật ngữ IT False Friends (`deprecated`, `payload`, `argument`, `commit`) vào cuối phiên 25 phút hằng ngày.

### Tự tạo buổi học (Offline Coach) — 2026-12-13 | [B1] IT Technical Reading & Engineering English
- **Skill sử dụng:** `it-english-coach` (25 phút)
- **Chẩn đoán:** Chẩn đoán tự động từ SQL Server (Giảng viên Tiếng Anh Chuyên ngành IT): Điểm luyện nói 7 ngày đang ở 69% — cần ưu tiên đọc chậm 0.85x, giữ rõ trọng âm và âm cuối (/t/, /d/, /s/, /z/). Đang có 11 câu lỗi trong Sổ lỗi Ngữ pháp chờ xử lý. Hôm nay tập trung "IT Technical Reading & Engineering English" ở trình độ B1 với 2 cụm ôn lại + 5 cụm mới.
- **Các cụm từ trong buổi:** `get some sleep`, `be in the mood for`, `payload`, `idempotent`, `deprecated`, `rate limit`, `argument`
- **Trọng tâm ngữ pháp:** `present-perfect` (Present Perfect)

### Tự tạo buổi học (Offline Coach) — 2026-12-13 | [A2] Daily & Work Fluency (A2)
- **Skill sử dụng:** `daily-start-coach` (25 phút)
- **Chẩn đoán:** Chẩn đoán tự động từ SQL Server (Giảng viên Tổng hợp (/start 25p)): Độ chính xác ôn thẻ 7 ngày đạt 86% (4 ngày streak). Đang có 11 câu lỗi trong Sổ lỗi Ngữ pháp chờ xử lý. Hôm nay tập trung "Daily & Work Fluency (A2)" ở trình độ A2 với 2 cụm ôn lại + 5 cụm mới.
- **Các cụm từ trong buổi:** `get some sleep`, `How's it going?`, `stick to a routine`, `get straight to the point`, `work out smoothly`, `figure out why`, `keep track of`
- **Trọng tâm ngữ pháp:** `present-perfect` (Present Perfect)

### Tự tạo buổi học (Offline Coach) — 2026-12-13 | [A1] Daily & Work Fluency (A1)
- **Skill sử dụng:** `daily-start-coach` (25 phút)
- **Chẩn đoán:** Chẩn đoán tự động từ SQL Server (Giảng viên Tổng hợp (/start 25p)): Độ chính xác ôn thẻ 7 ngày đạt 86% (4 ngày streak). Đang có 11 câu lỗi trong Sổ lỗi Ngữ pháp chờ xử lý. Hôm nay tập trung "Daily & Work Fluency (A1)" ở trình độ A1 với 2 cụm ôn lại + 5 cụm mới.
- **Các cụm từ trong buổi:** `get some sleep`, `How's it going?`, `catch up on`, `grab a quick bite`, `be right back`, `make up my mind`, `take a quick break`
- **Trọng tâm ngữ pháp:** `present-perfect` (Present Perfect)

### Cập nhật hệ thống — 2026-12-13 | Bổ sung Skill `curriculum-memory-guard` & Sổ Trí Nhớ Chống Trùng Lặp (`/session`)
- **Đã triển khai:**
  - Tạo Skill Production **`curriculum-memory-guard`** (`dbo.TeacherSkills`) chạy kèm mọi buổi học tự tạo để khóa trùng lặp từ vựng mới, chủ động xoay vòng **20 chủ đề giao tiếp/công việc/IT (`A1 → C1`)**, và luân chuyển **8 trụ cột ngữ pháp** (tránh lặp chủ điểm ngữ pháp trong 3 buổi gần nhất).
  - Thêm hàm `getLearnerTeachingLedger` (SQL Server) & MCP tool `get_teaching_memory_ledger` quét toàn bộ từ vựng trong mọi bộ thẻ dài hạn + lịch sử `dbo.TeachingSessions`.
  - Nâng cấp Gemini AI Model Cascade (`gemini-4-hydrogen` → `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite`) và hậu kiểm lọc bỏ từ trùng sau khi AI sinh bài.

### Buổi 05 — 2026-12-14 | [B1] Focus, Study Habits & Daily Energy + Verb Patterns (`V-ing` vs. `to-V`)
- **Tiến độ đầu buổi (kiểm tra SQL Server & Sổ Trí Nhớ):**
  - Chuỗi ngày học: **6 ngày liên tiếp**, `140` lượt ôn 7 ngày (độ chính xác **81%**), **luyện nói 7 ngày tăng lên `88%`** (`13/122` thẻ mastered, `109` đến hạn).
  - Sổ Trí Nhớ (`get_teaching_memory_ledger`): đã khóa **113 cụm từ đã học**; ưu tiên ôn 3 cụm yếu/quá hạn (`get some sleep`, `How's it going?`, `lose focus`).
  - Ngữ pháp: **2/28 chủ điểm** vững (`75%` độ chính xác tổng), còn **11 câu trong Sổ lỗi** — nhiều nhất tại `gerund-vs-infinitive` (2 lỗi), `modals-ability-polite-requests` (2 lỗi), `present-perfect` (2 lỗi).
- **Nội dung đã đồng bộ lên Web App qua MCP:**
  - Làm mới bộ thẻ **`[Today] Bài học hôm nay`** (`B1`, 8 thẻ: 3 thẻ ôn lại `get some sleep`, `How's it going?`, `lose focus` + 5 cụm B1 mới hoàn toàn: `silence my notifications`, `beat procrastination`, `maintain a healthy routine`, `keep my energy steady`, `call it a night`) và bổ sung cả 5 cụm mới vào Deck 1 (`Focus & Study Habits`).
  - Thêm 3 bài tập tình huống mới (`choice`, `error_fix`, `fill_blank`) cho chủ điểm **`gerund-vs-infinitive`** (*Verb Patterns: `V-ing` vs. `to-V`*).
  - Cập nhật kế hoạch ngày **`today-session-plan`** (`2026-12-14`, 25 phút).
- **Điểm cần lưu ý:** Điểm luyện nói đã vươn lên `88%` — giữ phong độ bật rõ âm cuối và xử lý 11 câu trong Sổ Lỗi Ngữ pháp (đặc biệt phân biệt `avoid/stop + V-ing` vs `decide + to-V`).
- **Định hướng Buổi 06:** Chuyển sang **`[B1] Sức khỏe, Cảm xúc & Thói quen sống`** kết hợp **`Modals: Requests, Permission & Ability`** (`modals-ability-polite-requests`, đang có 2 lỗi) hoặc **`Present Perfect Continuous`**.

### Cập nhật hệ thống — 2026-12-15 | Nâng cấp Lộ trình Thích ứng chuẩn Mochi IELTS (`/`, `/practice`, `/tests`, `/placement-test`)
- **Đã triển khai:**
  - **3 bảng SQL Server mới (`initDb.js`):** `dbo.LearnerRoadmapProfiles`, `dbo.RoadmapUnitProgress`, `dbo.AssessmentAttempts`.
  - **Lộ trình 6 Chặng (`A1 → A2 → B1 → B2 → IT English → C1`) × 18 Unit khép kín (`roadmapCurriculum.js`):** Mỗi Unit gom đủ 4 bước *Learn (Từ vựng) → Practice (1 điểm Ngữ pháp) → Input (Nghe YouTube Sub Việt / Đọc IT Doc) → Apply (Nói chấm phát âm & Nhập vai AI 1–1)* và tự động đồng bộ tiến độ từ SRS/Ngữ pháp/Nghe.
  - **Bài Test Đầu Vào 4 Kỹ Năng (`/placement-test`, 12 câu · ~5 phút) & 6 Mini-Test Lên Chặng (`/tests/milestone/:stageId`, 8 câu/chặng):** Chấm 4 kỹ năng (*Từ vựng, Ngữ pháp, Nghe, Nói*), ước tính CEFR & IELTS Band (`2.5 → 7.5+`) và xếp đúng Chặng xuất phát.
  - **5 Cấp độ trí nhớ & Thời Điểm Vàng (`/practice` & `/`):** Tính trực tiếp từ dữ liệu SRS `dbo.Flashcards` + Trung tâm Vá lỗ hổng (Sổ lỗi Ngữ pháp & Từ hay quên).
  - **Tinh gọn Navbar còn 5 mục chính:** `Lộ trình` · `Luyện tập` · `Kiểm tra` · `Khóa học` · `Thư viện ▾` (gom toàn bộ 9 công cụ chuyên sâu để tránh gây ngợp cho người mới).
  - **Thiết kế lại toàn bộ UI theo phong cách Duolingo Winding Path & 3D Light (`DuoShell`, `DuoMascot`, `RoadmapPage`, `LibraryPage`):** Bố cục 3 cột Desktop (Sidebar trái + Cây đường mòn uốn lượn 3D hình sin ở giữa + Cột Streak/XP/Nhiệm vụ ngày/Thời điểm vàng bên phải) + Bottom Tab Bar 5 mục cho iPhone/Mobile; mở khóa tuần tự từng nốt kèm nút **"Nhảy cóc / Thi vượt cấp"** cho các Chặng phía trên; đồng bộ font `Nunito` và nút bấm nổi 3D toàn ứng dụng.

### Cập nhật hệ thống — 2026-12-15 (Đợt 2) | Bộ nhận diện độc bản "Hành Trình Vũ Trụ" & Mở rộng giáo trình chuẩn Quốc tế (36 Unit · 432+ Cụm từ)
- **Bộ nhận diện & Icon độc bản cho EnglishCoach (`CosmosIcons.jsx`):**
  - Gỡ bỏ hoàn toàn con cú xanh và màu sao chép; thiết kế mới 100% bằng Custom Duotone SVG theo chủ đề **Hành Trình Vũ Trụ** (tông Xanh Cobalt `#1D4ED8` · Tím Tinh Vân `#7C3AED` · Vàng Sao `#F59E0B` · Ngọc Lam `#0891B2`), gồm logo Phi thuyền + Quỹ đạo, **6 Hành tinh vẽ riêng** (`Hành Tinh Khởi Nguyên A1`, `Hành Tinh Đại Dương A2`, `Hành Tinh Tinh Vân B1`, `Hành Tinh Vành Đai B2`, `Trạm Không Gian IT`, `Thiên Hà Đỉnh Cao C1`), Phi thuyền đồng hành `RocketCompanion`, quỹ đạo chòm sao nối từng nốt và bộ icon riêng cho mọi loại bài học.
- **Mở rộng giáo trình dày & chuẩn hóa nguồn quốc tế (`vocab/stageA1A2Decks.js`, `stageB1B2Decks.js`, `stageItC1Decks.js`, `roadmapStagesSeed.js`):**
  - Chuẩn đối chiếu: **Oxford 3000 & Oxford 5000 (CEFR A1–C1)** + **Cambridge English File (4th Ed.)** + **Google Technical Writing / Google SRE / Production RFCs**.
  - Nâng từ 18 Unit (10 deck dùng chung) lên **6 Hành tinh × 6 Unit = 36 Unit độc lập**, **36 bộ thẻ riêng biệt 1-1 không trùng lặp × 12 cụm/bộ = 432 cụm collocation chuẩn quốc tế** (giữ nguyên 100% lịch sử ôn thẻ SRS cũ nhờ nâng cấp seeder idempotent trong `initDb.js`).

### Tự tạo buổi học (Offline Coach) — 2026-12-15 | [A1] Asking Directions & Small Talk
- **Skill sử dụng:** `daily-start-coach` + `curriculum-memory-guard` (25 phút)
- **Chẩn đoán:** Chẩn đoán tự động từ SQL Server (Giảng viên Tổng hợp (/start 25p)): Độ chính xác ôn thẻ 7 ngày đạt 81% (2 ngày streak). Đang có 11 câu lỗi trong Sổ lỗi Ngữ pháp chờ xử lý. Đã quét 507 cụm từ đã học để khóa trùng lặp. Hôm nay chuyển sang chủ đề "Asking Directions & Small Talk" (A1) với 2 cụm ôn lại + 5 cụm mới hoàn toàn.
- **Các cụm từ trong buổi:** `maintain a healthy routine`, `keep my energy steady`, `turn left at the corner`, `cross the street safely`, `take the elevator up`, `cool down outside`, `bring an umbrella along`
- **Trọng tâm ngữ pháp:** `gerund-vs-infinitive` (Verb Patterns: V-ing vs. to-V)


## 2026-12-15 (Nâng cấp Kho Từ Vựng 1.625+ Thẻ, 600 TOEIC, IELTS 6.5–7.5 & Mobile Responsive)
- **Mở rộng độ dày lộ trình 36 Unit:** Nâng tất cả **36 Unit** (6 Hành tinh A1 → C1 + IT Pro) từ 12 → **20 collocations/Unit** (`unitExpansionsSeed.js`, +288 cụm từ mới → **720 cụm gốc / 783 thẻ live** trên lộ trình; `previewCards` tăng lên 20 thẻ/Unit).
- **Thêm Kho Bộ Thẻ Quốc Tế tại `/decks` (+800 từ mới):**
  - **600 Từ TOEIC (Mục tiêu 500–700+, Barron’s 600 Essential Words):** **12 bộ × 50 từ = đúng 600 từ** (`toeic600Part1.js`, `toeic600Part2.js`).
  - **IELTS Core Band 6.5–7.5 (Cambridge Vocabulary for IELTS & Coxhead AWL):** **4 bộ × 30 cụm = 120 cụm học thuật** (`ieltsAndPhrasalDecks.js`).
  - **Oxford Phrasal Verbs & Cambridge Idioms:** **2 bộ × 40 cụm = 80 cụm bản xứ**.
  - **Tổng kho live trong SQL Server (`student`):** **58 bộ thẻ · 1.625 thẻ** (đã tối ưu `seedProgressiveDecksForUser` nạp batch 25 thẻ/truy vấn, bảo toàn 100% tiến độ SRS cũ).
- **Nâng cấp UI `/decks` & Mobile Responsive (`360px–430px`):**
  - Thiết kế lại `DecksPage.jsx` theo hệ Cosmos với 7 tab bộ sưu tập, banner tiến độ riêng + nút chọn gộp cả 12 bộ TOEIC 600, phân trang mượt và thanh chọn nhiều bộ đẩy lên trên mobile bottom bar (`bottom-[74px]`).
  - Nâng cấp `RoadmapPage.jsx` với độ cong Starpath co giãn trên mobile (`.cosmos-node-offset`) và Mobile Bottom Sheet cố định khi bấm node (không cắt ngang trên iPhone), cộng thêm `Flashcard3D.jsx` chống cắt chữ, `DeckDetailPage.jsx` lọc nhanh từ trong bộ 50 thẻ, và `overflow-x-clip` toàn shell.
- **Triển khai:** Deploy IIS local (5/5 phase PASS) & đóng gói mới `release-manual/english-coach-windows-server.zip`.


## 2026-12-20 (Áp dụng Stitch Option 1 "Hành trình Gamification" — `/design-to-code`)
- **Hệ thống thiết kế `DESIGN.md` (Stitch Project `5392894114163550875`):** Áp dụng trọn bộ token Option 1 lên ứng dụng React + Tailwind v4 (`client/index.html`, `client/src/index.css`, `DuoShell.jsx`): nền giấy ấm `#FFF8F6`, Cam đất chính `#B83B00`/`#8F2E00`, Xanh ngọc sâu `#0F766E`/`#CCFBF1`, Xanh dương `#005DA8`/`#EBF1FF`, Vàng hổ phách `#92400E`/`#FEF3C7`, viền ấm `2px #F0D5CB`/`#FFB599`, bóng nổi tactile `0 4px 0`, bộ font `Lexend` + `Plus Jakarta Sans` + `JetBrains Mono`.
- **Màn hình đã chuyển đổi sang Option 1 (bảo toàn 100% dữ liệu SQL Server & tính năng):**
  - `RoadmapPage.jsx` (Desktop + Mobile): Thêm **Banner Giờ vàng ôn tập SRS** + 3 phím tắt nhanh (`600 Từ TOEIC (500–700)`, `Ôn lại thẻ đã học`, `Giao tiếp AI 1–1`), bảng màu Starpath 3 cung Cam đất / Ngọc sâu / Xanh dương, nốt hoàn thành `#0F766E`, và tinh chỉnh lại 3 cột Desktop (`240px / flex-1 min-w-0 / 304px` tại `1280px`) hết cắt mép phải.
  - `Flashcard3D.jsx`, `FlashcardStudyPage.jsx`, `PronunciationChecker.jsx`: Header Studio kèm thanh chuyển nhanh **5 chế độ học**, hộp gợi ý 3 nấc nền đào ấm `#FFF1EC`, 4 nút chấm SRS nổi tactile (`1 · Quên` → `4 · Dễ`), nút micro `#B83B00`.
  - `ConversationPage.jsx`, `DecksPage.jsx` (`?collection=` query support), `AuthPage.jsx`: Đồng bộ bảng màu Option 1, thẻ Gentle Recast viền `#0F766E`, bong bóng người học `#B83B00` và phao cứu nguy 3 mức.
- **Triển khai & Kiểm thử:** Deploy IIS local (5/5 phase PASS), đóng gói mới `release-manual/english-coach-windows-server.zip` (`0.74 MB`) và kiểm tra trực quan live trên `1280×800` & `390×844` (0 lỗi console/network, 0 tràn ngang mobile).

- **Hoàn thiện đúng 100% bố cục kiến trúc Stitch Option 1:** Dựng lại thanh điều hướng trái (`DuoShell.jsx` với 6 mục trực tiếp + huy hiệu số thẻ đến hạn trên `Kho thẻ SRS` + thẻ `Nhiệm vụ hôm nay` tích hợp Focus Timer), bố cục trang chủ `RoadmapPage.jsx` đúng cấu trúc `Option1Gamification.html` (Greeting + 4 chip chỉ số, Banner Giờ vàng SRS full-width, lưới 7/5 gồm Bản đồ chặng học bên trái + Thẻ mẫu từ vựng live & Luyện tập nhanh 2×2 bên phải, dãy 4 Bộ thẻ nổi bật phía dưới), bản Mobile `390×844` đúng `Option1MobileHome.html`, Flashcards 8/4 kèm nút micro tròn `80px` và Giao tiếp AI 1–1 chia cột 4/8 đúng `Option1AIRoleplay.html`.
