import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../core/i18n.service';
import { KNOWLEDGE_VERSION } from '../core/knowledge';
import type { DiagramName } from '../core/diagrams';
import { EXAM_TARGET, PLAN_PHASES } from '../core/plan';

const DAY = 86_400_000;
/** 'YYYY-MM-DD' → nửa đêm giờ địa phương */
function dayOf(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}
function ddmm(s: string): string {
  const [, m, d] = s.split('-');
  return `${d}/${m}`;
}

let seq = 0;

type Pair = readonly [string, string];

/** Tiêu đề hiển thị phía trên mỗi hình. */
const TITLES: Record<DiagramName, Pair> = {
  timeline: ['Dòng thời gian: dịch vụ nào đã ngừng, đề nào đang thi', 'Timeline: which services are gone, which exam is live'],
  'ai901-weights': ['Tỉ trọng hai phần của đề AI-901', 'The two parts of AI-901 and their weight'],
  'workload-input': ['Nhìn dữ liệu đầu vào để đoán loại workload', 'Look at the input data to spot the workload'],
  'rai-six': ['6 nguyên tắc AI có trách nhiệm và từ khoá nhận biết', 'The 6 responsible AI principles and their tell-tale words'],
  'ml-types': ['Regression, classification và clustering khác nhau thế nào', 'How regression, classification and clustering differ'],
  'train-split': ['Chia dữ liệu theo hàng thành tập huấn luyện và tập kiểm định', 'Split rows into training and validation sets'],
  confusion: ['Confusion matrix và các chỉ số đánh giá', 'Confusion matrix and evaluation metrics'],
  transformer: ['Mô hình ngôn ngữ sinh từ tiếp theo như thế nào', 'How a language model produces the next word'],
  'cv-tasks': ['Cùng một bức ảnh, bốn bài toán thị giác máy tính', 'One picture, four computer vision tasks'],
  'search-pipeline': ['Luồng knowledge mining với Foundry IQ (Azure AI Search)', 'The knowledge mining pipeline in Foundry IQ (Azure AI Search)'],
  'text-analysis': ['Một câu, bốn kiểu phân tích văn bản', 'One sentence, four kinds of text analysis'],
  speech: ['Các năng lực giọng nói', 'Speech capabilities'],
  rag: ['RAG: trả lời dựa trên tài liệu của bạn', 'RAG: answers grounded in your own documents'],
  agent: ['Agent: mô hình + hướng dẫn + công cụ', 'Agent: model + instructions + tools'],
  'content-understanding': ['Content Understanding: từ tệp thô ra dữ liệu có cấu trúc', 'Content Understanding: from raw files to structured data'],
  'plan-gantt': ['Lịch 4 tuần trên một trục thời gian', 'The 4 weeks on one timeline'],
  'foundry-lab': ['Các bước lab trên Microsoft Foundry và đoạn code đề hay hỏi', 'The Microsoft Foundry lab steps and the code the exam asks about'],
  'exam-week': ['Tuần thi: làm gì trước, trong và sau khi thi', 'Exam week: before, during and after the exam'],
};

@Component({
  selector: 'app-diagram',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="dg">
      <figcaption>{{ title() }}</figcaption>
      <div class="dg-scroll">
        @switch (name()) {
          <!-- ======================= DÒNG THỜI GIAN ======================= -->
          @case ('timeline') {
            <svg viewBox="0 0 720 210" role="img" [attr.aria-label]="title()">
              <line x1="24" y1="100" x2="700" y2="100" class="axis" />
              @for (e of events(); track $index) {
                <g [attr.transform]="'translate(' + (58 + $index * 86) + ',0)'">
                  @if ($index % 2 === 0) {
                    <line x1="0" y1="80" x2="0" y2="93" class="tick" />
                    <text x="0" y="40" class="c b sm">{{ e.d }}</text>
                    <text x="0" y="58" class="c xs">{{ e.a }}</text>
                    <text x="0" y="73" class="c xs mut">{{ e.b }}</text>
                  } @else {
                    <line x1="0" y1="107" x2="0" y2="120" class="tick" />
                    <text x="0" y="137" class="c b sm">{{ e.d }}</text>
                    <text x="0" y="155" class="c xs">{{ e.a }}</text>
                    <text x="0" y="170" class="c xs mut">{{ e.b }}</text>
                  }
                  <circle cx="0" cy="100" r="7" [attr.class]="'dot ' + e.k" />
                </g>
              }
              <g transform="translate(24,196)">
                <circle cx="6" cy="-4" r="5" class="dot bad" /><text x="16" y="0" class="xs">{{ L('đã ngừng', 'retired') }}</text>
                <circle cx="116" cy="-4" r="5" class="dot acc" /><text x="126" y="0" class="xs">{{ L('kỳ thi', 'exam') }}</text>
                <circle cx="206" cy="-4" r="5" class="dot chk" /><text x="216" y="0" class="xs">{{ L('ngày đối chiếu', 'checked on') }}</text>
                <circle cx="336" cy="-4" r="5" class="dot warn" /><text x="346" y="0" class="xs">{{ L('sắp ngừng', 'retiring') }}</text>
              </g>
            </svg>
          }

          <!-- ======================= TỈ TRỌNG AI-901 ======================= -->
          @case ('ai901-weights') {
            <svg viewBox="0 0 720 160" role="img" [attr.aria-label]="title()">
              <rect x="20" y="16" width="289" height="50" rx="8" class="seg-a" />
              <rect x="311" y="16" width="389" height="50" rx="8" class="seg-b" />
              <text x="36" y="48" class="big b">40–45%</text>
              <text x="112" y="47" class="b">{{ L('Khái niệm AI', 'AI concepts') }}</text>
              <text x="327" y="48" class="big b on-acc">55–60%</text>
              <text x="403" y="47" class="b on-acc">{{ L('Triển khai bằng Microsoft Foundry', 'Implement with Microsoft Foundry') }}</text>
              @for (s of weightsA(); track $index) {
                <text x="28" [attr.y]="92 + $index * 19" class="sm">• {{ s }}</text>
              }
              @for (s of weightsB(); track $index) {
                <text x="319" [attr.y]="92 + $index * 19" class="sm">• {{ s }}</text>
              }
            </svg>
          }

          <!-- ======================= WORKLOAD THEO ĐẦU VÀO ======================= -->
          @case ('workload-input') {
            <svg viewBox="0 0 720 272" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              <text x="20" y="16" class="cap">{{ L('DỮ LIỆU ĐẦU VÀO', 'INPUT DATA') }}</text>
              <text x="300" y="16" class="cap">{{ L('WORKLOAD VÀ VÍ DỤ', 'WORKLOAD AND EXAMPLES') }}</text>
              @for (r of workloads(); track $index) {
                <g [attr.transform]="'translate(0,' + (28 + $index * 48) + ')'">
                  <rect x="20" y="0" width="200" height="40" rx="8" class="box" />
                  <text x="120" y="25" class="c b">{{ r.input }}</text>
                  <line x1="224" y1="20" x2="294" y2="20" class="arrow" [attr.marker-end]="mk" />
                  <rect x="300" y="0" width="400" height="40" rx="8" [attr.class]="$index === 4 ? 'box acc' : 'box'" />
                  <text x="315" y="17" class="b">{{ r.name }}</text>
                  <text x="315" y="33" class="xs mut">{{ r.ex }}</text>
                </g>
              }
            </svg>
          }

          <!-- ======================= 6 NGUYÊN TẮC ======================= -->
          @case ('rai-six') {
            <svg viewBox="0 0 720 222" role="img" [attr.aria-label]="title()">
              @for (p of principles(); track $index) {
                <g [attr.transform]="'translate(' + (20 + ($index % 3) * 232) + ',' + (10 + ($index >= 3 ? 107 : 0)) + ')'">
                  <rect x="0" y="0" width="216" height="98" rx="10" class="box" />
                  <rect x="0" y="0" width="5" height="98" rx="2" class="stripe" />
                  <text x="16" y="24" class="b">{{ p.name }}</text>
                  @if (p.vi) {
                    <text x="16" y="42" class="xs mut">{{ p.vi }}</text>
                  }
                  <text x="16" [attr.y]="p.vi ? 66 : 50" class="xs">{{ p.k1 }}</text>
                  <text x="16" [attr.y]="p.vi ? 82 : 66" class="xs">{{ p.k2 }}</text>
                </g>
              }
            </svg>
          }

          <!-- ======================= REGRESSION / CLASSIFICATION / CLUSTERING ======================= -->
          @case ('ml-types') {
            <svg viewBox="0 0 720 244" role="img" [attr.aria-label]="title()">
              @for (p of mlPanels(); track $index) {
                <g [attr.transform]="'translate(' + (20 + $index * 232) + ',8)'">
                  <rect x="0" y="0" width="216" height="228" rx="10" class="box" />
                  <text x="108" y="24" class="c b">{{ p.t }}</text>
                  <text x="108" y="42" class="c xs mut">{{ p.s }}</text>
                  <line x1="26" y1="186" x2="204" y2="186" class="axis thin" />
                  <line x1="26" y1="186" x2="26" y2="58" class="axis thin" />
                  <text x="108" y="206" class="c xs">{{ p.ex }}</text>
                  <text x="108" y="221" class="c xs mut">{{ p.lab }}</text>
                </g>
              }
              <!-- regression -->
              <g transform="translate(20,8)">
                @for (pt of regPts; track $index) {
                  <circle [attr.cx]="pt[0]" [attr.cy]="pt[1]" r="4.5" class="pt" />
                }
                <line x1="34" y1="178" x2="198" y2="76" class="fit" />
              </g>
              <!-- classification -->
              <g transform="translate(252,8)">
                <line x1="58" y1="182" x2="196" y2="66" class="boundary" />
                @for (pt of clsA; track $index) {
                  <circle [attr.cx]="pt[0]" [attr.cy]="pt[1]" r="5" class="pt-ok" />
                }
                @for (pt of clsB; track $index) {
                  <rect [attr.x]="pt[0] - 4.5" [attr.y]="pt[1] - 4.5" width="9" height="9" class="pt-bad" />
                }
              </g>
              <!-- clustering -->
              <g transform="translate(484,8)">
                <ellipse cx="62" cy="96" rx="26" ry="22" class="ring r1" />
                <ellipse cx="152" cy="92" rx="26" ry="22" class="ring r2" />
                <ellipse cx="106" cy="160" rx="26" ry="20" class="ring r3" />
                @for (pt of clusterPts; track $index) {
                  <circle [attr.cx]="pt[0]" [attr.cy]="pt[1]" r="4.5" class="pt" />
                }
              </g>
            </svg>
          }

          <!-- ======================= CHIA TRAIN / VALIDATION ======================= -->
          @case ('train-split') {
            <svg viewBox="0 0 720 196" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              <text x="20" y="18" class="cap">{{ L('DỮ LIỆU — MỖI HÀNG LÀ 1 MẪU', 'DATA — ONE ROW PER SAMPLE') }}</text>
              @for (i of rows; track i) {
                <rect x="20" [attr.y]="28 + i * 14" width="190" height="10" rx="3" [attr.class]="valRows.includes(i) ? 'row-val' : 'row-tr'" />
              }
              <text x="20" y="188" class="xs mut">{{ L('chia NGẪU NHIÊN theo HÀNG, không theo cột', 'split RANDOMLY by ROW, not by column') }}</text>
              <line x1="214" y1="70" x2="286" y2="59" class="arrow" [attr.marker-end]="mk" />
              <line x1="214" y1="125" x2="286" y2="135" class="arrow" [attr.marker-end]="mk" />
              <rect x="290" y="34" width="180" height="50" rx="8" class="box ok" />
              <text x="380" y="55" class="c b">{{ L('Tập huấn luyện ~70%', 'Training set ~70%') }}</text>
              <text x="380" y="73" class="c xs mut">{{ L('mô hình học từ đây', 'the model learns from it') }}</text>
              <rect x="290" y="110" width="180" height="50" rx="8" class="box warn" />
              <text x="380" y="131" class="c b">{{ L('Tập kiểm định ~30%', 'Validation set ~30%') }}</text>
              <text x="380" y="149" class="c xs mut">{{ L('mô hình chưa từng thấy', 'unseen by the model') }}</text>
              <line x1="472" y1="59" x2="526" y2="59" class="arrow" [attr.marker-end]="mk" />
              <line x1="472" y1="135" x2="526" y2="135" class="arrow" [attr.marker-end]="mk" />
              <rect x="530" y="34" width="170" height="50" rx="8" class="box" />
              <text x="615" y="64" class="c b">Train Model</text>
              <rect x="530" y="110" width="170" height="50" rx="8" class="box acc" />
              <text x="615" y="131" class="c b">Score + Evaluate</text>
              <text x="615" y="149" class="c xs mut">{{ L('so dự đoán với nhãn thật', 'compare with true labels') }}</text>
              <line x1="615" y1="86" x2="615" y2="106" class="arrow dash" [attr.marker-end]="mk" />
            </svg>
          }

          <!-- ======================= CONFUSION MATRIX ======================= -->
          @case ('confusion') {
            <svg viewBox="0 0 720 212" role="img" [attr.aria-label]="title()">
              <text x="230" y="28" class="c b sm">{{ L('Dự đoán: CÓ', 'Predicted: YES') }}</text>
              <text x="350" y="28" class="c b sm">{{ L('Dự đoán: KHÔNG', 'Predicted: NO') }}</text>
              <text x="160" y="80" class="r b sm">{{ L('Thực tế: CÓ', 'Actual: YES') }}</text>
              <text x="160" y="150" class="r b sm">{{ L('Thực tế: KHÔNG', 'Actual: NO') }}</text>
              <rect x="170" y="40" width="118" height="68" class="cell ok" />
              <rect x="290" y="40" width="118" height="68" class="cell bad" />
              <rect x="170" y="110" width="118" height="68" class="cell bad" />
              <rect x="290" y="110" width="118" height="68" class="cell ok" />
              <text x="229" y="72" class="c big b">TP</text>
              <text x="229" y="94" class="c xs">{{ L('đúng là có', 'true positive') }}</text>
              <text x="349" y="72" class="c big b">FN</text>
              <text x="349" y="94" class="c xs">{{ L('bỏ sót', 'missed') }}</text>
              <text x="229" y="142" class="c big b">FP</text>
              <text x="229" y="164" class="c xs">{{ L('báo nhầm', 'false alarm') }}</text>
              <text x="349" y="142" class="c big b">TN</text>
              <text x="349" y="164" class="c xs">{{ L('đúng là không', 'true negative') }}</text>
              @for (f of formulas(); track $index) {
                <text x="440" [attr.y]="56 + $index * 26" class="sm"><tspan class="b">{{ f[0] }}</tspan> {{ f[1] }}</text>
              }
              <text x="20" y="204" class="sm">
                <tspan class="b">Regression:</tspan>
                {{ L('R² càng gần 1 càng tốt · RMSE càng nhỏ càng tốt', 'R² closer to 1 is better · smaller RMSE is better') }}
              </text>
            </svg>
          }

          <!-- ======================= TRANSFORMER ======================= -->
          @case ('transformer') {
            <svg viewBox="0 0 720 206" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              <text x="20" y="22" class="cap">{{ L('1. VĂN BẢN', '1. TEXT') }}</text>
              <text x="200" y="22" class="cap">2. TOKEN</text>
              <text x="330" y="22" class="cap">3. EMBEDDING</text>
              <text x="480" y="22" class="cap">{{ L('4. MÔ HÌNH', '4. MODEL') }}</text>
              <text x="600" y="22" class="cap">{{ L('5. TỪ KẾ TIẾP', '5. NEXT TOKEN') }}</text>
              <rect x="20" y="72" width="140" height="56" rx="8" class="box" />
              <text x="90" y="96" class="c">{{ L('“Con mèo nằm', '“The cat sat') }}</text>
              <text x="90" y="114" class="c">{{ L('trên …”', 'on …”') }}</text>
              @for (tk of tokens(); track $index) {
                <rect x="200" [attr.y]="40 + $index * 34" width="96" height="26" rx="6" class="box acc" />
                <text x="248" [attr.y]="58 + $index * 34" class="c mono">{{ tk }}</text>
                <rect x="330" [attr.y]="40 + $index * 34" width="122" height="26" rx="6" class="box" />
                <text x="391" [attr.y]="58 + $index * 34" class="c mono xs">{{ vectors[$index] }}</text>
              }
              <rect x="480" y="40" width="100" height="128" rx="10" class="box strong" />
              <text x="530" y="78" class="c b">Transformer</text>
              <text x="530" y="98" class="c sm">self-attention</text>
              <text x="530" y="124" class="c xs mut">{{ L('mọi token', 'every token') }}</text>
              <text x="530" y="140" class="c xs mut">{{ L('nhìn nhau', 'sees the others') }}</text>
              @for (c of nextTokens(); track $index) {
                <text x="604" [attr.y]="58 + $index * 38" class="sm"><tspan class="b">{{ c[0] }}</tspan> {{ c[1] }}%</text>
                <rect x="604" [attr.y]="64 + $index * 38" [attr.width]="+c[1] * 1.5" height="8" rx="3" [attr.class]="$index === 0 ? 'bar-a' : 'bar'" />
              }
              <line x1="162" y1="100" x2="196" y2="100" class="arrow" [attr.marker-end]="mk" />
              <line x1="298" y1="100" x2="326" y2="100" class="arrow" [attr.marker-end]="mk" />
              <line x1="454" y1="100" x2="476" y2="100" class="arrow" [attr.marker-end]="mk" />
              <line x1="582" y1="100" x2="598" y2="100" class="arrow" [attr.marker-end]="mk" />
              <text x="20" y="196" class="xs">
                <tspan class="b">temperature / top_p:</tspan> {{ L('độ ngẫu nhiên khi chọn từ', 'randomness of the pick') }}
                · <tspan class="b">max_tokens:</tspan> {{ L('độ dài tối đa câu trả lời', 'maximum answer length') }}
              </text>
            </svg>
          }

          <!-- ======================= 4 BÀI TOÁN THỊ GIÁC ======================= -->
          @case ('cv-tasks') {
            <svg viewBox="0 0 720 200" role="img" [attr.aria-label]="title()">
              @for (p of cvPanels(); track $index) {
                <g [attr.transform]="'translate(' + (12 + $index * 177) + ',0)'">
                  <text x="82" y="18" class="c b sm">{{ p.t }}</text>
                  <g transform="translate(0,28)">
                    <rect x="0" y="0" width="165" height="118" rx="8" class="frame" />
                    <rect x="0" y="96" width="165" height="22" class="road" />
                    <rect x="14" y="68" width="64" height="24" rx="5" class="car" />
                    <rect x="28" y="56" width="34" height="14" rx="4" class="car" />
                    <circle cx="30" cy="93" r="6" class="wheel" />
                    <circle cx="62" cy="93" r="6" class="wheel" />
                    <rect x="34" y="78" width="26" height="9" rx="1" class="plate" />
                    <circle cx="122" cy="44" r="8" class="person" />
                    <rect x="114" y="54" width="16" height="30" rx="5" class="person" />
                    <line x1="118" y1="84" x2="116" y2="98" class="limb" />
                    <line x1="126" y1="84" x2="128" y2="98" class="limb" />
                    @switch ($index) {
                      @case (0) {
                        <rect x="6" y="6" width="74" height="18" rx="4" class="tag-acc" />
                        <text x="43" y="19" class="c xs on-acc b">{{ L('đường phố', 'street') }}</text>
                      }
                      @case (1) {
                        <rect x="9" y="52" width="74" height="48" class="hl" />
                        <text x="10" y="48" class="xs b hl-t">car 0.95</text>
                        <rect x="108" y="33" width="28" height="68" class="hl hl2" />
                        <text x="100" y="29" class="xs b hl2-t">person</text>
                      }
                      @case (2) {
                        <rect x="30" y="74" width="34" height="17" class="hl" />
                      }
                      @case (3) {
                        <rect x="110" y="32" width="24" height="24" class="hl" />
                      }
                    }
                  </g>
                  <text x="82" y="166" class="c xs mut">{{ p.o1 }}</text>
                  <text x="82" y="183" class="c xs b">{{ p.o2 }}</text>
                </g>
              }
            </svg>
          }

          <!-- ======================= KNOWLEDGE MINING ======================= -->
          @case ('search-pipeline') {
            <svg viewBox="0 0 720 168" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              @for (s of searchSteps(); track $index) {
                <g [attr.transform]="'translate(' + (14 + $index * 141) + ',24)'">
                  <rect x="0" y="0" width="122" height="78" rx="9" [attr.class]="s.cls" />
                  <text x="61" y="26" class="c b sm">{{ s.t }}</text>
                  <text x="61" y="46" class="c xs mut">{{ s.a }}</text>
                  <text x="61" y="62" class="c xs mut">{{ s.b }}</text>
                  @if ($index < 4) {
                    <line x1="124" y1="39" x2="139" y2="39" class="arrow" [attr.marker-end]="mk" />
                  }
                </g>
              }
              <text x="20" y="134" class="xs">
                <tspan class="b">{{ L('Tên mới:', 'New name:') }}</tspan> Foundry IQ (Azure AI Search).
                {{ L('Skillset là tuỳ chọn — bỏ đi vẫn truy vấn index được.', 'The skillset is optional — the index is still queryable without it.') }}
              </text>
              <text x="20" y="154" class="xs mut">
                {{ L('Dữ liệu nạp vào index ở dạng JSON; index cũng là nguồn tri thức cho RAG và agent.', 'Data lands in the index as JSON; the index is also the knowledge source for RAG and agents.') }}
              </text>
            </svg>
          }

          <!-- ======================= PHÂN TÍCH VĂN BẢN ======================= -->
          @case ('text-analysis') {
            <svg viewBox="0 0 720 222" role="img" [attr.aria-label]="title()">
              <rect x="20" y="10" width="680" height="48" rx="9" class="box" />
              <text x="36" y="39" class="sent">
                @for (s of sentence(); track $index) {
                  <tspan [attr.class]="s[1]">{{ s[0] }}</tspan>
                }
              </text>
              @for (b of taBoxes(); track $index) {
                <g [attr.transform]="'translate(' + (20 + $index * 173) + ',90)'">
                  <line x1="80" y1="-30" x2="80" y2="-4" class="arrow" />
                  <rect x="0" y="0" width="160" height="120" rx="9" class="box" />
                  <text x="14" y="24" class="b sm">{{ b.t }}</text>
                  @for (l of b.lines; track $index) {
                    <text x="14" [attr.y]="48 + $index * 20" [attr.class]="'xs ' + (b.cls || (l.startsWith('+') ? 'pos' : l.startsWith('−') ? 'neg' : ''))">{{ l }}</text>
                  }
                </g>
              }
            </svg>
          }

          <!-- ======================= SPEECH ======================= -->
          @case ('speech') {
            <svg viewBox="0 0 720 192" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              @for (r of speechRows(); track $index) {
                <g [attr.transform]="'translate(0,' + (12 + $index * 44) + ')'">
                  <rect x="20" y="0" width="180" height="34" rx="8" class="box" />
                  <text x="110" y="22" class="c sm">{{ r[0] }}</text>
                  <line x1="202" y1="17" x2="258" y2="17" class="arrow" [attr.marker-end]="mk" />
                  <rect x="262" y="0" width="196" height="34" rx="8" [attr.class]="$index === 3 ? 'box xtra' : 'box acc'" />
                  <text x="360" y="22" class="c b sm">{{ r[1] }}</text>
                  <line x1="460" y1="17" x2="516" y2="17" class="arrow" [attr.marker-end]="mk" />
                  <rect x="520" y="0" width="180" height="34" rx="8" class="box" />
                  <text x="610" y="22" class="c sm">{{ r[2] }}</text>
                </g>
              }
            </svg>
          }

          <!-- ======================= RAG ======================= -->
          @case ('rag') {
            <svg viewBox="0 0 720 212" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              @for (s of ragSteps(); track $index) {
                <g [attr.transform]="'translate(' + s.x + ',' + s.y + ')'">
                  <rect x="0" y="0" width="200" height="54" rx="9" [attr.class]="s.cls" />
                  <text x="100" y="23" class="c b sm">{{ s.t }}</text>
                  <text x="100" y="41" class="c xs mut">{{ s.s }}</text>
                </g>
              }
              <line x1="222" y1="47" x2="256" y2="47" class="arrow" [attr.marker-end]="mk" />
              <line x1="462" y1="47" x2="496" y2="47" class="arrow" [attr.marker-end]="mk" />
              <line x1="600" y1="76" x2="600" y2="120" class="arrow" [attr.marker-end]="mk" />
              <line x1="498" y1="151" x2="464" y2="151" class="arrow" [attr.marker-end]="mk" />
              <line x1="258" y1="151" x2="224" y2="151" class="arrow" [attr.marker-end]="mk" />
              <text x="20" y="204" class="xs">
                <tspan class="b">Grounding:</tspan>
                {{ L('mô hình trả lời dựa trên dữ liệu bạn đưa vào, không chỉ dựa vào kiến thức lúc huấn luyện.', 'the model answers from the data you supply, not only from what it learned in training.') }}
              </text>
            </svg>
          }

          <!-- ======================= AGENT ======================= -->
          @case ('agent') {
            <svg viewBox="0 0 720 212" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              <rect x="20" y="78" width="150" height="54" rx="9" class="box" />
              <text x="95" y="101" class="c b">{{ L('Người dùng', 'User') }}</text>
              <text x="95" y="119" class="c xs mut">{{ L('giao việc, nhận kết quả', 'asks, gets results') }}</text>
              <line x1="172" y1="96" x2="256" y2="96" class="arrow" [attr.marker-end]="mk" />
              <line x1="256" y1="116" x2="172" y2="116" class="arrow" [attr.marker-end]="mk" />
              <rect x="260" y="24" width="210" height="160" rx="12" class="box strong" />
              <text x="365" y="50" class="c b big">Agent</text>
              @for (p of agentParts(); track $index) {
                <rect x="280" [attr.y]="66 + $index * 36" width="170" height="28" rx="6" class="box acc" />
                <text x="365" [attr.y]="85 + $index * 36" class="c sm">{{ p }}</text>
              }
              @for (t of agentTools(); track $index) {
                <line x1="472" y1="104" x2="536" [attr.y2]="36 + $index * 42" class="arrow" [attr.marker-end]="mk" />
                <rect x="540" [attr.y]="20 + $index * 42" width="160" height="32" rx="8" class="box" />
                <text x="620" [attr.y]="41 + $index * 42" class="c sm">{{ t }}</text>
              }
              <text x="20" y="204" class="xs">
                {{ L('Agent tự lập kế hoạch, gọi công cụ rồi trả lời. Tạo và thử trong Foundry portal (Foundry Agent Service).', 'An agent plans, calls tools, then answers. Build and test it in the Foundry portal (Foundry Agent Service).') }}
              </text>
            </svg>
          }

          <!-- ======================= CONTENT UNDERSTANDING ======================= -->
          @case ('content-understanding') {
            <svg viewBox="0 0 720 206" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              @for (s of cuInputs(); track $index) {
                <rect x="20" [attr.y]="18 + $index * 42" width="150" height="32" rx="8" class="box" />
                <text x="95" [attr.y]="39 + $index * 42" class="c sm">{{ s }}</text>
                <line x1="172" [attr.y1]="34 + $index * 42" x2="246" y2="100" class="arrow" [attr.marker-end]="mk" />
              }
              <rect x="250" y="50" width="190" height="100" rx="12" class="box strong" />
              <text x="345" y="78" class="c b">Content Understanding</text>
              <text x="345" y="100" class="c xs">{{ L('analyzer có sẵn hoặc', 'a prebuilt analyzer or') }}</text>
              <text x="345" y="116" class="c xs">{{ L('tự khai báo các trường', 'your own field schema') }}</text>
              <text x="345" y="132" class="c xs mut">in Foundry Tools</text>
              <line x1="442" y1="100" x2="496" y2="100" class="arrow" [attr.marker-end]="mk" />
              <rect x="500" y="18" width="200" height="158" rx="9" class="box ok" />
              <text x="514" y="42" class="mono xs">{{ '{' }}</text>
              @for (l of cuJson; track $index) {
                <text x="528" [attr.y]="62 + $index * 20" class="mono xs">
                  <tspan class="key">{{ l[0] }}</tspan>: {{ l[1] }}
                </text>
              }
              <text x="514" y="164" class="mono xs">{{ '}' }}</text>
              <text x="20" y="198" class="xs mut">
                {{ L('Document Intelligence (tên cũ Form Recognizer) nay thuộc nhóm Content Understanding.', 'Document Intelligence (formerly Form Recognizer) now belongs to Content Understanding.') }}
              </text>
            </svg>
          }

          <!-- ======================= LỊCH 4 TUẦN (GANTT) ======================= -->
          @case ('plan-gantt') {
            <svg viewBox="0 0 720 236" role="img" [attr.aria-label]="title()">
              @for (t of gantt().ticks; track t.label) {
                <line [attr.x1]="t.x" y1="34" [attr.x2]="t.x" [attr.y2]="gantt().bottom" class="grid" />
                <text [attr.x]="t.x" y="24" class="c xs mut mono">{{ t.label }}</text>
              }
              @for (r of gantt().rows; track r.id) {
                <g [attr.transform]="'translate(0,' + r.y + ')'">
                  <text x="20" y="16" class="mono xs b">{{ r.label }}</text>
                  <rect [attr.x]="r.x" y="0" [attr.width]="r.w" height="24" rx="6" [attr.class]="'gbar ' + r.state" />
                  <text [attr.x]="r.x + 8" y="16" [attr.class]="'sm ' + (r.state === 'now' ? 'b' : '')">{{ r.title }}</text>
                </g>
              }
              @if (gantt().today; as td) {
                <line [attr.x1]="td" y1="34" [attr.x2]="td" [attr.y2]="gantt().bottom + 4" class="today" />
                <text [attr.x]="td" [attr.y]="gantt().bottom + 20" class="c xs b today-t">{{ L('Hôm nay', 'Today') }} {{ gantt().todayLabel }}</text>
              }
              <line [attr.x1]="gantt().exam" y1="34" [attr.x2]="gantt().exam" [attr.y2]="gantt().bottom + 4" class="exam" />
              <text [attr.x]="gantt().exam" [attr.y]="gantt().bottom + 20" class="c xs b exam-t">{{ L('Thi', 'Exam') }} {{ gantt().examLabel }}</text>
            </svg>
          }

          <!-- ======================= LAB FOUNDRY ======================= -->
          @case ('foundry-lab') {
            <svg viewBox="0 0 720 296" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              @for (st of labSteps(); track $index) {
                <g [attr.transform]="'translate(20,' + (10 + $index * 46) + ')'">
                  <rect x="0" y="0" width="270" height="34" rx="8" [attr.class]="st.code ? 'box xtra' : 'box acc'" />
                  <text x="12" y="22" class="sm"><tspan class="b">{{ $index + 1 }}.</tspan> {{ st.t }}</text>
                  @if ($index < 5) {
                    <line x1="135" y1="35" x2="135" y2="44" class="arrow" [attr.marker-end]="mk" />
                  }
                </g>
              }
              <rect x="310" y="10" width="390" height="276" rx="10" class="code-bg" />
              @for (ln of labCode(); track $index) {
                <text x="324" [attr.y]="32 + $index * 18" [attr.class]="'mono xs pre ' + ln[1]">{{ ln[0] }}</text>
              }
              <g transform="translate(20,290)">
                <rect x="0" y="-9" width="10" height="10" rx="2" class="box acc" /><text x="16" y="0" class="xs mut">{{ L('làm trên portal', 'in the portal') }}</text>
                <rect x="120" y="-9" width="10" height="10" rx="2" class="box xtra" /><text x="136" y="0" class="xs mut">{{ L('viết code', 'write code') }}</text>
              </g>
            </svg>
          }

          <!-- ======================= TUẦN THI ======================= -->
          @case ('exam-week') {
            <svg viewBox="0 0 720 206" role="img" [attr.aria-label]="title()">
              <defs><marker [attr.id]="uid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker></defs>
              @for (st of examSteps(); track $index) {
                <g [attr.transform]="'translate(' + (14 + $index * 176) + ',12)'">
                  <rect x="0" y="0" width="158" height="68" rx="9" [attr.class]="$index === 3 ? 'box strong' : 'box'" />
                  <text x="79" y="19" class="c cap">{{ st.when }}</text>
                  <text x="79" y="40" class="c b sm">{{ st.t }}</text>
                  <text x="79" y="57" class="c xs mut">{{ st.s }}</text>
                  @if ($index < 3) {
                    <line x1="160" y1="34" x2="174" y2="34" class="arrow" [attr.marker-end]="mk" />
                  }
                </g>
              }
              <line x1="621" y1="82" x2="621" y2="114" class="arrow" [attr.marker-end]="mk" />
              <polyline points="621,98 190,98 190,114" class="arrow" [attr.marker-end]="mk" />
              <rect x="20" y="118" width="340" height="72" rx="9" class="box warn" />
              <text x="34" y="140" class="b">{{ L('Chưa đậu', 'Not passed') }}</text>
              <text x="34" y="160" class="xs">{{ L('Đọc score report → ôn đúng phần yếu', 'Read the score report → review weak areas') }}</text>
              <text x="34" y="178" class="xs">{{ L('Thi lại sau ít nhất 24 giờ, trước 31/12', 'Retake after at least 24 hours, before 31 Dec') }}</text>
              <rect x="380" y="118" width="320" height="72" rx="9" class="box ok" />
              <text x="394" y="140" class="b">{{ L('Đậu', 'Passed') }}</text>
              <text x="394" y="160" class="xs">{{ L('Nhận chứng chỉ Azure AI Fundamentals', 'You earn Azure AI Fundamentals') }}</text>
              <text x="394" y="178" class="xs mut">{{ L('chứng chỉ Fundamentals không hết hạn', 'Fundamentals certifications do not expire') }}</text>
            </svg>
          }
        }
      </div>
    </figure>
  `,
  styles: `
    :host { display: block; }
    .dg { margin: 0; }
    figcaption {
      font-size: calc(13px * var(--cs)); font-weight: 650; color: var(--ink);
      margin: 0 0 8px;
    }
    .dg-scroll {
      overflow-x: auto; border: 1px solid var(--line); border-radius: 12px;
      background: var(--panel); padding: 10px 8px;
    }
    svg { display: block; width: 100%; min-width: 560px; height: auto; }
    text { font-family: var(--f-ui); font-size: 13px; fill: var(--ink); }
    .c { text-anchor: middle; }
    .r { text-anchor: end; }
    .b { font-weight: 650; }
    .sm { font-size: 12.5px; }
    .xs { font-size: 11.5px; }
    .big { font-size: 17px; }
    .mono { font-family: var(--f-mono); }
    .mut { fill: var(--ink3); }
    .cap { font-family: var(--f-mono); font-size: 10.5px; letter-spacing: .08em; fill: var(--ink3); font-weight: 600; }
    .on-acc { fill: var(--accent-ink); }
    .axis { stroke: var(--ink3); stroke-width: 2; }
    .axis.thin { stroke-width: 1.2; }
    .tick { stroke: var(--line2); stroke-width: 1.5; }
    .arrow { stroke: var(--ink3); stroke-width: 1.6; fill: none; }
    .arrow.dash { stroke-dasharray: 4 3; }
    .ah { fill: var(--ink3); }
    .box { fill: var(--panel2); stroke: var(--line2); stroke-width: 1.2; }
    .box.acc { fill: color-mix(in srgb, var(--amber) 12%, var(--panel)); stroke: color-mix(in srgb, var(--amber) 55%, transparent); }
    .box.strong { fill: color-mix(in srgb, var(--amber) 8%, var(--panel)); stroke: var(--amber); stroke-width: 2; }
    .box.ok { fill: var(--ok-bg); stroke: var(--ok-line); }
    .box.warn { fill: var(--warn-bg); stroke: var(--warn-line); }
    .box.xtra { fill: var(--extra-bg); stroke: var(--extra-line); }
    .box.dashed { stroke-dasharray: 5 4; }
    .stripe { fill: var(--amber); }
    .dot { stroke: var(--panel); stroke-width: 2; }
    .dot.bad { fill: var(--bad); } .dot.chk { fill: var(--extra); } .dot.warn { fill: var(--warn); } .dot.acc { fill: var(--amber); }
    .seg-a { fill: color-mix(in srgb, var(--amber) 16%, var(--panel)); stroke: var(--amber); }
    .seg-b { fill: var(--accent-bg); }
    .pt { fill: var(--ink3); }
    .pt-ok { fill: var(--ok); }
    .pt-bad { fill: var(--bad); }
    .fit { stroke: var(--amber); stroke-width: 2.5; }
    .boundary { stroke: var(--ink2); stroke-width: 1.6; stroke-dasharray: 6 4; }
    .ring { fill: none; stroke-width: 2; stroke-dasharray: 5 3; }
    .r1 { stroke: var(--amber); } .r2 { stroke: var(--extra); } .r3 { stroke: var(--warn); }
    .row-tr { fill: var(--ok); opacity: .75; }
    .row-val { fill: var(--warn); }
    .cell { stroke: var(--panel); stroke-width: 2; }
    .cell.ok { fill: var(--ok-bg); } .cell.bad { fill: var(--bad-bg); }
    .bar { fill: var(--line2); } .bar-a { fill: var(--amber); }
    .frame { fill: color-mix(in srgb, var(--accent-bg) 10%, var(--panel2)); stroke: var(--line2); }
    .road { fill: var(--line); }
    .car { fill: color-mix(in srgb, var(--amber) 45%, var(--panel)); stroke: var(--ink3); stroke-width: .8; }
    .wheel { fill: var(--ink2); }
    .plate { fill: var(--panel); stroke: var(--ink3); stroke-width: .8; }
    .person { fill: var(--ink3); }
    .limb { stroke: var(--ink3); stroke-width: 3; stroke-linecap: round; }
    .hl { fill: none; stroke: var(--bad); stroke-width: 2.2; }
    .hl2 { stroke: var(--extra); }
    .hl-t { fill: var(--bad); } .hl2-t { fill: var(--extra); }
    .tag-acc { fill: var(--accent-bg); }
    .sent { font-size: 12.5px; }
    .kp { fill: var(--warn); font-weight: 700; }
    .ent { fill: var(--extra); font-weight: 700; }
    .pos { fill: var(--ok); font-weight: 700; }
    .neg { fill: var(--bad); font-weight: 700; }
    .key { fill: var(--extra); }
    .pre { white-space: pre; }
    .grid { stroke: var(--line); stroke-width: 1; }
    .gbar { stroke-width: 1.2; }
    .gbar.past { fill: var(--ok-bg); stroke: var(--ok-line); }
    .gbar.now { fill: color-mix(in srgb, var(--accent-bg) 22%, var(--panel)); stroke: var(--accent-bg); stroke-width: 2.4; }
    .gbar.next { fill: var(--panel2); stroke: var(--line2); }
    .today { stroke: var(--extra); stroke-width: 2; stroke-dasharray: 5 3; }
    .today-t { fill: var(--extra); }
    .exam { stroke: var(--bad); stroke-width: 2.2; }
    .exam-t { fill: var(--bad); }
    .code-bg { fill: var(--bg2); stroke: var(--line2); }
    .c-mut { fill: var(--ink3); }
    .c-key { fill: var(--extra); }
    .c-str { fill: var(--warn); }
  `,
})
export class DiagramComponent {
  private readonly i18n = inject(I18nService);
  readonly name = input.required<DiagramName>();

  /** id riêng cho marker mũi tên của từng hình, tránh trùng khi nhiều hình cùng trang */
  readonly uid = `dg-arrow-${++seq}`;
  readonly mk = `url(#${this.uid})`;

  private readonly en = computed(() => this.i18n.lang() === 'en');
  L(vi: string, en: string): string {
    return this.en() ? en : vi;
  }
  private P(p: Pair): string {
    return this.en() ? p[1] : p[0];
  }

  readonly title = computed(() => this.P(TITLES[this.name()]));

  /* ---------- timeline ---------- */
  readonly events = computed(() =>
    (
      [
        [['30/09/2025', '30 Sep 2025'], ['Speaker & Intent', 'Speaker & Intent'], ['Recognition', 'Recognition'], 'bad'],
        [['31/10/2025', '31 Oct 2025'], ['QnA Maker', 'QnA Maker'], ['ngừng', 'retired'], 'bad'],
        [['31/03/2026', '31 Mar 2026'], ['LUIS', 'LUIS'], ['ngừng hẳn', 'fully retired'], 'bad'],
        [['15/04/2026', '15 Apr 2026'], ['Đề AI-901', 'AI-901 exam'], ['(bản tiếng Anh)', '(English)'], 'acc'],
        [['30/06/2026', '30 Jun 2026'], ['AI-900', 'AI-900'], ['ngừng thi', 'retired'], 'bad'],
        [['01/10/2026', '1 Oct 2026'], ['Anomaly Detector', 'Anomaly Detector'], ['Personalizer', 'Personalizer'], 'bad'],
        [['06/12/2026', '6 Dec 2026'], ['Đối chiếu', 'Checked'], [`kiến thức v${KNOWLEDGE_VERSION}`, `knowledge v${KNOWLEDGE_VERSION}`], 'chk'],
        [['25/09/2028', '25 Sep 2028'], ['Custom Vision', 'Custom Vision'], ['Image Analysis 4.0', 'Image Analysis 4.0'], 'warn'],
      ] as const
    ).map(([d, a, b, k]) => ({ d: this.P(d), a: this.P(a), b: this.P(b), k })),
  );

  /* ---------- ai901 weights ---------- */
  readonly weightsA = computed(() =>
    this.en()
      ? ['Responsible AI (6 principles)', 'How generative models work, configuration', 'Recognising AI workloads']
      : ['AI có trách nhiệm (6 nguyên tắc)', 'Mô hình tạo sinh và cấu hình', 'Nhận biết workload AI'],
  );
  readonly weightsB = computed(() =>
    this.en()
      ? ['Generative apps and agents (prompts, SDK, agents)', 'Text and speech', 'Vision and image generation', 'Information extraction (Content Understanding)']
      : ['Ứng dụng tạo sinh và agent (prompt, SDK, agent)', 'Văn bản và giọng nói', 'Thị giác và sinh ảnh', 'Trích xuất thông tin (Content Understanding)'],
  );

  /* ---------- workloads ---------- */
  readonly workloads = computed(() =>
    (
      [
        [['Ảnh, video', 'Images, video'], ['Computer vision', 'Computer vision'], ['phân loại ảnh · phát hiện vật thể · OCR · khuôn mặt', 'classification · object detection · OCR · faces']],
        [['Văn bản', 'Text'], ['Phân tích văn bản (NLP)', 'Text analysis (NLP)'], ['key phrase · entity · sentiment · tóm tắt · dịch', 'key phrases · entities · sentiment · summary · translation']],
        [['Giọng nói, âm thanh', 'Speech, audio'], ['Speech', 'Speech'], ['speech-to-text · text-to-speech · dịch lời nói', 'speech-to-text · text-to-speech · speech translation']],
        [['Tài liệu, biểu mẫu', 'Documents, forms'], ['Trích xuất thông tin', 'Information extraction'], ['hoá đơn, biên lai → các trường dữ liệu (Content Understanding)', 'invoices, receipts → data fields (Content Understanding)']],
        [['Prompt, câu hỏi', 'Prompts, questions'], ['Generative AI và agent', 'Generative AI and agents'], ['sinh nội dung · chat · agent gọi công cụ', 'generate content · chat · agents that call tools']],
      ] as const
    ).map(([i, n, e]) => ({ input: this.P(i), name: this.P(n), ex: this.P(e) })),
  );

  /* ---------- responsible AI ---------- */
  readonly principles = computed(() =>
    (
      [
        ['Fairness', 'Công bằng', ['không thiên vị giữa các nhóm', '(giới, tuổi, chủng tộc…)'], ['no bias between groups', '(gender, age, ethnicity…)']],
        ['Reliability & safety', 'Tin cậy và an toàn', ['chạy ổn định cả khi bất thường;', 'xử lý giá trị lạ hoặc bị thiếu'], ['works in unexpected conditions;', 'handles unusual or missing values']],
        ['Privacy & security', 'Riêng tư và bảo mật', ['bảo vệ dữ liệu cá nhân:', 'mã hoá, phân quyền, ẩn danh'], ['protects personal data:', 'encryption, access control']],
        ['Inclusiveness', 'Hoà nhập', ['phục vụ mọi người, kể cả', 'người khiếm thị, khiếm thính'], ['serves everyone, including', 'people with disabilities']],
        ['Transparency', 'Minh bạch', ['giải thích được vì sao', 'mô hình ra quyết định'], ['explains why the model', 'made its decision']],
        ['Accountability', 'Trách nhiệm giải trình', ['con người chịu trách nhiệm;', 'khung quản trị, tuân thủ'], ['people remain accountable;', 'governance and compliance']],
      ] as const
    ).map(([name, vi, kv, ke]) => {
      const k = this.en() ? ke : kv;
      return { name, vi: this.en() ? '' : vi, k1: k[0], k2: k[1] };
    }),
  );

  /* ---------- ML types ---------- */
  readonly mlPanels = computed(() =>
    this.en()
      ? [
          { t: 'Regression → a number', s: 'predict a continuous value', ex: 'house price, sales, rainfall', lab: '(supervised, numeric label)' },
          { t: 'Classification → a class', s: 'predict a known category', ex: 'loan repaid: yes / no', lab: '(supervised, class label)' },
          { t: 'Clustering → groups', s: 'group similar items', ex: 'customer segmentation', lab: '(unsupervised, no labels)' },
        ]
      : [
          { t: 'Regression → con số', s: 'dự đoán giá trị liên tục', ex: 'giá nhà, doanh số, lượng mưa', lab: '(có giám sát, nhãn là số)' },
          { t: 'Classification → nhãn', s: 'dự đoán hạng mục có sẵn', ex: 'khoản vay: trả được / không', lab: '(có giám sát, nhãn là lớp)' },
          { t: 'Clustering → tự nhóm', s: 'gom các mẫu giống nhau', ex: 'phân khúc khách hàng', lab: '(không giám sát, không nhãn)' },
        ],
  );
  readonly regPts = [[40, 168], [58, 162], [74, 150], [92, 150], [108, 132], [126, 126], [146, 110], [164, 104], [184, 86]];
  readonly clsA = [[45, 92], [62, 112], [76, 82], [52, 134], [88, 104], [104, 78]];
  readonly clsB = [[140, 152], [160, 170], [176, 140], [192, 160], [154, 128], [122, 168]];
  readonly clusterPts = [[52, 90], [64, 102], [72, 88], [58, 108], [142, 84], [156, 96], [164, 82], [148, 100], [96, 156], [110, 166], [118, 152], [102, 170]];

  /* ---------- train split ---------- */
  readonly rows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  readonly valRows = [1, 4, 8];

  /* ---------- confusion ---------- */
  readonly formulas = computed(() =>
    this.en()
      ? [
          ['Accuracy', '= (TP + TN) / all'],
          ['Precision', '= TP / (TP + FP)'],
          ['Recall', '= TP / (TP + FN)'],
          ['F1', '= balance of precision and recall'],
          ['AUC', '0.5 = guessing, 1 = perfect'],
        ]
      : [
          ['Accuracy', '= (TP + TN) / tất cả'],
          ['Precision', '= TP / (TP + FP)'],
          ['Recall', '= TP / (TP + FN)'],
          ['F1', '= cân bằng precision và recall'],
          ['AUC', '0.5 = đoán mò, 1 = hoàn hảo'],
        ],
  );

  /* ---------- transformer ---------- */
  readonly tokens = computed(() => (this.en() ? ['The', '␣cat', '␣sat', '␣on'] : ['Con', '␣mèo', '␣nằm', '␣trên']));
  readonly vectors = ['[0.21, −0.73, …]', '[0.88, 0.12, …]', '[−0.35, 0.40, …]', '[0.05, 0.91, …]'];
  readonly nextTokens = computed(() =>
    this.en()
      ? [['the', '62'], ['a', '21'], ['my', '9']]
      : [['ghế', '48'], ['thảm', '30'], ['mái', '12']],
  );

  /* ---------- computer vision ---------- */
  readonly cvPanels = computed(() =>
    this.en()
      ? [
          { t: 'Image classification', o1: 'one label for the whole image', o2: '“street” 0.92' },
          { t: 'Object detection', o1: 'label + box for each object', o2: 'car 0.95 · person 0.88' },
          { t: 'OCR', o1: 'reads the text in the image', o2: '“51A-123.45”' },
          { t: 'Face detection', o1: 'a box around each face', o2: '+ attributes (glasses, pose)' },
        ]
      : [
          { t: 'Image classification', o1: 'một nhãn cho cả bức ảnh', o2: '“đường phố” 0.92' },
          { t: 'Object detection', o1: 'nhãn + hộp cho từng vật', o2: 'car 0.95 · person 0.88' },
          { t: 'OCR', o1: 'đọc chữ có trong ảnh', o2: '“51A-123.45”' },
          { t: 'Face detection', o1: 'hộp quanh mỗi khuôn mặt', o2: '+ thuộc tính (kính, tư thế)' },
        ],
  );

  /* ---------- search pipeline ---------- */
  readonly searchSteps = computed(() =>
    (
      [
        [['Nguồn dữ liệu', 'Data source'], ['Blob, SQL,', 'Blob, SQL,'], ['Cosmos DB…', 'Cosmos DB…'], 'box'],
        [['Indexer', 'Indexer'], ['đọc và tách', 'reads and'], ['dữ liệu', 'cracks the data'], 'box'],
        [['Skillset AI', 'AI skillset'], ['OCR, key phrase,', 'OCR, key phrases,'], ['entity (tuỳ chọn)', 'entities (optional)'], 'box xtra dashed'],
        [['Index', 'Index'], ['tài liệu JSON', 'searchable'], ['tìm kiếm được', 'JSON documents'], 'box strong'],
        [['Truy vấn', 'Query'], ['ứng dụng, agent,', 'apps, agents,'], ['RAG', 'RAG'], 'box'],
      ] as const
    ).map(([t, a, b, cls]) => ({ t: this.P(t), a: this.P(a), b: this.P(b), cls })),
  );

  /* ---------- text analysis ---------- */
  readonly sentence = computed<[string, string][]>(() =>
    this.en()
      ? [
          ['The ', ''], ['hotel staff', 'kp'], [' at the ', ''], ['Sheraton', 'ent'], [' in ', ''], ['Hanoi', 'ent'],
          [' were very ', ''], ['friendly', 'pos'], [', but ', ''], ['breakfast', 'kp'], [' was ', ''], ['far too expensive', 'neg'], ['.', ''],
        ]
      : [
          ['Nhân viên khách sạn', 'kp'], [' ', ''], ['Sheraton', 'ent'], [' ở ', ''], ['Hà Nội', 'ent'], [' rất ', ''],
          ['thân thiện', 'pos'], [', nhưng ', ''], ['bữa sáng', 'kp'], [' thì ', ''], ['quá đắt', 'neg'], ['.', ''],
        ],
  );
  readonly taBoxes = computed(() =>
    this.en()
      ? [
          { t: 'Language detection', lines: ['English (en)', 'confidence 1.0'], cls: '' },
          { t: 'Key phrases', lines: ['hotel staff', 'breakfast'], cls: 'kp' },
          { t: 'Entities', lines: ['Sheraton → Organization', 'Hanoi → Location'], cls: 'ent' },
          { t: 'Sentiment', lines: ['Mixed', '+ friendly', '− far too expensive'], cls: '' },
        ]
      : [
          { t: 'Language detection', lines: ['Tiếng Việt (vi)', 'độ tin cậy 1.0'], cls: '' },
          { t: 'Key phrases', lines: ['nhân viên khách sạn', 'bữa sáng'], cls: 'kp' },
          { t: 'Entities', lines: ['Sheraton → Organization', 'Hà Nội → Location'], cls: 'ent' },
          { t: 'Sentiment', lines: ['Mixed (hỗn hợp)', '+ thân thiện', '− quá đắt'], cls: '' },
        ],
  );

  /* ---------- speech ---------- */
  readonly speechRows = computed(() =>
    this.en()
      ? [
          ['Speech', 'Speech-to-text', 'Text (captions, transcripts)'],
          ['Text', 'Text-to-speech', 'Natural-sounding voice'],
          ['Speech in Vietnamese', 'Speech translation', 'English text or speech'],
          ['Spoken prompt', 'Multimodal model', 'Answer (AI-901)'],
        ]
      : [
          ['Lời nói', 'Speech-to-text', 'Văn bản (phụ đề, biên bản)'],
          ['Văn bản', 'Text-to-speech', 'Giọng đọc tự nhiên'],
          ['Lời nói tiếng Việt', 'Speech translation', 'Chữ / lời nói tiếng Anh'],
          ['Prompt bằng giọng nói', 'Mô hình đa phương thức', 'Câu trả lời (AI-901)'],
        ],
  );

  /* ---------- RAG ---------- */
  readonly ragSteps = computed(() =>
    (
      [
        [20, 20, ['1. Câu hỏi của người dùng', '1. User question'], ['“Chính sách đổi trả thế nào?”', '“What is the return policy?”'], 'box'],
        [260, 20, ['2. Tìm tài liệu liên quan', '2. Retrieve relevant docs'], ['Foundry IQ (Azure AI Search)', 'Foundry IQ (Azure AI Search)'], 'box acc'],
        [500, 20, ['3. Đoạn tài liệu phù hợp', '3. Matching passages'], ['vài kết quả tốt nhất (top-k)', 'the top few results (top-k)'], 'box'],
        [500, 124, ['4. Ghép prompt', '4. Build the prompt'], ['system message + tài liệu + câu hỏi', 'system message + docs + question'], 'box'],
        [260, 124, ['5. Mô hình (LLM)', '5. Model (LLM)'], ['đọc đúng tài liệu được đưa', 'reads the supplied passages'], 'box strong'],
        [20, 124, ['6. Câu trả lời có căn cứ', '6. Grounded answer'], ['kèm trích dẫn, ít bịa đặt', 'with citations, fewer fabrications'], 'box ok'],
      ] as const
    ).map(([x, y, t, s, cls]) => ({ x, y, t: this.P(t), s: this.P(s), cls })),
  );

  /* ---------- agent ---------- */
  readonly agentParts = computed(() =>
    this.en() ? ['Model (LLM)', 'Instructions (role)', 'Tools'] : ['Mô hình (LLM)', 'Instructions (vai trò)', 'Tools (công cụ)'],
  );
  readonly agentTools = computed(() =>
    this.en()
      ? ['Foundry IQ (knowledge)', 'Functions / code', 'Web search', 'Other agents (A2A)']
      : ['Foundry IQ (tri thức)', 'Hàm / code', 'Web search', 'Agent khác (A2A)'],
  );

  /* ---------- content understanding ---------- */
  readonly cuInputs = computed(() =>
    this.en() ? ['Documents, forms', 'Images', 'Audio (calls)', 'Video'] : ['Tài liệu, biểu mẫu', 'Ảnh', 'Âm thanh (cuộc gọi)', 'Video'],
  );
  /* ---------- lịch 4 tuần ---------- */
  readonly gantt = computed(() => {
    const first = dayOf(PLAN_PHASES[0].start);
    const last = dayOf(PLAN_PHASES[PLAN_PHASES.length - 1].end) + DAY;
    const x0 = 110;
    const k = (700 - x0) / ((last - first) / DAY);
    const xOf = (t: number) => x0 + ((t - first) / DAY) * k;
    const n = new Date();
    const now = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    const short: Record<string, Pair> = {
      w0: ['Chuẩn bị', 'Get ready'],
      w1: ['Khái niệm AI', 'AI concepts'],
      w2: ['Foundry: tạo sinh & agent', 'Foundry: gen AI & agents'],
      w3: ['Foundry: văn bản, giọng nói, ảnh', 'Foundry: text, speech, vision'],
      w4: ['Ôn và đi thi', 'Review and sit'],
    };
    const rows = PLAN_PHASES.map((p, i) => {
      const a = dayOf(p.start);
      const b = dayOf(p.end) + DAY;
      return {
        id: p.id,
        y: 40 + i * 34,
        x: xOf(a),
        w: xOf(b) - xOf(a) - 2,
        label: this.P(p.label),
        title: this.P(short[p.id] ?? p.title),
        state: now >= b ? 'past' : now >= a ? 'now' : 'next',
      };
    });
    const ticks = PLAN_PHASES.map((p) => ({ x: xOf(dayOf(p.start)), label: ddmm(p.start) }));
    const bottom = 40 + PLAN_PHASES.length * 34;
    const exam = dayOf(EXAM_TARGET);
    return {
      rows,
      ticks,
      bottom,
      today: now >= first && now < last ? xOf(now) + k / 2 : null,
      todayLabel: `${String(n.getDate()).padStart(2, '0')}/${String(n.getMonth() + 1).padStart(2, '0')}`,
      exam: xOf(exam) + k / 2,
      examLabel: ddmm(EXAM_TARGET),
    };
  });

  /* ---------- lab Foundry ---------- */
  readonly labSteps = computed(() =>
    (
      [
        [['Tạo project trên Foundry portal', 'Create a project in the Foundry portal'], false],
        [['Triển khai mô hình từ model catalog', 'Deploy a model from the catalog'], false],
        [['Thử trong playground (system prompt)', 'Try it in the playground'], false],
        [['Viết chat client bằng Foundry SDK', 'Write a chat client with the SDK'], true],
        [['Tạo agent: instructions + tools', 'Create an agent: instructions + tools'], false],
        [['Viết client app gọi agent', 'Write a client app for the agent'], true],
      ] as const
    ).map(([t, code]) => ({ t: this.P(t), code })),
  );
  readonly labCode = computed<[string, string][]>(() => [
    [this.L('# Minh hoạ bước 4 (xem lab để có mã chuẩn)', '# Sketch of step 4 (see the lab for exact code)'), 'c-mut'],
    ['from azure.identity import DefaultAzureCredential', ''],
    ['from azure.ai.projects import AIProjectClient', ''],
    ['', ''],
    ['project = AIProjectClient(', ''],
    ['    endpoint=PROJECT_ENDPOINT,', 'c-key'],
    ['    credential=DefaultAzureCredential())', 'c-key'],
    ['client = project.get_openai_client()', ''],
    ['resp = client.chat.completions.create(', ''],
    [this.L('    model="<tên-deployment>",', '    model="<deployment-name>",'), 'c-key'],
    ['    messages=[', 'c-key'],
    ['      {"role": "system", "content": "…"},', 'c-str'],
    ['      {"role": "user", "content": "…"}])', 'c-str'],
    ['print(resp.choices[0].message.content)', ''],
  ]);

  /* ---------- tuần thi ---------- */
  readonly examSteps = computed(() =>
    this.en()
      ? [
          { when: '2–3 DAYS BEFORE', t: 'Review mistakes', s: '+ service names, vocab' },
          { when: '1–2 DAYS BEFORE', t: 'Try the sandbox', s: 'learn the exam UI' },
          { when: 'EXAM DAY', t: 'Check your setup', s: 'webcam, room, ID' },
          { when: 'EXAM DAY', t: 'Sit AI-901', s: '700/1000 to pass' },
        ]
      : [
          { when: '2–3 NGÀY TRƯỚC', t: 'Ôn lỗi sai', s: '+ tên dịch vụ, Từ vựng' },
          { when: '1–2 NGÀY TRƯỚC', t: 'Thử exam sandbox', s: 'quen giao diện làm bài' },
          { when: 'NGÀY THI', t: 'Kiểm tra thiết bị', s: 'webcam, phòng, giấy tờ' },
          { when: 'NGÀY THI', t: 'Thi AI-901', s: 'cần 700/1000 để đậu' },
        ],
  );

  readonly cuJson = [
    ['"vendor"', '"Contoso"'],
    ['"total"', '1250000'],
    ['"date"', '"2026-11-30"'],
    ['"speakers"', '2'],
    ['"summary"', '"…"'],
  ];
}
