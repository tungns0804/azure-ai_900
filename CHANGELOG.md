# Lịch sử phiên bản kiến thức

Phiên bản của **nội dung học** (màn *Học kiến thức* và *Lộ trình thi*), tách khỏi phiên bản mã nguồn.
Số phiên bản hiện tại nằm ở `KNOWLEDGE_VERSION` trong
[`src/app/core/knowledge.ts`](src/app/core/knowledge.ts) và hiện ở ô **Phiên bản kiến thức** đầu màn
Học kiến thức.

Quy tắc đánh số:

| Phần | Khi nào tăng |
|---|---|
| MAJOR | đổi đề cương hoặc đổi kỳ thi được nhắm tới |
| MINOR | thêm/sửa ghi chú cập nhật, thêm chủ đề, thêm tài liệu |
| PATCH | sửa chính tả, sửa link, sửa câu chữ không đổi nghĩa |

Mỗi lần cập nhật: tăng `KNOWLEDGE_VERSION`, đổi `KNOWLEDGE_CHECKED`, thêm mục mới vào đầu
`KNOWLEDGE_CHANGELOG` (hiện trong app) và vào đầu file này.

---

## v2.5.0 — 08/12/2026

Rà soát lại theo **đề cương AI-901** (29 mục tiêu): bài hiện có phủ tốt phần khái niệm nhưng phần thực hành
trên Foundry (55–60% đề) còn thiếu. Thêm **8 bài** (tổng **29 bài**):

| Bài mới | Mục tiêu AI-901 | Mở ở chủ đề |
|---|---|---|
| Tham số mô hình: temperature, top_p, max tokens, kiểu triển khai | deployment options and configuration parameters | gen-models, gen-openai |
| Viết prompt hiệu quả: system, user, ví dụ, định dạng | effective system and user prompts | gen-prompt |
| Sinh ảnh bằng mô hình tạo sinh | image-generation models · create new visual outputs | w-cv, gen-models, cv-vision-service |
| Chat client bằng Foundry SDK | lightweight chat client (trước đây không có chủ đề) | gen-foundry |
| Tạo agent trên portal và client app gọi agent | single-agent solution · client app for an agent (trước đây không có chủ đề) | w-conversational, gen-foundry |
| Trợ lý giọng nói: nối dịch vụ hay mô hình đa phương thức | respond to spoken prompts | nlp-speech, nlp-speech-service |
| Ứng dụng nhỏ gọi Foundry Tools | lightweight apps with text analysis / Speech / vision / extraction | nlp-language-service, nlp-speech-service, cv-vision-service |
| Content Understanding cho âm thanh và video | audio and video · extraction app (trước đây không có chủ đề) | w-doc |

Đoạn code trong các bài là minh hoạ, có ghi chú xem lab Microsoft Learn để có mã chuẩn.

**Gắn bài vào nơi học**

- Khung “Đề AI-901 hiện hành”: cả 29 mục tiêu có nút ▶ mở bài tương ứng (`OBJECTIVE_LESSONS`); nhãn của 4 mục
  tiêu chưa có chủ đề đổi thành “MỚI — chưa có câu hỏi”.
- Màn Lộ trình thi: 12 việc có nút ▶ mở bài ngay dưới việc đó (`PLAN_LESSONS`), có ✓ khi đã học xong.
- `npm run check:lessons` kiểm tra thêm: mọi mục tiêu AI-901 có bài, mọi việc trong `PLAN_LESSONS` tồn tại.

---

## v2.4.0 — 08/12/2026

**Mọi chủ đề đều có bài hoạt hình.** Thêm 16 bài (tổng 21), phủ cả 51 chủ đề của màn Học kiến thức.

| Phần | Bài mới → chủ đề |
|---|---|
| 1 | Nhận diện workload (w-overview, w-cv, w-nlp) · 6 nguyên tắc AI có trách nhiệm (7 chủ đề rai-*) · Trích xuất tài liệu (w-doc, cv-ocr) · Anomaly detection · Tài nguyên Foundry Tools |
| 2 | Chuẩn bị dữ liệu (ml-features-labels) · Clustering / K-means · Deep learning · Azure ML: AutoML, designer, compute, endpoint (4 chủ đề) |
| 3 | 4 bài toán thị giác (5 chủ đề cv-*) · Custom Vision |
| 4 | Phân tích văn bản (5 chủ đề) · Giọng nói và dịch thuật (3 chủ đề) · CLU và question answering |
| 5 | Model catalog → deployment → ứng dụng (3 chủ đề) · AI có trách nhiệm cho generative AI |

**Tiến độ học** (lưu cùng nơi với kết quả làm bài, khoá `ai900:progress:v1`)

- Khối “Tiến độ học” đầu màn Học kiến thức: bài đã học xong / đang học dở / tổng lượt học / chủ đề đã mở,
  thanh tiến độ, lần học gần nhất, nút “Xoá tiến độ” (không đụng tới kết quả làm bài).
- Mỗi thẻ bài: “Chưa học”, “Đang học · tới bước x/y” hoặc “✓ Đã học xong”, kèm “học N lần”.
- Mỗi chủ đề: “đã mở N lần” cạnh tiêu đề. Đầu mỗi bài: “Lần học thứ N · đã xong M lần”.
- Quy ước: mở bài = 1 lượt học; tới bước cuối = học xong (mỗi lượt tính một lần).

**Kỹ thuật**

- Tách dữ liệu bài: `core/lessons.ts` (tên, số bước, chủ đề — nằm trong bundle đầu) và `core/lesson-data.ts`,
  `lesson-d1/d2/d34/d5.ts` (cảnh và các bước — tải lười cùng trình phát). Bundle đầu ~611 kB.
- `npm run check:lessons` ([`tools/check-lessons.mjs`](tools/check-lessons.mjs)): kiểm tra bố cục (trong khung,
  không đè nhau, chữ vừa khối, mũi tên không cắt khối khác), dữ liệu bước, số bước, mọi chủ đề có bài, bản tiếng
  Anh không sót tiếng Việt.

---

## v2.3.0 — 08/12/2026

Thêm **bài học hoạt hình** ở màn Học kiến thức: lý thuyết được kể bằng một cảnh chuyển động theo từng bước,
thay vì chỉ có chữ. Nội dung kiến thức không đổi.

**Năm bài, mỗi bài 7 bước**

| Bài | Mở ở chủ đề |
|---|---|
| Mô hình ngôn ngữ viết câu trả lời như thế nào (token → embedding → attention → xác suất → lặp) | ml-transformer, gen-models |
| RAG: vấn đề bịa đặt, rồi Retrieve – Augment – Generate | gen-prompt, gen-foundry |
| Agent: mô hình + instructions + tools, tool calling, thread | gen-foundry, w-conversational |
| Knowledge mining: indexer → skillset → index → knowledge store | w-search |
| Vòng đời mô hình ML: chia dữ liệu, huấn luyện, kiểm định, chỉ số, triển khai | ml-techniques, ml-regression, ml-classification, ml-train-validate, ml-evaluate |

**Trình phát**

- Cảnh SVG: khối xuất hiện dần, gói dữ liệu chạy dọc mũi tên, khối đang nói tới sáng lên, khối khác mờ đi.
- Ô trạng thái (ví dụ “Mô hình thấy tài liệu: không → có”), khung chi tiết (prompt, bảng xác suất, JSON…),
  danh sách “Bạn sẽ học” tự tích theo bước, mục “Điều gì vừa đổi”.
- Lùi/Tiếp, thanh bước bấm được, Phát lại, Tạm dừng, Tự chạy, toàn màn hình; phím ← → R Space.
- Màn hẹp: khung xếp một cột, cảnh tự cuộn tới khối đang nhấn. Tôn trọng `prefers-reduced-motion`.
- Mã trình phát tải lười (chunk riêng ~26 kB) khi mở bài đầu tiên.
- Nâng ngưỡng cảnh báo bundle đầu (600 → 700 kB) và CSS component (12 → 14 kB).

---

## v2.2.0 — 06/12/2026

Màn **Lộ trình thi** trình bày lại theo cùng cách với màn Học kiến thức. Nội dung lộ trình không đổi.

**Trình bày**

- Đầu trang: tiêu đề lớn; đếm ngược số ngày tới ngày thi và % tiến độ bằng số to; 7 ô thông tin kỳ thi tô
  màu theo mức quan trọng (Đề thi — đỏ, chiếm cả hàng; Ngôn ngữ — vàng, cần làm trước khi đặt lịch;
  Điểm đậu — xanh).
- Mỗi tuần: nhãn tuần, ngày, tỉ trọng đề, “Tuần này” / “Đã xong”, số việc và thanh tiến độ riêng; tuần
  hiện tại có viền nhấn, tuần đã xong có vạch xanh.
- Mỗi việc: ý chính in đậm, phần giải thích xuống dòng chữ nhạt; việc đã tích bị gạch và làm mờ.
- “Dễ mất điểm” thành 4 thẻ đánh số (tiêu đề đậm + giải thích) kèm dòng thời gian dịch vụ ngừng.
- “Tài liệu chính” thành lưới thẻ link có tên miền.

**Hình minh hoạ**

| Hình | Ở đâu |
|---|---|
| Lịch 4 tuần dạng Gantt, vạch “Hôm nay” và cờ ngày thi (tự cập nhật theo ngày) | đầu trang |
| Tỉ trọng hai phần của AI-901 | Tuần 1 |
| Các bước lab Foundry + đoạn code Python minh hoạ (endpoint, credential, model, messages) | Tuần 2 |
| Quy trình tuần thi: ôn → sandbox → kiểm tra thiết bị → thi → đậu / chưa đậu (thi lại sau ≥ 24 giờ) | Tuần thi |
| Dòng thời gian dịch vụ ngừng | Dễ mất điểm |
| Nút “Xem hình minh hoạ” dùng lại hình của màn Học kiến thức | 9 việc: w1-rai, w1-genai, w1-workloads, w2-agent, w2-modules, w3-text, w3-speech, w3-vision, w3-cu |

Đoạn code Python ghi rõ là minh hoạ; tên hàm SDK có thể khác theo phiên bản, xem lab chính thức để có mã chuẩn.

## v2.1.0 — 06/12/2026

Hình minh hoạ và trình bày lại cho dễ đọc. Nội dung kiến thức không đổi so với v2.0.0.

**15 hình minh hoạ tự vẽ (SVG)** gắn vào 28 chủ đề, đổi màu theo 4 chế độ giao diện, có cả tiếng Việt
và tiếng Anh, tải lười khi cuộn tới (`src/app/components/diagram.ts`, ánh xạ ở `src/app/core/diagrams.ts`):

| Hình | Ở đâu |
|---|---|
| Dòng thời gian dịch vụ ngừng và kỳ thi (09/2025 → 09/2028) | đầu màn Học kiến thức |
| Tỉ trọng hai phần của AI-901 | khung đề AI-901 |
| Workload theo dữ liệu đầu vào | w-overview |
| 6 nguyên tắc AI có trách nhiệm + từ khoá | rai-overview |
| Regression / classification / clustering | ml-techniques, ml-regression, ml-classification, ml-clustering |
| Chia train / validation theo hàng | ml-train-validate |
| Confusion matrix + công thức chỉ số | ml-evaluate |
| Token → embedding → Transformer → từ kế tiếp | ml-transformer, gen-models |
| Cùng một ảnh, 4 bài toán thị giác | w-cv, cv-classification, cv-object-detection, cv-ocr, cv-face |
| Luồng knowledge mining (Foundry IQ) | w-search |
| Một câu, 4 kiểu phân tích văn bản | w-nlp, nlp-keyphrase, nlp-entity, nlp-sentiment, nlp-language-detect, nlp-language-service |
| Các năng lực giọng nói | nlp-speech, nlp-speech-service |
| RAG | gen-prompt |
| Agent (mô hình + hướng dẫn + công cụ) | w-conversational, gen-foundry |
| Content Understanding | w-doc |

Chọn tự vẽ thay vì lấy ảnh trên mạng: ảnh Microsoft Learn/blog có bản quyền, link ngoài dễ chết, không
đổi màu theo chế độ tối và không song ngữ.

**Trình bày**

- Đầu trang: tiêu đề, 4 ô thông tin (Kỳ thi / Phiên bản kiến thức / Phạm vi / Nội dung gốc), chú giải
  ý nghĩa các nhãn.
- Mỗi chủ đề chia khối có nhãn: Mục tiêu đề thi → Nội dung chính (gạch đầu dòng) → Hình → Cập nhật →
  Tài liệu và luyện tập.
- Ghi chú cập nhật: câu đầu (ý chính) in đậm, các câu sau thành gạch đầu dòng, nền tô theo loại.
- Mức ưu tiên: chủ đề thuộc AI-901 có vạch nhấn bên trái, chủ đề đã ngừng bị làm mờ; mỗi phần thi ghi
  “AI-901: x/y chủ đề” hoặc “Không thi trong AI-901”.
- Đề cương AI-901: tiếng Anh và tiếng Việt tách dòng, danh sách đánh số, chủ đề liên quan thành nút.
- Màn hình nhỏ: nhãn xuống dòng dưới tên chủ đề, ô thông tin xếp một cột.
- Nâng ngưỡng cảnh báo CSS component lên 12 kB (lỗi 16 kB).

## v2.0.0 — 06/12/2026

Đối chiếu với tài liệu Microsoft tính đến 06/12/2026.

**Kỳ thi**

- AI-900 đã ngừng thi từ 30/06/2026, 23:59 giờ CST. Đề thay thế là **AI-901**, vẫn cấp chứng chỉ
  *Microsoft Azure AI Fundamentals*. Đề cương AI-901: *Skills measured as of April 15, 2026* (study guide
  cập nhật 30/11/2026, chưa có thông báo đề cương mới). Điểm đậu 700. Trang đề thi ghi không có ngày ngừng.
- Thêm khung **Đề AI-901 hiện hành** ở màn Học kiến thức: 2 phần (40–45% / 55–60%), 7 nhóm,
  29 mục tiêu nguyên văn kèm bản dịch, mỗi mục tiêu nối tới chủ đề liên quan trong app (31 chủ đề có nhãn
  **AI-901**). 4 mục tiêu chưa có chủ đề tương ứng: chat client bằng Foundry SDK, client app cho agent,
  trích xuất từ âm thanh/video bằng Content Understanding, ứng dụng trích xuất thông tin.

**Ghi chú cập nhật (5 phần thi + 30 chủ đề)**, nội dung gốc AI-900 giữ nguyên:

| Loại | Nội dung |
|---|---|
| Đã ngừng | LUIS (31/03/2026), QnA Maker (31/10/2025), Anomaly Detector (01/10/2026), Speaker Recognition và Intent Recognition của Speech (30/09/2025); ngoài ra Content Moderator, Metrics Advisor, Personalizer |
| Sắp ngừng | Custom Vision và Image Analysis 4.0 của Azure Vision — 25/09/2028 |
| Đổi tên | Azure AI Foundry → Microsoft Foundry; họ Azure AI services → Foundry Tools; Azure AI Vision → Azure Vision in Foundry Tools; Speech → Azure Speech in Foundry Tools; Document Intelligence → Document Intelligence in Foundry Tools (thuộc Azure Content Understanding); Azure AI Search → Foundry IQ (Azure AI Search) |
| Thay đổi | AI-901 bỏ phần Machine Learning (chỉ còn Transformer/cách mô hình tạo sinh hoạt động); workload mới: agentic AI, trích xuất thông tin; thêm summarization; bot → agent |
| Ignite 2026 | Voice agents trong Foundry Agent Service GA; Foundry CLI (azd ai) GA |

**Khác**

- Sửa dẫn nhập phần Generative AI: 20–25% là tỉ trọng của AI-900, không còn là “đề hiện hành”.
- Thêm mục “Dễ mất điểm” ở Lộ trình thi về dịch vụ đã ngừng và tên Foundry IQ.
- Nâng ngưỡng cảnh báo kích thước bundle (500 → 600 kB) và CSS component (4 → 8 kB) cho phần dữ liệu mới.

**Nguồn đã đối chiếu**

- [Study guide AI-901](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-901) (cập nhật 30/11/2026)
- [Trang đề thi AI-901](https://learn.microsoft.com/en-us/credentials/certifications/exams/ai-901/) (23/11/2026)
- [Study guide AI-900 — thông báo ngừng thi](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900) (30/11/2026)
- [What are Foundry Tools?](https://learn.microsoft.com/en-us/azure/ai-services/what-are-ai-services) (24/11/2026)
- [Foundry IQ (Azure AI Search)](https://learn.microsoft.com/en-us/azure/search/search-what-is-azure-search) (09/11/2026)
- [Azure Vision in Foundry Tools](https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview) (17/11/2026)
- [Custom Vision — thông báo ngừng](https://learn.microsoft.com/en-us/azure/ai-services/custom-vision-service/overview) (23/11/2026)
- [LUIS](https://learn.microsoft.com/en-us/azure/ai-services/luis/what-is-luis),
  [QnA Maker](https://learn.microsoft.com/en-us/azure/ai-services/qnamaker/overview/overview),
  [Anomaly Detector](https://learn.microsoft.com/en-us/azure/ai-services/anomaly-detector/overview),
  [Speaker Recognition](https://learn.microsoft.com/en-us/azure/cognitive-services/speaker-recognition/home)
- [What's new in Microsoft Foundry — Ignite 2026](https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-ignite-2026/) (24/11/2026)

## v1.1.0 — 17/11/2026

- Thêm màn **Lộ trình thi**: kế hoạch 4 tuần cho AI-901 sau khi AI-900 ngừng thi ngày 30/06/2026.

## v1.0.0 — 22/08/2026

- Bản nền: 5 phần thi × 51 chủ đề theo AI-900 *Skills measured as of May 2, 2025*, mỗi chủ đề có mô tả
  tổng quan và link Microsoft Learn.
