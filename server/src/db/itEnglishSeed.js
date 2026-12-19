export const IT_DOCUMENTS_SEED = [
  {
    slug: 'rest-api-idempotency-rate-limits',
    titleEn: 'Designing Idempotent REST APIs & Rate Limits',
    titleVi: 'Thiết kế REST API an toàn khi retry (Idempotency) & Giới hạn tốc độ',
    domain: 'Backend & API',
    docType: 'API Spec',
    level: 'B1',
    estimatedMinutes: 6,
    sortOrder: 1,
    summaryVi:
      'Tài liệu đặc tả Backend hướng dẫn cách tránh trừ tiền/tạo đơn 2 lần khi mạng chập chờn bằng Idempotency-Key và cách xử lý HTTP 429 Rate Limit đúng chuẩn.',
    readingStrategyVi:
      'Khi đọc API Spec: 1) Chú ý từ khóa bắt buộc theo RFC ("MUST" = bắt buộc tuyệt đối, "SHOULD" = nên làm). 2) Soi HTTP Status Code (2xx/4xx/5xx) đi kèm nguyên nhân. 3) Gạch dưới hành động cần client thực hiện khi gặp lỗi.',
    paragraphs: [
      {
        id: 'p1',
        headingEn: '1. Why Network Retries Need Idempotency',
        en: 'In distributed systems, network timeouts often happen after a server finishes processing a request. When a mobile client retries a payment payload without an idempotency key, the backend may accidentally charge the user twice.',
        vi: 'Trong các hệ thống phân tán, lỗi hết thời gian chờ (timeout) thường xảy ra sau khi máy chủ đã xử lý xong yêu cầu. Khi ứng dụng di động gửi lại dữ liệu thanh toán mà không có khóa định danh chống lặp, backend có thể vô tình trừ tiền người dùng hai lần.',
        highlightTerms: ['distributed systems', 'payload', 'idempotency'],
        grammarNoteVi:
          'Cụm "When a mobile client retries..., the backend may..." dùng Hiện tại đơn ở vế điều kiện để mô tả quy luật vận hành hệ thống.'
      },
      {
        id: 'p2',
        headingEn: '2. Handling Idempotency-Key Headers',
        en: 'Clients MUST attach a unique UUID in the Idempotency-Key header for POST endpoints. If the server sees the same key within 24 hours, it should return the cached response instead of executing a duplicate transaction.',
        vi: 'Client BẮT BUỘC phải gắn một mã UUID duy nhất vào header Idempotency-Key cho các endpoint POST. Nếu máy chủ thấy lại cùng mã khóa đó trong vòng 24 giờ, nó nên trả về phản hồi đã lưu đệm thay vì thực thi một giao dịch trùng lặp.',
        codeSnippet: `POST /v1/payments HTTP/1.1
Content-Type: application/json
Idempotency-Key: 7c9e6679-7425-40de-944b-e07fc1f90ae7

{ "orderId": "ORD-2026-991", "amount": 490000 }`,
        highlightTerms: ['endpoint', 'cached response', 'duplicate'],
        grammarNoteVi:
          '"instead of + V-ing" (instead of executing...) nghĩa là "thay vì làm việc X" — cấu trúc xuất hiện cực nhiều trong tài liệu kỹ thuật.'
      },
      {
        id: 'p3',
        headingEn: '3. Enforcing Rate Limits & Backoff',
        en: 'To prevent traffic spikes from exhausting database connections, the API gateway enforces a sliding-window rate limit. When a client exceeds its quota, the gateway responds with HTTP 429 and a Retry-After header.',
        vi: 'Để ngăn các đợt tăng lưu lượng đột biến làm cạn kiệt kết nối cơ sở dữ liệu, API gateway áp đặt giới hạn tần suất theo cửa sổ trượt. Khi client vượt hạn mức, gateway phản hồi mã HTTP 429 kèm header Retry-After.',
        highlightTerms: ['rate limit', 'throttling'],
        grammarNoteVi:
          '"To prevent X from V-ing" = Để ngăn X làm điều gì xấu. Động từ "exceeds" = vượt quá giới hạn cho phép.'
      },
      {
        id: 'p4',
        headingEn: '4. Deprecated Fields & Backward Compatibility',
        en: 'Legacy fields such as legacyToken are now deprecated and will be removed in v3. Consumers should migrate to bearer tokens to avoid breaking changes during rollout.',
        vi: 'Các trường cũ như legacyToken hiện đã ngừng khuyến nghị dùng (deprecated) và sẽ bị gỡ bỏ ở phiên bản v3. Bên tiêu thụ API nên chuyển sang dùng bearer token để tránh lỗi phá vỡ tương thích khi phát hành.',
        highlightTerms: ['deprecated', 'breaking changes', 'rollout'],
        grammarNoteVi:
          'Bị động tương lai "will be removed" thường báo hiệu lịch trình ngừng hỗ trợ (sunset timeline) trong Release Notes.'
      }
    ],
    terms: [
      {
        term: 'idempotency',
        phonetic: '/ˌaɪdɪmˈpəʊtənsi/',
        partOfSpeech: 'noun',
        meaningVi: 'tính lũy đẳng (gọi lặp lại nhiều lần cùng request vẫn chỉ cho 1 kết quả như gọi 1 lần)',
        exampleEn: 'Payment APIs rely on idempotency keys to prevent double charges.',
        exampleVi: 'Các API thanh toán dựa vào khóa idempotency để tránh trừ tiền hai lần.',
        memoryTip: 'Nhấn âm thứ 3: i-dem-PO-ten-cy.'
      },
      {
        term: 'payload',
        phonetic: '/ˈpeɪləʊd/',
        partOfSpeech: 'noun',
        meaningVi: 'phần dữ liệu thực tế truyền đi trong request/response (thường là JSON body)',
        falseFriendNoteVi: 'Ngoài đời: tải trọng hàng hóa máy bay/xe tải. Trong IT: phần body dữ liệu cốt lõi (tách biệt với HTTP headers).',
        exampleEn: 'Keep the JSON payload small so mobile clients parse it quickly.',
        exampleVi: 'Hãy giữ payload JSON gọn nhẹ để ứng dụng di động phân tích nhanh.',
        memoryTip: 'PAY-load (nhấn âm 1): phần "hàng thật" mà API chở đi.'
      },
      {
        term: 'endpoint',
        phonetic: '/ˈendpɔɪnt/',
        partOfSpeech: 'noun',
        meaningVi: 'điểm cuối API (địa chỉ URL + HTTP method cụ thể để client gọi tới)',
        exampleEn: 'We added a health-check endpoint at /api/health.',
        exampleVi: 'Chúng tôi vừa thêm một endpoint kiểm tra sức khỏe tại /api/health.',
        memoryTip: 'Ghép "end" + "point": điểm giao tiếp tận cùng của service.'
      },
      {
        term: 'cached response',
        phonetic: '/kæʃt rɪˈspɒns/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'phản hồi đã được lưu đệm sẵn (không cần tính toán lại)',
        exampleEn: 'Returning a cached response cuts API latency by 80%.',
        exampleVi: 'Trả về phản hồi từ bộ đệm giúp giảm 80% độ trễ API.',
        memoryTip: 'Chú ý "cache" đọc là /kæʃ/ (giống cash), không đọc là "cách-chê".'
      },
      {
        term: 'rate limit',
        phonetic: '/ˈreɪt lɪmɪt/',
        partOfSpeech: 'noun',
        meaningVi: 'giới hạn số lượng request cho phép trong một khoảng thời gian',
        exampleEn: 'If you poll every second, you will hit the GitHub API rate limit.',
        exampleVi: 'Nếu gọi thăm dò mỗi giây một lần, bạn sẽ chạm giới hạn tốc độ của GitHub API.',
        memoryTip: 'Đi với động từ "hit the rate limit" hoặc "enforce a rate limit".'
      },
      {
        term: 'deprecated',
        phonetic: '/ˈdeprəkeɪtɪd/',
        partOfSpeech: 'adjective',
        meaningVi: 'lỗi thời, đã bị đánh dấu ngừng khuyến nghị dùng (sắp bị xóa ở bản sau)',
        falseFriendNoteVi: 'KHÔNG phải "đã xóa hoàn toàn"! Code vẫn chạy tạm ở hiện tại nhưng cảnh báo dev phải thay thế gấp.',
        exampleEn: 'Avoid calling deprecated methods because v3 will drop them.',
        exampleVi: 'Tránh gọi các hàm deprecated vì bản v3 sẽ bỏ hẳn chúng.',
        memoryTip: 'DE-pre-ca-ted (nhấn âm 1) — từ hay đọc sai nghĩa nhất khi xem docs thư viện.'
      },
      {
        term: 'breaking changes',
        phonetic: '/ˈbreɪkɪŋ ˈtʃeɪndʒɪz/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'thay đổi phá vỡ tương thích ngược (làm code client cũ bị lỗi nếu không sửa)',
        exampleEn: 'Renaming an API field without a fallback introduces breaking changes.',
        exampleVi: 'Đổi tên trường API mà không có phương án dự phòng sẽ gây lỗi tương thích ngược.',
        memoryTip: 'Thường xuất hiện trong Changelog trước chữ "MAJOR release (2.0.0)".'
      },
      {
        term: 'distributed systems',
        phonetic: '/dɪˈstrɪbjuːtɪd ˈsɪstəmz/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'hệ thống phân tán (nhiều máy chủ/node phối hợp qua mạng)',
        exampleEn: 'Partial failures are normal in distributed systems.',
        exampleVi: 'Lỗi cục bộ ở một vài nút mạng là chuyện bình thường trong hệ thống phân tán.',
        memoryTip: 'dis-TRI-bu-ted (nhấn âm 2): chia tải ra nhiều nơi.'
      }
    ],
    questions: [
      {
        prompt: 'Why can a timeout during payment lead to a double charge?',
        options: [
          'The server may have already completed the request before the client retried',
          'The client database automatically multiplies orders by two',
          'HTTP 429 turns every POST request into two transactions',
          'UUID headers expire after 24 milliseconds'
        ],
        correctAnswer: 'The server may have already completed the request before the client retried',
        explanationVi:
          'Trong đoạn 1: timeout xảy ra sau khi server đã xử lý xong; nếu client retry mà không có Idempotency-Key thì server sẽ xử lý thêm một lần nữa.'
      },
      {
        prompt: 'What does "MUST" mean in an API specification?',
        options: [
          'It is a strict requirement for clients to follow',
          'It is an optional performance tip',
          'It is deprecated and will be removed in v3',
          'It applies only to GET requests'
        ],
        correctAnswer: 'It is a strict requirement for clients to follow',
        explanationVi:
          'Theo chuẩn RFC 2119 trong tài liệu kỹ thuật, từ viết hoa MUST mang nghĩa bắt buộc tuyệt đối.'
      },
      {
        prompt: 'If a client sends requests too fast and hits the limit, what should it expect?',
        options: [
          'HTTP 429 along with a Retry-After header',
          'HTTP 200 with an empty payload',
          'Automatic upgrade to API v3',
          'Immediate deletion of legacyToken'
        ],
        correctAnswer: 'HTTP 429 along with a Retry-After header',
        explanationVi:
          'Đoạn 3 nêu rõ: khi vượt quota, API gateway trả về mã HTTP 429 kèm header Retry-After để client biết thời gian chờ trước khi gọi lại.'
      },
      {
        prompt: 'What does "legacyToken is deprecated" tell developers?',
        options: [
          'It still exists for now, but you should migrate soon before v3 removes it',
          'It was never implemented on the server',
          'It is the fastest authentication method in v3',
          'It works only with cached responses'
        ],
        correctAnswer: 'It still exists for now, but you should migrate soon before v3 removes it',
        explanationVi:
          '"Deprecated" nghĩa là không còn được khuyến khích dùng và sẽ bị gỡ ở phiên bản lớn tiếp theo (v3).'
      }
    ]
  },
  {
    slug: 'git-pr-review-guidelines',
    titleEn: 'Pull Request & Code Review Engineering Guide',
    titleVi: 'Quy chuẩn tạo Pull Request & Review Code chuyên nghiệp',
    domain: 'Git & Agile',
    docType: 'PR Review',
    level: 'A2-B1',
    estimatedMinutes: 5,
    sortOrder: 2,
    summaryVi:
      'Tài liệu nội bộ team Dev về cách viết Pull Request nhỏ gọn, đọc hiểu thuật ngữ "nit", "blocker", "LGTM" và viết nhận xét code review lịch sự, mang tính xây dựng.',
    readingStrategyVi:
      'Trong môi trường Agile quốc tế, đọc comment PR cần phân biệt rõ mức độ ưu tiên: "blocker" (bắt buộc sửa mới được merge) vs "nit" (góp ý nhỏ về style, không chặn merge).',
    paragraphs: [
      {
        id: 'p1',
        headingEn: '1. Keep Pull Requests Small and Focused',
        en: 'Before opening a pull request, make sure your branch resolves only one ticket or bug. Large PRs with unrelated refactoring slow down code review and easily hide subtle edge cases.',
        vi: 'Trước khi mở Pull Request, hãy đảm bảo nhánh code của bạn chỉ giải quyết đúng một ticket hoặc lỗi. Những PR khổng lồ trộn lẫn việc tái cấu trúc không liên quan sẽ làm chậm quá trình review và dễ che giấu các tình huống biên tinh vi.',
        highlightTerms: ['pull request', 'refactoring', 'edge cases'],
        grammarNoteVi:
          'Mệnh lệnh thức chuyên nghiệp trong guide: "Before + V-ing, make sure..." = Trước khi làm A, hãy chắc chắn B.'
      },
      {
        id: 'p2',
        headingEn: '2. Distinguishing Blockers from Nits',
        en: 'Reviewers should tag minor style suggestions with "nit:" so the author knows they are optional. By contrast, a security flaw or memory leak is a hard blocker that must be fixed prior to merge.',
        vi: 'Người review nên gắn nhãn "nit:" cho các góp ý nhỏ về trình bày code để tác giả biết đây là phần tùy chọn. Ngược lại, lỗ hổng bảo mật hoặc rò rỉ bộ nhớ là điểm chặn cứng (blocker) bắt buộc phải sửa trước khi gộp nhánh.',
        codeSnippet: `// Example PR Review Comment:
[blocker] This SQL string interpolation allows SQL injection. Please use parameterized queries.
[nit] Consider renaming 'arr2' to 'activeUsers' for readability.`,
        highlightTerms: ['blocker', 'memory leak', 'merge'],
        grammarNoteVi:
          '"By contrast" = Ngược lại (dùng để đối chiếu 2 vế rõ rệt); "prior to merge" = trước khi merge (trang trọng hơn before).'
      },
      {
        id: 'p3',
        headingEn: '3. Handling Merge Conflicts & CI Checks',
        en: 'Never force-push to a shared main branch. If your feature branch falls behind, rebase onto main locally, resolve any merge conflicts, and wait for the CI pipeline to turn green.',
        vi: 'Tuyệt đối không dùng lệnh ghi đè lịch sử (force-push) lên nhánh main dùng chung. Nếu nhánh tính năng của bạn bị tụt lại phía sau, hãy rebase lên main ở máy cá nhân, xử lý xung đột gộp nhánh và đợi luồng CI báo xanh.',
        highlightTerms: ['rebase', 'merge conflicts', 'pipeline'],
        grammarNoteVi:
          '"fall behind" = bị tụt lại (nhiều commit mới đã được merge lên main trong lúc bạn code nhánh riêng).'
      },
      {
        id: 'p4',
        headingEn: '4. Resolving Conversations & LGTM',
        en: 'Always reply politely when you commit a fix. Once every thread is resolved and automated tests pass, the reviewer leaves an "LGTM" approval to unblock deployment.',
        vi: 'Hãy luôn phản hồi lịch sự khi bạn commit bản sửa lỗi. Một khi mọi luồng trao đổi đã được giải quyết xong và test tự động đạt chuẩn, người review sẽ để lại chấp thuận "LGTM" để mở khóa bước triển khai.',
        highlightTerms: ['commit', 'resolve', 'LGTM'],
        grammarNoteVi:
          '"Once + Mệnh đề hoàn thành/hiện tại, Mệnh đề chính" = Một khi điều kiện X đã xong, việc Y sẽ diễn ra.'
      }
    ],
    terms: [
      {
        term: 'refactoring',
        phonetic: '/ˌriːˈfæktərɪŋ/',
        partOfSpeech: 'noun',
        meaningVi: 'tái cấu trúc code cho sạch và dễ bảo trì hơn mà không đổi hành vi bên ngoài',
        exampleEn: 'Let us save CSS refactoring for a separate PR.',
        exampleVi: 'Tụi mình để phần tái cấu trúc CSS sang một PR riêng nhé.',
        memoryTip: 're-FAC-to-ring: sắp xếp lại cấu trúc bên trong.'
      },
      {
        term: 'edge cases',
        phonetic: '/ˈedʒ keɪsɪz/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'các tình huống biên / ngoại lệ hiếm gặp (input rỗng, số âm, mạng rớt giữa chừng)',
        exampleEn: 'Unit tests must cover edge cases like null payloads and leap years.',
        exampleVi: 'Unit test cần bao phủ các tình huống biên như payload rỗng và năm nhuận.',
        memoryTip: 'Edge = rìa/biên giới → trường hợp nằm ngoài luồng chạy bình thường.'
      },
      {
        term: 'blocker',
        phonetic: '/ˈblɒkər/',
        partOfSpeech: 'noun',
        meaningVi: 'vấn đề nghiêm trọng làm chặn tiến độ (không thể merge/release nếu chưa sửa)',
        exampleEn: 'The login crash on Safari is a release blocker.',
        exampleVi: 'Lỗi sập trang đăng nhập trên Safari là điểm chặn không cho phát hành.',
        memoryTip: 'Block + -er: thứ ngáng đường không cho đi tiếp.'
      },
      {
        term: 'memory leak',
        phonetic: '/ˈmeməri liːk/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'rò rỉ bộ nhớ (vùng nhớ RAM cấp phát xong không được giải phóng)',
        exampleEn: 'Unclosed event listeners in useEffect often cause a memory leak.',
        exampleVi: 'Các listener không được dọn dẹp trong useEffect thường gây rò rỉ bộ nhớ.',
        memoryTip: 'Leak = rò rỉ nước → RAM bị rò rỉ tăng dần tới khi crash.'
      },
      {
        term: 'rebase',
        phonetic: '/ˌriːˈbeɪs/',
        partOfSpeech: 'verb / noun',
        meaningVi: 'dời gốc nhánh hiện tại lên đầu commit mới nhất của nhánh khác (giữ lịch sử Git thẳng hàng)',
        exampleEn: 'Please rebase your branch onto main before requesting another review.',
        exampleVi: 'Vui lòng rebase nhánh của bạn lên main trước khi yêu cầu review lại.',
        memoryTip: 're- (lại) + base (nền/gốc) → đặt lại nền mới cho nhánh.'
      },
      {
        term: 'pipeline',
        phonetic: '/ˈpaɪplaɪn/',
        partOfSpeech: 'noun',
        meaningVi: 'luồng tự động hóa (CI/CD: build → test → lint → deploy)',
        falseFriendNoteVi: 'Ngoài đời: đường ống dẫn dầu/nước. Trong IT: dây chuyền chạy các bước build/test/deploy liên hoàn.',
        exampleEn: 'The CI pipeline failed at the linting stage.',
        exampleVi: 'Luồng CI bị lỗi ngay tại bước kiểm tra quy chuẩn code (linting).',
        memoryTip: 'PIPE-line (nhấn âm 1): đường ống quy trình tự động.'
      },
      {
        term: 'commit',
        phonetic: '/kəˈmɪt/',
        partOfSpeech: 'verb / noun',
        meaningVi: 'lưu một bản chụp thay đổi code vào lịch sử Git (hoặc xác nhận transaction DB)',
        falseFriendNoteVi: 'Ngoài đời: "commit a crime" = phạm tội, "commit to" = cam kết. Trong Git: đóng dấu xác nhận lưu snapshot thay đổi.',
        exampleEn: 'Write clear commit messages describing why the change was needed.',
        exampleVi: 'Hãy viết mô tả commit rõ ràng giải thích lý do cần thay đổi này.',
        memoryTip: 'Động từ nhấn âm 2: com-MIT.'
      },
      {
        term: 'LGTM',
        phonetic: '/ˌel dʒiː tiː ˈem/',
        partOfSpeech: 'abbreviation',
        meaningVi: 'Looks Good To Me (Tôi thấy ổn rồi — ký hiệu đồng ý cho phép merge PR)',
        exampleEn: 'Thanks for fixing the edge case — LGTM!',
        exampleVi: 'Cảm ơn bạn đã sửa tình huống biên nhé — tôi duyệt (LGTM)!',
        memoryTip: 'Viết tắt kinh điển trên GitHub/GitLab khi review code.'
      }
    ],
    questions: [
      {
        prompt: 'Why should developers avoid huge Pull Requests that mix bug fixes with refactoring?',
        options: [
          'They slow down review and can hide subtle bugs in edge cases',
          'Git refuses to create commits larger than 10 lines',
          'Reviewers are not allowed to write "LGTM" on refactoring',
          'Large PRs automatically force-push to main'
        ],
        correctAnswer: 'They slow down review and can hide subtle bugs in edge cases',
        explanationVi:
          'PR quá lớn và trộn nhiều việc khiến người review khó tập trung và dễ bỏ sót bug ẩn trong các tình huống biên.'
      },
      {
        prompt: 'When you see "[nit]" on a PR comment, what does it mean?',
        options: [
          'A minor optional suggestion that does not block merging',
          'A critical SQL injection security blocker',
          'The CI pipeline has crashed completely',
          'You must delete your branch immediately'
        ],
        correctAnswer: 'A minor optional suggestion that does not block merging',
        explanationVi:
          '"nit" (nitpick) là góp ý nhỏ mang tính hoàn thiện code/đặt tên, thường không chặn merge.'
      },
      {
        prompt: 'What is a "hard blocker" in a code review?',
        options: [
          'A serious bug like a security flaw or memory leak that must be fixed before merge',
          'A request to add a blank line at the end of a file',
          'Changing variable names purely for personal taste',
          'Waiting for a colleague to say "Looks Good To Me"'
        ],
        correctAnswer: 'A serious bug like a security flaw or memory leak that must be fixed before merge',
        explanationVi:
          'Đoạn 2 chỉ rõ: lỗ hổng bảo mật hoặc rò rỉ bộ nhớ là blocker bắt buộc sửa trước khi merge.'
      },
      {
        prompt: 'What should you do if your feature branch falls behind the shared main branch?',
        options: [
          'Rebase locally onto main, fix merge conflicts, and wait for CI to pass',
          'Run git push --force directly onto main',
          'Ignore merge conflicts and ship the old code',
          'Rename all branches to "LGTM"'
        ],
        correctAnswer: 'Rebase locally onto main, fix merge conflicts, and wait for CI to pass',
        explanationVi:
          'Quy chuẩn ở đoạn 3: không force-push lên main dùng chung, mà rebase ở local, xử lý conflict và đợi CI xanh.'
      }
    ]
  },
  {
    slug: 'incident-postmortem-502-gateway',
    titleEn: 'Production Incident Postmortem: Resolving HTTP 502 Spikes',
    titleVi: 'Báo cáo sau sự cố Production (Postmortem): Xử lý lỗi 502 Bad Gateway',
    domain: 'DevOps & Cloud',
    docType: 'Postmortem',
    level: 'B1-B2',
    estimatedMinutes: 7,
    sortOrder: 3,
    summaryVi:
      'Đọc mẫu báo cáo sự cố hệ thống thực tế (Root Cause Analysis) về lỗi sập 502 trên Reverse Proxy, tìm nút cổ chai (bottleneck), rollback bản phát hành và đề xuất Action Items không đổ lỗi cá nhân.',
    readingStrategyVi:
      'Báo cáo Postmortem chuẩn (Blameless Postmortem) luôn đi theo 4 phần cố định: Impact (ảnh hưởng) → Timeline (dòng thời gian) → Root Cause (nguyên nhân gốc rễ) → Action Items (hành động phòng ngừa).',
    paragraphs: [
      {
        id: 'p1',
        headingEn: '1. Executive Summary & Customer Impact',
        en: 'Between 14:12 and 14:29 UTC, 35% of checkout requests failed with HTTP 502 Bad Gateway errors. The outage lasted 17 minutes before traffic stabilized following an immediate rollback.',
        vi: 'Từ 14:12 đến 14:29 giờ UTC, 35% lượt gọi thanh toán bị lỗi HTTP 502 Bad Gateway. Sự cố gián đoạn kéo dài 17 phút trước khi lưu lượng ổn định trở lại ngay sau khi khôi phục phiên bản cũ (rollback).',
        highlightTerms: ['outage', 'rollback'],
        grammarNoteVi:
          'Thì Quá khứ đơn (failed, lasted, stabilized) được dùng xuyên suốt phần mô tả sự cố đã xảy ra.'
      },
      {
        id: 'p2',
        headingEn: '2. Root Cause Analysis (RCA)',
        en: 'Monitoring traces pinpointed a bottleneck in the connection pool between the reverse proxy and Node.js worker processes. A recent deploy introduced an unindexed query that increased p99 latency from 45ms to 8.2s, starving downstream threads.',
        vi: 'Dữ liệu trace giám sát đã chỉ trúng một điểm nghẽn cổ chai ở nhóm kết nối giữa reverse proxy và các tiến trình Node.js. Một bản deploy mới đã đưa vào câu truy vấn thiếu index khiến độ trễ p99 vọt từ 45ms lên 8,2 giây, làm cạn kiệt các luồng xử lý phía sau.',
        codeSnippet: `[14:15:02] ERROR proxy: upstream timed out (110: Connection timed out)
[14:15:04] WARN  api-worker: SQL pool exhausted (waiting=120, active=10/10)`,
        highlightTerms: ['bottleneck', 'latency', 'threads'],
        grammarNoteVi:
          '"pinpoint" = xác định chính xác đến từng milimet; "increased X from A to B" = làm X tăng từ mốc A lên B.'
      },
      {
        id: 'p3',
        headingEn: '3. Detection & Mitigation',
        en: 'On-call engineers received an alert within two minutes of the anomaly. Once logs confirmed the upstream worker exhaustion, the team rolled back the container image rather than hotfixing in production.',
        vi: 'Kỹ sư trực sự cố nhận được cảnh báo chỉ sau 2 phút kể từ khi có bất thường. Ngay khi log xác nhận worker phía sau bị cạn tài nguyên, cả nhóm đã lùi phiên bản container về bản cũ thay vì vá nóng trực tiếp trên môi trường thật.',
        highlightTerms: ['on-call', 'hotfix', 'container'],
        grammarNoteVi:
          '"within two minutes of + N" = trong vòng 2 phút kể từ khi...; "rather than + V-ing" = thay vì...'
      },
      {
        id: 'p4',
        headingEn: '4. Action Items & Guardrails',
        en: 'To eliminate single points of failure, we will configure automated health checks, enforce query latency budgets in staging, and implement a circuit breaker around non-critical downstream services.',
        vi: 'Để loại bỏ các điểm lỗi đơn lẻ, chúng tôi sẽ cấu hình kiểm tra sức khỏe tự động, áp đặt ngưỡng thời gian truy vấn ngay trên môi trường staging và bổ sung cầu dao ngắt mạch (circuit breaker) cho các dịch vụ phụ trợ.',
        highlightTerms: ['staging', 'circuit breaker'],
        grammarNoteVi:
          '"To + V nguyên thể, we will..." nêu rõ cam kết hành động khắc phục trong tương lai.'
      }
    ],
    terms: [
      {
        term: 'outage',
        phonetic: '/ˈaʊtɪdʒ/',
        partOfSpeech: 'noun',
        meaningVi: 'sự cố sập hệ thống / gián đoạn dịch vụ (tương tự downtime)',
        exampleEn: 'Redundant servers help prevent a total service outage.',
        exampleVi: 'Các máy chủ dự phòng giúp ngăn ngừa sự cố sập toàn bộ dịch vụ.',
        memoryTip: 'OUT-age (nhấn âm 1): dịch vụ bị "out" ngừng hoạt động.'
      },
      {
        term: 'rollback',
        phonetic: '/ˈrəʊlbæk/',
        partOfSpeech: 'noun / verb',
        meaningVi: 'quay ngược phiên bản / khôi phục hệ thống về trạng thái ổn định trước khi lỗi',
        exampleEn: 'Performing an immediate rollback restored service within three minutes.',
        exampleVi: 'Thực hiện rollback ngay lập tức giúp khôi phục dịch vụ trong 3 phút.',
        memoryTip: 'Cuộn ngược ("roll back") về bản chạy ngon trước đó.'
      },
      {
        term: 'bottleneck',
        phonetic: '/ˈbɒtlnek/',
        partOfSpeech: 'noun',
        meaningVi: 'điểm nghẽn cổ chai (nút chậm nhất làm tắc toàn bộ hệ thống)',
        exampleEn: 'Disk I/O became the main bottleneck during bulk data imports.',
        exampleVi: 'Tốc độ đọc/ghi ổ đĩa trở thành điểm nghẽn chính khi nạp dữ liệu lớn.',
        memoryTip: 'Bottle (cái chai) + neck (cổ chai) → cổ chai nhỏ khiến nước chảy chậm.'
      },
      {
        term: 'latency',
        phonetic: '/ˈleɪtənsi/',
        partOfSpeech: 'noun',
        meaningVi: 'độ trễ (thời gian từ lúc gửi request tới lúc bắt đầu nhận phản hồi)',
        falseFriendNoteVi: 'Hay nhầm với "throughput" (lưu lượng/số request mỗi giây). Latency đo THỜI GIAN chờ (ms); Throughput đo SỐ LƯỢNG.',
        exampleEn: 'Edge caching reduced p99 latency under 100 milliseconds.',
        exampleVi: 'Lưu đệm tại biên giúp giảm độ trễ p99 xuống dưới 100 mili-giây.',
        memoryTip: 'LA-ten-cy (nhấn âm 1): mức độ "trễ" (late).'
      },
      {
        term: 'threads',
        phonetic: '/θredz/',
        partOfSpeech: 'noun',
        meaningVi: 'luồng xử lý song song trong CPU / tiến trình phần mềm',
        falseFriendNoteVi: 'Ngoài đời: sợi chỉ khâu áo. Trong IT: luồng thực thi (hoặc chuỗi bình luận chat/forum).',
        exampleEn: 'Blocking the main thread freezes the entire user interface.',
        exampleVi: 'Làm nghẽn luồng chính sẽ khiến toàn bộ giao diện người dùng bị đơ.',
        memoryTip: 'Phát âm âm /θ/ (đặt đầu lưỡi giữa hai hàm răng): /θred/.'
      },
      {
        term: 'on-call',
        phonetic: '/ˌɒn ˈkɔːl/',
        partOfSpeech: 'adjective',
        meaningVi: 'trực chiến sự cố (sẵn sàng nhận cảnh báo và xử lý lỗi production 24/7 theo ca)',
        exampleEn: 'Who is on-call this weekend if the payment worker restarts?',
        exampleVi: 'Cuối tuần này ai trực sự cố nếu worker thanh toán bị khởi động lại?',
        memoryTip: 'On + call: hễ có cuộc gọi cảnh báo là có mặt.'
      },
      {
        term: 'staging',
        phonetic: '/ˈsteɪdʒɪŋ/',
        partOfSpeech: 'noun',
        meaningVi: 'môi trường tiền kiểm thử (bản sao giống hệt Production để test lần cuối trước khi lên thật)',
        exampleEn: 'Verify the IIS deploy script on staging before rolling out to users.',
        exampleVi: 'Hãy kiểm tra script deploy IIS trên staging trước khi phát hành cho người dùng.',
        memoryTip: 'STA-ging: "lên sân khấu thử" trước giờ diễn thật (production).'
      },
      {
        term: 'circuit breaker',
        phonetic: '/ˈsɜːrkɪt ˈbreɪkər/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'mẫu thiết kế ngắt mạch tự động (ngừng gọi service đang chết để tránh sập dây chuyền)',
        exampleEn: 'A circuit breaker protects your API when a third-party gateway slows down.',
        exampleVi: 'Circuit breaker bảo vệ API của bạn khi cổng bên thứ ba bị chậm.',
        memoryTip: 'Giống cầu dao chống quá tải điện trong nhà — lỗi nhiều tự ngắt.'
      }
    ],
    questions: [
      {
        prompt: 'What actually caused the HTTP 502 Bad Gateway errors during the outage?',
        options: [
          'An unindexed SQL query spiked p99 latency and exhausted database/worker connections',
          'Users entered invalid credit card numbers at checkout',
          'The UTC clock jumped ahead by 17 minutes',
          'The circuit breaker deleted the staging environment'
        ],
        correctAnswer: 'An unindexed SQL query spiked p99 latency and exhausted database/worker connections',
        explanationVi:
          'Phần RCA giải thích: câu query thiếu index làm p99 latency tăng lên 8.2s, làm cạn kiệt pool kết nối khiến reverse proxy không kết nối được và trả về 502.'
      },
      {
        prompt: 'How did the on-call team restore service quickly?',
        options: [
          'They rolled back to the previous working container image',
          'They edited code directly on production via SSH',
          'They waited 24 hours for the cache to expire',
          'They turned off monitoring alerts'
        ],
        correctAnswer: 'They rolled back to the previous working container image',
        explanationVi:
          'Đoạn 3: team chọn rollback container image thay vì hotfix trực tiếp trên production.'
      },
      {
        prompt: 'What is the difference between "latency" and "throughput"?',
        options: [
          'Latency measures response time (e.g., ms), while throughput measures requests handled per second',
          'Latency is only for SQL Server, throughput is only for Node.js',
          'They have the exact same meaning',
          'Latency means total downtime in hours'
        ],
        correctAnswer: 'Latency measures response time (e.g., ms), while throughput measures requests handled per second',
        explanationVi:
          'Latency là độ trễ thời gian cho 1 request (ms), còn throughput là thông lượng số request xử lý trong 1 giây.'
      },
      {
        prompt: 'What is the purpose of a "circuit breaker" mentioned in Action Items?',
        options: [
          'To stop calling failing downstream services so failures do not cascade',
          'To speed up SQL Server disk formatting',
          'To let developers force-push to main without CI',
          'To send marketing emails during an outage'
        ],
        correctAnswer: 'To stop calling failing downstream services so failures do not cascade',
        explanationVi:
          'Circuit breaker giúp tự động ngắt kết nối tạm thời khi service phụ trợ bị treo/chậm để bảo vệ toàn hệ thống.'
      }
    ]
  },
  {
    slug: 'sql-indexing-query-optimization',
    titleEn: 'SQL Query Optimization & Composite Indexing',
    titleVi: 'Tối ưu truy vấn SQL & Đánh chỉ mục kết hợp (Composite Index)',
    domain: 'Database & SQL',
    docType: 'Tech Guide',
    level: 'B1-B2',
    estimatedMinutes: 7,
    sortOrder: 4,
    summaryVi:
      'Hướng dẫn đọc hiểu tài liệu tối ưu cơ sở dữ liệu quan hệ (SQL Server / PostgreSQL): tránh Full Table Scan, áp dụng Composite Index đúng thứ tự cột và chống lỗi N+1 Query.',
    readingStrategyVi:
      'Khi đọc tài liệu Database, hãy tìm 2 dấu hiệu hiệu năng đối lập: "Table Scan" (chậm — đọc từng dòng) vs "Index Seek" (nhanh — nhảy thẳng tới dữ liệu).',
    paragraphs: [
      {
        id: 'p1',
        headingEn: '1. Why Full Table Scans Hurt Performance',
        en: 'When a SELECT query filters on a non-indexed column, the database engine must perform a full table scan. Reading millions of rows sequentially drives up CPU usage and causes lock contention on busy tables.',
        vi: 'Khi một câu lệnh SELECT lọc trên cột chưa đánh index, bộ máy cơ sở dữ liệu buộc phải quét toàn bộ bảng. Việc đọc tuần tự hàng triệu dòng đẩy mức dùng CPU lên cao và gây xung đột khóa dữ liệu trên các bảng đang bận.',
        highlightTerms: ['table scan', 'lock contention'],
        grammarNoteVi:
          'Cụm "drive up X" = đẩy mức X tăng vọt lên cao (rất hay dùng trong tài liệu giám sát hiệu năng).'
      },
      {
        id: 'p2',
        headingEn: '2. Designing Leftmost Composite Indexes',
        en: 'A composite index on (UserId, NextReviewAt) follows the leftmost prefix rule: queries filtering on UserId alone benefit from an index seek, whereas queries filtering only on NextReviewAt cannot use it efficiently.',
        vi: 'Một chỉ mục kết hợp trên (UserId, NextReviewAt) tuân theo quy tắc tiền tố trái nhất: truy vấn chỉ lọc theo UserId vẫn tận dụng được tìm kiếm index nhanh, trong khi truy vấn chỉ lọc theo NextReviewAt thì không dùng hiệu quả được.',
        codeSnippet: `CREATE NONCLUSTERED INDEX IX_Flashcards_User_Due
ON dbo.Flashcards (DeckId, NextReviewAt)
INCLUDE (Term, MeaningVi);`,
        highlightTerms: ['composite index', 'index seek'],
        grammarNoteVi:
          'Từ nối "whereas" = trong khi đó (so sánh hai trường hợp trái ngược nhau trong cùng một câu kỹ thuật).'
      },
      {
        id: 'p3',
        headingEn: '3. Eliminating the N+1 Query Problem',
        en: 'Fetching a list of 50 decks in one query and then looping to query cards per deck triggers 51 round trips. Always batch related records using a JOIN or an IN clause to prevent N+1 overhead.',
        vi: 'Lấy danh sách 50 bộ thẻ trong 1 truy vấn rồi chạy vòng lặp query thẻ của từng bộ sẽ tạo ra tới 51 lượt khứ hồi mạng. Hãy luôn gộp các bản ghi liên quan bằng JOIN hoặc mệnh đề IN để tránh chi phí phụ N+1.',
        highlightTerms: ['round trips', 'N+1 overhead'],
        grammarNoteVi:
          'Mệnh lệnh thức khuyên giải kỹ thuật: "Always batch..." = Hãy luôn gộp lô thay vì gọi lẻ tẻ.'
      },
      {
        id: 'p4',
        headingEn: '4. Read-Heavy vs Write-Heavy Trade-offs',
        en: 'Remember that indexes are not free: every INSERT or UPDATE must also update the B-tree structure. Over-indexing write-heavy logging tables degrades throughput noticeably.',
        vi: 'Hãy nhớ rằng index không hề miễn phí: mọi lệnh INSERT hoặc UPDATE đều phải cập nhật luôn cả cấu trúc cây B-tree. Đánh quá nhiều index lên các bảng ghi log có tần suất ghi cao sẽ làm giảm thông lượng đáng kể.',
        highlightTerms: ['trade-off', 'throughput'],
        grammarNoteVi:
          '"Over- + V-ing" (Over-indexing) mang nghĩa làm quá đà một việc gì đó gây phản tác dụng.'
      }
    ],
    terms: [
      {
        term: 'table scan',
        phonetic: '/ˈteɪbl skæn/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'quét toàn bộ bảng (đọc lần lượt từng dòng từ đầu tới cuối vì thiếu index)',
        exampleEn: 'Adding an index on Email turned the table scan into a 2ms seek.',
        exampleVi: 'Thêm index lên cột Email đã biến quét toàn bảng thành tìm kiếm 2ms.',
        memoryTip: 'Scan = rà từng trang; Seek = lật đúng mục lục.'
      },
      {
        term: 'lock contention',
        phonetic: '/lɒk kənˈtenʃən/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'xung đột tranh chấp khóa (nhiều truy vấn cùng chờ mở khóa một dòng/bảng dữ liệu)',
        exampleEn: 'Long-running transactions increase lock contention during peak hours.',
        exampleVi: 'Các transaction chạy quá lâu làm tăng tranh chấp khóa vào giờ cao điểm.',
        memoryTip: 'con-TEN-tion (nhấn âm 2, đuôi -tion): sự tranh giành nhau.'
      },
      {
        term: 'composite index',
        phonetic: '/kəmˈpɒzɪt ˈɪndeks/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'chỉ mục kết hợp nhiều cột (thứ tự cột quyết định tốc độ lọc)',
        exampleEn: 'Put high-selectivity equality columns first in a composite index.',
        exampleVi: 'Hãy đặt cột lọc dấu bằng có độ phân biệt cao lên đầu composite index.',
        memoryTip: 'com-PO-site: ghép nhiều thành phần tạo thành một khối.'
      },
      {
        term: 'index seek',
        phonetic: '/ˈɪndeks siːk/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'tìm kiếm trực tiếp qua cây B-tree của index (tốc độ tối ưu O(log n))',
        exampleEn: 'Execution plans showing Index Seek mean your WHERE clause uses the index properly.',
        exampleVi: 'Kế hoạch thực thi hiện Index Seek nghĩa là điều kiện WHERE đã dùng đúng index.',
        memoryTip: 'Seek = nhảy thẳng tới đích; nhanh hơn rất nhiều so với Scan.'
      },
      {
        term: 'round trips',
        phonetic: '/ˈraʊnd trɪps/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'lượt khứ hồi mạng (App gửi query tới DB rồi đợi DB trả kết quả về)',
        exampleEn: 'Reducing network round trips is crucial when the app and database sit on separate hosts.',
        exampleVi: 'Giảm số lượt khứ hồi mạng rất quan trọng khi app và DB nằm ở hai máy khác nhau.',
        memoryTip: 'Round trip = chuyến đi - về khứ hồi.'
      },
      {
        term: 'N+1 overhead',
        phonetic: '/ˌen plʌs ˈwʌn ˈəʊvərhed/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'chi phí dư thừa do lỗi N+1 query (1 query lấy danh sách + N query con trong vòng lặp)',
        exampleEn: 'Eager loading eliminates N+1 overhead when rendering nested comments.',
        exampleVi: 'Tải kèm dữ liệu (eager loading) giúp xóa bỏ lỗi N+1 khi hiển thị bình luận lồng nhau.',
        memoryTip: 'Overhead = chi phí vận hành phát sinh ngoài phần việc chính.'
      },
      {
        term: 'throughput',
        phonetic: '/ˈθruːpʊt/',
        partOfSpeech: 'noun',
        meaningVi: 'thông lượng (số giao dịch/request xử lý thành công trong một đơn vị thời gian)',
        exampleEn: 'Batching inserts doubled our write throughput.',
        exampleVi: 'Gộp các lệnh chèn dữ liệu giúp tăng gấp đôi thông lượng ghi.',
        memoryTip: 'THROUGH-put: lượng dữ liệu đi "xuyên qua" hệ thống mỗi giây.'
      },
      {
        term: 'trade-off',
        phonetic: '/ˈtreɪd ɒf/',
        partOfSpeech: 'noun',
        meaningVi: 'sự đánh đổi (được lợi điểm này như tốc độ đọc thì chấp nhận nhược điểm kia như tốn RAM/ghi chậm)',
        exampleEn: 'Every architecture choice involves a clear trade-off between speed and cost.',
        exampleVi: 'Mọi lựa chọn kiến trúc đều kéo theo sự đánh đổi rõ ràng giữa tốc độ và chi phí.',
        memoryTip: 'Từ vàng trong System Design & phỏng vấn Senior.'
      }
    ],
    questions: [
      {
        prompt: 'Why cannot a query filtering ONLY on NextReviewAt efficiently use an index defined on (UserId, NextReviewAt)?',
        options: [
          'Because composite indexes follow the leftmost prefix rule starting with UserId',
          'Because NextReviewAt is a date column',
          'Because SQL Server blocks nonclustered indexes on two columns',
          'Because it triggers an automatic table rollback'
        ],
        correctAnswer: 'Because composite indexes follow the leftmost prefix rule starting with UserId',
        explanationVi:
          'Đoạn 2 giải thích quy tắc tiền tố trái nhất (leftmost prefix rule): phải lọc cột đầu tiên là UserId trước thì mới seek hiệu quả trên cây index.'
      },
      {
        prompt: 'What causes the N+1 query problem?',
        options: [
          'Running 1 query for parent rows and then executing a separate query inside a loop for each row',
          'Adding more than one index to a logging table',
          'Using JOIN instead of IN clauses',
          'Sorting rows in descending order'
        ],
        correctAnswer: 'Running 1 query for parent rows and then executing a separate query inside a loop for each row',
        explanationVi:
          'Lấy 50 deck (1 query) + lặp 50 lần để lấy card từng deck (N query) tạo thành 51 round trips.'
      },
      {
        prompt: 'What is the trade-off of adding too many indexes to a write-heavy table?',
        options: [
          'Every INSERT or UPDATE slows down because each index B-tree must also be updated',
          'SELECT queries will stop returning rows',
          'The database automatically deletes the N+1 queries',
          'Table scans become faster than index seeks'
        ],
        correctAnswer: 'Every INSERT or UPDATE slows down because each index B-tree must also be updated',
        explanationVi:
          'Đoạn 4: mỗi lần INSERT/UPDATE phải cập nhật toàn bộ các cây B-tree của index nên over-indexing làm giảm write throughput.'
      },
      {
        prompt: 'In performance docs, which operation is generally MUCH faster for finding a few matching rows?',
        options: ['Index Seek', 'Full Table Scan', 'Lock Contention', 'Network Round Trip'],
        correctAnswer: 'Index Seek',
        explanationVi:
          'Index Seek nhảy thẳng tới nhánh dữ liệu phù hợp trong B-tree thay vì quét từng dòng của cả bảng.'
      }
    ]
  },
  {
    slug: 'oauth2-jwt-security-guide',
    titleEn: 'JWT Authentication & Refresh Token Rotation Security',
    titleVi: 'Bảo mật xác thực JWT & Xoay vòng Refresh Token',
    domain: 'Security & Testing',
    docType: 'Security RFC',
    level: 'B2',
    estimatedMinutes: 8,
    sortOrder: 5,
    summaryVi:
      'Tài liệu bảo mật Web giải thích nguyên lý Stateless Access Token vs Refresh Token Rotation, phòng chống XSS/CSRF bằng HttpOnly Cookies và cách thu hồi phiên khi phát hiện lộ token.',
    readingStrategyVi:
      'Khi đọc Security Spec: luôn chú ý 2 câu hỏi cốt lõi — "Kẻ tấn công đánh cắp thứ gì?" (Threat vector) và "Nếu bị lộ thì thu hồi bằng cách nào?" (Revocation/Mitigation).',
    paragraphs: [
      {
        id: 'p1',
        headingEn: '1. Short-Lived Stateless Access Tokens',
        en: 'JSON Web Tokens (JWTs) allow backend services to verify user identity without querying the database on every request. However, because a stateless token cannot be easily invalidated before expiration, its lifetime must remain short (e.g., 15 minutes).',
        vi: 'JWT cho phép dịch vụ backend xác minh danh tính người dùng mà không cần truy vấn cơ sở dữ liệu ở mỗi request. Tuy nhiên, vì token không trạng thái rất khó vô hiệu hóa trước khi hết hạn, thời gian sống của nó bắt buộc phải ngắn (ví dụ 15 phút).',
        highlightTerms: ['stateless', 'invalidated'],
        grammarNoteVi:
          '"However, because..." mở đầu phần đánh đổi (nhược điểm của stateless token dẫn tới giải pháp giữ thời hạn ngắn).'
      },
      {
        id: 'p2',
        headingEn: '2. Storing Tokens Safely Against XSS',
        en: 'Never persist sensitive refresh tokens in localStorage, where malicious JavaScript injected via Cross-Site Scripting (XSS) can read them. Store refresh tokens inside HttpOnly, Secure, SameSite=Lax cookies instead.',
        vi: 'Không bao giờ lưu trữ refresh token nhạy cảm trong localStorage, nơi mã JavaScript độc hại chèn qua lỗ hổng XSS có thể đọc trộm được. Thay vào đó, hãy đặt refresh token bên trong cookie có cờ HttpOnly, Secure và SameSite=Lax.',
        codeSnippet: `Set-Cookie: refresh_token=eyJhbGci...; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/refresh`,
        highlightTerms: ['malicious', 'HttpOnly'],
        grammarNoteVi:
          'Mệnh đề quan hệ nơi chốn: "...in localStorage, where malicious JS ... can read them" — giải thích lý do kỹ thuật ngay sau danh từ.'
      },
      {
        id: 'p3',
        headingEn: '3. Refresh Token Rotation & Reuse Detection',
        en: 'With refresh token rotation, every time a client exchanges a refresh token for a new access token, the server issues a brand-new refresh token and revokes the previous one. If a stolen old token is ever replayed, the server detects reuse and revokes the entire token family.',
        vi: 'Với cơ chế xoay vòng refresh token, mỗi lần client đổi refresh token lấy access token mới, máy chủ sẽ cấp một refresh token hoàn toàn mới và thu hồi cái cũ. Nếu token cũ bị đánh cắp được gửi lại, máy chủ sẽ phát hiện tái sử dụng và hủy toàn bộ chuỗi phiên.',
        highlightTerms: ['revokes', 'reuse detection'],
        grammarNoteVi:
          'Câu điều kiện loại 0/1 kỹ thuật: "If a stolen old token is ever replayed, the server detects..." ("ever" tăng sắc thái cảnh giác bảo mật).'
      },
      {
        id: 'p4',
        headingEn: '4. Validating Signature & Claims Explicitly',
        en: 'Always whitelist the expected signing algorithm (such as RS256 or HS256) and reject tokens with "alg": "none". Never trust unverified claims inside a decoded JWT payload prior to signature verification.',
        vi: 'Luôn kiểm tra danh sách trắng thuật toán ký mong đợi (như RS256 hay HS256) và từ chối các token mang thuật toán "none". Không bao giờ tin vào các trường dữ liệu sau khi giải mã Base64 nếu chưa xác minh chữ ký số.',
        highlightTerms: ['whitelist', 'signature verification'],
        grammarNoteVi:
          '"prior to + V-ing / Noun" = trước khi làm gì đó (nguyên tắc thứ tự thực thi bắt buộc trong bảo mật).'
      }
    ],
    terms: [
      {
        term: 'stateless',
        phonetic: '/ˈsteɪtləs/',
        partOfSpeech: 'adjective',
        meaningVi: 'không lưu trạng thái phiên trên RAM máy chủ (mọi thông tin cần thiết đã ký sẵn trong token)',
        exampleEn: 'REST APIs remain stateless so any backend node can validate the token.',
        exampleVi: 'REST API giữ tính stateless để bất kỳ máy chủ nào cũng xác thực được token.',
        memoryTip: 'State (trạng thái) + -less (không có).'
      },
      {
        term: 'invalidated',
        phonetic: '/ɪnˈvælɪdeɪtɪd/',
        partOfSpeech: 'verb (past participle)',
        meaningVi: 'bị làm cho hết hiệu lực / vô hiệu hóa ngay lập tức',
        exampleEn: 'Session cookies can be invalidated instantly when a user clicks Log Out Everywhere.',
        exampleVi: 'Cookie phiên có thể bị vô hiệu hóa ngay khi người dùng bấm Đăng xuất khỏi mọi nơi.',
        memoryTip: 'in-VA-li-da-ted (nhấn âm 2): biến thành invalid (không hợp lệ).'
      },
      {
        term: 'malicious',
        phonetic: '/məˈlɪʃəs/',
        partOfSpeech: 'adjective',
        meaningVi: 'độc hại, có chủ ý tấn công / phá hoại hệ thống',
        exampleEn: 'Sanitize HTML inputs to prevent malicious script execution.',
        exampleVi: 'Hãy lọc sạch dữ liệu HTML đầu vào để chặn thực thi mã kịch bản độc hại.',
        memoryTip: 'ma-LI-cious (đuôi -ious nhấn ngay âm đứng trước: -LI-).'
      },
      {
        term: 'HttpOnly',
        phonetic: '/ˌeɪtʃ tiː tiː piː ˈəʊnli/',
        partOfSpeech: 'adjective',
        meaningVi: 'cờ cookie ngăn không cho JavaScript trình duyệt đọc bằng document.cookie (chống XSS)',
        exampleEn: 'Setting the HttpOnly flag hides the refresh token from browser scripts.',
        exampleVi: 'Bật cờ HttpOnly giúp giấu refresh token khỏi mã script trên trình duyệt.',
        memoryTip: 'Chỉ gửi qua giao thức HTTP/HTTPS, JS không đụng vào được.'
      },
      {
        term: 'revokes',
        phonetic: '/rɪˈvəʊks/',
        partOfSpeech: 'verb',
        meaningVi: 'thu hồi quyền truy cập / hủy bỏ hiệu lực token hay chứng chỉ',
        exampleEn: 'Rotating secrets immediately revokes access for leaked API keys.',
        exampleVi: 'Xoay vòng secret sẽ lập tức thu hồi quyền truy cập của các API key bị lộ.',
        memoryTip: 're-VOKE (nhấn âm 2): thu hồi lại lời cấp phép.'
      },
      {
        term: 'reuse detection',
        phonetic: '/ˌriːˈjuːz dɪˈtekʃən/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'cơ chế phát hiện token cũ bị dùng lại (dấu hiệu chắc chắn đã bị đánh cắp)',
        exampleEn: 'Refresh token reuse detection triggers an immediate forced logout.',
        exampleVi: 'Cơ chế phát hiện dùng lại refresh token kích hoạt đăng xuất cưỡng bức ngay.',
        memoryTip: 'Reuse = tái sử dụng; Detection = phát hiện.'
      },
      {
        term: 'whitelist',
        phonetic: '/ˈwaɪtlɪst/',
        partOfSpeech: 'verb / noun',
        meaningVi: 'danh sách cho phép (chỉ chấp nhận những giá trị/thuật toán được liệt kê rõ)',
        exampleEn: 'Always whitelist allowed origins in your CORS configuration.',
        exampleVi: 'Hãy luôn liệt kê rõ danh sách tên miền được phép trong cấu hình CORS.',
        memoryTip: 'Whitelist (cho phép rõ) an toàn hơn Blacklist (chặn danh sách đen).'
      },
      {
        term: 'signature verification',
        phonetic: '/ˈsɪɡnətʃər ˌverɪfɪˈkeɪʃən/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'xác minh chữ ký số (đảm bảo token chưa bị kẻ gian chỉnh sửa nội dung)',
        exampleEn: 'Do not decode user roles before signature verification succeeds.',
        exampleVi: 'Đừng đọc quyền người dùng trước khi việc xác minh chữ ký số thành công.',
        memoryTip: 'SIG-na-ture (nhấn âm 1) + ve-ri-fi-CA-tion (nhấn -CA-).'
      }
    ],
    questions: [
      {
        prompt: 'Why should JWT access tokens have a short expiration time (like 15 minutes)?',
        options: [
          'Because stateless JWTs are difficult to revoke individually before they expire',
          'Because browsers delete localStorage every 15 minutes',
          'Because SQL Server resets passwords hourly',
          'Because Base64 expires automatically after 15 KB'
        ],
        correctAnswer: 'Because stateless JWTs are difficult to revoke individually before they expire',
        explanationVi:
          'JWT mang tính stateless nên khó vô hiệu hóa giữa chừng khi chưa hết hạn, do đó thời gian sống phải ngắn để giảm rủi ro nếu bị lộ.'
      },
      {
        prompt: 'Why is an HttpOnly cookie safer than localStorage for refresh tokens?',
        options: [
          'JavaScript injected via XSS attacks cannot read HttpOnly cookies',
          'HttpOnly cookies compress the JSON payload by 90%',
          'localStorage is only available on mobile Safari',
          'HttpOnly cookies disable HTTPS encryption'
        ],
        correctAnswer: 'JavaScript injected via XSS attacks cannot read HttpOnly cookies',
        explanationVi:
          'Cờ HttpOnly ngăn không cho script JS (kể cả mã độc XSS) truy cập vào cookie.'
      },
      {
        prompt: 'What happens under Refresh Token Rotation if an attacker replays an already-used refresh token?',
        options: [
          'The server detects token reuse and revokes the entire token family',
          'The server extends the attacker session by 30 days',
          'The server sets alg to "none" automatically',
          'The client automatically deletes SQL indexes'
        ],
        correctAnswer: 'The server detects token reuse and revokes the entire token family',
        explanationVi:
          'Cơ chế reuse detection ở đoạn 3: khi một token cũ đã thu hồi lại xuất hiện, server biết có kẻ thứ ba đang giữ bản copy và khóa toàn bộ chuỗi token đó.'
      },
      {
        prompt: 'What must happen BEFORE trusting any claims inside a JWT?',
        options: [
          'Verify the cryptographic signature using a whitelisted algorithm',
          'Save the decoded JSON into localStorage',
          'Change the algorithm header to "none"',
          'Send the token inside a URL query string'
        ],
        correctAnswer: 'Verify the cryptographic signature using a whitelisted algorithm',
        explanationVi:
          'Phần payload của JWT chỉ là Base64 nên ai cũng đọc/sửa được; bắt buộc phải kiểm tra chữ ký số với thuật toán nằm trong whitelist trước.'
      }
    ]
  },
  {
    slug: 'caching-event-driven-rfc',
    titleEn: 'Architecture RFC: Cache-Aside vs Event-Driven Invalidation',
    titleVi: 'RFC Kiến trúc Hệ thống: Chiến lược Cache-Aside & Xử lý bất đồng bộ theo sự kiện',
    domain: 'Backend & API',
    docType: 'Architecture RFC',
    level: 'B2-C1',
    estimatedMinutes: 8,
    sortOrder: 6,
    summaryVi:
      'Đọc hiểu tài liệu RFC thiết kế kiến trúc hệ thống quy mô lớn: mô hình Cache-Aside với Redis, tránh thảm họa Cache Stampede và dùng Event Bus (Kafka/RabbitMQ) cho xử lý nhất quán sau cùng.',
    readingStrategyVi:
      'Tài liệu RFC kiến trúc thường cân nhắc "Eventual Consistency" (nhất quán sau cùng) và đặt câu hỏi: "Nếu nhiều nghìn request cùng miss cache một lúc thì DB sống nổi không?"',
    paragraphs: [
      {
        id: 'p1',
        headingEn: '1. Cache-Aside Read Path Overview',
        en: 'Under the cache-aside pattern, the application first checks Redis for a requested object. On a cache miss, it queries SQL Server, populates the cache with a jittered TTL (Time-To-Live), and returns the payload.',
        vi: 'Theo mẫu thiết kế cache-aside, ứng dụng kiểm tra Redis trước cho dữ liệu được yêu cầu. Khi trượt bộ đệm (cache miss), app mới truy vấn SQL Server, nạp dữ liệu vào cache kèm thời gian sống ngẫu nhiên nhẹ (jittered TTL) rồi trả kết quả.',
        highlightTerms: ['cache miss', 'TTL'],
        grammarNoteVi:
          '"On a cache miss, it..." = Khi xảy ra tình huống trượt cache (cụm giới từ "On + sự kiện" ngắn gọn thay cho "Whenever there is a...").'
      },
      {
        id: 'p2',
        headingEn: '2. Preventing Cache Stampede & Thundering Herd',
        en: 'When a popular key expires, hundreds of concurrent requests may hit the database simultaneously — a failure mode known as a cache stampede. Adding randomized jitter to TTL and using single-flight request coalescing mitigates this spike.',
        vi: 'Khi một khóa phổ biến đồng loạt hết hạn, hàng trăm request đồng thời có thể dội thẳng vào cơ sở dữ liệu — một dạng lỗi gọi là giẫm đạp bộ đệm (cache stampede). Thêm độ lệch ngẫu nhiên vào TTL và gom các request trùng đang bay giúp làm dịu đột biến này.',
        highlightTerms: ['concurrent', 'cache stampede'],
        grammarNoteVi:
          'Dấu gạch ngang dài "— a failure mode known as X" dùng để định nghĩa thuật ngữ ngay giữa câu văn chuyên ngành.'
      },
      {
        id: 'p3',
        headingEn: '3. Event-Driven Cache Invalidation',
        en: 'Relying solely on TTL introduces stale data whenever admins update pricing. Instead, the catalog service emits a domain event to a message broker, allowing consumers to invalidate affected cache keys asynchronously.',
        vi: 'Chỉ dựa vào TTL sẽ làm dữ liệu bị cũ mỗi khi quản trị viên cập nhật giá. Thay vào đó, dịch vụ danh mục phát ra một sự kiện miền tới hàng đợi thông điệp, cho phép các service tiêu thụ xóa khóa cache bị ảnh hưởng một cách bất đồng bộ.',
        codeSnippet: `{
  "eventType": "ProductPriceUpdated",
  "productId": "SKU-8842",
  "version": 14,
  "occurredAt": "2026-12-12T10:00:00Z"
}`,
        highlightTerms: ['stale data', 'asynchronously'],
        grammarNoteVi:
          '"Relying solely on X + V..." (cụm danh động từ làm chủ ngữ) + "Instead,..." chuyển sang giải pháp kiến trúc tốt hơn.'
      },
      {
        id: 'p4',
        headingEn: '4. Eventual Consistency Guarantee',
        en: 'By decoupling writes from cache synchronization, the system favors high availability and eventual consistency over strict two-phase locks across services.',
        vi: 'Bằng cách tách rời thao tác ghi khỏi quá trình đồng bộ cache, hệ thống ưu tiên tính sẵn sàng cao và nhất quán sau cùng thay vì khóa hai pha nghiêm ngặt xuyên suốt các dịch vụ.',
        highlightTerms: ['decoupling', 'eventual consistency'],
        grammarNoteVi:
          '"favor A over B" = ưu tiên lựa chọn đánh đổi A hơn B (thuật ngữ cực phổ biến trong RFC System Design).'
      }
    ],
    terms: [
      {
        term: 'cache miss',
        phonetic: '/kæʃ mɪs/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'trượt bộ nhớ đệm (tìm trong Redis/cache không thấy nên phải đọc từ DB gốc)',
        exampleEn: 'Every cache miss falls back to SQL Server and writes the result back to Redis.',
        exampleVi: 'Mỗi lần trượt cache sẽ đọc dự phòng từ SQL Server rồi ghi ngược lại vào Redis.',
        memoryTip: 'Đối lập với "cache hit" (trúng cache — đọc siêu nhanh).'
      },
      {
        term: 'TTL',
        phonetic: '/ˌtiː tiː ˈel/',
        partOfSpeech: 'noun (Time-To-Live)',
        meaningVi: 'thời gian sống của dữ liệu trong cache trước khi tự động bị xóa/hết hạn',
        exampleEn: 'Set a 5-minute TTL on dashboard analytics so stats stay reasonably fresh.',
        exampleVi: 'Đặt TTL 5 phút cho số liệu dashboard để dữ liệu luôn đủ mới.',
        memoryTip: 'Time-To-Live: đếm ngược tới lúc khóa tự biến mất.'
      },
      {
        term: 'concurrent',
        phonetic: '/kənˈkʌrənt/',
        partOfSpeech: 'adjective',
        meaningVi: 'đồng thời, diễn ra song song trong cùng khoảng thời gian',
        exampleEn: 'Our IIS + Node API handles 500 concurrent connections comfortably.',
        exampleVi: 'Hệ thống IIS + Node API xử lý trơn tru 500 kết nối đồng thời.',
        memoryTip: 'con-CUR-rent (nhấn âm 2): chạy cùng một lúc.'
      },
      {
        term: 'cache stampede',
        phonetic: '/kæʃ stæmˈpiːd/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'hiệu ứng giẫm đạp bộ đệm (cùng lúc nghìn người miss 1 key hết hạn và đánh sập DB)',
        exampleEn: 'Adding random jitter prevents keys from expiring together in a cache stampede.',
        exampleVi: 'Thêm độ lệch ngẫu nhiên ngăn các khóa hết hạn cùng lúc gây giẫm đạp bộ đệm.',
        memoryTip: 'Stampede = đàn thú chạy tán loạn dẫm đạp lên nhau.'
      },
      {
        term: 'stale data',
        phonetic: '/steɪl ˈdeɪtə/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'dữ liệu bị cũ / lỗi thời (trong cache khác với bản mới nhất dưới DB)',
        exampleEn: 'Users saw stale data for 10 minutes after the price update.',
        exampleVi: 'Người dùng nhìn thấy dữ liệu cũ suốt 10 phút sau khi giá đã đổi.',
        memoryTip: 'Stale = bánh mì bị ỉu, không còn tươi mới (fresh).'
      },
      {
        term: 'asynchronously',
        phonetic: '/eɪˈsɪŋkrənəsli/',
        partOfSpeech: 'adverb',
        meaningVi: 'một cách bất đồng bộ (gửi việc vào hàng đợi chạy nền, không bắt user chờ)',
        exampleEn: 'Send welcome emails asynchronously via a background queue after registration.',
        exampleVi: 'Hãy gửi email chào mừng bất đồng bộ qua hàng đợi chạy nền sau khi đăng ký.',
        memoryTip: 'a-SYN-chro-nous-ly: không chạy đồng bộ khóa chặt luồng chính.'
      },
      {
        term: 'decoupling',
        phonetic: '/diːˈkʌplɪŋ/',
        partOfSpeech: 'noun',
        meaningVi: 'tách rời sự phụ thuộc chéo giữa các module/dịch vụ để dễ bảo trì & mở rộng',
        exampleEn: 'Event buses help in decoupling core checkout from analytics.',
        exampleVi: 'Event bus giúp tách rời luồng thanh toán lõi khỏi phần thống kê.',
        memoryTip: 'de- + couple (gỡ cặp đôi ra để tự do hoạt động độc lập).'
      },
      {
        term: 'eventual consistency',
        phonetic: '/ɪˈventʃuəl kənˈsɪstənsi/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'tính nhất quán sau cùng (dữ liệu ở các nơi sẽ khớp nhau sau vài mili-giây/giây thay vì tức thì)',
        exampleEn: 'Social media view counts rely on eventual consistency for high scalability.',
        exampleVi: 'Số lượt xem trên mạng xã hội dùng nhất quán sau cùng để chịu tải cao.',
        memoryTip: 'e-VEN-tu-al: "rồi cuối cùng cũng khớp nhau".'
      }
    ],
    questions: [
      {
        prompt: 'In the cache-aside pattern, what happens on a "cache miss"?',
        options: [
          'The application queries the database, populates Redis with a TTL, and returns the data',
          'The server immediately returns HTTP 502',
          'Redis deletes the SQL Server table',
          'The client forces a two-phase lock'
        ],
        correctAnswer: 'The application queries the database, populates Redis with a TTL, and returns the data',
        explanationVi:
          'Quy trình Cache-Aside ở đoạn 1: đọc Redis → miss → hỏi SQL Server → ghi lại vào Redis kèm TTL → trả kết quả.'
      },
      {
        prompt: 'What causes a "cache stampede"?',
        options: [
          'Many concurrent requests miss an expired hot key at the exact same moment and overload the DB',
          'A developer forgets to minify JavaScript files',
          'Events arrive too slowly in Kafka',
          'Using HttpOnly cookies in staging'
        ],
        correctAnswer: 'Many concurrent requests miss an expired hot key at the exact same moment and overload the DB',
        explanationVi:
          'Khi 1 key hot hết hạn, hàng trăm request đồng thời bị miss và lao xuống DB cùng một lúc.'
      },
      {
        prompt: 'Why combine event-driven invalidation with TTL?',
        options: [
          'To avoid showing stale data immediately after updates while keeping TTL as a safety net',
          'To block all asynchronous background workers',
          'To increase network round trips on purpose',
          'To guarantee 100% SQL table scans'
        ],
        correctAnswer: 'To avoid showing stale data immediately after updates while keeping TTL as a safety net',
        explanationVi:
          'Nếu chỉ trông vào TTL thì người dùng vẫn thấy giá cũ cho tới khi TTL hết hạn; phát event giúp xóa/cập nhật cache ngay khi dữ liệu thay đổi.'
      },
      {
        prompt: 'What does "favor high availability over strict two-phase locks" mean?',
        options: [
          'Accept brief eventual consistency so the system stays fast and online under heavy load',
          'Shut down all servers whenever one cache node restarts',
          'Always prefer blocking locks across microservices',
          'Never cache anything in production'
        ],
        correctAnswer: 'Accept brief eventual consistency so the system stays fast and online under heavy load',
        explanationVi:
          '"Favor A over B" là chấp nhận nhất quán sau cùng trong tích tắc để đổi lấy độ sẵn sàng và tốc độ cao.'
      }
    ]
  }
];

export const IT_LISTENING_SEED = [
  {
    slug: 'it-what-is-the-internet',
    titleEn: 'What is the Internet?',
    titleVi: 'Internet vận hành thực sự như thế nào? (Vint Cerf)',
    topic: 'Networking',
    level: 'A2-B1',
    speaker: 'Vint Cerf & Shiza Shahid',
    channelName: 'Code.org',
    youtubeId: 'Dxcc6ycZ73M',
    durationMinutes: 4,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 1,
    summaryVi:
      'Cha đẻ giao thức Internet Vint Cerf giải thích kiến trúc mạng toàn cầu bằng ngôn ngữ đơn giản, rõ ràng — lý tưởng để làm quen nhịp nói tiếng Anh chuyên ngành mạng.',
    keyPhrases: [
      {
        phrase: 'distributed network',
        phonetic: '/dɪˈstrɪbjuːtɪd ˈnetwɜːrk/',
        meaningVi: 'mạng lưới phân tán không có điểm kiểm soát duy nhất',
        exampleEn: 'The Internet was designed as a fault-tolerant distributed network.',
        exampleVi: 'Internet được thiết kế như một mạng lưới phân tán chịu lỗi tốt.'
      },
      {
        phrase: 'transmit data',
        phonetic: '/trænzˈmɪt ˈdeɪtə/',
        meaningVi: 'truyền tải dữ liệu qua đường truyền',
        exampleEn: 'Fiber-optic cables transmit data across oceans using pulses of light.',
        exampleVi: 'Cáp quang truyền dữ liệu xuyên đại dương bằng các xung ánh sáng.'
      },
      {
        phrase: 'open architecture',
        phonetic: '/ˈəʊpən ˈɑːrkɪtektʃər/',
        meaningVi: 'kiến trúc mở (ai cũng có thể kết nối nếu tuân thủ giao thức chung)',
        exampleEn: 'An open architecture lets any device communicate without central permission.',
        exampleVi: 'Kiến trúc mở cho phép mọi thiết bị giao tiếp mà không cần xin phép trung tâm.'
      },
      {
        phrase: 'infrastructure',
        phonetic: '/ˈɪnfrəstrʌktʃər/',
        meaningVi: 'hạ tầng kỹ thuật (mạng, máy chủ, đường truyền)',
        exampleEn: 'Cloud providers manage the physical infrastructure so teams ship faster.',
        exampleVi: 'Nhà cung cấp cloud quản lý hạ tầng vật lý để đội dev ra sản phẩm nhanh hơn.'
      }
    ],
    questions: [
      {
        prompt: 'Who is Vint Cerf introduced as in this video?',
        options: [
          'One of the fathers of the Internet who co-designed its core protocols',
          'The creator of CSS Grid',
          'A database administrator at YouTube',
          'The inventor of React hooks'
        ],
        correctAnswer: 'One of the fathers of the Internet who co-designed its core protocols',
        explanationVi:
          'Vint Cerf cùng Bob Kahn là hai nhà tiên phong thiết kế bộ giao thức TCP/IP nền tảng cho Internet.'
      },
      {
        prompt: 'Is there one central company or single control switch in charge of the entire Internet?',
        options: [
          'No — it is made up of millions of independent interconnected networks',
          'Yes — a single server in New York controls every connection',
          'Only during daytime UTC hours',
          'Yes — every browser connects to one main router'
        ],
        correctAnswer: 'No — it is made up of millions of independent interconnected networks',
        explanationVi:
          'Internet là mạng của các mạng (a network of networks), không có một tổ chức đơn lẻ nào nắm quyền tắt mở toàn bộ.'
      },
      {
        prompt: 'How do networks worldwide manage to understand each other?',
        options: [
          'By agreeing on shared open protocols and standards',
          'By rewriting HTML into SQL queries',
          'By banning binary bits',
          'By turning off all firewalls'
        ],
        correctAnswer: 'By agreeing on shared open protocols and standards',
        explanationVi:
          'Nhờ các chuẩn giao thức mở dùng chung mà mọi thiết bị, nhà mạng khác nhau đều trao đổi dữ liệu được.'
      }
    ],
    dictationClips: [
      {
        id: 'inet-1',
        fullEn: 'The Internet is a network of independently operated networks connected through open protocols.',
        maskedEn: 'The Internet is a network of independently operated networks connected through open ___.',
        answers: ['protocols'],
        translationVi: 'Internet là mạng lưới gồm các mạng vận hành độc lập kết nối với nhau qua các giao thức mở.',
        tipVi: 'Nghe kỹ đuôi số nhiều "-s" của "protocols" (/ˈprəʊtəkɒlz/).'
      },
      {
        id: 'inet-2',
        fullEn: 'No single central organization controls how data flows across the global infrastructure.',
        maskedEn: 'No single central organization controls how data flows across the global ___.',
        answers: ['infrastructure'],
        translationVi: 'Không một tổ chức trung tâm đơn lẻ nào kiểm soát dòng dữ liệu chảy qua hạ tầng toàn cầu.',
        tipVi: 'Trọng âm rơi âm 1: IN-fra-struc-ture.'
      }
    ]
  },
  {
    slug: 'it-inside-your-computer',
    titleEn: 'Inside Your Computer (CPU, Fetch-Execute Cycle & Hardware)',
    titleVi: 'Bên trong máy tính: CPU xử lý lệnh Fetch-Execute như thế nào?',
    topic: 'Architecture',
    level: 'A2-B1',
    speaker: 'Bettina Bair',
    channelName: 'TED-Ed',
    youtubeId: 'AkFi90lZmXA',
    durationMinutes: 4,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 2,
    summaryVi:
      'Video hoạt hình TED-Ed trực quan giúp bạn nắm chắc từ vựng tiếng Anh về phần cứng, ngoại vi (peripherals), hệ điều hành và chu kỳ đọc-thực thi lệnh của CPU.',
    keyPhrases: [
      {
        phrase: 'operating system',
        phonetic: '/ˈɒpəreɪtɪŋ ˈsɪstəm/',
        meaningVi: 'hệ điều hành (Windows, Linux, macOS)',
        exampleEn: 'The operating system schedules which program uses the CPU next.',
        exampleVi: 'Hệ điều hành điều phối chương trình nào được dùng CPU tiếp theo.'
      },
      {
        phrase: 'peripheral devices',
        phonetic: '/pəˈrɪfərəl dɪˈvaɪsɪz/',
        meaningVi: 'các thiết bị ngoại vi (chuột, bàn phím, màn hình)',
        exampleEn: 'Mouse clicks arrive from peripheral devices through hardware interrupts.',
        exampleVi: 'Cú nhấp chuột đi từ thiết bị ngoại vi thông qua ngắt phần cứng.'
      },
      {
        phrase: 'binary sequence',
        phonetic: '/ˈbaɪnəri ˈsiːkwəns/',
        meaningVi: 'chuỗi nhị phân (0 và 1)',
        exampleEn: 'Every instruction is translated into a binary sequence the CPU decodes.',
        exampleVi: 'Mọi câu lệnh đều được dịch sang chuỗi nhị phân để CPU giải mã.'
      },
      {
        phrase: 'fetch and execute',
        phonetic: '/fetʃ ænd ˈeksɪkjuːt/',
        meaningVi: 'nạp lệnh từ bộ nhớ và thực thi lệnh',
        exampleEn: 'Modern processors fetch and execute billions of instructions per second.',
        exampleVi: 'Vi xử lý hiện đại nạp và thực thi hàng tỷ lệnh mỗi giây.'
      }
    ],
    questions: [
      {
        prompt: 'What acts as the translator between a mouse click and the CPU?',
        options: [
          'The operating system and low-level input/output subsystems',
          'A remote HTTP webhook',
          'A CSS stylesheet',
          'An external DNS resolver'
        ],
        correctAnswer: 'The operating system and low-level input/output subsystems',
        explanationVi:
          'Hệ điều hành và hệ thống con nhập/xuất (I/O) tiếp nhận tín hiệu phần cứng từ chuột và đưa vào hàng đợi để CPU xử lý.'
      },
      {
        prompt: 'How are program instructions represented at the lowest hardware level?',
        options: [
          'As binary patterns of 1s and 0s',
          'As English paragraphs stored in Redis',
          'As JPEG screenshots',
          'As SQL stored procedures'
        ],
        correctAnswer: 'As binary patterns of 1s and 0s',
        explanationVi:
          'CPU chỉ hiểu ngôn ngữ máy dưới dạng dãy bit nhị phân 0 và 1.'
      },
      {
        prompt: 'Why is the CPU cycle fast even for complex applications?',
        options: [
          'It repeats simple fetch-decode-execute steps billions of times per second',
          'It skips memory lookups completely',
          'It only runs once every 30 minutes',
          'It converts binary into Python scripts first'
        ],
        correctAnswer: 'It repeats simple fetch-decode-execute steps billions of times per second',
        explanationVi:
          'Sức mạnh của CPU nằm ở việc lặp lại các bước đơn giản với tốc độ hàng tỷ chu kỳ mỗi giây.'
      }
    ],
    dictationClips: [
      {
        id: 'cpu-1',
        fullEn: 'The operating system coordinates hardware resources and schedules tasks for the processor.',
        maskedEn: 'The ___ ___ coordinates hardware resources and schedules tasks for the processor.',
        answers: ['operating', 'system'],
        translationVi: 'Hệ điều hành điều phối tài nguyên phần cứng và lập lịch tác vụ cho bộ vi xử lý.',
        tipVi: 'Cụm danh từ quen thuộc: OP-er-a-ting SYS-tem.'
      },
      {
        id: 'cpu-2',
        fullEn: 'Every software instruction is compiled down into binary patterns of ones and zeros.',
        maskedEn: 'Every software instruction is compiled down into ___ patterns of ones and zeros.',
        answers: ['binary'],
        translationVi: 'Mọi câu lệnh phần mềm đều được biên dịch xuống thành các mẫu nhị phân gồm số 1 và số 0.',
        tipVi: 'BI-na-ry (nhấn âm 1): /ˈbaɪnəri/.'
      }
    ]
  },
  {
    slug: 'it-http-and-html',
    titleEn: 'The Internet: HTTP Requests, Headers & HTML Rendering',
    titleVi: 'Giao thức HTTP: Request, Response & Cách trình duyệt tải trang Web',
    topic: 'Web & APIs',
    level: 'B1',
    speaker: 'David Karp & Jenn',
    channelName: 'Code.org',
    youtubeId: 'kBXQZMmiA4s',
    durationMinutes: 7,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 3,
    summaryVi:
      'Giải thích rõ ràng cách trình duyệt gửi GET/POST requests, cách cookies giữ trạng thái đăng nhập và tại sao một trang web cần tải nhiều tài nguyên song song qua HTTP & TLS.',
    keyPhrases: [
      {
        phrase: 'GET and POST requests',
        phonetic: '/ɡet ænd pəʊst rɪˈkwests/',
        meaningVi: 'hai phương thức HTTP cơ bản để lấy dữ liệu (GET) và gửi/tạo dữ liệu (POST)',
        exampleEn: 'Browsers send a GET request to fetch HTML and a POST request when submitting forms.',
        exampleVi: 'Trình duyệt gửi GET để tải HTML và gửi POST khi bạn nộp biểu mẫu.',
        memoryTip: ''
      },
      {
        phrase: 'session cookie',
        phonetic: '/ˈseʃən ˈkʊki/',
        meaningVi: 'cookie lưu mã định danh phiên đăng nhập của người dùng',
        exampleEn: 'Your browser automatically sends the session cookie back to the origin server.',
        exampleVi: 'Trình duyệt tự động gửi kèm session cookie về lại máy chủ gốc.'
      },
      {
        phrase: 'secure connection (HTTPS)',
        phonetic: '/sɪˈkjʊər kəˈnekʃən/',
        meaningVi: 'kết nối được mã hóa an toàn qua TLS/SSL',
        exampleEn: 'Always serve login pages over HTTPS so credentials cannot be sniffed.',
        exampleVi: 'Luôn chạy trang đăng nhập qua HTTPS để mật khẩu không bị nghe lén.'
      },
      {
        phrase: 'round-trip request',
        phonetic: '/ˌraʊnd ˈtrɪp rɪˈkwest/',
        meaningVi: 'yêu cầu gửi đi và chờ phản hồi về từ server',
        exampleEn: 'Loading 40 separate images triggers multiple HTTP round-trip requests.',
        exampleVi: 'Tải 40 ảnh rời nhau sẽ tạo ra nhiều lượt request HTTP khứ hồi.'
      }
    ],
    questions: [
      {
        prompt: 'What kind of HTTP request does a browser typically send when you type a URL into the address bar?',
        options: ['A GET request', 'A DELETE request', 'A PATCH migration', 'A DNS packet'],
        correctAnswer: 'A GET request',
        explanationVi:
          'Khi mở URL trong thanh địa chỉ, trình duyệt gửi HTTP GET request để xin tài liệu HTML từ server.'
      },
      {
        prompt: 'How do websites remember who is logged in across multiple page loads?',
        options: [
          'Using cookies stored by the browser and sent with subsequent requests',
          'Re-typing your password on every single image tag',
          'Asking Vint Cerf directly',
          'Disabling HTML parsing'
        ],
        correctAnswer: 'Using cookies stored by the browser and sent with subsequent requests',
        explanationVi:
          'Cookies giúp trình duyệt đính kèm thông tin phiên nhận diện ở các lần request kế tiếp.'
      },
      {
        prompt: 'What does the "S" in HTTPS protect against?',
        options: [
          'Eavesdropping and tampering while data travels across public networks',
          'CSS syntax errors',
          'Forgetting git commit messages',
          'Slow SQL Server table creation'
        ],
        correctAnswer: 'Eavesdropping and tampering while data travels across public networks',
        explanationVi:
          'HTTPS sử dụng mã hóa TLS/SSL giúp chống nghe lén và sửa đổi dữ liệu trên đường truyền mạng.'
      }
    ],
    dictationClips: [
      {
        id: 'http-1',
        fullEn: 'Your web browser communicates with a server by sending an HTTP GET request for the page.',
        maskedEn: 'Your web browser communicates with a server by sending an HTTP GET ___ for the page.',
        answers: ['request'],
        translationVi: 'Trình duyệt web của bạn giao tiếp với máy chủ bằng cách gửi một yêu cầu HTTP GET để lấy trang.',
        tipVi: 'Nhấn âm 2: re-QUEST (/rɪˈkwest/).'
      },
      {
        id: 'http-2',
        fullEn: 'HTTPS ensures that all traffic between your browser and the server remains encrypted.',
        maskedEn: 'HTTPS ensures that all traffic between your browser and the server remains ___.',
        answers: ['encrypted'],
        translationVi: 'HTTPS đảm bảo toàn bộ lưu lượng giữa trình duyệt và máy chủ luôn được mã hóa.',
        tipVi: 'en-CRYP-ted (nhấn âm 2, kết thúc bằng đuôi -ed đọc rõ /ɪd/).'
      }
    ]
  },
  {
    slug: 'it-ip-addresses-and-dns',
    titleEn: 'The Internet: IP Addresses & Domain Name System (DNS)',
    titleVi: 'Địa chỉ IP & Hệ thống phân giải tên miền DNS',
    topic: 'Networking',
    level: 'B1',
    speaker: 'Vint Cerf & Paola',
    channelName: 'Code.org',
    youtubeId: '5o8CwafCxnU',
    durationMinutes: 7,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 4,
    summaryVi:
      'Làm chủ vốn từ vựng tiếng Anh về IPv4 vs IPv6, cơ chế tra cứu phân cấp của DNS (giống danh bạ điện thoại Internet) và lý do chúng ta cần chuyển sang IPv6.',
    keyPhrases: [
      {
        phrase: 'resolve a domain name',
        phonetic: '/rɪˈzɒlv ə dəˈmeɪn neɪm/',
        meaningVi: 'phân giải tên miền (chuyển example.com thành địa chỉ IP)',
        exampleEn: 'DNS servers resolve a domain name into an IP address in milliseconds.',
        exampleVi: 'Máy chủ DNS phân giải tên miền thành địa chỉ IP chỉ trong vài mili-giây.'
      },
      {
        phrase: 'address space exhaustion',
        phonetic: '/əˈdres speɪs ɪɡˈzɔːstʃən/',
        meaningVi: 'cạn kiệt không gian địa chỉ (hết kho số IPv4 32-bit)',
        exampleEn: 'Mobile and IoT growth accelerated IPv4 address space exhaustion.',
        exampleVi: 'Sự bùng nổ thiết bị di động và IoT đẩy nhanh tình trạng cạn kiệt địa chỉ IPv4.'
      },
      {
        phrase: 'DNS spoofing',
        phonetic: '/ˌdiː en ˈes ˈspuːfɪŋ/',
        meaningVi: 'giả mạo bản ghi DNS để điều hướng người dùng sang trang lừa đảo',
        exampleEn: 'DNSSEC protects resolvers against DNS spoofing attacks.',
        exampleVi: 'DNSSEC bảo vệ bộ phân giải khỏi các cuộc tấn công giả mạo DNS.'
      },
      {
        phrase: 'hierarchical lookup',
        phonetic: '/ˌhaɪəˈrɑːrkɪkəl ˈlʊkʌp/',
        meaningVi: 'tra cứu theo tầng phân cấp (Root → TLD .com → Authoritative DNS)',
        exampleEn: 'When a cache misses, DNS runs a hierarchical lookup across root servers.',
        exampleVi: 'Khi cache không có, DNS thực hiện tra cứu phân cấp qua các máy chủ gốc.'
      }
    ],
    questions: [
      {
        prompt: 'What analogy does the video use to explain DNS?',
        options: [
          'A phone book that maps human-readable names to numeric IP addresses',
          'A compiler that turns C++ into assembly',
          'A firewall that deletes all outgoing cookies',
          'A hard drive partition'
        ],
        correctAnswer: 'A phone book that maps human-readable names to numeric IP addresses',
        explanationVi:
          'DNS đóng vai trò như cuốn danh bạ điện thoại khổng lồ dịch tên miền dễ nhớ sang dãy số IP.'
      },
      {
        prompt: 'Why was IPv6 created to replace IPv4?',
        options: [
          'IPv4 only provides ~4.3 billion addresses, which is no longer enough for modern devices',
          'IPv4 cannot transmit encrypted packets',
          'IPv6 removes the need for HTTP servers',
          'IPv4 only works with Wi-Fi and not Ethernet'
        ],
        correctAnswer: 'IPv4 only provides ~4.3 billion addresses, which is no longer enough for modern devices',
        explanationVi:
          'IPv4 dùng 32-bit (~4,3 tỷ địa chỉ) không đủ cho hàng chục tỷ thiết bị toàn cầu, nên cần IPv6 (128-bit).'
      },
      {
        prompt: 'Why are DNS records divided across distributed zones instead of one single giant computer?',
        options: [
          'One machine could never handle billions of daily lookups reliably',
          'So developers cannot write unit tests',
          'To stop browsers from loading CSS',
          'To avoid using domain names altogether'
        ],
        correctAnswer: 'One machine could never handle billions of daily lookups reliably',
        explanationVi:
          'Phân cấp các máy chủ DNS (Root, .com, .org...) giúp chia tải hàng tỷ lượt tra cứu mỗi ngày và tăng độ ổn định.'
      }
    ],
    dictationClips: [
      {
        id: 'dns-1',
        fullEn: 'DNS translates human-friendly domain names into numeric IP addresses.',
        maskedEn: 'DNS translates human-friendly domain names into ___ IP addresses.',
        answers: ['numeric'],
        translationVi: 'DNS dịch các tên miền thân thiện với con người thành các địa chỉ IP dạng số.',
        tipVi: 'nu-ME-ric (nhấn âm 2): thuộc về con số.'
      },
      {
        id: 'dns-2',
        fullEn: 'IPv6 was introduced because the older standard was running out of available addresses.',
        maskedEn: 'IPv6 was introduced because the older standard was running out of ___ addresses.',
        answers: ['available'],
        translationVi: 'IPv6 ra đời vì chuẩn cũ đang dần cạn kiệt số lượng địa chỉ khả dụng.',
        tipVi: 'a-VAI-la-ble (nhấn âm 2): sẵn có / khả dụng.'
      }
    ]
  },
  {
    slug: 'it-packets-routing-reliability',
    titleEn: 'Packets, Dynamic Routing & TCP Reliability',
    titleVi: 'Gói tin, Định tuyến động & Độ tin cậy của TCP',
    topic: 'Distributed Systems',
    level: 'B1',
    speaker: 'Lynn & Vint Cerf',
    channelName: 'Code.org',
    youtubeId: 'AYdF7b3nMto',
    durationMinutes: 6,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 5,
    summaryVi:
      'Hiểu bản chất Packet Switching, cách router tự chọn đường vòng khi đứt cáp và cách giao thức TCP đánh số gói tin + yêu cầu gửi lại (ACK/Retransmit) để dữ liệu đến nơi nguyên vẹn.',
    keyPhrases: [
      {
        phrase: 'data packet',
        phonetic: '/ˈdeɪtə ˈpækɪt/',
        meaningVi: 'gói tin dữ liệu nhỏ được cắt ra từ tệp lớn để truyền trên mạng',
        exampleEn: 'Large video files are split into thousands of tiny data packets.',
        exampleVi: 'Tệp video lớn được chia thành hàng nghìn gói tin nhỏ để truyền đi.'
      },
      {
        phrase: 'fault tolerance',
        phonetic: '/ˈfɔːlt ˈtɒlərəns/',
        meaningVi: 'khả năng chịu lỗi (một tuyến mạng hỏng vẫn tự tìm đường khác chạy tiếp)',
        exampleEn: 'Dynamic routing gives the network built-in fault tolerance.',
        exampleVi: 'Định tuyến động mang lại khả năng chịu lỗi tích hợp sẵn cho mạng.'
      },
      {
        phrase: 'acknowledgment (ACK)',
        phonetic: '/əkˈnɒlɪdʒmənt/',
        meaningVi: 'tín hiệu xác nhận bên nhận đã nhận đủ gói tin',
        exampleEn: 'If the sender misses an acknowledgment, TCP retransmits the packet.',
        exampleVi: 'Nếu bên gửi không nhận được xác nhận ACK, TCP sẽ gửi lại gói tin đó.'
      },
      {
        phrase: 'out of order',
        phonetic: '/ˌaʊt əv ˈɔːrdər/',
        meaningVi: 'đến sai thứ tự (gói số 3 đến trước gói số 2 vì đi khác đường)',
        exampleEn: 'TCP reassembles packets even when they arrive out of order.',
        exampleVi: 'TCP sắp xếp lại các gói tin ngay cả khi chúng tới không theo thứ tự.'
      }
    ],
    questions: [
      {
        prompt: 'Why is a large file broken into small packets instead of sent as one giant continuous stream?',
        options: [
          'Different packets can take separate uncongested routes and avoid blocking shared lines',
          'Routers delete files bigger than 1 KB',
          'Because TCP only sends plain text emails',
          'So users must refresh the browser manually'
        ],
        correctAnswer: 'Different packets can take separate uncongested routes and avoid blocking shared lines',
        explanationVi:
          'Chia nhỏ thành packet giúp các gói tin linh hoạt chọn đường thoáng nhất và không chiếm độc quyền đường truyền.'
      },
      {
        prompt: 'What happens if one router along the path goes down mid-transfer?',
        options: [
          'Routers dynamically reroute packets along alternative paths around the failure',
          'The whole global Internet freezes permanently',
          'IP addresses switch back to IPv4',
          'HTML converts into binary'
        ],
        correctAnswer: 'Routers dynamically reroute packets along alternative paths around the failure',
        explanationVi:
          'Tính năng định tuyến động giúp router tự đổi hướng sang tuyến đường dự phòng (fault tolerance).'
      },
      {
        prompt: 'What is TCP responsible for when packets arrive late, missing, or out of order?',
        options: [
          'Confirming receipt via acknowledgments, requesting missing packets, and reassembling them in order',
          'Compressing PNG files into GIFs',
          'Generating new domain names',
          'Blocking database connections'
        ],
        correctAnswer: 'Confirming receipt via acknowledgments, requesting missing packets, and reassembling them in order',
        explanationVi:
          'TCP kiểm đếm gói tin bằng ACK, xin gửi lại gói thất lạc và ghép đúng thứ tự ban đầu.'
      }
    ],
    dictationClips: [
      {
        id: 'tcp-1',
        fullEn: 'Routers choose the fastest available path even if packets take different routes.',
        maskedEn: 'Routers choose the fastest available path even if packets take different ___.',
        answers: ['routes'],
        translationVi: 'Các bộ định tuyến chọn đường đi nhanh nhất hiện có ngay cả khi các gói tin đi các tuyến khác nhau.',
        tipVi: 'Từ "routes" (các tuyến đường) có thể đọc /ruːts/ hoặc /raʊts/.'
      },
      {
        id: 'tcp-2',
        fullEn: 'TCP guarantees reliable delivery by reassembling packets in the correct order.',
        maskedEn: 'TCP guarantees ___ delivery by reassembling packets in the correct order.',
        answers: ['reliable'],
        translationVi: 'TCP đảm bảo việc truyền tin đáng tin cậy bằng cách ghép lại các gói tin theo đúng thứ tự.',
        tipVi: 're-LI-a-ble (nhấn âm 2): đáng tin cậy.'
      }
    ]
  },
  {
    slug: 'it-how-computer-memory-works',
    titleEn: 'How Computer Memory Works (RAM, Cache & Non-Volatile Storage)',
    titleVi: 'Cách bộ nhớ máy tính hoạt động: RAM, Cache & Lưu trữ dài hạn',
    topic: 'Performance & Memory',
    level: 'B1',
    speaker: 'Kanawat Senanan',
    channelName: 'TED-Ed',
    youtubeId: 'p3q5zWCw8J4',
    durationMinutes: 5,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 6,
    summaryVi:
      'TED-Ed phân biệt rõ Volatile Memory (RAM — mất dữ liệu khi tắt nguồn) vs Non-Volatile Storage (SSD/Flash), khái niệm latency của từng tầng bộ nhớ và CPU Cache.',
    keyPhrases: [
      {
        phrase: 'volatile memory',
        phonetic: '/ˈvɒlətaɪl ˈmeməri/',
        meaningVi: 'bộ nhớ khả biến / tạm thời (mất trắng dữ liệu khi mất điện — như RAM)',
        exampleEn: 'RAM is ultra-fast volatile memory used for active variables and state.',
        exampleVi: 'RAM là bộ nhớ khả biến siêu nhanh dùng chứa biến và trạng thái đang chạy.'
      },
      {
        phrase: 'non-volatile storage',
        phonetic: '/ˌnɒn ˈvɒlətaɪl ˈstɔːrɪdʒ/',
        meaningVi: 'bộ nhớ bền vững không mất dữ liệu khi tắt nguồn (SSD, ổ cứng)',
        exampleEn: 'Database logs must flush to non-volatile storage before confirming commits.',
        exampleVi: 'Log cơ sở dữ liệu phải ghi xuống ổ lưu trữ bền vững trước khi xác nhận commit.'
      },
      {
        phrase: 'access latency',
        phonetic: '/ˈækses ˈleɪtənsi/',
        meaningVi: 'độ trễ truy cập dữ liệu từ bộ nhớ',
        exampleEn: 'L1 CPU cache has far lower access latency than fetching from disk.',
        exampleVi: 'Bộ nhớ đệm L1 của CPU có độ trễ truy cập thấp hơn rất nhiều so với đọc từ ổ cứng.'
      },
      {
        phrase: 'degradation over time',
        phonetic: '/ˌdeɡrəˈdeɪʃən ˈəʊvər taɪm/',
        meaningVi: 'sự xuống cấp / suy giảm tuổi thọ theo thời gian sử dụng',
        exampleEn: 'Heavy write cycles cause SSD flash cells to face degradation over time.',
        exampleVi: 'Chu kỳ ghi quá dày làm các cell nhớ flash trên SSD xuống cấp theo thời gian.'
      }
    ],
    questions: [
      {
        prompt: 'What happens to data stored in volatile RAM when the computer loses power?',
        options: [
          'It disappears because RAM requires continuous electrical power to hold bits',
          'It stays saved forever without electricity',
          'It gets uploaded automatically to DNS',
          'It turns into a SQL index'
        ],
        correctAnswer: 'It disappears because RAM requires continuous electrical power to hold bits',
        explanationVi:
          'RAM là volatile memory nên cần nguồn điện liên tục để duy trì trạng thái 0/1.'
      },
      {
        prompt: 'Why do computers use a hierarchy of memory (CPU Cache → RAM → SSD) instead of just one huge cheap drive?',
        options: [
          'To balance ultra-low access speed near the CPU with affordable long-term capacity',
          'Because SSDs cannot store binary zeros',
          'Because monitors only read from L1 cache',
          'To double electricity consumption'
        ],
        correctAnswer: 'To balance ultra-low access speed near the CPU with affordable long-term capacity',
        explanationVi:
          'Sự đánh đổi (trade-off): bộ nhớ càng nhanh (L1 Cache/RAM) càng đắt và mất dữ liệu khi tắt máy; SSD rẻ và bền lâu nhưng chậm hơn.'
      },
      {
        prompt: 'What kind of storage keeps your files and SQL Server database safe after rebooting?',
        options: ['Non-volatile storage (SSD/HDD)', 'CPU registers', 'L1 instruction cache', 'Volatile DRAM'],
        correctAnswer: 'Non-volatile storage (SSD/HDD)',
        explanationVi:
          'Non-volatile storage giữ nguyên dữ liệu ngay cả khi rút phích cắm hoặc khởi động lại.'
      }
    ],
    dictationClips: [
      {
        id: 'mem-1',
        fullEn: 'RAM allows quick access to active data but loses everything when power turns off.',
        maskedEn: 'RAM allows quick access to ___ data but loses everything when power turns off.',
        answers: ['active'],
        translationVi: 'RAM cho phép truy cập nhanh dữ liệu đang hoạt động nhưng mất sạch khi ngắt nguồn.',
        tipVi: 'AC-tive (nhấn âm 1): đang hoạt động / đang mở.'
      },
      {
        id: 'mem-2',
        fullEn: 'Solid-state drives provide durable non-volatile storage for long-term persistence.',
        maskedEn: 'Solid-state drives provide durable non-volatile ___ for long-term persistence.',
        answers: ['storage'],
        translationVi: 'Ổ cứng thể rắn SSD cung cấp khả năng lưu trữ bền vững dài hạn không mất điện.',
        tipVi: 'STO-rage (/ˈstɔːrɪdʒ/): đọc nhẹ âm cuối /dʒ/.'
      }
    ]
  },
  {
    slug: 'it-encryption-and-public-keys',
    titleEn: 'Symmetric Encryption vs Public-Key Cryptography',
    titleVi: 'Mã hóa đối xứng & Mật mã khóa công khai (Public-Key TLS)',
    topic: 'Security',
    level: 'B1-B2',
    speaker: 'Mia Epner',
    channelName: 'Code.org',
    youtubeId: 'ZghMPWGXexs',
    durationMinutes: 7,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 7,
    summaryVi:
      'Làm rõ sự khác nhau giữa Symmetric Encryption (1 khóa chung) và Asymmetric Public/Private Keys — kiến thức xương sống để hiểu TLS handshake, SSH key và chữ ký số JWT.',
    keyPhrases: [
      {
        phrase: 'symmetric encryption',
        phonetic: '/sɪˈmetrɪk ɪnˈkrɪpʃən/',
        meaningVi: 'mã hóa đối xứng (dùng chung 1 khóa cho cả mã hóa và giải mã)',
        exampleEn: 'AES is a fast symmetric encryption standard used after TLS handshake.',
        exampleVi: 'AES là chuẩn mã hóa đối xứng tốc độ cao được dùng sau khi bắt tay TLS.'
      },
      {
        phrase: 'asymmetric key pair',
        phonetic: '/ˌeɪsɪˈmetrɪk kiː peər/',
        meaningVi: 'cặp khóa bất đối xứng (Public Key công khai + Private Key bí mật)',
        exampleEn: 'SSH authentication verifies your identity using an asymmetric key pair.',
        exampleVi: 'Xác thực SSH kiểm chứng danh tính của bạn thông qua cặp khóa bất đối xứng.'
      },
      {
        phrase: 'computationally infeasible',
        phonetic: '/ˌkɒmpjuˈteɪʃənəli ɪnˈfiːzəbl/',
        meaningVi: 'bất khả thi về mặt tính toán (máy tính phải mất hàng triệu năm mới dò ra)',
        exampleEn: 'Brute-forcing a 256-bit key is computationally infeasible with modern hardware.',
        exampleVi: 'Thử vét cạn khóa 256-bit là điều bất khả thi về tính toán với phần cứng hiện nay.'
      },
      {
        phrase: 'digital certificate',
        phonetic: '/ˈdɪdʒɪtəl sərˈtɪfɪkət/',
        meaningVi: 'chứng thư số xác nhận chủ sở hữu hợp pháp của Public Key (HTTPS)',
        exampleEn: 'Browsers inspect the website digital certificate before showing the padlock icon.',
        exampleVi: 'Trình duyệt kiểm tra chứng thư số của trang web trước khi hiện biểu tượng ổ khóa.'
      }
    ],
    questions: [
      {
        prompt: 'What is the main challenge with symmetric encryption over a public network?',
        options: [
          'Both sender and receiver must somehow share the exact same secret key without anyone intercepting it',
          'Symmetric encryption cannot encrypt numbers',
          'It requires printing passwords on paper',
          'Private keys expire every 2 seconds'
        ],
        correctAnswer:
          'Both sender and receiver must somehow share the exact same secret key without anyone intercepting it',
        explanationVi:
          'Bài toán trao đổi khóa: nếu gửi chung 1 chìa khóa qua mạng công cộng mà bị nghe lén thì kẻ tấn công sẽ giải mã được toàn bộ.'
      },
      {
        prompt: 'In asymmetric cryptography, which key should NEVER be shared with anyone?',
        options: ['The private key', 'The public key', 'The server domain name', 'The HTML title'],
        correctAnswer: 'The private key',
        explanationVi:
          'Public key có thể chia sẻ công khai để mọi người mã hóa gửi tới bạn; chỉ Private key mới mở khóa được và phải giữ bí mật tuyệt đối.'
      },
      {
        prompt: 'How do modern HTTPS websites combine both methods safely?',
        options: [
          'Use public-key cryptography to establish trust and exchange a symmetric session key cleanly',
          'Use plain text first and encrypt only after logout',
          'Send the private key inside a GET URL parameter',
          'Turn off encryption when traffic increases'
        ],
        correctAnswer:
          'Use public-key cryptography to establish trust and exchange a symmetric session key cleanly',
        explanationVi:
          'TLS dùng bất đối xứng lúc bắt tay ban đầu để trao đổi an toàn một khóa phiên đối xứng (AES) nhanh gấp hàng nghìn lần cho dữ liệu sau đó.'
      }
    ],
    dictationClips: [
      {
        id: 'sec-1',
        fullEn: 'Anyone can lock a message with your public key, but only your private key can unlock it.',
        maskedEn: 'Anyone can lock a message with your ___ key, but only your private key can unlock it.',
        answers: ['public'],
        translationVi: 'Ai cũng có thể khóa tin nhắn bằng khóa công khai của bạn, nhưng chỉ khóa bí mật của bạn mới mở được.',
        tipVi: 'PUB-lic (nhấn âm 1): công khai.'
      },
      {
        id: 'sec-2',
        fullEn: 'Guessing a 256-bit encryption key by brute force would take billions of years.',
        maskedEn: 'Guessing a 256-bit ___ key by brute force would take billions of years.',
        answers: ['encryption'],
        translationVi: 'Đoán mò một khóa mã hóa 256-bit bằng cách thử tất cả tổ hợp sẽ mất hàng tỷ năm.',
        tipVi: 'en-CRYP-tion (nhấn ngay âm trước -tion).'
      }
    ]
  },
  {
    slug: 'it-mind-behind-linux-linus',
    titleEn: 'The Mind Behind Linux & Open-Source Engineering Culture',
    titleVi: 'Tư duy tạo ra Linux & Văn hóa kỹ thuật Mã nguồn mở (Linus Torvalds)',
    topic: 'Engineering Culture',
    level: 'B2-C1',
    speaker: 'Linus Torvalds',
    channelName: 'TED',
    youtubeId: 'o8NPllzkFhE',
    durationMinutes: 21,
    hasViSub: true,
    hasEnSub: true,
    sortOrder: 8,
    summaryVi:
      'Buổi phỏng vấn hiếm hoi của Linus Torvalds — người tạo ra Linux và Git — trên sân khấu TED. Luyện nghe tiếng Anh tự nhiên trong phỏng vấn kỹ thuật (giọng Phần Lan pha Mỹ chuẩn mực, rõ ý), tư duy "good taste" trong viết code và cách quản lý dự án mã nguồn mở lớn nhất lịch sử.',
    keyPhrases: [
      {
        phrase: 'open-source collaboration',
        phonetic: '/ˌəʊpən ˈsɔːrs kəˌlæbəˈreɪʃən/',
        meaningVi: 'cộng tác phát triển mã nguồn mở giữa hàng nghìn lập trình viên',
        exampleEn: 'Git was built in two weeks to support massive open-source collaboration.',
        exampleVi: 'Git được xây dựng trong 2 tuần để phục vụ cộng tác mã nguồn mở quy mô lớn.'
      },
      {
        phrase: 'good taste in code',
        phonetic: '/ɡʊd teɪst ɪn kəʊd/',
        meaningVi: 'gu thẩm mỹ tinh tế trong thiết kế code (loại bỏ các trường hợp đặc biệt rườm rà)',
        exampleEn: 'Having good taste in code means rewriting edge cases so they disappear cleanly.',
        exampleVi: 'Có gu code tốt nghĩa là viết lại cấu trúc để các trường hợp ngoại lệ tự biến mất gọn gàng.'
      },
      {
        phrase: 'maintainability',
        phonetic: '/meɪnˌteɪnəˈbɪləti/',
        meaningVi: 'tính dễ bảo trì lâu dài của mã nguồn',
        exampleEn: 'Senior engineers value simplicity and maintainability over clever one-liners.',
        exampleVi: 'Kỹ sư senior coi trọng sự đơn giản và dễ bảo trì hơn các dòng code mẹo khó hiểu.'
      },
      {
        phrase: 'scratch your own itch',
        phonetic: '/skrætʃ jʊr əʊn ɪtʃ/',
        meaningVi: 'tự tạo công cụ để giải quyết đúng nỗi đau thực tế của chính mình',
        exampleEn: 'Many great developer tools start because engineers scratch their own itch.',
        exampleVi: 'Nhiều công cụ lập trình tuyệt vời ra đời khi kỹ sư tự giải quyết vấn đề của chính họ.'
      }
    ],
    questions: [
      {
        prompt: 'Why did Linus Torvalds originally create Git in 2005?',
        options: [
          'To manage thousands of distributed Linux kernel contributors safely and cleanly',
          'To replace SQL Server databases',
          'To compete with TED Talks video streaming',
          'To encrypt browser cookies'
        ],
        correctAnswer: 'To manage thousands of distributed Linux kernel contributors safely and cleanly',
        explanationVi:
          'Linus tạo ra Git vì cần một công cụ quản lý mã nguồn phân tán đủ nhanh và tin cậy để điều phối hàng nghìn lập trình viên đóng góp vào Linux kernel.'
      },
      {
        prompt: 'What does Linus mean by "good taste" in software engineering?',
        options: [
          'Structuring data cleanly so special if/else edge cases are eliminated naturally',
          'Writing as many lines of code per day as possible',
          'Choosing dark-mode themes in an IDE',
          'Never accepting Pull Requests from teammates'
        ],
        correctAnswer: 'Structuring data cleanly so special if/else edge cases are eliminated naturally',
        explanationVi:
          '"Good taste" được Linus minh họa bằng việc thay vì thêm câu if xử lý riêng trường hợp đầu/cuối danh sách liên kết, ta đổi cách dùng con trỏ để logic thống nhất một đường duy nhất.'
      },
      {
        prompt: 'What keeps Linus excited about open source after decades?',
        options: [
          'Working together with smart people worldwide to solve practical engineering problems',
          'Writing PowerPoint slides every morning',
          'Working completely isolated from all feedback',
          'Avoiding version control tools'
        ],
        correctAnswer: 'Working together with smart people worldwide to solve practical engineering problems',
        explanationVi:
          'Dù tự nhận không phải người thích giao tiếp xã giao, Linus nhấn mạnh niềm vui làm việc cùng cộng đồng kỹ sư giỏi khắp thế giới để tạo giá trị thực.'
      }
    ],
    dictationClips: [
      {
        id: 'linus-1',
        fullEn: 'Sometimes you can look at a problem from a different angle and rewrite it so the special case goes away.',
        maskedEn: 'Sometimes you can look at a problem from a different angle and ___ it so the special case goes away.',
        answers: ['rewrite'],
        translationVi: 'Đôi khi bạn có thể nhìn bài toán ở góc độ khác và viết lại để trường hợp đặc biệt tự biến mất.',
        tipVi: 're-WRITE (nhấn âm 2): viết lại cấu trúc code.'
      },
      {
        id: 'linus-2',
        fullEn: 'Open source works best when people solve real technical problems they genuinely care about.',
        maskedEn: 'Open source works best when people solve real ___ problems they genuinely care about.',
        answers: ['technical'],
        translationVi: 'Mã nguồn mở hiệu quả nhất khi mọi người giải quyết các bài toán kỹ thuật thực tế mà họ thật sự quan tâm.',
        tipVi: 'TECH-ni-cal (nhấn âm 1): thuộc về kỹ thuật.'
      }
    ]
  }
];

export const IT_GLOSSARY_SEED = [
  // Backend & API (9)
  {
    id: 'g-payload',
    domain: 'Backend & API',
    term: 'payload',
    phonetic: '/ˈpeɪləʊd/',
    partOfSpeech: 'noun',
    meaningVi: 'phần dữ liệu cốt lõi bên trong request/response API (thường là JSON body)',
    isFalseFriend: true,
    everydayMeaningVi: 'tải trọng hàng hóa trên máy bay / xe tải',
    exampleEn: 'Validate the incoming JSON payload before writing to SQL Server.',
    exampleVi: 'Hãy kiểm tra tính hợp lệ của payload JSON đầu vào trước khi ghi xuống SQL Server.',
    memoryTip: 'Tách biệt với HTTP headers — payload là phần "hàng chính" được gửi đi.'
  },
  {
    id: 'g-idempotent',
    domain: 'Backend & API',
    term: 'idempotent',
    phonetic: '/ˌaɪdɪmˈpəʊtənt/',
    partOfSpeech: 'adjective',
    meaningVi: 'có tính lũy đẳng (gửi lặp lại N lần vẫn cho kết quả y như gửi 1 lần)',
    isFalseFriend: false,
    exampleEn: 'DELETE and PUT endpoints should be idempotent across network retries.',
    exampleVi: 'Các endpoint DELETE và PUT nên đảm bảo tính lũy đẳng khi mạng gửi lại.',
    memoryTip: 'Nhấn âm 3: i-dem-PO-tent.'
  },
  {
    id: 'g-deprecated',
    domain: 'Backend & API',
    term: 'deprecated',
    phonetic: '/ˈdeprəkeɪtɪd/',
    partOfSpeech: 'adjective',
    meaningVi: 'bị đánh dấu lỗi thời, không khuyến khích dùng tiếp (sắp bị xóa ở bản sau)',
    isFalseFriend: true,
    everydayMeaningVi: 'bị chê bai / phản đối (dễ bị hiểu nhầm là "đã xóa hoàn toàn")',
    exampleEn: 'Replace deprecated v1 endpoints before the December sunset date.',
    exampleVi: 'Hãy thay thế các endpoint v1 đã deprecated trước ngày ngừng hỗ trợ tháng 12.',
    memoryTip: 'DE-pre-ca-ted = tạm vẫn chạy nhưng có cảnh báo để chuyển hướng sớm.'
  },
  {
    id: 'g-rate-limit',
    domain: 'Backend & API',
    term: 'rate limit',
    phonetic: '/ˈreɪt lɪmɪt/',
    partOfSpeech: 'noun',
    meaningVi: 'ngưỡng giới hạn số lượt gọi API trong một khung thời gian',
    isFalseFriend: false,
    exampleEn: 'Exponential backoff helps clients recover gracefully after hitting a rate limit.',
    exampleVi: 'Chờ tăng dần theo cấp số nhân giúp client phục hồi êm sau khi chạm rate limit.',
    memoryTip: 'Thường đi kèm HTTP 429 Too Many Requests.'
  },
  {
    id: 'g-argument',
    domain: 'Backend & API',
    term: 'argument',
    phonetic: '/ˈɑːrɡjumənt/',
    partOfSpeech: 'noun',
    meaningVi: 'đối số thực tế truyền vào khi gọi một hàm hoặc tham số dòng lệnh CLI',
    isFalseFriend: true,
    everydayMeaningVi: 'cuộc cãi vã / tranh luận nảy lửa',
    exampleEn: 'Pass the database ID as the second argument to the helper function.',
    exampleVi: 'Truyền ID cơ sở dữ liệu làm đối số thứ hai vào hàm tiện ích.',
    memoryTip: 'AR-gu-ment (nhấn âm 1): tránh nhầm nghĩa "tranh cãi" khi đọc tài liệu code!'
  },
  {
    id: 'g-exception',
    domain: 'Backend & API',
    term: 'exception',
    phonetic: '/ɪkˈsepʃən/',
    partOfSpeech: 'noun',
    meaningVi: 'lỗi ngoại lệ phát sinh lúc chương trình đang chạy (cần try/catch xử lý)',
    isFalseFriend: true,
    everydayMeaningVi: 'ngoại lệ thông thường ("make an exception" = ưu ái riêng)',
    exampleEn: 'Uncaught exceptions crash the Node.js worker process if unhandled.',
    exampleVi: 'Các lỗi ngoại lệ không được bắt sẽ làm sập tiến trình Node.js worker.',
    memoryTip: 'ex-CEP-tion (nhấn âm 2): đi cùng động từ "throw" và "catch".'
  },
  {
    id: 'g-breaking-change',
    domain: 'Backend & API',
    term: 'breaking change',
    phonetic: '/ˈbreɪkɪŋ tʃeɪndʒ/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'thay đổi phá vỡ tương thích ngược (buộc client/caller phải sửa code theo)',
    isFalseFriend: false,
    exampleEn: 'Renaming an existing JSON key is considered a breaking change.',
    exampleVi: 'Đổi tên một khóa JSON đang tồn tại được xem là thay đổi phá vỡ tương thích.',
    memoryTip: 'Luôn kiểm tra mục Breaking Changes trước khi nâng phiên bản thư viện.'
  },
  {
    id: 'g-webhook',
    domain: 'Backend & API',
    term: 'webhook',
    phonetic: '/ˈwebhʊk/',
    partOfSpeech: 'noun',
    meaningVi: 'cơ chế đẩy sự kiện HTTP ngược từ server này sang server khác theo thời gian thực',
    isFalseFriend: false,
    exampleEn: 'Stripe triggers a webhook event to our API as soon as payment succeeds.',
    exampleVi: 'Stripe bắn một sự kiện webhook tới API của tụi mình ngay khi thanh toán thành công.',
    memoryTip: 'Ngược với polling (hỏi thăm liên tục): webhook tự "móc" báo sang khi có việc.'
  },
  {
    id: 'g-backward-compatible',
    domain: 'Backend & API',
    term: 'backward compatible',
    phonetic: '/ˈbækwərd kəmˈpætəbl/',
    partOfSpeech: 'adjective phrase',
    meaningVi: 'tương thích ngược (bản mới vẫn chạy trơn tru với dữ liệu/client cũ)',
    isFalseFriend: false,
    exampleEn: 'Keep API schemas backward compatible by making new fields optional.',
    exampleVi: 'Giữ schema API tương thích ngược bằng cách để các trường mới ở dạng tùy chọn.',
    memoryTip: 'com-PA-ti-ble (nhấn âm 2).'
  },

  // Frontend & UI (9)
  {
    id: 'g-boilerplate',
    domain: 'Frontend & UI',
    term: 'boilerplate',
    phonetic: '/ˈbɔɪlərpleɪt/',
    partOfSpeech: 'noun',
    meaningVi: 'đoạn code khung lặp đi lặp lại ở mọi file mà ít thay đổi',
    isFalseFriend: true,
    everydayMeaningVi: 'tấm thép làm nồi hơi công nghiệp',
    exampleEn: 'Modern hooks reduce the boilerplate needed for state management.',
    exampleVi: 'Các hook hiện đại giúp giảm bớt đoạn code khung rườm rà khi quản lý state.',
    memoryTip: 'Code rập khuôn cần viết lặp đi lặp lại mỗi khi tạo component mới.'
  },
  {
    id: 'g-race-condition',
    domain: 'Frontend & UI',
    term: 'race condition',
    phonetic: '/ˈreɪs kənˈdɪʃən/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'lỗi tranh đua bất đồng bộ (response gửi trước lại về sau, ghi đè kết quả mới)',
    isFalseFriend: false,
    exampleEn: 'Use an AbortController cleanup in useEffect to prevent search race conditions.',
    exampleVi: 'Dùng AbortController trong cleanup của useEffect để tránh lỗi race condition khi tìm kiếm.',
    memoryTip: 'Hai request "chạy đua" về đích: cái chậm hơn về sau lại đè lên dữ liệu mới.'
  },
  {
    id: 'g-debounce',
    domain: 'Frontend & UI',
    term: 'debounce',
    phonetic: '/diːˈbaʊns/',
    partOfSpeech: 'verb / noun',
    meaningVi: 'trì hoãn gọi hàm cho tới khi người dùng ngừng gõ/thao tác đủ X mili-giây',
    isFalseFriend: false,
    exampleEn: 'Debounce the search input by 300ms so you do not flood the API on every keystroke.',
    exampleVi: 'Hãy debounce ô tìm kiếm 300ms để không dội API ở mỗi lần gõ phím.',
    memoryTip: 'Khác với throttle (chạy đều đặn mỗi X ms); debounce đợi "dừng hẳn tay" mới bắn.'
  },
  {
    id: 'g-rerender',
    domain: 'Frontend & UI',
    term: 'unnecessary re-render',
    phonetic: '/ʌnˈnesəsəri ˌriːˈrendər/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'việc React vẽ lại giao diện không cần thiết gây giật lag',
    isFalseFriend: false,
    exampleEn: 'Memoizing callbacks prevents unnecessary re-renders in large data tables.',
    exampleVi: 'Ghi nhớ hàm callback giúp tránh render lại thừa thãi trên các bảng dữ liệu lớn.',
    memoryTip: 'Re-render = vẽ lại cây DOM ảo/thật.'
  },
  {
    id: 'g-hydration',
    domain: 'Frontend & UI',
    term: 'hydration',
    phonetic: '/haɪˈdreɪʃən/',
    partOfSpeech: 'noun',
    meaningVi: 'quá trình trình duyệt gắn logic/event JavaScript vào HTML tĩnh do server render sẵn',
    isFalseFriend: true,
    everydayMeaningVi: 'cấp nước / dưỡng ẩm cho cơ thể hoặc làn da',
    exampleEn: 'A hydration mismatch occurs when server HTML differs from initial client render.',
    exampleVi: 'Lỗi lệch hydration xảy ra khi HTML server khác với lần render đầu trên trình duyệt.',
    memoryTip: 'HTML tĩnh khô khan được "tưới nước" JS để sống dậy có tương tác.'
  },
  {
    id: 'g-responsive-layout',
    domain: 'Frontend & UI',
    term: 'responsive layout',
    phonetic: '/rɪˈspɒnsɪv ˈleɪaʊt/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'bố cục giao diện tự co giãn linh hoạt theo màn hình mobile, tablet và desktop',
    isFalseFriend: false,
    exampleEn: 'Test your responsive layout at 375px and 1280px viewports before shipping.',
    exampleVi: 'Kiểm tra giao diện co giãn ở kích thước 375px và 1280px trước khi phát hành.',
    memoryTip: 're-SPON-sive (nhấn âm 2).'
  },
  {
    id: 'g-accessibility',
    domain: 'Frontend & UI',
    term: 'accessibility (a11y)',
    phonetic: '/əkˌsesəˈbɪləti/',
    partOfSpeech: 'noun',
    meaningVi: 'khả năng tiếp cận giao diện cho mọi người dùng (kể cả điều khiển bàn phím & screen reader)',
    isFalseFriend: false,
    exampleEn: 'Adding aria-label attributes improves accessibility across interactive buttons.',
    exampleVi: 'Thêm thuộc tính aria-label giúp cải thiện khả năng tiếp cận cho các nút bấm.',
    memoryTip: 'Viết tắt a11y vì giữa chữ a và y có đúng 11 chữ cái.'
  },
  {
    id: 'g-library',
    domain: 'Frontend & UI',
    term: 'library',
    phonetic: '/ˈlaɪbrəri/',
    partOfSpeech: 'noun',
    meaningVi: 'thư viện mã nguồn có sẵn các hàm/component để dev chủ động gọi vào dự án',
    isFalseFriend: true,
    everydayMeaningVi: 'thư viện đọc sách vật lý ở trường học / thành phố',
    exampleEn: 'React is a UI library whereas Next.js is a full-stack framework.',
    exampleVi: 'React là một thư viện giao diện trong khi Next.js là một framework toàn diện.',
    memoryTip: 'Phân biệt Library (bạn gọi nó) vs Framework (nó điều khiển luồng của bạn).'
  },
  {
    id: 'g-state-drift',
    domain: 'Frontend & UI',
    term: 'stale closure',
    phonetic: '/steɪl ˈkləʊʒər/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'lỗi callback giữ nhầm giá trị state cũ từ lần render trước đó',
    isFalseFriend: false,
    exampleEn: 'Stale closures inside setInterval can be fixed by using functional state updates.',
    exampleVi: 'Lỗi giữ giá trị cũ trong setInterval sửa được bằng cách truyền hàm cập nhật prev => prev + 1.',
    memoryTip: 'Stale = cũ kỹ hết hạn; Closure = bao đóng hàm trong JS.'
  },

  // Database & SQL (9)
  {
    id: 'g-table-scan',
    domain: 'Database & SQL',
    term: 'full table scan',
    phonetic: '/fʊl ˈteɪbl skæn/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'quét tuần tự toàn bộ bảng SQL (chậm khi bảng có hàng triệu dòng)',
    isFalseFriend: false,
    exampleEn: 'Wrapping an indexed column in a function often forces a full table scan.',
    exampleVi: 'Bọc cột đã đánh index trong một hàm xử lý thường ép SQL phải quét toàn bảng.',
    memoryTip: 'Hiệu năng tốt là Index Seek; Full Table Scan là dấu hiệu cần tối ưu.'
  },
  {
    id: 'g-deadlock',
    domain: 'Database & SQL',
    term: 'deadlock',
    phonetic: '/ˈdedlɒk/',
    partOfSpeech: 'noun',
    meaningVi: 'khóa chết chéo (hai transaction chờ nhau nhả khóa vĩnh viễn khiến DB phải hủy 1 bên)',
    isFalseFriend: false,
    exampleEn: 'Always access tables in the same deterministic order to avoid deadlocks.',
    exampleVi: 'Luôn truy cập các bảng theo cùng một thứ tự nhất định để tránh deadlock.',
    memoryTip: 'A giữ khóa 1 chờ khóa 2; B giữ khóa 2 chờ khóa 1 → kẹt cứng!'
  },
  {
    id: 'g-idempotent-migration',
    domain: 'Database & SQL',
    term: 'idempotent migration',
    phonetic: '/ˌaɪdɪmˈpəʊtənt maɪˈɡreɪʃən/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'script cập nhật schema DB có thể chạy lại nhiều lần mà không gây lỗi trùng bảng/cột',
    isFalseFriend: false,
    exampleEn: 'Use IF OBJECT_ID(...) IS NULL to keep SQL Server migrations idempotent.',
    exampleVi: 'Dùng IF OBJECT_ID(...) IS NULL để giữ cho script migration SQL Server chạy lại an toàn.',
    memoryTip: 'mi-GRA-tion (nhấn âm 2): chuyển đổi cấu trúc bảng.'
  },
  {
    id: 'g-query-plan',
    domain: 'Database & SQL',
    term: 'execution plan',
    phonetic: '/ˌeksɪˈkjuːʃən plæn/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'kế hoạch thực thi mà SQL optimizer chọn để chạy câu query',
    isFalseFriend: false,
    exampleEn: 'Inspect the execution plan in SSMS to spot expensive key lookups.',
    exampleVi: 'Kiểm tra execution plan trong SSMS để phát hiện các bước tra cứu tốn kém.',
    memoryTip: 'ex-e-CU-tion: bấm Ctrl+M trong SSMS là thấy ngay.'
  },
  {
    id: 'g-connection-pool',
    domain: 'Database & SQL',
    term: 'connection pool',
    phonetic: '/kəˈnekʃən puːl/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'bể kết nối tái sử dụng sẵn tới DB (tránh tốn công bắt tay mở kết nối mới liên tục)',
    isFalseFriend: false,
    exampleEn: 'Exhausting the connection pool leaves incoming API requests hanging until timeout.',
    exampleVi: 'Làm cạn kiệt connection pool khiến các request API đến sau bị treo cho tới khi timeout.',
    memoryTip: 'Pool = hồ bơi giữ sẵn 10–20 kết nối dùng luân phiên.'
  },
  {
    id: 'g-normalization',
    domain: 'Database & SQL',
    term: 'normalization',
    phonetic: '/ˌnɔːrməlaɪˈzeɪʃən/',
    partOfSpeech: 'noun',
    meaningVi: 'chuẩn hóa bảng dữ liệu để giảm trùng lặp và đảm bảo toàn vẹn',
    isFalseFriend: false,
    exampleEn: 'Database normalization splits repeated customer details into a separate table.',
    exampleVi: 'Chuẩn hóa DB tách thông tin khách hàng bị lặp sang một bảng riêng.',
    memoryTip: 'nor-ma-li-ZA-tion (nhấn âm -ZA-).'
  },
  {
    id: 'g-n-plus-one',
    domain: 'Database & SQL',
    term: 'N+1 query problem',
    phonetic: '/ˌen plʌs wʌn ˈkwɪəri ˈprɒbləm/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'lỗi hiệu năng gọi 1 query lấy danh sách rồi lặp N lần gọi thêm từng query con',
    isFalseFriend: false,
    exampleEn: 'Replacing N+1 queries with a single JOIN cut endpoint time from 900ms to 18ms.',
    exampleVi: 'Thay lỗi N+1 bằng một lệnh JOIN giúp giảm thời gian endpoint từ 900ms xuống 18ms.',
    memoryTip: 'Thấy query nằm trong vòng for → cẩn thận lỗi N+1!'
  },
  {
    id: 'g-seed-data',
    domain: 'Database & SQL',
    term: 'seed data',
    phonetic: '/siːd ˈdeɪtə/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'dữ liệu khởi tạo mẫu ban đầu nạp vào DB khi dựng mới hệ thống',
    isFalseFriend: false,
    exampleEn: 'Seed data gives new developers ready-to-test decks and users right away.',
    exampleVi: 'Seed data giúp lập trình viên mới có sẵn bộ thẻ và tài khoản để test ngay.',
    memoryTip: 'Seed = hạt giống gieo vào đất DB trống.'
  },
  {
    id: 'g-acid',
    domain: 'Database & SQL',
    term: 'atomic transaction',
    phonetic: '/əˈtɒmɪk trænˈzækʃən/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'giao dịch nguyên tử (hoặc thành công toàn bộ các bước, hoặc hủy rollback hết)',
    isFalseFriend: false,
    exampleEn: 'Wrap balance deduction and order creation in an atomic transaction.',
    exampleVi: 'Hãy bọc bước trừ tiền và tạo đơn vào chung một giao dịch nguyên tử.',
    memoryTip: 'a-TO-mic (nhấn âm 2): "all or nothing" — không bao giờ làm nửa vời.'
  },

  // Git & Agile (9)
  {
    id: 'g-commit',
    domain: 'Git & Agile',
    term: 'commit',
    phonetic: '/kəˈmɪt/',
    partOfSpeech: 'verb / noun',
    meaningVi: 'ghi nhận một mốc thay đổi code vào lịch sử Git (hoặc xác nhận giao dịch SQL)',
    isFalseFriend: true,
    everydayMeaningVi: 'phạm tội ("commit a crime") / cam kết gắn bó ("commit to someone")',
    exampleEn: 'Squash tiny fixup commits before merging your pull request.',
    exampleVi: 'Gộp các commit sửa vặt lại trước khi merge pull request của bạn.',
    memoryTip: 'Nhấn âm 2: com-MIT.'
  },
  {
    id: 'g-flag',
    domain: 'Git & Agile',
    term: 'feature flag',
    phonetic: '/ˈfiːtʃər flæɡ/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'công tắc cấu hình bật/tắt tính năng mới ngay lúc chạy mà không cần deploy lại code',
    isFalseFriend: true,
    everydayMeaningVi: 'lá cờ quốc gia ("flag")',
    exampleEn: 'Ship the unfinished UI behind a feature flag so staging stays safe.',
    exampleVi: 'Đẩy giao diện đang làm sau một feature flag để môi trường staging vẫn an toàn.',
    memoryTip: 'Command-line flag (`--reason=...`) và Feature flag đều là "cờ cấu hình".'
  },
  {
    id: 'g-technical-debt',
    domain: 'Git & Agile',
    term: 'technical debt',
    phonetic: '/ˈteknɪkəl det/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'nợ kỹ thuật (chi phí sửa chữa về sau do chọn giải pháp làm nhanh, cắt góc hiện tại)',
    isFalseFriend: false,
    exampleEn: 'Dedicate 20% of each sprint to paying down critical technical debt.',
    exampleVi: 'Dành 20% mỗi sprint để trả các khoản nợ kỹ thuật quan trọng.',
    memoryTip: 'Chữ "b" trong "debt" (/det/) là ÂM CÂM — không đọc là "đép-bờ-tờ".'
  },
  {
    id: 'g-resolve',
    domain: 'Git & Agile',
    term: 'resolve conflicts',
    phonetic: '/rɪˈzɒlv ˈkɒnflɪkts/',
    partOfSpeech: 'verb phrase',
    meaningVi: 'xử lý hợp nhất các dòng code bị xung đột giữa hai nhánh Git',
    isFalseFriend: true,
    everydayMeaningVi: 'nghị quyết / sự quyết tâm ("New Year resolution")',
    exampleEn: 'Pull main into your branch and resolve conflicts in Navbar.jsx.',
    exampleVi: 'Kéo nhánh main về nhánh của bạn và xử lý xung đột ở file Navbar.jsx.',
    memoryTip: 'Cũng dùng cho "resolve a Promise" (trả kết quả thành công của JS Promise) và "resolve a DNS name".'
  },
  {
    id: 'g-blocker',
    domain: 'Git & Agile',
    term: 'blocker',
    phonetic: '/ˈblɒkər/',
    partOfSpeech: 'noun',
    meaningVi: 'rào cản kỹ thuật đang làm kẹt công việc trong Daily Standup hoặc PR review',
    isFalseFriend: false,
    exampleEn: 'I have a blocker waiting for staging database permissions.',
    exampleVi: 'Mình đang bị vướng một điểm chặn vì còn chờ cấp quyền database staging.',
    memoryTip: 'Trong Standup 3 câu: Yesterday — Today — Blockers!'
  },
  {
    id: 'g-scope-creep',
    domain: 'Git & Agile',
    term: 'scope creep',
    phonetic: '/ˈskəʊp kriːp/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'tình trạng yêu cầu phình to dần ngoài phạm vi ban đầu trong khi deadline giữ nguyên',
    isFalseFriend: false,
    exampleEn: 'Document acceptance criteria clearly to prevent scope creep mid-sprint.',
    exampleVi: 'Ghi rõ tiêu chí nghiệm thu để ngăn tình trạng phình yêu cầu giữa sprint.',
    memoryTip: 'Creep = bò lén lút vào thêm từng chút một.'
  },
  {
    id: 'g-cherry-pick',
    domain: 'Git & Agile',
    term: 'cherry-pick',
    phonetic: '/ˈtʃeri pɪk/',
    partOfSpeech: 'verb',
    meaningVi: 'nhặt đúng 1 commit cụ thể từ nhánh khác đưa sang nhánh hiện tại',
    isFalseFriend: false,
    exampleEn: 'Let us cherry-pick that hotfix commit onto the release branch.',
    exampleVi: 'Tụi mình nhặt riêng commit vá nóng đó sang nhánh phát hành nhé.',
    memoryTip: 'Hái đúng quả cherry ngon nhất thay vì merge cả cây.'
  },
  {
    id: 'g-retrospective',
    domain: 'Git & Agile',
    term: 'retrospective',
    phonetic: '/ˌretrəˈspektɪv/',
    partOfSpeech: 'noun',
    meaningVi: 'buổi họp nhìn lại cuối Sprint (điều gì làm tốt, điều gì cần cải thiện)',
    isFalseFriend: false,
    exampleEn: 'During the retrospective, the team agreed to keep PRs under 300 lines.',
    exampleVi: 'Trong buổi họp nhìn lại sprint, cả nhóm thống nhất giữ PR dưới 300 dòng.',
    memoryTip: 'Hay viết tắt gọn trong team là "Retro".'
  },
  {
    id: 'g-edge-case',
    domain: 'Git & Agile',
    term: 'edge case',
    phonetic: '/ˈedʒ keɪs/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'trường hợp biên hiếm gặp (chuỗi rỗng, tiếng Việt có dấu, 0 phần tử, timeout)',
    isFalseFriend: false,
    exampleEn: 'Did you test the edge case where the API key header is empty?',
    exampleVi: 'Bạn đã test tình huống biên khi header API key bị để trống chưa?',
    memoryTip: 'Thường là câu hỏi cửa miệng của Senior khi review code.'
  },

  // DevOps & Cloud (9)
  {
    id: 'g-pipeline',
    domain: 'DevOps & Cloud',
    term: 'CI/CD pipeline',
    phonetic: '/ˌsiː aɪ siː ˈdiː ˈpaɪplaɪn/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'chuỗi tự động tích hợp, kiểm thử và triển khai phần mềm liên tục',
    isFalseFriend: true,
    everydayMeaningVi: 'đường ống dẫn dầu / cấp nước ngầm',
    exampleEn: 'Every push to main triggers the automated test and deploy pipeline.',
    exampleVi: 'Mỗi lần đẩy code lên main đều kích hoạt luồng test và deploy tự động.',
    memoryTip: 'PIPE-line (nhấn âm 1).'
  },
  {
    id: 'g-rollback',
    domain: 'DevOps & Cloud',
    term: 'rollback',
    phonetic: '/ˈrəʊlbæk/',
    partOfSpeech: 'noun / verb',
    meaningVi: 'lùi về phiên bản ổn định trước đó khi bản mới phát sinh lỗi',
    isFalseFriend: false,
    exampleEn: 'Keep the previous release artifact ready for a one-click rollback.',
    exampleVi: 'Luôn giữ sẵn gói phát hành cũ để có thể rollback chỉ bằng một cú bấm.',
    memoryTip: 'ROLL-back: quay ngược lại.'
  },
  {
    id: 'g-reverse-proxy',
    domain: 'DevOps & Cloud',
    term: 'reverse proxy',
    phonetic: '/rɪˈvɜːrs ˈprɒksi/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'máy chủ trung gian đứng trước nhận request rồi chuyển tiếp về backend (như IIS ARR, Nginx)',
    isFalseFriend: false,
    exampleEn: 'IIS acts as a reverse proxy forwarding /api/* requests to Node on port 4001.',
    exampleVi: 'IIS đóng vai trò reverse proxy chuyển tiếp các request /api/* về Node cổng 4001.',
    memoryTip: 'Giống lễ tân đứng trước cửa (8080) chuyển khách vào đúng phòng backend (4001).'
  },
  {
    id: 'g-bottleneck',
    domain: 'DevOps & Cloud',
    term: 'bottleneck',
    phonetic: '/ˈbɒtlnek/',
    partOfSpeech: 'noun',
    meaningVi: 'nút thắt cổ chai làm tắc nghẽn hiệu năng chung của toàn hệ thống',
    isFalseFriend: false,
    exampleEn: 'Profiling showed JSON serialization was our main CPU bottleneck.',
    exampleVi: 'Đo hiệu năng cho thấy bước chuyển đổi JSON là điểm nghẽn CPU chính.',
    memoryTip: 'Nút thắt hẹp nhất quyết định tốc độ cả dây chuyền.'
  },
  {
    id: 'g-latency',
    domain: 'DevOps & Cloud',
    term: 'latency',
    phonetic: '/ˈleɪtənsi/',
    partOfSpeech: 'noun',
    meaningVi: 'độ trễ thời gian phản hồi mạng hoặc truy vấn (đo bằng ms)',
    isFalseFriend: true,
    everydayMeaningVi: 'dễ bị nhầm với "throughput" (số request/giây) hoặc trạng thái ngủ ẩn',
    exampleEn: 'Deploying API workers close to the database slashes query latency.',
    exampleVi: 'Đặt worker API cạnh cơ sở dữ liệu giúp giảm mạnh độ trễ truy vấn.',
    memoryTip: 'LA-ten-cy: càng thấp càng nhanh!'
  },
  {
    id: 'g-graceful-shutdown',
    domain: 'DevOps & Cloud',
    term: 'graceful shutdown',
    phonetic: '/ˈɡreɪsfəl ˈʃʌtdaʊn/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'tắt tiến trình server một cách êm đẹp (xử lý nốt request đang dở trước khi thoát)',
    isFalseFriend: false,
    exampleEn: 'On SIGTERM, perform a graceful shutdown so active requests do not fail with 502.',
    exampleVi: 'Khi nhận SIGTERM, hãy tắt server êm đẹp để các request đang chạy không bị lỗi 502.',
    memoryTip: 'Graceful = thanh lịch, gọn gàng, không ngắt ngang xương.'
  },
  {
    id: 'g-health-check',
    domain: 'DevOps & Cloud',
    term: 'health check',
    phonetic: '/ˈhelθ tʃek/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'endpoint kiểm tra định kỳ xem service và DB còn sống khỏe hay không',
    isFalseFriend: false,
    exampleEn: 'The deploy workflow verifies /api/health before marking the release green.',
    exampleVi: 'Quy trình deploy kiểm tra /api/health trước khi xác nhận bản phát hành đạt.',
    memoryTip: 'Chính là bước Verify Backend Health trong workflow IIS của bạn!'
  },
  {
    id: 'g-single-point-of-failure',
    domain: 'DevOps & Cloud',
    term: 'single point of failure',
    phonetic: '/ˌsɪŋɡl ˈpɔɪnt əv ˈfeɪljər/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'điểm lỗi đơn lẻ (một thành phần chết kéo theo sập toàn bộ hệ thống)',
    isFalseFriend: false,
    exampleEn: 'Running two API replicas behind a load balancer removes the single point of failure.',
    exampleVi: 'Chạy hai bản sao API sau bộ cân bằng tải giúp loại bỏ điểm lỗi đơn lẻ.',
    memoryTip: 'Hay viết tắt trong tài liệu là SPOF.'
  },
  {
    id: 'g-env-var',
    domain: 'DevOps & Cloud',
    term: 'environment variable',
    phonetic: '/ɪnˈvaɪrənmənt ˈveəriəbl/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'biến môi trường (.env) chứa khóa bí mật, cổng chạy và cấu hình theo từng máy',
    isFalseFriend: false,
    exampleEn: 'Never hardcode database passwords; inject them via environment variables.',
    exampleVi: 'Không bao giờ gõ cứng mật khẩu DB trong code; hãy nạp qua biến môi trường.',
    memoryTip: 'en-VI-ron-ment VA-ri-a-ble.'
  },

  // Security & Testing (9)
  {
    id: 'g-sanitization',
    domain: 'Security & Testing',
    term: 'input sanitization',
    phonetic: '/ˈɪnpʊt ˌsænɪtaɪˈzeɪʃən/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'lọc sạch và chuẩn hóa dữ liệu người dùng nhập vào để chặn mã độc XSS/Injection',
    isFalseFriend: false,
    exampleEn: 'Combine Zod schema validation with input sanitization on every POST route.',
    exampleVi: 'Kết hợp kiểm tra Zod schema với lọc dữ liệu đầu vào trên mọi route POST.',
    memoryTip: 'Sanitize = khử trùng dữ liệu bẩn từ bên ngoài trước khi đưa vào hệ thống.'
  },
  {
    id: 'g-parameterized-query',
    domain: 'Security & Testing',
    term: 'parameterized query',
    phonetic: '/pəˈræmɪtəraɪzd ˈkwɪəri/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'câu truy vấn tham số hóa (@Param) giúp chống triệt để lỗ hổng SQL Injection',
    isFalseFriend: false,
    exampleEn: 'Always pass user inputs via sql.NVarChar parameterized queries.',
    exampleVi: 'Luôn truyền dữ liệu người dùng qua câu truy vấn tham số hóa sql.NVarChar.',
    memoryTip: 'pa-RA-me-te-rized: truyền biến tách riêng khỏi cấu trúc lệnh SQL.'
  },
  {
    id: 'g-flaky-test',
    domain: 'Security & Testing',
    term: 'flaky test',
    phonetic: '/ˈfleɪki test/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'bài test chập chờn (không sửa code nhưng lúc pass lúc fail do phụ thuộc thời gian/mạng)',
    isFalseFriend: false,
    exampleEn: 'Hardcoded sleep timers inside E2E specs often create flaky tests.',
    exampleVi: 'Đặt timer sleep cứng trong test E2E thường tạo ra các bài test chập chờn.',
    memoryTip: 'Flaky = dễ bong tróc, không đáng tin.'
  },
  {
    id: 'g-regression',
    domain: 'Security & Testing',
    term: 'regression bug',
    phonetic: '/rɪˈɡreʃən bʌɡ/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'lỗi hồi quy (tính năng trước đây chạy bình thường nhưng bị hỏng lại sau khi sửa code mới)',
    isFalseFriend: false,
    exampleEn: 'Automated integration suites catch regression bugs before release.',
    exampleVi: 'Bộ test tích hợp tự động giúp bắt lỗi hồi quy trước khi phát hành.',
    memoryTip: 're-GRES-sion (nhấn âm 2): đi giật lùi lại.'
  },
  {
    id: 'g-smoke-test',
    domain: 'Security & Testing',
    term: 'smoke test',
    phonetic: '/ˈsməʊk test/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'kiểm tra nhanh luồng cốt lõi sau khi deploy xem hệ thống có "bốc khói" lỗi ngay không',
    isFalseFriend: false,
    exampleEn: 'Run a quick smoke test on /api/health and /login right after publishing to IIS.',
    exampleVi: 'Chạy smoke test nhanh trên /api/health và /login ngay sau khi publish lên IIS.',
    memoryTip: 'Thuật ngữ gốc từ thợ điện/phần cứng: bật nguồn lên xem mạch có bốc khói không!'
  },
  {
    id: 'g-mock',
    domain: 'Security & Testing',
    term: 'mock / stub',
    phonetic: '/mɒk/ · /stʌb/',
    partOfSpeech: 'verb / noun',
    meaningVi: 'giả lập đối tượng/API bên ngoài khi viết unit test để test chạy nhanh và cô lập',
    isFalseFriend: true,
    everydayMeaningVi: 'mock = chế giễu / nhạo báng ai đó',
    exampleEn: 'Mock the payment gateway response when testing timeout error handling.',
    exampleVi: 'Giả lập phản hồi cổng thanh toán khi viết test kiểm tra lỗi timeout.',
    memoryTip: 'Trong lập trình, mock là tạo "bản đóng thế" cho API thật.'
  },
  {
    id: 'g-thread-safe',
    domain: 'Security & Testing',
    term: 'thread',
    phonetic: '/θred/',
    partOfSpeech: 'noun',
    meaningVi: 'luồng thực thi song song (hoặc chuỗi thảo luận trong Slack/PR)',
    isFalseFriend: true,
    everydayMeaningVi: 'sợi chỉ khâu quần áo',
    exampleEn: 'Let us continue the API discussion in the Slack thread so the channel stays clean.',
    exampleVi: 'Tụi mình trao đổi tiếp về API trong luồng thread của Slack để kênh chính gọn gàng nhé.',
    memoryTip: 'Đọc rõ âm /θ/ ở đầu: /θred/.'
  },
  {
    id: 'g-vulnerability',
    domain: 'Security & Testing',
    term: 'vulnerability',
    phonetic: '/ˌvʌlnərəˈbɪləti/',
    partOfSpeech: 'noun',
    meaningVi: 'lỗ hổng bảo mật trong phần mềm hoặc thư viện phụ thuộc',
    isFalseFriend: false,
    exampleEn: 'Run npm audit regularly to patch critical dependency vulnerabilities.',
    exampleVi: 'Chạy npm audit định kỳ để vá các lỗ hổng bảo mật nghiêm trọng ở thư viện.',
    memoryTip: 'vul-ne-ra-BI-li-ty (nhấn âm -BI-).'
  },
  {
    id: 'g-least-privilege',
    domain: 'Security & Testing',
    term: 'principle of least privilege',
    phonetic: '/ˈprɪnsəpl əv liːst ˈprɪvəlɪdʒ/',
    partOfSpeech: 'noun phrase',
    meaningVi: 'nguyên tắc cấp quyền tối thiểu (chỉ cấp đúng quyền vừa đủ để hoàn thành tác vụ)',
    isFalseFriend: false,
    exampleEn: 'Follow the principle of least privilege when creating database service accounts.',
    exampleVi: 'Tuân thủ nguyên tắc quyền tối thiểu khi tạo tài khoản dịch vụ cho cơ sở dữ liệu.',
    memoryTip: 'Không bao giờ cấp quyền sysadmin/root cho web worker thông thường.'
  }
];

export const IT_DICTATION_DRILLS_SEED = [
  {
    id: 'drill-1',
    category: 'Daily Standup',
    level: 'A2-B1',
    speakerRole: 'Backend Developer',
    fullEn: 'Yesterday I resolved the merge conflict and deployed the hotfix to staging.',
    maskedEn: 'Yesterday I ___ the merge conflict and ___ the hotfix to staging.',
    answers: ['resolved', 'deployed'],
    translationVi: 'Hôm qua mình đã xử lý xong xung đột gộp nhánh và triển khai bản vá nóng lên môi trường staging.',
    keyTerms: ['resolve', 'merge conflict', 'hotfix', 'staging'],
    listeningTipVi: 'Chú ý âm đuôi quá khứ "-ed" đọc thành /d/ ở cuối "resolved" và "deployed".'
  },
  {
    id: 'drill-2',
    category: 'Daily Standup',
    level: 'A2-B1',
    speakerRole: 'Frontend Engineer',
    fullEn: 'Today I am working on the responsive layout and I have no blockers so far.',
    maskedEn: 'Today I am working on the ___ layout and I have no ___ so far.',
    answers: ['responsive', 'blockers'],
    translationVi: 'Hôm nay mình làm tiếp phần giao diện co giãn linh hoạt và hiện tại chưa có vướng mắc gì.',
    keyTerms: ['responsive layout', 'blocker'],
    listeningTipVi: 'Nghe trọng âm "re-SPON-sive" và đuôi số nhiều "BLOCK-ers".'
  },
  {
    id: 'drill-3',
    category: 'Daily Standup',
    level: 'B1',
    speakerRole: 'Full-stack Dev',
    fullEn: 'I am slightly blocked waiting for API credentials to test the webhook endpoint.',
    maskedEn: 'I am slightly ___ waiting for API ___ to test the webhook endpoint.',
    answers: ['blocked', 'credentials'],
    translationVi: 'Mình đang hơi bị chững một chút vì còn chờ thông tin xác thực API để test endpoint webhook.',
    keyTerms: ['webhook', 'endpoint'],
    listeningTipVi: '"blocked" kết thúc bằng âm /t/ (/blɒkt/); "cre-DEN-tials" nhấn âm 2.'
  },
  {
    id: 'drill-4',
    category: 'Code Review',
    level: 'B1',
    speakerRole: 'Tech Lead',
    fullEn: 'The logic looks solid, just one small nit about extracting this helper function.',
    maskedEn: 'The logic looks solid, just one small ___ about ___ this helper function.',
    answers: ['nit', 'extracting'],
    translationVi: 'Logic nhìn ổn lắm rồi, chỉ góp ý nhỏ là nên tách hàm tiện ích này ra riêng.',
    keyTerms: ['refactoring'],
    listeningTipVi: '"nit" (góp ý nhỏ không chặn merge) và "ex-TRAC-ting" (tách ra).'
  },
  {
    id: 'drill-5',
    category: 'Code Review',
    level: 'B1-B2',
    speakerRole: 'Senior Backend Dev',
    fullEn: 'Could you add an idempotency key check to avoid duplicate charges on retries?',
    maskedEn: 'Could you add an ___ key check to avoid ___ charges on retries?',
    answers: ['idempotency', 'duplicate'],
    translationVi: 'Bạn thêm bước kiểm tra khóa chống lặp để tránh trừ tiền hai lần khi retry được không?',
    keyTerms: ['idempotency'],
    listeningTipVi: 'Từ khóa kỹ thuật dài: i-dem-PO-ten-cy và DU-pli-cate.'
  },
  {
    id: 'drill-6',
    category: 'Code Review',
    level: 'B1',
    speakerRole: 'QA Engineer',
    fullEn: 'Let us cover the edge case where the user submits an empty payload.',
    maskedEn: 'Let us cover the ___ case where the user submits an empty ___.',
    answers: ['edge', 'payload'],
    translationVi: 'Tụi mình nhớ kiểm tra cả tình huống biên khi người dùng gửi lên payload rỗng nhé.',
    keyTerms: ['edge case', 'payload'],
    listeningTipVi: 'Chữ "edge" phát âm là /edʒ/, không nuốt âm cuối.'
  },
  {
    id: 'drill-7',
    category: 'Bug Triage',
    level: 'B1-B2',
    speakerRole: 'Site Reliability Engineer',
    fullEn: 'Latency spiked right after the rollout, so we triggered an immediate rollback.',
    maskedEn: '___ spiked right after the rollout, so we triggered an immediate ___.',
    answers: ['Latency', 'rollback'],
    translationVi: 'Độ trễ vọt tăng ngay sau lúc phát hành bản mới, nên tụi mình đã kích hoạt rollback ngay lập tức.',
    keyTerms: ['latency', 'rollback'],
    listeningTipVi: 'Cặp từ hay đi chung trong phòng trực sự cố: latency spike → immediate rollback.'
  },
  {
    id: 'drill-8',
    category: 'Bug Triage',
    level: 'B1-B2',
    speakerRole: 'Database Engineer',
    fullEn: 'The root cause was an unindexed table scan that exhausted the connection pool.',
    maskedEn: 'The root cause was an unindexed table ___ that exhausted the connection ___.',
    answers: ['scan', 'pool'],
    translationVi: 'Nguyên nhân gốc rễ là một câu quét toàn bảng thiếu index đã làm cạn bể kết nối.',
    keyTerms: ['full table scan', 'connection pool'],
    listeningTipVi: 'Chú ý cụm "root cause" (nguyên nhân gốc) và "ex-HAUS-ted" (làm cạn kiệt).'
  },
  {
    id: 'drill-9',
    category: 'System Design',
    level: 'B2',
    speakerRole: 'Principal Architect',
    fullEn: 'Adding a Redis cache mitigates database bottlenecks and handles concurrent traffic spikes.',
    maskedEn: 'Adding a Redis cache mitigates database ___ and handles ___ traffic spikes.',
    answers: ['bottlenecks', 'concurrent'],
    translationVi: 'Thêm bộ đệm Redis giúp giảm nhẹ điểm nghẽn cơ sở dữ liệu và chịu được các đợt tăng tải đồng thời.',
    keyTerms: ['bottleneck', 'concurrent'],
    listeningTipVi: 'Nghe rõ "MI-ti-gates" (giảm thiểu), "BOT-tle-necks", "con-CUR-rent".'
  },
  {
    id: 'drill-10',
    category: 'System Design',
    level: 'B2-C1',
    speakerRole: 'Staff Engineer',
    fullEn: 'We process heavy notifications asynchronously through a queue to keep API latency low.',
    maskedEn: 'We process heavy notifications ___ through a queue to keep API ___ low.',
    answers: ['asynchronously', 'latency'],
    translationVi: 'Chúng tôi xử lý các thông báo nặng một cách bất đồng bộ qua hàng đợi để giữ độ trễ API ở mức thấp.',
    keyTerms: ['asynchronously', 'latency'],
    listeningTipVi: '"queue" đọc đồng âm với chữ cái "Q" (/kjuː/), đừng nhầm chính tả.'
  },
  {
    id: 'drill-11',
    category: 'Tech Interview',
    level: 'B1-B2',
    speakerRole: 'Interviewer',
    fullEn: 'How would you make this microservices endpoint resilient and backward compatible?',
    maskedEn: 'How would you make this microservices ___ resilient and backward ___?',
    answers: ['endpoint', 'compatible'],
    translationVi: 'Bạn sẽ làm thế nào để endpoint microservices này có sức chống chịu lỗi tốt và tương thích ngược?',
    keyTerms: ['endpoint', 'backward compatible'],
    listeningTipVi: '"re-SI-li-ent" (nhấn âm 2) = kiên cường / tự phục hồi khi gặp sự cố.'
  },
  {
    id: 'drill-12',
    category: 'Tech Interview',
    level: 'B2',
    speakerRole: 'Engineering Manager',
    fullEn: 'Tell me about a time you balanced shipping fast with paying down technical debt.',
    maskedEn: 'Tell me about a time you balanced shipping fast with paying down ___ ___.',
    answers: ['technical', 'debt'],
    translationVi: 'Hãy kể về một lần bạn cân bằng giữa việc ra tính năng nhanh và trả nợ kỹ thuật.',
    keyTerms: ['technical debt'],
    listeningTipVi: 'Nhắc lại phát âm "debt" = /det/ (chữ b câm).'
  }
];

export const IT_WORKPLACE_TEMPLATES_SEED = [
  {
    id: 'tpl-standup',
    titleVi: 'Báo cáo Daily Standup 30 giây gọn sắc nét',
    titleEn: 'Concise 30-Second Daily Standup Update',
    level: 'A2-B1',
    situationVi: 'Họp đầu ngày 15 phút với Team Lead / PM / đồng nghiệp nước ngoài: nói ngắn gọn Đã làm gì — Hôm nay làm gì — Có vướng blocker không.',
    phrases: [
      {
        en: 'Yesterday I wrapped up the API validation ticket and merged the PR after CI passed.',
        vi: 'Hôm qua mình đã chốt xong ticket kiểm tra API và gộp PR sau khi CI báo xanh.',
        nuanceVi: '"wrapped up" nghe tự nhiên và năng động hơn "finished".'
      },
      {
        en: 'Today I will focus on optimizing the SQL query and adding unit tests for edge cases.',
        vi: 'Hôm nay mình sẽ tập trung tối ưu câu truy vấn SQL và viết thêm unit test cho các tình huống biên.',
        nuanceVi: 'Cụm "focus on + V-ing" giúp người nghe nắm đúng trọng tâm trong ngày.'
      },
      {
        en: 'I am blocked on staging DB access — could someone point me to the right person?',
        vi: 'Mình đang bị kẹt phần quyền truy cập DB staging — có ai chỉ giúp mình người phụ trách không?',
        nuanceVi: '"point me to..." là cách nhờ chỉ dẫn cực lịch sự trong team Agile.'
      }
    ],
    roleplayPreset: {
      topic: 'Daily Standup Meeting with Engineering Lead',
      level: 'B1',
      persona: 'Friendly Engineering Team Lead running a 15-minute Daily Standup',
      context:
        'You are running a daily standup call with a Vietnamese developer. Ask what they finished yesterday, what they plan for today, and help unblock an issue with staging permissions or failing tests.'
    }
  },
  {
    id: 'tpl-pr-review',
    titleVi: 'Nhận xét & Phản hồi Code Review (PR) lịch sự, chuẩn Senior',
    titleEn: 'Constructive Code Review & PR Feedback',
    level: 'B1',
    situationVi: 'Góp ý cho code đồng nghiệp không gây tự ái (tập trung vào code, không công kích cá nhân) và phản hồi khi người khác góp ý cho PR của mình.',
    phrases: [
      {
        en: 'Nice cleanup! One tiny nit: could we rename this flag so its intent is clearer?',
        vi: 'Dọn code đẹp lắm! Góp ý siêu nhỏ xíu: mình đổi tên biến cờ này để rõ ý hơn được không?',
        nuanceVi: 'Khen trước ("Nice cleanup!") rồi mới gắn "nit:" giúp không khí team cực kỳ tích cực.'
      },
      {
        en: 'Would you mind adding a quick test for the null payload case before we merge?',
        vi: 'Bạn có phiền bổ sung nhanh một test cho trường hợp payload rỗng trước khi mình merge không?',
        nuanceVi: '"Would you mind + V-ing" mềm mại hơn nhiều so với câu lệnh "Add a test".'
      },
      {
        en: 'Great catch! I have pushed a commit fixing that edge case — ready for another look.',
        vi: 'Bắt lỗi chuẩn quá! Mình đã đẩy commit sửa tình huống biên đó rồi — nhờ bạn xem lại giúp nhé.',
        nuanceVi: '"Great catch!" là câu khen hay nhất dành cho người tìm ra bug trong PR của bạn.'
      }
    ],
    roleplayPreset: {
      topic: 'Pull Request Code Review Discussion',
      level: 'B1',
      persona: 'Senior Full-stack Reviewer on GitHub / team call',
      context:
        'Discuss a Pull Request for a new API feature. Walk through one small naming nit, one edge-case check (missing payload validation), and practice explaining fixes politely until getting LGTM.'
    }
  },
  {
    id: 'tpl-incident',
    titleVi: 'Báo cáo sự cố Production & Phối hợp War Room',
    titleEn: 'Reporting Production Incidents & Bug Triage',
    level: 'B1-B2',
    situationVi: 'Thông báo khẩn sự cố HTTP 502 / sập worker, trình bày tác động khách hàng và đề xuất rollback nhanh thay vì vá mò.',
    phrases: [
      {
        en: 'Heads up: we are seeing a spike in 502 errors on checkout affecting roughly 20% of traffic.',
        vi: 'Báo gấp: tụi mình đang thấy lỗi 502 tăng vọt ở luồng thanh toán, ảnh hưởng khoảng 20% lưu lượng.',
        nuanceVi: '"Heads up:" là tín hiệu báo tin nhanh chuyên nghiệp trên Slack/Teams.'
      },
      {
        en: 'Initial logs point to database connection pool exhaustion after the latest rollout.',
        vi: 'Log ban đầu cho thấy nguyên nhân hướng về việc cạn bể kết nối DB sau đợt phát hành vừa rồi.',
        nuanceVi: 'Dùng "point to..." khi đang khoanh vùng điều tra, chưa khẳng định vội 100%.'
      },
      {
        en: 'To protect users immediately, I recommend rolling back v2.4 while we investigate in staging.',
        vi: 'Để bảo vệ người dùng ngay lập tức, mình đề xuất rollback bản v2.4 trong lúc tụi mình điều tra tiếp trên staging.',
        nuanceVi: 'Đưa giải pháp giảm thiệt hại trước ("mitigation first") chuẩn tư duy SRE.'
      }
    ],
    roleplayPreset: {
      topic: 'Production 502 Incident War Room',
      level: 'B2',
      persona: 'On-call Site Reliability Engineer (SRE) Lead',
      context:
        'A spike of HTTP 502 errors started 5 minutes after a release. Discuss impact, log clues (connection pool exhaustion), deciding on rollback vs hotfix, and next action items.'
    }
  },
  {
    id: 'tpl-ask-senior',
    titleVi: 'Hỏi Senior / Đồng nghiệp thông minh (Không hỏi trống không)',
    titleEn: 'Asking Unblocking Technical Questions Effectively',
    level: 'A2-B1',
    situationVi: 'Khi kẹt bug quá 20 phút, trình bày ngắn gọn Mục tiêu — Đã thử gì — Kết quả/Log lỗi để nhận trợ giúp ngay trong 1 lượt.',
    phrases: [
      {
        en: 'Quick question when you have 5 minutes: I am trying to configure IIS reverse proxy to port 4001.',
        vi: 'Hỏi nhanh chút khi bạn rảnh 5 phút nhé: mình đang thử cấu hình IIS reverse proxy trỏ về cổng 4001.',
        nuanceVi: 'Mở đầu cho thấy bạn tôn trọng thời gian của đồng nghiệp ("when you have 5 minutes").'
      },
      {
        en: 'I already checked the error logs and verified Node is listening locally, yet IIS returns 502.3.',
        vi: 'Mình đã kiểm tra log lỗi và xác nhận Node đang chạy cục bộ, vậy mà IIS vẫn trả về 502.3.',
        nuanceVi: 'Chứng minh bạn đã tự debug trước ("I already checked..."), tránh bị hỏi ngược lại những bước cơ bản.'
      },
      {
        en: 'Do you happen to know if ARR proxy routing needs to be enabled at the server farm level?',
        vi: 'Bạn có biết liệu phần điều hướng ARR proxy có cần bật ở cấp server farm không?',
        nuanceVi: '"Do you happen to know..." cực kỳ lịch sự và tự nhiên.'
      }
    ],
    roleplayPreset: {
      topic: 'Asking a Senior Engineer for Debugging Help',
      level: 'B1',
      persona: 'Helpful Principal Engineer mentoring a teammate',
      context:
        'You are mentoring a developer stuck on a local IIS reverse proxy 502.3 error or SQL Server query bug. Ask what they already tried and guide them toward checking logs and ARR settings.'
    }
  },
  {
    id: 'tpl-tradeoff',
    titleVi: 'Trình bày Trade-off Kiến trúc & Phỏng vấn System Design',
    titleEn: 'Discussing Architecture Trade-offs & Interviews',
    level: 'B2-C1',
    situationVi: 'Bảo vệ phương án kỹ thuật trước Tech Lead hoặc trả lời phỏng vấn bằng cách phân tích Ưu — Nhược điểm rõ ràng.',
    phrases: [
      {
        en: 'The key trade-off here is between lower read latency and higher cache invalidation complexity.',
        vi: 'Sự đánh đổi cốt lõi ở đây là giữa độ trễ đọc thấp hơn và độ phức tạp khi xóa cache đồng bộ.',
        nuanceVi: 'Bắt đầu câu bằng "The key trade-off here is..." ngay lập tức nâng tầm câu trả lời lên Senior.'
      },
      {
        en: 'For our current traffic scale, a single SQL index gets us 80% of the benefit without extra infrastructure.',
        vi: 'Với quy mô tải hiện tại, chỉ cần một SQL index đã mang lại 80% hiệu quả mà không phải nuôi thêm hạ tầng.',
        nuanceVi: 'Thể hiện tư duy thực dụng (pragmatic engineering), không over-engineer.'
      },
      {
        en: 'We can keep this modular now so switching to an event-driven queue later stays backward compatible.',
        vi: 'Tụi mình giữ thiết kế tách module ngay bây giờ để sau này chuyển sang hàng đợi bất đồng bộ vẫn tương thích mượt.',
        nuanceVi: 'Cho thấy tầm nhìn mở rộng dài hạn mà vẫn giữ sprint hiện tại gọn nhẹ.'
      }
    ],
    roleplayPreset: {
      topic: 'System Design & Technical Interview',
      level: 'B2',
      persona: 'Staff Engineer conducting a practical backend architecture discussion',
      context:
        'Interview the learner about designing an API with caching or handling high concurrent traffic. Ask about latency bottlenecks, trade-offs, and how they avoid over-engineering.'
    }
  },
  {
    id: 'tpl-scope-deadline',
    titleVi: 'Thương lượng Scope & Xin giãn tiến độ khéo léo với PM/Khách hàng',
    titleEn: 'Negotiating Scope & Deadlines Professionally',
    level: 'B1-B2',
    situationVi: 'Khi PM hoặc khách hàng thêm yêu cầu đột xuất giữa Sprint, khéo léo đưa ra 2 lựa chọn (cắt bớt phần phụ hoặc dời ngày release) thay vì nói "Không làm kịp đâu".',
    phrases: [
      {
        en: 'We can definitely add export to PDF, though it will push Friday deployment by two days.',
        vi: 'Tụi mình hoàn toàn có thể làm thêm phần xuất PDF, nhưng việc này sẽ lùi lịch lên bản thứ Sáu thêm 2 ngày.',
        nuanceVi: 'Nói "Yes, though..." (được, nhưng kèm hệ quả rõ ràng) giúp khách hàng cảm thấy được hợp tác.'
      },
      {
        en: 'If Friday is a hard deadline, I propose shipping the core search first and moving PDF export to next sprint.',
        vi: 'Nếu thứ Sáu là hạn chót cứng, mình đề xuất ra phần tìm kiếm lõi trước và chuyển xuất PDF sang sprint sau.',
        nuanceVi: 'Chủ động đưa Option A / Option B để PM tự chọn phương án tối ưu.'
      },
      {
        en: 'Skipping automated tests would save half a day now, but it raises the risk of regression bugs.',
        vi: 'Bỏ qua test tự động có thể tiết kiệm nửa ngày lúc này, nhưng sẽ tăng rủi ro lỗi hồi quy về sau.',
        nuanceVi: 'Giải thích rủi ro kỹ thuật bằng ngôn ngữ kinh doanh dễ hiểu.'
      }
    ],
    roleplayPreset: {
      topic: 'Negotiating Sprint Scope with a Product Manager',
      level: 'B2',
      persona: 'Product Manager requesting a last-minute feature before Friday release',
      context:
        'As a Product Manager, politely push for adding an extra export feature before Friday. Encourage the developer to explain technical effort, edge cases, and offer a two-option compromise.'
    }
  }
];

export const SAMPLE_CUSTOM_DOCS = [
  {
    id: 'sample-react',
    label: 'React useEffect & Race Condition',
    domain: 'Frontend & UI',
    level: 'B1-B2',
    text: `When fetching data inside a React useEffect hook, fast user typing can trigger overlapping network requests. If an earlier request resolves after a newer one, it causes a race condition that displays stale data on screen. To fix this, pass an AbortController signal to fetch and return a cleanup function that aborts pending requests whenever dependencies change. Additionally, keep your state updates immutable to avoid unnecessary re-renders.`
  },
  {
    id: 'sample-docker',
    label: 'Docker Healthcheck & Graceful Shutdown',
    domain: 'DevOps & Cloud',
    level: 'B1-B2',
    text: `During container deployments, load balancers MUST verify an endpoint health check before routing live traffic to a new instance. When scaling down, the orchestrator sends a SIGTERM signal and waits up to 30 seconds for a graceful shutdown. Applications should close the database connection pool cleanly and finish in-flight HTTP payloads instead of dropping connections and causing HTTP 502 outages.`
  },
  {
    id: 'sample-sql',
    label: 'SQL Deadlock & Retry Strategy',
    domain: 'Database & SQL',
    level: 'B2',
    text: `In high-concurrency environments, two transactions updating tables in opposite orders may trigger a database deadlock. SQL Server automatically resolves the deadlock by rolling back the victim transaction with error 1205. Because this rollback is transient, backend workers SHOULD implement a bounded retry loop with randomized jitter rather than surfacing a 500 exception to clients immediately.`
  }
];
