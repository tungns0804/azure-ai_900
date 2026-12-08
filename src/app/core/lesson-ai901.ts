/**
 * Bài hoạt hình cho phần thực hành của đề AI-901 ("Implement AI solutions by using Microsoft Foundry"):
 * tham số mô hình, prompt, sinh ảnh, chat client bằng SDK, client app cho agent, trợ lý giọng nói,
 * ứng dụng nhỏ gọi Foundry Tools, Content Understanding cho âm thanh và video.
 * Đoạn code là MINH HOẠ — tên hàm có thể khác theo phiên bản SDK, xem lab Microsoft Learn để có mã chuẩn.
 */
import type { LessonBody } from './lessons';

/* ============================================================================ MODEL PARAMETERS */
const PARAMS: LessonBody = {
  goals: [
    ['Temperature: ổn định hay sáng tạo', 'Temperature: steady or creative'],
    ['top_p, max tokens và stop', 'top_p, max tokens and stop'],
    ['Frequency và presence penalty', 'Frequency and presence penalty'],
    ['Các kiểu triển khai mô hình', 'Model deployment types'],
  ],
  stats: [['THAM SỐ', 'SETTING'], ['KẾT QUẢ', 'OUTPUT']],
  nodes: [
    { id: 'prompt', x: 100, y: 150, w: 190, label: ['Prompt', 'Prompt'], sub: ['“Đặt tên quán cà phê”', '“Name a coffee shop”'], icon: 'text' },
    { id: 'cfg', x: 320, y: 45, w: 200, label: ['Tham số', 'Parameters'], sub: ['temperature, top_p, max…', 'temperature, top_p, max…'], icon: 'tool' },
    { id: 'model', x: 320, y: 150, w: 190, label: ['Mô hình', 'Model'], sub: ['deployment trên Foundry', 'Foundry deployment'], icon: 'model' },
    { id: 'out', x: 590, y: 150, w: 250, label: ['Câu trả lời', 'Response'], sub: ['chọn từng token theo xác suất', 'token by token, by probability'], icon: 'text' },
    { id: 'dep', x: 320, y: 258, w: 200, label: ['Kiểu triển khai', 'Deployment type'], sub: ['Standard, Provisioned…', 'Standard, Provisioned…'], icon: 'cloud', at: 6 },
  ],
  edges: [
    { from: 'prompt', to: 'model' },
    { from: 'cfg', to: 'model' },
    { from: 'model', to: 'out' },
    { from: 'dep', to: 'model', dash: true },
  ],
  steps: [
    {
      short: ['Ý tưởng', 'Idea'],
      kind: 'idea',
      title: ['Cùng prompt, khác tham số, khác câu trả lời', 'Same prompt, different settings, different answer'],
      body: [
        ['Mô hình chọn từng token theo **xác suất**. Các **tham số cấu hình** quyết định nó chọn “an toàn” hay “mạo hiểm”, dài hay ngắn, khi nào dừng.', 'A model picks each token by **probability**. **Configuration parameters** decide whether it picks safely or boldly, how long it writes and when it stops.'],
        ['Bạn chỉnh chúng trong playground hoặc truyền vào lúc gọi API.', 'You set them in the playground or pass them in the API call.'],
      ],
      focus: ['cfg'],
      packets: [
        { e: 'prompt>model', t: ['đặt tên quán cà phê', 'name a coffee shop'] },
        { e: 'model>out', t: ['…', '…'] },
      ],
      stats: [[['mặc định', 'default']], [['—', '—']]],
    },
    {
      short: ['Temp thấp', 'Low temp'],
      title: ['Temperature thấp: ổn định, lặp lại được', 'Low temperature: steady and repeatable'],
      body: [
        ['**Temperature** thấp (ví dụ 0–0.3) → mô hình gần như luôn chọn token xác suất cao nhất. Hỏi mấy lần cũng ra gần giống nhau.', 'A low **temperature** (say 0–0.3) → the model nearly always takes the most likely token. Ask several times, get nearly the same answer.'],
        ['Hợp với tra cứu dữ kiện, trích xuất thông tin, viết code, phân loại.', 'Good for facts, information extraction, code and classification.'],
      ],
      focus: ['cfg', 'out'],
      packets: [
        { e: 'cfg>model', t: ['temperature 0.2', 'temperature 0.2'], tone: 'acc' },
        { e: 'model>out', t: ['“Cà Phê Sáng” — lần nào cũng vậy', '“Morning Brew” — every time'], tone: 'ok' },
      ],
      stats: [[['temperature 0.2', 'temperature 0.2'], 'acc'], [['ổn định', 'steady'], 'ok']],
      goal: 1,
    },
    {
      short: ['Temp cao', 'High temp'],
      title: ['Temperature cao: đa dạng, sáng tạo', 'High temperature: varied and creative'],
      body: [
        ['Temperature cao (ví dụ 1–1.2) → cho cả token ít khả năng hơn cơ hội được chọn. Mỗi lần một kiểu: hợp viết sáng tạo, nghĩ ý tưởng.', 'A high temperature (say 1–1.2) → less likely tokens get a chance. Different every time: good for creative writing and brainstorming.'],
        ['Quá cao thì lạc đề, thậm chí vô nghĩa. Với mô hình OpenAI, giá trị nằm trong khoảng 0–2.', 'Too high and it drifts or turns to nonsense. For OpenAI models the range is 0–2.'],
      ],
      focus: ['cfg', 'out'],
      packets: [
        { e: 'cfg>model', t: ['temperature 1.2', 'temperature 1.2'], tone: 'warn' },
        { e: 'model>out', t: ['“Mây Rang” · “Giọt Thu” · …', '“Cloud Roast” · “Autumn Drop” · …'], tone: 'warn' },
      ],
      stats: [[['temperature 1.2', 'temperature 1.2'], 'warn'], [['mỗi lần một khác', 'different each time'], 'warn']],
    },
    {
      short: ['top_p', 'top_p'],
      title: ['top_p: chỉ chọn trong nhóm đầu bảng', 'top_p: only pick from the top group'],
      body: [
        ['**top_p** (nucleus sampling) giới hạn lựa chọn trong nhóm token có **tổng xác suất** đạt p. top_p 0.1 → chỉ xét vài token mạnh nhất.', '**top_p** (nucleus sampling) limits the choice to the tokens whose **combined probability** reaches p. top_p 0.1 → only the few strongest tokens.'],
        ['Thường chỉnh **temperature hoặc top_p**, không chỉnh cả hai cùng lúc.', 'Usually adjust **temperature or top_p**, not both at once.'],
      ],
      focus: ['cfg'],
      card: {
        cap: ['top_p = 0.9: CHỈ GIỮ NHÓM ĐẠT 90%', 'top_p = 0.9: KEEP ONLY THE TOP 90%'],
        lines: [
          ['“Sáng” 0.55 + “Mây” 0.25 + “Thu” 0.12 = 0.92 → được chọn', '“Morning” 0.55 + “Cloud” 0.25 + “Autumn” 0.12 = 0.92 → kept', 'ok'],
          ['“Xe” 0.03, “Bàn” 0.02, … → bị loại', '“Car” 0.03, “Table” 0.02, … → dropped', 'bad'],
        ],
      },
      stats: [[['top_p 0.9', 'top_p 0.9'], 'acc'], [['—', '—']]],
    },
    {
      short: ['Độ dài', 'Length'],
      kind: 'problem',
      title: ['max tokens: giới hạn độ dài và chi phí', 'max tokens: cap the length and the cost'],
      body: [
        ['**max tokens** đặt số token đầu ra tối đa — kiểm soát độ dài và **chi phí**. Đặt quá thấp, câu trả lời bị **cắt ngang**, finish_reason là “length”.', '**max tokens** sets the most output tokens — controlling length and **cost**. Set it too low and the answer is **cut off**, with finish_reason “length”.'],
      ],
      focus: ['out'],
      mark: { out: 'bad' },
      packets: [
        { e: 'cfg>model', t: ['max tokens 12', 'max tokens 12'], tone: 'warn' },
        { e: 'model>out', t: ['“Quán cà phê của chúng tôi…', '“Our little coffee shop is…'], tone: 'bad' },
      ],
      tags: [{ n: 'out', t: ['finish_reason: "length"', 'finish_reason: "length"'], tone: 'bad', pos: 'b' }],
      stats: [[['max tokens 12', 'max tokens 12'], 'warn'], [['bị cắt', 'cut off'], 'bad']],
      goal: 2,
    },
    {
      short: ['Dừng & lặp', 'Stop & repeat'],
      title: ['Stop sequence và penalty', 'Stop sequences and penalties'],
      body: [['Ba tham số nữa hay gặp trong playground.', 'Three more settings you will see in the playground.']],
      focus: ['cfg'],
      card: {
        cap: ['THAM SỐ KHÁC', 'OTHER SETTINGS'],
        lines: [
          ['stop: dừng ngay khi sinh ra chuỗi này (ví dụ "\\n\\n")', 'stop: halt as soon as this string appears (e.g. "\\n\\n")', 'code'],
          ['frequency penalty: phạt từ đã lặp nhiều → bớt lặp lại', 'frequency penalty: penalise often-repeated words → less repetition', 'code'],
          ['presence penalty: phạt từ đã xuất hiện → khuyến khích ý mới', 'presence penalty: penalise words already used → encourage new topics', 'code'],
        ],
      },
      goal: 3,
    },
    {
      short: ['Triển khai', 'Deploy'],
      title: ['Chọn kiểu triển khai', 'Choose a deployment type'],
      body: [
        ['Ngoài tham số lúc gọi, AI-901 hỏi **kiểu triển khai** mô hình — quyết định cách tính tiền, thông lượng và nơi xử lý dữ liệu.', 'Besides call-time settings, AI-901 asks about **deployment types** — they decide billing, throughput and where data is processed.'],
      ],
      focus: ['dep'],
      packets: [{ e: 'dep>model', t: ['Global Standard', 'Global Standard'], tone: 'acc' }],
      card: {
        cap: ['KIỂU TRIỂN KHAI', 'DEPLOYMENT TYPES'],
        lines: [
          ['Standard: trả theo token, xử lý trong một vùng', 'Standard: pay per token, processed in one region', 'code'],
          ['Global Standard: trả theo token, định tuyến toàn cầu, hạn mức cao', 'Global Standard: pay per token, routed globally, higher limits', 'code'],
          ['Data Zone: giữ dữ liệu trong một vùng dữ liệu (EU / US)', 'Data Zone: keeps data inside a data zone (EU / US)', 'code'],
          ['Provisioned (PTU): mua sẵn dung lượng cố định, độ trễ ổn định', 'Provisioned (PTU): reserved capacity, predictable latency', 'code'],
          ['Batch: việc lớn không gấp, chạy trong vòng 24 giờ, rẻ hơn', 'Batch: big jobs that can wait up to 24 hours, cheaper', 'code'],
        ],
      },
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Một số mô hình reasoning không nhận temperature mà dùng mức suy luận (reasoning effort) — đọc kỹ đề hỏi mô hình nào.', 'Some reasoning models ignore temperature and use a reasoning-effort setting instead — read which model the question is about.']],
      card: {
        cap: ['NHU CẦU → THAM SỐ', 'NEED → SETTING'],
        lines: [
          ['câu trả lời ổn định, lặp lại được → temperature thấp', 'consistent, repeatable answers → low temperature', 'code'],
          ['ý tưởng đa dạng, sáng tạo → temperature cao', 'varied, creative ideas → high temperature', 'code'],
          ['giới hạn độ dài / chi phí → max tokens', 'limit length / cost → max tokens', 'code'],
          ['bớt lặp từ → frequency penalty', 'less word repetition → frequency penalty', 'code'],
          ['dung lượng cố định, độ trễ ổn định → Provisioned', 'fixed capacity, steady latency → Provisioned', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ PROMPTING */
const PROMPTING: LessonBody = {
  goals: [
    ['System message khác user message', 'System message vs user message'],
    ['Yêu cầu rõ ràng, có ngữ cảnh', 'Clear requests with context'],
    ['Few-shot: cho ví dụ mẫu', 'Few-shot: give examples'],
    ['Định dạng đầu ra và lặp để cải thiện', 'Output format and iterating'],
  ],
  stats: [['CHẤT LƯỢNG', 'QUALITY']],
  nodes: [
    { id: 'sys', x: 110, y: 45, w: 200, label: ['System message', 'System message'], sub: ['vai trò, quy tắc, giọng', 'role, rules, tone'], icon: 'shield', at: 1 },
    { id: 'user', x: 110, y: 150, w: 200, label: ['User message', 'User message'], sub: ['yêu cầu cụ thể', 'the actual request'], icon: 'user' },
    { id: 'shots', x: 110, y: 255, w: 200, label: ['Ví dụ mẫu', 'Examples'], sub: ['few-shot', 'few-shot'], icon: 'doc', at: 3 },
    { id: 'model', x: 380, y: 150, w: 170, label: ['Mô hình', 'Model'], icon: 'model' },
    { id: 'out', x: 620, y: 150, w: 236, label: ['Câu trả lời', 'Response'], sub: ['đúng ý, đúng định dạng?', 'on target, right format?'], icon: 'text' },
  ],
  edges: [
    { from: 'sys', to: 'model' },
    { from: 'user', to: 'model' },
    { from: 'shots', to: 'model' },
    { from: 'model', to: 'out' },
  ],
  steps: [
    {
      short: ['Prompt mơ hồ', 'Vague'],
      kind: 'problem',
      title: ['Prompt mơ hồ → câu trả lời chung chung', 'A vague prompt → a generic answer'],
      body: [['“Viết về sản phẩm của tôi.” Mô hình không biết sản phẩm gì, cho ai, dài bao nhiêu, giọng thế nào — nên viết 300 chữ chung chung.', '“Write about my product.” The model doesn’t know which product, for whom, how long or in what tone — so it writes 300 generic words.']],
      focus: ['out'],
      mark: { out: 'bad' },
      packets: [
        { e: 'user>model', t: ['“viết về sản phẩm”', '“write about my product”'] },
        { e: 'model>out', t: ['300 chữ chung chung', '300 generic words'], tone: 'bad' },
      ],
      stats: [[['kém', 'poor'], 'bad']],
    },
    {
      short: ['System', 'System'],
      kind: 'fix',
      title: ['System message: đặt vai trò và luật chơi', 'System message: set the role and the rules'],
      body: [
        ['**System message** nói cho mô hình biết nó là ai, được làm gì, không được làm gì, giọng văn thế nào. Nó áp dụng cho **cả cuộc trò chuyện** và người dùng thường không thấy.', 'The **system message** tells the model who it is, what it may and may not do, and its tone. It applies to **the whole conversation** and users usually don’t see it.'],
        ['**User message** là yêu cầu cụ thể của từng lượt.', 'The **user message** is the specific request of each turn.'],
      ],
      focus: ['sys'],
      packets: [{ e: 'sys>model', t: ['vai trò: copywriter Contoso', 'role: Contoso copywriter'], tone: 'acc' }],
      card: {
        cap: ['SYSTEM MESSAGE', 'SYSTEM MESSAGE'],
        lines: [
          ['Bạn là copywriter của Contoso. Viết ngắn gọn, thân thiện, tiếng Việt.', 'You are Contoso’s copywriter. Write briefly and warmly, in English.', 'code'],
          ['Chỉ dùng thông số được cung cấp. Không hứa giảm giá.', 'Only use the specs provided. Never promise discounts.', 'code'],
        ],
      },
      stats: [[['khá hơn', 'better'], 'warn']],
      goal: 1,
    },
    {
      short: ['Rõ ràng', 'Specific'],
      kind: 'fix',
      title: ['Nói rõ: việc gì, cho ai, dài bao nhiêu', 'Be specific: what, for whom, how long'],
      body: [['Một yêu cầu tốt nêu **nhiệm vụ**, **đối tượng**, **độ dài**, **ngữ cảnh**. Càng cụ thể, mô hình càng ít phải đoán.', 'A good request states the **task**, the **audience**, the **length** and the **context**. The more specific, the less the model guesses.']],
      focus: ['user'],
      packets: [{ e: 'user>model', t: ['tai nghe X2, 50 chữ, cho sinh viên', 'X2 headphones, 50 words, for students'], tone: 'acc' }],
      card: {
        cap: ['TRƯỚC → SAU', 'BEFORE → AFTER'],
        lines: [
          ['✗ Viết về sản phẩm của tôi.', '✗ Write about my product.', 'bad'],
          ['✓ Viết mô tả 50 chữ cho tai nghe X2, nhắm tới sinh viên, nhấn mạnh pin 40 giờ.', '✓ Write a 50-word description of the X2 headphones for students, stressing the 40-hour battery.', 'ok'],
        ],
      },
      stats: [[['tốt', 'good'], 'ok']],
      goal: 2,
    },
    {
      short: ['Ví dụ', 'Examples'],
      title: ['Few-shot: cho mô hình xem mẫu', 'Few-shot: show the model examples'],
      body: [
        ['Không có ví dụ là **zero-shot**; có một vài ví dụ là **one-shot / few-shot**. Ví dụ giúp mô hình bắt chước đúng giọng văn và cấu trúc bạn muốn.', 'No examples is **zero-shot**; one or a few is **one-shot / few-shot**. Examples let the model copy the tone and structure you want.'],
      ],
      focus: ['shots'],
      packets: [{ e: 'shots>model', t: ['2 mô tả mẫu', '2 sample descriptions'], tone: 'acc' }],
      goal: 3,
    },
    {
      short: ['Định dạng', 'Format'],
      kind: 'fix',
      title: ['Yêu cầu định dạng đầu ra', 'Ask for an output format'],
      body: [
        ['Cần đưa vào ứng dụng? Yêu cầu **JSON** với các trường cụ thể, hoặc bảng, gạch đầu dòng.', 'Feeding an app? Ask for **JSON** with named fields, or a table, or bullet points.'],
        ['Dùng **dấu phân cách** (""" hoặc ###) để tách chỉ dẫn khỏi dữ liệu người dùng dán vào.', 'Use **delimiters** (""" or ###) to separate instructions from pasted user data.'],
      ],
      focus: ['out'],
      mark: { out: 'ok' },
      packets: [{ e: 'model>out', t: ['{"title": …, "desc": …}', '{"title": …, "desc": …}'], tone: 'ok' }],
      stats: [[['rất tốt', 'great'], 'ok']],
    },
    {
      short: ['Dữ liệu', 'Grounding'],
      title: ['Đưa dữ liệu thật vào prompt', 'Put real data in the prompt'],
      body: [['Dán thông số sản phẩm vào prompt và dặn “chỉ dùng thông tin này” → mô hình bớt bịa. Khi dữ liệu nhiều, tự động tìm và đưa vào — đó chính là **RAG**.', 'Paste the product specs into the prompt and say “use only this” → less fabrication. When there is a lot of data, retrieve it automatically — that is **RAG**.']],
      focus: ['user'],
      packets: [{ e: 'user>model', t: ['+ bảng thông số X2', '+ X2 spec sheet'], tone: 'acc' }],
    },
    {
      short: ['Lặp', 'Iterate'],
      title: ['Thử, so sánh, sửa', 'Try, compare, refine'],
      body: [
        ['Prompt tốt hiếm khi đúng ngay lần đầu. Thử vài phiên bản, so kết quả, giữ cái tốt nhất; trong Foundry có thể chạy **evaluation** trên một bộ câu hỏi mẫu.', 'Good prompts rarely work first time. Try a few versions, compare, keep the best; in Foundry you can run an **evaluation** over a test set.'],
        ['Bài toán nhiều bước: yêu cầu mô hình **làm từng bước** (chain of thought), hoặc dùng mô hình reasoning.', 'Multi-step problems: ask the model to **work step by step** (chain of thought), or use a reasoning model.'],
      ],
      focus: ['model'],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['AI-901: “Create effective system and user prompts for generative AI models”.', 'AI-901: “Create effective system and user prompts for generative AI models”.']],
      card: {
        cap: ['TÌNH HUỐNG → KỸ THUẬT', 'SCENARIO → TECHNIQUE'],
        lines: [
          ['đặt vai trò, giới hạn cho cả cuộc trò chuyện → system message', 'role and limits for the whole chat → system message', 'code'],
          ['muốn đúng giọng / cấu trúc mẫu → few-shot (cho ví dụ)', 'match a sample’s tone / structure → few-shot (examples)', 'code'],
          ['đầu ra để máy đọc → yêu cầu JSON, định nghĩa trường', 'output read by code → ask for JSON, name the fields', 'code'],
          ['bớt bịa, dựa dữ liệu thật → grounding / RAG', 'less fabrication, real data → grounding / RAG', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ IMAGE GENERATION */
const IMAGEGEN: LessonBody = {
  goals: [
    ['Sinh ảnh khác phân tích ảnh', 'Generating images vs analysing them'],
    ['Diffusion: từ nhiễu ra ảnh', 'Diffusion: from noise to picture'],
    ['Viết prompt ảnh, tham số, chỉnh sửa', 'Image prompts, settings, editing'],
    ['Bộ lọc nội dung và nhãn nguồn gốc', 'Content filters and provenance labels'],
  ],
  stats: [['TIẾN TRÌNH', 'PROGRESS']],
  nodes: [
    { id: 'prompt', x: 95, y: 150, w: 170, label: ['Prompt ảnh', 'Image prompt'], sub: ['mô tả bằng chữ', 'a text description'], icon: 'text' },
    { id: 'model', x: 310, y: 150, w: 196, label: ['Mô hình sinh ảnh', 'Image model'], sub: ['ví dụ gpt-image, DALL·E', 'e.g. gpt-image, DALL·E'], icon: 'spark' },
    { id: 'noise', x: 560, y: 45, w: 180, label: ['Nhiễu ngẫu nhiên', 'Random noise'], sub: ['điểm bắt đầu', 'the starting point'], icon: 'grid', at: 1 },
    { id: 'den', x: 560, y: 150, w: 180, label: ['Khử nhiễu', 'Denoising'], sub: ['nhiều bước, bám prompt', 'many steps, guided'], icon: 'layers', at: 2 },
    { id: 'img', x: 560, y: 255, w: 180, label: ['Ảnh mới', 'New image'], sub: ['1024 × 1024', '1024 × 1024'], icon: 'image', at: 3 },
    { id: 'safe', x: 310, y: 255, w: 196, label: ['Bộ lọc nội dung', 'Content filter'], sub: ['kiểm tra prompt và ảnh', 'checks prompt and image'], icon: 'filter', at: 5 },
  ],
  edges: [
    { from: 'prompt', to: 'model' },
    { from: 'model', to: 'noise' },
    { from: 'noise', to: 'den' },
    { from: 'den', to: 'img' },
    { from: 'img', to: 'safe' },
  ],
  steps: [
    {
      short: ['Ý tưởng', 'Idea'],
      kind: 'idea',
      title: ['Tạo ảnh mới từ một câu mô tả', 'A new picture from a sentence'],
      body: [
        ['**Computer vision** phân tích ảnh **có sẵn**. **Image generation** làm ngược lại: từ mô tả bằng chữ tạo ra ảnh **chưa từng có**.', '**Computer vision** analyses an **existing** image. **Image generation** works the other way: from a text description it creates an image that **never existed**.'],
      ],
      focus: ['model'],
      packets: [{ e: 'prompt>model', t: ['“mèo cam đọc sách, màu nước”', '“orange cat reading, watercolour”'] }],
      stats: [[['nhận prompt', 'prompt received']]],
      goal: 1,
    },
    {
      short: ['Nhiễu', 'Noise'],
      title: ['Diffusion bắt đầu từ nhiễu', 'Diffusion starts from noise'],
      body: [['Nhiều mô hình sinh ảnh (như DALL·E) dùng **diffusion**: bắt đầu từ một ảnh toàn **nhiễu ngẫu nhiên**, như màn hình TV mất sóng.', 'Many image models (like DALL·E) use **diffusion**: they start from an image of pure **random noise**, like TV static.']],
      focus: ['noise'],
      packets: [{ e: 'model>noise', t: ['ảnh nhiễu', 'static'] }],
      stats: [[['bước 0', 'step 0']]],
    },
    {
      short: ['Khử nhiễu', 'Denoise'],
      title: ['Bớt nhiễu dần, theo nghĩa của prompt', 'Remove noise step by step, guided by the prompt'],
      body: [
        ['Mỗi bước, mô hình bớt một ít nhiễu theo hướng khớp với **nghĩa của prompt** (qua embedding của câu mô tả). Sau vài chục bước, hình con mèo hiện ra rõ dần.', 'At each step the model removes a little noise in the direction that matches the **meaning of the prompt** (via its text embedding). After dozens of steps the cat appears.'],
        ['Một số mô hình mới (như dòng gpt-image) sinh ảnh theo cách khác, nhưng ý chính giữ nguyên: **từ mô tả ra ảnh**.', 'Some newer models (like the gpt-image family) generate differently, but the idea is the same: **description in, picture out**.'],
      ],
      focus: ['den'],
      packets: [{ e: 'noise>den', t: ['bước 1 … 50', 'step 1 … 50'], tone: 'acc' }],
      stats: [[['bước 25 / 50', 'step 25 / 50'], 'acc']],
      goal: 2,
    },
    {
      short: ['Ảnh', 'Image'],
      kind: 'fix',
      title: ['Ra ảnh hoàn chỉnh', 'A finished image'],
      body: [['Kết quả là ảnh mới theo kích thước yêu cầu. Gọi lại với cùng prompt sẽ ra ảnh khác — vì điểm nhiễu ban đầu khác.', 'The result is a new image at the requested size. The same prompt again gives a different picture — the starting noise differs.']],
      focus: ['img'],
      mark: { img: 'ok' },
      packets: [{ e: 'den>img', t: ['ảnh 1024×1024', '1024×1024 image'], tone: 'ok' }],
      stats: [[['xong', 'done'], 'ok']],
    },
    {
      short: ['Prompt ảnh', 'Prompting'],
      title: ['Viết prompt ảnh và chỉnh tham số', 'Write image prompts and set options'],
      body: [['Prompt ảnh tốt mô tả **chủ thể, bối cảnh, phong cách, ánh sáng, bố cục**. Ngoài ra còn tham số và chế độ chỉnh sửa.', 'A good image prompt describes **subject, setting, style, lighting, composition**. There are also options and editing modes.']],
      focus: ['prompt'],
      card: {
        cap: ['PROMPT VÀ THAM SỐ', 'PROMPT AND OPTIONS'],
        lines: [
          ['“Một chú mèo cam đọc sách bên cửa sổ, tranh màu nước, nắng sớm, góc rộng”', '“An orange cat reading by a window, watercolour, early sun, wide angle”', 'acc'],
          ['size: 1024x1024 · quality: high · n: số ảnh', 'size: 1024x1024 · quality: high · n: number of images', 'code'],
          ['chỉnh sửa: đưa ảnh + mặt nạ (mask) để vẽ lại một vùng (inpainting)', 'editing: send an image + a mask to repaint one area (inpainting)', 'code'],
        ],
      },
      goal: 3,
    },
    {
      short: ['An toàn', 'Safety'],
      title: ['Bộ lọc và nhãn nguồn gốc', 'Filters and provenance labels'],
      body: [
        ['**Bộ lọc nội dung** kiểm tra cả prompt và ảnh tạo ra; nội dung có hại bị chặn.', '**Content filters** check both the prompt and the generated image; harmful content is blocked.'],
        ['Ảnh do mô hình trên Azure tạo kèm **Content Credentials (C2PA)** — siêu dữ liệu cho biết ảnh do AI tạo. Đây là nguyên tắc **Transparency**.', 'Images from Azure-hosted models carry **Content Credentials (C2PA)** — metadata saying the image is AI-generated. That is the **Transparency** principle.'],
      ],
      focus: ['safe'],
      packets: [{ e: 'img>safe', t: ['kiểm tra', 'check'] }],
      tags: [{ n: 'img', t: ['+ nhãn C2PA: do AI tạo', '+ C2PA label: AI-generated'], tone: 'ok' }],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['AI-901: “Create new visual outputs by using generative models”.', 'AI-901: “Create new visual outputs by using generative models”.']],
      card: {
        cap: ['TÌNH HUỐNG → LỰA CHỌN', 'SCENARIO → CHOICE'],
        lines: [
          ['phân tích ảnh có sẵn (nhãn, vật, chữ) → computer vision', 'analyse an existing image (labels, objects, text) → computer vision', 'code'],
          ['hỏi tự do về một ảnh → mô hình đa phương thức', 'ask free questions about an image → multimodal model', 'code'],
          ['tạo ảnh mới từ mô tả → mô hình sinh ảnh', 'create a new image from a description → image-generation model', 'code'],
          ['sửa một vùng của ảnh → chỉnh sửa có mặt nạ (inpainting)', 'change one area of an image → masked editing (inpainting)', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ SDK CHAT CLIENT */
const SDKCHAT: LessonBody = {
  goals: [
    ['Cài gói và xác thực bằng Entra ID', 'Install packages and sign in with Entra ID'],
    ['Kết nối project, lấy client', 'Connect to the project, get a client'],
    ['Gửi messages, đọc câu trả lời', 'Send messages, read the reply'],
    ['Giữ lịch sử hội thoại', 'Keep the conversation history'],
  ],
  stats: [['TIN NHẮN TRONG LỊCH SỬ', 'MESSAGES IN HISTORY']],
  nodes: [
    { id: 'code', x: 100, y: 150, w: 186, label: ['app.py', 'app.py'], sub: ['Python + Foundry SDK', 'Python + Foundry SDK'], icon: 'app' },
    { id: 'entra', x: 100, y: 45, w: 186, label: ['Entra ID', 'Entra ID'], sub: ['az login', 'az login'], icon: 'key', at: 1 },
    { id: 'proj', x: 340, y: 150, w: 200, label: ['Foundry project', 'Foundry project'], sub: ['project endpoint', 'project endpoint'], icon: 'cloud', at: 2 },
    { id: 'dep', x: 590, y: 150, w: 196, label: ['Deployment', 'Deployment'], sub: ['mô hình đã triển khai', 'your deployed model'], icon: 'model', at: 3 },
    { id: 'hist', x: 340, y: 258, w: 200, label: ['Lịch sử hội thoại', 'Chat history'], sub: ['danh sách messages', 'the messages list'], icon: 'db', at: 5 },
  ],
  edges: [
    { from: 'entra', to: 'code' },
    { from: 'code', to: 'proj' },
    { from: 'proj', to: 'dep' },
    { from: 'code', to: 'hist', dash: true },
  ],
  steps: [
    {
      short: ['Mục tiêu', 'Goal'],
      kind: 'idea',
      title: ['Một chat client nhỏ trong terminal', 'A small chat client in the terminal'],
      body: [
        ['AI-901 yêu cầu viết một ứng dụng chat nhỏ bằng **Foundry SDK** (Python) gọi mô hình bạn đã triển khai.', 'AI-901 asks you to build a small chat app with the **Foundry SDK** (Python) that calls a model you deployed.'],
        ['Code ở đây là **minh hoạ**; tên hàm có thể khác theo phiên bản SDK — xem lab trên Microsoft Learn để có mã chuẩn.', 'The code here is **a sketch**; function names can vary by SDK version — see the Microsoft Learn lab for exact code.'],
      ],
      focus: ['code'],
      card: {
        cap: ['CÀI GÓI', 'INSTALL'],
        lines: [['pip install azure-ai-projects azure-identity openai', 'pip install azure-ai-projects azure-identity openai', 'code']],
      },
      stats: [[['0', '0']]],
    },
    {
      short: ['Đăng nhập', 'Sign in'],
      title: ['Xác thực bằng Entra ID, không cần key', 'Authenticate with Entra ID, no key needed'],
      body: [['Chạy **az login** một lần. Trong code, **DefaultAzureCredential** tự tìm danh tính: tài khoản az login trên máy bạn, hoặc managed identity khi chạy trên Azure.', 'Run **az login** once. In code, **DefaultAzureCredential** finds an identity automatically: your az login account locally, or a managed identity on Azure.']],
      focus: ['entra'],
      packets: [{ e: 'entra>code', t: ['token đăng nhập', 'sign-in token'], tone: 'ok' }],
      card: {
        cap: ['app.py', 'app.py'],
        lines: [
          ['from azure.identity import DefaultAzureCredential', 'from azure.identity import DefaultAzureCredential', 'code'],
          ['from azure.ai.projects import AIProjectClient', 'from azure.ai.projects import AIProjectClient', 'code'],
        ],
      },
      goal: 1,
    },
    {
      short: ['Kết nối', 'Connect'],
      title: ['Kết nối project và lấy client', 'Connect to the project and get a client'],
      body: [['Tạo **AIProjectClient** với **project endpoint** (trang tổng quan của project trên Foundry portal) và credential, rồi lấy client OpenAI để chat.', 'Create an **AIProjectClient** with the **project endpoint** (from the project overview in the Foundry portal) and the credential, then get an OpenAI client for chat.']],
      focus: ['proj'],
      packets: [{ e: 'code>proj', t: ['endpoint + credential', 'endpoint + credential'] }],
      card: {
        cap: ['app.py', 'app.py'],
        lines: [
          ['project = AIProjectClient(endpoint=PROJECT_ENDPOINT,', 'project = AIProjectClient(endpoint=PROJECT_ENDPOINT,', 'code'],
          ['                          credential=DefaultAzureCredential())', '                          credential=DefaultAzureCredential())', 'code'],
          ['client = project.get_openai_client()', 'client = project.get_openai_client()', 'code'],
        ],
      },
      goal: 2,
    },
    {
      short: ['Gửi', 'Send'],
      title: ['Gửi danh sách messages', 'Send a list of messages'],
      body: [['Gọi mô hình bằng **tên deployment**, kèm danh sách **messages**: một system message và câu hỏi của người dùng.', 'Call the model by its **deployment name**, with a list of **messages**: a system message and the user’s question.']],
      focus: ['dep'],
      packets: [
        { e: 'code>proj', t: ['messages', 'messages'] },
        { e: 'proj>dep', t: ['model="<tên-deployment>"', 'model="<deployment-name>"'], tone: 'acc' },
      ],
      card: {
        cap: ['app.py', 'app.py'],
        lines: [
          ['messages = [{"role": "system", "content": "Bạn là trợ lý du lịch."},', 'messages = [{"role": "system", "content": "You are a travel assistant."},', 'code'],
          ['            {"role": "user", "content": "Gợi ý 3 món ở Huế"}]', '            {"role": "user", "content": "Suggest 3 dishes in Hue"}]', 'code'],
          ['resp = client.chat.completions.create(model=DEPLOYMENT, messages=messages)', 'resp = client.chat.completions.create(model=DEPLOYMENT, messages=messages)', 'code'],
        ],
      },
      stats: [[['2', '2'], 'acc']],
    },
    {
      short: ['Nhận', 'Receive'],
      kind: 'fix',
      title: ['Đọc câu trả lời', 'Read the reply'],
      body: [['Câu trả lời nằm ở **choices[0].message.content**; kèm theo là **usage** — số token vào và ra, dùng để tính tiền.', 'The reply is in **choices[0].message.content**; alongside it is **usage** — input and output tokens, which you pay for.']],
      focus: ['code'],
      packets: [
        { e: 'dep>proj', t: ['bún bò, cơm hến, bánh khoái', 'bun bo, com hen, banh khoai'], tone: 'ok' },
        { e: 'proj>code', t: ['choices[0].message.content', 'choices[0].message.content'], tone: 'ok' },
      ],
      card: {
        cap: ['app.py', 'app.py'],
        lines: [['print(resp.choices[0].message.content)', 'print(resp.choices[0].message.content)', 'code']],
      },
      goal: 3,
    },
    {
      short: ['Lịch sử', 'History'],
      kind: 'problem',
      title: ['Mô hình không nhớ — app phải nhớ hộ', 'The model forgets — the app must remember'],
      body: [
        ['Mỗi lần gọi là **độc lập** (stateless): mô hình không nhớ câu trước. Hỏi tiếp “món nào cay nhất?” mà không gửi lại lịch sử, nó không biết “món” nào.', 'Every call is **independent** (stateless): the model doesn’t remember the last turn. Ask “which is spiciest?” without the history and it has no idea which dishes.'],
        ['Cách làm: thêm câu trả lời (role **assistant**) và câu hỏi mới vào **messages**, rồi gửi lại cả danh sách.', 'The fix: append the reply (role **assistant**) and the new question to **messages**, then send the whole list again.'],
      ],
      focus: ['hist'],
      packets: [{ e: 'code>hist', t: ['+ assistant, + user', '+ assistant, + user'], tone: 'acc' }],
      stats: [[['4', '4'], 'acc']],
    },
    {
      short: ['Vòng lặp', 'Loop'],
      title: ['Vòng lặp chat', 'The chat loop'],
      body: [['Ghép lại thành vòng lặp: đọc câu hỏi → thêm vào messages → gọi mô hình → in và lưu câu trả lời → lặp lại.', 'Put it in a loop: read a question → add it to messages → call the model → print and store the reply → repeat.']],
      focus: ['code', 'hist'],
      card: {
        cap: ['app.py — VÒNG LẶP', 'app.py — THE LOOP'],
        lines: [
          ['while (q := input("Bạn: ")) != "thoát":', 'while (q := input("You: ")) != "quit":', 'code'],
          ['    messages.append({"role": "user", "content": q})', '    messages.append({"role": "user", "content": q})', 'code'],
          ['    a = client.chat.completions.create(model=DEPLOYMENT, messages=messages)', '    a = client.chat.completions.create(model=DEPLOYMENT, messages=messages)', 'code'],
          ['    messages.append({"role": "assistant", "content": a.choices[0].message.content})', '    messages.append({"role": "assistant", "content": a.choices[0].message.content})', 'code'],
        ],
      },
      stats: [[['6, 8, 10 …', '6, 8, 10 …'], 'acc']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Thứ tự: **cài gói → az login / DefaultAzureCredential → AIProjectClient(project endpoint) → get_openai_client() → gọi bằng tên deployment với messages → đọc choices[0].message.content → nối lịch sử**.', 'The order: **install → az login / DefaultAzureCredential → AIProjectClient(project endpoint) → get_openai_client() → call by deployment name with messages → read choices[0].message.content → append history**.'],
        ['Các role trong messages: **system** (luật chơi), **user** (người dùng), **assistant** (câu trả lời trước của mô hình).', 'Roles in messages: **system** (the rules), **user** (the person), **assistant** (the model’s earlier replies).'],
      ],
    },
  ],
};

/* ============================================================================ AGENT CLIENT */
const AGENTCLIENT: LessonBody = {
  goals: [
    ['Tạo và thử agent trên Foundry portal', 'Create and test an agent in the Foundry portal'],
    ['Client app kết nối project', 'The client app connects to the project'],
    ['Conversation, tin nhắn, chạy agent', 'Conversations, messages, running the agent'],
    ['Hỏi tiếp trong cùng conversation', 'Follow-ups in the same conversation'],
  ],
  stats: [['TIN NHẮN TRONG CONVERSATION', 'MESSAGES IN CONVERSATION']],
  nodes: [
    { id: 'portal', x: 110, y: 45, w: 200, label: ['Foundry portal', 'Foundry portal'], sub: ['tạo + thử agent', 'create + test agent'], icon: 'cloud' },
    { id: 'agent', x: 380, y: 45, w: 220, label: ['Agent', 'Agent'], sub: ['model + instructions + tools', 'model + instructions + tools'], icon: 'robot' },
    { id: 'app', x: 110, y: 205, w: 190, label: ['Client app', 'Client app'], sub: ['Python', 'Python'], icon: 'app', at: 2 },
    { id: 'conv', x: 380, y: 205, w: 220, label: ['Conversation', 'Conversation'], sub: ['thread: lưu các tin nhắn', 'thread: keeps the messages'], icon: 'db', at: 3 },
    { id: 'tool', x: 640, y: 125, w: 180, label: ['Tools', 'Tools'], sub: ['chạy phía dịch vụ', 'run by the service'], icon: 'tool', at: 4 },
  ],
  edges: [
    { from: 'portal', to: 'agent' },
    { from: 'app', to: 'conv' },
    { from: 'conv', to: 'agent' },
    { from: 'agent', to: 'tool' },
  ],
  steps: [
    {
      short: ['Tạo', 'Create'],
      title: ['Tạo agent trên Foundry portal', 'Create the agent in the Foundry portal'],
      body: [
        ['Trong project, tạo agent: đặt **tên**, chọn **deployment** mô hình, viết **instructions**, gắn **tools** (Foundry IQ, code interpreter, hàm…).', 'In the project, create an agent: give it a **name**, pick a model **deployment**, write **instructions**, attach **tools** (Foundry IQ, code interpreter, functions…).'],
      ],
      focus: ['agent'],
      packets: [{ e: 'portal>agent', t: ['tên: support-agent', 'name: support-agent'], tone: 'acc' }],
      stats: [[['—', '—']]],
    },
    {
      short: ['Thử', 'Test'],
      title: ['Thử trong playground của agent', 'Test it in the agent playground'],
      body: [['Chat thử ngay trên portal, xem agent gọi tool nào, chỉnh instructions tới khi ổn. Agent được lưu trong project — app nào có quyền cũng gọi được theo tên.', 'Chat with it right in the portal, watch which tools it calls, tweak the instructions until it behaves. The agent is saved in the project — any app with access can call it by name.']],
      focus: ['agent'],
      tags: [{ n: 'agent', t: ['thử: “Đơn #123 tới đâu rồi?”', 'test: “Where is order #123?”'], tone: 'ok', pos: 'b' }],
      goal: 1,
    },
    {
      short: ['Kết nối', 'Connect'],
      title: ['Client app kết nối project', 'The client app connects to the project'],
      body: [
        ['Giống chat client: **AIProjectClient** + project endpoint + **DefaultAzureCredential**. Sau đó tham chiếu agent theo **tên**.', 'Like the chat client: **AIProjectClient** + project endpoint + **DefaultAzureCredential**. Then refer to the agent by **name**.'],
        ['Code dưới đây là **minh hoạ**; tên hàm khác nhau giữa các phiên bản SDK (bản cũ dùng thread / run, bản mới dùng conversation / response) — xem lab.', 'The code below is **a sketch**; names differ across SDK versions (older: thread / run, newer: conversation / response) — see the lab.'],
      ],
      focus: ['app'],
      card: {
        cap: ['client.py (MINH HOẠ)', 'client.py (SKETCH)'],
        lines: [
          ['project = AIProjectClient(endpoint=PROJECT_ENDPOINT, credential=DefaultAzureCredential())', 'project = AIProjectClient(endpoint=PROJECT_ENDPOINT, credential=DefaultAzureCredential())', 'code'],
          ['client = project.get_openai_client()', 'client = project.get_openai_client()', 'code'],
        ],
      },
      goal: 2,
    },
    {
      short: ['Conversation', 'Conversation'],
      title: ['Tạo một conversation', 'Create a conversation'],
      body: [['**Conversation** (bản cũ gọi là **thread**) lưu toàn bộ tin nhắn của một phiên trò chuyện **phía dịch vụ** — khác chat client, nơi app phải tự gửi lại lịch sử.', 'A **conversation** (older SDKs: a **thread**) stores every message of one chat **on the service side** — unlike the chat client, where the app resends the history.']],
      focus: ['conv'],
      packets: [{ e: 'app>conv', t: ['tạo conversation', 'create conversation'] }],
      card: {
        cap: ['client.py (MINH HOẠ)', 'client.py (SKETCH)'],
        lines: [['conv = client.conversations.create()', 'conv = client.conversations.create()', 'code']],
      },
      stats: [[['0', '0']]],
    },
    {
      short: ['Chạy', 'Run'],
      title: ['Gửi tin nhắn và cho agent xử lý', 'Send a message and let the agent work'],
      body: [
        ['App thêm câu hỏi vào conversation và yêu cầu **agent** trả lời. Agent tự quyết gọi tool; tool dựng sẵn (Foundry IQ, code interpreter…) chạy **phía dịch vụ**.', 'The app adds the question to the conversation and asks the **agent** to respond. The agent decides which tools to call; built-in tools (Foundry IQ, code interpreter…) run **on the service**.'],
        ['Riêng **function tool** do bạn viết thì app nhận yêu cầu gọi hàm, tự chạy, rồi gửi kết quả lại.', 'For **function tools** you wrote, the app receives the call request, runs it and sends the result back.'],
      ],
      focus: ['agent', 'tool'],
      packets: [
        { e: 'app>conv', t: ['“Đơn #123 tới đâu rồi?”', '“Where is order #123?”'] },
        { e: 'conv>agent', t: ['chạy agent', 'run the agent'] },
        { e: 'agent>tool', t: ['get_order(123)', 'get_order(123)'], tone: 'acc' },
      ],
      card: {
        cap: ['client.py (MINH HOẠ)', 'client.py (SKETCH)'],
        lines: [
          ['resp = client.responses.create(conversation=conv.id, input="Đơn #123 tới đâu rồi?",', 'resp = client.responses.create(conversation=conv.id, input="Where is order #123?",', 'code'],
          ['    extra_body={"agent": {"name": "support-agent", "type": "agent_reference"}})', '    extra_body={"agent": {"name": "support-agent", "type": "agent_reference"}})', 'code'],
        ],
      },
      stats: [[['1', '1'], 'acc']],
      goal: 3,
    },
    {
      short: ['Trả lời', 'Reply'],
      kind: 'fix',
      title: ['Đọc câu trả lời', 'Read the reply'],
      body: [['Kết quả tool quay về agent, agent viết câu trả lời; app đọc phần văn bản đầu ra và hiện cho người dùng.', 'The tool result goes back to the agent, which writes the answer; the app reads the output text and shows it.']],
      focus: ['app'],
      packets: [
        { e: 'tool>agent', t: ['đang giao, mai tới', 'out for delivery, tomorrow'], tone: 'ok' },
        { e: 'agent>conv', t: ['câu trả lời', 'reply'], tone: 'ok' },
        { e: 'conv>app', t: ['“Đơn đang giao, mai tới”', '“Out for delivery, arrives tomorrow”'], tone: 'ok' },
      ],
      card: {
        cap: ['client.py (MINH HOẠ)', 'client.py (SKETCH)'],
        lines: [['print(resp.output_text)', 'print(resp.output_text)', 'code']],
      },
      stats: [[['2', '2'], 'acc']],
    },
    {
      short: ['Hỏi tiếp', 'Follow up'],
      title: ['Hỏi tiếp trong cùng conversation', 'Follow up in the same conversation'],
      body: [['Câu tiếp theo “Đổi địa chỉ được không?” gửi vào **cùng conversation**, nên agent hiểu là nói về đơn #123. Xong việc, có thể xoá conversation để dọn dữ liệu.', 'The next question, “Can I change the address?”, goes into **the same conversation**, so the agent knows it means order #123. When done, you can delete the conversation to clean up.']],
      focus: ['conv'],
      packets: [
        { e: 'app>conv', t: ['“Đổi địa chỉ được không?”', '“Can I change the address?”'] },
        { e: 'conv>agent', t: ['+ ngữ cảnh đơn #123', '+ context: order #123'], tone: 'acc' },
      ],
      stats: [[['4', '4'], 'acc']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Trên portal: **tạo agent (model + instructions + tools) → thử trong playground**. Trong app: **kết nối project → tạo conversation → gửi tin nhắn, chạy agent → đọc kết quả → hỏi tiếp cùng conversation**.', 'In the portal: **create the agent (model + instructions + tools) → test in the playground**. In the app: **connect to the project → create a conversation → send a message and run the agent → read the output → follow up in the same conversation**.'],
        ['Chat client tự giữ lịch sử; client của agent để **dịch vụ giữ lịch sử** trong conversation / thread.', 'A chat client keeps its own history; an agent client lets **the service keep it** in the conversation / thread.'],
      ],
    },
  ],
};

/* ============================================================================ VOICE */
const VOICE: LessonBody = {
  goals: [
    ['Cách nối 3 dịch vụ: STT → LLM → TTS', 'The 3-service chain: STT → LLM → TTS'],
    ['Mô hình đa phương thức nghe trực tiếp', 'A multimodal model that listens directly'],
    ['Realtime và voice agent', 'Realtime and voice agents'],
    ['Chọn cách nào cho tình huống nào', 'Which approach fits which case'],
  ],
  stats: [['SỐ BƯỚC XỬ LÝ', 'PROCESSING HOPS'], ['ĐỘ TRỄ', 'LATENCY']],
  nodes: [
    { id: 'mic', x: 78, y: 150, w: 132, label: ['Người dùng', 'User'], icon: 'mic' },
    { id: 'stt', x: 262, y: 55, w: 160, label: ['Speech-to-text', 'Speech-to-text'], icon: 'text', at: 1 },
    { id: 'llm', x: 442, y: 55, w: 160, label: ['Mô hình chữ', 'Text model'], icon: 'model', at: 1 },
    { id: 'tts', x: 622, y: 55, w: 160, label: ['Text-to-speech', 'Text-to-speech'], icon: 'speaker', at: 1 },
    { id: 'mm', x: 442, y: 245, w: 230, label: ['Mô hình đa phương thức', 'Multimodal model'], sub: ['nghe và nói trực tiếp', 'hears and speaks directly'], icon: 'wave', at: 2 },
    { id: 'out', x: 690, y: 160, w: 124, label: ['Trả lời', 'Reply'], sub: ['bằng giọng', 'spoken'], icon: 'speaker' },
  ],
  edges: [
    { from: 'mic', to: 'stt' },
    { from: 'stt', to: 'llm' },
    { from: 'llm', to: 'tts' },
    { from: 'tts', to: 'out' },
    { from: 'mic', to: 'mm' },
    { from: 'mm', to: 'out' },
  ],
  steps: [
    {
      short: ['Mục tiêu', 'Goal'],
      kind: 'idea',
      title: ['Hỏi bằng lời, nghe trả lời bằng lời', 'Ask out loud, hear the answer'],
      body: [['Một trợ lý giọng nói cần: nghe câu hỏi, hiểu, trả lời bằng giọng. Có **hai cách** dựng, và AI-901 hỏi cách dùng **mô hình đa phương thức**.', 'A voice assistant must hear the question, understand it and answer aloud. There are **two ways** to build it, and AI-901 asks about using a **multimodal model**.']],
      focus: ['mic', 'out'],
      stats: [[['—', '—']], [['—', '—']]],
    },
    {
      short: ['3 dịch vụ', '3 services'],
      title: ['Cách 1: nối ba dịch vụ', 'Way 1: chain three services'],
      body: [
        ['**Speech-to-text** ra chữ → **mô hình chữ** viết câu trả lời → **text-to-speech** đọc to.', '**Speech-to-text** gives text → a **text model** writes the answer → **text-to-speech** reads it aloud.'],
        ['Ưu: chọn từng phần (giọng riêng, từ chuyên ngành). Nhược: nhiều bước nên **chậm hơn**, và **mất ngữ điệu** — giọng bực hay vui đều thành chữ như nhau.', 'Pros: tune each part (custom voice, jargon). Cons: more hops so **slower**, and **tone is lost** — angry or happy, it becomes the same text.'],
      ],
      focus: ['stt', 'llm', 'tts'],
      packets: [
        { e: 'mic>stt', t: ['lời nói', 'speech'] },
        { e: 'stt>llm', t: ['chữ', 'text'] },
        { e: 'llm>tts', t: ['câu trả lời', 'answer'] },
        { e: 'tts>out', t: ['giọng đọc', 'voice'], tone: 'ok' },
      ],
      stats: [[['3', '3'], 'warn'], [['cao hơn', 'higher'], 'warn']],
      goal: 1,
    },
    {
      short: ['Đa phương thức', 'Multimodal'],
      kind: 'fix',
      title: ['Cách 2: mô hình nghe và nói trực tiếp', 'Way 2: one model hears and speaks'],
      body: [
        ['Mô hình **đa phương thức** nhận **âm thanh** trực tiếp trong prompt và có thể trả lời bằng chữ hoặc **âm thanh** (ví dụ các mô hình audio / realtime trong Foundry).', 'A **multimodal** model takes **audio** directly in the prompt and can reply in text or **audio** (e.g. the audio / realtime models in Foundry).'],
        ['Ít bước hơn nên **nhanh hơn**, và hiểu cả **ngữ điệu**.', 'Fewer hops means **faster**, and it picks up **tone of voice**.'],
      ],
      focus: ['mm'],
      packets: [
        { e: 'mic>mm', t: ['âm thanh', 'audio'] },
        { e: 'mm>out', t: ['âm thanh', 'audio'], tone: 'ok' },
      ],
      stats: [[['1', '1'], 'ok'], [['thấp hơn', 'lower'], 'ok']],
      goal: 2,
    },
    {
      short: ['Prompt âm thanh', 'Audio prompt'],
      title: ['Đưa âm thanh vào prompt', 'Put audio in the prompt'],
      body: [['Giống đưa ảnh vào prompt: nội dung tin nhắn user gồm một phần chữ và một phần **âm thanh** (mã hoá base64). Code là **minh hoạ**.', 'Like images in prompts: the user message has a text part and an **audio** part (base64-encoded). The code is **a sketch**.']],
      focus: ['mm'],
      card: {
        cap: ['PROMPT KÈM ÂM THANH (MINH HOẠ)', 'A PROMPT WITH AUDIO (SKETCH)'],
        lines: [
          ['{"role": "user", "content": [', '{"role": "user", "content": [', 'code'],
          ['  {"type": "text", "text": "Trả lời câu hỏi trong đoạn ghi âm"},', '  {"type": "text", "text": "Answer the question in this recording"},', 'code'],
          ['  {"type": "input_audio", "input_audio": {"data": "<base64>", "format": "wav"}}]}', '  {"type": "input_audio", "input_audio": {"data": "<base64>", "format": "wav"}}]}', 'code'],
        ],
      },
    },
    {
      short: ['Realtime', 'Realtime'],
      title: ['Hội thoại liên tục: realtime và voice agent', 'Live conversation: realtime and voice agents'],
      body: [
        ['Muốn nói chuyện qua lại tự nhiên, **ngắt lời được**, độ trễ thấp → dùng API **realtime** (kết nối liên tục qua WebSocket / WebRTC).', 'For natural back-and-forth talk you can **interrupt**, with low latency → use a **realtime** API (a persistent WebSocket / WebRTC connection).'],
        ['**Voice agent** trong Foundry Agent Service đã GA (Ignite 2026): agent nghe, nói và vẫn dùng tools như agent chữ.', '**Voice agents** in Foundry Agent Service are GA (Ignite 2026): the agent listens, speaks and still uses tools like a text agent.'],
      ],
      focus: ['mm'],
      tags: [{ n: 'mm', t: ['ngắt lời giữa chừng: được', 'interrupt mid-sentence: yes'], tone: 'ok', pos: 't' }],
      goal: 3,
    },
    {
      short: ['Chọn', 'Choose'],
      title: ['Khi nào chọn cách nào', 'When to pick which'],
      body: [['Không có cách nào luôn thắng — chọn theo yêu cầu.', 'Neither always wins — pick by the requirement.']],
      focus: ['stt', 'mm'],
      card: {
        cap: ['YÊU CẦU → CÁCH', 'REQUIREMENT → APPROACH'],
        lines: [
          ['chỉ cần phụ đề / biên bản → Speech-to-text (Azure Speech)', 'just captions / transcripts → Speech-to-text (Azure Speech)', 'code'],
          ['giọng thương hiệu riêng, từ chuyên ngành → chuỗi STT → LLM → TTS', 'brand voice, heavy jargon → the STT → LLM → TTS chain', 'code'],
          ['trả lời câu hỏi nói, hiểu ngữ điệu → mô hình đa phương thức', 'answer spoken questions, understand tone → multimodal model', 'code'],
          ['trò chuyện liên tục, ngắt lời, độ trễ thấp → realtime / voice agent', 'live talk, interruptions, low latency → realtime / voice agent', 'code'],
        ],
      },
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['AI-901: “Respond to spoken prompts by using a deployed multimodal model” → đưa **âm thanh vào prompt** của mô hình đa phương thức đã triển khai.', 'AI-901: “Respond to spoken prompts by using a deployed multimodal model” → put **audio in the prompt** of a deployed multimodal model.'],
        ['“Build a lightweight application by using Azure Speech” → xem bài “Ứng dụng nhỏ gọi Foundry Tools”.', '“Build a lightweight application by using Azure Speech” → see the “Small apps that call Foundry Tools” lesson.'],
      ],
    },
  ],
};

/* ============================================================================ SMALL APPS WITH FOUNDRY TOOLS */
const TOOLSAPP: LessonBody = {
  goals: [
    ['Khuôn chung: endpoint → client → gọi → JSON', 'The common pattern: endpoint → client → call → JSON'],
    ['Ứng dụng phân tích văn bản', 'A text-analysis app'],
    ['Ứng dụng giọng nói: nghe và đọc', 'A speech app: listen and speak'],
    ['Thị giác, Content Understanding và lỗi thường gặp', 'Vision, Content Understanding and common errors'],
  ],
  stats: [['DỊCH VỤ ĐÃ GỌI', 'SERVICES CALLED']],
  nodes: [
    { id: 'cfg', x: 100, y: 45, w: 190, label: ['Endpoint + xác thực', 'Endpoint + auth'], sub: ['key hoặc Entra ID', 'key or Entra ID'], icon: 'key' },
    { id: 'app', x: 100, y: 150, w: 190, label: ['Ứng dụng nhỏ', 'Small app'], sub: ['Python', 'Python'], icon: 'app' },
    { id: 'client', x: 335, y: 150, w: 190, label: ['Client SDK', 'SDK client'], sub: ['mỗi dịch vụ một client', 'one client per service'], icon: 'box' },
    { id: 'lang', x: 640, y: 35, w: 230, label: ['Azure Language', 'Azure Language'], sub: ['TextAnalyticsClient', 'TextAnalyticsClient'], icon: 'text', at: 1 },
    { id: 'speech', x: 640, y: 110, w: 230, label: ['Azure Speech', 'Azure Speech'], sub: ['SpeechRecognizer / Synthesizer', 'SpeechRecognizer / Synthesizer'], icon: 'mic', at: 2 },
    { id: 'vision', x: 640, y: 185, w: 230, label: ['Azure Vision', 'Azure Vision'], sub: ['ImageAnalysisClient', 'ImageAnalysisClient'], icon: 'eye', at: 4 },
    { id: 'cu', x: 640, y: 260, w: 230, label: ['Content Understanding', 'Content Understanding'], sub: ['REST: analyze', 'REST: analyze'], icon: 'doc', at: 5 },
  ],
  edges: [
    { from: 'cfg', to: 'app' },
    { from: 'app', to: 'client' },
    { from: 'client', to: 'lang' },
    { from: 'client', to: 'speech' },
    { from: 'client', to: 'vision' },
    { from: 'client', to: 'cu' },
  ],
  steps: [
    {
      short: ['Khuôn chung', 'Pattern'],
      kind: 'idea',
      title: ['Mọi ứng dụng nhỏ đều cùng một khuôn', 'Every small app follows one pattern'],
      body: [
        ['AI-901 yêu cầu viết ứng dụng nhỏ có phân tích văn bản, giọng nói, thị giác, trích xuất thông tin. Tất cả theo **cùng 5 bước**.', 'AI-901 asks for small apps with text analysis, speech, vision and information extraction. All follow **the same 5 steps**.'],
        ['Code trong bài là **minh hoạ** — xem lab để có mã chuẩn.', 'The code here is **a sketch** — see the labs for exact code.'],
      ],
      focus: ['app', 'client'],
      packets: [
        { e: 'cfg>app', t: ['endpoint + key', 'endpoint + key'] },
        { e: 'app>client', t: ['tạo client', 'create client'] },
      ],
      card: {
        cap: ['5 BƯỚC', '5 STEPS'],
        lines: [
          ['1 cài gói SDK → 2 lấy endpoint + key (hoặc Entra ID) → 3 tạo client', '1 install the SDK → 2 get endpoint + key (or Entra ID) → 3 create a client', 'code'],
          ['4 gọi hàm phân tích → 5 đọc kết quả JSON', '4 call the analysis method → 5 read the JSON result', 'code'],
        ],
      },
      stats: [[['0 / 4', '0 / 4']]],
      goal: 1,
    },
    {
      short: ['Văn bản', 'Text'],
      title: ['Ứng dụng phân tích văn bản', 'A text-analysis app'],
      body: [['Gói **azure-ai-textanalytics**: tạo **TextAnalyticsClient**, gọi analyze_sentiment, recognize_entities, extract_key_phrases… cho một danh sách văn bản.', 'Package **azure-ai-textanalytics**: create a **TextAnalyticsClient** and call analyze_sentiment, recognize_entities, extract_key_phrases… on a list of texts.']],
      focus: ['lang'],
      packets: [
        { e: 'client>lang', t: ['analyze_sentiment([…])', 'analyze_sentiment([…])'] },
        { e: 'lang>client', t: ['positive 0.93', 'positive 0.93'], tone: 'ok' },
      ],
      card: {
        cap: ['text_app.py (MINH HOẠ)', 'text_app.py (SKETCH)'],
        lines: [
          ['client = TextAnalyticsClient(endpoint=ENDPOINT, credential=AzureKeyCredential(KEY))', 'client = TextAnalyticsClient(endpoint=ENDPOINT, credential=AzureKeyCredential(KEY))', 'code'],
          ['doc = client.analyze_sentiment(["Phục vụ rất nhanh!"])[0]', 'doc = client.analyze_sentiment(["Super fast service!"])[0]', 'code'],
          ['print(doc.sentiment, doc.confidence_scores.positive)   # positive 0.93', 'print(doc.sentiment, doc.confidence_scores.positive)   # positive 0.93', 'code'],
        ],
      },
      stats: [[['1 / 4', '1 / 4'], 'acc']],
      goal: 2,
    },
    {
      short: ['Nghe', 'Listen'],
      title: ['Ứng dụng giọng nói: nghe', 'A speech app: listening'],
      body: [['Gói **azure-cognitiveservices-speech**: tạo **SpeechConfig** (key + vùng, hoặc endpoint), rồi **SpeechRecognizer** để nghe từ micro và trả chữ.', 'Package **azure-cognitiveservices-speech**: create a **SpeechConfig** (key + region, or endpoint), then a **SpeechRecognizer** to listen from the mic and return text.']],
      focus: ['speech'],
      packets: [
        { e: 'client>speech', t: ['recognize_once()', 'recognize_once()'] },
        { e: 'speech>client', t: ['“Mấy giờ rồi?”', '“What time is it?”'], tone: 'ok' },
      ],
      card: {
        cap: ['speech_app.py (MINH HOẠ)', 'speech_app.py (SKETCH)'],
        lines: [
          ['cfg = speechsdk.SpeechConfig(subscription=KEY, region="southeastasia")', 'cfg = speechsdk.SpeechConfig(subscription=KEY, region="southeastasia")', 'code'],
          ['cfg.speech_recognition_language = "vi-VN"', 'cfg.speech_recognition_language = "en-US"', 'code'],
          ['print(speechsdk.SpeechRecognizer(speech_config=cfg).recognize_once().text)', 'print(speechsdk.SpeechRecognizer(speech_config=cfg).recognize_once().text)', 'code'],
        ],
      },
      stats: [[['2 / 4', '2 / 4'], 'acc']],
    },
    {
      short: ['Đọc to', 'Speak'],
      title: ['Ứng dụng giọng nói: đọc to', 'A speech app: speaking'],
      body: [['Cùng SpeechConfig, đặt **giọng neural** rồi dùng **SpeechSynthesizer** để đọc văn bản ra loa.', 'With the same SpeechConfig, set a **neural voice** and use a **SpeechSynthesizer** to read text through the speaker.']],
      focus: ['speech'],
      packets: [
        { e: 'client>speech', t: ['speak_text_async(…)', 'speak_text_async(…)'] },
        { e: 'speech>client', t: ['đã phát âm thanh', 'audio played'], tone: 'ok' },
      ],
      card: {
        cap: ['speech_app.py (MINH HOẠ)', 'speech_app.py (SKETCH)'],
        lines: [
          ['cfg.speech_synthesis_voice_name = "vi-VN-HoaiMyNeural"', 'cfg.speech_synthesis_voice_name = "en-US-AvaNeural"', 'code'],
          ['speechsdk.SpeechSynthesizer(speech_config=cfg).speak_text_async("Bây giờ là 9 giờ").get()', 'speechsdk.SpeechSynthesizer(speech_config=cfg).speak_text_async("It is nine o’clock").get()', 'code'],
        ],
      },
      goal: 3,
    },
    {
      short: ['Thị giác', 'Vision'],
      title: ['Ứng dụng thị giác', 'A vision app'],
      body: [
        ['Gói **azure-ai-vision-imageanalysis**: **ImageAnalysisClient**.analyze với các tính năng cần lấy (caption, chữ, thẻ…).', 'Package **azure-ai-vision-imageanalysis**: **ImageAnalysisClient**.analyze with the features you want (caption, text, tags…).'],
        ['Image Analysis 4.0 sẽ ngừng 25/09/2028; với AI-901 có thể làm việc này bằng **mô hình đa phương thức** (xem bài thị giác máy tính).', 'Image Analysis 4.0 retires on 25 Sep 2028; for AI-901 you can also do this with a **multimodal model** (see the computer vision lesson).'],
      ],
      focus: ['vision'],
      packets: [
        { e: 'client>vision', t: ['analyze(CAPTION, READ)', 'analyze(CAPTION, READ)'] },
        { e: 'vision>client', t: ['“một quán cà phê đông khách”', '“a busy coffee shop”'], tone: 'ok' },
      ],
      card: {
        cap: ['vision_app.py (MINH HOẠ)', 'vision_app.py (SKETCH)'],
        lines: [
          ['client = ImageAnalysisClient(endpoint=ENDPOINT, credential=AzureKeyCredential(KEY))', 'client = ImageAnalysisClient(endpoint=ENDPOINT, credential=AzureKeyCredential(KEY))', 'code'],
          ['r = client.analyze(image_data=data, visual_features=[VisualFeatures.CAPTION, VisualFeatures.READ])', 'r = client.analyze(image_data=data, visual_features=[VisualFeatures.CAPTION, VisualFeatures.READ])', 'code'],
          ['print(r.caption.text)', 'print(r.caption.text)', 'code'],
        ],
      },
      stats: [[['3 / 4', '3 / 4'], 'acc']],
    },
    {
      short: ['Trích xuất', 'Extract'],
      title: ['Ứng dụng trích xuất với Content Understanding', 'An extraction app with Content Understanding'],
      body: [
        ['Gọi REST **analyze** trên một **analyzer** (dựng sẵn hoặc tự tạo). Việc này **bất đồng bộ**: dịch vụ trả **202** kèm địa chỉ theo dõi (**Operation-Location**); app hỏi lại tới khi trạng thái **Succeeded**, rồi đọc các trường trong JSON.', 'Call the REST **analyze** operation on an **analyzer** (prebuilt or your own). It is **asynchronous**: the service returns **202** with a tracking URL (**Operation-Location**); the app polls until the status is **Succeeded**, then reads the fields from the JSON.'],
      ],
      focus: ['cu'],
      packets: [
        { e: 'client>cu', t: ['POST …/analyzers/{id}:analyze', 'POST …/analyzers/{id}:analyze'] },
        { e: 'cu>client', t: ['202 + Operation-Location', '202 + Operation-Location'], tone: 'warn' },
        { e: 'client>cu', t: ['GET … (chờ Succeeded)', 'GET … (until Succeeded)'] },
        { e: 'cu>client', t: ['JSON: các trường', 'JSON: fields'], tone: 'ok' },
      ],
      stats: [[['4 / 4', '4 / 4'], 'ok']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi — và lỗi hay gặp', 'For the exam — and common errors'],
      body: [['Lỗi thường gặp khi gọi dịch vụ: **401** — sai key hoặc thiếu quyền; **404** — sai endpoint hay sai vùng; **429** — vượt hạn mức, chờ rồi thử lại.', 'Common errors: **401** — wrong key or missing permission; **404** — wrong endpoint or region; **429** — over the rate limit, wait and retry.']],
      card: {
        cap: ['DỊCH VỤ → GÓI / CLIENT', 'SERVICE → PACKAGE / CLIENT'],
        lines: [
          ['Azure Language → azure-ai-textanalytics · TextAnalyticsClient', 'Azure Language → azure-ai-textanalytics · TextAnalyticsClient', 'code'],
          ['Azure Speech → azure-cognitiveservices-speech · SpeechRecognizer, SpeechSynthesizer', 'Azure Speech → azure-cognitiveservices-speech · SpeechRecognizer, SpeechSynthesizer', 'code'],
          ['Azure Vision → azure-ai-vision-imageanalysis · ImageAnalysisClient', 'Azure Vision → azure-ai-vision-imageanalysis · ImageAnalysisClient', 'code'],
          ['Content Understanding → REST analyze trên analyzer, bất đồng bộ', 'Content Understanding → REST analyze on an analyzer, asynchronous', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ CONTENT UNDERSTANDING: AUDIO + VIDEO */
const CUAV: LessonBody = {
  goals: [
    ['Analyzer và schema trường', 'Analyzers and field schemas'],
    ['Âm thanh: bản ghi, người nói, trường', 'Audio: transcript, speakers, fields'],
    ['Video: chia đoạn, khung hình chính', 'Video: segments and key frames'],
    ['Ứng dụng gọi bất đồng bộ', 'An app that calls asynchronously'],
  ],
  stats: [['ĐẦU VÀO', 'INPUT'], ['TRƯỜNG LẤY ĐƯỢC', 'FIELDS EXTRACTED']],
  nodes: [
    { id: 'call', x: 95, y: 60, w: 176, label: ['Ghi âm cuộc gọi', 'Call recording'], sub: ['.wav, 8 phút', '.wav, 8 minutes'], icon: 'mic' },
    { id: 'vid', x: 95, y: 240, w: 176, label: ['Video', 'Video'], sub: ['quảng cáo 2 phút', '2-minute ad'], icon: 'image', at: 4 },
    { id: 'cu', x: 335, y: 150, w: 210, label: ['Content Understanding', 'Content Understanding'], sub: ['analyzer', 'analyzer'], icon: 'spark' },
    { id: 'schema', x: 335, y: 45, w: 210, label: ['Schema trường', 'Field schema'], sub: ['tóm tắt, cảm xúc, ý định', 'summary, sentiment, intent'], icon: 'tag', at: 1 },
    { id: 'out', x: 590, y: 150, w: 186, label: ['Kết quả JSON', 'JSON result'], sub: ['bản ghi + các trường', 'transcript + fields'], icon: 'db', at: 2 },
    { id: 'app', x: 590, y: 258, w: 186, label: ['Ứng dụng', 'App'], sub: ['gọi API, chờ kết quả', 'calls the API, polls'], icon: 'app', at: 6 },
  ],
  edges: [
    { from: 'call', to: 'cu' },
    { from: 'vid', to: 'cu' },
    { from: 'schema', to: 'cu', dash: true },
    { from: 'cu', to: 'out' },
    { from: 'app', to: 'cu' },
    { from: 'out', to: 'app' },
  ],
  steps: [
    {
      short: ['Vấn đề', 'Problem'],
      kind: 'problem',
      title: ['Hàng nghìn giờ ghi âm và video', 'Thousands of hours of audio and video'],
      body: [['Tổng đài ghi âm mọi cuộc gọi, phòng marketing có hàng trăm video. Không ai nghe hay xem hết được, nhưng ai cũng muốn biết: khách phàn nàn gì, muốn gì, video nói gì.', 'The call centre records every call, marketing has hundreds of videos. Nobody can listen or watch them all, yet everyone wants to know: what customers complain about, what they want, what each video says.']],
      focus: ['call'],
      stats: [[['âm thanh', 'audio']], [['0', '0']]],
    },
    {
      short: ['Analyzer', 'Analyzer'],
      title: ['Analyzer: nói rõ muốn lấy gì', 'The analyzer: say what you want'],
      body: [
        ['**Analyzer** là cấu hình: loại nội dung + **danh sách trường** muốn lấy. Có analyzer **dựng sẵn** (cho tài liệu, cuộc gọi, video…) hoặc tự tạo.', 'An **analyzer** is a configuration: the content type + the **fields** you want. There are **prebuilt** analyzers (for documents, calls, video…) or you build your own.'],
        ['Mỗi trường chọn một cách lấy: **extract** (lấy nguyên văn), **classify** (chọn trong danh sách), **generate** (mô hình tạo sinh viết ra, như tóm tắt).', 'Each field picks a method: **extract** (copy it out), **classify** (choose from a list), **generate** (a generative model writes it, like a summary).'],
      ],
      focus: ['schema'],
      packets: [{ e: 'schema>cu', t: ['4 trường', '4 fields'], tone: 'acc' }],
      card: {
        cap: ['SCHEMA TRƯỜNG', 'FIELD SCHEMA'],
        lines: [
          ['summary      generate   tóm tắt cuộc gọi trong 2 câu', 'summary      generate   summarise the call in 2 sentences', 'code'],
          ['sentiment    classify   positive | neutral | negative', 'sentiment    classify   positive | neutral | negative', 'code'],
          ['intent       classify   hỏi giá | khiếu nại | huỷ dịch vụ', 'intent       classify   pricing | complaint | cancel', 'code'],
          ['order_id     extract    mã đơn khách nhắc tới', 'order_id     extract    the order number mentioned', 'code'],
        ],
      },
      goal: 1,
    },
    {
      short: ['Âm thanh', 'Audio'],
      title: ['Âm thanh → bản ghi có người nói', 'Audio → a transcript with speakers'],
      body: [['Dịch vụ chuyển lời nói thành chữ kèm **mốc thời gian** và **tách người nói** (speaker diarization): đâu là nhân viên, đâu là khách.', 'The service transcribes speech with **timestamps** and **speaker diarization**: which lines are the agent, which are the customer.']],
      focus: ['cu', 'out'],
      packets: [
        { e: 'call>cu', t: ['8 phút âm thanh', '8 minutes of audio'] },
        { e: 'cu>out', t: ['bản ghi · 2 người nói', 'transcript · 2 speakers'], tone: 'acc' },
      ],
      card: {
        cap: ['BẢN GHI', 'TRANSCRIPT'],
        lines: [
          ['[00:12] Người nói 1: Contoso xin nghe…', '[00:12] Speaker 1: Contoso, how can I help…', 'code'],
          ['[00:15] Người nói 2: Đơn 4471 giao trễ ba ngày rồi, tôi muốn huỷ.', '[00:15] Speaker 2: Order 4471 is three days late, I want to cancel.', 'code'],
        ],
      },
      stats: [[['âm thanh', 'audio'], 'acc'], [['0', '0']]],
      goal: 2,
    },
    {
      short: ['Trường', 'Fields'],
      kind: 'fix',
      title: ['Điền các trường theo schema', 'Fill the fields from the schema'],
      body: [['Từ bản ghi, analyzer điền từng trường: tóm tắt do mô hình viết, cảm xúc và ý định chọn trong danh sách, mã đơn lấy nguyên văn.', 'From the transcript the analyzer fills each field: the summary is written by the model, sentiment and intent are chosen from lists, the order number is copied out.']],
      focus: ['out'],
      packets: [{ e: 'cu>out', t: ['4 trường', '4 fields'], tone: 'ok' }],
      card: {
        cap: ['KẾT QUẢ', 'RESULT'],
        lines: [
          ['summary: "Khách phàn nàn đơn 4471 giao trễ và yêu cầu huỷ."', 'summary: "Customer complains order 4471 is late and asks to cancel."', 'ok'],
          ['sentiment: negative · intent: huỷ dịch vụ · order_id: "4471"', 'sentiment: negative · intent: cancel · order_id: "4471"', 'ok'],
        ],
      },
      stats: [[['âm thanh', 'audio'], 'acc'], [['4', '4'], 'ok']],
    },
    {
      short: ['Video', 'Video'],
      title: ['Video: chia đoạn, rồi phân tích từng đoạn', 'Video: split into segments, analyse each'],
      body: [['Với video, dịch vụ chia thành **đoạn / cảnh**, chọn **khung hình chính** (keyframe), ghi lời thoại, đọc chữ trên màn hình, mô tả nội dung — rồi điền trường cho **từng đoạn**.', 'For video, the service splits it into **segments / shots**, picks **key frames**, transcribes speech, reads on-screen text, describes the content — then fills the fields **per segment**.']],
      focus: ['vid', 'cu'],
      packets: [{ e: 'vid>cu', t: ['video 2 phút', '2-minute video'] }],
      card: {
        cap: ['CÁC ĐOẠN VIDEO', 'VIDEO SEGMENTS'],
        lines: [
          ['00:00–00:18  cảnh quán cà phê, chữ “Khai trương”, nhạc nền', '00:00–00:18  coffee-shop scene, text “Grand opening”, music', 'code'],
          ['00:18–00:52  người dẫn giới thiệu 3 món mới', '00:18–00:52  host introduces 3 new drinks', 'code'],
          ['00:52–01:10  ưu đãi giảm 20%, logo Contoso', '00:52–01:10  20% off offer, Contoso logo', 'code'],
        ],
      },
      stats: [[['video', 'video'], 'acc'], [['3 đoạn', '3 segments'], 'ok']],
      goal: 3,
    },
    {
      short: ['Kiểm tra', 'Verify'],
      title: ['Truy được nguồn để kiểm tra', 'Trace back to the source'],
      body: [['Kết quả gắn với **vị trí nguồn** — thời điểm trong ghi âm hay video — để người kiểm tra nghe lại đúng đoạn đó. Trường quan trọng (ví dụ ý định “huỷ dịch vụ”) nên có người duyệt trước khi hành động.', 'Results point back to their **source** — a time in the audio or video — so a reviewer can jump to that moment. Important fields (e.g. intent “cancel”) should get a human check before acting.']],
      focus: ['out'],
      tags: [{ n: 'out', t: ['intent ← 00:15 trong ghi âm', 'intent ← 00:15 in the audio'], tone: 'acc', pos: 't' }],
    },
    {
      short: ['Ứng dụng', 'App'],
      title: ['Ứng dụng gọi bất đồng bộ', 'The app calls asynchronously'],
      body: [['App gửi yêu cầu **analyze** cho analyzer, nhận **202 + Operation-Location**, hỏi lại tới khi **Succeeded**, rồi đọc JSON và lưu vào CRM. Phân tích âm thanh, video mất thời gian nên luôn làm theo kiểu này.', 'The app sends **analyze** to the analyzer, gets **202 + Operation-Location**, polls until **Succeeded**, then reads the JSON and stores it in the CRM. Audio and video take time, so it is always done this way.']],
      focus: ['app'],
      packets: [
        { e: 'app>cu', t: ['POST …:analyze', 'POST …:analyze'] },
        { e: 'cu>app', t: ['202 + Operation-Location', '202 + Operation-Location'], tone: 'warn' },
        { e: 'out>app', t: ['JSON khi Succeeded', 'JSON when Succeeded'], tone: 'ok' },
      ],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['AI-901 có 4 mục tiêu về Content Understanding: trích xuất từ tài liệu và biểu mẫu, từ ảnh, từ âm thanh và video, và viết ứng dụng trích xuất. Phần tài liệu xem bài “Trích xuất thông tin”.', 'AI-901 has 4 Content Understanding objectives: extract from documents and forms, from images, from audio and video, and build an extraction app. For documents see the “Information extraction” lesson.']],
      card: {
        cap: ['TÌNH HUỐNG → LỰA CHỌN', 'SCENARIO → CHOICE'],
        lines: [
          ['tóm tắt và phân loại cuộc gọi tổng đài → Content Understanding (âm thanh)', 'summarise and classify call-centre calls → Content Understanding (audio)', 'code'],
          ['chia video thành cảnh, mô tả từng cảnh → Content Understanding (video)', 'split a video into scenes and describe each → Content Understanding (video)', 'code'],
          ['chỉ cần chữ từ ghi âm → Speech-to-text', 'just the words from a recording → Speech-to-text', 'code'],
          ['trường muốn lấy: extract / classify / generate trong analyzer', 'fields to get: extract / classify / generate in an analyzer', 'code'],
        ],
      },
    },
  ],
};

export const BODIES_AI901 = {
  params: PARAMS,
  prompting: PROMPTING,
  imagegen: IMAGEGEN,
  sdkchat: SDKCHAT,
  agentclient: AGENTCLIENT,
  voice: VOICE,
  toolsapp: TOOLSAPP,
  cuav: CUAV,
};
