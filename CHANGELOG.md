# Lịch sử phiên bản kiến thức

Phiên bản của **nội dung học** (màn *Học kiến thức* và *Lộ trình thi*), tách khỏi phiên bản mã nguồn.
Số phiên bản hiện tại nằm ở `KNOWLEDGE_VERSION` trong
[`src/app/core/knowledge.ts`](src/app/core/knowledge.ts) và hiện trên nhãn **KIẾN THỨC vX.Y.Z** ở đầu
màn Học kiến thức.

Quy tắc đánh số:

| Phần | Khi nào tăng |
|---|---|
| MAJOR | đổi đề cương hoặc đổi kỳ thi được nhắm tới |
| MINOR | thêm/sửa ghi chú cập nhật, thêm chủ đề, thêm tài liệu |
| PATCH | sửa chính tả, sửa link, sửa câu chữ không đổi nghĩa |

Mỗi lần cập nhật: tăng `KNOWLEDGE_VERSION`, đổi `KNOWLEDGE_CHECKED`, thêm mục mới vào đầu
`KNOWLEDGE_CHANGELOG` (hiện trong app) và vào đầu file này.

---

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
