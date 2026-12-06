import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { AI901_URL, DOMAINS, STUDY_GUIDE_URL, TOPIC_BY_ID } from '../core/categories';
import { LINK_EN } from '../core/categories.en';
import { CAT_EXTRA, QuizService } from '../core/quiz.service';
import { I18nService } from '../core/i18n.service';
import type { Bi } from '../core/plan';
import {
  AI901_NEW_OBJECTIVES,
  AI901_OUTLINE,
  AI901_SKILLS_DATE,
  AI901_TOPICS,
  DOMAIN_NOTES,
  KIND_LABEL,
  KNOWLEDGE_CHANGELOG,
  KNOWLEDGE_CHECKED,
  KNOWLEDGE_SOURCES,
  KNOWLEDGE_VERSION,
  KnowledgeNote,
  TOPIC_NOTES,
  UpdateKind,
} from '../core/knowledge';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface NoteView {
  kind: UpdateKind;
  label: string;
  since: string;
  note: string;
  links: { label: string; url: string }[];
}

@Component({
  selector: 'app-study',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="study">
      <div class="card study-intro">
        <div class="card-head">
          <span class="qnum">{{ i18n.t('study.roadmap') }}</span>
          <span class="tag">{{ i18n.t('study.domains') }}</span>
          <span class="tag hide-sm">{{ i18n.t('study.topics', { n: topicTotal() }) }}</span>
          <span class="tag ver-tag" [title]="checkedText()">{{ i18n.t('study.kVersion', { v: version }) }}</span>
          <span class="spacer"></span>
          <a class="btn sm" [href]="studyGuideUrl" target="_blank" rel="noopener">
            {{ i18n.t('study.guideLink') }}
          </a>
        </div>
        <div class="study-body">
          <p>{{ i18n.t('study.intro') }}</p>
          <p class="study-note">
            <b>{{ i18n.t('study.noteLabel') }}</b> {{ i18n.t('study.noteBefore') }}
            <a [href]="ai901Url" target="_blank" rel="noopener">AI-901</a
            >{{ i18n.t('study.noteAfter') }}
          </p>
          <div class="ver-box">
            <p>{{ checkedText() }}</p>
            <details class="ver-det">
              <summary>{{ i18n.t('study.kHistory') }}</summary>
              @for (r of changelog(); track r.version) {
                <div class="rel">
                  <div class="rel-h">
                    <span class="rel-v">v{{ r.version }}</span>
                    <span class="rel-d">{{ r.date }}</span>
                    <span class="rel-t">{{ r.title }}</span>
                  </div>
                  <ul>
                    @for (c of r.changes; track $index) {
                      <li>{{ c }}</li>
                    }
                  </ul>
                </div>
              }
            </details>
            <details class="ver-det">
              <summary>{{ i18n.t('study.kSources') }}</summary>
              <ul class="src-list">
                @for (s of sources(); track s.url) {
                  <li>
                    <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }} ↗</a>
                    @if (s.updated) {
                      <span class="src-d">· {{ s.updated }}</span>
                    }
                  </li>
                }
              </ul>
            </details>
          </div>
          @if (quiz.extraTotal()) {
            <p class="extra-note">
              <b>{{ i18n.t('study.extraLabel') }}</b>
              {{ i18n.t('study.extraNote', { n: quiz.extraTotal() }) }}
              <button class="btn sm extra-btn" (click)="practice(catExtra)">
                {{ i18n.t('study.practiceTopic', { n: quiz.extraTotal() }) }}
              </button>
            </p>
          }
        </div>
      </div>

      <div class="card ai901">
        <div class="card-head">
          <span class="qnum">{{ i18n.t('study.ai901Title') }}</span>
          <span class="tag a9-tag">AI-901</span>
          <span class="tag hide-sm">{{ i18n.t('study.ai901Count', { n: ai901TopicCount }) }}</span>
          <span class="spacer"></span>
          <button class="btn sm" [attr.aria-expanded]="outlineOpen()" (click)="outlineOpen.set(!outlineOpen())">
            {{ i18n.t(outlineOpen() ? 'study.ai901Hide' : 'study.ai901Show') }}
          </button>
        </div>
        <div class="study-body">
          <p>{{ i18n.t('study.ai901Intro', { date: fmtDay(skillsDate), n: newObjectives }) }}</p>
        </div>
        @if (outlineOpen()) {
          @for (a of outline(); track a.title) {
            <div class="group">
              <h4 class="a9-area">
                <span class="a9-w">{{ a.weight }}</span> {{ a.title }}
              </h4>
              @for (s of a.sections; track s.title) {
                <div class="a9-sec">
                  <div class="a9-sec-h">{{ s.title }}</div>
                  <ul class="a9-list">
                    @for (o of s.objectives; track o.text) {
                      <li>
                        <span class="a9-obj">{{ o.text }}</span>
                        @if (o.vi) {
                          <span class="a9-vi">{{ o.vi }}</span>
                        }
                        <span class="a9-chips">
                          @for (t of o.topics; track t.id) {
                            <button class="chip" (click)="goTopic(t.id)">{{ t.title }}</button>
                          } @empty {
                            <span class="chip chip-new">{{ i18n.t('study.ai901New') }}</span>
                          }
                        </span>
                      </li>
                    }
                  </ul>
                </div>
              }
            </div>
          }
        }
      </div>

      @for (d of domains(); track d.id) {
        <div class="card domain">
          <div class="card-head">
            <span class="qnum">{{ d.weight }}</span>
            <span class="dm-title">{{ d.title }}</span>
            <span class="spacer"></span>
            @if (cov().domains[d.id]; as c) {
              <span class="tag hide-sm">{{ i18n.t('study.count', { n: c.total }) }}</span>
              @if (c.extra) {
                <span class="tag extra-tag hide-sm">
                  {{ i18n.t('study.extraCount', { n: c.extra }) }}
                </span>
              }
              @if (c.total) {
                <span class="tag hide-sm">
                  {{ i18n.t('study.doneCount', { done: c.done, total: c.total }) }}
                </span>
              }
            }
            <button
              class="btn sm"
              [disabled]="!cov().domains[d.id].total"
              (click)="practice(d.id)"
            >
              {{ i18n.t('study.practiceDomain') }}
            </button>
          </div>

          <div class="study-body">
            <p class="dm-obj">{{ d.objective }}</p>
            <p>{{ d.intro }}</p>
            @if (d.note; as n) {
              <ng-container *ngTemplateOutlet="noteTpl; context: { $implicit: n }" />
            }
            @if (cov().domains[d.id].total === 0) {
              <p class="warn-box">{{ i18n.t('study.noQuestions') }}</p>
            } @else {
              <div class="cov-bar" [title]="covTitle(d.id)">
                <i class="cv-ok" [style.width.%]="pct(cov().domains[d.id].ok, cov().domains[d.id].total)"></i>
                <i class="cv-no" [style.width.%]="pct(cov().domains[d.id].no, cov().domains[d.id].total)"></i>
                <i class="cv-sh" [style.width.%]="pct(cov().domains[d.id].sh, cov().domains[d.id].total)"></i>
              </div>
            }
          </div>

          @for (g of d.groups; track g.title) {
            <div class="group">
              <h4 class="group-h">{{ g.title }}</h4>
              @for (t of g.topics; track t.id) {
                <div class="topic" [id]="'topic-' + t.id" [class.flash]="flash() === t.id">
                  <button
                    class="topic-head"
                    [attr.aria-expanded]="isOpen(t.id)"
                    (click)="toggle(t.id)"
                  >
                    <span class="tw">{{ isOpen(t.id) ? '▾' : '▸' }}</span>
                    <span class="tt">{{ t.title }}</span>
                    @if (t.note && t.note.kind !== 'kept') {
                      <span class="kbadge hide-sm" [attr.data-kind]="t.note.kind">{{ t.note.label }}</span>
                    }
                    @if (t.ai901) {
                      <span class="kbadge a9" [title]="i18n.t('study.ai901Tip')">AI-901</span>
                    }
                    @if (cov().topics[t.id]; as tc) {
                      @if (tc.extra) {
                        <span class="tcount textra" [title]="i18n.t('legend.extra')">
                          ★{{ tc.extra }}
                        </span>
                      }
                      @if (tc.total) {
                        <span class="tcount" [class.tdone]="tc.done === tc.total">
                          {{ tc.done }}/{{ tc.total }}
                        </span>
                      } @else {
                        <span class="tcount tnone">{{ i18n.t('study.zeroTopic') }}</span>
                      }
                    }
                  </button>

                  @if (isOpen(t.id)) {
                    <div class="topic-body">
                      <p class="t-obj">{{ t.objective }}</p>
                      <p class="t-ov">{{ t.overview }}</p>
                      @if (t.note; as n) {
                        <ng-container *ngTemplateOutlet="noteTpl; context: { $implicit: n }" />
                      }
                      <div class="t-links">
                        @for (l of t.links; track l.url) {
                          <a class="btn sm" [href]="l.url" target="_blank" rel="noopener">
                            {{ l.label }} ↗
                          </a>
                        }
                        @if (cov().topics[t.id].total) {
                          <button class="btn sm" (click)="practice(t.id)">
                            {{ i18n.t('study.practiceTopic', { n: cov().topics[t.id].total }) }}
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
      }
    </div>

    <ng-template #noteTpl let-n>
      <div class="upd" [attr.data-kind]="n.kind">
        <div class="upd-h">
          <span class="kbadge" [attr.data-kind]="n.kind">{{ n.label }}</span>
          <span class="upd-v">{{ i18n.t('study.updateLabel', { v: n.since }) }}</span>
        </div>
        <p>{{ n.note }}</p>
        @if (n.links.length) {
          <div class="upd-links">
            @for (l of n.links; track l.url) {
              <a [href]="l.url" target="_blank" rel="noopener">{{ l.label }} ↗</a>
            }
          </div>
        }
      </div>
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
  styles: `
    .study { display: flex; flex-direction: column; gap: 18px; }
    .study-body { padding: 16px 20px; font-size: calc(14.5px * var(--cs)); line-height: 1.68; color: var(--ink2); }
    .study-body p { margin: 0 0 10px; }
    .study-body p:last-child { margin: 0; }
    .study-note { font-size: calc(13.5px * var(--cs)); color: var(--ink3); border-left: 3px solid var(--warn-line); padding-left: 12px; }
    .study-note a { color: var(--amber); }
    .extra-note {
      font-size: calc(13.5px * var(--cs)); color: var(--extra);
      background: var(--extra-bg); border: 1px dashed var(--extra-line);
      border-radius: 10px; padding: 11px 14px;
    }
    .extra-btn { margin-left: 6px; vertical-align: middle; }
    .extra-tag { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); font-weight: 600; }
    .ver-tag { color: var(--ok); border-color: var(--ok-line); background: var(--ok-bg); font-weight: 600; }
    .ver-box {
      font-size: calc(13.5px * var(--cs)); border: 1px solid var(--ok-line); background: var(--ok-bg);
      border-radius: 10px; padding: 11px 14px; margin: 0 0 10px;
    }
    .ver-box p { margin: 0 0 6px; }
    .ver-det { margin-top: 6px; }
    .ver-det summary { cursor: pointer; font-weight: 600; color: var(--ink); }
    .ver-det ul { margin: 6px 0 4px; padding-left: 20px; }
    .ver-det li { margin-bottom: 4px; }
    .rel { margin-top: 8px; }
    .rel-h { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }
    .rel-v { font-family: var(--f-mono); font-weight: 700; color: var(--ok); }
    .rel-d { font-family: var(--f-mono); font-size: 11.5px; color: var(--ink3); }
    .rel-t { color: var(--ink); font-weight: 600; }
    .src-list a { color: var(--amber); }
    .src-d { font-family: var(--f-mono); font-size: 11.5px; color: var(--ink3); }
    .a9-tag { color: var(--accent-ink); border-color: var(--accent-ring); background: var(--accent-bg); font-weight: 600; }
    .a9-area { margin: 0 0 10px; font-size: 14px; color: var(--ink); font-weight: 650; }
    .a9-w { font-family: var(--f-mono); font-size: 12px; color: var(--amber); margin-right: 4px; }
    .a9-sec { margin: 0 0 12px; }
    .a9-sec:last-child { margin-bottom: 0; }
    .a9-sec-h { font-family: var(--f-mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink3); font-weight: 600; margin-bottom: 6px; }
    .a9-list { margin: 0; padding-left: 18px; font-size: calc(13.5px * var(--cs)); line-height: 1.6; color: var(--ink2); }
    .a9-list li { margin-bottom: 8px; }
    .a9-obj { display: block; color: var(--ink); }
    .a9-vi { display: block; font-size: calc(12.5px * var(--cs)); color: var(--ink3); }
    .a9-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
    .chip {
      font-size: 11.5px; border: 1px solid var(--line2); background: var(--panel2); color: var(--ink2);
      border-radius: 20px; padding: 2px 9px; cursor: pointer;
      transition: color var(--t-fast), border-color var(--t-fast);
    }
    .chip:hover { color: var(--amber); border-color: var(--amber); }
    .chip-new { cursor: default; color: var(--warn); border-color: var(--warn-line); background: var(--warn-bg); font-weight: 600; }
    .chip-new:hover { color: var(--warn); border-color: var(--warn-line); }
    .dm-title { font-weight: 650; font-size: 15px; color: var(--ink); }
    .dm-obj { font-family: var(--f-mono); font-size: 11.5px; letter-spacing: .02em; color: var(--ink3); text-transform: none; }
    .warn-box { background: var(--warn-bg); border: 1px solid var(--warn-line); color: var(--warn); border-radius: 9px; padding: 10px 13px; font-size: calc(13.5px * var(--cs)); }
    .cov-bar { display: flex; height: 6px; border-radius: 4px; overflow: hidden; background: var(--line); }
    .cov-bar i { display: block; height: 100%; transition: width .45s var(--ease); }
    .cv-ok { background: var(--ok); } .cv-no { background: var(--bad); } .cv-sh { background: var(--warn); }
    .group { border-top: 1px solid var(--line); padding: 14px 20px; }
    .group-h { margin: 0 0 10px; font-family: var(--f-mono); font-size: 10.5px; letter-spacing: .11em; text-transform: uppercase; color: var(--ink3); font-weight: 600; }
    .topic {
      border: 1px solid var(--line); border-radius: 10px; margin-bottom: 7px;
      background: var(--panel2); overflow: hidden;
      transition: border-color var(--t-fast), box-shadow var(--t-fast);
    }
    .topic:hover { border-color: var(--line2); box-shadow: var(--shadow-sm); }
    .topic.flash { border-color: var(--amber); box-shadow: 0 0 0 3px color-mix(in srgb, var(--amber) 25%, transparent); }
    .topic:last-child { margin-bottom: 0; }
    .topic-head { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; background: none; border: 0; padding: 11px 14px; font-size: calc(14px * var(--cs)); color: var(--ink); }
    .topic-head { transition: color var(--t-fast), background var(--t-fast); }
    .topic-head:hover { color: var(--amber); background: color-mix(in srgb, var(--amber) 6%, transparent); }
    .tw { font-family: var(--f-mono); color: var(--ink3); flex: 0 0 auto; }
    .tt { flex: 1; min-width: 0; }
    .tcount { font-family: var(--f-mono); font-size: 11px; color: var(--ink3); border: 1px solid var(--line2); border-radius: 20px; padding: 2px 8px; flex: 0 0 auto; }
    .tcount.tdone { color: var(--ok); border-color: var(--ok-line); }
    .tcount.tnone { opacity: .55; }
    .tcount.textra { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); }
    .kbadge {
      font-family: var(--f-mono); font-size: 10px; font-weight: 700; letter-spacing: .05em;
      border: 1px solid var(--line2); border-radius: 5px; padding: 1px 6px; flex: 0 0 auto; color: var(--ink3);
    }
    .kbadge[data-kind='retired'] { color: var(--bad); border-color: var(--bad-line); background: var(--bad-bg); }
    .kbadge[data-kind='retiring'] { color: var(--warn); border-color: var(--warn-line); background: var(--warn-bg); }
    .kbadge[data-kind='renamed'] { color: var(--amber); border-color: color-mix(in srgb, var(--amber) 45%, transparent); }
    .kbadge[data-kind='changed'] { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); }
    .kbadge[data-kind='kept'] { color: var(--ok); border-color: var(--ok-line); background: var(--ok-bg); }
    .kbadge.a9 { color: var(--accent-ink); border-color: var(--accent-ring); background: var(--accent-bg); }
    .upd {
      font-size: calc(13.5px * var(--cs)); line-height: 1.62; color: var(--ink2);
      border: 1px solid var(--line2); border-left-width: 3px; border-radius: 9px;
      padding: 9px 12px; margin: 0 0 12px; background: var(--panel);
    }
    .upd[data-kind='retired'] { border-left-color: var(--bad); }
    .upd[data-kind='retiring'] { border-left-color: var(--warn); }
    .upd[data-kind='renamed'] { border-left-color: var(--amber); }
    .upd[data-kind='changed'] { border-left-color: var(--extra); }
    .upd[data-kind='kept'] { border-left-color: var(--ok); }
    .upd p { margin: 4px 0 0; }
    .upd-h { display: flex; gap: 8px; align-items: center; }
    .upd-v { font-family: var(--f-mono); font-size: 11px; color: var(--ink3); }
    .upd-links { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 4px; }
    .upd-links a { color: var(--amber); font-size: calc(12.5px * var(--cs)); }
    .topic-body { padding: 0 14px 14px 36px; animation: topicIn .28s var(--ease) backwards; }
    @keyframes topicIn { from { opacity: 0; transform: translateY(-7px); } to { opacity: 1; transform: none; } }
    .t-obj { margin: 0 0 8px; font-family: var(--f-mono); font-size: 11px; color: var(--ink3); }
    .t-ov { margin: 0 0 12px; font-size: calc(14px * var(--cs)); line-height: 1.7; color: var(--ink2); }
    .t-links { display: flex; gap: 7px; flex-wrap: wrap; }
    .t-links a { text-decoration: none; }
    @media (max-width: 900px) {
      .study-body, .group { padding-left: 14px; padding-right: 14px; }
      .topic-body { padding-left: 30px; }
    }
  `,
})
export class StudyComponent {
  readonly quiz = inject(QuizService);
  readonly i18n = inject(I18nService);

  readonly studyGuideUrl = STUDY_GUIDE_URL;
  readonly ai901Url = AI901_URL;
  readonly cov = this.quiz.coverage;
  readonly catExtra = CAT_EXTRA;
  readonly version = KNOWLEDGE_VERSION;
  readonly skillsDate = AI901_SKILLS_DATE;
  readonly newObjectives = AI901_NEW_OBJECTIVES;
  readonly ai901TopicCount = AI901_TOPICS.size;

  readonly outlineOpen = signal(false);
  /** chủ đề vừa được mở từ đề cương AI-901, để tô sáng trong chốc lát */
  readonly flash = signal<string | null>(null);

  private pickBi(b: Bi): string {
    return this.i18n.lang() === 'en' ? b[1] : b[0];
  }

  private noteView(n: KnowledgeNote | undefined): NoteView | null {
    if (!n) return null;
    return {
      kind: n.kind,
      label: this.pickBi(KIND_LABEL[n.kind]),
      since: n.since,
      note: this.pickBi(n.note),
      links: (n.links ?? []).map((l) => ({ label: this.pickBi(l.label), url: l.url })),
    };
  }

  /** 'YYYY-MM-DD' → 06/12/2026 (vi) hoặc 6 Dec 2026 (en) */
  fmtDay(s: string): string {
    const [y, m, d] = s.split('-');
    return this.i18n.lang() === 'en' ? `${+d} ${MONTHS[+m - 1]} ${y}` : `${d}/${m}/${y}`;
  }

  readonly checkedText = computed(() =>
    this.i18n.t('study.kChecked', { v: KNOWLEDGE_VERSION, date: this.fmtDay(KNOWLEDGE_CHECKED) }),
  );

  readonly changelog = computed(() =>
    KNOWLEDGE_CHANGELOG.map((r) => ({
      version: r.version,
      date: this.fmtDay(r.date),
      title: this.pickBi(r.title),
      changes: r.changes.map((c) => this.pickBi(c)),
    })),
  );

  readonly sources = computed(() =>
    KNOWLEDGE_SOURCES.map((s) => ({
      label: this.pickBi(s.label),
      url: s.url,
      updated: s.updated ? this.i18n.t('study.kUpdated', { date: this.fmtDay(s.updated) }) : '',
    })),
  );

  readonly outline = computed(() => {
    const en = this.i18n.lang() === 'en';
    return AI901_OUTLINE.map((a) => ({
      title: en ? a.title : `${a.title} — ${a.vi}`,
      weight: a.weight,
      sections: a.sections.map((s) => ({
        title: en ? s.title : `${s.title} · ${s.vi}`,
        objectives: s.objectives.map((o) => ({
          text: o.text,
          vi: en ? '' : o.vi,
          topics: o.topics.map((id) => {
            const t = TOPIC_BY_ID[id];
            return { id, title: this.i18n.pick(t.title, t.titleEn) };
          }),
        })),
      })),
    }));
  });

  /** danh mục đã chọn sẵn ngôn ngữ hiển thị cho tiêu đề và mô tả */
  readonly domains = computed(() =>
    DOMAINS.map((d) => ({
      id: d.id,
      weight: d.weight,
      objective: d.objective,
      title: this.i18n.pick(d.title, d.titleEn),
      intro: this.i18n.pick(d.intro, d.introEn),
      note: this.noteView(DOMAIN_NOTES[d.id]),
      groups: d.groups.map((g) => ({
        title: g.title,
        topics: g.topics.map((t) => ({
          id: t.id,
          objective: t.objective,
          links: t.links.map((l) => ({ url: l.url, label: this.i18n.pick(l.label, LINK_EN[l.label]) })),
          title: this.i18n.pick(t.title, t.titleEn),
          overview: this.i18n.pick(t.overview, t.overviewEn),
          note: this.noteView(TOPIC_NOTES[t.id]),
          ai901: AI901_TOPICS.has(t.id),
        })),
      })),
    })),
  );

  private readonly open = signal<Record<string, boolean>>({});

  readonly topicTotal = computed(() =>
    DOMAINS.reduce((n, d) => n + d.groups.reduce((m, g) => m + g.topics.length, 0), 0),
  );

  isOpen(id: string): boolean {
    return !!this.open()[id];
  }

  toggle(id: string): void {
    this.open.set({ ...this.open(), [id]: !this.open()[id] });
  }

  /** Mở một chủ đề từ đề cương AI-901 và cuộn tới nó. */
  goTopic(id: string): void {
    this.open.set({ ...this.open(), [id]: true });
    this.flash.set(id);
    setTimeout(() => {
      document.getElementById('topic-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    setTimeout(() => {
      if (this.flash() === id) this.flash.set(null);
    }, 1800);
  }

  pct(n: number, total: number): number {
    return total ? (n / total) * 100 : 0;
  }

  covTitle(id: string): string {
    const c = this.cov().domains[id];
    return this.i18n.t('study.covTitle', {
      ok: c.ok,
      no: c.no,
      sh: c.sh,
      todo: c.total - c.done,
    });
  }

  /** Mở khung thiết lập của màn luyện thi, chọn sẵn phần thi / chủ đề vừa bấm. */
  practice(cat: string): void {
    this.quiz.openSetup(cat);
  }
}
