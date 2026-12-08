/**
 * Bài học hoạt hình: mỗi bài là một "cảnh" (các khối + mũi tên) và một chuỗi bước. Ở mỗi bước, gói dữ
 * liệu chạy dọc mũi tên, khối liên quan sáng lên, khung bên cạnh giải thích chuyện vừa xảy ra.
 * Chỉ là dữ liệu — phần vẽ nằm ở components/lesson.ts (tải lười). Mọi chuỗi là cặp [vi, en].
 *
 * Animated lessons: a scene (boxes + arrows) and a list of steps. Data only; drawn by components/lesson.ts.
 */

export type Bi = readonly [string, string];
export type Tone = 'acc' | 'ok' | 'bad' | 'warn' | 'xtra';
export type Glyph =
  | 'user' | 'app' | 'model' | 'db' | 'doc' | 'search' | 'tool' | 'cal' | 'mail' | 'chart'
  | 'split' | 'layers' | 'text' | 'grid' | 'cloud' | 'robot' | 'spark' | 'box'
  | 'image' | 'mic' | 'speaker' | 'shield' | 'lock' | 'scale' | 'eye' | 'globe' | 'people'
  | 'filter' | 'alert' | 'face' | 'tag' | 'check' | 'wave';

export interface LessonNode {
  id: string;
  /** tâm khối, trong hệ toạ độ 760 × 300 */
  x: number;
  y: number;
  /** rộng (mặc định 150) */
  w?: number;
  label: Bi;
  sub?: Bi;
  icon: Glyph;
  /** bước đầu tiên khối xuất hiện (mặc định 0) */
  at?: number;
}

export interface LessonEdge {
  from: string;
  to: string;
  dash?: boolean;
}

export interface LessonPacket {
  /** "from>to" — đi theo chiều ngược của mũi tên cũng được */
  e: string;
  t: Bi;
  tone?: Tone;
  /** chạy cùng lúc với gói trước thay vì đợi gói trước tới nơi */
  par?: boolean;
}

export interface LessonTag {
  n: string;
  t: Bi;
  tone?: Tone;
  /** 't' trên khối (mặc định), 'b' dưới khối */
  pos?: 't' | 'b';
}

export interface LessonStep {
  /** nhãn ngắn dưới chấm của thanh bước */
  short: Bi;
  kind?: 'problem' | 'idea' | 'fix' | 'recap';
  title: Bi;
  /** đoạn văn; **chữ đậm** được hỗ trợ */
  body: Bi[];
  focus?: string[];
  /** tô màu khối ở bước này */
  mark?: Record<string, Tone>;
  packets?: LessonPacket[];
  tags?: LessonTag[];
  /** khung chi tiết dưới cảnh */
  card?: { cap: Bi; lines: (Bi | readonly [string, string, Tone | 'code'])[] };
  changed?: (readonly ['+' | '~' | '-', Bi])[];
  /** giá trị các ô trạng thái; bỏ trống = giữ như bước trước */
  stats?: (readonly [Bi, Tone?])[];
  /** số mục tiêu "Bạn sẽ học" đã đạt sau bước này */
  goal?: number;
}

/** phần nhẹ: hiện ở danh sách bài, nằm trong bundle đầu */
export interface LessonMeta {
  title: Bi;
  lead: Bi;
  minutes: number;
  /** số bước — phải khớp steps.length (tools/check-lessons kiểm tra) */
  steps: number;
}

/** phần nặng: cảnh và các bước, tải lười cùng trình phát */
export interface LessonBody {
  goals: Bi[];
  stats?: Bi[];
  nodes: LessonNode[];
  edges: LessonEdge[];
  steps: LessonStep[];
}



export type LessonId =
  /* d1 */ | 'workloads' | 'doc' | 'anomaly' | 'resource' | 'rai' | 'search' | 'agent'
  /* d2 */ | 'ml' | 'prep' | 'cluster' | 'deep' | 'azureml' | 'llm'
  /* d3 */ | 'vision' | 'customvision'
  /* d4 */ | 'textan' | 'clu' | 'speech'
  /* d5 */ | 'catalog' | 'rag' | 'genrai';

/** thứ tự trong danh sách bài = thứ tự đề cương */
export const LESSON_ORDER: LessonId[] = [
  'workloads', 'rai', 'doc', 'search', 'agent', 'anomaly', 'resource',
  'prep', 'ml', 'cluster', 'deep', 'llm', 'azureml',
  'vision', 'customvision',
  'textan', 'speech', 'clu',
  'catalog', 'rag', 'genrai',
];

export const LESSON_META: Record<LessonId, LessonMeta> = {
  /* ---------- d1 ---------- */
  workloads: {
    title: ['Nhìn dữ liệu đầu vào, gọi đúng tên workload', 'Read the input, name the workload'],
    lead: ['Năm yêu cầu thật đi qua một câu hỏi phân loại — mỗi loại dữ liệu dẫn tới workload và dịch vụ nào.', 'Five real requests go through one sorting question — see which workload and service each kind of input leads to.'],
    minutes: 4,
    steps: 8,
  },
  rai: {
    title: ['6 nguyên tắc AI có trách nhiệm qua một AI duyệt khoản vay', 'The 6 responsible AI principles, through a loan-approval AI'],
    lead: ['Mỗi bước một nguyên tắc: chuyện gì có thể sai, sửa thế nào, và từ khoá nào trong đề trỏ tới nó.', 'One principle per step: what can go wrong, how to fix it, and which exam words point to it.'],
    minutes: 5,
    steps: 8,
  },
  doc: {
    title: ['Trích xuất thông tin: từ hoá đơn scan ra dữ liệu có cấu trúc', 'Information extraction: from a scanned invoice to structured data'],
    lead: ['Hoá đơn đi qua Content Understanding / Document Intelligence: đọc chữ, bố cục, trường dữ liệu, độ tin cậy — rồi vào hệ thống.', 'An invoice goes through Content Understanding / Document Intelligence: text, layout, fields, confidence — then into your systems.'],
    minutes: 4,
    steps: 8,
  },
  search: {
    title: ['Knowledge mining: biến đống tệp scan thành thứ tìm được', 'Knowledge mining: turn a pile of scans into something searchable'],
    lead: ['Indexer đọc tệp, skillset AI rút thông tin, index lưu lại để tìm — luồng của Foundry IQ (Azure AI Search).', 'The indexer reads files, an AI skillset extracts information, the index stores it for search — the Foundry IQ (Azure AI Search) pipeline.'],
    minutes: 3,
    steps: 7,
  },
  agent: {
    title: ['Agent: mô hình biết dùng công cụ để làm việc thay bạn', 'Agents: a model that uses tools to get work done'],
    lead: ['Một yêu cầu nhiều bước, và cách agent trong Foundry Agent Service tra cứu, gọi công cụ, rồi báo lại.', 'One multi-step request, and how an agent in Foundry Agent Service looks things up, calls tools and reports back.'],
    minutes: 4,
    steps: 7,
  },
  anomaly: {
    title: ['Anomaly detection: bắt điểm bất thường trong dòng dữ liệu', 'Anomaly detection: catch the odd point in a data stream'],
    lead: ['Mô hình học mức “bình thường” của một cảm biến, rồi báo động khi có giá trị lệch hẳn ra ngoài.', 'A model learns what “normal” looks like for a sensor, then raises an alert when a value falls far outside it.'],
    minutes: 3,
    steps: 7,
  },
  resource: {
    title: ['Tạo tài nguyên Foundry Tools và gọi bằng endpoint + key', 'Create a Foundry Tools resource and call it with endpoint + key'],
    lead: ['Đa dịch vụ hay đơn dịch vụ, endpoint, hai key, vùng, và cách giữ key an toàn.', 'Multi-service or single-service, the endpoint, two keys, the region, and keeping the keys safe.'],
    minutes: 3,
    steps: 7,
  },
  /* ---------- d2 ---------- */
  prep: {
    title: ['Chuẩn bị dữ liệu: từ bảng thô tới feature và label', 'Preparing data: from a raw table to features and a label'],
    lead: ['Làm sạch, đổi chữ thành số, đưa về cùng thang, tạo feature mới — trước khi bất kỳ mô hình nào được huấn luyện.', 'Clean, turn text into numbers, put columns on one scale, create new features — before any model is trained.'],
    minutes: 4,
    steps: 7,
  },
  ml: {
    title: ['Một mô hình machine learning ra đời thế nào', 'How a machine learning model is made'],
    lead: ['Từ bảng dữ liệu có nhãn tới một endpoint dự đoán giá nhà: chia dữ liệu, huấn luyện, đánh giá, lặp lại, triển khai.', 'From a labelled table to an endpoint that predicts house prices: split, train, evaluate, iterate, deploy.'],
    minutes: 4,
    steps: 7,
  },
  cluster: {
    title: ['Clustering: tự tìm nhóm khi không có nhãn', 'Clustering: finding groups when there are no labels'],
    lead: ['K-means chia khách hàng thành 3 nhóm: đặt tâm, gán điểm, dời tâm, lặp lại tới khi ổn định.', 'K-means splits customers into 3 groups: place centres, assign points, move centres, repeat until stable.'],
    minutes: 3,
    steps: 7,
  },
  deep: {
    title: ['Deep learning: mạng nơ-ron học nhận chữ số viết tay', 'Deep learning: a neural network learns handwritten digits'],
    lead: ['Lan truyền xuôi ra dự đoán, hàm mất mát đo độ sai, lan truyền ngược chỉnh trọng số — lặp đến khi đoán đúng.', 'A forward pass makes a guess, the loss measures the error, backpropagation adjusts the weights — repeat until it gets it right.'],
    minutes: 4,
    steps: 7,
  },
  llm: {
    title: ['Mô hình ngôn ngữ viết câu trả lời như thế nào', 'How a language model writes its answer'],
    lead: ['Đi theo một câu qua Transformer: tách token, đổi thành vector, attention, chọn từ tiếp theo — rồi lặp lại.', 'Follow one sentence through a Transformer: tokens, vectors, attention, picking the next word — and repeat.'],
    minutes: 4,
    steps: 7,
  },
  azureml: {
    title: ['Azure Machine Learning: dữ liệu, compute, AutoML, designer, endpoint', 'Azure Machine Learning: data, compute, AutoML, designer, endpoints'],
    lead: ['Đường đi của một mô hình trong workspace: đăng ký dữ liệu, chọn máy, huấn luyện không cần code, lưu phiên bản, triển khai.', 'A model’s path through the workspace: register data, pick compute, train without code, version it, deploy it.'],
    minutes: 4,
    steps: 7,
  },
  /* ---------- d3 ---------- */
  vision: {
    title: ['Một bức ảnh, bốn bài toán thị giác máy tính', 'One picture, four computer vision tasks'],
    lead: ['Cùng ảnh camera giao thông đi qua Azure Vision: phân loại, phát hiện vật thể, đọc chữ, khuôn mặt — rồi hỏi thẳng mô hình đa phương thức.', 'The same traffic-camera photo goes through Azure Vision: classification, object detection, OCR, faces — then straight to a multimodal model.'],
    minutes: 4,
    steps: 8,
  },
  customvision: {
    title: ['Custom Vision: tự huấn luyện mô hình nhận ảnh của riêng bạn', 'Custom Vision: train an image model on your own pictures'],
    lead: ['Gắn nhãn, huấn luyện, đọc chỉ số, publish, dự đoán — và phương án thay thế khi dịch vụ ngừng năm 2028.', 'Tag, train, read the metrics, publish, predict — and what replaces it when the service retires in 2028.'],
    minutes: 3,
    steps: 7,
  },
  /* ---------- d4 ---------- */
  textan: {
    title: ['Một câu đánh giá, bốn kiểu phân tích văn bản', 'One review, four kinds of text analysis'],
    lead: ['Azure Language đọc một câu nhận xét khách sạn: ngôn ngữ nào, ý chính, thực thể, cảm xúc.', 'Azure Language reads one hotel review: which language, key phrases, entities, sentiment.'],
    minutes: 4,
    steps: 7,
  },
  speech: {
    title: ['Giọng nói và dịch thuật: nghe, nói, dịch', 'Speech and translation: listen, speak, translate'],
    lead: ['Speech-to-text, text-to-speech, speech translation và Translator — khi nào dùng cái nào.', 'Speech-to-text, text-to-speech, speech translation and Translator — when to use which.'],
    minutes: 4,
    steps: 7,
  },
  clu: {
    title: ['Hiểu ý định (CLU) và hỏi–đáp có sẵn (question answering)', 'Understanding intent (CLU) and ready-made answers (question answering)'],
    lead: ['Một trợ lý vừa bật đèn theo câu nói tự nhiên, vừa trả lời câu hỏi thường gặp — và vì sao AI-901 thay cả hai bằng agent.', 'An assistant that turns lights on from natural speech and answers FAQs — and why AI-901 replaces both with agents.'],
    minutes: 4,
    steps: 7,
  },
  /* ---------- d5 ---------- */
  catalog: {
    title: ['Từ model catalog tới ứng dụng: chọn, triển khai, thử, gọi', 'From the model catalog to an app: pick, deploy, try, call'],
    lead: ['Kịch bản generative AI, chọn mô hình theo năng lực và chi phí, Azure OpenAI trong Foundry, deployment, playground, SDK.', 'Generative AI scenarios, picking a model by capability and cost, Azure OpenAI in Foundry, deployments, the playground, the SDK.'],
    minutes: 4,
    steps: 8,
  },
  rag: {
    title: ['RAG: cho mô hình đọc tài liệu của bạn trước khi trả lời', 'RAG: let the model read your documents before it answers'],
    lead: ['Mô hình không biết dữ liệu riêng của công ty nên dễ bịa. Xem vấn đề xảy ra thế nào, rồi xem Retrieve – Augment – Generate sửa nó.', 'A model does not know your company data, so it makes things up. Watch the problem happen, then watch Retrieve – Augment – Generate fix it.'],
    minutes: 4,
    steps: 7,
  },
  genrai: {
    title: ['AI có trách nhiệm cho generative AI: 4 giai đoạn, 4 lớp bảo vệ', 'Responsible generative AI: 4 stages, 4 layers of protection'],
    lead: ['Xác định, đo lường, giảm thiểu, vận hành — và xem bộ lọc nội dung chặn một prompt jailbreak.', 'Identify, measure, mitigate, operate — and watch the content filter stop a jailbreak prompt.'],
    minutes: 4,
    steps: 8,
  },
};

/** Chủ đề nào có bài hoạt hình nào — mọi chủ đề đều có ít nhất một bài. */
export const TOPIC_LESSONS: Record<string, LessonId[]> = {
  /* d1 */
  'w-overview': ['workloads'],
  'w-cv': ['workloads', 'vision'],
  'w-nlp': ['workloads', 'textan'],
  'w-conversational': ['agent'],
  'w-doc': ['doc'],
  'w-search': ['search'],
  'w-anomaly': ['anomaly'],
  'ai-services-resource': ['resource'],
  'rai-overview': ['rai'],
  'rai-fairness': ['rai'],
  'rai-reliability': ['rai'],
  'rai-privacy': ['rai'],
  'rai-inclusive': ['rai'],
  'rai-transparency': ['rai'],
  'rai-accountability': ['rai'],
  /* d2 */
  'ml-techniques': ['ml', 'cluster'],
  'ml-regression': ['ml'],
  'ml-classification': ['ml'],
  'ml-clustering': ['cluster'],
  'ml-deep-learning': ['deep'],
  'ml-transformer': ['llm'],
  'ml-features-labels': ['prep'],
  'ml-train-validate': ['ml'],
  'ml-evaluate': ['ml'],
  'ml-automl': ['azureml'],
  'ml-designer': ['azureml'],
  'ml-compute': ['azureml'],
  'ml-deploy': ['azureml'],
  /* d3 */
  'cv-classification': ['vision'],
  'cv-object-detection': ['vision'],
  'cv-ocr': ['vision', 'doc'],
  'cv-face': ['vision'],
  'cv-vision-service': ['vision'],
  'cv-custom-vision': ['customvision'],
  /* d4 */
  'nlp-keyphrase': ['textan'],
  'nlp-entity': ['textan'],
  'nlp-sentiment': ['textan'],
  'nlp-language-detect': ['textan'],
  'nlp-language-service': ['textan', 'clu'],
  'nlp-clu': ['clu'],
  'nlp-qna': ['clu'],
  'nlp-speech': ['speech'],
  'nlp-translate': ['speech'],
  'nlp-speech-service': ['speech'],
  /* d5 */
  'gen-models': ['llm'],
  'gen-scenarios': ['catalog'],
  'gen-prompt': ['rag'],
  'gen-rai': ['genrai', 'rai'],
  'gen-foundry': ['agent', 'rag', 'catalog'],
  'gen-openai': ['catalog'],
  'gen-catalog': ['catalog'],
};

/** Chủ đề chính của mỗi bài — nơi danh sách bài đầu trang dẫn tới. */
export const LESSON_HOME: Record<LessonId, string> = {
  workloads: 'w-overview',
  rai: 'rai-overview',
  doc: 'w-doc',
  search: 'w-search',
  agent: 'w-conversational',
  anomaly: 'w-anomaly',
  resource: 'ai-services-resource',
  prep: 'ml-features-labels',
  ml: 'ml-train-validate',
  cluster: 'ml-clustering',
  deep: 'ml-deep-learning',
  llm: 'ml-transformer',
  azureml: 'ml-automl',
  vision: 'cv-vision-service',
  customvision: 'cv-custom-vision',
  textan: 'nlp-language-service',
  speech: 'nlp-speech',
  clu: 'nlp-clu',
  catalog: 'gen-catalog',
  rag: 'gen-prompt',
  genrai: 'gen-rai',
};
