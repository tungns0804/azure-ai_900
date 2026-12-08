/** Bài hoạt hình phần 2: chuẩn bị dữ liệu, clustering, deep learning, Azure Machine Learning. */
import type { LessonBody } from './lessons';

/* ============================================================================ DATA PREP */
const PREP: LessonBody = {
  goals: [
    ['Chọn label và feature, tránh rò rỉ đáp án', 'Choose the label and features, avoid leakage'],
    ['Làm sạch: thiếu, trùng, sai', 'Cleaning: missing, duplicate, wrong values'],
    ['Encoding và normalization', 'Encoding and normalization'],
    ['Feature engineering', 'Feature engineering'],
  ],
  stats: [['SỐ HÀNG', 'ROWS'], ['CỘT FEATURE', 'FEATURE COLUMNS']],
  nodes: [
    { id: 'raw', x: 105, y: 150, w: 200, label: ['Dữ liệu thô', 'Raw data'], sub: ['CSV từ hệ thống bán nhà', 'CSV from the sales system'], icon: 'db' },
    { id: 'clean', x: 330, y: 60, w: 170, label: ['Làm sạch', 'Clean'], sub: ['thiếu, trùng, sai', 'gaps, dupes, errors'], icon: 'filter', at: 1 },
    { id: 'enc', x: 548, y: 60, w: 190, label: ['Mã hoá', 'Encode'], sub: ['chữ → số', 'text → numbers'], icon: 'split', at: 2 },
    { id: 'scale', x: 548, y: 240, w: 190, label: ['Chuẩn hoá', 'Normalize'], sub: ['cùng một thang', 'one common scale'], icon: 'chart', at: 3 },
    { id: 'ready', x: 300, y: 240, w: 210, label: ['Bảng sẵn sàng', 'Model-ready table'], sub: ['feature (x) + label (y)', 'features (x) + label (y)'], icon: 'grid', at: 5 },
  ],
  edges: [
    { from: 'raw', to: 'clean' },
    { from: 'clean', to: 'enc' },
    { from: 'enc', to: 'scale' },
    { from: 'scale', to: 'ready' },
  ],
  steps: [
    {
      short: ['Chọn cột', 'Columns'],
      kind: 'idea',
      title: ['Cột nào là label, cột nào là feature?', 'Which column is the label, which are features?'],
      body: [
        ['**Label** là cột muốn dự đoán (giá). **Feature** là các cột giúp dự đoán (quận, diện tích, số phòng, năm xây).', 'The **label** is the column to predict (price). **Features** are the columns that help predict it (district, area, rooms, year built).'],
        ['Bỏ cột vô ích (mã căn) và cột **làm lộ đáp án** — “giá sau thuế” tính từ chính giá bán, mô hình sẽ “gian lận” (label leakage).', 'Drop useless columns (listing ID) and anything that **gives away the answer** — “price after tax” is computed from the price itself, so the model would cheat (label leakage).'],
      ],
      focus: ['raw'],
      card: {
        cap: ['DỮ LIỆU THÔ', 'RAW DATA'],
        lines: [
          ['mã căn │ quận     │ m²  │ phòng │ năm  │ giá sau thuế │ giá', 'id  │ district │ m²  │ rooms │ year │ price+tax │ price', 'code'],
          ['A-102  │ Ba Đình  │ 80  │ 2     │ 2010 │ 3,52 tỷ      │ 3,2 tỷ', 'A-102 │ Ba Dinh  │ 80  │ 2     │ 2010 │ $141k     │ $128k', 'code'],
          ['bỏ ✗   │ feature  │ feature │ feature │ feature │ bỏ ✗ (rò rỉ) │ LABEL', 'drop ✗ │ feature │ feature │ feature │ feature │ drop ✗ (leak) │ LABEL', 'acc'],
        ],
      },
      stats: [[['10.000', '10,000']], [['4', '4']]],
      goal: 1,
    },
    {
      short: ['Làm sạch', 'Clean'],
      title: ['Làm sạch dữ liệu', 'Clean the data'],
      body: [
        ['**Giá trị thiếu**: điền trung bình/trung vị hoặc bỏ hàng. **Trùng lặp**: xoá. **Ngoại lai sai**: căn 8.000 m² do gõ thừa số 0 → sửa hoặc bỏ.', '**Missing values**: fill with the mean/median or drop the row. **Duplicates**: remove. **Bad outliers**: an 8,000 m² flat from a typo → fix or drop.'],
        ['Dữ liệu bẩn thì mô hình học sai, dù thuật toán tốt đến đâu.', 'Dirty data teaches the model the wrong thing, however good the algorithm.'],
      ],
      focus: ['clean'],
      packets: [{ e: 'raw>clean', t: ['10.000 hàng', '10,000 rows'] }],
      tags: [{ n: 'clean', t: ['−212 trùng · −148 lỗi', '−212 dupes · −148 errors'], tone: 'warn', pos: 'b' }],
      stats: [[['9.640', '9,640'], 'acc'], [['4', '4']]],
      goal: 2,
    },
    {
      short: ['Mã hoá', 'Encode'],
      title: ['Đổi chữ thành số', 'Turn text into numbers'],
      body: [
        ['Mô hình chỉ làm việc với số. Cột chữ như “quận” được đổi bằng **one-hot encoding**: mỗi quận thành một cột 0/1.', 'Models only work with numbers. A text column like “district” becomes **one-hot encoded**: one 0/1 column per district.'],
      ],
      focus: ['enc'],
      packets: [{ e: 'clean>enc', t: ['quận = Ba Đình', 'district = Ba Dinh'] }],
      card: {
        cap: ['ONE-HOT ENCODING', 'ONE-HOT ENCODING'],
        lines: [
          ['quận      → BaĐình  CầuGiấy  TâyHồ', 'district  → BaDinh  CauGiay  TayHo', 'code'],
          ['Ba Đình   →   1        0       0', 'Ba Dinh   →   1       0       0', 'code'],
          ['Tây Hồ    →   0        0       1', 'Tay Ho    →   0       0       1', 'code'],
        ],
      },
      stats: [[['9.640', '9,640'], 'acc'], [['6', '6'], 'acc']],
    },
    {
      short: ['Chuẩn hoá', 'Normalize'],
      title: ['Đưa các cột về cùng thang', 'Put columns on the same scale'],
      body: [
        ['Diện tích (20–300) lớn hơn số phòng (1–5) cả trăm lần, nên có thể “lấn át” khi huấn luyện. **Normalization** đưa mọi cột về khoảng 0–1.', 'Area (20–300) is a hundred times bigger than rooms (1–5), so it can dominate training. **Normalization** rescales every column to 0–1.'],
      ],
      focus: ['scale'],
      packets: [{ e: 'enc>scale', t: ['80 m², 2 phòng', '80 m², 2 rooms'] }],
      tags: [{ n: 'scale', t: ['80 m² → 0,21 · 2 phòng → 0,25', '80 m² → 0.21 · 2 rooms → 0.25'], tone: 'acc' }],
      goal: 3,
    },
    {
      short: ['Feature mới', 'New feature'],
      title: ['Feature engineering: tạo cột mới có ích', 'Feature engineering: create useful new columns'],
      body: [
        ['Từ cột có sẵn tạo cột mới mang ý nghĩa rõ hơn: **tuổi nhà** = 2026 − năm xây; **m² mỗi phòng** = diện tích / số phòng.', 'Build clearer signals from existing columns: **house age** = 2026 − year built; **m² per room** = area / rooms.'],
        ['Feature tốt thường giúp nhiều hơn đổi thuật toán.', 'Good features often help more than switching algorithms.'],
      ],
      focus: ['scale'],
      tags: [{ n: 'scale', t: ['+ tuổi nhà · + m²/phòng', '+ house age · + m² per room'], tone: 'ok' }],
      stats: [[['9.640', '9,640'], 'acc'], [['8', '8'], 'ok']],
      changed: [['+', ['2 feature mới', '2 new features']]],
      goal: 4,
    },
    {
      short: ['Sẵn sàng', 'Ready'],
      kind: 'fix',
      title: ['Bảng sẵn sàng cho huấn luyện', 'A table ready for training'],
      body: [['Kết quả: 9.640 hàng sạch, 8 cột feature dạng số cùng thang, và một cột label. Tiếp theo là chia train/validation — xem bài “Một mô hình machine learning ra đời thế nào”.', 'Result: 9,640 clean rows, 8 numeric features on one scale, and one label column. Next comes the train/validation split — see “How a machine learning model is made”.']],
      focus: ['ready'],
      packets: [{ e: 'scale>ready', t: ['x: 8 cột · y: giá', 'x: 8 columns · y: price'], tone: 'ok' }],
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Đề AI-900 hay hỏi tên của từng bước chuẩn bị dữ liệu.', 'AI-900 often asks you to name each data-preparation step.']],
      card: {
        cap: ['MÔ TẢ → THUẬT NGỮ', 'DESCRIPTION → TERM'],
        lines: [
          ['cột muốn dự đoán → label · cột đầu vào → feature', 'the column to predict → label · input columns → features', 'code'],
          ['điền giá trị thiếu, bỏ trùng → data cleaning', 'fill missing values, remove dupes → data cleaning', 'code'],
          ['đổi chữ / nhóm thành số → encoding', 'turn text / categories into numbers → encoding', 'code'],
          ['đưa về cùng thang → normalization (scaling)', 'put on one scale → normalization (scaling)', 'code'],
          ['tạo cột mới từ cột cũ → feature engineering', 'derive new columns → feature engineering', 'code'],
        ],
      },
    },
  ],
};

/* ============================================================================ CLUSTERING */
const CLUSTER: LessonBody = {
  goals: [
    ['Clustering là học không giám sát', 'Clustering is unsupervised learning'],
    ['Các bước của K-means', 'The steps of K-means'],
    ['Đánh giá cụm', 'Evaluating clusters'],
    ['Phân biệt với classification', 'How it differs from classification'],
  ],
  stats: [['VÒNG LẶP', 'ITERATION'], ['TÂM CỤM', 'CENTRES']],
  nodes: [
    { id: 'data', x: 95, y: 150, w: 182, label: ['Khách hàng', 'Customers'], sub: ['chi tiêu, tần suất mua', 'spend, visit frequency'], icon: 'people' },
    { id: 'km', x: 335, y: 150, w: 180, label: ['K-means', 'K-means'], sub: ['k = 3 cụm', 'k = 3 clusters'], icon: 'spark', at: 1 },
    { id: 'c1', x: 615, y: 45, w: 220, label: ['Cụm 1', 'Cluster 1'], sub: ['tâm: chi tiêu cao', 'centre: high spend'], icon: 'people', at: 2 },
    { id: 'c2', x: 615, y: 150, w: 220, label: ['Cụm 2', 'Cluster 2'], sub: ['tâm: ghé thường xuyên', 'centre: frequent visits'], icon: 'people', at: 2 },
    { id: 'c3', x: 615, y: 255, w: 220, label: ['Cụm 3', 'Cluster 3'], sub: ['tâm: ít mua', 'centre: rare buyers'], icon: 'people', at: 2 },
  ],
  edges: [
    { from: 'data', to: 'km' },
    { from: 'km', to: 'c1' },
    { from: 'km', to: 'c2' },
    { from: 'km', to: 'c3' },
  ],
  steps: [
    {
      short: ['Vấn đề', 'Problem'],
      kind: 'problem',
      title: ['Không có nhãn, vẫn muốn chia nhóm', 'No labels, but we still want groups'],
      body: [
        ['Siêu thị có 1.200 khách với hai số đo: chi tiêu mỗi tháng và số lần ghé. Không ai gắn sẵn “loại khách” cho từng người.', 'A store has 1,200 customers with two measures: monthly spend and visits. Nobody has tagged a “customer type”.'],
        ['Tìm nhóm người giống nhau khi **không có label** là **clustering** — một dạng **học không giám sát**.', 'Finding groups of similar people **without labels** is **clustering** — a form of **unsupervised learning**.'],
      ],
      focus: ['data'],
      stats: [[['—', '—']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Đặt tâm', 'Seed'],
      title: ['Chọn k và đặt tâm ban đầu', 'Choose k and place the first centres'],
      body: [
        ['Ta chọn **k = 3** (số cụm muốn có). K-means đặt 3 **tâm cụm (centroid)** ở vị trí ngẫu nhiên trên mặt phẳng chi tiêu × tần suất.', 'We choose **k = 3** (how many clusters). K-means drops 3 **centroids** at random on the spend × frequency plane.'],
      ],
      focus: ['km'],
      packets: [{ e: 'data>km', t: ['1.200 điểm (x, y)', '1,200 points (x, y)'] }],
      stats: [[['0', '0']], [['ngẫu nhiên', 'random'], 'warn']],
    },
    {
      short: ['Gán', 'Assign'],
      title: ['Gán mỗi điểm vào tâm gần nhất', 'Assign each point to the nearest centre'],
      body: [['Mỗi khách được xếp vào cụm có tâm **gần nhất** (theo khoảng cách trên đồ thị).', 'Each customer joins the cluster whose centre is **nearest** (by distance on the chart).']],
      focus: ['c1', 'c2', 'c3'],
      packets: [
        { e: 'km>c1', t: ['310 khách', '310 customers'] },
        { e: 'km>c2', t: ['402 khách', '402 customers'], par: true },
        { e: 'km>c3', t: ['488 khách', '488 customers'], par: true },
      ],
      stats: [[['1', '1'], 'acc'], [['ngẫu nhiên', 'random'], 'warn']],
      goal: 2,
    },
    {
      short: ['Dời tâm', 'Move'],
      title: ['Dời tâm về giữa cụm, rồi lặp lại', 'Move each centre to its cluster’s middle, then repeat'],
      body: [
        ['Mỗi tâm dời tới **trung bình** các điểm trong cụm của nó. Rồi gán lại, dời lại…', 'Each centre moves to the **mean** of its points. Then assign again, move again…'],
        ['Lặp tới khi tâm gần như **không dời nữa** — thuật toán **hội tụ**.', 'Repeat until the centres **barely move** — the algorithm has **converged**.'],
      ],
      focus: ['km'],
      packets: [
        { e: 'c1>km', t: ['tâm mới', 'new centre'], tone: 'acc' },
        { e: 'c2>km', t: ['tâm mới', 'new centre'], tone: 'acc', par: true },
        { e: 'c3>km', t: ['tâm mới', 'new centre'], tone: 'acc', par: true },
      ],
      stats: [[['1 → 2 → … → 7', '1 → 2 → … → 7'], 'acc'], [['ổn định', 'stable'], 'ok']],
    },
    {
      short: ['Đặt tên', 'Name'],
      kind: 'fix',
      title: ['Con người đặt tên cho cụm', 'People give the clusters a meaning'],
      body: [
        ['Thuật toán chỉ trả về “cụm 1, 2, 3”. Nhìn tâm của từng cụm, đội marketing đặt tên: **khách VIP**, **khách quen**, **khách thỉnh thoảng** — và làm chương trình riêng cho mỗi nhóm.', 'The algorithm only returns “cluster 1, 2, 3”. Looking at each centre, marketing names them: **VIP**, **regulars**, **occasional** — and plans a campaign for each.'],
      ],
      focus: ['c1', 'c2', 'c3'],
      tags: [
        { n: 'c1', t: ['khách VIP', 'VIP customers'], tone: 'ok', pos: 'b' },
        { n: 'c2', t: ['khách quen', 'regulars'], tone: 'ok', pos: 'b' },
        { n: 'c3', t: ['khách thỉnh thoảng', 'occasional'], tone: 'ok' },
      ],
    },
    {
      short: ['Đánh giá', 'Evaluate'],
      title: ['Cụm tốt là cụm gọn và tách bạch', 'Good clusters are tight and well separated'],
      body: [['Không có nhãn để so đúng/sai, nên ta đo **hình dạng** của cụm.', 'With no labels to check against, we measure the **shape** of the clusters.']],
      focus: ['km'],
      card: {
        cap: ['CHỈ SỐ CHO CLUSTERING', 'CLUSTERING METRICS'],
        lines: [
          ['khoảng cách trung bình tới tâm cụm → càng nhỏ càng gọn', 'average distance to the cluster centre → smaller = tighter', 'code'],
          ['khoảng cách giữa các tâm → càng lớn càng tách bạch', 'distance between centres → larger = better separated', 'code'],
          ['silhouette (−1 … 1) → càng gần 1 càng tốt', 'silhouette (−1 … 1) → closer to 1 is better', 'code'],
        ],
      },
      goal: 3,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['“Nhóm khách hàng có hành vi giống nhau”, “không có dữ liệu gắn nhãn” → **clustering**.', '“Group customers with similar behaviour”, “no labelled data” → **clustering**.'],
        ['**Classification** cần nhãn có sẵn để học; **clustering** tự tìm nhóm. Có thể dùng cụm tìm được làm nhãn để sau này huấn luyện một classifier.', '**Classification** needs existing labels to learn from; **clustering** discovers groups itself. The clusters found can later become labels for a classifier.'],
      ],
      goal: 4,
    },
  ],
};

/* ============================================================================ DEEP LEARNING */
const DEEP: LessonBody = {
  goals: [
    ['Mạng nơ-ron nhiều lớp', 'Neural networks with many layers'],
    ['Lan truyền xuôi ra dự đoán', 'The forward pass makes a prediction'],
    ['Hàm mất mát và lan truyền ngược', 'Loss and backpropagation'],
    ['Deep learning đứng sau thị giác, giọng nói, LLM', 'Deep learning behind vision, speech and LLMs'],
  ],
  stats: [['LOSS', 'LOSS'], ['DỰ ĐOÁN', 'PREDICTION']],
  nodes: [
    { id: 'in', x: 80, y: 150, w: 148, label: ['Ảnh 28×28', '28×28 image'], sub: ['784 điểm ảnh', '784 pixels'], icon: 'image' },
    { id: 'h1', x: 262, y: 150, w: 156, label: ['Lớp ẩn 1', 'Hidden layer 1'], sub: ['nét, cạnh', 'edges, strokes'], icon: 'layers', at: 1 },
    { id: 'h2', x: 445, y: 150, w: 156, label: ['Lớp ẩn 2', 'Hidden layer 2'], sub: ['hình dạng', 'shapes'], icon: 'layers', at: 1 },
    { id: 'out', x: 650, y: 150, w: 186, label: ['Lớp đầu ra', 'Output layer'], sub: ['xác suất 0…9', 'odds for 0…9'], icon: 'chart', at: 1 },
    { id: 'loss', x: 420, y: 262, w: 184, label: ['Hàm mất mát', 'Loss function'], sub: ['đo mức sai', 'measures the error'], icon: 'alert', at: 3 },
    { id: 'lbl', x: 650, y: 262, w: 160, label: ['Nhãn thật: 7', 'True label: 7'], icon: 'tag', at: 3 },
  ],
  edges: [
    { from: 'in', to: 'h1' },
    { from: 'h1', to: 'h2' },
    { from: 'h2', to: 'out' },
    { from: 'out', to: 'loss' },
    { from: 'lbl', to: 'loss' },
    { from: 'loss', to: 'h1', dash: true },
  ],
  steps: [
    {
      short: ['Ý tưởng', 'Idea'],
      kind: 'idea',
      title: ['Deep learning là gì', 'What deep learning is'],
      body: [
        ['**Deep learning** dùng **mạng nơ-ron nhân tạo** nhiều lớp — mô phỏng đơn giản cách nơ-ron não truyền tín hiệu.', '**Deep learning** uses **artificial neural networks** with many layers — a simplified copy of how brain neurons pass signals.'],
        ['Nó mạnh với dữ liệu phức tạp: ảnh, âm thanh, ngôn ngữ. Ví dụ: nhận ra chữ số viết tay.', 'It shines on complex data: images, audio, language. Example: recognising handwritten digits.'],
      ],
      focus: ['in'],
      stats: [[['—', '—']], [['—', '—']]],
    },
    {
      short: ['Các lớp', 'Layers'],
      title: ['Lớp nối lớp, mỗi lớp học một mức', 'Layer after layer, each learns a level'],
      body: [
        ['Mỗi nơ-ron nhân đầu vào với **trọng số (weight)**, cộng **bias**, rồi qua **hàm kích hoạt**. Cả lớp chuyển kết quả cho lớp sau.', 'Each neuron multiplies its inputs by **weights**, adds a **bias**, then applies an **activation function**. The layer passes its output on.'],
        ['Lớp đầu học nét và cạnh, lớp sau ghép thành hình dạng — mạng **tự học đặc trưng**, không cần ai thiết kế feature.', 'Early layers learn strokes and edges, later ones combine them into shapes — the network **learns its own features**.'],
      ],
      focus: ['h1', 'h2', 'out'],
      goal: 1,
    },
    {
      short: ['Lan xuôi', 'Forward'],
      title: ['Lan truyền xuôi: ra một dự đoán', 'Forward pass: make a prediction'],
      body: [
        ['Ảnh chữ “7” đi qua từng lớp tới lớp đầu ra, nơi có **xác suất cho 10 chữ số**.', 'An image of a “7” flows through every layer to the output, which gives **a probability for each of the 10 digits**.'],
        ['Lúc đầu trọng số ngẫu nhiên, nên mạng đoán sai: “1” với 42%.', 'The weights start random, so the guess is wrong: “1” at 42%.'],
      ],
      focus: ['out'],
      mark: { out: 'bad' },
      packets: [
        { e: 'in>h1', t: ['784 số', '784 numbers'] },
        { e: 'h1>h2', t: ['nét', 'strokes'] },
        { e: 'h2>out', t: ['hình dạng', 'shapes'] },
      ],
      stats: [[['—', '—']], [['1 (42%)', '1 (42%)'], 'bad']],
      goal: 2,
    },
    {
      short: ['Mất mát', 'Loss'],
      kind: 'problem',
      title: ['Hàm mất mát đo độ sai', 'The loss function measures the error'],
      body: [['So dự đoán với **nhãn thật** (7). Khoảng cách giữa hai cái là **loss** — càng lớn là càng sai.', 'Compare the guess with the **true label** (7). The gap between them is the **loss** — the bigger, the more wrong.']],
      focus: ['loss'],
      packets: [
        { e: 'out>loss', t: ['đoán: 1 (42%)', 'guess: 1 (42%)'], tone: 'bad' },
        { e: 'lbl>loss', t: ['đúng: 7', 'truth: 7'], tone: 'ok', par: true },
      ],
      stats: [[['2,30', '2.30'], 'bad'], [['1 (42%)', '1 (42%)'], 'bad']],
    },
    {
      short: ['Lan ngược', 'Backprop'],
      kind: 'fix',
      title: ['Lan truyền ngược: chỉnh trọng số', 'Backpropagation: adjust the weights'],
      body: [
        ['**Backpropagation** tính xem mỗi trọng số góp bao nhiêu vào lỗi; **gradient descent** chỉnh từng trọng số một chút theo hướng làm loss giảm.', '**Backpropagation** works out how much each weight contributed to the error; **gradient descent** nudges every weight a little in the direction that lowers the loss.'],
      ],
      focus: ['loss', 'h1'],
      packets: [{ e: 'loss>h1', t: ['chỉnh trọng số', 'adjust weights'], tone: 'acc' }],
      goal: 3,
    },
    {
      short: ['Lặp', 'Repeat'],
      kind: 'fix',
      title: ['Lặp với hàng chục nghìn ảnh', 'Repeat over tens of thousands of images'],
      body: [
        ['Một lượt qua toàn bộ dữ liệu là một **epoch**. Sau nhiều epoch, loss giảm dần và mạng đoán đúng “7” với 97%.', 'One pass over all the data is an **epoch**. After many epochs the loss falls and the network says “7” with 97%.'],
        ['Huấn luyện mạng lớn cần **nhiều dữ liệu** và **GPU**.', 'Training big networks needs **lots of data** and **GPUs**.'],
      ],
      focus: ['out'],
      mark: { out: 'ok' },
      packets: [
        { e: 'in>h1', t: ['ảnh “7”', 'image “7”'] },
        { e: 'h1>h2', t: ['nét', 'strokes'] },
        { e: 'h2>out', t: ['7 (97%)', '7 (97%)'], tone: 'ok' },
      ],
      stats: [[['0,08', '0.08'], 'ok'], [['7 (97%)', '7 (97%)'], 'ok']],
      changed: [['~', ['loss: 2,30 → 0,08', 'loss: 2.30 → 0.08']]],
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [
        ['Deep learning là nền của **computer vision**, **nhận dạng giọng nói** và **mô hình ngôn ngữ lớn** — Transformer cũng là một kiến trúc mạng nơ-ron sâu.', 'Deep learning powers **computer vision**, **speech recognition** and **large language models** — the Transformer is itself a deep network architecture.'],
        ['Từ khoá: mạng nơ-ron nhiều lớp, trọng số, hàm kích hoạt, loss, backpropagation, epoch.', 'Keywords: multi-layer neural network, weights, activation function, loss, backpropagation, epoch.'],
      ],
      goal: 4,
    },
  ],
};

/* ============================================================================ AZURE ML */
const AZUREML: LessonBody = {
  goals: [
    ['Workspace và data asset', 'The workspace and data assets'],
    ['Compute instance và compute cluster', 'Compute instances and compute clusters'],
    ['Automated ML và designer', 'Automated ML and the designer'],
    ['Model registry và endpoint', 'The model registry and endpoints'],
  ],
  stats: [['MÔ HÌNH TỐT NHẤT', 'BEST MODEL'], ['TRIỂN KHAI', 'DEPLOYED']],
  nodes: [
    { id: 'data', x: 95, y: 60, w: 176, label: ['Data asset', 'Data asset'], sub: ['dữ liệu đã đăng ký', 'registered data'], icon: 'db' },
    { id: 'cmp', x: 95, y: 240, w: 176, label: ['Compute', 'Compute'], sub: ['instance / cluster', 'instance / cluster'], icon: 'cloud', at: 1 },
    { id: 'auto', x: 318, y: 60, w: 186, label: ['Automated ML', 'Automated ML'], sub: ['tự thử nhiều mô hình', 'tries many models'], icon: 'spark', at: 2 },
    { id: 'des', x: 318, y: 240, w: 186, label: ['Designer', 'Designer'], sub: ['kéo–thả pipeline', 'drag-and-drop pipeline'], icon: 'grid', at: 3 },
    { id: 'reg', x: 530, y: 150, w: 166, label: ['Model registry', 'Model registry'], sub: ['lưu phiên bản', 'stores versions'], icon: 'box', at: 4 },
    { id: 'rt', x: 686, y: 60, w: 136, label: ['Real-time', 'Real-time'], sub: ['online endpoint', 'online endpoint'], icon: 'cloud', at: 5 },
    { id: 'batch', x: 686, y: 240, w: 136, label: ['Batch', 'Batch'], sub: ['chấm theo lô', 'scores in bulk'], icon: 'grid', at: 5 },
  ],
  edges: [
    { from: 'data', to: 'auto' },
    { from: 'cmp', to: 'auto' },
    { from: 'data', to: 'des' },
    { from: 'cmp', to: 'des' },
    { from: 'auto', to: 'reg' },
    { from: 'des', to: 'reg' },
    { from: 'reg', to: 'rt' },
    { from: 'reg', to: 'batch' },
  ],
  steps: [
    {
      short: ['Dữ liệu', 'Data'],
      title: ['Workspace và data asset', 'The workspace and data assets'],
      body: [
        ['**Azure Machine Learning workspace** là nơi chứa mọi thứ của dự án ML: dữ liệu, máy tính toán, các lần chạy thử, mô hình, endpoint.', 'An **Azure Machine Learning workspace** holds everything for an ML project: data, compute, experiment runs, models, endpoints.'],
        ['**Data asset** là tham chiếu có phiên bản tới dữ liệu (tệp trong datastore, bảng…), để mọi người dùng cùng một bản.', 'A **data asset** is a versioned reference to data (files in a datastore, tables…), so everyone uses the same copy.'],
      ],
      focus: ['data'],
      stats: [[['—', '—']], [['—', '—']]],
      goal: 1,
    },
    {
      short: ['Compute', 'Compute'],
      title: ['Chọn máy để chạy', 'Choose where it runs'],
      body: [
        ['**Compute instance**: một máy cho một người, để viết notebook và thử nghiệm. **Compute cluster**: nhiều node, tự tăng khi có việc và về 0 khi rảnh — dùng để huấn luyện.', 'A **compute instance** is one machine for one person, for notebooks and experiments. A **compute cluster** has many nodes that scale up for jobs and back to 0 when idle — used for training.'],
        ['Khi triển khai, mô hình chạy trên **managed endpoint** hoặc Kubernetes.', 'For deployment, models run on **managed endpoints** or Kubernetes.'],
      ],
      focus: ['cmp'],
      tags: [{ n: 'cmp', t: ['cluster: 0 → 4 node khi chạy', 'cluster: 0 → 4 nodes while running'], tone: 'acc' }],
      goal: 2,
    },
    {
      short: ['AutoML', 'AutoML'],
      title: ['Automated ML: để máy thử hộ', 'Automated ML: let the machine try for you'],
      body: [
        ['Chọn dữ liệu, cột label, loại bài toán (classification, regression, dự báo chuỗi thời gian…) và chỉ số chính. **AutoML** thử nhiều thuật toán và tham số, rồi xếp hạng.', 'Pick the data, the label column, the task (classification, regression, time-series forecasting…) and the primary metric. **AutoML** tries many algorithms and settings, then ranks them.'],
        ['Không cần viết code.', 'No code required.'],
      ],
      focus: ['auto'],
      packets: [
        { e: 'data>auto', t: ['bảng khách hàng', 'customer table'] },
        { e: 'cmp>auto', t: ['4 node', '4 nodes'], par: true },
      ],
      card: {
        cap: ['BẢNG XẾP HẠNG AUTOML', 'AUTOML LEADERBOARD'],
        lines: [
          ['1. VotingEnsemble        AUC 0.93', '1. VotingEnsemble        AUC 0.93', 'ok'],
          ['2. LightGBM              AUC 0.91', '2. LightGBM              AUC 0.91', 'code'],
          ['3. LogisticRegression    AUC 0.86', '3. LogisticRegression    AUC 0.86', 'code'],
        ],
      },
      stats: [[['VotingEnsemble', 'VotingEnsemble'], 'acc'], [['—', '—']]],
    },
    {
      short: ['Designer', 'Designer'],
      title: ['Designer: kéo thả thành pipeline', 'Designer: drag and drop a pipeline'],
      body: [
        ['Trên canvas, kéo các khối: chọn cột → làm sạch → **split data** → **train model** → **score model** → **evaluate model**, rồi nối lại.', 'On a canvas, drag blocks: select columns → clean → **split data** → **train model** → **score model** → **evaluate model**, and connect them.'],
        ['Từ pipeline huấn luyện, designer tạo **pipeline suy luận (inference)** để triển khai.', 'From the training pipeline, the designer builds an **inference pipeline** for deployment.'],
      ],
      focus: ['des'],
      packets: [
        { e: 'data>des', t: ['bảng khách hàng', 'customer table'] },
        { e: 'cmp>des', t: ['cluster', 'cluster'], par: true },
      ],
      goal: 3,
    },
    {
      short: ['Đăng ký', 'Register'],
      title: ['Lưu mô hình vào registry', 'Save the model to the registry'],
      body: [['**Model registry** lưu mô hình theo **phiên bản**, kèm chỉ số và nguồn gốc dữ liệu — để biết đang chạy bản nào và quay lại bản cũ khi cần.', 'The **model registry** keeps models by **version**, with metrics and data lineage — so you know what is running and can roll back.']],
      focus: ['reg'],
      packets: [{ e: 'auto>reg', t: ['v3 · AUC 0.93', 'v3 · AUC 0.93'], tone: 'acc' }],
    },
    {
      short: ['Triển khai', 'Deploy'],
      kind: 'fix',
      title: ['Real-time hay batch endpoint?', 'Real-time or batch endpoint?'],
      body: [
        ['**Real-time (online) endpoint**: trả kết quả ngay cho từng request — ví dụ web chấm điểm khi khách vừa điền đơn.', 'A **real-time (online) endpoint** answers each request immediately — e.g. scoring a customer as they submit a form.'],
        ['**Batch endpoint**: chạy trên nhiều dữ liệu một lúc, theo lịch — ví dụ chấm điểm toàn bộ khách mỗi đêm. Cả hai gọi qua REST URL + key hoặc token.', 'A **batch endpoint** scores lots of data at once on a schedule — e.g. every customer each night. Both are called via a REST URL + key or token.'],
      ],
      focus: ['rt', 'batch'],
      packets: [
        { e: 'reg>rt', t: ['v3', 'v3'], tone: 'ok' },
        { e: 'reg>batch', t: ['v3', 'v3'], tone: 'ok', par: true },
      ],
      stats: [[['VotingEnsemble', 'VotingEnsemble'], 'acc'], [['real-time + batch', 'real-time + batch'], 'ok']],
      goal: 4,
    },
    {
      short: ['Tóm tắt', 'Recap'],
      kind: 'recap',
      title: ['Nhớ cho đề thi', 'What to remember for the exam'],
      body: [['Phần này chỉ có trong AI-900, AI-901 không thi. AutoML cũng là phương án Microsoft gợi ý để thay Custom Vision (ngừng 25/09/2028).', 'This is AI-900 only; AI-901 does not test it. AutoML is also what Microsoft suggests to replace Custom Vision (retiring 25 Sep 2028).']],
      card: {
        cap: ['TÌNH HUỐNG → LỰA CHỌN', 'SCENARIO → CHOICE'],
        lines: [
          ['không viết code, tự tìm thuật toán tốt nhất → Automated ML', 'no code, find the best algorithm automatically → Automated ML', 'code'],
          ['kéo thả các bước trên canvas → Designer', 'drag and drop steps on a canvas → Designer', 'code'],
          ['huấn luyện cần nhiều máy, tự co giãn → Compute cluster', 'training needs many machines that auto-scale → Compute cluster', 'code'],
          ['dự đoán ngay khi người dùng gửi → Real-time endpoint', 'predict as soon as the user submits → Real-time endpoint', 'code'],
          ['chấm điểm hàng loạt theo lịch → Batch endpoint', 'score in bulk on a schedule → Batch endpoint', 'code'],
        ],
      },
    },
  ],
};

export const BODIES_D2 = { prep: PREP, cluster: CLUSTER, deep: DEEP, azureml: AZUREML };
