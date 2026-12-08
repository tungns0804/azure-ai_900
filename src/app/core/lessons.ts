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
  | 'split' | 'layers' | 'text' | 'grid' | 'cloud' | 'robot' | 'spark' | 'box';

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

export interface Lesson {
  id: LessonId;
  title: Bi;
  lead: Bi;
  minutes: number;
  goals: Bi[];
  stats?: Bi[];
  nodes: LessonNode[];
  edges: LessonEdge[];
  steps: LessonStep[];
}

export type LessonId = 'rag' | 'llm' | 'ml' | 'agent' | 'search';

/* ============================================================================ RAG */
const RAG: Lesson = {
  id: 'rag',
  title: ['RAG: cho mô hình đọc tài liệu của bạn trước khi trả lời', 'RAG: let the model read your documents before it answers'],
  lead: [
    'Mô hình không biết dữ liệu riêng của công ty nên dễ bịa. Xem vấn đề xảy ra thế nào, rồi xem Retrieve – Augment – Generate sửa nó.',
    'A model does not know your company data, so it makes things up. Watch the problem happen, then watch Retrieve – Augment – Generate fix it.',
  ],
  minutes: 4,
  goals: [
    ['Vì sao LLM bịa khi hỏi về dữ liệu riêng', 'Why an LLM makes things up about private data'],
    ['R – A – G: tìm, ghép vào prompt, sinh câu trả lời', 'R – A – G: retrieve, add to the prompt, generate'],
    ['Grounding: trả lời có căn cứ, kèm trích dẫn', 'Grounding: answers backed by sources, with citations'],
    ['RAG khác fine-tuning thế nào', 'How RAG differs from fine-tuning'],
  ],
  stats: [
    ['MÔ HÌNH THẤY TÀI LIỆU', 'MODEL SEES YOUR DOCS'],
    ['CÂU TRẢ LỜI', 'ANSWER'],
  ],
  nodes: [
    { id: 'user', x: 80, y: 160, w: 124, label: ['Người dùng', 'User'], icon: 'user' },
    { id: 'app', x: 275, y: 160, w: 150, label: ['Ứng dụng chat', 'Chat app'], sub: ['điều phối các bước', 'runs the steps'], icon: 'app' },
    { id: 'llm', x: 525, y: 60, w: 196, label: ['Mô hình (LLM)', 'Model (LLM)'], sub: ['triển khai trên Foundry', 'deployed in Foundry'], icon: 'model' },
    { id: 'index', x: 455, y: 255, w: 190, label: ['Foundry IQ', 'Foundry IQ'], sub: ['index của Azure AI Search', 'Azure AI Search index'], icon: 'search', at: 2 },
    { id: 'docs', x: 670, y: 255, w: 150, label: ['Tài liệu công ty', 'Company docs'], sub: ['PDF, wiki, quy định', 'PDFs, wiki, policies'], icon: 'doc', at: 2 },
  ],
  edges: [
    { from: 'user', to: 'app' },
    { from: 'app', to: 'llm' },
    { from: 'app', to: 'index' },
    { from: 'docs', to: 'index' },
  ],
  steps: [
    {
      short: ['Câu hỏi', 'Question'],
      kind: 'problem',
      title: ['Hỏi một điều chỉ công ty bạn biết', 'Ask something only your company knows'],
      body: [
        ['Khách hỏi: “Chính sách đổi trả thế nào?”. Ứng dụng chuyển nguyên câu hỏi cho mô hình.', 'A customer asks: “What is the return policy?”. The app passes the question straight to the model.'],
        ['Mô hình chỉ biết những gì có trong **dữ liệu huấn luyện**, tới một thời điểm. Quy định nội bộ của bạn không nằm trong đó.', 'The model only knows its **training data**, up to a cut-off date. Your internal policy is not in it.'],
      ],
      focus: ['llm'],
      packets: [
        { e: 'user>app', t: ['Chính sách đổi trả?', 'Return policy?'] },
        { e: 'app>llm', t: ['Chính sách đổi trả?', 'Return policy?'] },
      ],
      tags: [{ n: 'llm', t: ['chưa từng đọc quy định của bạn', 'has never read your policy'], tone: 'warn' }],
      stats: [[['không', 'no'], 'bad'], [['—', '—']]],
    },
    {
      short: ['Bịa', 'Made up'],
      kind: 'problem',
      title: ['Trả lời trôi chảy — nhưng sai', 'A fluent answer — and a wrong one'],
      body: [
        ['Mô hình không “tra cứu”, nó **dự đoán chữ tiếp theo**. Không có dữ liệu thì nó vẫn sinh ra câu nghe rất hợp lý.', 'A model does not “look things up”, it **predicts the next word**. Without the data it still writes something that sounds right.'],
        ['Hiện tượng này gọi là **hallucination** (bịa đặt). Ở đây nó nói 30 ngày, quy định thật là 7 ngày.', 'This is called **hallucination**. Here it says 30 days; the real policy is 7 days.'],
      ],
      focus: ['llm', 'user'],
      mark: { llm: 'bad' },
      packets: [
        { e: 'llm>app', t: ['“Đổi trong 30 ngày”', '“30-day returns”'], tone: 'bad' },
        { e: 'app>user', t: ['“Đổi trong 30 ngày”', '“30-day returns”'], tone: 'bad' },
      ],
      tags: [{ n: 'user', t: ['sai: thật ra là 7 ngày', 'wrong: it is really 7 days'], tone: 'bad' }],
      stats: [[['không', 'no'], 'bad'], [['bịa đặt', 'made up'], 'bad']],
      goal: 1,
    },
    {
      short: ['Lập index', 'Index'],
      kind: 'fix',
      title: ['Chuẩn bị: đưa tài liệu vào chỉ mục tìm kiếm', 'Prepare: put the documents in a search index'],
      body: [
        ['Tài liệu được chia thành **đoạn nhỏ (chunk)**, mỗi đoạn có một **vector embedding** thể hiện ý nghĩa, rồi lưu vào index của Foundry IQ (Azure AI Search).', 'Documents are split into **chunks**, each chunk gets a **vector embedding** of its meaning, and all of it goes into a Foundry IQ (Azure AI Search) index.'],
        ['Việc này làm trước, một lần, và cập nhật khi tài liệu đổi. **Không cần huấn luyện lại mô hình.**', 'This happens ahead of time, once, and is refreshed when documents change. **The model is not retrained.**'],
      ],
      focus: ['docs', 'index'],
      packets: [{ e: 'docs>index', t: ['đoạn + vector', 'chunks + vectors'], tone: 'acc' }],
      tags: [{ n: 'index', t: ['“Đổi trả trong 7 ngày…” [1]', '“Returns within 7 days…” [1]'], tone: 'ok' }],
      changed: [['+', ['index chứa các đoạn tài liệu', 'an index of document chunks']]],
    },
    {
      short: ['Retrieve', 'Retrieve'],
      kind: 'fix',
      title: ['R — Retrieve: tìm những đoạn liên quan', 'R — Retrieve: find the relevant passages'],
      body: [
        ['Lần này ứng dụng **chưa hỏi mô hình**. Nó dùng câu hỏi để tìm trong index trước.', 'This time the app **does not ask the model yet**. It searches the index first.'],
        ['Tìm kiếm **hybrid** (từ khoá + vector) trả về vài đoạn khớp nghĩa nhất — gọi là **top-k**.', '**Hybrid** search (keywords + vectors) returns the few closest passages — the **top-k**.'],
      ],
      focus: ['app', 'index'],
      packets: [
        { e: 'user>app', t: ['Chính sách đổi trả?', 'Return policy?'] },
        { e: 'app>index', t: ['tìm: đổi trả', 'search: returns'] },
        { e: 'index>app', t: ['3 đoạn liên quan', '3 matching passages'], tone: 'ok' },
      ],
      stats: [[['đã tìm thấy', 'found'], 'warn'], [['—', '—']]],
    },
    {
      short: ['Augment', 'Augment'],
      kind: 'fix',
      title: ['A — Augment: ghép tài liệu vào prompt', 'A — Augment: add the passages to the prompt'],
      body: [
        ['Ứng dụng ghép **system message + các đoạn tìm được + câu hỏi** thành một prompt.', 'The app builds one prompt from the **system message + the retrieved passages + the question**.'],
        ['System message dặn mô hình chỉ dựa vào tài liệu được đưa và nói “không biết” khi tài liệu không có.', 'The system message tells the model to rely only on the supplied passages and to say “I don’t know” otherwise.'],
      ],
      focus: ['app'],
      card: {
        cap: ['PROMPT GỬI CHO MÔ HÌNH', 'THE PROMPT SENT TO THE MODEL'],
        lines: [
          ['system: Chỉ trả lời dựa trên tài liệu bên dưới. Không có thì nói không biết.', 'system: Answer only from the documents below. If they do not say, say you don’t know.', 'code'],
          ['[1] Khách được đổi trả trong 7 ngày kể từ ngày nhận hàng…', '[1] Customers may return items within 7 days of delivery…', 'code'],
          ['user: Chính sách đổi trả thế nào?', 'user: What is the return policy?', 'code'],
        ],
      },
      stats: [[['có, trong prompt', 'yes, in the prompt'], 'ok'], [['—', '—']]],
      goal: 2,
    },
    {
      short: ['Generate', 'Generate'],
      kind: 'fix',
      title: ['G — Generate: trả lời có căn cứ', 'G — Generate: a grounded answer'],
      body: [
        ['Mô hình đọc đúng đoạn được đưa và trả lời **7 ngày**, kèm trích dẫn **[1]** để người dùng tự kiểm tra.', 'The model reads the supplied passage and answers **7 days**, with citation **[1]** so the user can check.'],
        ['Câu trả lời bám vào nguồn như vậy gọi là **grounding**. Bịa đặt giảm mạnh — nhưng không về 0, nên vẫn cần đánh giá.', 'An answer tied to a source is **grounded**. Fabrication drops sharply — not to zero, so you still evaluate it.'],
      ],
      focus: ['llm', 'user'],
      mark: { llm: 'ok' },
      packets: [
        { e: 'app>llm', t: ['prompt + tài liệu', 'prompt + passages'] },
        { e: 'llm>app', t: ['“7 ngày [1]”', '“7 days [1]”'], tone: 'ok' },
        { e: 'app>user', t: ['“7 ngày [1]”', '“7 days [1]”'], tone: 'ok' },
      ],
      tags: [{ n: 'user', t: ['đúng, có nguồn', 'correct, with a source'], tone: 'ok' }],
      stats: [[['có', 'yes'], 'ok'], [['có căn cứ', 'grounded'], 'ok']],
      changed: [['~', ['câu trả lời: 30 ngày → 7 ngày [1]', 'answer: 30 days → 7 days [1]']]],
      goal: 3,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Đề hỏi “trả lời dựa trên dữ liệu công ty”, “giảm bịa đặt”, “có trích dẫn” → chọn **RAG / grounding**.', 'When a question says “answer from company data”, “reduce fabrication” or “cite sources” → pick **RAG / grounding**.'],
        ['**RAG** thêm kiến thức lúc chạy, tài liệu đổi là dùng ngay. **Fine-tuning** huấn luyện thêm để đổi cách mô hình trả lời (giọng văn, định dạng), không phải cách tốt để nạp dữ kiện hay thay đổi.', '**RAG** adds knowledge at run time; new documents work immediately. **Fine-tuning** retrains the model to change how it answers (tone, format) — not a good way to load facts that keep changing.'],
        ['Trên Foundry, agent lấy tri thức qua **Foundry IQ** — chính là RAG bên trong agent.', 'In Foundry, agents get knowledge through **Foundry IQ** — RAG inside the agent.'],
      ],
      goal: 4,
    },
  ],
};

/* ============================================================================ LLM / TRANSFORMER */
const LLM: Lesson = {
  id: 'llm',
  title: ['Mô hình ngôn ngữ viết câu trả lời như thế nào', 'How a language model writes its answer'],
  lead: [
    'Đi theo một câu qua Transformer: tách token, đổi thành vector, attention, chọn từ tiếp theo — rồi lặp lại.',
    'Follow one sentence through a Transformer: tokens, vectors, attention, picking the next word — and repeat.',
  ],
  minutes: 4,
  goals: [
    ['Token và tokenization', 'Tokens and tokenization'],
    ['Embedding: nghĩa thành vector', 'Embeddings: meaning as vectors'],
    ['Attention: hiểu từ theo ngữ cảnh', 'Attention: reading words in context'],
    ['Sinh từng token một; temperature', 'One token at a time; temperature'],
  ],
  stats: [['ĐẦU RA', 'OUTPUT'], ['SỐ TOKEN ĐẦU VÀO', 'INPUT TOKENS']],
  nodes: [
    { id: 'prompt', x: 85, y: 70, w: 140, label: ['Prompt', 'Prompt'], sub: ['văn bản đầu vào', 'input text'], icon: 'text' },
    { id: 'tok', x: 265, y: 70, w: 150, label: ['Tokenizer', 'Tokenizer'], sub: ['chữ → token', 'text → tokens'], icon: 'split', at: 1 },
    { id: 'emb', x: 445, y: 70, w: 150, label: ['Embedding', 'Embedding'], sub: ['token → vector', 'token → vector'], icon: 'grid', at: 2 },
    { id: 'attn', x: 650, y: 70, w: 190, label: ['Transformer', 'Transformer'], sub: ['self-attention × N lớp', 'self-attention × N layers'], icon: 'layers', at: 3 },
    { id: 'prob', x: 648, y: 230, w: 196, label: ['Xác suất từ tiếp theo', 'Next-token odds'], sub: ['trên cả bộ từ vựng', 'over the whole vocabulary'], icon: 'chart', at: 4 },
    { id: 'out', x: 420, y: 230, w: 170, label: ['Token được chọn', 'Chosen token'], sub: ['nối vào đầu vào', 'appended to the input'], icon: 'spark', at: 5 },
  ],
  edges: [
    { from: 'prompt', to: 'tok' },
    { from: 'tok', to: 'emb' },
    { from: 'emb', to: 'attn' },
    { from: 'attn', to: 'prob' },
    { from: 'prob', to: 'out' },
    { from: 'out', to: 'tok', dash: true },
  ],
  steps: [
    {
      short: ['Prompt', 'Prompt'],
      kind: 'idea',
      title: ['Mô hình chỉ làm đúng một việc', 'The model does exactly one thing'],
      body: [
        ['Nhận một đoạn văn và đoán **token tiếp theo**. Câu trả lời dài bao nhiêu cũng chỉ là việc này lặp lại nhiều lần.', 'Take some text and guess the **next token**. However long the answer, it is just this, repeated.'],
        ['Ta sẽ theo câu: “Thủ đô của Việt Nam là”.', 'We will follow the sentence: “The capital of Vietnam is”.'],
      ],
      focus: ['prompt'],
      tags: [{ n: 'prompt', t: ['“Thủ đô của Việt Nam là”', '“The capital of Vietnam is”'], pos: 'b' }],
      stats: [[['(chưa có)', '(nothing yet)']], [['—', '—']]],
    },
    {
      short: ['Token', 'Tokens'],
      title: ['Tách thành token', 'Split into tokens'],
      body: [
        ['Tokenizer cắt văn bản thành **token** — một từ, một mảnh từ hoặc dấu câu — và gán cho mỗi token một **số ID**.', 'The tokenizer cuts text into **tokens** — a word, part of a word or a punctuation mark — and gives each one a **number ID**.'],
        ['Giá tiền và giới hạn ngữ cảnh (context window) đều **tính theo token**, không theo chữ.', 'Pricing and the context window are both **counted in tokens**, not characters.'],
      ],
      focus: ['tok'],
      packets: [{ e: 'prompt>tok', t: ['văn bản', 'text'] }],
      tags: [{ n: 'tok', t: ['Thủ | đô | của | Việt | Nam | là', 'The | capital | of | Viet | nam | is'], pos: 'b', tone: 'acc' }],
      stats: [[['(chưa có)', '(nothing yet)']], [['6', '6'], 'acc']],
      goal: 1,
    },
    {
      short: ['Vector', 'Vectors'],
      title: ['Mỗi token thành một vector', 'Each token becomes a vector'],
      body: [
        ['Embedding biến token thành một dãy số nhiều chiều. Từ **gần nghĩa có vector gần nhau**: “vua” gần “hoàng hậu”, xa “xe đạp”.', 'An embedding turns a token into a long list of numbers. Words with **similar meaning get nearby vectors**: “king” is near “queen”, far from “bicycle”.'],
        ['Mô hình cộng thêm **thông tin vị trí** để biết thứ tự các token.', 'The model also adds **position information** so it knows the token order.'],
      ],
      focus: ['emb'],
      packets: [{ e: 'tok>emb', t: ['ID: 4821, 917…', 'IDs: 4821, 917…'] }],
      tags: [{ n: 'emb', t: ['Nam → [0.12, −0.80, 0.33, …]', 'nam → [0.12, −0.80, 0.33, …]'], pos: 'b', tone: 'acc' }],
      goal: 2,
    },
    {
      short: ['Attention', 'Attention'],
      title: ['Attention: đọc từ theo ngữ cảnh', 'Attention: reading each word in context'],
      body: [
        ['Ở mỗi lớp, **self-attention** cho mỗi token “nhìn” các token khác và quyết định nên chú ý vào đâu.', 'In every layer, **self-attention** lets each token look at the others and decide where to focus.'],
        ['Nhờ vậy “Nam” ở đây được hiểu là một phần của **“Việt Nam”**, không phải hướng nam. Nhiều lớp Transformer chồng lên nhau làm nghĩa rõ dần.', 'That is how “nam” here is read as part of **“Vietnam”**, not a stray syllable. Stacked Transformer layers sharpen the meaning step by step.'],
      ],
      focus: ['attn'],
      packets: [{ e: 'emb>attn', t: ['6 vector', '6 vectors'] }],
      card: {
        cap: ['“Nam” CHÚ Ý VÀO ĐÂU', 'WHERE “nam” LOOKS'],
        lines: [
          ['Việt ███████████ 0.71', 'Viet ███████████ 0.71', 'code'],
          ['Thủ đô ████ 0.18', 'capital ████ 0.18', 'code'],
          ['của · là ██ 0.11', 'of · is ██ 0.11', 'code'],
          ['GPT là Transformer kiểu decoder (sinh văn bản); BERT là kiểu encoder (hiểu văn bản).', 'GPT is a decoder-style Transformer (generates text); BERT is encoder-style (understands text).', 'acc'],
        ],
      },
      goal: 3,
    },
    {
      short: ['Xác suất', 'Odds'],
      title: ['Tính xác suất cho mọi token có thể', 'Score every possible next token'],
      body: [
        ['Lớp cuối cho ra **xác suất** của từng token trong bộ từ vựng. “Hà” cao nhất.', 'The last layer gives a **probability** for every token in the vocabulary. “Hanoi” comes out on top.'],
        ['**Temperature** thấp → gần như luôn lấy token cao nhất (ổn định, hợp tra cứu). Cao → chọn đa dạng hơn (sáng tạo, dễ lạc đề).', 'Low **temperature** → nearly always take the top token (stable, good for facts). High → more varied picks (creative, can drift).'],
      ],
      focus: ['prob'],
      packets: [{ e: 'attn>prob', t: ['ngữ cảnh', 'context'] }],
      card: {
        cap: ['TOKEN TIẾP THEO', 'NEXT TOKEN'],
        lines: [
          ['Hà ██████████████████ 0.86', 'Hanoi ██████████████████ 0.86', 'ok'],
          ['Thành ██ 0.05', 'Ho ██ 0.05', 'code'],
          ['Huế █ 0.02', 'Hue █ 0.02', 'code'],
          ['… hàng chục nghìn token khác chia phần còn lại', '… tens of thousands of other tokens share the rest', 'code'],
        ],
      },
    },
    {
      short: ['Lặp lại', 'Repeat'],
      title: ['Chọn, nối vào, chạy lại', 'Pick, append, run again'],
      body: [
        ['Token được chọn **nối vào cuối đầu vào**, rồi cả chuỗi chạy lại từ đầu để đoán token kế tiếp. Cách sinh này gọi là **autoregressive**.', 'The chosen token is **appended to the input** and the whole sequence runs again to guess the next one. This is **autoregressive** generation.'],
        ['Vòng lặp dừng khi gặp token kết thúc hoặc chạm **max tokens**.', 'It stops at an end-of-text token or when it hits **max tokens**.'],
      ],
      focus: ['out', 'tok'],
      packets: [
        { e: 'prob>out', t: ['Hà', 'Hanoi'], tone: 'ok' },
        { e: 'out>tok', t: ['+ “Hà”', '+ “Hanoi”'], tone: 'acc' },
      ],
      tags: [{ n: 'out', t: ['Hà → Hà Nội → Hà Nội.', 'Hanoi → Hanoi. → (end)'], tone: 'ok' }],
      stats: [[['Hà Nội.', 'Hanoi.'], 'ok'], [['6 → 7 → 8', '6 → 7 → 8'], 'acc']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Thứ tự: **tokenization → embedding → attention (Transformer) → xác suất → chọn token → lặp lại**.', 'The order: **tokenization → embedding → attention (Transformer) → probabilities → pick a token → repeat**.'],
        ['Mô hình **dự đoán** chứ không tra cứu, nên có thể bịa. Cần câu trả lời đúng dữ kiện → **RAG / grounding**.', 'The model **predicts**; it does not look things up, so it can make things up. Need facts → **RAG / grounding**.'],
        ['Từ khoá hay gặp: token, embedding, attention, encoder/decoder, temperature, context window.', 'Words that come up: token, embedding, attention, encoder/decoder, temperature, context window.'],
      ],
    },
  ],
};

/* ============================================================================ ML LIFECYCLE */
const ML: Lesson = {
  id: 'ml',
  title: ['Một mô hình machine learning ra đời thế nào', 'How a machine learning model is made'],
  lead: [
    'Từ bảng dữ liệu có nhãn tới một endpoint dự đoán giá nhà: chia dữ liệu, huấn luyện, đánh giá, lặp lại, triển khai.',
    'From a labelled table to an endpoint that predicts house prices: split, train, evaluate, iterate, deploy.',
  ],
  minutes: 4,
  goals: [
    ['Feature và label', 'Features and labels'],
    ['Vì sao phải chia tập huấn luyện / kiểm định', 'Why you split training and validation data'],
    ['Chỉ số đánh giá cho từng loại bài toán', 'Which metrics fit which kind of model'],
    ['Inference: dùng mô hình đã triển khai', 'Inference: using the deployed model'],
  ],
  stats: [['MÔ HÌNH', 'MODEL'], ['SAI SỐ TRÊN TẬP KIỂM ĐỊNH', 'VALIDATION ERROR']],
  nodes: [
    { id: 'data', x: 85, y: 150, w: 156, label: ['Dữ liệu có nhãn', 'Labelled data'], sub: ['feature + label', 'features + label'], icon: 'db' },
    { id: 'train', x: 290, y: 60, w: 172, label: ['Tập huấn luyện', 'Training set'], sub: ['~70% số hàng', '~70% of rows'], icon: 'grid', at: 1 },
    { id: 'val', x: 290, y: 245, w: 172, label: ['Tập kiểm định', 'Validation set'], sub: ['~30% số hàng', '~30% of rows'], icon: 'grid', at: 1 },
    { id: 'algo', x: 488, y: 60, w: 150, label: ['Huấn luyện', 'Training'], sub: ['thuật toán học', 'an algorithm learns'], icon: 'tool', at: 2 },
    { id: 'model', x: 672, y: 60, w: 150, label: ['Mô hình', 'Model'], sub: ['f(feature) → label', 'f(features) → label'], icon: 'model', at: 2 },
    { id: 'eval', x: 488, y: 245, w: 150, label: ['Đánh giá', 'Evaluate'], sub: ['so với nhãn thật', 'vs. the true labels'], icon: 'chart', at: 3 },
    { id: 'ep', x: 672, y: 245, w: 150, label: ['Endpoint', 'Endpoint'], sub: ['dự đoán dữ liệu mới', 'scores new data'], icon: 'cloud', at: 6 },
  ],
  edges: [
    { from: 'data', to: 'train' },
    { from: 'data', to: 'val' },
    { from: 'train', to: 'algo' },
    { from: 'algo', to: 'model' },
    { from: 'model', to: 'eval' },
    { from: 'val', to: 'eval' },
    { from: 'eval', to: 'algo', dash: true },
    { from: 'model', to: 'ep' },
  ],
  steps: [
    {
      short: ['Dữ liệu', 'Data'],
      title: ['Bắt đầu từ dữ liệu đã có đáp án', 'Start with data that has the answers'],
      body: [
        ['Học **có giám sát** cần dữ liệu cũ đã biết kết quả. Mỗi hàng là một mẫu.', '**Supervised** learning needs past data with known outcomes. Each row is one sample.'],
        ['**Feature** (x) là các cột đầu vào. **Label** (y) là giá trị muốn dự đoán.', '**Features** (x) are the input columns. The **label** (y) is what you want to predict.'],
      ],
      focus: ['data'],
      card: {
        cap: ['MỖI HÀNG LÀ MỘT CĂN NHÀ ĐÃ BÁN', 'EACH ROW IS A HOUSE THAT SOLD'],
        lines: [
          ['diện tích  phòng  quận   │ giá (label)', 'area  rooms  district  │ price (label)', 'code'],
          ['80 m²      2      Ba Đình │ 3,2 tỷ', '80 m²  2      Ba Dinh   │ $128k', 'code'],
          ['120 m²     3      Cầu Giấy│ 4,9 tỷ', '120 m² 3      Cau Giay  │ $196k', 'code'],
          ['└── feature (x) ──────────┘ └ y', '└── features (x) ────────┘ └ y', 'acc'],
        ],
      },
      stats: [[['chưa có', 'none yet']], [['—', '—']]],
    },
    {
      short: ['Chia', 'Split'],
      title: ['Chia ngẫu nhiên theo hàng', 'Split the rows at random'],
      body: [
        ['Khoảng **70%** số hàng để mô hình học, **30%** giữ lại — mô hình **không được thấy** phần này khi học.', 'About **70%** of rows are for learning; **30%** are held back — the model **never sees** them while training.'],
        ['Chia theo **hàng**, không theo cột: tập nào cũng đủ cả feature và label.', 'Split by **row**, not by column: both sets keep every feature and the label.'],
      ],
      focus: ['train', 'val'],
      packets: [
        { e: 'data>train', t: ['70% hàng', '70% of rows'], tone: 'ok' },
        { e: 'data>val', t: ['30% hàng', '30% of rows'], tone: 'warn', par: true },
      ],
      goal: 1,
    },
    {
      short: ['Huấn luyện', 'Train'],
      title: ['Thuật toán tìm quan hệ giữa x và y', 'The algorithm finds how x relates to y'],
      body: [
        ['Label là **số** (giá nhà) → **regression**. Label là **lớp** (có/không, loại A/B/C) → **classification**.', 'A **numeric** label (price) → **regression**. A **category** label (yes/no, A/B/C) → **classification**.'],
        ['Không có label, chỉ muốn gom nhóm giống nhau → **clustering** (không giám sát).', 'No label, just grouping similar rows → **clustering** (unsupervised).'],
      ],
      focus: ['algo', 'model'],
      packets: [
        { e: 'train>algo', t: ['x và y', 'x and y'] },
        { e: 'algo>model', t: ['mô hình v1', 'model v1'], tone: 'acc' },
      ],
      stats: [[['v1', 'v1'], 'acc'], [['chưa đo', 'not measured']]],
    },
    {
      short: ['Kiểm định', 'Validate'],
      title: ['Thử trên dữ liệu mô hình chưa thấy', 'Test on rows the model has not seen'],
      body: [
        ['Mô hình dự đoán giá cho tập kiểm định, rồi so với **giá thật** (label) của các hàng đó.', 'The model predicts prices for the validation rows, then they are compared with the **real prices** (labels).'],
        ['Tốt trên tập huấn luyện nhưng tệ ở đây nghĩa là **overfitting** — mô hình học thuộc thay vì học quy luật.', 'Great on training data but poor here means **overfitting** — it memorised instead of learning the pattern.'],
      ],
      focus: ['eval'],
      packets: [
        { e: 'model>eval', t: ['dự đoán: 4,6 tỷ', 'predicted: $184k'] },
        { e: 'val>eval', t: ['thật: 4,9 tỷ', 'actual: $196k'], par: true },
      ],
      stats: [[['v1', 'v1'], 'acc'], [['0,4 tỷ', '$16k'], 'warn']],
      goal: 2,
    },
    {
      short: ['Chỉ số', 'Metrics'],
      title: ['Đo bằng chỉ số hợp với loại bài toán', 'Measure with the right metric'],
      body: [
        ['Đề rất hay hỏi chỉ số nào đi với loại mô hình nào. Nhớ bảng bên dưới.', 'The exam loves asking which metric goes with which model type. Learn the table below.'],
      ],
      focus: ['eval'],
      card: {
        cap: ['CHỈ SỐ ĐÁNH GIÁ', 'EVALUATION METRICS'],
        lines: [
          ['Regression: MAE, RMSE (càng nhỏ càng tốt), R² (càng gần 1 càng tốt)', 'Regression: MAE, RMSE (lower is better), R² (closer to 1 is better)', 'code'],
          ['Classification: accuracy, precision, recall, F1, AUC — đọc từ confusion matrix', 'Classification: accuracy, precision, recall, F1, AUC — read off the confusion matrix', 'code'],
          ['Clustering: khoảng cách trung bình tới tâm cụm (càng nhỏ, cụm càng gọn)', 'Clustering: average distance to the cluster centre (smaller = tighter clusters)', 'code'],
        ],
      },
      goal: 3,
    },
    {
      short: ['Lặp', 'Iterate'],
      title: ['Chỉnh và huấn luyện lại', 'Adjust and retrain'],
      body: [
        ['Đổi thuật toán, thêm feature hoặc chỉnh tham số, huấn luyện lại, so chỉ số — giữ phiên bản tốt nhất.', 'Change the algorithm, add features or tune settings, retrain and compare metrics — keep the best version.'],
        ['**Automated ML** trong Azure Machine Learning thử hàng loạt thuật toán và tham số giúp bạn.', '**Automated ML** in Azure Machine Learning tries many algorithms and settings for you.'],
      ],
      focus: ['algo', 'eval'],
      packets: [
        { e: 'eval>algo', t: ['thử cách khác', 'try something else'], tone: 'warn' },
        { e: 'algo>model', t: ['mô hình v2', 'model v2'], tone: 'acc' },
      ],
      stats: [[['v2', 'v2'], 'ok'], [['0,1 tỷ', '$4k'], 'ok']],
      changed: [['~', ['sai số: 0,4 tỷ → 0,1 tỷ', 'error: $16k → $4k']]],
    },
    {
      short: ['Triển khai', 'Deploy'],
      kind: 'recap',
      title: ['Triển khai và dùng: inference', 'Deploy and use it: inference'],
      body: [
        ['Mô hình tốt nhất được triển khai thành **endpoint**. Ứng dụng gửi feature của căn nhà mới, nhận lại giá dự đoán. Việc dùng mô hình như vậy gọi là **inference**.', 'The best model is deployed as an **endpoint**. An app sends a new house’s features and gets a predicted price back. Using a model this way is **inference**.'],
        ['Lưu ý: đề AI-901 đã bỏ phần Machine Learning; bài này vẫn có ích nếu bạn ôn AI-900 hoặc muốn hiểu nền tảng.', 'Note: AI-901 dropped the machine learning section; this is still useful for AI-900 or for the basics.'],
      ],
      focus: ['ep'],
      packets: [{ e: 'model>ep', t: ['triển khai', 'deploy'], tone: 'acc' }],
      tags: [{ n: 'ep', t: ['95 m², 3 phòng → 4,1 tỷ', '95 m², 3 rooms → $164k'], tone: 'ok' }],
      goal: 4,
    },
  ],
};

/* ============================================================================ AGENT */
const AGENT: Lesson = {
  id: 'agent',
  title: ['Agent: mô hình biết dùng công cụ để làm việc thay bạn', 'Agents: a model that uses tools to get work done'],
  lead: [
    'Một yêu cầu nhiều bước, và cách agent trong Foundry Agent Service tra cứu, gọi công cụ, rồi báo lại.',
    'One multi-step request, and how an agent in Foundry Agent Service looks things up, calls tools and reports back.',
  ],
  minutes: 4,
  goals: [
    ['Agent khác chatbot ở đâu', 'How an agent differs from a chatbot'],
    ['Ba phần: mô hình, instructions, tools', 'Three parts: model, instructions, tools'],
    ['Tool calling: mô hình đề xuất, dịch vụ thực thi', 'Tool calling: the model asks, the service runs it'],
    ['Thread và vòng lặp suy luận → hành động', 'Threads and the reason → act loop'],
  ],
  stats: [['VIỆC ĐÃ XONG', 'TASKS DONE'], ['LẦN GỌI TOOL', 'TOOL CALLS']],
  nodes: [
    { id: 'user', x: 72, y: 150, w: 124, label: ['Người dùng', 'User'], icon: 'user' },
    { id: 'agent', x: 282, y: 150, w: 186, label: ['Agent', 'Agent'], sub: ['mô hình + instructions', 'model + instructions'], icon: 'robot' },
    { id: 'kb', x: 630, y: 40, w: 196, label: ['Foundry IQ', 'Foundry IQ'], sub: ['tri thức: quy định nội bộ', 'knowledge: internal rules'], icon: 'search', at: 1 },
    { id: 'cal', x: 630, y: 150, w: 196, label: ['Tool: lịch phòng họp', 'Tool: room calendar'], sub: ['hàm find_room()', 'function find_room()'], icon: 'cal', at: 1 },
    { id: 'mail', x: 630, y: 258, w: 196, label: ['Tool: email', 'Tool: email'], sub: ['hàm send_invite()', 'function send_invite()'], icon: 'mail', at: 1 },
  ],
  edges: [
    { from: 'user', to: 'agent' },
    { from: 'agent', to: 'kb' },
    { from: 'agent', to: 'cal' },
    { from: 'agent', to: 'mail' },
  ],
  steps: [
    {
      short: ['Yêu cầu', 'Request'],
      kind: 'problem',
      title: ['Một yêu cầu cần nhiều bước', 'A request that takes several steps'],
      body: [
        ['“Đặt phòng họp 15:00 mai cho nhóm 5 người và mời cả nhóm.” Chatbot thường chỉ **trả lời**; ở đây cần **làm**: tra quy định, tìm phòng, gửi lời mời.', '“Book a room for 5 at 3 pm tomorrow and invite the team.” A chatbot just **answers**; this needs **doing**: check the rules, find a room, send invites.'],
        ['Agent là ứng dụng AI tự **lập kế hoạch** và **gọi công cụ** để hoàn thành mục tiêu.', 'An agent is an AI app that **plans** and **calls tools** to reach a goal.'],
      ],
      focus: ['agent'],
      packets: [{ e: 'user>agent', t: ['đặt phòng + mời nhóm', 'book room + invite team'] }],
      stats: [[['0 / 3', '0 / 3']], [['0', '0']]],
      goal: 1,
    },
    {
      short: ['Cấu tạo', 'Parts'],
      kind: 'idea',
      title: ['Agent = mô hình + instructions + tools', 'Agent = model + instructions + tools'],
      body: [
        ['Trong **Foundry Agent Service**, bạn chọn mô hình đã triển khai, viết **instructions** (vai trò, giới hạn) và gắn **tools**.', 'In **Foundry Agent Service** you pick a deployed model, write **instructions** (role, limits) and attach **tools**.'],
        ['Tool có thể là tri thức (Foundry IQ, file search), hàm do bạn viết, code interpreter, web search, API OpenAPI hay server MCP.', 'Tools can be knowledge (Foundry IQ, file search), your own functions, code interpreter, web search, OpenAPI APIs or MCP servers.'],
      ],
      focus: ['agent', 'kb', 'cal', 'mail'],
      card: {
        cap: ['CẤU HÌNH AGENT', 'AGENT DEFINITION'],
        lines: [
          ['model: <tên-deployment>', 'model: <deployment-name>', 'code'],
          ['instructions: Bạn là trợ lý văn phòng. Tuân thủ quy định đặt phòng. Không gửi email ra ngoài công ty.', 'instructions: You are an office assistant. Follow the booking rules. Never email outside the company.', 'code'],
          ['tools: Foundry IQ (quy định) · find_room() · send_invite()', 'tools: Foundry IQ (rules) · find_room() · send_invite()', 'code'],
        ],
      },
      changed: [['+', ['3 công cụ được gắn vào agent', '3 tools attached to the agent']]],
      goal: 2,
    },
    {
      short: ['Tra cứu', 'Look up'],
      title: ['Tra quy định trước khi làm', 'Check the rules first'],
      body: [
        ['Mô hình nhận ra cần biết quy định đặt phòng, nên hỏi **Foundry IQ**. Đây chính là RAG nằm bên trong agent.', 'The model sees it needs the booking rules, so it asks **Foundry IQ**. This is RAG inside the agent.'],
      ],
      focus: ['kb'],
      packets: [
        { e: 'agent>kb', t: ['quy định đặt phòng?', 'room booking rules?'] },
        { e: 'kb>agent', t: ['≥5 người: phòng tầng 2', '5+ people: floor-2 rooms'], tone: 'ok' },
      ],
      stats: [[['1 / 3', '1 / 3'], 'acc'], [['1', '1'], 'acc']],
    },
    {
      short: ['Gọi tool', 'Call tool'],
      title: ['Gọi hàm: mô hình đề xuất, dịch vụ chạy', 'Function call: the model asks, the service runs'],
      body: [
        ['Mô hình **không tự chạy code**. Nó trả về một yêu cầu gọi hàm kèm tham số, ví dụ find_room(tầng 2, 15:00, 5 người).', 'The model **does not run code itself**. It returns a request to call a function with arguments, e.g. find_room(floor 2, 3 pm, 5 people).'],
        ['Dịch vụ chạy hàm, đưa kết quả về cho mô hình đọc và quyết định bước tiếp.', 'The service runs it and hands the result back for the model to read and decide the next step.'],
      ],
      focus: ['cal'],
      packets: [
        { e: 'agent>cal', t: ['find_room(T2, 15:00, 5)', 'find_room(F2, 15:00, 5)'], tone: 'acc' },
        { e: 'cal>agent', t: ['B2 còn trống', 'B2 is free'], tone: 'ok' },
      ],
      stats: [[['2 / 3', '2 / 3'], 'acc'], [['2', '2'], 'acc']],
      goal: 3,
    },
    {
      short: ['Tool 2', 'Tool 2'],
      title: ['Lặp: suy luận → hành động → xem kết quả', 'Loop: reason → act → observe'],
      body: [
        ['Còn việc chưa xong, agent gọi tiếp công cụ thứ hai để gửi lời mời. Vòng lặp chạy tới khi đủ mục tiêu.', 'With work left, the agent calls a second tool to send the invites. The loop runs until the goal is met.'],
      ],
      focus: ['mail'],
      packets: [
        { e: 'agent>mail', t: ['send_invite(B2, 5 người)', 'send_invite(B2, 5 people)'], tone: 'acc' },
        { e: 'mail>agent', t: ['đã gửi 5 lời mời', '5 invites sent'], tone: 'ok' },
      ],
      stats: [[['3 / 3', '3 / 3'], 'ok'], [['3', '3'], 'acc']],
    },
    {
      short: ['Báo lại', 'Reply'],
      kind: 'fix',
      title: ['Báo kết quả, nhớ ngữ cảnh', 'Report back and keep the context'],
      body: [
        ['Agent trả lời người dùng. Cuộc trò chuyện được lưu trong một **thread**, nên câu sau “dời sang 16:00 nhé” agent hiểu là nói về cuộc họp này.', 'The agent replies. The conversation lives in a **thread**, so a follow-up “move it to 4 pm” is understood as this meeting.'],
      ],
      focus: ['user'],
      packets: [{ e: 'agent>user', t: ['Đã đặt B2 15:00, mời 5 người', 'Booked B2 at 3 pm, 5 invited'], tone: 'ok' }],
      tags: [{ n: 'user', t: ['xong, không phải tự làm', 'done, without lifting a finger'], tone: 'ok' }],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Đề nói “tự thực hiện tác vụ”, “gọi API/hàm”, “nhiều bước” → **agent** (Foundry Agent Service). Chỉ hỏi đáp trên tài liệu → RAG là đủ.', '“Performs tasks”, “calls APIs/functions”, “multiple steps” → **agent** (Foundry Agent Service). Just Q&A over docs → RAG is enough.'],
        ['AI có trách nhiệm: chỉ cấp quyền tool tối thiểu, để **người duyệt** các hành động quan trọng, ghi log để kiểm tra.', 'Responsible AI: give tools the least access needed, keep a **human approving** important actions, log what happens.'],
        ['Nhiều agent có thể phối hợp (multi-agent), mỗi agent một việc.', 'Several agents can work together (multi-agent), each with one job.'],
      ],
    },
  ],
};

/* ============================================================================ KNOWLEDGE MINING */
const SEARCH: Lesson = {
  id: 'search',
  title: ['Knowledge mining: biến đống tệp scan thành thứ tìm được', 'Knowledge mining: turn a pile of scans into something searchable'],
  lead: [
    'Indexer đọc tệp, skillset AI rút thông tin, index lưu lại để tìm — luồng của Foundry IQ (Azure AI Search).',
    'The indexer reads files, an AI skillset extracts information, the index stores it for search — the Foundry IQ (Azure AI Search) pipeline.',
  ],
  minutes: 3,
  goals: [
    ['Knowledge mining giải quyết vấn đề gì', 'What knowledge mining is for'],
    ['Indexer và nguồn dữ liệu', 'Indexers and data sources'],
    ['Skillset: làm giàu bằng AI', 'Skillsets: AI enrichment'],
    ['Index và knowledge store', 'The index and the knowledge store'],
  ],
  stats: [['TÌM ĐƯỢC KHÔNG', 'SEARCHABLE'], ['TRƯỜNG ĐÃ RÚT RA', 'FIELDS EXTRACTED']],
  nodes: [
    { id: 'src', x: 90, y: 60, w: 160, label: ['Nguồn dữ liệu', 'Data source'], sub: ['Blob: PDF, ảnh scan', 'Blob: PDFs, scans'], icon: 'doc' },
    { id: 'idx', x: 278, y: 60, w: 142, label: ['Indexer', 'Indexer'], sub: ['đọc & tách tệp', 'reads & cracks files'], icon: 'split', at: 1 },
    { id: 'sk', x: 482, y: 60, w: 190, label: ['Skillset AI', 'AI skillset'], sub: ['OCR, entity, key phrase', 'OCR, entities, key phrases'], icon: 'spark', at: 2 },
    { id: 'index', x: 430, y: 238, w: 160, label: ['Index', 'Index'], sub: ['tài liệu JSON', 'JSON documents'], icon: 'db', at: 3 },
    { id: 'ks', x: 650, y: 238, w: 196, label: ['Knowledge store', 'Knowledge store'], sub: ['Azure Storage (tuỳ chọn)', 'Azure Storage (optional)'], icon: 'box', at: 4 },
    { id: 'app', x: 185, y: 238, w: 180, label: ['Ứng dụng tìm kiếm', 'Search app'], sub: ['truy vấn, lọc, facet', 'query, filter, facets'], icon: 'app', at: 5 },
  ],
  edges: [
    { from: 'src', to: 'idx' },
    { from: 'idx', to: 'sk' },
    { from: 'sk', to: 'index' },
    { from: 'sk', to: 'ks' },
    { from: 'app', to: 'index' },
  ],
  steps: [
    {
      short: ['Vấn đề', 'Problem'],
      kind: 'problem',
      title: ['Hàng nghìn tệp, không tìm được gì', 'Thousands of files, nothing findable'],
      body: [
        ['10.000 hợp đồng scan nằm trong Blob Storage. Chúng là **ảnh**, không có chữ để tìm.', '10,000 scanned contracts sit in Blob Storage. They are **images** — there is no text to search.'],
        ['**Knowledge mining** là rút thông tin từ dữ liệu phi cấu trúc để tìm kiếm và phân tích được.', '**Knowledge mining** pulls information out of unstructured data so it can be searched and analysed.'],
      ],
      focus: ['src'],
      tags: [{ n: 'src', t: ['10.000 hợp đồng scan', '10,000 scanned contracts'], tone: 'warn', pos: 'b' }],
      stats: [[['không', 'no'], 'bad'], [['0', '0']]],
      goal: 1,
    },
    {
      short: ['Indexer', 'Indexer'],
      title: ['Indexer đọc và “crack” tài liệu', 'The indexer reads and “cracks” documents'],
      body: [
        ['**Indexer** kết nối nguồn (Blob, SQL, Cosmos DB…), mở từng tệp, tách phần chữ và phần ảnh. Có thể chạy theo lịch để nhận tệp mới.', 'The **indexer** connects to a source (Blob, SQL, Cosmos DB…), opens each file and separates text from images. It can run on a schedule to pick up new files.'],
      ],
      focus: ['idx'],
      packets: [{ e: 'src>idx', t: ['hopdong-0012.pdf', 'contract-0012.pdf'] }],
      goal: 2,
    },
    {
      short: ['Skillset', 'Skillset'],
      title: ['Skillset: AI rút thông tin', 'Skillset: AI extracts the information'],
      body: [
        ['Mỗi **skill** là một bước AI (dùng Foundry Tools): **OCR** đọc chữ trong ảnh, phát hiện ngôn ngữ, nhận diện **thực thể**, rút **cụm từ khoá**…', 'Each **skill** is one AI step (backed by Foundry Tools): **OCR** reads text in images, language detection, **entity** recognition, **key phrase** extraction…'],
        ['Kết quả gắn thêm vào tài liệu — gọi là **AI enrichment**.', 'Results are attached to the document — this is **AI enrichment**.'],
      ],
      focus: ['sk'],
      packets: [{ e: 'idx>sk', t: ['ảnh trang 1–4', 'page images 1–4'] }],
      card: {
        cap: ['KẾT QUẢ CỦA SKILLSET', 'WHAT THE SKILLSET FOUND'],
        lines: [
          ['OCR: “Hợp đồng số 12/2026 … thanh toán trong 30 ngày …”', 'OCR: “Contract no. 12/2026 … payment within 30 days …”', 'code'],
          ['Ngôn ngữ: vi · Entities: Contoso (Organization), Hà Nội (Location)', 'Language: en · Entities: Contoso (Organization), Hanoi (Location)', 'code'],
          ['Key phrases: điều khoản thanh toán, phạt chậm', 'Key phrases: payment terms, late penalty', 'code'],
        ],
      },
      stats: [[['chưa', 'not yet'], 'warn'], [['4', '4'], 'acc']],
      goal: 3,
    },
    {
      short: ['Index', 'Index'],
      title: ['Lưu vào index', 'Store it in the index'],
      body: [
        ['**Index** là tập tài liệu JSON, mỗi trường có thể đặt là searchable, filterable, sortable, facetable.', 'The **index** is a set of JSON documents; each field can be searchable, filterable, sortable or facetable.'],
      ],
      focus: ['index'],
      packets: [{ e: 'sk>index', t: ['JSON đã làm giàu', 'enriched JSON'], tone: 'acc' }],
      card: {
        cap: ['MỘT TÀI LIỆU TRONG INDEX', 'ONE DOCUMENT IN THE INDEX'],
        lines: [
          ['{ "content": "Hợp đồng số 12/2026…", "language": "vi",', '{ "content": "Contract no. 12/2026…", "language": "en",', 'code'],
          ['  "organizations": ["Contoso"], "locations": ["Hà Nội"],', '  "organizations": ["Contoso"], "locations": ["Hanoi"],', 'code'],
          ['  "keyphrases": ["điều khoản thanh toán", "phạt chậm"] }', '  "keyphrases": ["payment terms", "late penalty"] }', 'code'],
        ],
      },
      stats: [[['có', 'yes'], 'ok'], [['4', '4'], 'acc']],
    },
    {
      short: ['Store', 'Store'],
      title: ['Knowledge store (tuỳ chọn)', 'Knowledge store (optional)'],
      body: [
        ['Muốn dùng kết quả làm giàu ở nơi khác (Power BI, phân tích), lưu thêm vào **knowledge store** trong Azure Storage dưới dạng bảng, object hoặc file — gọi là **projection**.', 'To use the enriched data elsewhere (Power BI, analytics), also save it to a **knowledge store** in Azure Storage as tables, objects or files — called **projections**.'],
      ],
      focus: ['ks'],
      packets: [{ e: 'sk>ks', t: ['projection', 'projections'] }],
      goal: 4,
    },
    {
      short: ['Truy vấn', 'Query'],
      kind: 'fix',
      title: ['Giờ thì tìm được', 'Now you can find things'],
      body: [
        ['Ứng dụng gửi truy vấn full-text, lọc theo trường, nhóm theo **facet** (ví dụ theo tổ chức).', 'The app sends full-text queries, filters on fields and groups by **facets** (for example by organisation).'],
        ['Cùng index này cũng là nguồn tri thức cho RAG và agent qua **Foundry IQ**.', 'The same index also feeds RAG and agents through **Foundry IQ**.'],
      ],
      focus: ['app', 'index'],
      packets: [
        { e: 'app>index', t: ['Contoso + thanh toán', 'Contoso + payment'] },
        { e: 'index>app', t: ['12 hợp đồng', '12 contracts'], tone: 'ok' },
      ],
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Thứ tự: **nguồn dữ liệu → indexer → skillset (AI enrichment) → index** (+ knowledge store tuỳ chọn) → truy vấn.', 'The order: **data source → indexer → skillset (AI enrichment) → index** (+ optional knowledge store) → query.'],
        ['Đề nói “tìm trong tài liệu scan”, “trích xuất và tìm kiếm thông tin từ kho tài liệu” → **knowledge mining** với Foundry IQ (Azure AI Search).', '“Search scanned documents”, “extract and search information across a document store” → **knowledge mining** with Foundry IQ (Azure AI Search).'],
      ],
    },
  ],
};

export const LESSONS: Record<LessonId, Lesson> = { rag: RAG, llm: LLM, ml: ML, agent: AGENT, search: SEARCH };
export const LESSON_LIST: Lesson[] = [LLM, RAG, AGENT, SEARCH, ML];

/** Chủ đề nào có bài hoạt hình nào. */
export const TOPIC_LESSONS: Record<string, LessonId[]> = {
  'w-search': ['search'],
  'w-conversational': ['agent'],
  'ml-techniques': ['ml'],
  'ml-regression': ['ml'],
  'ml-classification': ['ml'],
  'ml-train-validate': ['ml'],
  'ml-evaluate': ['ml'],
  'ml-transformer': ['llm'],
  'gen-models': ['llm'],
  'gen-prompt': ['rag'],
  'gen-foundry': ['agent', 'rag'],
};

/** Chủ đề đầu tiên chứa bài — dùng cho danh sách bài ở đầu màn Học kiến thức. */
export const LESSON_HOME: Record<LessonId, string> = {
  llm: 'gen-models',
  rag: 'gen-prompt',
  agent: 'gen-foundry',
  search: 'w-search',
  ml: 'ml-train-validate',
};
