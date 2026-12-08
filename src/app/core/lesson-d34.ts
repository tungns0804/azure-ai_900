/** Bài hoạt hình phần 3–4: thị giác máy tính, Custom Vision, phân tích văn bản, CLU / hỏi–đáp, giọng nói. */
import type { LessonBody } from './lessons';

/* ============================================================================ VISION */
const VISION: LessonBody = {
  goals: [
    ['Classification: một nhãn cho cả ảnh', 'Classification: one label for the whole image'],
    ['Object detection: hộp bao quanh từng vật', 'Object detection: a box around each object'],
    ['OCR và Face, kèm giới hạn', 'OCR and Face, with their limits'],
    ['Đưa ảnh vào prompt mô hình đa phương thức', 'Images in a multimodal model’s prompt'],
  ],
  stats: [['BÀI TOÁN', 'TASK'], ['KẾT QUẢ', 'OUTPUT']],
  nodes: [
    { id: 'img', x: 82, y: 150, w: 152, label: ['Ảnh đường phố', 'Street photo'], sub: ['camera giao thông', 'traffic camera'], icon: 'image' },
    { id: 'svc', x: 290, y: 150, w: 180, label: ['Azure Vision', 'Azure Vision'], sub: ['in Foundry Tools', 'in Foundry Tools'], icon: 'eye' },
    { id: 'cls', x: 640, y: 35, w: 230, label: ['Phân loại ảnh', 'Image classification'], sub: ['một nhãn cho cả ảnh', 'one label for the whole image'], icon: 'tag', at: 1 },
    { id: 'det', x: 640, y: 110, w: 230, label: ['Phát hiện vật thể', 'Object detection'], sub: ['nhãn + hộp cho từng vật', 'label + box per object'], icon: 'box', at: 2 },
    { id: 'ocr', x: 640, y: 185, w: 230, label: ['OCR', 'OCR'], sub: ['đọc chữ trong ảnh', 'read text in the image'], icon: 'text', at: 3 },
    { id: 'face', x: 640, y: 260, w: 230, label: ['Khuôn mặt', 'Face detection'], sub: ['vị trí + thuộc tính khuôn mặt', 'face position + attributes'], icon: 'face', at: 4 },
  ],
  edges: [
    { from: 'img', to: 'svc' },
    { from: 'svc', to: 'cls' },
    { from: 'svc', to: 'det' },
    { from: 'svc', to: 'ocr' },
    { from: 'svc', to: 'face' },
  ],
  steps: [
    {
      short: ['Ảnh', 'Image'],
      kind: 'idea',
      title: ['Một bức ảnh, nhiều câu hỏi', 'One picture, many questions'],
      body: [
        ['Với máy, ảnh là một lưới số (điểm ảnh). Mô hình học sâu rút đặc trưng từ lưới đó để trả lời câu hỏi.', 'To a computer an image is a grid of numbers (pixels). A deep learning model pulls features from that grid to answer questions.'],
        ['Cùng một ảnh, **câu hỏi khác nhau là bài toán khác nhau** — đề rất hay bắt phân biệt.', 'Same image, **different question = different task** — the exam loves testing this.'],
      ],
      focus: ['svc'],
      packets: [{ e: 'img>svc', t: ['ảnh 1920×1080', '1920×1080 photo'] }],
      stats: [[['—', '—']], [['—', '—']]],
    },
    {
      short: ['Phân loại', 'Classify'],
      title: ['Ảnh này là gì?', 'What is this picture?'],
      body: [
        ['**Image classification** trả một (hoặc vài) nhãn cho **cả bức ảnh**, kèm độ tin cậy. Nó không cho biết vật nằm ở đâu, có mấy cái.', '**Image classification** returns one (or a few) labels for **the whole image**, with a confidence. It does not say where things are or how many.'],
        ['Ví dụ: ảnh lá cây → “bệnh gỉ sắt”; ảnh sản phẩm → “lỗi / đạt”.', 'Examples: a leaf photo → “rust disease”; a product photo → “defect / OK”.'],
      ],
      focus: ['cls'],
      packets: [{ e: 'svc>cls', t: ['“đường phố” 0.92', '“street” 0.92'], tone: 'ok' }],
      stats: [[['Classification', 'Classification'], 'acc'], [['1 nhãn', '1 label'], 'acc']],
      goal: 1,
    },
    {
      short: ['Phát hiện', 'Detect'],
      title: ['Có gì, ở đâu, bao nhiêu?', 'What, where, how many?'],
      body: [
        ['**Object detection** trả cho **từng vật**: nhãn, **bounding box** (toạ độ hộp) và độ tin cậy — nên đếm được có mấy xe.', '**Object detection** returns for **each object**: a label, a **bounding box** and a confidence — so you can count the cars.'],
        ['Muốn tách chính xác từng điểm ảnh thuộc vật nào thì là **segmentation** (mặt nạ thay vì hộp).', 'Marking exactly which pixels belong to each object is **segmentation** (a mask instead of a box).'],
      ],
      focus: ['det'],
      packets: [{ e: 'svc>det', t: ['xe 0.95 · người 0.88', 'car 0.95 · person 0.88'], tone: 'ok' }],
      card: {
        cap: ['KẾT QUẢ OBJECT DETECTION', 'OBJECT DETECTION RESULT'],
        lines: [
          ['car     box [x 120, y 340, w 210, h 130]  0.95', 'car     box [x 120, y 340, w 210, h 130]  0.95', 'code'],
          ['car     box [x 760, y 360, w 190, h 120]  0.91', 'car     box [x 760, y 360, w 190, h 120]  0.91', 'code'],
          ['person  box [x 540, y 300, w 60,  h 170]  0.88', 'person  box [x 540, y 300, w 60,  h 170]  0.88', 'code'],
        ],
      },
      stats: [[['Object detection', 'Object detection'], 'acc'], [['3 hộp', '3 boxes'], 'acc']],
      goal: 2,
    },
    {
      short: ['OCR', 'OCR'],
      title: ['Đọc chữ trong ảnh', 'Read the text in the image'],
      body: [
        ['**OCR** (Read) đọc chữ in và chữ viết tay, trả từng dòng, từng từ kèm toạ độ. Ở đây: biển số xe.', '**OCR** (Read) reads printed and handwritten text and returns each line and word with coordinates. Here: the number plate.'],
        ['OCR của Azure Vision nay là “legacy”. Với AI-901, trích xuất chữ đi qua **Content Understanding** hoặc mô hình đa phương thức.', 'Azure Vision OCR is now “legacy”. For AI-901, text extraction goes through **Content Understanding** or a multimodal model.'],
      ],
      focus: ['ocr'],
      packets: [{ e: 'svc>ocr', t: ['“51A-123.45”', '“51A-123.45”'], tone: 'ok' }],
      stats: [[['OCR', 'OCR'], 'acc'], [['chữ + toạ độ', 'text + positions'], 'acc']],
    },
    {
      short: ['Khuôn mặt', 'Face'],
      title: ['Khuôn mặt — và giới hạn có chủ đích', 'Faces — and deliberate limits'],
      body: [
        ['**Face** phát hiện vị trí khuôn mặt và thuộc tính như đeo kính, tư thế đầu, khẩu trang.', '**Face** finds where faces are and attributes such as glasses, head pose, masks.'],
        ['Vì AI có trách nhiệm: **nhận dạng danh tính** chỉ mở cho khách hàng được Microsoft duyệt (Limited Access); việc đoán **cảm xúc, tuổi, giới tính** đã bị gỡ bỏ.', 'For responsible AI: **identifying people** is only for customers Microsoft approves (Limited Access); inferring **emotion, age and gender** has been removed.'],
      ],
      focus: ['face'],
      packets: [{ e: 'svc>face', t: ['2 khuôn mặt', '2 faces'], tone: 'ok' }],
      tags: [{ n: 'svc', t: ['nhận dạng danh tính: Limited Access', 'identification: Limited Access'], tone: 'warn', pos: 'b' }],
      stats: [[['Face detection', 'Face detection'], 'acc'], [['2 hộp mặt', '2 face boxes'], 'acc']],
      goal: 3,
    },
    {
      short: ['Mô tả ảnh', 'Caption'],
      title: ['Image Analysis: chú thích và thẻ', 'Image Analysis: captions and tags'],
      body: [
        ['**Image Analysis** còn sinh **chú thích** (“một chiếc ô tô trắng dừng ở ngã tư”), **thẻ** (car, road, outdoor), smart crop, phát hiện người.', '**Image Analysis** also writes **captions** (“a white car stopped at a crossroads”), **tags** (car, road, outdoor), smart crops and people detection.'],
        ['Image Analysis 4.0 đã deprecated và **ngừng 25/09/2028**.', 'Image Analysis 4.0 is deprecated and **retires on 25 Sep 2028**.'],
      ],
      focus: ['svc'],
      mark: { svc: 'warn' },
      tags: [{ n: 'svc', t: ['“ô tô trắng dừng ở ngã tư”', '“a white car at a crossroads”'], tone: 'acc', pos: 'b' }],
    },
    {
      short: ['Đa phương thức', 'Multimodal'],
      kind: 'idea',
      title: ['AI-901: hỏi thẳng mô hình đa phương thức', 'AI-901: just ask a multimodal model'],
      body: [
        ['Đề mới hỏi cách **đưa ảnh vào prompt** của một mô hình đa phương thức đã triển khai trên Foundry và hỏi tự do: “Có bao nhiêu xe màu trắng?”', 'The new exam asks how to **put an image in the prompt** of a multimodal model deployed in Foundry and ask freely: “How many white cars are there?”'],
        ['Mô hình trả lời bằng văn bản — linh hoạt hơn, nhưng không trả toạ độ hộp chính xác như object detection.', 'The model answers in text — more flexible, but it does not return precise boxes like object detection.'],
      ],
      focus: ['img', 'svc'],
      card: {
        cap: ['PROMPT KÈM ẢNH', 'A PROMPT WITH AN IMAGE'],
        lines: [
          ['messages = [{"role": "user", "content": [', 'messages = [{"role": "user", "content": [', 'code'],
          ['  {"type": "text", "text": "Có bao nhiêu xe màu trắng?"},', '  {"type": "text", "text": "How many white cars are there?"},', 'code'],
          ['  {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64,…"}}]}]', '  {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64,…"}}]}]', 'code'],
          ['→ “Có 1 xe màu trắng, đang dừng ở ngã tư.”', '→ “There is 1 white car, stopped at the crossroads.”', 'ok'],
        ],
      },
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Tên mới: **Azure Vision in Foundry Tools**.', 'New name: **Azure Vision in Foundry Tools**.']],
      card: {
        cap: ['CÂU HỎI → BÀI TOÁN', 'QUESTION → TASK'],
        lines: [
          ['ảnh này thuộc loại gì? → Image classification', 'what kind of image is this? → Image classification', 'code'],
          ['có những vật gì, ở đâu, đếm số lượng → Object detection', 'which objects, where, how many → Object detection', 'code'],
          ['tách đúng từng điểm ảnh của vật → Segmentation', 'exact pixels of each object → Segmentation', 'code'],
          ['đọc chữ, biển số, hoá đơn → OCR / Content Understanding', 'read text, plates, receipts → OCR / Content Understanding', 'code'],
          ['tìm khuôn mặt, thuộc tính mặt → Face', 'find faces and face attributes → Face', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ CUSTOM VISION */
const CUSTOMVISION: LessonBody = {
  goals: [
    ['Khi nào cần mô hình ảnh tuỳ chỉnh', 'When you need a custom image model'],
    ['Gắn nhãn và huấn luyện', 'Tagging and training'],
    ['Đọc chỉ số của một iteration', 'Reading an iteration’s metrics'],
    ['Publish, dự đoán và phương án thay thế', 'Publish, predict, and what replaces it'],
  ],
  stats: [['ẢNH ĐÃ GẮN NHÃN', 'TAGGED IMAGES'], ['PRECISION', 'PRECISION']],
  nodes: [
    { id: 'imgs', x: 92, y: 150, w: 176, label: ['Ảnh của bạn', 'Your images'], sub: ['vài chục ảnh mỗi nhãn', 'dozens per tag'], icon: 'image' },
    { id: 'tag', x: 300, y: 60, w: 190, label: ['Gắn nhãn', 'Tag images'], sub: ['khoẻ / gỉ sắt / sâu', 'healthy / rust / pests'], icon: 'tag', at: 1 },
    { id: 'train', x: 300, y: 240, w: 190, label: ['Huấn luyện', 'Train'], sub: ['quick / advanced', 'quick / advanced'], icon: 'tool', at: 2 },
    { id: 'iter', x: 520, y: 240, w: 182, label: ['Iteration', 'Iteration'], sub: ['precision, recall, mAP', 'precision, recall, mAP'], icon: 'chart', at: 3 },
    { id: 'pub', x: 520, y: 60, w: 182, label: ['Publish', 'Publish'], sub: ['prediction endpoint', 'prediction endpoint'], icon: 'cloud', at: 4 },
    { id: 'app', x: 692, y: 150, w: 120, label: ['Ứng dụng', 'App'], icon: 'app', at: 5 },
  ],
  edges: [
    { from: 'imgs', to: 'tag' },
    { from: 'tag', to: 'train' },
    { from: 'train', to: 'iter' },
    { from: 'iter', to: 'pub' },
    { from: 'pub', to: 'app' },
  ],
  steps: [
    {
      short: ['Vì sao', 'Why'],
      kind: 'problem',
      title: ['Mô hình dựng sẵn không biết ảnh của bạn', 'Prebuilt models don’t know your images'],
      body: [
        ['Azure Vision biết “cây”, “lá”, nhưng không biết **lá cà phê bị gỉ sắt** hay sản phẩm riêng của công ty bạn.', 'Azure Vision knows “tree” and “leaf”, but not **rust on a coffee leaf** or your company’s own products.'],
        ['**Custom Vision** cho bạn tự huấn luyện, với hai loại project: **classification** (multiclass / multilabel) và **object detection**.', '**Custom Vision** lets you train your own, with two project types: **classification** (multiclass / multilabel) and **object detection**.'],
      ],
      focus: ['imgs'],
      stats: [[['0', '0']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Gắn nhãn', 'Tag'],
      title: ['Tải ảnh lên và gắn nhãn', 'Upload and tag the images'],
      body: [
        ['Classification: gắn **tag** cho cả ảnh. Object detection: **vẽ hộp** quanh từng vật rồi gắn tag.', 'Classification: put a **tag** on the whole image. Object detection: **draw a box** around each object and tag it.'],
        ['Cần ít nhất khoảng 15 ảnh mỗi tag, nên có 50 ảnh trở lên, đủ góc chụp và ánh sáng.', 'You need at least about 15 images per tag — 50+ is better — with varied angles and lighting.'],
      ],
      focus: ['tag'],
      packets: [{ e: 'imgs>tag', t: ['180 ảnh', '180 images'] }],
      stats: [[['180', '180'], 'acc'], [['—', '—']]],
    },
    {
      short: ['Huấn luyện', 'Train'],
      title: ['Huấn luyện bằng transfer learning', 'Train with transfer learning'],
      body: [
        ['Custom Vision bắt đầu từ một mô hình đã học sẵn hàng triệu ảnh rồi tinh chỉnh với ảnh của bạn (**transfer learning**) — nên cần ít ảnh.', 'Custom Vision starts from a model already trained on millions of images and fine-tunes it on yours (**transfer learning**) — so few images are needed.'],
        ['**Quick training** nhanh; **advanced training** lâu hơn nhưng chính xác hơn.', '**Quick training** is fast; **advanced training** takes longer but is more accurate.'],
      ],
      focus: ['train'],
      packets: [{ e: 'tag>train', t: ['3 tag × 60 ảnh', '3 tags × 60 images'] }],
      goal: 2,
    },
    {
      short: ['Chỉ số', 'Metrics'],
      title: ['Mỗi lần huấn luyện là một iteration', 'Each training run is an iteration'],
      body: [['Mỗi iteration có chỉ số riêng, tính theo một **ngưỡng xác suất** bạn chỉnh được.', 'Each iteration has its own metrics, computed at a **probability threshold** you can adjust.']],
      focus: ['iter'],
      packets: [{ e: 'train>iter', t: ['iteration 2', 'iteration 2'], tone: 'acc' }],
      card: {
        cap: ['ITERATION 2 — NGƯỠNG 50%', 'ITERATION 2 — THRESHOLD 50%'],
        lines: [
          ['Precision 94% — mô hình nói “gỉ sắt” thì 94% là đúng', 'Precision 94% — when it says “rust”, it is right 94% of the time', 'code'],
          ['Recall 90% — tìm ra 90% số lá thực sự bị gỉ sắt', 'Recall 90% — it finds 90% of the leaves that really have rust', 'code'],
          ['mAP — chỉ số tổng hợp cho object detection', 'mAP — the summary metric for object detection', 'code'],
        ],
      },
      stats: [[['180', '180'], 'acc'], [['94%', '94%'], 'ok']],
      goal: 3,
    },
    {
      short: ['Publish', 'Publish'],
      title: ['Publish iteration tốt nhất', 'Publish the best iteration'],
      body: [['Chọn iteration tốt rồi **publish** lên tài nguyên **prediction** (tách với tài nguyên **training**). Bạn nhận **Prediction URL** và **Prediction-Key**.', 'Pick a good iteration and **publish** it to the **prediction** resource (separate from the **training** resource). You get a **Prediction URL** and **Prediction-Key**.']],
      focus: ['pub'],
      packets: [{ e: 'iter>pub', t: ['iteration 2', 'iteration 2'], tone: 'ok' }],
    },
    {
      short: ['Dự đoán', 'Predict'],
      kind: 'fix',
      title: ['Ứng dụng gửi ảnh mới', 'The app sends a new photo'],
      body: [['Người nông dân chụp một chiếc lá; ứng dụng gửi ảnh tới Prediction URL và nhận lại tag kèm xác suất.', 'A farmer photographs a leaf; the app sends it to the Prediction URL and gets back a tag with a probability.']],
      focus: ['app'],
      packets: [
        { e: 'app>pub', t: ['ảnh lá mới', 'new leaf photo'] },
        { e: 'pub>app', t: ['gỉ sắt 0.91', 'rust 0.91'], tone: 'ok' },
      ],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['AI-900: “huấn luyện mô hình nhận diện sản phẩm của riêng mình bằng ảnh tự chụp” → **Custom Vision**; cần cả tài nguyên training và prediction.', 'AI-900: “train a model to recognise our own products from our photos” → **Custom Vision**; it uses a training and a prediction resource.'],
        ['Custom Vision đã công bố **ngừng, hỗ trợ tới 25/09/2028**. Thay thế: **AutoML** của Azure Machine Learning, hoặc Content Understanding / mô hình đa phương thức. AI-901 không hỏi Custom Vision.', 'Custom Vision is **retiring, supported until 25 Sep 2028**. Replacements: Azure Machine Learning **AutoML**, or Content Understanding / multimodal models. AI-901 does not cover it.'],
      ],
    },
  ],
};

/* ============================================================================ TEXT ANALYSIS */
const TEXTAN: LessonBody = {
  goals: [
    ['Nhận diện ngôn ngữ', 'Language detection'],
    ['Cụm từ khoá và thực thể', 'Key phrases and entities'],
    ['Cảm xúc và opinion mining', 'Sentiment and opinion mining'],
    ['Azure Language ngày nay và AI-901', 'Azure Language today and in AI-901'],
  ],
  stats: [['TÍNH NĂNG ĐÃ CHẠY', 'FEATURES RUN']],
  nodes: [
    { id: 'rev', x: 92, y: 150, w: 170, label: ['Đánh giá khách', 'Customer review'], sub: ['một câu nhận xét', 'one comment'], icon: 'text' },
    { id: 'lang', x: 300, y: 150, w: 184, label: ['Azure Language', 'Azure Language'], sub: ['in Foundry Tools', 'in Foundry Tools'], icon: 'spark' },
    { id: 'ld', x: 640, y: 35, w: 230, label: ['Nhận diện ngôn ngữ', 'Language detection'], sub: ['câu này viết bằng tiếng gì?', 'which language is it?'], icon: 'globe', at: 1 },
    { id: 'kp', x: 640, y: 110, w: 230, label: ['Cụm từ khoá', 'Key phrases'], sub: ['ý chính được nhắc tới', 'the main talking points'], icon: 'tag', at: 2 },
    { id: 'ent', x: 640, y: 185, w: 230, label: ['Thực thể', 'Entities'], sub: ['người, nơi, tổ chức, ngày…', 'people, places, orgs, dates…'], icon: 'search', at: 3 },
    { id: 'sen', x: 640, y: 260, w: 230, label: ['Cảm xúc', 'Sentiment'], sub: ['tích cực, trung tính, tiêu cực', 'positive, neutral, negative'], icon: 'face', at: 4 },
  ],
  edges: [
    { from: 'rev', to: 'lang' },
    { from: 'lang', to: 'ld' },
    { from: 'lang', to: 'kp' },
    { from: 'lang', to: 'ent' },
    { from: 'lang', to: 'sen' },
  ],
  steps: [
    {
      short: ['Câu', 'Sentence'],
      kind: 'idea',
      title: ['Một câu, nhiều kiểu phân tích', 'One sentence, several analyses'],
      body: [
        ['**Azure Language** nhận văn bản và trả JSON cho từng tính năng. Các tính năng này **dựng sẵn**, không cần huấn luyện.', '**Azure Language** takes text and returns JSON for each feature. These features are **prebuilt** — no training needed.'],
      ],
      focus: ['lang'],
      packets: [{ e: 'rev>lang', t: ['1 câu đánh giá', '1 review'] }],
      card: {
        cap: ['ĐẦU VÀO', 'INPUT'],
        lines: [['“Nhân viên khách sạn Sheraton ở Hà Nội rất thân thiện, nhưng bữa sáng thì quá đắt.”', '“The hotel staff at the Sheraton in Hanoi were very friendly, but breakfast was far too expensive.”', 'acc']],
      },
      stats: [[['0 / 4', '0 / 4']]],
    },
    {
      short: ['Ngôn ngữ', 'Language'],
      title: ['Câu này viết bằng tiếng gì?', 'Which language is this?'],
      body: [
        ['**Language detection** trả tên ngôn ngữ, mã ISO (vi, en…) và độ tin cậy. Văn bản trộn nhiều thứ tiếng → trả ngôn ngữ chiếm ưu thế.', '**Language detection** returns the language name, its ISO code (vi, en…) and a confidence. Mixed text → the dominant language.'],
        ['Câu quá ngắn hoặc mơ hồ → “(Unknown)”.', 'Too short or ambiguous → “(Unknown)”.'],
      ],
      focus: ['ld'],
      packets: [{ e: 'lang>ld', t: ['Tiếng Việt (vi) · 1.0', 'English (en) · 1.0'], tone: 'ok' }],
      stats: [[['1 / 4', '1 / 4'], 'acc']],
      goal: 1,
    },
    {
      short: ['Từ khoá', 'Key phrases'],
      title: ['Ý chính là gì?', 'What is it about?'],
      body: [['**Key phrase extraction** rút các cụm ý chính, để biết khách hay nhắc tới chuyện gì — không phân loại, không chấm cảm xúc.', '**Key phrase extraction** pulls out the main phrases, so you know what customers talk about — no categories, no sentiment.']],
      focus: ['kp'],
      packets: [{ e: 'lang>kp', t: ['nhân viên khách sạn · bữa sáng', 'hotel staff · breakfast'], tone: 'ok' }],
      stats: [[['2 / 4', '2 / 4'], 'acc']],
    },
    {
      short: ['Thực thể', 'Entities'],
      title: ['Ai, ở đâu, cái gì?', 'Who, where, what?'],
      body: [
        ['**Entity recognition (NER)** tìm và **phân loại** thực thể: Person, Location, Organization, DateTime, Quantity…', '**Entity recognition (NER)** finds and **categorises** entities: Person, Location, Organization, DateTime, Quantity…'],
        ['**Entity linking** nối thực thể tới Wikipedia để phân biệt “Paris” thành phố với “Paris” tên người. **PII detection** tìm thông tin cá nhân để che đi.', '**Entity linking** connects entities to Wikipedia to tell Paris the city from Paris the person. **PII detection** finds personal data to redact.'],
      ],
      focus: ['ent'],
      packets: [{ e: 'lang>ent', t: ['Sheraton → Organization · Hà Nội → Location', 'Sheraton → Organization · Hanoi → Location'], tone: 'ok' }],
      stats: [[['3 / 4', '3 / 4'], 'acc']],
      goal: 2,
    },
    {
      short: ['Cảm xúc', 'Sentiment'],
      title: ['Khen hay chê?', 'Praise or complaint?'],
      body: [
        ['**Sentiment analysis** chấm điểm tích cực / trung tính / tiêu cực cho từng câu và cả văn bản. Câu này vừa khen vừa chê → **mixed**.', '**Sentiment analysis** scores positive / neutral / negative for each sentence and the whole text. This one praises and complains → **mixed**.'],
        ['**Opinion mining** gắn cảm xúc vào từng khía cạnh: nhân viên → tích cực, bữa sáng → tiêu cực.', '**Opinion mining** ties sentiment to each aspect: staff → positive, breakfast → negative.'],
      ],
      focus: ['sen'],
      packets: [{ e: 'lang>sen', t: ['mixed: + thân thiện, − quá đắt', 'mixed: + friendly, − too expensive'], tone: 'warn' }],
      card: {
        cap: ['ĐIỂM CẢM XÚC', 'SENTIMENT SCORES'],
        lines: [
          ['positive 0.48 · neutral 0.04 · negative 0.48 → mixed', 'positive 0.48 · neutral 0.04 · negative 0.48 → mixed', 'code'],
          ['nhân viên → positive · bữa sáng → negative', 'staff → positive · breakfast → negative', 'code'],
        ],
      },
      stats: [[['4 / 4', '4 / 4'], 'ok']],
      goal: 3,
    },
    {
      short: ['Hơn nữa', 'More'],
      title: ['Azure Language còn làm gì', 'What else Azure Language does'],
      body: [
        ['Ngoài 4 tính năng trên: **tóm tắt** (summarization), **PII**, **CLU** (hiểu ý định), **custom question answering** — hai cái cuối thay cho LUIS và QnA Maker đã ngừng.', 'Beyond these four: **summarization**, **PII**, **CLU** (intent understanding) and **custom question answering** — the last two replace the retired LUIS and QnA Maker.'],
        ['AI-901 chấp nhận làm các việc này bằng Azure Language **hoặc bằng mô hình tạo sinh** với prompt phù hợp, và hỏi viết ứng dụng nhỏ có phân tích văn bản.', 'AI-901 accepts doing this with Azure Language **or a generative model** with a good prompt, and asks you to build a small text-analysis app.'],
      ],
      focus: ['lang'],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Phân biệt bằng **đầu ra** mà đề mô tả.', 'Tell them apart by the **output** the question describes.']],
      card: {
        cap: ['ĐẦU RA → TÍNH NĂNG', 'OUTPUT → FEATURE'],
        lines: [
          ['tên ngôn ngữ + mã ISO → Language detection', 'language name + ISO code → Language detection', 'code'],
          ['danh sách ý chính → Key phrase extraction (keyword extraction)', 'list of main points → Key phrase extraction (keyword extraction)', 'code'],
          ['người, nơi, tổ chức có phân loại → Entity recognition', 'people, places, orgs with categories → Entity recognition', 'code'],
          ['tích cực / tiêu cực / mixed → Sentiment analysis', 'positive / negative / mixed → Sentiment analysis', 'code'],
          ['đoạn ngắn hơn giữ ý chính → Summarization', 'a shorter text keeping the gist → Summarization', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ CLU + QUESTION ANSWERING */
const CLU: LessonBody = {
  goals: [
    ['Utterance, intent, entity', 'Utterances, intents, entities'],
    ['CLU dự đoán ý định để hành động', 'CLU predicts intent so the app can act'],
    ['Question answering trả câu trả lời có sẵn', 'Question answering returns ready-made answers'],
    ['Dịch vụ cũ đã ngừng và hướng AI-901', 'Retired services and the AI-901 approach'],
  ],
  stats: [['Ý ĐỊNH', 'INTENT'], ['NGUỒN TRẢ LỜI', 'ANSWER SOURCE']],
  nodes: [
    { id: 'user', x: 72, y: 150, w: 124, label: ['Người dùng', 'User'], icon: 'user' },
    { id: 'bot', x: 262, y: 150, w: 164, label: ['Trợ lý', 'Assistant'], sub: ['ứng dụng chat', 'chat app'], icon: 'app' },
    { id: 'clu', x: 525, y: 60, w: 200, label: ['CLU', 'CLU'], sub: ['ý định + thực thể', 'intent + entities'], icon: 'spark', at: 1 },
    { id: 'dev', x: 705, y: 60, w: 100, label: ['Đèn', 'Lights'], icon: 'tool', at: 3 },
    { id: 'qa', x: 525, y: 240, w: 200, label: ['Question answering', 'Question answering'], sub: ['cơ sở tri thức hỏi–đáp', 'Q&A knowledge base'], icon: 'search', at: 4 },
    { id: 'faq', x: 705, y: 240, w: 100, label: ['FAQ', 'FAQ'], icon: 'doc', at: 4 },
  ],
  edges: [
    { from: 'user', to: 'bot' },
    { from: 'bot', to: 'clu' },
    { from: 'clu', to: 'dev', dash: true },
    { from: 'bot', to: 'qa' },
    { from: 'faq', to: 'qa' },
  ],
  steps: [
    {
      short: ['Vấn đề', 'Problem'],
      kind: 'problem',
      title: ['Cùng một ý, trăm cách nói', 'One meaning, a hundred phrasings'],
      body: [
        ['“Bật đèn phòng khách”, “phòng khách tối quá”, “mở đèn giúp với” — cả ba cùng một **ý định (intent)**. So khớp từng chữ sẽ không bắt được hết.', '“Turn on the living-room light”, “it’s so dark in here”, “lights please” — all one **intent**. Word matching will miss most of them.'],
        ['Mỗi câu người dùng nói gọi là một **utterance**.', 'Each thing a user says is an **utterance**.'],
      ],
      focus: ['bot'],
      packets: [{ e: 'user>bot', t: ['phòng khách tối quá', 'it’s so dark in here'] }],
      stats: [[['?', '?'], 'warn'], [['—', '—']]],
    },
    {
      short: ['Định nghĩa', 'Define'],
      title: ['Dạy CLU: intent, entity, câu mẫu', 'Teach CLU: intents, entities, examples'],
      body: [
        ['Tạo project **Conversational Language Understanding** trong Azure Language: khai báo **intent**, **entity**, gắn nhãn vài câu mẫu, huấn luyện, triển khai.', 'Create a **Conversational Language Understanding** project in Azure Language: define **intents** and **entities**, label example utterances, train, deploy.'],
      ],
      focus: ['clu'],
      card: {
        cap: ['PROJECT CLU', 'CLU PROJECT'],
        lines: [
          ['intent: TurnOn · TurnOff · None', 'intent: TurnOn · TurnOff · None', 'code'],
          ['entity: Room = phòng khách | bếp | phòng ngủ', 'entity: Room = living room | kitchen | bedroom', 'code'],
          ['“bật đèn [phòng khách]” → TurnOn, Room', '“switch on the [kitchen] light” → TurnOn, Room', 'code'],
        ],
      },
      goal: 1,
    },
    {
      short: ['Dự đoán', 'Predict'],
      title: ['CLU trả ý định, thực thể, độ tin cậy', 'CLU returns intent, entities, confidence'],
      body: [
        ['Trợ lý gửi câu nói cho CLU và nhận **top intent**, độ tin cậy và các **entity** tìm được.', 'The assistant sends the utterance to CLU and gets the **top intent**, its confidence and the **entities** found.'],
        ['Câu không liên quan (“kể chuyện cười đi”) rơi vào intent **None**.', 'Unrelated input (“tell me a joke”) falls into the **None** intent.'],
      ],
      focus: ['clu'],
      packets: [
        { e: 'bot>clu', t: ['phòng khách tối quá', 'it’s so dark in here'] },
        { e: 'clu>bot', t: ['TurnOn 0.94 · Room', 'TurnOn 0.94 · Room'], tone: 'ok' },
      ],
      stats: [[['TurnOn 0.94', 'TurnOn 0.94'], 'ok'], [['—', '—']]],
      goal: 2,
    },
    {
      short: ['Hành động', 'Act'],
      kind: 'fix',
      title: ['Ứng dụng hành động theo ý định', 'The app acts on the intent'],
      body: [
        ['CLU chỉ **hiểu**; ứng dụng mới **làm**: TurnOn + Room = phòng khách → bật đèn phòng khách.', 'CLU only **understands**; the app **does**: TurnOn + Room = living room → switch that light on.'],
        ['**LUIS** — dịch vụ cũ làm việc này — đã ngừng hẳn từ 31/03/2026. Gặp “LUIS” trong đề AI-900 cũ, hiểu là CLU.', '**LUIS**, the old service for this, was fully retired on 31 Mar 2026. When old AI-900 questions say “LUIS”, read CLU.'],
      ],
      focus: ['dev'],
      mark: { dev: 'ok' },
      packets: [{ e: 'clu>dev', t: ['bật đèn phòng khách', 'living-room light on'], tone: 'ok' }],
    },
    {
      short: ['Cơ sở tri thức', 'Knowledge base'],
      title: ['Question answering: nạp FAQ có sẵn', 'Question answering: load your FAQ'],
      body: [
        ['Với câu hỏi thường gặp, không cần hiểu ý định để hành động — chỉ cần **tra câu trả lời có sẵn**.', 'For frequently asked questions you don’t need intent-to-action — just **look up a ready answer**.'],
        ['**Custom question answering** nhập trang FAQ, tài liệu, URL thành các cặp hỏi–đáp; thêm câu hỏi diễn đạt khác (alternate phrasing) và chit-chat.', '**Custom question answering** turns FAQ pages, documents and URLs into question–answer pairs; add alternate phrasings and chit-chat.'],
      ],
      focus: ['qa'],
      packets: [{ e: 'faq>qa', t: ['trang FAQ + tài liệu', 'FAQ page + docs'] }],
      goal: 3,
    },
    {
      short: ['Hỏi đáp', 'Ask'],
      title: ['Trả đúng câu trả lời đã soạn', 'Return the answer exactly as written'],
      body: [
        ['Người dùng hỏi giờ mở cửa; dịch vụ tìm cặp hỏi–đáp khớp nhất và trả **nguyên văn** câu trả lời đã soạn — không tự sinh câu mới như LLM.', 'The user asks about opening hours; the service finds the best matching pair and returns the written answer **verbatim** — it does not generate new text like an LLM.'],
        ['**QnA Maker** đã ngừng từ 31/10/2025; thay bằng custom question answering.', '**QnA Maker** was retired on 31 Oct 2025; custom question answering replaces it.'],
      ],
      focus: ['qa'],
      packets: [
        { e: 'user>bot', t: ['mấy giờ mở cửa?', 'when do you open?'] },
        { e: 'bot>qa', t: ['mấy giờ mở cửa?', 'when do you open?'] },
        { e: 'qa>bot', t: ['8:00–21:00 mỗi ngày', '8 am–9 pm daily'], tone: 'ok' },
      ],
      stats: [[['—', '—']], [['FAQ có sẵn', 'existing FAQ'], 'ok']],
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['**CLU** = hiểu câu nói để **hành động** (intent + entity). **Question answering** = **tra câu trả lời có sẵn** từ FAQ.', '**CLU** = understand speech to **take action** (intent + entity). **Question answering** = **look up ready answers** from an FAQ.'],
        ['AI-901 bỏ cả hai mục tiêu này: trợ lý ngày nay là **agent** dùng mô hình tạo sinh, lấy tri thức qua **Foundry IQ** (RAG).', 'AI-901 drops both objectives: assistants today are **agents** on generative models, grounded through **Foundry IQ** (RAG).'],
      ],
      goal: 4,
    },
  ],
};

/* ============================================================================ SPEECH + TRANSLATION */
const SPEECH: LessonBody = {
  goals: [
    ['Speech-to-text', 'Speech-to-text'],
    ['Text-to-speech và SSML', 'Text-to-speech and SSML'],
    ['Speech translation khác Translator ở đâu', 'Speech translation vs Translator'],
    ['Dịch vụ đã ngừng và AI-901', 'Retired features and AI-901'],
  ],
  stats: [['CHIỀU', 'DIRECTION']],
  nodes: [
    { id: 'mic', x: 80, y: 150, w: 146, label: ['Lời nói', 'Speech'], sub: ['micro / ghi âm', 'mic / recording'], icon: 'mic' },
    { id: 'sp', x: 290, y: 150, w: 180, label: ['Azure Speech', 'Azure Speech'], sub: ['in Foundry Tools', 'in Foundry Tools'], icon: 'wave' },
    { id: 'text', x: 530, y: 60, w: 184, label: ['Văn bản', 'Text'], sub: ['phụ đề, biên bản', 'captions, transcripts'], icon: 'text', at: 1 },
    { id: 'voice', x: 530, y: 240, w: 184, label: ['Giọng đọc', 'Synthetic voice'], sub: ['text-to-speech', 'text-to-speech'], icon: 'speaker', at: 2 },
    { id: 'tr', x: 690, y: 150, w: 128, label: ['Bản dịch', 'Translation'], sub: ['Translator', 'Translator'], icon: 'globe', at: 3 },
  ],
  edges: [
    { from: 'mic', to: 'sp' },
    { from: 'sp', to: 'text' },
    { from: 'sp', to: 'voice' },
    { from: 'sp', to: 'tr' },
    { from: 'text', to: 'tr', dash: true },
  ],
  steps: [
    {
      short: ['Hai chiều', 'Two ways'],
      kind: 'idea',
      title: ['Nghe và nói', 'Listening and speaking'],
      body: [
        ['**Speech recognition**: nghe lời nói → ra chữ. **Speech synthesis**: từ chữ → ra giọng nói.', '**Speech recognition**: hear speech → produce text. **Speech synthesis**: from text → produce a voice.'],
        ['Có âm thanh lời nói ở đầu vào hoặc đầu ra → nghĩ ngay tới **Azure Speech**.', 'Spoken audio in or out → think **Azure Speech**.'],
      ],
      focus: ['sp'],
      stats: [[['—', '—']]],
    },
    {
      short: ['Nghe → chữ', 'Speech → text'],
      title: ['Speech-to-text', 'Speech-to-text'],
      body: [
        ['Chuyển lời nói thành chữ, **theo thời gian thực** (phụ đề trực tiếp, ra lệnh bằng giọng) hoặc **theo lô** (bóc băng ghi âm cuộc gọi).', 'Turns speech into text **in real time** (live captions, voice commands) or **in batch** (transcribing call recordings).'],
        ['Nhiều thuật ngữ chuyên ngành → **custom speech** huấn luyện thêm.', 'Lots of domain jargon → train a **custom speech** model.'],
      ],
      focus: ['text'],
      packets: [
        { e: 'mic>sp', t: ['lời nói', 'speech'] },
        { e: 'sp>text', t: ['“Tôi muốn đặt bàn 4 người”', '“I’d like a table for four”'], tone: 'ok' },
      ],
      stats: [[['lời nói → chữ', 'speech → text'], 'acc']],
      goal: 1,
    },
    {
      short: ['Chữ → nói', 'Text → speech'],
      title: ['Text-to-speech', 'Text-to-speech'],
      body: [
        ['Đọc văn bản bằng **giọng neural** nghe tự nhiên, nhiều ngôn ngữ và giọng.', 'Reads text aloud with natural-sounding **neural voices** in many languages.'],
        ['**SSML** chỉnh tốc độ, ngắt nghỉ, nhấn giọng, cách đọc số. **Custom neural voice** (giọng riêng của thương hiệu) là Limited Access.', '**SSML** controls speed, pauses, emphasis and how numbers are read. **Custom neural voice** (a brand’s own voice) is Limited Access.'],
      ],
      focus: ['voice'],
      packets: [
        { e: 'text>sp', t: ['“Đơn hàng đã giao”', '“Your order has arrived”'] },
        { e: 'sp>voice', t: ['giọng vi-VN neural', 'neural en-US voice'], tone: 'ok' },
      ],
      stats: [[['chữ → lời nói', 'text → speech'], 'acc']],
      goal: 2,
    },
    {
      short: ['Dịch lời nói', 'Speech translation'],
      title: ['Speech translation: nói tiếng này, ra tiếng kia', 'Speech translation: speak one language, get another'],
      body: [['Nói tiếng Việt, nhận ngay **chữ hoặc giọng nói tiếng Anh** — gần như thời gian thực, nhiều ngôn ngữ đích cùng lúc. Đây là tính năng của **Azure Speech**.', 'Speak Vietnamese and get **English text or speech** almost in real time, into several target languages at once. This is an **Azure Speech** feature.']],
      focus: ['tr'],
      packets: [
        { e: 'mic>sp', t: ['tiếng Việt', 'Vietnamese'] },
        { e: 'sp>tr', t: ['“I’d like a table for four”', '“Je voudrais une table pour quatre”'], tone: 'ok' },
      ],
      stats: [[['lời nói → bản dịch', 'speech → translation'], 'acc']],
    },
    {
      short: ['Translator', 'Translator'],
      title: ['Translator: dịch chữ sang chữ', 'Translator: text to text'],
      body: [
        ['**Translator** dịch **văn bản** hơn 100 ngôn ngữ, dịch cả **tài liệu** giữ nguyên định dạng, **custom translator** cho thuật ngữ riêng, lọc từ tục, **chuyển hệ chữ** (transliteration).', '**Translator** translates **text** across 100+ languages, whole **documents** with formatting kept, **custom translator** for your terminology, profanity filtering and **transliteration**.'],
        ['Đề: chữ → chữ là **Translator**; lời nói → bản dịch là **speech translation**.', 'Exam tip: text → text is **Translator**; speech → translation is **speech translation**.'],
      ],
      focus: ['tr', 'text'],
      packets: [{ e: 'text>tr', t: ['hopdong.docx', 'contract.docx'] }],
      stats: [[['chữ → chữ', 'text → text'], 'acc']],
      goal: 3,
    },
    {
      short: ['Cập nhật', 'Updates'],
      kind: 'problem',
      title: ['Đã ngừng, và hướng mới của AI-901', 'Retired features, and the AI-901 direction'],
      body: [
        ['**Speaker recognition** và **intent recognition** của Speech đã ngừng từ 30/09/2025 — mô tả cũ có nhắc nhưng nay không dùng được.', 'Speech **speaker recognition** and **intent recognition** were retired on 30 Sep 2025 — older material mentions them, but they are gone.'],
        ['AI-901 hỏi thêm: trả lời prompt bằng giọng nói qua **mô hình đa phương thức**, viết ứng dụng nhỏ dùng Azure Speech; **voice agent** trong Foundry Agent Service đã GA.', 'AI-901 also asks about answering spoken prompts with a **multimodal model** and building a small app with Azure Speech; **voice agents** in Foundry Agent Service are GA.'],
      ],
      focus: ['sp'],
      tags: [{ n: 'sp', t: ['speaker recognition: đã ngừng', 'speaker recognition: retired'], tone: 'bad', pos: 'b' }],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Tên mới: **Azure Speech in Foundry Tools**, **Azure Translator**.', 'New names: **Azure Speech in Foundry Tools**, **Azure Translator**.']],
      card: {
        cap: ['TÌNH HUỐNG → TÍNH NĂNG', 'SCENARIO → FEATURE'],
        lines: [
          ['phụ đề cuộc họp, bóc băng cuộc gọi → Speech-to-text', 'meeting captions, call transcripts → Speech-to-text', 'code'],
          ['đọc to tin nhắn, sách nói → Text-to-speech', 'read messages aloud, audiobooks → Text-to-speech', 'code'],
          ['nói tiếng Việt, khách nghe tiếng Anh → Speech translation', 'speak Vietnamese, guest hears English → Speech translation', 'code'],
          ['dịch website, tài liệu .docx → Translator', 'translate a website or .docx → Translator', 'code'],
        ],
      },
    },
  ],
};

export const BODIES_D34 = { vision: VISION, customvision: CUSTOMVISION, textan: TEXTAN, clu: CLU, speech: SPEECH };
