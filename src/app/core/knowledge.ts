/**
 * Phiên bản kiến thức của màn "Học kiến thức".
 *
 * Nội dung trong categories.ts / categories.en.ts là BẢN NỀN (v1) — viết theo đề cương AI-900
 * "Skills measured as of May 2, 2025" và được giữ nguyên để khớp với ngân hàng câu hỏi AI-900.
 * Mọi thay đổi về sau (dịch vụ đổi tên, ngừng hoạt động, đề AI-901 thay thế…) được ghi thành
 * LỚP CẬP NHẬT trong file này, mỗi mục gắn số phiên bản (`since`) để biết nó xuất hiện từ khi nào.
 *
 * Quy tắc đánh số (semver cho nội dung):
 *   MAJOR — đổi đề cương / đổi kỳ thi được nhắm tới
 *   MINOR — thêm hoặc sửa ghi chú cập nhật, thêm chủ đề, thêm tài liệu
 *   PATCH — sửa lỗi chính tả, sửa link, sửa câu chữ không đổi nghĩa
 * Khi cập nhật: tăng KNOWLEDGE_VERSION, đổi KNOWLEDGE_CHECKED, thêm một mục vào đầu
 * KNOWLEDGE_CHANGELOG và ghi lại trong CHANGELOG.md.
 *
 * Knowledge versioning for the Study screen. categories.ts is the v1 baseline (AI-900 outline,
 * 2 May 2025); later changes live here as a versioned overlay. Every string is a [vi, en] pair.
 */

import type { Bi } from './plan';

export const KNOWLEDGE_VERSION = '2.5.0';
/** ngày đối chiếu nguồn Microsoft gần nhất (YYYY-MM-DD) */
export const KNOWLEDGE_CHECKED = '2026-12-06';

const L = 'https://learn.microsoft.com/en-us';

export interface KnowledgeSource {
  label: Bi;
  url: string;
  /** ngày cập nhật của trang nguồn tại thời điểm đối chiếu, nếu trang có ghi */
  updated?: string;
}

/** Các trang Microsoft đã đối chiếu cho phiên bản hiện tại. */
export const KNOWLEDGE_SOURCES: KnowledgeSource[] = [
  {
    label: ['Study guide AI-901 (Skills measured as of April 15, 2026)', 'AI-901 study guide (Skills measured as of April 15, 2026)'],
    url: `${L}/credentials/certifications/resources/study-guides/ai-901`,
    updated: '2026-11-30',
  },
  {
    label: ['Trang đề thi AI-901', 'AI-901 exam page'],
    url: `${L}/credentials/certifications/exams/ai-901/`,
    updated: '2026-11-23',
  },
  {
    label: ['Study guide AI-900 (thông báo ngừng thi)', 'AI-900 study guide (retirement notice)'],
    url: `${L}/credentials/certifications/resources/study-guides/ai-900`,
    updated: '2026-11-30',
  },
  {
    label: ['What are Foundry Tools?', 'What are Foundry Tools?'],
    url: `${L}/azure/ai-services/what-are-ai-services`,
    updated: '2026-11-24',
  },
  {
    label: ['Foundry IQ (Azure AI Search)', 'Foundry IQ (Azure AI Search)'],
    url: `${L}/azure/search/search-what-is-azure-search`,
    updated: '2026-11-09',
  },
  {
    label: ['Azure Vision in Foundry Tools', 'Azure Vision in Foundry Tools'],
    url: `${L}/azure/ai-services/computer-vision/overview`,
    updated: '2026-11-17',
  },
  {
    label: ['Custom Vision (thông báo ngừng)', 'Custom Vision (retirement notice)'],
    url: `${L}/azure/ai-services/custom-vision-service/overview`,
    updated: '2026-11-23',
  },
  {
    label: ["What's new in Microsoft Foundry — Ignite 2026", "What's new in Microsoft Foundry — Ignite 2026"],
    url: 'https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-ignite-2026/',
    updated: '2026-11-24',
  },
];

/* ------------------------------------------------------------------ */
/* Lịch sử phiên bản                                                   */
/* ------------------------------------------------------------------ */

export interface KnowledgeRelease {
  version: string;
  date: string;
  title: Bi;
  changes: Bi[];
}

export const KNOWLEDGE_CHANGELOG: KnowledgeRelease[] = [
  {
    version: '2.5.0',
    date: '2026-12-08',
    title: ['Bài hoạt hình cho phần thực hành AI-901', 'Animated lessons for the AI-901 hands-on part'],
    changes: [
      [
        'Rà soát đề cương AI-901 và thêm 8 bài cho các mục tiêu chưa có bài dạy đúng: tham số mô hình và kiểu triển khai, viết prompt hiệu quả, sinh ảnh, chat client bằng Foundry SDK, client app gọi agent, trợ lý giọng nói với mô hình đa phương thức, ứng dụng nhỏ gọi Foundry Tools, Content Understanding cho âm thanh và video. Tổng cộng 29 bài.',
        'Reviewed the AI-901 outline and added 8 lessons for objectives no lesson taught properly: model settings and deployment types, effective prompts, image generation, a Foundry SDK chat client, an agent client app, voice assistants with multimodal models, small apps that call Foundry Tools, and Content Understanding for audio and video. 29 lessons in total.',
      ],
      [
        'Cả 29 mục tiêu trong khung “Đề AI-901 hiện hành” đều có nút ▶ mở bài tương ứng; 12 việc ở màn Lộ trình thi có nút mở bài ngay tại chỗ, kèm dấu ✓ khi đã học xong.',
        'All 29 objectives in the “Current AI-901 exam” panel now have ▶ buttons that open their lessons; 12 tasks on the Exam plan screen open lessons in place, with a ✓ once finished.',
      ],
    ],
  },
  {
    version: '2.4.0',
    date: '2026-12-08',
    title: ['Mọi chủ đề đều có bài hoạt hình; theo dõi tiến độ học', 'An animated lesson for every topic; study progress tracking'],
    changes: [
      [
        'Thêm 16 bài hoạt hình (tổng 21), đủ cho cả 51 chủ đề: nhận diện workload, 6 nguyên tắc AI có trách nhiệm, trích xuất tài liệu, anomaly detection, tài nguyên Foundry Tools, chuẩn bị dữ liệu, clustering, deep learning, Azure Machine Learning, 4 bài toán thị giác, Custom Vision, phân tích văn bản, giọng nói và dịch thuật, CLU và question answering, model catalog, AI có trách nhiệm cho generative AI.',
        'Added 16 animated lessons (21 in total), covering all 51 topics: workloads, the 6 responsible AI principles, document extraction, anomaly detection, Foundry Tools resources, data preparation, clustering, deep learning, Azure Machine Learning, the 4 vision tasks, Custom Vision, text analysis, speech and translation, CLU and question answering, the model catalog, and responsible generative AI.',
      ],
      [
        'Khối “Tiến độ học” đầu màn Học kiến thức: số bài đã học xong, đang học dở, tổng lượt học, số chủ đề đã mở, lần học gần nhất. Mỗi bài ghi “Chưa học / Đang học · tới bước x/y / Đã học xong” và số lần học; mỗi chủ đề ghi số lần đã mở.',
        'A “Study progress” block at the top of the Study screen: lessons finished, lessons in progress, total sessions, topics opened, last study date. Every lesson shows “Not started / In progress · step x/y / Finished” and how many times it was studied; every topic shows how often it was opened.',
      ],
    ],
  },
  {
    version: '2.3.0',
    date: '2026-12-08',
    title: ['Bài học hoạt hình theo từng bước', 'Step-by-step animated lessons'],
    changes: [
      [
        'Thêm 5 bài hoạt hình (7 bước mỗi bài): mô hình ngôn ngữ sinh câu trả lời, RAG, agent dùng công cụ, knowledge mining, vòng đời mô hình machine learning.',
        'Added 5 animated lessons (7 steps each): how a language model writes, RAG, agents using tools, knowledge mining, and the machine learning model lifecycle.',
      ],
      [
        'Mỗi bước: dữ liệu chạy giữa các khối, khối liên quan sáng lên, khung bên cạnh giải thích, ô trạng thái và danh sách “Bạn sẽ học” cập nhật theo bước.',
        'Every step: data moves between the boxes, the relevant box lights up, a side panel explains it, and the status tiles and “You’ll learn” list update as you go.',
      ],
      [
        'Điều khiển: Lùi/Tiếp, Phát lại, Tạm dừng, Tự chạy, toàn màn hình; phím ← → R Space. Mở từ danh sách “Học bằng hình động” đầu trang hoặc trong 11 chủ đề liên quan.',
        'Controls: Back/Next, Replay, Pause, Autoplay, full screen; keys ← → R Space. Open them from the “Learn by watching” list at the top or inside 11 related topics.',
      ],
    ],
  },
  {
    version: '2.2.0',
    date: '2026-12-06',
    title: ['Lộ trình thi dễ đọc hơn, có hình minh hoạ', 'Exam plan made easier to read, with diagrams'],
    changes: [
      [
        'Màn Lộ trình thi: đếm ngược số ngày tới ngày thi và tiến độ bằng số lớn, ô thông tin kỳ thi tô màu theo mức quan trọng, mỗi tuần có nhãn ngày, tỉ trọng đề và thanh tiến độ riêng.',
        'Exam plan screen: a big countdown and progress figure, colour-coded exam facts, and every week shows its dates, exam weight and its own progress bar.',
      ],
      [
        'Mỗi việc cần làm: ý chính in đậm, phần giải thích xuống dòng; 9 việc có nút mở hình minh hoạ liên quan.',
        'Every task: the key action in bold with the explanation below; 9 tasks have a button that opens a related diagram.',
      ],
      [
        'Thêm 3 hình: lịch 4 tuần dạng Gantt (vạch hôm nay và ngày thi), các bước lab Foundry kèm đoạn code Python minh hoạ, quy trình tuần thi (đậu / chưa đậu / thi lại sau 24 giờ).',
        'Added 3 diagrams: a Gantt view of the 4 weeks (today and exam-day markers), the Foundry lab steps with a sample Python snippet, and the exam-week flow (pass / fail / retake after 24 hours).',
      ],
      [
        '“Dễ mất điểm” thành thẻ đánh số có dòng thời gian dịch vụ ngừng; “Tài liệu chính” thành lưới thẻ link.',
        '“Common pitfalls” become numbered cards with the retirement timeline; “Key resources” become a grid of link cards.',
      ],
    ],
  },
  {
    version: '2.1.0',
    date: '2026-12-06',
    title: ['Hình minh hoạ và trình bày dễ đọc', 'Diagrams and an easier-to-read layout'],
    changes: [
      [
        'Thêm 15 hình minh hoạ tự vẽ cho 28 chủ đề: dòng thời gian dịch vụ ngừng, tỉ trọng AI-901, workload theo dữ liệu đầu vào, 6 nguyên tắc AI có trách nhiệm, regression/classification/clustering, chia train/validation, confusion matrix, Transformer, 4 bài toán thị giác, knowledge mining, phân tích văn bản, speech, RAG, agent, Content Understanding.',
        'Added 15 hand-drawn diagrams across 28 topics: retirement timeline, AI-901 weights, workloads by input data, the 6 responsible AI principles, regression/classification/clustering, train/validation split, confusion matrix, Transformer, 4 vision tasks, knowledge mining, text analysis, speech, RAG, agents, Content Understanding.',
      ],
      [
        'Trình bày lại màn Học kiến thức: mỗi chủ đề chia thành Mục tiêu đề thi / Nội dung chính / Hình / Cập nhật / Tài liệu; mô tả tách thành gạch đầu dòng; ý chính của ghi chú cập nhật in đậm; chú giải ý nghĩa các nhãn.',
        'Reworked the Study screen: each topic is split into Exam objective / Key points / Diagram / Update / Docs; overviews become bullet points; the key fact of each update note is bold; a legend explains the badges.',
      ],
      [
        'Đánh dấu mức ưu tiên: chủ đề thuộc AI-901 có vạch nhấn, chủ đề đã ngừng bị làm mờ, mỗi phần thi ghi số chủ đề thuộc AI-901.',
        'Priority cues: AI-901 topics get an accent stripe, retired topics are dimmed, and every domain shows how many of its topics are in AI-901.',
      ],
    ],
  },
  {
    version: '2.0.0',
    date: '2026-12-06',
    title: ['Cập nhật theo tình hình tới 06/12/2026', 'Brought up to date as of 6 Dec 2026'],
    changes: [
      [
        'Thêm đề cương AI-901 hiện hành (Skills measured as of April 15, 2026) và ánh xạ từng mục tiêu sang chủ đề tương ứng trong app; chủ đề nằm trong AI-901 có nhãn “AI-901”.',
        'Added the current AI-901 outline (Skills measured as of April 15, 2026), mapping every objective to the matching topics in the app; topics in AI-901 carry an “AI-901” badge.',
      ],
      [
        'Thêm ghi chú cập nhật cho 5 phần thi và 30 chủ đề: dịch vụ đã ngừng (LUIS, QnA Maker, Anomaly Detector, Speaker Recognition), sắp ngừng (Custom Vision, Image Analysis 4.0 — 25/09/2028) và đổi tên (Microsoft Foundry, Foundry Tools, Foundry IQ).',
        'Added update notes to the 5 domains and 30 topics: retired services (LUIS, QnA Maker, Anomaly Detector, Speaker Recognition), services being retired (Custom Vision, Image Analysis 4.0 — 25 Sep 2028) and renames (Microsoft Foundry, Foundry Tools, Foundry IQ).',
      ],
      [
        'Ghi nhận các thông báo Ignite 2026 liên quan tới đề: voice agents trong Foundry Agent Service đã GA, Foundry CLI (azd ai) đã GA.',
        'Recorded the Ignite 2026 announcements relevant to the exam: voice agents in Foundry Agent Service are GA, and the Foundry CLI (azd ai) is GA.',
      ],
      [
        'Sửa dẫn nhập phần Generative AI: tỉ trọng 20–25% là của đề AI-900, không còn là “đề hiện hành”.',
        'Fixed the Generative AI intro: the 20–25% weight belongs to AI-900, no longer “the current exam”.',
      ],
    ],
  },
  {
    version: '1.1.0',
    date: '2026-11-17',
    title: ['Thêm lộ trình thi AI-901', 'Added the AI-901 exam plan'],
    changes: [
      [
        'Thêm màn “Lộ trình thi”: kế hoạch 4 tuần cho AI-901 sau khi AI-900 ngừng thi ngày 30/06/2026.',
        'Added the “Exam plan” screen: a 4-week AI-901 plan after AI-900 was retired on 30 June 2026.',
      ],
    ],
  },
  {
    version: '1.0.0',
    date: '2026-08-22',
    title: ['Bản nền theo đề cương AI-900', 'Baseline from the AI-900 outline'],
    changes: [
      [
        '5 phần thi × 51 chủ đề theo AI-900 “Skills measured as of May 2, 2025”, mỗi chủ đề có mô tả tổng quan và link Microsoft Learn.',
        '5 domains × 51 topics from AI-900 “Skills measured as of May 2, 2025”, each with an overview and Microsoft Learn links.',
      ],
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Ghi chú cập nhật cho phần thi và chủ đề                             */
/* ------------------------------------------------------------------ */

/**
 * retired  — dịch vụ / tính năng đã ngừng hẳn
 * retiring — đã công bố ngày ngừng, hiện vẫn chạy
 * renamed  — đổi tên, chức năng giữ nguyên
 * changed  — nội dung / phạm vi đề thi thay đổi
 * kept     — vẫn giữ nguyên trong AI-901
 */
export type UpdateKind = 'retired' | 'retiring' | 'renamed' | 'changed' | 'kept';

export interface KnowledgeNote {
  kind: UpdateKind;
  /** phiên bản kiến thức đưa ra ghi chú này */
  since: string;
  note: Bi;
  links?: { label: Bi; url: string }[];
}

export const KIND_LABEL: Record<UpdateKind, Bi> = {
  retired: ['ĐÃ NGỪNG', 'RETIRED'],
  retiring: ['SẮP NGỪNG', 'RETIRING'],
  renamed: ['ĐỔI TÊN', 'RENAMED'],
  changed: ['THAY ĐỔI', 'CHANGED'],
  kept: ['GIỮ NGUYÊN', 'UNCHANGED'],
};

export const DOMAIN_NOTES: Record<string, KnowledgeNote> = {
  d1: {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'Sáu nguyên tắc AI có trách nhiệm vẫn giữ nguyên trong AI-901 (diễn đạt thành “Describe considerations for…”). Danh sách workload thì đổi: AI-901 nêu generative AI, agentic AI, phân tích văn bản, giọng nói, thị giác và trích xuất thông tin — knowledge mining, anomaly detection và bot hội thoại kiểu cũ không còn được nêu tên.',
      'The six responsible AI principles carry over to AI-901 (worded as “Describe considerations for…”). The workload list changes: AI-901 names generative AI, agentic AI, text analysis, speech, vision and information extraction — knowledge mining, anomaly detection and classic chat bots are no longer named.',
    ],
  },
  d2: {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'AI-901 KHÔNG còn phần Machine Learning. Chỉ phần “mô hình tạo sinh hoạt động thế nào” (Transformer, token, embedding) còn được hỏi. Nếu bạn ôn AI-901, phần này để sau cùng; nội dung vẫn đúng cho người đã thi hoặc muốn hiểu nền tảng.',
      'AI-901 has NO machine learning domain. Only “how generative models work” (Transformer, tokens, embeddings) is still examined. If you are preparing for AI-901, leave this domain for last; the content is still valid background.',
    ],
  },
  d3: {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Azure AI Vision nay là “Azure Vision in Foundry Tools”. Image Analysis 4.0 và Custom Vision đều ngừng vào 25/09/2028. AI-901 chuyển trọng tâm sang mô hình đa phương thức đọc ảnh trong prompt, mô hình sinh ảnh, và trích xuất thông tin bằng Azure Content Understanding.',
      'Azure AI Vision is now “Azure Vision in Foundry Tools”. Image Analysis 4.0 and Custom Vision both retire on 25 Sep 2028. AI-901 shifts the focus to multimodal models reading images in prompts, image-generation models, and information extraction with Azure Content Understanding.',
    ],
  },
  d4: {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'Nhiều dịch vụ trong phần này đã ngừng: QnA Maker (31/10/2025), Speaker Recognition và Intent Recognition của Speech (30/09/2025), LUIS (31/03/2026). Speech nay là “Azure Speech in Foundry Tools”. AI-901 thêm summarization vào nhóm phân tích văn bản và hỏi cách trả lời prompt bằng giọng nói qua mô hình đa phương thức.',
      'Several services here are retired: QnA Maker (31 Oct 2025), Speech speaker recognition and intent recognition (30 Sep 2025), LUIS (31 Mar 2026). Speech is now “Azure Speech in Foundry Tools”. AI-901 adds summarization to text analysis and asks how to answer spoken prompts with a multimodal model.',
    ],
  },
  d5: {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'Azure AI Foundry nay là Microsoft Foundry. Trong AI-901 phần này trở thành phần thực hành nặng nhất (55–60%): triển khai mô hình và thử trong portal, viết chat client bằng Foundry SDK, tạo và kiểm thử một agent, viết client app gọi agent.',
      'Azure AI Foundry is now Microsoft Foundry. In AI-901 this becomes the heaviest, hands-on part (55–60%): deploy a model and try it in the portal, write a chat client with the Foundry SDK, create and test an agent, and write a client app for it.',
    ],
  },
};

const FOUNDRY_TOOLS = { label: ['What are Foundry Tools?', 'What are Foundry Tools?'] as Bi, url: `${L}/azure/ai-services/what-are-ai-services` };
const CONTENT_UNDERSTANDING = {
  label: ['Azure Content Understanding', 'Azure Content Understanding'] as Bi,
  url: `${L}/azure/ai-services/content-understanding/overview`,
};
const AGENT_SERVICE = {
  label: ['Foundry Agent Service', 'Foundry Agent Service'] as Bi,
  url: `${L}/azure/foundry/agents/overview`,
};

export const TOPIC_NOTES: Record<string, KnowledgeNote> = {
  /* ---------- d1 ---------- */
  'w-overview': {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'AI-901 gom workload thành: generative AI và agentic AI (agent tự lên kế hoạch và gọi công cụ), phân tích văn bản, giọng nói, thị giác máy tính, trích xuất thông tin từ văn bản/ảnh/âm thanh/video. Mẹo cũ “nhìn loại dữ liệu đầu vào” vẫn dùng được.',
      'AI-901 groups workloads as: generative and agentic AI (agents that plan and call tools), text analysis, speech, computer vision, and information extraction from text/images/audio/video. The old tip “look at the input data type” still works.',
    ],
  },
  'w-cv': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Tên mới: Azure Vision in Foundry Tools. AI-901 hỏi thêm về mô hình đa phương thức (đưa ảnh vào prompt) và mô hình sinh ảnh, không chỉ các API phân tích ảnh truyền thống.',
      'New name: Azure Vision in Foundry Tools. AI-901 also asks about multimodal models (images in prompts) and image-generation models, not only the classic image-analysis APIs.',
    ],
  },
  'w-nlp': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Language và Speech nay thuộc họ Foundry Tools (ví dụ “Azure Speech in Foundry Tools”). AI-901 tách thành hai workload riêng: phân tích văn bản và giọng nói.',
      'Language and Speech now sit in the Foundry Tools family (e.g. “Azure Speech in Foundry Tools”). AI-901 treats them as two workloads: text analysis and speech.',
    ],
    links: [FOUNDRY_TOOLS],
  },
  'w-conversational': {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'AI-901 thay bot hội thoại kiểu cũ bằng agent: tạo và kiểm thử một agent trên Foundry portal (Foundry Agent Service), rồi viết client app gọi agent đó. Từ Ignite 2026, voice agent trong Foundry Agent Service đã GA.',
      'AI-901 replaces classic chat bots with agents: create and test an agent in the Foundry portal (Foundry Agent Service), then write a client app that calls it. Since Ignite 2026, voice agents in Foundry Agent Service are GA.',
    ],
    links: [AGENT_SERVICE],
  },
  'w-doc': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Tên mới: Document Intelligence in Foundry Tools, nằm trong nhóm Azure Content Understanding. AI-901 hỏi trích xuất thông tin bằng Content Understanding — không chỉ tài liệu và biểu mẫu mà cả ảnh, âm thanh và video.',
      'New name: Document Intelligence in Foundry Tools, part of Azure Content Understanding. AI-901 asks about extracting information with Content Understanding — from documents and forms, but also images, audio and video.',
    ],
    links: [CONTENT_UNDERSTANDING],
  },
  'w-search': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Azure AI Search nay mang tên “Foundry IQ (Azure AI Search)”; agentic retrieval đã GA. Foundry IQ là lớp tri thức cấp dữ liệu doanh nghiệp cho agent (RAG). AI-901 không còn nêu knowledge mining là một workload riêng.',
      'Azure AI Search is now branded “Foundry IQ (Azure AI Search)”; agentic retrieval is GA. Foundry IQ is the knowledge layer that grounds agents in company data (RAG). AI-901 no longer names knowledge mining as a workload.',
    ],
  },
  'w-anomaly': {
    kind: 'retired',
    since: '2.0.0',
    note: [
      'Anomaly Detector đã ngừng từ 01/10/2026 (không tạo mới được từ 20/09/2023). Microsoft khuyên chuyển sang Microsoft Fabric hoặc thư viện mã nguồn mở anomaly-detector. Khái niệm anomaly detection vẫn có thể gặp trong câu hỏi AI-900 cũ, nhưng AI-901 không còn hỏi.',
      'Anomaly Detector was retired on 1 Oct 2026 (no new resources since 20 Sep 2023). Microsoft recommends Microsoft Fabric or the open-source anomaly-detector library. The concept may still appear in old AI-900 questions, but AI-901 no longer covers it.',
    ],
  },
  'ai-services-resource': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Họ “Azure AI services” nay gọi là Foundry Tools. Còn hoạt động: Speech, Translator, Language, Content Understanding, Document Intelligence, Vision, Foundry IQ (Azure AI Search), Content Safety, Custom Vision, Immersive Reader. Đã ngừng: Anomaly Detector, Content Moderator, LUIS, Metrics Advisor, Personalizer, QnA Maker.',
      'The “Azure AI services” family is now called Foundry Tools. Active: Speech, Translator, Language, Content Understanding, Document Intelligence, Vision, Foundry IQ (Azure AI Search), Content Safety, Custom Vision, Immersive Reader. Retired: Anomaly Detector, Content Moderator, LUIS, Metrics Advisor, Personalizer, QnA Maker.',
    ],
    links: [FOUNDRY_TOOLS],
  },
  'rai-overview': {
    kind: 'kept',
    since: '2.0.0',
    note: [
      'Giữ nguyên trong AI-901: vẫn đúng 6 nguyên tắc, mỗi nguyên tắc là một mục tiêu riêng “Describe considerations for … in an AI solution”.',
      'Unchanged in AI-901: still exactly six principles, each its own objective “Describe considerations for … in an AI solution”.',
    ],
  },

  /* ---------- d2 ---------- */
  'ml-transformer': {
    kind: 'kept',
    since: '2.0.0',
    note: [
      'Chủ đề duy nhất của phần ML còn trong AI-901, nằm ở mục “Describe how generative AI models work” cùng token, embedding và các tham số như temperature, top_p, max_tokens.',
      'The only ML topic that survives into AI-901, under “Describe how generative AI models work” together with tokens, embeddings and parameters such as temperature, top_p and max_tokens.',
    ],
  },
  'ml-automl': {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'Không thi trong AI-901. Đáng chú ý: Microsoft gợi ý AutoML của Azure Machine Learning làm phương án thay thế Custom Vision (ngừng 25/09/2028).',
      'Not on AI-901. Worth knowing: Microsoft suggests Azure Machine Learning AutoML as a replacement for Custom Vision (retiring 25 Sep 2028).',
    ],
  },

  /* ---------- d3 ---------- */
  'cv-classification': {
    kind: 'retiring',
    since: '2.0.0',
    note: [
      'Custom Vision — công cụ huấn luyện phân loại ảnh trong đề AI-900 — đã công bố ngừng, hỗ trợ đầy đủ tới 25/09/2028. Phương án thay thế: AutoML của Azure Machine Learning, hoặc Azure Content Understanding / mô hình đa phương thức.',
      'Custom Vision — the image-classification trainer in AI-900 — is being retired, with full support until 25 Sep 2028. Alternatives: Azure Machine Learning AutoML, or Azure Content Understanding / multimodal models.',
    ],
  },
  'cv-object-detection': {
    kind: 'retiring',
    since: '2.0.0',
    note: [
      'Cả hai công cụ trong mô tả đều có ngày ngừng 25/09/2028: Custom Vision (object detector tự huấn luyện) và Image Analysis 4.0 (object detection dựng sẵn). Khái niệm bounding box vẫn cần nắm.',
      'Both tools named here retire on 25 Sep 2028: Custom Vision (trained detectors) and Image Analysis 4.0 (prebuilt object detection). The bounding-box concept is still worth knowing.',
    ],
  },
  'cv-ocr': {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'OCR của Azure Vision nay được đánh dấu “legacy”. Với AI-901, trích xuất chữ và dữ liệu từ ảnh/tài liệu đi qua Azure Content Understanding (hoặc Document Intelligence) và mô hình đa phương thức.',
      'Azure Vision OCR is now marked “legacy”. For AI-901, extracting text and data from images and documents goes through Azure Content Understanding (or Document Intelligence) and multimodal models.',
    ],
    links: [CONTENT_UNDERSTANDING],
  },
  'cv-face': {
    kind: 'kept',
    since: '2.0.0',
    note: [
      'Face vẫn hoạt động; nhận dạng danh tính chỉ mở cho khách hàng được Microsoft duyệt (Limited Access). AI-901 không nêu Face thành mục tiêu riêng.',
      'Face is still available; identification is open only to approved customers (Limited Access). AI-901 does not list Face as an objective of its own.',
    ],
  },
  'cv-vision-service': {
    kind: 'retiring',
    since: '2.0.0',
    note: [
      'Tên mới: Azure Vision in Foundry Tools. Image Analysis 4.0 đã deprecated và ngừng vào 25/09/2028 (sau ngày đó mọi lời gọi sẽ lỗi). AI-901 hỏi việc đưa ảnh vào prompt của mô hình đa phương thức đã triển khai và viết ứng dụng nhỏ có năng lực thị giác.',
      'New name: Azure Vision in Foundry Tools. Image Analysis 4.0 is deprecated and retires on 25 Sep 2028 (calls fail after that). AI-901 asks about putting images into prompts to a deployed multimodal model and building a small app with vision capabilities.',
    ],
  },
  'cv-custom-vision': {
    kind: 'retiring',
    since: '2.0.0',
    note: [
      'Microsoft đã công bố ngừng Custom Vision; khách hàng hiện có được hỗ trợ đầy đủ tới 25/09/2028. Thay thế: AutoML của Azure Machine Learning, hoặc Azure Content Understanding. AI-901 không còn hỏi Custom Vision.',
      'Microsoft has announced the retirement of Custom Vision; existing customers are fully supported until 25 Sep 2028. Replacements: Azure Machine Learning AutoML, or Azure Content Understanding. AI-901 no longer covers Custom Vision.',
    ],
  },

  /* ---------- d4 ---------- */
  'nlp-keyphrase': {
    kind: 'kept',
    since: '2.0.0',
    note: [
      'Còn trong AI-901 với tên “keyword extraction”, cùng entity detection, sentiment analysis và summarization. Đề mới chấp nhận làm bằng Azure Language hoặc bằng mô hình tạo sinh.',
      'Still in AI-901 as “keyword extraction”, alongside entity detection, sentiment analysis and summarization. The new exam accepts doing it with Azure Language or with a generative model.',
    ],
  },
  'nlp-entity': {
    kind: 'kept',
    since: '2.0.0',
    note: [
      'Còn trong AI-901 với tên “entity detection”, và là một kỹ thuật trích xuất thông tin từ văn bản.',
      'Still in AI-901 as “entity detection”, and counts as a technique for extracting information from text.',
    ],
  },
  'nlp-sentiment': {
    kind: 'kept',
    since: '2.0.0',
    note: ['Giữ nguyên trong AI-901.', 'Unchanged in AI-901.'],
  },
  'nlp-clu': {
    kind: 'retired',
    since: '2.0.0',
    note: [
      'LUIS đã ngừng hẳn từ 31/03/2026 (portal đóng từ 31/10/2025). Thay thế là Conversational Language Understanding (CLU) trong Azure Language. Gặp câu hỏi AI-900 cũ có đáp án “LUIS” thì hiểu là CLU. AI-901 không còn mục tiêu này — agent và mô hình tạo sinh đảm nhận việc hiểu ý định.',
      'LUIS was fully retired on 31 Mar 2026 (portal closed on 31 Oct 2025). Its replacement is Conversational Language Understanding (CLU) in Azure Language. In old AI-900 questions, read “LUIS” as CLU. AI-901 drops this objective — agents and generative models handle intent.',
    ],
  },
  'nlp-qna': {
    kind: 'retired',
    since: '2.0.0',
    note: [
      'QnA Maker đã ngừng từ 31/10/2025 (gia hạn từ 31/03/2025). Thay thế là custom question answering trong Azure Language. Theo hướng AI-901, bot hỏi–đáp trên tài liệu được xây bằng agent + Foundry IQ (RAG).',
      'QnA Maker was retired on 31 Oct 2025 (extended from 31 Mar 2025). Its replacement is custom question answering in Azure Language. In the AI-901 approach, a Q&A bot over documents is an agent grounded with Foundry IQ (RAG).',
    ],
  },
  'nlp-speech': {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'AI-901 hỏi thêm cách trả lời prompt bằng giọng nói qua mô hình đa phương thức đã triển khai, và viết ứng dụng nhỏ dùng Azure Speech in Foundry Tools. Voice agent trong Foundry Agent Service đã GA (Ignite 2026).',
      'AI-901 also asks how to answer spoken prompts with a deployed multimodal model and how to build a small app with Azure Speech in Foundry Tools. Voice agents in Foundry Agent Service are GA (Ignite 2026).',
    ],
  },
  'nlp-speech-service': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Tên mới: Azure Speech in Foundry Tools. Speaker Recognition và Intent Recognition đã ngừng từ 30/09/2025 — mô tả gốc có nhắc speaker recognition nhưng nay không còn dùng được.',
      'New name: Azure Speech in Foundry Tools. Speaker recognition and intent recognition were retired on 30 Sep 2025 — the original overview mentions speaker recognition, but it is no longer available.',
    ],
  },
  'nlp-language-service': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Language nay thuộc họ Foundry Tools. Đã gộp vào và thay thế LUIS (→ CLU) và QnA Maker (→ custom question answering). AI-901 hỏi viết ứng dụng nhỏ có phân tích văn bản.',
      'Language now sits in the Foundry Tools family. It absorbed and replaced LUIS (→ CLU) and QnA Maker (→ custom question answering). AI-901 asks you to build a small app with text analysis.',
    ],
    links: [FOUNDRY_TOOLS],
  },

  /* ---------- d5 ---------- */
  'gen-models': {
    kind: 'changed',
    since: '2.0.0',
    note: [
      'AI-901 hỏi sâu hơn: chọn mô hình theo năng lực (đa phương thức, suy luận/reasoning, sinh ảnh) và chi phí, cùng các tham số cấu hình như temperature, top_p, max_tokens. Ví dụ DALL·E / Whisper trong mô tả gốc nay chỉ là một vài trong nhiều mô hình của Foundry Models.',
      'AI-901 goes deeper: pick a model by capability (multimodal, reasoning, image generation) and cost, and know configuration parameters such as temperature, top_p and max_tokens. DALL·E / Whisper in the original overview are now just a few of the many Foundry Models.',
    ],
  },
  'gen-prompt': {
    kind: 'kept',
    since: '2.0.0',
    note: [
      'Còn trong AI-901 dưới dạng thực hành: “Create effective system and user prompts”. RAG trên Foundry ngày nay dùng Foundry IQ (Azure AI Search) làm nguồn tri thức.',
      'Still in AI-901, now hands-on: “Create effective system and user prompts”. RAG on Foundry now uses Foundry IQ (Azure AI Search) as the knowledge source.',
    ],
  },
  'gen-foundry': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Azure AI Foundry nay là Microsoft Foundry. AI-901 yêu cầu làm được: triển khai mô hình và thử trong portal, viết chat client bằng Foundry SDK (Python), tạo và kiểm thử một agent, viết client app cho agent. Ignite 2026: Foundry CLI (azd ai) đã GA.',
      'Azure AI Foundry is now Microsoft Foundry. AI-901 expects you to deploy a model and try it in the portal, write a chat client with the Foundry SDK (Python), create and test an agent, and write a client app for it. Ignite 2026: the Foundry CLI (azd ai) is GA.',
    ],
    links: [AGENT_SERVICE],
  },
  'gen-openai': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Các mô hình Azure OpenAI nay được phân phối như một phần của Foundry Models trong Microsoft Foundry, cùng chung cách triển khai và gọi với mô hình của nhà cung cấp khác.',
      'Azure OpenAI models are now delivered as part of Foundry Models in Microsoft Foundry, deployed and called the same way as models from other providers.',
    ],
  },
  'gen-catalog': {
    kind: 'renamed',
    since: '2.0.0',
    note: [
      'Model catalog nằm trong Foundry Models của Microsoft Foundry. AI-901: “Identify an appropriate AI model, based on capabilities” và chọn kiểu triển khai phù hợp.',
      'The model catalog is part of Foundry Models in Microsoft Foundry. AI-901: “Identify an appropriate AI model, based on capabilities” and choose a suitable deployment option.',
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Đề cương AI-901 hiện hành                                           */
/* ------------------------------------------------------------------ */

export interface Ai901Objective {
  /** nguyên văn tiếng Anh theo study guide */
  text: string;
  vi: string;
  /** chủ đề liên quan trong app (id trong categories.ts); rỗng = nội dung mới, chưa có chủ đề */
  topics: string[];
}

export interface Ai901Section {
  title: string;
  vi: string;
  objectives: Ai901Objective[];
}

export interface Ai901Area {
  title: string;
  vi: string;
  weight: string;
  sections: Ai901Section[];
}

export const AI901_SKILLS_DATE = '2026-04-15';

export const AI901_OUTLINE: Ai901Area[] = [
  {
    title: 'Identify AI concepts and capabilities',
    vi: 'Nhận biết khái niệm và năng lực AI',
    weight: '40–45%',
    sections: [
      {
        title: 'Describe principles of responsible AI',
        vi: 'Mô tả các nguyên tắc AI có trách nhiệm',
        objectives: [
          { text: 'Describe considerations for fairness in an AI solution', vi: 'Fairness — công bằng', topics: ['rai-fairness', 'rai-overview'] },
          { text: 'Describe considerations for reliability and safety in an AI solution', vi: 'Reliability & safety — tin cậy và an toàn', topics: ['rai-reliability'] },
          { text: 'Describe considerations for privacy and security in an AI solution', vi: 'Privacy & security — riêng tư và bảo mật', topics: ['rai-privacy'] },
          { text: 'Describe considerations for inclusiveness in an AI solution', vi: 'Inclusiveness — hoà nhập', topics: ['rai-inclusive'] },
          { text: 'Describe considerations for transparency in an AI solution', vi: 'Transparency — minh bạch', topics: ['rai-transparency'] },
          { text: 'Describe considerations for accountability in an AI solution', vi: 'Accountability — trách nhiệm giải trình', topics: ['rai-accountability', 'gen-rai'] },
        ],
      },
      {
        title: 'Identify AI model components and configurations',
        vi: 'Nhận biết thành phần và cấu hình của mô hình AI',
        objectives: [
          { text: 'Describe how generative AI models work', vi: 'Mô tả cách mô hình AI tạo sinh hoạt động', topics: ['gen-models', 'ml-transformer'] },
          { text: 'Identify an appropriate AI model, based on capabilities', vi: 'Chọn mô hình AI phù hợp theo năng lực', topics: ['gen-catalog', 'gen-models'] },
          {
            text: 'Identify appropriate model deployment options and configuration parameters',
            vi: 'Chọn kiểu triển khai mô hình và tham số cấu hình phù hợp',
            topics: ['gen-foundry', 'gen-openai'],
          },
        ],
      },
      {
        title: 'Identify AI workloads',
        vi: 'Nhận biết các loại workload AI',
        objectives: [
          {
            text: 'Identify scenarios for common AI workloads, including generative and agentic AI, text analysis, speech, computer vision, and information extraction',
            vi: 'Nhận biết tình huống của các workload: AI tạo sinh và agent, phân tích văn bản, giọng nói, thị giác máy tính, trích xuất thông tin',
            topics: ['w-overview', 'gen-scenarios', 'w-conversational'],
          },
          {
            text: 'Describe common text analysis techniques, including keyword extraction, entity detection, sentiment analysis, and summarization',
            vi: 'Mô tả kỹ thuật phân tích văn bản: trích xuất từ khoá, nhận diện thực thể, phân tích cảm xúc, tóm tắt',
            topics: ['nlp-keyphrase', 'nlp-entity', 'nlp-sentiment', 'w-nlp'],
          },
          {
            text: 'Identify features and capabilities of speech recognition and speech synthesis',
            vi: 'Nhận biết tính năng nhận dạng và tổng hợp giọng nói',
            topics: ['nlp-speech'],
          },
          {
            text: 'Identify features and capabilities of computer vision and image-generation models',
            vi: 'Nhận biết năng lực của mô hình thị giác máy tính và mô hình sinh ảnh',
            topics: ['w-cv', 'cv-classification', 'cv-object-detection', 'cv-face'],
          },
          {
            text: 'Identify techniques to extract information from text, images, audio, and videos',
            vi: 'Nhận biết kỹ thuật trích xuất thông tin từ văn bản, ảnh, âm thanh và video',
            topics: ['w-doc', 'cv-ocr'],
          },
        ],
      },
    ],
  },
  {
    title: 'Implement AI solutions by using Microsoft Foundry',
    vi: 'Triển khai giải pháp AI bằng Microsoft Foundry',
    weight: '55–60%',
    sections: [
      {
        title: 'Implement generative AI apps and agents by using Foundry',
        vi: 'Xây ứng dụng AI tạo sinh và agent bằng Foundry',
        objectives: [
          { text: 'Create effective system and user prompts for generative AI models', vi: 'Viết system prompt và user prompt hiệu quả', topics: ['gen-prompt'] },
          { text: 'Deploy a model and interact with it in the Foundry portal', vi: 'Triển khai mô hình và tương tác trong Foundry portal', topics: ['gen-foundry', 'gen-catalog'] },
          { text: 'Create a lightweight chat client application by using the Foundry SDK', vi: 'Viết chat client nhỏ bằng Foundry SDK', topics: [] },
          { text: 'Create and test a single-agent solution in the Foundry portal', vi: 'Tạo và kiểm thử một agent trên Foundry portal', topics: ['w-conversational'] },
          { text: 'Create a lightweight client application for an agent', vi: 'Viết client app nhỏ gọi agent', topics: [] },
        ],
      },
      {
        title: 'Implement AI solutions for text and speech by using Foundry',
        vi: 'Giải pháp văn bản và giọng nói bằng Foundry',
        objectives: [
          { text: 'Build a lightweight application that includes text analysis', vi: 'Viết ứng dụng nhỏ có phân tích văn bản', topics: ['nlp-language-service'] },
          { text: 'Respond to spoken prompts by using a deployed multimodal model', vi: 'Trả lời prompt bằng giọng nói qua mô hình đa phương thức', topics: ['nlp-speech'] },
          { text: 'Build a lightweight application by using Azure Speech in Foundry Tools', vi: 'Viết ứng dụng nhỏ dùng Azure Speech in Foundry Tools', topics: ['nlp-speech-service'] },
        ],
      },
      {
        title: 'Implement AI solutions with computer vision and image-generation capabilities by using Foundry',
        vi: 'Giải pháp thị giác và sinh ảnh bằng Foundry',
        objectives: [
          { text: 'Interpret visual input in prompts by using a deployed multimodal model', vi: 'Đọc hiểu ảnh trong prompt bằng mô hình đa phương thức', topics: ['cv-vision-service'] },
          { text: 'Create new visual outputs by using generative models', vi: 'Sinh hình ảnh mới bằng mô hình tạo sinh', topics: ['gen-models'] },
          { text: 'Build a lightweight application that includes vision capabilities', vi: 'Viết ứng dụng nhỏ có năng lực thị giác', topics: ['cv-vision-service'] },
        ],
      },
      {
        title: 'Implement AI solutions for information extraction by using Foundry',
        vi: 'Giải pháp trích xuất thông tin bằng Foundry',
        objectives: [
          {
            text: 'Extract information from documents and forms by using Azure Content Understanding in Foundry Tools',
            vi: 'Trích xuất từ tài liệu và biểu mẫu bằng Azure Content Understanding',
            topics: ['w-doc'],
          },
          { text: 'Extract information from images by using Content Understanding', vi: 'Trích xuất từ ảnh bằng Content Understanding', topics: ['cv-ocr'] },
          { text: 'Extract information from audio and video by using Content Understanding', vi: 'Trích xuất từ âm thanh và video bằng Content Understanding', topics: [] },
          {
            text: 'Build a lightweight application with information extraction capabilities by using Content Understanding',
            vi: 'Viết ứng dụng nhỏ trích xuất thông tin bằng Content Understanding',
            topics: [],
          },
        ],
      },
    ],
  },
];

/** id các chủ đề trong app có mặt trong đề cương AI-901 */
export const AI901_TOPICS: ReadonlySet<string> = new Set(
  AI901_OUTLINE.flatMap((a) => a.sections.flatMap((s) => s.objectives.flatMap((o) => o.topics))),
);

/** số mục tiêu AI-901 chưa có chủ đề tương ứng trong app (nội dung mới hoàn toàn) */
export const AI901_NEW_OBJECTIVES = AI901_OUTLINE.reduce(
  (n, a) => n + a.sections.reduce((m, s) => m + s.objectives.filter((o) => !o.topics.length).length, 0),
  0,
);
