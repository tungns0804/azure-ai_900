/** Bài hoạt hình phần 1: workload, AI có trách nhiệm, trích xuất tài liệu, anomaly, tài nguyên. */
import type { LessonBody } from './lessons';

/* ============================================================================ WORKLOADS */
const WORKLOADS: LessonBody = {
  goals: [
    ['Câu hỏi then chốt: dữ liệu gì vào, cần gì ra', 'The key question: what goes in, what must come out'],
    ['Năm workload của đề AI-901', 'The five AI-901 workloads'],
    ['Dịch vụ đứng sau mỗi workload', 'The service behind each workload'],
    ['Ghép nhiều workload trong một giải pháp', 'Chaining workloads in one solution'],
  ],
  stats: [['ĐÃ XẾP', 'SORTED'], ['WORKLOAD', 'WORKLOAD']],
  nodes: [
    { id: 'in', x: 110, y: 55, w: 200, label: ['Yêu cầu thực tế', 'Real request'], sub: ['dữ liệu vào + mong muốn', 'input + desired output'], icon: 'box' },
    { id: 'q', x: 430, y: 55, w: 236, label: ['Dữ liệu gì? Cần ra gì?', 'What data? What output?'], sub: ['câu hỏi phân loại', 'the sorting question'], icon: 'search' },
    { id: 'cv', x: 70, y: 245, w: 130, label: ['Thị giác', 'Vision'], sub: ['Azure Vision', 'Azure Vision'], icon: 'image', at: 1 },
    { id: 'text', x: 208, y: 245, w: 136, label: ['Văn bản', 'Text'], sub: ['Azure Language', 'Azure Language'], icon: 'text', at: 2 },
    { id: 'speech', x: 346, y: 245, w: 130, label: ['Giọng nói', 'Speech'], sub: ['Azure Speech', 'Azure Speech'], icon: 'mic', at: 3 },
    { id: 'ext', x: 505, y: 245, w: 178, label: ['Trích xuất', 'Extraction'], sub: ['Content Understanding', 'Content Understanding'], icon: 'doc', at: 4 },
    { id: 'gen', x: 677, y: 245, w: 156, label: ['GenAI & agent', 'GenAI & agents'], sub: ['Foundry Models', 'Foundry Models'], icon: 'robot', at: 5 },
  ],
  edges: [
    { from: 'in', to: 'q' },
    { from: 'q', to: 'cv' },
    { from: 'q', to: 'text' },
    { from: 'q', to: 'speech' },
    { from: 'q', to: 'ext' },
    { from: 'q', to: 'gen' },
    { from: 'speech', to: 'text', dash: true },
  ],
  steps: [
    {
      short: ['Câu hỏi', 'Question'],
      kind: 'idea',
      title: ['Một câu hỏi giải được nửa đề', 'One question answers half the exam'],
      body: [
        ['Trước khi nhớ tên dịch vụ, hãy hỏi: **dữ liệu đầu vào là gì** (ảnh, chữ, giọng nói, tệp, yêu cầu mở) và **cần ra kết quả gì** (nhãn, số, chữ, hành động).', 'Before recalling service names, ask: **what is the input** (images, text, speech, files, an open request) and **what output is needed** (a label, a number, text, an action).'],
        ['Ta sẽ đưa năm yêu cầu thật qua câu hỏi này.', 'We will push five real requests through that question.'],
      ],
      focus: ['q'],
      stats: [[['0 / 5', '0 / 5']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Ảnh', 'Image'],
      title: ['Ảnh hoặc video → thị giác máy tính', 'Images or video → computer vision'],
      body: [
        ['“Đọc biển số xe từ camera cổng” — đầu vào là **ảnh**, nên đây là **computer vision**: phân loại ảnh, phát hiện vật thể, OCR, khuôn mặt.', '“Read number plates from the gate camera” — the input is an **image**, so this is **computer vision**: classification, object detection, OCR, faces.'],
        ['Dịch vụ: **Azure Vision in Foundry Tools**. AI-901 hỏi thêm việc đưa ảnh vào prompt của mô hình đa phương thức.', 'Service: **Azure Vision in Foundry Tools**. AI-901 also asks about putting images into a multimodal model’s prompt.'],
      ],
      focus: ['cv'],
      packets: [
        { e: 'in>q', t: ['ảnh từ camera', 'camera photo'] },
        { e: 'q>cv', t: ['đọc biển số', 'read the plate'], tone: 'acc' },
      ],
      stats: [[['1 / 5', '1 / 5'], 'acc'], [['Computer vision', 'Computer vision'], 'acc']],
    },
    {
      short: ['Chữ', 'Text'],
      title: ['Văn bản → phân tích văn bản', 'Text → text analysis'],
      body: [
        ['“Biết khách khen hay chê trong 5.000 đánh giá” — đầu vào là **chữ**, kết quả là cảm xúc, từ khoá, thực thể, tóm tắt.', '“Tell whether 5,000 reviews are praise or complaints” — the input is **text**; the output is sentiment, key phrases, entities, a summary.'],
        ['Dịch vụ: **Azure Language** — hoặc một mô hình tạo sinh với prompt phù hợp (đề AI-901 chấp nhận cả hai).', 'Service: **Azure Language** — or a generative model with the right prompt (AI-901 accepts both).'],
      ],
      focus: ['text'],
      packets: [
        { e: 'in>q', t: ['5.000 đánh giá', '5,000 reviews'] },
        { e: 'q>text', t: ['khen hay chê?', 'praise or complaint?'], tone: 'acc' },
      ],
      stats: [[['2 / 5', '2 / 5'], 'acc'], [['Phân tích văn bản', 'Text analysis'], 'acc']],
    },
    {
      short: ['Giọng nói', 'Speech'],
      title: ['Âm thanh lời nói → giọng nói', 'Spoken audio → speech'],
      body: [
        ['“Tạo phụ đề trực tiếp cho buổi họp”, “đọc to tin nhắn cho tài xế” — đầu vào hoặc đầu ra là **giọng nói**.', '“Live captions for a meeting”, “read messages aloud to drivers” — speech is the input or the output.'],
        ['Dịch vụ: **Azure Speech**: speech-to-text, text-to-speech, speech translation.', 'Service: **Azure Speech**: speech-to-text, text-to-speech, speech translation.'],
      ],
      focus: ['speech'],
      packets: [
        { e: 'in>q', t: ['ghi âm cuộc họp', 'meeting audio'] },
        { e: 'q>speech', t: ['ra phụ đề', 'make captions'], tone: 'acc' },
      ],
      stats: [[['3 / 5', '3 / 5'], 'acc'], [['Giọng nói', 'Speech'], 'acc']],
    },
    {
      short: ['Tệp', 'Files'],
      title: ['Tệp có thông tin cần rút → trích xuất', 'Files holding data you need → extraction'],
      body: [
        ['“Lấy tên nhà cung cấp, tổng tiền, ngày từ hoá đơn scan” — không chỉ đọc chữ mà cần **trường dữ liệu có cấu trúc**.', '“Get the vendor, total and date from scanned invoices” — not just reading text but getting **structured fields**.'],
        ['Dịch vụ: **Azure Content Understanding** (gồm Document Intelligence). Với AI-901, nguồn có thể là tài liệu, ảnh, âm thanh hoặc video.', 'Service: **Azure Content Understanding** (which includes Document Intelligence). In AI-901 the source can be documents, images, audio or video.'],
      ],
      focus: ['ext'],
      packets: [
        { e: 'in>q', t: ['hoá đơn PDF', 'invoice PDF'] },
        { e: 'q>ext', t: ['nhà cung cấp, tổng tiền', 'vendor, total'], tone: 'acc' },
      ],
      stats: [[['4 / 5', '4 / 5'], 'acc'], [['Trích xuất thông tin', 'Information extraction'], 'acc']],
    },
    {
      short: ['Tạo sinh', 'Generate'],
      title: ['Yêu cầu mở hoặc cần hành động → generative & agentic AI', 'Open requests or actions → generative & agentic AI'],
      body: [
        ['“Soạn email trả lời khách”, “tóm tắt hợp đồng” → **generative AI** tạo nội dung mới. “Đặt lịch rồi gửi lời mời” → **agent** tự lập kế hoạch và gọi công cụ.', '“Draft a reply to the customer”, “summarise the contract” → **generative AI** creates new content. “Book a slot and send invites” → an **agent** plans and calls tools.'],
        ['Dịch vụ: mô hình trong **Foundry Models** và **Foundry Agent Service**.', 'Service: models in **Foundry Models** and **Foundry Agent Service**.'],
      ],
      focus: ['gen'],
      packets: [
        { e: 'in>q', t: ['“soạn email trả lời”', '“draft a reply”'] },
        { e: 'q>gen', t: ['tạo nội dung mới', 'create new content'], tone: 'acc' },
      ],
      stats: [[['5 / 5', '5 / 5'], 'ok'], [['Generative / agentic AI', 'Generative / agentic AI'], 'acc']],
      goal: 3,
    },
    {
      short: ['Ghép', 'Chain'],
      title: ['Một giải pháp thường dùng nhiều workload', 'Real solutions chain several workloads'],
      body: [
        ['“Phân tích cảm xúc cuộc gọi tổng đài”: giọng nói → **speech-to-text** ra chữ → **sentiment analysis** trên chữ đó.', '“Sentiment of call-centre calls”: audio → **speech-to-text** → **sentiment analysis** on that text.'],
        ['Khi đề hỏi “bước đầu tiên”, chọn workload xử lý **đúng loại dữ liệu đang có**.', 'When a question asks for the “first step”, pick the workload that handles **the data you have right now**.'],
      ],
      focus: ['speech', 'text'],
      packets: [
        { e: 'q>speech', t: ['ghi âm cuộc gọi', 'call recording'] },
        { e: 'speech>text', t: ['văn bản cuộc gọi', 'call transcript'], tone: 'acc' },
      ],
      tags: [{ n: 'text', t: ['cảm xúc: tiêu cực', 'sentiment: negative'], tone: 'bad' }],
      stats: [[['5 / 5', '5 / 5'], 'ok'], [['Speech → Text', 'Speech → Text'], 'acc']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Từ khoá trong đề → workload', 'Exam keywords → workload'],
      body: [['Học thuộc bảng dưới. Gặp từ khoá nào, nghĩ ngay tới workload đó.', 'Learn the table below. See the keyword, think of the workload.']],
      card: {
        cap: ['TỪ KHOÁ → WORKLOAD', 'KEYWORD → WORKLOAD'],
        lines: [
          ['ảnh, camera, video, đếm vật, đọc biển số → Computer vision', 'image, camera, video, count objects, read plates → Computer vision', 'code'],
          ['đánh giá, cảm xúc, từ khoá, thực thể, tóm tắt → Phân tích văn bản', 'reviews, sentiment, key phrases, entities, summary → Text analysis', 'code'],
          ['ghi âm, phụ đề, đọc to, dịch lời nói → Speech', 'recording, captions, read aloud, translate speech → Speech', 'code'],
          ['hoá đơn, biểu mẫu, trường dữ liệu → Trích xuất (Content Understanding)', 'invoice, form, fields → Extraction (Content Understanding)', 'code'],
          ['soạn, viết, sinh ảnh, tự làm nhiều bước → Generative / agentic AI', 'draft, write, generate images, multi-step tasks → Generative / agentic AI', 'code'],
        ],
      },
      goal: 4,
    },
  ],
};

/* ============================================================================ RESPONSIBLE AI */
const RAI: LessonBody = {
  goals: [
    ['Vì sao AI cần có trách nhiệm', 'Why AI must be responsible'],
    ['Fairness · Reliability & safety · Privacy & security', 'Fairness · Reliability & safety · Privacy & security'],
    ['Inclusiveness · Transparency · Accountability', 'Inclusiveness · Transparency · Accountability'],
    ['Từ khoá nhận biết mỗi nguyên tắc trong đề', 'The exam words that point to each principle'],
  ],
  stats: [['NGUYÊN TẮC ĐÃ XEM', 'PRINCIPLES SEEN']],
  nodes: [
    { id: 'person', x: 72, y: 150, w: 124, label: ['Người vay', 'Applicant'], icon: 'user' },
    { id: 'ai', x: 380, y: 150, w: 200, label: ['AI duyệt khoản vay', 'Loan-approval AI'], sub: ['quyết định có / không', 'decides yes / no'], icon: 'model' },
    { id: 'fair', x: 130, y: 40, w: 200, label: ['Fairness', 'Fairness'], sub: ['công bằng', 'treat people equally'], icon: 'scale', at: 1 },
    { id: 'rel', x: 380, y: 40, w: 200, label: ['Reliability & safety', 'Reliability & safety'], sub: ['tin cậy, an toàn', 'dependable and safe'], icon: 'shield', at: 2 },
    { id: 'priv', x: 630, y: 40, w: 200, label: ['Privacy & security', 'Privacy & security'], sub: ['riêng tư, bảo mật', 'protect personal data'], icon: 'lock', at: 3 },
    { id: 'incl', x: 130, y: 260, w: 200, label: ['Inclusiveness', 'Inclusiveness'], sub: ['ai cũng dùng được', 'works for everyone'], icon: 'people', at: 4 },
    { id: 'trans', x: 380, y: 260, w: 200, label: ['Transparency', 'Transparency'], sub: ['hiểu được AI', 'people understand it'], icon: 'eye', at: 5 },
    { id: 'acc', x: 630, y: 260, w: 200, label: ['Accountability', 'Accountability'], sub: ['con người chịu trách nhiệm', 'humans answer for it'], icon: 'check', at: 6 },
  ],
  edges: [
    { from: 'person', to: 'ai' },
    { from: 'ai', to: 'fair', dash: true },
    { from: 'ai', to: 'rel', dash: true },
    { from: 'ai', to: 'priv', dash: true },
    { from: 'ai', to: 'incl', dash: true },
    { from: 'ai', to: 'trans', dash: true },
    { from: 'ai', to: 'acc', dash: true },
  ],
  steps: [
    {
      short: ['Bối cảnh', 'Setting'],
      kind: 'idea',
      title: ['AI quyết định chuyện của người thật', 'AI decides things about real people'],
      body: [
        ['Ngân hàng dùng AI để duyệt khoản vay. Một quyết định sai có thể làm ai đó mất cơ hội mua nhà.', 'A bank uses AI to approve loans. One wrong decision can cost someone their chance to buy a home.'],
        ['Microsoft đặt ra **6 nguyên tắc AI có trách nhiệm**. Đề thường kể một tình huống rồi hỏi nó thuộc nguyên tắc nào — ta sẽ xem từng cái.', 'Microsoft defines **6 responsible AI principles**. The exam describes a situation and asks which principle it is — we will go through each one.'],
      ],
      focus: ['ai'],
      packets: [{ e: 'person>ai', t: ['hồ sơ vay', 'loan application'] }],
      stats: [[['0 / 6', '0 / 6']]],
      goal: 1,
    },
    {
      short: ['Fairness', 'Fairness'],
      kind: 'problem',
      title: ['Fairness — đối xử công bằng', 'Fairness — treat everyone equally'],
      body: [
        ['Hai người cùng thu nhập, cùng lịch sử tín dụng, nhưng phụ nữ bị từ chối nhiều hơn — vì dữ liệu cũ mang **thiên vị (bias)**.', 'Two people with the same income and credit history, but women are refused more often — because the historical data carries **bias**.'],
        ['Cách sửa: so kết quả giữa các nhóm, cân bằng dữ liệu, bỏ đặc trưng nhạy cảm. Công cụ: Responsible AI dashboard, Fairlearn.', 'The fix: compare outcomes across groups, balance the data, drop sensitive features. Tools: the Responsible AI dashboard, Fairlearn.'],
      ],
      focus: ['fair'],
      mark: { fair: 'bad' },
      packets: [{ e: 'ai>fair', t: ['nữ bị từ chối nhiều hơn', 'women refused more often'], tone: 'bad' }],
      tags: [{ n: 'fair', t: ['từ khoá: thiên vị, nhóm, đối xử như nhau', 'keywords: bias, groups, equal treatment'], tone: 'warn', pos: 'b' }],
      stats: [[['1 / 6', '1 / 6'], 'acc']],
    },
    {
      short: ['Reliability', 'Reliability'],
      kind: 'problem',
      title: ['Reliability & safety — chạy đúng, kể cả lúc khó', 'Reliability & safety — works right, even in odd cases'],
      body: [
        ['Hồ sơ có thu nhập bị nhập sai thành số âm, AI vẫn tự tin duyệt. Hệ thống phải xử lý đúng cả **trường hợp hiếm và dữ liệu lạ**.', 'An application with income mistyped as a negative number still gets confidently approved. The system must cope with **rare cases and odd data**.'],
        ['Cách sửa: kiểm thử kỹ, đặt ngưỡng, có phương án dự phòng, giám sát sau khi chạy. Đặc biệt quan trọng với xe tự lái, y tế.', 'The fix: thorough testing, thresholds, a fallback, monitoring after launch. Crucial for self-driving cars and healthcare.'],
      ],
      focus: ['rel'],
      packets: [{ e: 'ai>rel', t: ['thu nhập −5 triệu → duyệt?', 'income −$500 → approved?'], tone: 'bad' }],
      tags: [{ n: 'rel', t: ['từ khoá: kiểm thử, trường hợp hiếm, an toàn', 'keywords: testing, edge cases, safety'], tone: 'warn', pos: 'b' }],
      stats: [[['2 / 6', '2 / 6'], 'acc']],
    },
    {
      short: ['Privacy', 'Privacy'],
      kind: 'problem',
      title: ['Privacy & security — bảo vệ dữ liệu cá nhân', 'Privacy & security — protect personal data'],
      body: [
        ['Hồ sơ vay chứa số căn cước, thu nhập, địa chỉ. Lộ ra là thiệt hại thật.', 'Applications hold ID numbers, income and addresses. A leak causes real harm.'],
        ['Cách sửa: chỉ thu dữ liệu cần thiết, xin đồng ý, mã hoá, phân quyền truy cập, tuân thủ luật bảo vệ dữ liệu.', 'The fix: collect only what is needed, get consent, encrypt, restrict access, follow data-protection law.'],
      ],
      focus: ['priv'],
      packets: [{ e: 'ai>priv', t: ['CCCD, thu nhập, địa chỉ', 'ID, income, address'], tone: 'warn' }],
      tags: [{ n: 'priv', t: ['từ khoá: dữ liệu cá nhân, đồng ý, bảo mật', 'keywords: personal data, consent, security'], tone: 'warn', pos: 'b' }],
      stats: [[['3 / 6', '3 / 6'], 'acc']],
      goal: 2,
    },
    {
      short: ['Inclusive', 'Inclusive'],
      kind: 'problem',
      title: ['Inclusiveness — không bỏ ai lại phía sau', 'Inclusiveness — leave nobody out'],
      body: [
        ['Ứng dụng vay chỉ có giao diện chữ nhỏ, người khiếm thị và người không rành công nghệ không dùng được.', 'The loan app only has small text; blind users and people who are not tech-savvy cannot use it.'],
        ['Cách sửa: hỗ trợ trình đọc màn hình, giọng nói, phụ đề, nhiều ngôn ngữ; thử với nhiều nhóm người dùng.', 'The fix: screen-reader support, voice, captions, several languages; test with many kinds of users.'],
      ],
      focus: ['incl'],
      packets: [{ e: 'ai>incl', t: ['người khiếm thị không dùng được', 'blind users are locked out'], tone: 'bad' }],
      tags: [{ n: 'incl', t: ['từ khoá: khuyết tật, mọi người', 'keywords: disability, everyone'], tone: 'warn' }],
      stats: [[['4 / 6', '4 / 6'], 'acc']],
    },
    {
      short: ['Transparency', 'Transparency'],
      kind: 'problem',
      title: ['Transparency — người dùng hiểu chuyện gì đang xảy ra', 'Transparency — people understand what is happening'],
      body: [
        ['Người bị từ chối chỉ nhận “Không đạt”. Họ không biết AI đã quyết định, cũng không biết vì sao.', 'A rejected applicant just sees “Declined”. They don’t know an AI decided, or why.'],
        ['Cách sửa: nói rõ có dùng AI, giải thích yếu tố ảnh hưởng (feature importance), công bố giới hạn của mô hình.', 'The fix: say that AI is used, explain the factors behind the decision (feature importance), publish the model’s limits.'],
      ],
      focus: ['trans'],
      packets: [{ e: 'ai>trans', t: ['lý do: nợ hiện tại cao', 'reason: high existing debt'], tone: 'ok' }],
      tags: [{ n: 'trans', t: ['từ khoá: giải thích, hiểu cách hoạt động', 'keywords: explain, understand how it works'], tone: 'warn' }],
      stats: [[['5 / 6', '5 / 6'], 'acc']],
    },
    {
      short: ['Accountability', 'Accountability'],
      kind: 'problem',
      title: ['Accountability — con người chịu trách nhiệm', 'Accountability — people are answerable'],
      body: [
        ['Khi AI sai, “do máy” không phải câu trả lời. Tổ chức làm ra và vận hành AI phải chịu trách nhiệm.', 'When the AI is wrong, “the computer did it” is not an answer. The organisation that builds and runs it is responsible.'],
        ['Cách sửa: có người duyệt quyết định quan trọng, quy trình khiếu nại, khung quản trị và tuân thủ.', 'The fix: humans review important decisions, there is an appeals process, a governance and compliance framework.'],
      ],
      focus: ['acc'],
      mark: { acc: 'ok' },
      packets: [{ e: 'ai>acc', t: ['khiếu nại → nhân viên xem lại', 'appeal → staff review'], tone: 'ok' }],
      tags: [{ n: 'acc', t: ['từ khoá: ai chịu trách nhiệm, quản trị', 'keywords: who is responsible, governance'], tone: 'warn' }],
      stats: [[['6 / 6', '6 / 6'], 'ok']],
      goal: 3,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Đề thường mô tả một tình huống. Tìm từ khoá rồi đối chiếu bảng dưới. Các nguyên tắc này vẫn giữ nguyên trong AI-901.', 'Questions usually describe a scenario. Spot the keyword and match it below. These principles are unchanged in AI-901.']],
      card: {
        cap: ['TỪ KHOÁ → NGUYÊN TẮC', 'KEYWORD → PRINCIPLE'],
        lines: [
          ['thiên vị, nhóm người, đối xử như nhau → Fairness', 'bias, groups, equal treatment → Fairness', 'code'],
          ['kiểm thử, lỗi, trường hợp hiếm, gây hại → Reliability & safety', 'testing, failures, edge cases, harm → Reliability & safety', 'code'],
          ['dữ liệu cá nhân, đồng ý, bị lộ → Privacy & security', 'personal data, consent, leaks → Privacy & security', 'code'],
          ['khuyết tật, mọi người dùng được → Inclusiveness', 'disability, usable by everyone → Inclusiveness', 'code'],
          ['giải thích, biết đang dùng AI → Transparency', 'explain, know AI is involved → Transparency', 'code'],
          ['ai chịu trách nhiệm, quản trị, tuân thủ → Accountability', 'who is responsible, governance, compliance → Accountability', 'code'],
        ],
      },
      goal: 4,
    },
  ],
};

/* ============================================================================ DOCUMENT EXTRACTION */
const DOC: LessonBody = {
  goals: [
    ['Đọc chữ (OCR) khác trích xuất có cấu trúc', 'Reading text (OCR) vs structured extraction'],
    ['Mô hình dựng sẵn và mô hình tuỳ chỉnh', 'Prebuilt and custom models'],
    ['Độ tin cậy và người kiểm tra', 'Confidence scores and human review'],
    ['Content Understanding cho cả âm thanh, video', 'Content Understanding for audio and video too'],
  ],
  stats: [['TRƯỜNG ĐÃ LẤY', 'FIELDS EXTRACTED'], ['NHẬP TAY', 'MANUAL TYPING']],
  nodes: [
    { id: 'file', x: 96, y: 150, w: 182, label: ['Tệp đầu vào', 'Input file'], sub: ['hoá đơn, ảnh, ghi âm…', 'invoice, photo, audio…'], icon: 'doc' },
    { id: 'cu', x: 320, y: 150, w: 210, label: ['Content Understanding', 'Content Understanding'], sub: ['Document Intelligence', 'Document Intelligence'], icon: 'spark' },
    { id: 'pre', x: 320, y: 42, w: 196, label: ['Mô hình dựng sẵn', 'Prebuilt model'], sub: ['hoá đơn, biên lai, ID…', 'invoice, receipt, ID…'], icon: 'box', at: 2 },
    { id: 'cus', x: 320, y: 258, w: 196, label: ['Mô hình tuỳ chỉnh', 'Custom model'], sub: ['vài mẫu đã gắn nhãn', 'a few labelled samples'], icon: 'tag', at: 5 },
    { id: 'json', x: 555, y: 150, w: 140, label: ['Dữ liệu JSON', 'JSON data'], sub: ['có cấu trúc', 'structured'], icon: 'db', at: 3 },
    { id: 'erp', x: 694, y: 150, w: 120, label: ['Kế toán', 'Accounting'], sub: ['ERP', 'ERP'], icon: 'app', at: 4 },
    { id: 'human', x: 600, y: 258, w: 186, label: ['Người kiểm tra', 'Human review'], sub: ['khi độ tin cậy thấp', 'when confidence is low'], icon: 'user', at: 4 },
  ],
  edges: [
    { from: 'file', to: 'cu' },
    { from: 'pre', to: 'cu', dash: true },
    { from: 'cus', to: 'cu', dash: true },
    { from: 'cu', to: 'json' },
    { from: 'json', to: 'erp' },
    { from: 'json', to: 'human' },
  ],
  steps: [
    {
      short: ['Vấn đề', 'Problem'],
      kind: 'problem',
      title: ['Hàng nghìn hoá đơn, ai đó phải gõ tay', 'Thousands of invoices, someone types them in'],
      body: [
        ['Kế toán nhận hoá đơn dạng PDF và ảnh chụp, gõ tay nhà cung cấp, tổng tiền, ngày vào hệ thống. Chậm và dễ sai.', 'Accounting receives invoices as PDFs and photos and types the vendor, total and date into the system. Slow and error-prone.'],
        ['Chỉ đọc chữ (OCR) là chưa đủ: ta cần biết **chữ nào là trường nào** — tức **trích xuất có cấu trúc**.', 'Just reading the text (OCR) is not enough: we need to know **which text is which field** — **structured extraction**.'],
      ],
      focus: ['file'],
      tags: [{ n: 'file', t: ['hoadon-0457.pdf', 'invoice-0457.pdf'], pos: 'b' }],
      stats: [[['0', '0']], [['100%', '100%'], 'bad']],
      goal: 1,
    },
    {
      short: ['Đọc', 'Read'],
      title: ['Bước 1: đọc chữ và bố cục', 'Step 1: read the text and layout'],
      body: [
        ['Dịch vụ chạy **OCR** đọc chữ in và chữ viết tay, rồi phân tích **bố cục**: đoạn, bảng, ô đánh dấu, cặp khoá–giá trị.', 'The service runs **OCR** on printed and handwritten text, then analyses the **layout**: paragraphs, tables, checkboxes, key–value pairs.'],
      ],
      focus: ['cu'],
      packets: [{ e: 'file>cu', t: ['4 trang PDF', '4-page PDF'] }],
      card: {
        cap: ['BỐ CỤC ĐỌC ĐƯỢC', 'LAYOUT FOUND'],
        lines: [
          ['đoạn: “CÔNG TY CONTOSO — HOÁ ĐƠN GTGT”', 'paragraph: “CONTOSO LTD — INVOICE”', 'code'],
          ['bảng: 3 cột × 5 dòng (mặt hàng, số lượng, thành tiền)', 'table: 3 columns × 5 rows (item, qty, amount)', 'code'],
          ['khoá–giá trị: “Ngày:” → “30/11/2026”', 'key–value: “Date:” → “30/11/2026”', 'code'],
        ],
      },
    },
    {
      short: ['Dựng sẵn', 'Prebuilt'],
      title: ['Bước 2: mô hình hoá đơn dựng sẵn', 'Step 2: the prebuilt invoice model'],
      body: [
        ['**Mô hình dựng sẵn (prebuilt)** đã được huấn luyện cho loại giấy tờ phổ biến: hoá đơn, biên lai, giấy tờ tuỳ thân, danh thiếp… Dùng ngay, **không cần huấn luyện**.', 'A **prebuilt model** is already trained for common documents: invoices, receipts, ID documents, business cards… Use it right away, **no training needed**.'],
        ['Nó biết hoá đơn có VendorName, InvoiceDate, InvoiceTotal…', 'It already knows an invoice has VendorName, InvoiceDate, InvoiceTotal…'],
      ],
      focus: ['pre', 'cu'],
      packets: [{ e: 'pre>cu', t: ['mô hình hoá đơn', 'invoice model'], tone: 'acc' }],
      goal: 2,
    },
    {
      short: ['Trường', 'Fields'],
      title: ['Bước 3: trường dữ liệu kèm độ tin cậy', 'Step 3: fields with confidence scores'],
      body: [
        ['Kết quả là JSON: mỗi trường có **giá trị**, **vị trí trên trang** và **confidence** từ 0 tới 1.', 'The result is JSON: every field has a **value**, its **position on the page** and a **confidence** from 0 to 1.'],
      ],
      focus: ['json'],
      packets: [{ e: 'cu>json', t: ['8 trường', '8 fields'], tone: 'acc' }],
      card: {
        cap: ['KẾT QUẢ', 'RESULT'],
        lines: [
          ['VendorName: "Contoso"            confidence 0.98', 'VendorName: "Contoso"            confidence 0.98', 'ok'],
          ['InvoiceDate: "2026-11-30"        confidence 0.97', 'InvoiceDate: "2026-11-30"        confidence 0.97', 'ok'],
          ['InvoiceTotal: 12.500.000 VND     confidence 0.95', 'InvoiceTotal: $500.00            confidence 0.95', 'ok'],
          ['TotalTax: 1.250.000 VND          confidence 0.62', 'TotalTax: $50.00                 confidence 0.62', 'bad'],
        ],
      },
      stats: [[['8', '8'], 'acc'], [['100%', '100%'], 'bad']],
    },
    {
      short: ['Phân luồng', 'Route'],
      kind: 'fix',
      title: ['Tin cậy cao tự đi, thấp thì người xem', 'High confidence flows on, low goes to a person'],
      body: [
        ['Đặt ngưỡng, ví dụ 0.8: trường vượt ngưỡng tự vào hệ thống kế toán; trường thấp hơn chuyển cho **người kiểm tra** (human-in-the-loop).', 'Set a threshold, say 0.8: fields above it go straight to accounting; lower ones go to a **human reviewer** (human-in-the-loop).'],
        ['Đây cũng là nguyên tắc Reliability & safety trong thực tế.', 'This is the Reliability & safety principle in practice.'],
      ],
      focus: ['erp', 'human'],
      packets: [
        { e: 'json>erp', t: ['7 trường tự động', '7 fields, automatic'], tone: 'ok' },
        { e: 'json>human', t: ['TotalTax 0.62', 'TotalTax 0.62'], tone: 'warn', par: true },
      ],
      stats: [[['8', '8'], 'acc'], [['~5%', '~5%'], 'ok']],
      changed: [['~', ['nhập tay: 100% → khoảng 5%', 'manual typing: 100% → about 5%']]],
      goal: 3,
    },
    {
      short: ['Tuỳ chỉnh', 'Custom'],
      title: ['Biểu mẫu riêng: mô hình tuỳ chỉnh', 'Your own forms: a custom model'],
      body: [
        ['Phiếu bảo hành của riêng công ty thì không mô hình dựng sẵn nào biết. Gắn nhãn vài mẫu rồi huấn luyện **mô hình tuỳ chỉnh** (Document Intelligence: template cho bố cục cố định, neural cho bố cục thay đổi).', 'No prebuilt model knows your company’s warranty form. Label a few samples and train a **custom model** (Document Intelligence: template for fixed layouts, neural for varied ones).'],
        ['Với Content Understanding, bạn mô tả **danh sách trường muốn lấy** trong một analyzer; dịch vụ dùng mô hình tạo sinh để điền.', 'With Content Understanding you describe the **fields you want** in an analyzer; the service uses generative models to fill them in.'],
      ],
      focus: ['cus', 'cu'],
      packets: [{ e: 'cus>cu', t: ['5 mẫu đã gắn nhãn', '5 labelled samples'], tone: 'acc' }],
    },
    {
      short: ['Đa phương thức', 'Multimodal'],
      kind: 'idea',
      title: ['Không chỉ giấy tờ: âm thanh và video', 'Not just paper: audio and video'],
      body: [
        ['AI-901 hỏi trích xuất bằng **Content Understanding** từ tài liệu, ảnh, **âm thanh** và **video**: ví dụ ghi âm cuộc gọi → người nói, tóm tắt, ý định của khách.', 'AI-901 asks about extraction with **Content Understanding** from documents, images, **audio** and **video**: for example a call recording → speakers, summary, the customer’s intent.'],
      ],
      focus: ['cu'],
      packets: [
        { e: 'file>cu', t: ['cuocgoi.wav', 'call.wav'] },
        { e: 'cu>json', t: ['tóm tắt + ý định', 'summary + intent'], tone: 'ok' },
      ],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Tên mới: **Document Intelligence in Foundry Tools**, thuộc nhóm **Azure Content Understanding** (tên cũ: Form Recognizer).', 'New name: **Document Intelligence in Foundry Tools**, part of **Azure Content Understanding** (formerly Form Recognizer).'],
      ],
      card: {
        cap: ['TÌNH HUỐNG → LỰA CHỌN', 'SCENARIO → CHOICE'],
        lines: [
          ['chỉ cần chữ trong ảnh / PDF → Read (OCR)', 'just the text from an image / PDF → Read (OCR)', 'code'],
          ['bảng, ô đánh dấu, cấu trúc trang → Layout', 'tables, checkboxes, page structure → Layout', 'code'],
          ['hoá đơn, biên lai, giấy tờ tuỳ thân → mô hình dựng sẵn', 'invoices, receipts, IDs → prebuilt model', 'code'],
          ['biểu mẫu riêng của công ty → mô hình tuỳ chỉnh / analyzer', 'your company’s own forms → custom model / analyzer', 'code'],
          ['ghi âm, video → Content Understanding', 'recordings, video → Content Understanding', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ ANOMALY */
const ANOMALY: LessonBody = {
  goals: [
    ['Bất thường là gì, gặp ở đâu', 'What an anomaly is and where it shows up'],
    ['Mô hình học mức “bình thường”', 'The model learns what “normal” is'],
    ['Độ nhạy: bắt nhiều hay ít báo động giả', 'Sensitivity: more catches or fewer false alarms'],
    ['Dịch vụ đã ngừng và hướng thay thế', 'The retired service and what replaces it'],
  ],
  stats: [['ĐIỂM MỚI NHẤT', 'LATEST READING'], ['TRẠNG THÁI', 'STATUS']],
  nodes: [
    { id: 'sensor', x: 98, y: 150, w: 184, label: ['Cảm biến', 'Sensor'], sub: ['nhiệt độ mỗi phút', 'temperature per minute'], icon: 'wave' },
    { id: 'model', x: 340, y: 150, w: 196, label: ['Mô hình bất thường', 'Anomaly model'], sub: ['học mức bình thường', 'learns what is normal'], icon: 'model', at: 1 },
    { id: 'dash', x: 610, y: 240, w: 180, label: ['Bảng theo dõi', 'Dashboard'], sub: ['mọi thứ ổn', 'all good'], icon: 'chart', at: 2 },
    { id: 'alert', x: 610, y: 60, w: 180, label: ['Cảnh báo', 'Alert'], sub: ['gửi kỹ sư trực', 'to the engineer'], icon: 'alert', at: 3 },
  ],
  edges: [
    { from: 'sensor', to: 'model' },
    { from: 'model', to: 'dash' },
    { from: 'model', to: 'alert' },
  ],
  steps: [
    {
      short: ['Khái niệm', 'Idea'],
      kind: 'idea',
      title: ['Bất thường = lệch khỏi mẫu quen thuộc', 'An anomaly = a break from the usual pattern'],
      body: [
        ['Dữ liệu theo thời gian (**time series**) thường có nhịp đều. **Anomaly detection** tìm điểm lệch hẳn ra khỏi nhịp đó.', 'Data over time (**time series**) usually has a steady rhythm. **Anomaly detection** finds the points that break it.'],
        ['Ví dụ: giao dịch thẻ bất thường (gian lận), máy móc rung mạnh (sắp hỏng), lượt truy cập web tăng đột biến.', 'Examples: unusual card payments (fraud), a machine vibrating hard (about to fail), a sudden spike in web traffic.'],
      ],
      focus: ['sensor'],
      card: {
        cap: ['NHIỆT ĐỘ MÁY ÉP — 24 GIỜ', 'PRESS TEMPERATURE — 24 HOURS'],
        lines: [
          ['▂▃▂▃▂▂▃▂▃▂▂▃▂▃▂▃▂▂▃▂█▂▃▂', '▂▃▂▃▂▂▃▂▃▂▂▃▂▃▂▃▂▂▃▂█▂▃▂', 'code'],
          ['                    ↑ điểm này khác hẳn phần còn lại', '                    ↑ this one is unlike the rest', 'bad'],
        ],
      },
      stats: [[['—', '—']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Học', 'Learn'],
      title: ['Học mức bình thường từ lịch sử', 'Learn normal from history'],
      body: [
        ['Mô hình đọc dữ liệu cũ, học **mức nền, xu hướng và chu kỳ** (ngày/đêm, cuối tuần) để biết khoảng giá trị “dự kiến”.', 'The model reads past data and learns the **baseline, trend and cycles** (day/night, weekends) to know the expected range.'],
        ['Không cần ai gắn nhãn từng điểm “bất thường” — khác với classification.', 'Nobody has to label points as “anomaly” — unlike classification.'],
      ],
      focus: ['model'],
      packets: [{ e: 'sensor>model', t: ['30 ngày lịch sử', '30 days of history'] }],
      tags: [{ n: 'model', t: ['dự kiến: 19–24 °C', 'expected: 19–24 °C'], tone: 'acc', pos: 'b' }],
      goal: 2,
    },
    {
      short: ['Bình thường', 'Normal'],
      kind: 'fix',
      title: ['Điểm mới nằm trong khoảng dự kiến', 'A new reading inside the expected range'],
      body: [['Mỗi điểm mới được so với khoảng dự kiến. 21,4 °C nằm trong 19–24 °C → bình thường, chỉ ghi lên bảng theo dõi.', 'Each new reading is compared with the expected range. 21.4 °C is inside 19–24 °C → normal, it just goes on the dashboard.']],
      focus: ['dash'],
      packets: [
        { e: 'sensor>model', t: ['21,4 °C', '21.4 °C'] },
        { e: 'model>dash', t: ['bình thường', 'normal'], tone: 'ok' },
      ],
      stats: [[['21,4 °C', '21.4 °C']], [['bình thường', 'normal'], 'ok']],
    },
    {
      short: ['Bất thường', 'Anomaly'],
      kind: 'problem',
      title: ['Điểm vọt ra ngoài → báo động', 'A reading far outside → alert'],
      body: [['48,9 °C vượt xa khoảng dự kiến. Mô hình đánh dấu **bất thường**, kèm mức độ, và gửi cảnh báo trước khi máy hỏng.', '48.9 °C is far outside the range. The model flags an **anomaly** with a severity and sends an alert before the machine breaks.']],
      focus: ['alert'],
      mark: { alert: 'bad' },
      packets: [
        { e: 'sensor>model', t: ['48,9 °C', '48.9 °C'], tone: 'bad' },
        { e: 'model>alert', t: ['bất thường! mức cao', 'anomaly! high severity'], tone: 'bad' },
      ],
      stats: [[['48,9 °C', '48.9 °C'], 'bad'], [['bất thường', 'anomaly'], 'bad']],
    },
    {
      short: ['Độ nhạy', 'Sensitivity'],
      title: ['Chỉnh độ nhạy', 'Tune the sensitivity'],
      body: [
        ['Độ nhạy **cao**: bắt được nhiều sự cố hơn nhưng nhiều **báo động giả**. Độ nhạy **thấp**: ít làm phiền nhưng có thể **bỏ sót**.', '**High** sensitivity catches more incidents but raises more **false alarms**. **Low** sensitivity bothers people less but may **miss** some.'],
        ['Đây chính là đánh đổi precision – recall trong bài đánh giá mô hình.', 'This is the precision–recall trade-off from model evaluation.'],
      ],
      focus: ['model'],
      card: {
        cap: ['CÙNG DỮ LIỆU, HAI MỨC ĐỘ NHẠY', 'SAME DATA, TWO SENSITIVITIES'],
        lines: [
          ['độ nhạy 95: 9 cảnh báo / tuần — 2 sự cố thật, 7 báo động giả', 'sensitivity 95: 9 alerts / week — 2 real, 7 false alarms', 'code'],
          ['độ nhạy 60: 1 cảnh báo / tuần — bỏ sót 1 sự cố thật', 'sensitivity 60: 1 alert / week — 1 real incident missed', 'code'],
        ],
      },
      goal: 3,
    },
    {
      short: ['Dịch vụ', 'Service'],
      kind: 'problem',
      title: ['Anomaly Detector đã ngừng', 'Anomaly Detector is retired'],
      body: [
        ['Dịch vụ **Anomaly Detector** của Azure đã ngừng từ **01/10/2026** (không tạo mới được từ 20/09/2023). Microsoft khuyên chuyển sang **Microsoft Fabric** hoặc thư viện mã nguồn mở anomaly-detector.', 'Azure **Anomaly Detector** was retired on **1 Oct 2026** (no new resources since 20 Sep 2023). Microsoft recommends **Microsoft Fabric** or the open-source anomaly-detector library.'],
        ['AI-901 không thi phần này; khái niệm vẫn có thể gặp trong câu hỏi AI-900 cũ.', 'AI-901 does not cover it; the concept may still show up in old AI-900 questions.'],
      ],
      focus: ['model'],
      mark: { model: 'warn' },
      tags: [{ n: 'model', t: ['ngừng từ 01/10/2026', 'retired 1 Oct 2026'], tone: 'bad', pos: 'b' }],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['“Phát hiện giao dịch gian lận”, “cảnh báo khi số liệu cảm biến bất thường”, “lưu lượng tăng đột biến” → **anomaly detection**.', '“Detect fraudulent transactions”, “alert when sensor readings are unusual”, “sudden traffic spike” → **anomaly detection**.'],
        ['Khác classification: không cần sẵn nhãn “gian lận / không gian lận” cho từng điểm.', 'Unlike classification, you don’t need “fraud / not fraud” labels for each point.'],
      ],
    },
  ],
};

/* ============================================================================ RESOURCE */
const RESOURCE: LessonBody = {
  goals: [
    ['Tài nguyên đa dịch vụ và đơn dịch vụ', 'Multi-service and single-service resources'],
    ['Endpoint, hai key và vùng', 'The endpoint, two keys and the region'],
    ['Gọi dịch vụ từ ứng dụng', 'Calling the service from an app'],
    ['Giữ key an toàn, hoặc bỏ key bằng Entra ID', 'Keeping keys safe, or dropping them with Entra ID'],
  ],
  stats: [['TÀI NGUYÊN', 'RESOURCE'], ['KEY TRONG CODE', 'KEY IN CODE']],
  nodes: [
    { id: 'dev', x: 92, y: 60, w: 160, label: ['Lập trình viên', 'Developer'], icon: 'user' },
    { id: 'portal', x: 300, y: 60, w: 170, label: ['Azure portal', 'Azure portal'], sub: ['tạo tài nguyên', 'create a resource'], icon: 'cloud' },
    { id: 'res', x: 560, y: 150, w: 212, label: ['Tài nguyên', 'Resource'], sub: ['endpoint + 2 key + vùng', 'endpoint + 2 keys + region'], icon: 'box', at: 1 },
    { id: 'app', x: 300, y: 240, w: 170, label: ['Ứng dụng', 'Your app'], sub: ['gọi REST / SDK', 'REST / SDK calls'], icon: 'app', at: 3 },
    { id: 'kv', x: 95, y: 240, w: 170, label: ['Key Vault', 'Key Vault'], sub: ['cất key an toàn', 'stores keys safely'], icon: 'lock', at: 4 },
  ],
  edges: [
    { from: 'dev', to: 'portal' },
    { from: 'portal', to: 'res' },
    { from: 'app', to: 'res' },
    { from: 'kv', to: 'app', dash: true },
  ],
  steps: [
    {
      short: ['Hai kiểu', 'Two kinds'],
      kind: 'idea',
      title: ['Đa dịch vụ hay đơn dịch vụ?', 'Multi-service or single-service?'],
      body: [
        ['Muốn dùng Vision, Language, Speech… bạn cần một **tài nguyên** trên Azure. Có hai kiểu, đề rất hay hỏi chọn kiểu nào.', 'To use Vision, Language, Speech… you need a **resource** in Azure. There are two kinds, and the exam loves asking which to pick.'],
      ],
      focus: ['portal'],
      packets: [{ e: 'dev>portal', t: ['tạo tài nguyên', 'create resource'] }],
      card: {
        cap: ['HAI KIỂU TÀI NGUYÊN', 'TWO KINDS OF RESOURCE'],
        lines: [
          ['Đa dịch vụ (Foundry Tools, tên cũ Azure AI services): một endpoint + một key cho nhiều dịch vụ, một hoá đơn chung.', 'Multi-service (Foundry Tools, formerly Azure AI services): one endpoint + key for many services, one bill.', 'code'],
          ['Đơn dịch vụ (ví dụ chỉ Language): chỉ một dịch vụ, thường có gói miễn phí F0, tách riêng chi phí.', 'Single-service (e.g. just Language): one service only, often a free F0 tier, costs tracked separately.', 'code'],
        ],
      },
      stats: [[['chưa có', 'none yet']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Tạo', 'Create'],
      title: ['Tạo tài nguyên', 'Create the resource'],
      body: [
        ['Chọn subscription, resource group, **vùng (region)** và **gói giá (pricing tier)**. Vùng ảnh hưởng độ trễ, nơi lưu dữ liệu và tính năng có sẵn.', 'Pick a subscription, a resource group, a **region** and a **pricing tier**. The region affects latency, where data lives and which features exist.'],
        ['Xong, tài nguyên có **một endpoint** và **hai key**.', 'When done, the resource has **one endpoint** and **two keys**.'],
      ],
      focus: ['res'],
      packets: [{ e: 'portal>res', t: ['vùng + gói giá', 'region + tier'], tone: 'acc' }],
      stats: [[['đã tạo', 'created'], 'ok'], [['—', '—']]],
    },
    {
      short: ['Hai key', 'Two keys'],
      title: ['Vì sao có hai key?', 'Why two keys?'],
      body: [
        ['Để **đổi key không gián đoạn**: chuyển ứng dụng sang key 2, tạo lại (regenerate) key 1, rồi làm ngược lại lần sau.', 'So you can **rotate keys without downtime**: switch the app to key 2, regenerate key 1, then swap next time.'],
      ],
      focus: ['res'],
      card: {
        cap: ['TRANG KEYS AND ENDPOINT', 'KEYS AND ENDPOINT PAGE'],
        lines: [
          ['Endpoint: https://contoso-ai.cognitiveservices.azure.com/', 'Endpoint: https://contoso-ai.cognitiveservices.azure.com/', 'code'],
          ['KEY 1: 8f3c••••••••••••   KEY 2: 1a9e••••••••••••', 'KEY 1: 8f3c••••••••••••   KEY 2: 1a9e••••••••••••', 'code'],
          ['Location/Region: southeastasia', 'Location/Region: southeastasia', 'code'],
        ],
      },
      goal: 2,
    },
    {
      short: ['Gọi', 'Call'],
      title: ['Ứng dụng gọi bằng endpoint + key', 'The app calls with endpoint + key'],
      body: [
        ['Ứng dụng gửi request tới **endpoint**, kèm **key** trong header (hoặc truyền vào SDK). Dịch vụ trả kết quả JSON.', 'The app sends requests to the **endpoint** with the **key** in a header (or passed to the SDK). The service returns JSON.'],
        ['Thiếu hoặc sai key → lỗi 401.', 'Missing or wrong key → a 401 error.'],
      ],
      focus: ['app'],
      packets: [
        { e: 'app>res', t: ['endpoint + key', 'endpoint + key'] },
        { e: 'res>app', t: ['kết quả JSON', 'JSON result'], tone: 'ok' },
      ],
      tags: [{ n: 'app', t: ['key = "8f3c…" trong code', 'key = "8f3c…" in code'], tone: 'bad', pos: 'b' }],
      stats: [[['đang dùng', 'in use'], 'ok'], [['có — nguy hiểm', 'yes — risky'], 'bad']],
      goal: 3,
    },
    {
      short: ['Bảo vệ', 'Protect'],
      kind: 'fix',
      title: ['Đừng viết key trong code', 'Never hard-code the key'],
      body: [
        ['Key lọt lên GitHub là ai cũng dùng được tài nguyên của bạn. Hãy cất key trong **Azure Key Vault** và đọc ra lúc chạy.', 'A key pushed to GitHub lets anyone use your resource. Keep it in **Azure Key Vault** and read it at run time.'],
        ['Tốt hơn nữa: bỏ hẳn key, xác thực bằng **Microsoft Entra ID** (managed identity, DefaultAzureCredential) và phân quyền bằng RBAC.', 'Better still: drop keys entirely and authenticate with **Microsoft Entra ID** (managed identity, DefaultAzureCredential) plus RBAC roles.'],
      ],
      focus: ['kv', 'app'],
      packets: [{ e: 'kv>app', t: ['key lúc chạy', 'key at run time'], tone: 'ok' }],
      tags: [{ n: 'app', t: ['hoặc: DefaultAzureCredential', 'or: DefaultAzureCredential'], tone: 'ok', pos: 'b' }],
      stats: [[['đang dùng', 'in use'], 'ok'], [['không', 'no'], 'ok']],
      goal: 4,
    },
    {
      short: ['Chọn', 'Choose'],
      title: ['Tình huống chọn tài nguyên', 'Picking the right resource'],
      body: [['Đọc kỹ yêu cầu về số dịch vụ, hoá đơn và gói miễn phí.', 'Read the requirement about how many services, billing and the free tier.']],
      card: {
        cap: ['TÌNH HUỐNG → CHỌN', 'SCENARIO → PICK'],
        lines: [
          ['dùng nhiều dịch vụ, một endpoint, quản lý chung chi phí → đa dịch vụ', 'several services, one endpoint, one bill → multi-service', 'code'],
          ['chỉ một dịch vụ, cần gói miễn phí hoặc tách hoá đơn → đơn dịch vụ', 'one service, need the free tier or separate billing → single-service', 'code'],
          ['ứng dụng cần endpoint + key → trang “Keys and Endpoint”', 'app needs endpoint + key → the “Keys and Endpoint” page', 'code'],
        ],
      },
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Họ “Azure AI services” nay gọi là **Foundry Tools**. Còn hoạt động: Speech, Translator, Language, Content Understanding, Document Intelligence, Vision, Foundry IQ (Azure AI Search), Content Safety…', 'The “Azure AI services” family is now **Foundry Tools**. Still active: Speech, Translator, Language, Content Understanding, Document Intelligence, Vision, Foundry IQ (Azure AI Search), Content Safety…'],
        ['Đã ngừng: Anomaly Detector, LUIS, QnA Maker, Content Moderator, Metrics Advisor, Personalizer.', 'Retired: Anomaly Detector, LUIS, QnA Maker, Content Moderator, Metrics Advisor, Personalizer.'],
      ],
    },
  ],
};

export const BODIES_D1 = { workloads: WORKLOADS, rai: RAI, doc: DOC, anomaly: ANOMALY, resource: RESOURCE };
