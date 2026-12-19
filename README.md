# EnglishCoach — OpenQuiz Flashcard, Grammar & Antigravity MCP

Ứng dụng học tiếng Anh phong cách **OpenQuiz** tích hợp trực tiếp với **Antigravity MCP** để bạn học từ vựng theo chủ đề đời sống, ôn luyện **12 thì ngữ pháp**, và lưu trữ **trí nhớ dạy học liên tục** qua nhiều buổi trong **local SQL Server** + `teaching-log/`.

## Kiến trúc hệ thống

```text
React (Vite :5173)  ──►  Express API (:4000)  ──►  Local SQL Server (EnglishFlashcardDB)
                                                             ▲
Antigravity AI  ──(Stdio MCP)──►  mcp-server (17 tools) ─────┘
       │
       └──► teaching-log/ (LEARNING_MEMORY.md + CURRICULUM_TOPICS.md)
```

- **`server/`**: Node.js + Express REST API + JWT Auth (MVP) + `/api/grammar` + `/api/courses` + `/api/study/speaking`.
- **`client/`**: React + Vite + Tailwind CSS với 4 chế độ học từ vựng (**Flashcards 3D SRS + Kiểm tra phát âm**, **Quiz Trắc nghiệm**, **Gõ từ**, **Ghép cặp**), **Chế độ Luyện nói 2 bước**, **Module Ngữ pháp 12 thì**, **Module Khóa học Video & PDF**, trang **Phương pháp** và **Focus Pomodoro Timer**.
- **`mcp-server/`**: MCP Server (`english-coach-mcp`) cung cấp **19 tools** quản lý từ vựng, phương pháp học, ngữ pháp và theo dõi tiến độ khóa học.
- **`teaching-log/`**: Nhật ký các buổi đã dạy (`LEARNING_MEMORY.md`) và lộ trình 8 chủ đề giao tiếp đời sống (`CURRICULUM_TOPICS.md`).
- **Antigravity Plugin**: Đóng gói tại `C:\Users\ADMIN\.gemini\config\plugins\english-coach`.

---

## Khởi chạy nhanh

1. **Khởi tạo / cập nhật Database & dữ liệu mẫu:**
   ```bash
   npm run db:init
   ```
2. **Chạy cả Backend (:4000) và Frontend (:5173):**
   ```bash
   npm run dev
   ```
3. **Mở trình duyệt tại:** `http://localhost:5173`
   - Tài khoản mẫu: `student` / `password123` (hoặc đăng ký tài khoản mới).

---

## Tích hợp Giáo viên AI qua Antigravity MCP

Plugin `english-coach` tự động đọc `teaching-log/LEARNING_MEMORY.md` trước khi dạy bài mới và ghi lại tiến độ sau mỗi buổi, đồng thời đồng bộ trực tiếp 17 tools vào SQL Server (`list_decks`, `create_deck`, `add_cards`, `list_grammar_topics`, `get_grammar_weak_points`, `upsert_grammar_topic`, `add_grammar_exercises`, `upsert_study_method`, v.v.).

Một số câu lệnh mẫu bạn có thể nhắn cho Antigravity:
- *"Hôm nay dạy cho tôi Buổi 02 theo lộ trình chủ đề đời sống và ghi lại vào memory nhé"*
- *"Kiểm tra các từ và thì ngữ pháp tôi hay sai nhất rồi tạo bài ôn tập 20 phút"*
- *"Thêm 5 cụm từ tiếng Anh chủ đề ăn uống ở quán cà phê vào bộ thẻ của tôi"*
