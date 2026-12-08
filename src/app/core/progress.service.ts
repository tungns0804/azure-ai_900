import { Injectable, computed, inject, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { LESSON_META, LESSON_ORDER, LessonId } from './lessons';

const K_PROGRESS = 'ai900:progress:v1';

/** Một bài hoạt hình: đã học mấy lần, học xong mấy lần, tới bước nào, lần cuối khi nào. */
export interface LessonProgress {
  /** số lần mở bài để học */
  opens: number;
  /** số lần đi tới bước cuối */
  done: number;
  /** bước xa nhất từng tới (đếm từ 1) */
  best: number;
  /** lần học gần nhất, YYYY-MM-DD */
  last: string;
}

/** Một chủ đề ở màn Học kiến thức: đã mở mấy lần, lần cuối khi nào. */
export interface TopicProgress {
  opens: number;
  last: string;
}

interface Stored {
  lessons: Partial<Record<LessonId, LessonProgress>>;
  topics: Record<string, TopicProgress>;
}

export type LessonState = 'new' | 'started' | 'done';

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Tiến độ học: bài hoạt hình nào đã học, học bao nhiêu lần, chủ đề nào đã mở.
 * Lưu cùng nơi với kết quả làm bài (StorageService).
 *
 * Study progress: which animated lessons were studied and how often, which topics were opened.
 */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly store = inject(StorageService);
  private readonly data = signal<Stored>({ lessons: {}, topics: {} });
  private saveT: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    void this.store.get<Stored>(K_PROGRESS).then((v) => {
      if (v && typeof v === 'object') {
        // gộp với những gì đã ghi trong lúc đang tải
        const cur = this.data();
        this.data.set({
          lessons: { ...(v.lessons ?? {}), ...cur.lessons },
          topics: { ...(v.topics ?? {}), ...cur.topics },
        });
      }
    });
  }

  lesson(id: LessonId): LessonProgress | null {
    return this.data().lessons[id] ?? null;
  }

  topic(id: string): TopicProgress | null {
    return this.data().topics[id] ?? null;
  }

  state(id: LessonId): LessonState {
    const p = this.lesson(id);
    return !p ? 'new' : p.done > 0 ? 'done' : 'started';
  }

  /** Tổng quan cho đầu màn Học kiến thức. */
  readonly summary = computed(() => {
    const d = this.data();
    let done = 0;
    let started = 0;
    let sessions = 0;
    let last = '';
    for (const id of LESSON_ORDER) {
      const p = d.lessons[id];
      if (!p) continue;
      sessions += p.opens;
      if (p.done > 0) done++;
      else started++;
      if (p.last > last) last = p.last;
    }
    const topics = Object.keys(d.topics).length;
    for (const t of Object.values(d.topics)) if (t.last > last) last = t.last;
    return { done, started, total: LESSON_ORDER.length, sessions, topics, last };
  });

  /** Mở bài hoạt hình — tính là một lần học. */
  openLesson(id: LessonId): void {
    const p = this.lesson(id) ?? { opens: 0, done: 0, best: 0, last: '' };
    this.putLesson(id, { ...p, opens: p.opens + 1, best: Math.max(p.best, 1), last: today() });
  }

  /** Đi tới một bước (đếm từ 0). `finished` = lần đầu chạm bước cuối trong lần học này. */
  reachStep(id: LessonId, step: number, finished: boolean): void {
    const p = this.lesson(id) ?? { opens: 1, done: 0, best: 0, last: today() };
    const best = Math.min(Math.max(p.best, step + 1), LESSON_META[id].steps);
    const done = p.done + (finished ? 1 : 0);
    if (best === p.best && done === p.done) return;
    this.putLesson(id, { ...p, best, done, last: today() });
  }

  /** Mở một chủ đề ở màn Học kiến thức. */
  openTopic(id: string): void {
    const p = this.topic(id) ?? { opens: 0, last: '' };
    const d = this.data();
    this.data.set({ ...d, topics: { ...d.topics, [id]: { opens: p.opens + 1, last: today() } } });
    this.save();
  }

  reset(): void {
    this.data.set({ lessons: {}, topics: {} });
    this.save();
  }

  private putLesson(id: LessonId, p: LessonProgress): void {
    const d = this.data();
    this.data.set({ ...d, lessons: { ...d.lessons, [id]: p } });
    this.save();
  }

  private save(): void {
    clearTimeout(this.saveT);
    this.saveT = setTimeout(() => void this.store.set(K_PROGRESS, this.data()), 400);
  }
}
