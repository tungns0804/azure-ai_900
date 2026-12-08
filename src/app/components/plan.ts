import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { QuizService } from '../core/quiz.service';
import { I18nService } from '../core/i18n.service';
import { StorageService } from '../core/storage.service';
import { sentences } from '../core/text.util';
import { DiagramComponent } from './diagram';
import { LessonComponent } from './lesson';
import { LESSON_META, LessonId, PLAN_LESSONS } from '../core/lessons';
import { ProgressService } from '../core/progress.service';
import {
  Bi,
  EXAM_TARGET,
  PLAN_FACTS,
  PLAN_PHASES,
  PLAN_PITFALLS,
  PLAN_RESOURCES,
  PlanPhase,
} from '../core/plan';

const K_PLAN = 'ai900:plan:v1';
const DAY = 86_400_000;

/** 'YYYY-MM-DD' → nửa đêm giờ địa phương */
function parseDay(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

function today(): number {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
}

/** 'YYYY-MM-DD' → 'dd/MM' */
function dm(s: string): string {
  const [, m, d] = s.split('-');
  return `${d}/${m}`;
}

/**
 * Tách một câu dài thành ý chính (in đậm) và phần giải thích (chữ nhạt, dòng dưới).
 * Cắt ở dấu ':' hoặc ' — ' đầu tiên của câu đầu; không có thì câu đầu là ý chính.
 */
function leadDetail(text: string): { lead: string; detail: string } {
  const parts = sentences(text);
  const m = /^(.{6,90}?)(?::\s| — )(.+)$/.exec(parts[0] ?? text);
  if (m) {
    const rest = m[2].charAt(0).toUpperCase() + m[2].slice(1);
    return { lead: m[1], detail: [rest, ...parts.slice(1)].join(' ') };
  }
  if (parts.length > 1) return { lead: parts[0], detail: parts.slice(1).join(' ') };
  return { lead: text, detail: '' };
}

/** Màn hình "Lộ trình thi": kế hoạch 4 tuần cho AI-901, tích từng việc đã xong. */
@Component({
  selector: 'app-plan',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DiagramComponent, LessonComponent],
  template: `
    <div class="plan">
      <!-- ================= TỔNG QUAN ================= -->
      <section class="card">
        <div class="top">
          <div class="top-tt">
            <div class="eyebrow">{{ i18n.t('plan.badge') }} · AI-901</div>
            <h2 class="h2">{{ i18n.t('plan.title') }}</h2>
            <p class="lead-b">{{ retired().lead }}</p>
            @if (retired().rest.length) {
              <ul class="pts">
                @for (s of retired().rest; track $index) {
                  <li>{{ s }}</li>
                }
              </ul>
            }
          </div>
        </div>

        <div class="stats">
          <div class="stat-box count-box" [class.past]="daysLeft() < 0">
            @if (daysLeft() > 0) {
              <div class="big">{{ daysLeft() }}</div>
              <div class="stat-l">{{ i18n.t('plan.daysBig') }}</div>
            } @else {
              <div class="stat-msg">{{ countdown() }}</div>
            }
            <div class="stat-s">{{ i18n.t('plan.examOn', { date: examDate }) }}</div>
          </div>
          <div class="stat-box prog-box">
            <div class="big">{{ pct() }}<span class="pc">%</span></div>
            <div class="stat-l">{{ i18n.t('plan.progress', { done: doneCount(), total: totalCount() }) }}</div>
            <div class="pbar" role="progressbar" [attr.aria-valuenow]="pct()" aria-valuemin="0" aria-valuemax="100">
              <i [style.width.%]="pct()"></i>
            </div>
          </div>
        </div>

        <div class="sec">
          <div class="lbl">{{ i18n.t('plan.lFacts') }}</div>
          <dl class="facts">
            @for (f of facts(); track $index) {
              <div class="fact" [attr.data-tone]="f.tone">
                <dt>{{ f.k }}</dt>
                <dd>{{ f.v }}</dd>
              </div>
            }
          </dl>
        </div>

        <div class="sec">
          <div class="lbl">{{ i18n.t('plan.lSchedule') }}</div>
          @defer (on viewport) {
            <app-diagram name="plan-gantt" />
          } @placeholder {
            <div class="dg-ph"></div>
          }
        </div>
      </section>

      <!-- ================= CÁC TUẦN ================= -->
      @for (p of phases(); track p.id) {
        <section class="card phase" [class.now]="p.current" [class.past]="p.past && p.done === p.tasks.length">
          <div class="ph-head">
            <div class="ph-top">
              <span class="ph-label">{{ p.label }}</span>
              <div class="ph-tt">
                <h3 class="h3">{{ p.title }}</h3>
                <div class="ph-meta">
                  <span class="meta mono">{{ p.dates }}</span>
                  @if (p.weight) {
                    <span class="meta">{{ i18n.t('plan.weightOf', { w: p.weight }) }}</span>
                  }
                  @if (p.current) {
                    <span class="meta now-tag">{{ i18n.t('plan.thisWeek') }}</span>
                  }
                  @if (p.done === p.tasks.length) {
                    <span class="meta done-tag">✓ {{ i18n.t('plan.phaseDone') }}</span>
                  }
                </div>
              </div>
              <div class="ph-prog">
                <span class="ph-count" [class.full]="p.done === p.tasks.length">{{ p.done }}/{{ p.tasks.length }}</span>
                <span class="mini"><i [style.width.%]="(p.done / p.tasks.length) * 100"></i></span>
              </div>
            </div>
          </div>

          @if (p.diagram) {
            <div class="sec ph-dg">
              @defer (on viewport) {
                <app-diagram [name]="p.diagram" />
              } @placeholder {
                <div class="dg-ph"></div>
              }
            </div>
          }

          <div class="sec">
            <div class="lbl">{{ i18n.t('plan.lTasks') }}</div>
            <ul class="tasks">
              @for (t of p.tasks; track t.id) {
                <li [class.done]="isDone(t.id)">
                  <label>
                    <input type="checkbox" [checked]="isDone(t.id)" (change)="toggle(t.id)" />
                    <span class="tx">
                      <span class="t-lead">{{ t.lead }}</span>
                      @if (t.detail) {
                        <span class="t-detail">{{ t.detail }}</span>
                      }
                    </span>
                  </label>
                  @if (t.links.length || t.practice.length || t.diagram || t.lessons.length) {
                    <div class="acts">
                      @for (l of t.lessons; track l.id) {
                        <button class="btn sm ls-btn" [class.on]="isLessonShown(t.id, l.id)" [attr.aria-expanded]="isLessonShown(t.id, l.id)" (click)="toggleLesson(t.id, l.id)">
                          ▶ {{ l.title }}@if (progress.state(l.id) === 'done') { <span class="ls-ok"> ✓</span>}
                        </button>
                      }
                      @if (t.diagram) {
                        <button class="btn sm dg-btn" [attr.aria-expanded]="isShown(t.id)" (click)="toggleDiagram(t.id)">
                          {{ isShown(t.id) ? '▾' : '▸' }} {{ i18n.t(isShown(t.id) ? 'plan.hideDiagram' : 'plan.showDiagram') }}
                        </button>
                      }
                      @for (c of t.practice; track c.id) {
                        <button class="btn sm prac" (click)="quiz.openSetup(c.id)">
                          {{ i18n.t('plan.practice', { name: c.name }) }}
                        </button>
                      }
                      @for (l of t.links; track l.url) {
                        <a class="btn sm" [href]="l.url" target="_blank" rel="noopener">{{ l.label }} ↗</a>
                      }
                    </div>
                  }
                  @for (l of t.lessons; track l.id) {
                    @if (isLessonShown(t.id, l.id)) {
                      <div class="t-dg">
                        @defer {
                          <app-lesson [id]="l.id" />
                        } @placeholder {
                          <div class="dg-ph"></div>
                        }
                      </div>
                    }
                  }
                  @if (t.diagram && isShown(t.id)) {
                    <div class="t-dg">
                      @defer (on viewport) {
                        <app-diagram [name]="t.diagram" />
                      } @placeholder {
                        <div class="dg-ph"></div>
                      }
                    </div>
                  }
                </li>
              }
            </ul>
          </div>
        </section>
      }

      <!-- ================= DỄ MẤT ĐIỂM ================= -->
      <section class="card">
        <div class="top">
          <div class="top-tt">
            <div class="eyebrow warn">{{ i18n.t('plan.pitfalls') }}</div>
            <h3 class="h3">{{ i18n.t('plan.pitfallsH') }}</h3>
          </div>
        </div>
        <ol class="pits">
          @for (x of pitfalls(); track $index) {
            <li>
              <span class="pit-n">{{ $index + 1 }}</span>
              <div>
                <div class="t-lead">{{ x.lead }}</div>
                @if (x.detail) {
                  <div class="t-detail">{{ x.detail }}</div>
                }
              </div>
            </li>
          }
        </ol>
        <div class="sec">
          @defer (on viewport) {
            <app-diagram name="timeline" />
          } @placeholder {
            <div class="dg-ph"></div>
          }
        </div>
      </section>

      <!-- ================= TÀI LIỆU ================= -->
      <section class="card">
        <div class="top">
          <div class="top-tt">
            <div class="eyebrow">{{ i18n.t('plan.resources') }}</div>
            <h3 class="h3">{{ i18n.t('plan.resourcesH') }}</h3>
          </div>
        </div>
        <div class="res">
          @for (r of resources(); track r.url) {
            <a class="res-card" [href]="r.url" target="_blank" rel="noopener">
              <span class="res-t">{{ r.label }} ↗</span>
              <span class="res-h">{{ r.host }}</span>
            </a>
          }
        </div>
      </section>

      @if (doneCount()) {
        <div class="reset-row">
          <button class="btn sm" (click)="reset()">{{ i18n.t('plan.reset') }}</button>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .plan { display: flex; flex-direction: column; gap: 22px; }

    /* ---------- chữ ---------- */
    .eyebrow {
      font-family: var(--f-mono); font-size: 11px; font-weight: 700; letter-spacing: .12em;
      color: var(--amber); text-transform: uppercase; margin-bottom: 4px;
    }
    .eyebrow.warn { color: var(--warn); }
    .h2 { margin: 0 0 10px; font-size: calc(21px * var(--cs)); line-height: 1.3; font-weight: 750; color: var(--ink); }
    .h3 { margin: 0; font-size: calc(17px * var(--cs)); line-height: 1.35; font-weight: 700; color: var(--ink); }
    .lead-b { margin: 0 0 6px; font-size: calc(15px * var(--cs)); line-height: 1.55; font-weight: 600; color: var(--ink); }
    .lbl {
      font-family: var(--f-mono); font-size: 10.5px; font-weight: 700; letter-spacing: .1em;
      color: var(--ink3); text-transform: uppercase; margin-bottom: 8px;
    }
    .pts { margin: 0; padding-left: 20px; font-size: calc(14px * var(--cs)); line-height: 1.6; color: var(--ink2); }
    .pts li { margin-bottom: 4px; }
    .pts li::marker { color: var(--amber); }
    .mono { font-family: var(--f-mono); }

    /* ---------- tổng quan ---------- */
    .top { padding: 22px 24px 14px; }
    .top-tt { min-width: 0; max-width: 78ch; }
    .sec { border-top: 1px solid var(--line); padding: 16px 24px; }
    .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 24px 18px; }
    .stat-box { border: 1px solid var(--line2); border-radius: 12px; padding: 14px 16px; background: var(--panel2); }
    .count-box { border-color: var(--bad-line); background: var(--bad-bg); }
    .count-box .big, .count-box .stat-l { color: var(--bad); }
    .count-box.past { border-color: var(--line2); background: var(--panel2); }
    .prog-box { border-color: var(--ok-line); background: var(--ok-bg); }
    .prog-box .big, .prog-box .stat-l { color: var(--ok); }
    .big { font-family: var(--f-mono); font-size: 34px; font-weight: 750; line-height: 1.05; }
    .pc { font-size: 20px; margin-left: 2px; }
    .stat-l { font-size: calc(13.5px * var(--cs)); font-weight: 650; margin-top: 2px; }
    .stat-s { font-family: var(--f-mono); font-size: 11.5px; color: var(--ink2); margin-top: 6px; }
    .stat-msg { font-size: calc(15px * var(--cs)); font-weight: 650; color: var(--ink); }
    .pbar { height: 8px; border-radius: 5px; background: color-mix(in srgb, var(--ok) 18%, transparent); overflow: hidden; margin-top: 10px; }
    .pbar i { display: block; height: 100%; background: var(--ok); transition: width .45s var(--ease); }
    .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 10px; margin: 0; }
    .fact { border: 1px solid var(--line2); border-radius: 10px; padding: 10px 13px; background: var(--panel2); }
    .fact:first-child { grid-column: 1 / -1; border-color: var(--bad-line); background: var(--bad-bg); }
    .fact:first-child dt { color: var(--bad); }
    .fact:first-child dd { font-weight: 650; }
    .fact dt { font-family: var(--f-mono); font-size: 10.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--ink3); margin-bottom: 4px; }
    .fact dd { margin: 0; font-size: calc(13.5px * var(--cs)); line-height: 1.5; color: var(--ink); }
    .fact[data-tone='alert'] { border-color: var(--warn-line); background: var(--warn-bg); }
    .fact[data-tone='alert'] dt { color: var(--warn); }
    .fact[data-tone='good'] { border-color: var(--ok-line); background: var(--ok-bg); }
    .fact[data-tone='good'] dt { color: var(--ok); }
    .fact[data-tone='good'] dd { font-family: var(--f-mono); font-size: 18px; font-weight: 750; color: var(--ok); }
    .dg-ph { min-height: 180px; border: 1px dashed var(--line2); border-radius: 12px; }

    /* ---------- tuần ---------- */
    .phase { border-left: 5px solid var(--line2); }
    .phase.now { border-color: var(--accent-bg); border-left-color: var(--accent-bg); box-shadow: 0 0 0 1px var(--accent-bg), var(--shadow-sm); }
    .phase.past { border-left-color: var(--ok); }
    .phase.past .h3 { color: var(--ink2); }
    .ph-head { padding: 18px 24px 12px; }
    .ph-top { display: flex; gap: 14px; align-items: flex-start; }
    .ph-label {
      flex: 0 0 auto; font-family: var(--f-mono); font-size: 12px; font-weight: 750; letter-spacing: .06em;
      color: var(--ink2); background: var(--line); border-radius: 8px; padding: 6px 10px; margin-top: 1px;
    }
    .phase.now .ph-label { color: var(--accent-ink); background: var(--accent-bg); }
    .phase.past .ph-label { color: var(--ok); background: var(--ok-bg); }
    .ph-tt { flex: 1; min-width: 0; }
    .ph-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
    .meta { font-size: 11.5px; color: var(--ink2); border: 1px solid var(--line2); border-radius: 20px; padding: 2px 9px; }
    .now-tag { color: var(--accent-ink); background: var(--accent-bg); border-color: var(--accent-bg); font-weight: 700; }
    .done-tag { color: var(--ok); background: var(--ok-bg); border-color: var(--ok-line); font-weight: 700; }
    .ph-prog { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
    .ph-count { font-family: var(--f-mono); font-size: 15px; font-weight: 750; color: var(--ink2); }
    .ph-count.full { color: var(--ok); }
    .mini { display: block; width: 72px; height: 6px; border-radius: 4px; background: var(--line); overflow: hidden; }
    .mini i { display: block; height: 100%; background: var(--ok); transition: width .45s var(--ease); }

    .tasks { list-style: none; margin: 0; padding: 0; }
    .tasks li { padding: 12px 0; border-top: 1px dashed var(--line); }
    .tasks li:first-child { border-top: 0; padding-top: 2px; }
    .tasks label { display: flex; gap: 12px; align-items: flex-start; cursor: pointer; }
    .tasks input { margin-top: .28em; width: 18px; height: 18px; flex: 0 0 auto; accent-color: var(--ok); }
    .tx { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .t-lead { font-size: calc(14.5px * var(--cs)); line-height: 1.5; font-weight: 650; color: var(--ink); }
    .t-detail { font-size: calc(13.5px * var(--cs)); line-height: 1.55; color: var(--ink2); }
    .tasks li.done .t-lead { color: var(--ink3); text-decoration: line-through; text-decoration-color: var(--line2); font-weight: 500; }
    .tasks li.done .t-detail { color: var(--ink3); }
    .acts { display: flex; flex-wrap: wrap; gap: 6px; margin: 9px 0 0 30px; }
    .acts a { text-decoration: none; }
    .prac { color: var(--brand); border-color: color-mix(in srgb, var(--brand) 40%, var(--line2)); }
    .dg-btn { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); font-weight: 650; }
    .ls-btn { color: var(--amber); border-color: color-mix(in srgb, var(--amber) 45%, transparent); font-weight: 650; text-align: left; }
    .ls-btn.on { background: color-mix(in srgb, var(--amber) 12%, var(--panel)); }
    .ls-ok { color: var(--ok); }
    .t-dg { margin: 12px 0 0 30px; }

    /* ---------- dễ mất điểm ---------- */
    .pits { list-style: none; margin: 0; padding: 0 24px 18px; display: flex; flex-direction: column; gap: 10px; }
    .pits li {
      display: flex; gap: 12px; align-items: flex-start; border: 1px solid var(--warn-line);
      background: color-mix(in srgb, var(--warn-bg) 55%, var(--panel)); border-radius: 10px; padding: 11px 14px;
    }
    .pit-n {
      flex: 0 0 auto; width: 24px; height: 24px; border-radius: 50%; background: var(--warn); color: var(--panel);
      font-family: var(--f-mono); font-size: 12px; font-weight: 750; display: flex; align-items: center; justify-content: center;
    }
    .pits .t-detail { margin-top: 3px; }

    /* ---------- tài liệu ---------- */
    .res { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; padding: 0 24px 20px; }
    .res-card {
      display: flex; flex-direction: column; gap: 4px; text-decoration: none; border: 1px solid var(--line2);
      border-radius: 10px; padding: 11px 14px; background: var(--panel2);
      transition: border-color var(--t-fast), box-shadow var(--t-fast);
    }
    .res-card:hover { border-color: var(--amber); box-shadow: var(--shadow-sm); }
    .res-t { font-size: calc(14px * var(--cs)); font-weight: 650; color: var(--ink); line-height: 1.4; }
    .res-card:hover .res-t { color: var(--amber); }
    .res-h { font-family: var(--f-mono); font-size: 11px; color: var(--ink3); }
    .reset-row { display: flex; justify-content: flex-end; }

    @media (max-width: 700px) {
      .top, .ph-head { padding-left: 14px; padding-right: 14px; }
      .sec { padding-left: 14px; padding-right: 14px; }
      .stats { grid-template-columns: 1fr; padding-left: 14px; padding-right: 14px; }
      .pits, .res { padding-left: 14px; padding-right: 14px; }
      .ph-top { flex-wrap: wrap; }
      .ph-prog { flex-direction: row; align-items: center; width: 100%; justify-content: flex-start; }
      .acts, .t-dg { margin-left: 0; }
    }
  `,
})
export class PlanComponent {
  readonly quiz = inject(QuizService);
  readonly i18n = inject(I18nService);
  private readonly store = inject(StorageService);

  private readonly done = signal<Record<string, boolean>>({});
  /** việc nào đang mở hình minh hoạ */
  private readonly shown = signal<Record<string, boolean>>({});

  readonly examDate = dm(EXAM_TARGET);

  constructor() {
    void this.store.get<Record<string, boolean>>(K_PLAN).then((v) => {
      if (v && typeof v === 'object') this.done.set(v);
    });
  }

  private pick(b: Bi): string {
    return this.i18n.pick(b[0], b[1]);
  }

  readonly totalCount = computed(() => PLAN_PHASES.reduce((n, p) => n + p.tasks.length, 0));
  readonly doneCount = computed(() => {
    const d = this.done();
    return PLAN_PHASES.reduce((n, p) => n + p.tasks.filter((t) => d[t.id]).length, 0);
  });
  readonly pct = computed(() => Math.round((this.doneCount() / this.totalCount()) * 100));

  readonly retired = computed(() => {
    const parts = sentences(this.i18n.t('plan.retiredNote'));
    return { lead: parts[0] ?? '', rest: parts.slice(1) };
  });
  readonly facts = computed(() =>
    PLAN_FACTS.map((f) => ({ k: this.pick(f.k), v: this.pick(f.v), tone: f.tone ?? null })),
  );
  readonly pitfalls = computed(() => PLAN_PITFALLS.map((p) => leadDetail(this.pick(p))));
  readonly resources = computed(() =>
    PLAN_RESOURCES.map((r) => ({ url: r.url, label: this.pick(r.label), host: new URL(r.url).host })),
  );

  readonly daysLeft = computed(() => Math.round((parseDay(EXAM_TARGET) - today()) / DAY));
  readonly countdown = computed(() => {
    const days = this.daysLeft();
    const date = dm(EXAM_TARGET);
    if (days > 0) return this.i18n.t('plan.daysLeft', { n: days, date });
    if (days === 0) return this.i18n.t('plan.examToday');
    return this.i18n.t('plan.examPast', { date });
  });

  readonly phases = computed(() => {
    const d = this.done();
    const now = today();
    return PLAN_PHASES.map((p: PlanPhase) => ({
      id: p.id,
      label: this.pick(p.label),
      title: this.pick(p.title),
      weight: p.weight,
      diagram: p.diagram ?? null,
      dates: `${dm(p.start)} – ${dm(p.end)}`,
      current: now >= parseDay(p.start) && now <= parseDay(p.end),
      past: now > parseDay(p.end),
      done: p.tasks.filter((t) => d[t.id]).length,
      tasks: p.tasks.map((t) => ({
        id: t.id,
        ...leadDetail(this.pick(t.text)),
        diagram: t.diagram ?? null,
        lessons: (PLAN_LESSONS[t.id] ?? []).map((id) => ({ id, title: this.pick(LESSON_META[id].title) })),
        links: (t.links ?? []).map((l) => ({ url: l.url, label: this.pick(l.label) })),
        practice: (t.practice ?? []).map((c) => ({ id: c, name: this.quiz.labelFor(c) ?? c })),
      })),
    }));
  });

  isDone(id: string): boolean {
    return !!this.done()[id];
  }

  isShown(id: string): boolean {
    return !!this.shown()[id];
  }

  readonly progress = inject(ProgressService);
  /** bài hoạt hình nào đang mở dưới việc nào */
  private readonly lessonShown = signal<Record<string, boolean>>({});

  isLessonShown(task: string, id: LessonId): boolean {
    return !!this.lessonShown()[task + '/' + id];
  }

  toggleLesson(task: string, id: LessonId): void {
    const k = task + '/' + id;
    this.lessonShown.set({ ...this.lessonShown(), [k]: !this.lessonShown()[k] });
  }

  toggleDiagram(id: string): void {
    this.shown.set({ ...this.shown(), [id]: !this.shown()[id] });
  }

  toggle(id: string): void {
    const next = { ...this.done() };
    if (next[id]) delete next[id];
    else next[id] = true;
    this.done.set(next);
    void this.store.set(K_PLAN, next);
  }

  reset(): void {
    if (!window.confirm(this.i18n.t('plan.resetConfirm'))) return;
    this.done.set({});
    void this.store.set(K_PLAN, {});
  }
}
