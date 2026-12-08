// Kiểm tra dữ liệu bài hoạt hình: bố cục trong khung 760×300, khối không đè nhau, chữ vừa khối,
// mũi tên không cắt khối khác, gói/thẻ/focus trỏ tới khối đang hiện, số bước khớp LESSON_META,
// mọi chủ đề đều có bài. Chạy: npm run check:lessons
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const out = await build({
  stdin: { contents: "export * from './src/app/core/lessons'; export { LESSON_BODY } from './src/app/core/lesson-data'; export { AI901_OUTLINE } from './src/app/core/knowledge';", resolveDir: '.', loader: 'ts' },
  bundle: true, format: 'esm', write: false, platform: 'node',
});
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const { LESSON_META, LESSON_BODY, LESSON_ORDER, TOPIC_LESSONS, LESSON_HOME, PLAN_LESSONS, OBJECTIVE_LESSONS, AI901_OUTLINE } = m;

const W = 760, H = 300, NH = 56;
const err = [], warn = [];
const tw = (s) => s.length * 6.4 + 18;

const ids = new Set(Object.keys(LESSON_META));
for (const id of Object.keys(LESSON_BODY)) if (!ids.has(id)) err.push(`${id}: có dữ liệu nhưng không có meta`);
for (const id of ids) {
  if (!LESSON_BODY[id]) { err.push(`${id}: thiếu dữ liệu`); continue; }
  if (!LESSON_ORDER.includes(id)) err.push(`${id}: thiếu trong LESSON_ORDER`);
  if (!LESSON_HOME[id]) err.push(`${id}: thiếu LESSON_HOME`);
  const L = { ...LESSON_META[id], ...LESSON_BODY[id] };
  if (L.steps.length !== LESSON_META[id].steps) err.push(`${id}: meta ghi ${LESSON_META[id].steps} bước, thực có ${L.steps.length}`);
  const box = {};
  for (const n of L.nodes) {
    const w = n.w ?? 150;
    const b = { x0: n.x - w / 2, x1: n.x + w / 2, y0: n.y - NH / 2, y1: n.y + NH / 2, at: n.at ?? 0, n };
    box[n.id] = b;
    if (b.x0 < 2 || b.x1 > W - 2 || b.y0 < 2 || b.y1 > H - 2) err.push(`${id}/${n.id}: ra ngoài khung`);
    for (const [k, s] of [['label', n.label], ['sub', n.sub]]) {
      if (!s) continue;
      for (const t of s) {
        const need = t.length * (k === 'label' ? 7.0 : 5.8) + 50;
        if (need > w + 2) warn.push(`${id}/${n.id}: ${k} “${t}” cần ~${Math.round(need)}px, khối rộng ${w}`);
      }
    }
  }
  const list = Object.values(box);
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (a.x0 < b.x1 + 4 && b.x0 < a.x1 + 4 && a.y0 < b.y1 + 4 && b.y0 < a.y1 + 4) err.push(`${id}: ${a.n.id} đè ${b.n.id}`);
    }
  // mũi tên cắt khối khác
  const cut = (p, q, b) => {
    for (let t = 0; t <= 1; t += 0.01) {
      const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
      if (x > b.x0 - 2 && x < b.x1 + 2 && y > b.y0 - 2 && y < b.y1 + 2) return true;
    }
    return false;
  };
  const edgeSet = new Set();
  for (const e of L.edges) {
    if (!box[e.from] || !box[e.to]) { err.push(`${id}: mũi tên ${e.from}>${e.to} trỏ tới khối không có`); continue; }
    edgeSet.add(e.from + '>' + e.to);
    // giống components/lesson.ts: mũi tên đi từ mép khối này tới mép khối kia
    const rim = (a, b, pad) => {
      const dx = b.n.x - a.n.x, dy = b.n.y - a.n.y;
      const sx = dx ? ((a.x1 - a.x0) / 2 + pad) / Math.abs(dx) : Infinity;
      const sy = dy ? (NH / 2 + pad) / Math.abs(dy) : Infinity;
      const k = Math.min(sx, sy);
      return [a.n.x + dx * k, a.n.y + dy * k];
    };
    const p = rim(box[e.from], box[e.to], 5), q = rim(box[e.to], box[e.from], 8);
    for (const b of list) if (b.n.id !== e.from && b.n.id !== e.to && cut(p, q, b)) warn.push(`${id}: mũi tên ${e.from}>${e.to} cắt qua ${b.n.id}`);
  }
  let goal = 0;
  L.steps.forEach((s, i) => {
    const vis = (n) => box[n] && box[n].at <= i;
    const tag = `${id} bước ${i + 1}`;
    for (const f of s.focus ?? []) if (!vis(f)) err.push(`${tag}: focus ${f} chưa hiện`);
    for (const p of s.packets ?? []) {
      const [a, b] = p.e.split('>');
      if (!edgeSet.has(p.e) && !edgeSet.has(b + '>' + a)) err.push(`${tag}: gói ${p.e} không có mũi tên`);
      if (!vis(a) || !vis(b)) err.push(`${tag}: gói ${p.e} đi qua khối chưa hiện`);
    }
    for (const t of s.tags ?? []) {
      if (!vis(t.n)) { err.push(`${tag}: thẻ trên ${t.n} chưa hiện`); continue; }
      const b = box[t.n];
      const y = t.pos === 'b' ? b.n.y + NH / 2 + 16 : b.n.y - NH / 2 - 16;
      if (y - 11 < 0 || y + 11 > H) err.push(`${tag}: thẻ trên ${t.n} ra ngoài khung (dùng pos khác)`);
      for (const txt of t.t) {
        const w = tw(txt);
        const x = Math.min(Math.max(b.n.x, w / 2 + 4), W - w / 2 - 4);
        for (const o of list) if (o !== b && vis(o.n.id) && x - w / 2 < o.x1 && x + w / 2 > o.x0 && y - 11 < o.y1 && y + 11 > o.y0) warn.push(`${tag}: thẻ “${txt}” đè ${o.n.id}`);
      }
    }
    if (s.stats && s.stats.length > (L.stats ?? []).length) err.push(`${tag}: nhiều ô trạng thái hơn nhãn`);
    if (s.goal != null) {
      if (s.goal < goal) err.push(`${tag}: goal giảm`);
      if (s.goal > L.goals.length) err.push(`${tag}: goal vượt số mục tiêu`);
      goal = s.goal;
    }
  });
}
// mọi chủ đề đều có bài
// bản tiếng Anh không được sót tiếng Việt: mọi cặp [vi, en] (kể cả dòng khung chi tiết [vi, en, kiểu])
const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúý]/i;
const walk = (o, where) => {
  if (Array.isArray(o)) {
    if ((o.length === 2 || o.length === 3) && typeof o[0] === 'string' && typeof o[1] === 'string') {
      if (VI.test(o[1])) err.push(`${where}: bản EN còn tiếng Việt: “${o[1]}”`);
      return;
    }
    o.forEach((x, i) => walk(x, where));
  } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, where);
};
for (const id of ids) { walk(LESSON_META[id], id); walk(LESSON_BODY[id], id); }

// mọi chủ đề đều có bài
const cats = readFileSync('src/app/core/categories.ts', 'utf8');
const topics = [...cats.matchAll(/id: '([a-z]+-[a-z0-9-]+)'/g)].map((x) => x[1]);
for (const t of topics) if (!TOPIC_LESSONS[t]?.length) err.push(`chủ đề ${t} chưa có bài`);
for (const [t, ls] of Object.entries(TOPIC_LESSONS)) {
  if (!topics.includes(t)) err.push(`TOPIC_LESSONS có chủ đề lạ ${t}`);
  for (const l of ls) if (!ids.has(l)) err.push(`${t}: bài ${l} không tồn tại`);
}
for (const [l, t] of Object.entries(LESSON_HOME)) if (!TOPIC_LESSONS[t]?.includes(l)) err.push(`LESSON_HOME ${l} → ${t} nhưng chủ đề đó không chứa bài`);

// việc trong Lộ trình thi
const planIds = [...readFileSync('src/app/core/plan.ts', 'utf8').matchAll(/id: '(w\d-[a-z0-9-]+)'/g)].map((x) => x[1]);
for (const [t, ls] of Object.entries(PLAN_LESSONS)) {
  if (!planIds.includes(t)) err.push(`PLAN_LESSONS: không có việc ${t} trong plan.ts`);
  for (const l of ls) if (!ids.has(l)) err.push(`PLAN_LESSONS ${t}: bài ${l} không tồn tại`);
}
// mọi mục tiêu AI-901 đều có bài
const objs = AI901_OUTLINE.flatMap((a) => a.sections.flatMap((s) => s.objectives.map((o) => o.text)));
for (const o of objs) if (!OBJECTIVE_LESSONS[o]?.length) err.push(`mục tiêu AI-901 chưa có bài: “${o}”`);
for (const [o, ls] of Object.entries(OBJECTIVE_LESSONS)) {
  if (!objs.includes(o)) err.push(`OBJECTIVE_LESSONS có mục tiêu lạ: “${o}”`);
  for (const l of ls) if (!ids.has(l)) err.push(`mục tiêu “${o}”: bài ${l} không tồn tại`);
}
console.log(`${objs.length} mục tiêu AI-901 đều có bài`);
for (const l of ids) if (!Object.values(TOPIC_LESSONS).some((x) => x.includes(l))) err.push(`bài ${l} không nằm trong chủ đề nào`);

console.log(`${ids.size} bài · ${topics.length} chủ đề · ${err.length} lỗi · ${warn.length} cảnh báo`);
for (const e of err) console.log('LỖI  ', e);
for (const w of warn) console.log('CẢNH BÁO', w);
process.exit(err.length ? 1 : 0);
