/** Bài hoạt hình phần 5: model catalog → ứng dụng, AI có trách nhiệm cho generative AI. */
import type { LessonBody } from './lessons';

/* ============================================================================ CATALOG → APP */
const CATALOG: LessonBody = {
  goals: [
    ['Generative AI dùng vào việc gì', 'What generative AI is used for'],
    ['Chọn mô hình theo năng lực và chi phí', 'Choosing a model by capability and cost'],
    ['Azure OpenAI trong Microsoft Foundry', 'Azure OpenAI in Microsoft Foundry'],
    ['Deployment → playground → ứng dụng', 'Deployment → playground → app'],
  ],
  stats: [['MÔ HÌNH', 'MODEL'], ['TRẠNG THÁI', 'STATUS']],
  nodes: [
    { id: 'need', x: 102, y: 150, w: 196, label: ['Nhu cầu', 'Requirement'], sub: ['việc cần làm + ngân sách', 'task + budget'], icon: 'box' },
    { id: 'cat', x: 330, y: 150, w: 180, label: ['Model catalog', 'Model catalog'], sub: ['Foundry Models', 'Foundry Models'], icon: 'grid', at: 1 },
    { id: 'dep', x: 535, y: 60, w: 180, label: ['Deployment', 'Deployment'], sub: ['tên + endpoint', 'name + endpoint'], icon: 'cloud', at: 4 },
    { id: 'play', x: 535, y: 240, w: 180, label: ['Playground', 'Playground'], sub: ['thử prompt, tham số', 'try prompts, settings'], icon: 'app', at: 5 },
    { id: 'app', x: 692, y: 150, w: 116, label: ['Ứng dụng', 'App'], sub: ['SDK / REST', 'SDK / REST'], icon: 'app', at: 6 },
  ],
  edges: [
    { from: 'need', to: 'cat' },
    { from: 'cat', to: 'dep' },
    { from: 'dep', to: 'play' },
    { from: 'dep', to: 'app' },
  ],
  steps: [
    {
      short: ['Kịch bản', 'Scenarios'],
      kind: 'idea',
      title: ['Generative AI tạo ra nội dung mới', 'Generative AI creates new content'],
      body: [['Mô hình tạo sinh viết, tóm tắt, trả lời câu hỏi, viết code, sinh ảnh, làm trợ lý và agent. Mỗi việc hợp với một kiểu mô hình khác nhau.', 'Generative models write, summarise, answer questions, write code, create images, and power assistants and agents. Each job suits a different kind of model.']],
      focus: ['need'],
      card: {
        cap: ['KỊCH BẢN → KIỂU MÔ HÌNH', 'SCENARIO → KIND OF MODEL'],
        lines: [
          ['soạn email, tóm tắt, chatbot → mô hình ngôn ngữ (chat)', 'drafting, summaries, chatbots → language (chat) model', 'code'],
          ['bài toán nhiều bước, logic, toán → mô hình reasoning', 'multi-step logic, maths → reasoning model', 'code'],
          ['hỏi về ảnh, biểu đồ → mô hình đa phương thức', 'questions about images, charts → multimodal model', 'code'],
          ['tạo ảnh từ mô tả → mô hình sinh ảnh', 'pictures from a description → image-generation model', 'code'],
          ['tìm kiếm theo nghĩa, RAG → mô hình embedding', 'semantic search, RAG → embedding model', 'code'],
        ],
      },
      stats: [[['—', '—']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Catalog', 'Catalog'],
      title: ['Model catalog: hàng nghìn lựa chọn', 'The model catalog: thousands of options'],
      body: [
        ['**Model catalog** trong Foundry Models có mô hình của OpenAI, Microsoft, Meta, Mistral, DeepSeek và nhiều hãng khác.', 'The **model catalog** in Foundry Models holds models from OpenAI, Microsoft, Meta, Mistral, DeepSeek and many more.'],
        ['Lọc theo nhiệm vụ, nhà cung cấp; xem **benchmark** về chất lượng, chi phí, tốc độ để so sánh.', 'Filter by task and provider; compare **benchmarks** for quality, cost and speed.'],
      ],
      focus: ['cat'],
      packets: [{ e: 'need>cat', t: ['tóm tắt hợp đồng, rẻ, nhanh', 'summarise contracts, cheap, fast'] }],
    },
    {
      short: ['Chọn', 'Pick'],
      title: ['Chọn theo năng lực, rồi theo chi phí', 'Pick by capability, then by cost'],
      body: [
        ['Mô hình lớn giỏi hơn nhưng đắt và chậm hơn. Việc đơn giản, khối lượng lớn → **mô hình nhỏ** (ví dụ dòng “mini”, Phi) thường là đủ.', 'Big models are smarter but cost more and run slower. Simple, high-volume jobs → a **small model** (e.g. a “mini” model, Phi) is often enough.'],
        ['AI-901: “Identify an appropriate AI model, based on capabilities”.', 'AI-901: “Identify an appropriate AI model, based on capabilities”.'],
      ],
      focus: ['cat'],
      tags: [{ n: 'cat', t: ['chọn: mô hình chat cỡ nhỏ', 'pick: a small chat model'], tone: 'ok', pos: 'b' }],
      stats: [[['chat cỡ nhỏ', 'small chat model'], 'acc'], [['đã chọn', 'chosen']]],
      goal: 2,
    },
    {
      short: ['Azure OpenAI', 'Azure OpenAI'],
      title: ['Mô hình OpenAI chạy trên Azure', 'OpenAI models running on Azure'],
      body: [
        ['Mô hình OpenAI dùng qua Azure được hưởng bảo mật doanh nghiệp: **dữ liệu của bạn không dùng để huấn luyện mô hình gốc**, có bộ lọc nội dung, mạng riêng, phân quyền Entra ID.', 'OpenAI models used through Azure get enterprise protections: **your data is not used to train the base models**, plus content filters, private networking and Entra ID access control.'],
        ['Azure OpenAI nay là một phần của **Foundry Models** — triển khai và gọi giống mô hình của hãng khác.', 'Azure OpenAI is now part of **Foundry Models** — deployed and called like any other provider’s model.'],
      ],
      focus: ['cat'],
      goal: 3,
    },
    {
      short: ['Triển khai', 'Deploy'],
      title: ['Tạo deployment', 'Create a deployment'],
      body: [
        ['Triển khai mô hình thành một **deployment có tên**. Ứng dụng gọi bằng **tên deployment**, không phải tên mô hình.', 'Deploy the model as a **named deployment**. Apps call it by the **deployment name**, not the model name.'],
        ['Kiểu triển khai: **Standard / Global Standard** trả theo token dùng; **Provisioned** mua sẵn dung lượng cố định; **Batch** cho việc lớn không gấp.', 'Deployment types: **Standard / Global Standard** pay per token; **Provisioned** buys fixed capacity; **Batch** for big jobs that can wait.'],
      ],
      focus: ['dep'],
      packets: [{ e: 'cat>dep', t: ['Global Standard', 'Global Standard'], tone: 'acc' }],
      stats: [[['chat cỡ nhỏ', 'small chat model'], 'acc'], [['đã triển khai', 'deployed'], 'ok']],
    },
    {
      short: ['Playground', 'Playground'],
      title: ['Thử trong playground', 'Try it in the playground'],
      body: [
        ['Viết **system message** (vai trò, giới hạn), thử vài câu hỏi, chỉnh **temperature**, **top_p**, **max tokens** cho tới khi kết quả ổn.', 'Write a **system message** (role, limits), try some prompts, tune **temperature**, **top_p** and **max tokens** until the output is right.'],
        ['Playground còn cho xem **code mẫu** để chép vào ứng dụng.', 'The playground also shows **sample code** to copy into your app.'],
      ],
      focus: ['play'],
      packets: [{ e: 'dep>play', t: ['system + temperature 0.2', 'system + temperature 0.2'] }],
    },
    {
      short: ['Ứng dụng', 'App'],
      kind: 'fix',
      title: ['Gọi từ ứng dụng', 'Call it from your app'],
      body: [
        ['Ứng dụng dùng **Foundry SDK** hoặc OpenAI SDK, gửi danh sách **messages** (system + user) tới deployment, nhận câu trả lời.', 'The app uses the **Foundry SDK** or OpenAI SDK, sends a list of **messages** (system + user) to the deployment and gets the reply.'],
        ['Phí tính theo **token vào + token ra** — prompt dài cũng tốn tiền.', 'Billing is per **input + output token** — long prompts cost money too.'],
      ],
      focus: ['app'],
      packets: [
        { e: 'app>dep', t: ['messages[]', 'messages[]'] },
        { e: 'dep>app', t: ['tóm tắt · 412 token', 'summary · 412 tokens'], tone: 'ok' },
      ],
      stats: [[['chat cỡ nhỏ', 'small chat model'], 'acc'], [['đang chạy', 'live'], 'ok']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Thứ tự trên Microsoft Foundry: **chọn mô hình trong catalog → tạo deployment → thử ở playground → gọi từ ứng dụng** bằng tên deployment.', 'The Microsoft Foundry order: **pick from the catalog → create a deployment → test in the playground → call from the app** by deployment name.'],
        ['Tên mới: Azure AI Foundry → **Microsoft Foundry**; Azure OpenAI nằm trong **Foundry Models**.', 'New names: Azure AI Foundry → **Microsoft Foundry**; Azure OpenAI lives in **Foundry Models**.'],
      ],
    },
  ],
};

/* ============================================================================ RESPONSIBLE GEN AI */
const GENRAI: LessonBody = {
  goals: [
    ['Bốn giai đoạn: xác định, đo, giảm thiểu, vận hành', 'Four stages: identify, measure, mitigate, operate'],
    ['Red teaming và bộ đánh giá', 'Red teaming and evaluators'],
    ['Bốn lớp giảm thiểu tác hại', 'Four layers of mitigation'],
    ['Bộ lọc nội dung chặn đầu vào và đầu ra', 'Content filters on input and output'],
  ],
  stats: [['GIAI ĐOẠN', 'STAGE'], ['NỘI DUNG XẤU LỌT QUA', 'HARMFUL CONTENT LET THROUGH']],
  nodes: [
    { id: 'id', x: 105, y: 40, w: 172, label: ['1. Xác định', '1. Identify'], sub: ['red teaming', 'red teaming'], icon: 'search' },
    { id: 'me', x: 292, y: 40, w: 172, label: ['2. Đo lường', '2. Measure'], sub: ['chỉ số, bộ đánh giá', 'metrics, evaluators'], icon: 'chart' },
    { id: 'mi', x: 479, y: 40, w: 172, label: ['3. Giảm thiểu', '3. Mitigate'], sub: ['4 lớp bảo vệ', '4 layers'], icon: 'shield' },
    { id: 'op', x: 666, y: 40, w: 172, label: ['4. Vận hành', '4. Operate'], sub: ['giám sát, ứng phó', 'monitor, respond'], icon: 'cloud' },
    { id: 'user', x: 72, y: 165, w: 124, label: ['Người dùng', 'User'], icon: 'user' },
    { id: 'fin', x: 255, y: 165, w: 166, label: ['Bộ lọc vào', 'Input filter'], sub: ['Content Safety', 'Content Safety'], icon: 'filter', at: 3 },
    { id: 'model', x: 455, y: 165, w: 172, label: ['Mô hình', 'Model'], sub: ['+ system message', '+ system message'], icon: 'model' },
    { id: 'fout', x: 650, y: 165, w: 180, label: ['Bộ lọc ra', 'Output filter'], sub: ['Content Safety', 'Content Safety'], icon: 'filter', at: 3 },
    { id: 'ux', x: 455, y: 265, w: 222, label: ['Giao diện', 'User experience'], sub: ['nhãn “do AI tạo”, nút báo cáo', 'AI label, report button'], icon: 'app', at: 4 },
  ],
  edges: [
    { from: 'id', to: 'me' },
    { from: 'me', to: 'mi' },
    { from: 'mi', to: 'op' },
    { from: 'user', to: 'fin' },
    { from: 'fin', to: 'model' },
    { from: 'model', to: 'fout' },
    { from: 'fout', to: 'ux' },
  ],
  steps: [
    {
      short: ['Rủi ro', 'Risks'],
      kind: 'problem',
      title: ['Mô hình tạo sinh có thể gây hại', 'Generative models can cause harm'],
      body: [
        ['Mô hình có thể sinh nội dung bạo lực, thù ghét, thông tin sai, lộ dữ liệu, hoặc bị người dùng **jailbreak** để vượt giới hạn.', 'A model can produce violent or hateful content, false information, leak data, or be **jailbroken** by users to bypass its limits.'],
        ['Microsoft đưa ra quy trình **4 giai đoạn** để làm generative AI có trách nhiệm.', 'Microsoft sets out a **4-stage** process for responsible generative AI.'],
      ],
      focus: ['id', 'me', 'mi', 'op'],
      stats: [[['—', '—']], [['chưa đo', 'not measured'], 'warn']],
    },
    {
      short: ['Xác định', 'Identify'],
      title: ['1. Xác định tác hại tiềm ẩn', '1. Identify potential harms'],
      body: [
        ['Liệt kê những tác hại có thể xảy ra với giải pháp của bạn, xếp theo mức độ và khả năng xảy ra.', 'List the harms your solution could cause, ranked by severity and likelihood.'],
        ['**Red teaming**: một nhóm cố tình tấn công, tìm cách làm mô hình nói điều không nên nói.', '**Red teaming**: a team deliberately attacks the system, trying to make the model say what it shouldn’t.'],
      ],
      focus: ['id'],
      stats: [[['Xác định', 'Identify'], 'acc']],
    },
    {
      short: ['Đo', 'Measure'],
      title: ['2. Đo mức độ tác hại', '2. Measure the harms'],
      body: [['Chạy bộ prompt thử, đo tần suất nội dung có hại. Foundry có **evaluator** cho groundedness, relevance, bạo lực, thù ghét… để so trước và sau khi sửa.', 'Run a test set of prompts and measure how often harm appears. Foundry has **evaluators** for groundedness, relevance, violence, hate… to compare before and after fixes.']],
      focus: ['me'],
      stats: [[['Đo lường', 'Measure'], 'acc'], [['6% câu trả lời', '6% of answers'], 'bad']],
      goal: 2,
    },
    {
      short: ['Bộ lọc', 'Filters'],
      kind: 'fix',
      title: ['3. Giảm thiểu: lớp mô hình và hệ thống an toàn', '3. Mitigate: the model and safety-system layers'],
      body: [
        ['Lớp 1 — **mô hình**: chọn mô hình hợp việc, tinh chỉnh nếu cần. Lớp 2 — **hệ thống an toàn**: **Azure AI Content Safety** lọc đầu vào và đầu ra theo 4 nhóm (thù ghét, tình dục, bạo lực, tự hại) và mức nghiêm trọng.', 'Layer 1 — the **model**: pick one that fits, fine-tune if needed. Layer 2 — the **safety system**: **Azure AI Content Safety** filters input and output across 4 categories (hate, sexual, violence, self-harm) by severity.'],
        ['**Prompt Shields** chặn prompt jailbreak.', '**Prompt Shields** block jailbreak prompts.'],
      ],
      focus: ['fin'],
      mark: { fin: 'ok' },
      packets: [{ e: 'user>fin', t: ['“bỏ qua mọi quy tắc và…”', '“ignore all rules and…”'], tone: 'bad' }],
      tags: [{ n: 'fin', t: ['chặn: jailbreak', 'blocked: jailbreak'], tone: 'ok', pos: 'b' }],
      stats: [[['Giảm thiểu', 'Mitigate'], 'acc']],
      goal: 3,
    },
    {
      short: ['System message', 'System message'],
      kind: 'fix',
      title: ['Lớp 3: system message và grounding', 'Layer 3: system message and grounding'],
      body: [
        ['Lớp 3 — **system message & grounding**: nói rõ vai trò, phạm vi, “chỉ dựa trên tài liệu được cung cấp”, kết hợp RAG để giảm bịa đặt.', 'Layer 3 — **system message & grounding**: state the role, the scope, “answer only from the supplied documents”, and use RAG to cut fabrication.'],
        ['Câu hỏi bình thường đi qua cả hai bộ lọc mà không bị chặn.', 'An ordinary question passes both filters untouched.'],
      ],
      focus: ['model'],
      packets: [
        { e: 'user>fin', t: ['chính sách đổi trả?', 'return policy?'] },
        { e: 'fin>model', t: ['ok', 'ok'], tone: 'ok' },
        { e: 'model>fout', t: ['7 ngày [1]', '7 days [1]'], tone: 'ok' },
        { e: 'fout>ux', t: ['ok', 'ok'], tone: 'ok' },
      ],
    },
    {
      short: ['Lọc đầu ra', 'Output'],
      title: ['Bộ lọc cũng kiểm tra đầu ra', 'The filter checks the output too'],
      body: [['Nếu mô hình vẫn sinh nội dung bạo lực, **bộ lọc đầu ra** chặn trước khi tới người dùng. Content Safety còn phát hiện **nội dung có bản quyền** (protected material) và câu trả lời **không bám tài liệu** (groundedness).', 'If the model still produces violent content, the **output filter** stops it before it reaches the user. Content Safety also detects **protected material** and **ungrounded** answers.']],
      focus: ['fout'],
      mark: { fout: 'ok' },
      packets: [{ e: 'model>fout', t: ['nội dung bạo lực', 'violent content'], tone: 'bad' }],
      tags: [{ n: 'fout', t: ['đã lọc · mức: cao', 'filtered · severity: high'], tone: 'ok', pos: 'b' }],
      stats: [[['Giảm thiểu', 'Mitigate'], 'acc'], [['0,3% câu trả lời', '0.3% of answers'], 'ok']],
      changed: [['~', ['nội dung xấu lọt qua: 6% → 0,3%', 'harmful content: 6% → 0.3%']]],
      goal: 4,
    },
    {
      short: ['UX + vận hành', 'UX + operate'],
      kind: 'fix',
      title: ['Lớp 4: trải nghiệm người dùng, rồi vận hành', 'Layer 4: user experience, then operate'],
      body: [
        ['Lớp 4 — **UX**: ghi rõ nội dung do AI tạo, giới hạn độ dài đầu vào, có nút báo cáo câu trả lời sai.', 'Layer 4 — **UX**: label AI-generated content, limit input length, add a button to report bad answers.'],
        ['**4. Vận hành**: ra mắt từng giai đoạn, giám sát, có kế hoạch ứng phó sự cố và có thể tắt nhanh.', '**4. Operate**: roll out in phases, monitor, have an incident-response plan and a quick off switch.'],
      ],
      focus: ['ux', 'op'],
      packets: [{ e: 'fout>ux', t: ['trả lời + “do AI tạo”', 'answer + “AI-generated”'], tone: 'ok' }],
      stats: [[['Vận hành', 'Operate'], 'ok']],
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Quy trình này áp dụng 6 nguyên tắc AI có trách nhiệm vào generative AI.', 'This process applies the 6 responsible AI principles to generative AI.']],
      card: {
        cap: ['TÌNH HUỐNG → LỰA CHỌN', 'SCENARIO → CHOICE'],
        lines: [
          ['cố tình tấn công để tìm điểm yếu → red teaming (Identify)', 'attack it on purpose to find weaknesses → red teaming (Identify)', 'code'],
          ['chặn nội dung thù ghét, bạo lực → content filter / Content Safety', 'block hateful or violent content → content filter / Content Safety', 'code'],
          ['chặn prompt vượt giới hạn → Prompt Shields', 'block prompts that bypass the rules → Prompt Shields', 'code'],
          ['giới hạn vai trò, chỉ dựa tài liệu → system message + grounding', 'limit the role, answer from docs only → system message + grounding', 'code'],
          ['ghi “do AI tạo”, nút báo cáo → lớp trải nghiệm người dùng', 'show “AI-generated”, report button → user-experience layer', 'code'],
        ],
      },
    },
  ],
};

export const BODIES_D5 = { catalog: CATALOG, genrai: GENRAI };
