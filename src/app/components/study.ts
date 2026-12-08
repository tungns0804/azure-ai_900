import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { AI901_URL, DOMAINS, STUDY_GUIDE_URL, TOPIC_BY_ID } from '../core/categories';
import { LINK_EN } from '../core/categories.en';
import { CAT_EXTRA, QuizService } from '../core/quiz.service';
import { I18nService } from '../core/i18n.service';
import { sentences } from '../core/text.util';
import { TOPIC_DIAGRAMS } from '../core/diagrams';
import { DiagramComponent } from './diagram';
import { LessonComponent } from './lesson';
import { ProgressService } from '../core/progress.service';
import { LESSON_HOME, LESSON_META, LESSON_ORDER, LessonId, OBJECTIVE_LESSONS, TOPIC_LESSONS } from '../core/lessons';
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
  /** câu đầu — ý chính, in đậm */
  lead: string;
  /** các câu còn lại, mỗi câu một gạch đầu dòng */
  rest: string[];
  links: { label: string; url: string }[];
}

@Component({
  selector: 'app-study',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DiagramComponent, LessonComponent],
  template: `
    <div class="study">
      <ng-template #lsStatus let-id>
        @switch (progress.state(id)) {
          @case ('done') {
            <span class="ls-st" data-st="done">{{ i18n.t('study.stDone') }} · {{ i18n.t('study.stTimes', { n: progress.lesson(id)!.opens }) }}</span>
          }
          @case ('started') {
            <span class="ls-st" data-st="started">{{ i18n.t('study.stStarted', { b: progress.lesson(id)!.best, n: lessonSteps(id) }) }} · {{ i18n.t('study.stTimes', { n: progress.lesson(id)!.opens }) }}</span>
          }
          @default {
            <span class="ls-st">{{ i18n.t('study.stNew') }}</span>
          }
        }
      </ng-template>
      <!-- ================= TỔNG QUAN ================= -->
      <section class="card intro">
        <div class="intro-top">
          <div class="intro-tt">
            <div class="eyebrow">{{ i18n.t('study.eyebrow') }}</div>
            <h2 class="h2">{{ i18n.t('study.heading') }}</h2>
            <p class="lead">{{ i18n.t('study.lead') }}</p>
          </div>
          <a class="btn sm" [href]="studyGuideUrl" target="_blank" rel="noopener">{{ i18n.t('study.guideLink') }}</a>
        </div>

        <dl class="facts">
          <div class="fact alert">
            <dt>{{ i18n.t('study.fExam') }}</dt>
            <dd>
              {{ i18n.t('study.fExamBefore') }}
              <a [href]="ai901Url" target="_blank" rel="noopener"><b>AI-901</b></a>{{ i18n.t('study.fExamAfter') }}
            </dd>
          </div>
          <div class="fact good">
            <dt>{{ i18n.t('study.fVersion') }}</dt>
            <dd><b class="ver">v{{ version }}</b> · {{ i18n.t('study.fVersionV', { date: fmtDay(checked) }) }}</dd>
          </div>
          <div class="fact">
            <dt>{{ i18n.t('study.fScope') }}</dt>
            <dd>{{ i18n.t('study.fScopeV', { t: topicTotal(), q: quiz.questions().length }) }}</dd>
          </div>
          <div class="fact">
            <dt>{{ i18n.t('study.fBase') }}</dt>
            <dd>{{ i18n.t('study.fBaseV') }}</dd>
          </div>
        </dl>

        <div class="intro-sec">
          @defer (on viewport) {
            <app-diagram name="timeline" />
          } @placeholder {
            <div class="dg-ph">{{ i18n.t('study.diagramLoading') }}</div>
          }
        </div>

        <div class="intro-sec" id="study-progress">
          <div class="pg-top">
            <div class="lbl">{{ i18n.t('study.lProgress') }}</div>
            @if (pg().sessions || pg().topics) {
              <button class="btn sm" (click)="resetProgress()">{{ i18n.t('study.pgReset') }}</button>
            }
          </div>
          @if (pg().sessions || pg().topics) {
            <div class="pg">
              <div class="pg-n ok"><b>{{ pg().done }}<small>/{{ pg().total }}</small></b><span>{{ i18n.t('study.pgDone') }}</span></div>
              <div class="pg-n warn"><b>{{ pg().started }}</b><span>{{ i18n.t('study.pgStarted') }}</span></div>
              <div class="pg-n"><b>{{ pg().sessions }}</b><span>{{ i18n.t('study.pgSessions') }}</span></div>
              <div class="pg-n"><b>{{ pg().topics }}<small>/{{ topicTotal() }}</small></b><span>{{ i18n.t('study.pgTopics') }}</span></div>
            </div>
            <div class="pg-bar" role="progressbar" [attr.aria-valuenow]="pg().done" aria-valuemin="0" [attr.aria-valuemax]="pg().total">
              <i class="d" [style.width.%]="pct(pg().done, pg().total)"></i><i class="s" [style.width.%]="pct(pg().started, pg().total)"></i>
            </div>
            <p class="ls-intro">{{ i18n.t('study.pgLast', { d: fmtDay(pg().last) }) }} · {{ i18n.t('study.pgHint') }}</p>
          } @else {
            <p class="ls-intro">{{ i18n.t('study.pgNone') }}</p>
          }
        </div>

        <div class="intro-sec">
          <div class="lbl">{{ i18n.t('study.lLessons') }}</div>
          <p class="ls-intro">{{ i18n.t('study.lessonsLead') }}</p>
          <div class="ls-list">
            @for (ls of lessonList(); track ls.id) {
              <button class="ls-card" (click)="openLesson(ls.home, ls.id, true)">
                <span class="ls-play">▶</span>
                <span class="ls-txt">
                  <b>{{ ls.title }}</b>
                  <small>{{ i18n.t('study.lessonMeta', { n: ls.steps, m: ls.minutes }) }} · {{ ls.where }}</small>
                  <ng-container *ngTemplateOutlet="lsStatus; context: { $implicit: ls.id }" />
                </span>
              </button>
            }
          </div>
        </div>

        <div class="intro-sec">
          <div class="lbl">{{ i18n.t('study.legend') }}</div>
          <ul class="legend-list">
            <li><span class="kbadge a9">AI-901</span>{{ i18n.t('study.lgAi901') }}</li>
            <li><span class="kbadge" data-kind="retired">{{ kind('retired') }}</span>{{ i18n.t('study.lgRetired') }}</li>
            <li><span class="kbadge" data-kind="retiring">{{ kind('retiring') }}</span>{{ i18n.t('study.lgRetiring') }}</li>
            <li><span class="kbadge" data-kind="renamed">{{ kind('renamed') }}</span>{{ i18n.t('study.lgRenamed') }}</li>
            <li><span class="kbadge" data-kind="changed">{{ kind('changed') }}</span>{{ i18n.t('study.lgChanged') }}</li>
          </ul>
        </div>

        <div class="intro-sec more">
          <details>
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
          <details>
            <summary>{{ i18n.t('study.kSources') }}</summary>
            <ul class="src-list">
              @for (s of sources(); track s.url) {
                <li>
                  <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }} ↗</a>
                  @if (s.updated) {
                    <span class="src-d">{{ s.updated }}</span>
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
      </section>

      <!-- ================= ĐỀ AI-901 ================= -->
      <section class="card ai901">
        <div class="sec-head">
          <div>
            <div class="eyebrow acc">{{ i18n.t('study.ai901Title') }}</div>
            <h3 class="h3">{{ i18n.t('study.ai901Heading') }}</h3>
          </div>
          <button class="btn sm" [attr.aria-expanded]="outlineOpen()" (click)="outlineOpen.set(!outlineOpen())">
            {{ i18n.t(outlineOpen() ? 'study.ai901Hide' : 'study.ai901Show') }}
          </button>
        </div>
        <div class="sec-body">
          <p class="body-txt">{{ i18n.t('study.ai901Intro', { date: fmtDay(skillsDate) }) }}</p>
          <p class="hint-warn">{{ i18n.t('study.ai901NewNote', { n: newObjectives }) }}</p>
          @defer (on viewport) {
            <app-diagram name="ai901-weights" />
          } @placeholder {
            <div class="dg-ph">{{ i18n.t('study.diagramLoading') }}</div>
          }
        </div>
        @if (outlineOpen()) {
          @for (a of outline(); track a.title) {
            <div class="a9-area">
              <div class="a9-area-h">
                <span class="a9-w">{{ a.weight }}</span>
                <div>
                  <div class="a9-t">{{ a.title }}</div>
                  @if (a.vi) {
                    <div class="a9-sub">{{ a.vi }}</div>
                  }
                </div>
              </div>
              @for (s of a.sections; track s.title) {
                <div class="a9-sec">
                  <div class="a9-sec-t">{{ s.title }}</div>
                  @if (s.vi) {
                    <div class="a9-sub">{{ s.vi }}</div>
                  }
                  <ol class="a9-list">
                    @for (o of s.objectives; track o.text) {
                      <li class="a9-item" [class.new]="!o.topics.length">
                        <div class="a9-obj">{{ o.text }}</div>
                        @if (o.vi) {
                          <div class="a9-vi">{{ o.vi }}</div>
                        }
                        <div class="a9-chips">
                          @if (o.topics.length) {
                            <span class="chip-lbl">{{ i18n.t('study.related') }}</span>
                            @for (t of o.topics; track t.id) {
                              <button class="chip" (click)="goTopic(t.id)">{{ t.title }}</button>
                            }
                          } @else {
                            <span class="chip chip-new">{{ i18n.t('study.ai901New') }}</span>
                          }
                        </div>
                        @if (o.lessons.length) {
                          <div class="a9-chips">
                            @for (l of o.lessons; track l.id) {
                              <button class="chip chip-ls" (click)="openLesson(l.home, l.id, true)">
                                ▶ {{ l.title }}@if (progress.state(l.id) === 'done') { ✓}
                              </button>
                            }
                          </div>
                        }
                      </li>
                    }
                  </ol>
                </div>
              }
            </div>
          }
        }
      </section>

      <!-- ================= 5 PHẦN THI ================= -->
      @for (d of domains(); track d.id) {
        <section class="card domain" [class.off901]="!d.ai901">
          <div class="dm-head">
            <div class="dm-top">
              <span class="dm-w">{{ d.weight }}</span>
              <div class="dm-tt">
                <h3 class="h3">{{ d.title }}</h3>
                <div class="dm-obj">{{ d.objective }}</div>
              </div>
              <button class="btn sm dm-btn" [disabled]="!cov().domains[d.id].total" (click)="practice(d.id)">
                {{ i18n.t('study.practiceDomain') }}
              </button>
            </div>
            <div class="dm-meta">
              @if (d.ai901) {
                <span class="kbadge a9">{{ i18n.t('study.dmAi901', { n: d.ai901, t: d.topicCount }) }}</span>
              } @else {
                <span class="kbadge" data-kind="retired">{{ i18n.t('study.dmNoAi901') }}</span>
              }
              @if (cov().domains[d.id]; as c) {
                <span class="meta">{{ i18n.t('study.count', { n: c.total }) }}</span>
                @if (c.extra) {
                  <span class="meta extra">{{ i18n.t('study.extraCount', { n: c.extra }) }}</span>
                }
                @if (c.total) {
                  <span class="meta">{{ i18n.t('study.doneCount', { done: c.done, total: c.total }) }}</span>
                }
              }
            </div>
          </div>

          <div class="sec-body">
            <p class="body-lead">{{ d.intro[0] }}</p>
            @if (d.intro.length > 1) {
              <ul class="pts">
                @for (s of d.intro.slice(1); track $index) {
                  <li>{{ s }}</li>
                }
              </ul>
            }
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
                <div
                  class="topic"
                  [id]="'topic-' + t.id"
                  [class.flash]="flash() === t.id"
                  [class.is901]="t.ai901"
                  [class.gone]="t.note?.kind === 'retired'"
                >
                  <button class="topic-head" [attr.aria-expanded]="isOpen(t.id)" (click)="toggle(t.id)">
                    <span class="tw">{{ isOpen(t.id) ? '▾' : '▸' }}</span>
                    <span class="tt">{{ t.title }}</span>
                    @if (progress.topic(t.id); as tp) {
                      <span class="seen hide-sm" [title]="i18n.t('study.seenTip', { d: fmtDay(tp.last) })">{{ i18n.t('study.seen', { n: tp.opens }) }}</span>
                    }
                    <span class="tbadges">
                      @if (t.ai901) {
                        <span class="kbadge a9" [title]="i18n.t('study.ai901Tip')">AI-901</span>
                      }
                      @if (t.note && t.note.kind !== 'kept') {
                        <span class="kbadge" [attr.data-kind]="t.note.kind">{{ t.note.label }}</span>
                      }
                      @if (cov().topics[t.id]; as tc) {
                        @if (tc.extra) {
                          <span class="tcount textra hide-sm" [title]="i18n.t('legend.extra')">★{{ tc.extra }}</span>
                        }
                        @if (tc.total) {
                          <span class="tcount" [class.tdone]="tc.done === tc.total">{{ tc.done }}/{{ tc.total }}</span>
                        } @else {
                          <span class="tcount tnone">{{ i18n.t('study.zeroTopic') }}</span>
                        }
                      }
                    </span>
                  </button>

                  @if (isOpen(t.id)) {
                    <div class="topic-body">
                      <div class="tb">
                        <div class="lbl">{{ i18n.t('study.lObjective') }}</div>
                        <div class="t-obj">{{ t.objective }}</div>
                      </div>
                      <div class="tb">
                        <div class="lbl">{{ i18n.t('study.lPoints') }}</div>
                        <ul class="pts strong">
                          @for (s of t.points; track $index) {
                            <li>{{ s }}</li>
                          }
                        </ul>
                      </div>
                      @for (ls of t.lessons; track ls.id) {
                        <div class="tb" [id]="'lesson-' + t.id + '-' + ls.id">
                          <div class="lbl">{{ i18n.t('study.lLesson') }}</div>
                          @if (isLessonOpen(t.id, ls.id)) {
                            @defer {
                              <app-lesson [id]="ls.id" />
                            } @placeholder {
                              <div class="dg-ph">{{ i18n.t('study.diagramLoading') }}</div>
                            }
                          } @else {
                            <button class="ls-card wide" (click)="openLesson(t.id, ls.id)">
                              <span class="ls-play">▶</span>
                              <span class="ls-txt">
                                <b>{{ ls.title }}</b>
                                <small>{{ i18n.t('study.lessonMeta', { n: ls.steps, m: ls.minutes }) }}</small>
                                <ng-container *ngTemplateOutlet="lsStatus; context: { $implicit: ls.id }" />
                              </span>
                            </button>
                          }
                        </div>
                      }
                      @for (dg of t.diagrams; track dg) {
                        <div class="tb">
                          @defer (on viewport) {
                            <app-diagram [name]="dg" />
                          } @placeholder {
                            <div class="dg-ph">{{ i18n.t('study.diagramLoading') }}</div>
                          }
                        </div>
                      }
                      @if (t.note; as n) {
                        <ng-container *ngTemplateOutlet="noteTpl; context: { $implicit: n }" />
                      }
                      <div class="tb">
                        <div class="lbl">{{ i18n.t('study.lLinks') }}</div>
                        <div class="t-links">
                          @for (l of t.links; track l.url) {
                            <a class="btn sm" [href]="l.url" target="_blank" rel="noopener">{{ l.label }} ↗</a>
                          }
                          @if (cov().topics[t.id].total) {
                            <button class="btn sm primary" (click)="practice(t.id)">
                              {{ i18n.t('study.practiceTopic', { n: cov().topics[t.id].total }) }}
                            </button>
                          }
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </section>
      }
    </div>

    <ng-template #noteTpl let-n>
      <div class="upd" [attr.data-kind]="n.kind">
        <div class="upd-h">
          <span class="kbadge" [attr.data-kind]="n.kind">{{ n.label }}</span>
          <span class="upd-v">{{ i18n.t('study.updateLabel', { v: n.since }) }}</span>
        </div>
        <p class="upd-lead">{{ n.lead }}</p>
        @if (n.rest.length) {
          <ul class="pts">
            @for (s of n.rest; track $index) {
              <li>{{ s }}</li>
            }
          </ul>
        }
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
  styles: `
    .study { display: flex; flex-direction: column; gap: 22px; }

    /* ---------- chữ: 4 tầng rõ ràng ---------- */
    .eyebrow {
      font-family: var(--f-mono); font-size: 11px; font-weight: 700; letter-spacing: .12em;
      color: var(--amber); text-transform: uppercase; margin-bottom: 4px;
    }
    .h2 { margin: 0 0 8px; font-size: calc(21px * var(--cs)); line-height: 1.3; font-weight: 750; color: var(--ink); }
    .h3 { margin: 0; font-size: calc(17px * var(--cs)); line-height: 1.35; font-weight: 700; color: var(--ink); }
    .lead { margin: 0; font-size: calc(14.5px * var(--cs)); line-height: 1.6; color: var(--ink2); max-width: 70ch; }
    .lbl {
      font-family: var(--f-mono); font-size: 10.5px; font-weight: 700; letter-spacing: .1em;
      color: var(--ink3); text-transform: uppercase; margin-bottom: 6px;
    }
    .body-txt { margin: 0 0 10px; font-size: calc(14.5px * var(--cs)); line-height: 1.65; color: var(--ink); }
    .body-lead { margin: 0 0 8px; font-size: calc(15px * var(--cs)); line-height: 1.6; color: var(--ink); font-weight: 550; }
    .pts { margin: 0 0 12px; padding-left: 20px; font-size: calc(14px * var(--cs)); line-height: 1.6; color: var(--ink2); }
    .pts li { margin-bottom: 5px; padding-left: 2px; }
    .pts li::marker { color: var(--amber); }
    .pts.strong { color: var(--ink); }

    /* ---------- tổng quan ---------- */
    .intro { padding: 0; }
    .intro-top { display: flex; gap: 16px; align-items: flex-start; justify-content: space-between; padding: 22px 24px 16px; }
    .intro-tt { min-width: 0; }
    .intro-top .btn { flex: 0 0 auto; text-decoration: none; }
    .facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0 24px 18px; }
    .fact { border: 1px solid var(--line2); border-radius: 10px; padding: 10px 13px; background: var(--panel2); }
    .fact dt { font-family: var(--f-mono); font-size: 10.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--ink3); margin-bottom: 4px; }
    .fact dd { margin: 0; font-size: calc(13.5px * var(--cs)); line-height: 1.5; color: var(--ink); }
    .fact.alert { border-color: var(--bad-line); background: var(--bad-bg); }
    .fact.alert dt { color: var(--bad); }
    .fact.alert a { color: var(--bad); }
    .fact.good { border-color: var(--ok-line); background: var(--ok-bg); }
    .fact.good dt { color: var(--ok); }
    .ver { font-family: var(--f-mono); color: var(--ok); }
    .intro-sec { border-top: 1px solid var(--line); padding: 16px 24px; }
    .legend-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 8px 18px; }
    .legend-list li { display: flex; align-items: center; gap: 10px; font-size: calc(13.5px * var(--cs)); color: var(--ink); }
    .legend-list .kbadge { min-width: 86px; text-align: center; }
    .more details + details { margin-top: 8px; }
    .more summary { cursor: pointer; font-weight: 650; color: var(--ink); font-size: calc(14px * var(--cs)); }
    .more summary:hover { color: var(--amber); }
    .more ul { margin: 8px 0 4px; padding-left: 20px; font-size: calc(13.5px * var(--cs)); line-height: 1.55; color: var(--ink2); }
    .more li { margin-bottom: 4px; }
    .rel { margin-top: 12px; }
    .rel-h { display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; }
    .rel-v { font-family: var(--f-mono); font-weight: 700; color: var(--ok); }
    .rel-d { font-family: var(--f-mono); font-size: 11.5px; color: var(--ink3); }
    .rel-t { color: var(--ink); font-weight: 650; }
    .src-list a { color: var(--amber); }
    .src-d { font-family: var(--f-mono); font-size: 11px; color: var(--ink3); margin-left: 8px; }
    .extra-note {
      margin: 0 24px 20px; font-size: calc(13.5px * var(--cs)); line-height: 1.6; color: var(--extra);
      background: var(--extra-bg); border: 1px dashed var(--extra-line); border-radius: 10px; padding: 11px 14px;
    }
    .extra-btn { margin-left: 6px; vertical-align: middle; }

    /* ---------- khối AI-901 ---------- */
    .sec-head { display: flex; gap: 14px; align-items: flex-start; justify-content: space-between; padding: 20px 24px 6px; }
    .sec-head .btn { flex: 0 0 auto; }
    .eyebrow.acc { color: var(--accent-ink); background: var(--accent-bg); display: inline-block; padding: 2px 8px; border-radius: 5px; }
    .sec-body { padding: 10px 24px 20px; }
    .hint-warn {
      margin: 0 0 14px; font-size: calc(13.5px * var(--cs)); line-height: 1.55; color: var(--warn);
      background: var(--warn-bg); border: 1px solid var(--warn-line); border-radius: 9px; padding: 9px 12px;
    }
    .a9-area { border-top: 1px solid var(--line); padding: 18px 24px; }
    .a9-area-h { display: flex; gap: 14px; align-items: center; margin-bottom: 14px; }
    .a9-w {
      flex: 0 0 auto; font-family: var(--f-mono); font-size: 15px; font-weight: 750; color: var(--accent-ink);
      background: var(--accent-bg); border-radius: 8px; padding: 6px 10px;
    }
    .a9-t { font-size: calc(16px * var(--cs)); font-weight: 700; color: var(--ink); line-height: 1.35; }
    .a9-sub { font-size: calc(13px * var(--cs)); color: var(--ink3); margin-top: 2px; }
    .a9-sec { margin: 0 0 16px 4px; padding-left: 14px; border-left: 3px solid var(--line2); }
    .a9-sec:last-child { margin-bottom: 0; }
    .a9-sec-t { font-size: calc(14.5px * var(--cs)); font-weight: 650; color: var(--ink); }
    .a9-list { margin: 10px 0 0; padding-left: 22px; }
    .a9-item { margin-bottom: 12px; font-size: calc(14px * var(--cs)); }
    .a9-item::marker { color: var(--ink3); font-family: var(--f-mono); font-size: 12px; }
    .a9-obj { color: var(--ink); line-height: 1.5; font-weight: 550; }
    .a9-vi { color: var(--ink2); font-size: calc(13px * var(--cs)); line-height: 1.5; margin-top: 1px; }
    .a9-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px; }
    .chip-lbl { font-size: 12px; color: var(--ink3); margin-right: 2px; }
    .chip {
      font-size: 12px; border: 1px solid color-mix(in srgb, var(--amber) 45%, transparent);
      background: color-mix(in srgb, var(--amber) 8%, var(--panel)); color: var(--ink);
      border-radius: 20px; padding: 3px 10px; cursor: pointer;
      transition: color var(--t-fast), border-color var(--t-fast), background var(--t-fast);
    }
    .chip:hover { color: var(--amber); border-color: var(--amber); }
    .chip-ls { color: var(--amber); border-color: color-mix(in srgb, var(--amber) 45%, transparent); font-weight: 600; text-align: left; }
    .chip-new { cursor: default; color: var(--warn); border-color: var(--warn-line); background: var(--warn-bg); font-weight: 650; }
    .chip-new:hover { color: var(--warn); border-color: var(--warn-line); }

    /* ---------- phần thi ---------- */
    .dm-head { padding: 20px 24px 6px; }
    .dm-top { display: flex; gap: 14px; align-items: flex-start; }
    .dm-w {
      flex: 0 0 auto; font-family: var(--f-mono); font-size: 14px; font-weight: 750;
      color: var(--accent-ink); background: var(--accent-bg); border-radius: 8px; padding: 5px 9px; margin-top: 1px;
    }
    .dm-tt { flex: 1; min-width: 0; }
    .dm-obj { font-family: var(--f-mono); font-size: 11.5px; color: var(--ink3); margin-top: 3px; }
    .dm-btn { flex: 0 0 auto; }
    .dm-meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 12px 0 0; }
    .meta { font-family: var(--f-mono); font-size: 11px; color: var(--ink2); border: 1px solid var(--line2); border-radius: 20px; padding: 2px 9px; }
    .meta.extra { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); font-weight: 600; }
    .domain.off901 .dm-w { background: var(--line2); color: var(--ink2); }
    .warn-box { background: var(--warn-bg); border: 1px solid var(--warn-line); color: var(--warn); border-radius: 9px; padding: 10px 13px; font-size: calc(13.5px * var(--cs)); }
    .cov-bar { display: flex; height: 6px; border-radius: 4px; overflow: hidden; background: var(--line); }
    .cov-bar i { display: block; height: 100%; transition: width .45s var(--ease); }
    .cv-ok { background: var(--ok); } .cv-no { background: var(--bad); } .cv-sh { background: var(--warn); }
    .group { border-top: 1px solid var(--line); padding: 16px 24px; }
    .group-h {
      margin: 0 0 12px; font-family: var(--f-mono); font-size: 11px; letter-spacing: .09em;
      text-transform: uppercase; color: var(--ink2); font-weight: 700;
      padding-left: 9px; border-left: 3px solid var(--amber);
    }

    /* ---------- chủ đề ---------- */
    .topic {
      border: 1px solid var(--line); border-left: 4px solid var(--line2); border-radius: 10px; margin-bottom: 8px;
      background: var(--panel2); overflow: hidden;
      transition: border-color var(--t-fast), box-shadow var(--t-fast);
    }
    .topic.is901 { border-left-color: var(--accent-bg); }
    .topic:hover { box-shadow: var(--shadow-sm); }
    .topic.flash { border-color: var(--amber); box-shadow: 0 0 0 3px color-mix(in srgb, var(--amber) 25%, transparent); }
    .topic:last-child { margin-bottom: 0; }
    .topic-head {
      display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; background: none; border: 0;
      padding: 12px 14px; font-size: calc(14.5px * var(--cs)); color: var(--ink);
      transition: color var(--t-fast), background var(--t-fast);
    }
    .topic-head:hover { color: var(--amber); background: color-mix(in srgb, var(--amber) 6%, transparent); }
    .tw { font-family: var(--f-mono); color: var(--ink3); flex: 0 0 auto; }
    .tt { flex: 1; min-width: 0; font-weight: 600; }
    .topic.gone .tt { color: var(--ink3); font-weight: 500; }
    .tbadges { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; justify-content: flex-end; flex: 0 1 auto; }
    .tcount { font-family: var(--f-mono); font-size: 11px; color: var(--ink3); border: 1px solid var(--line2); border-radius: 20px; padding: 2px 8px; flex: 0 0 auto; }
    .tcount.tdone { color: var(--ok); border-color: var(--ok-line); }
    .tcount.tnone { opacity: .55; }
    .tcount.textra { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); }
    .topic-body {
      padding: 4px 18px 18px 38px; border-top: 1px dashed var(--line);
      animation: topicIn .28s var(--ease) backwards;
    }
    @keyframes topicIn { from { opacity: 0; transform: translateY(-7px); } to { opacity: 1; transform: none; } }
    .tb { margin-top: 14px; }
    .ls-intro { margin: 0 0 8px; font-size: calc(13.5px * var(--cs)); color: var(--ink2); }
    .ls-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 8px; }
    .ls-card {
      display: flex; gap: 10px; align-items: center; text-align: left; width: 100%;
      border: 1px solid var(--line2); border-radius: 12px; background: var(--panel); padding: 10px 12px; color: var(--ink);
      transition: border-color var(--t-fast), transform var(--t-fast), box-shadow var(--t-fast);
    }
    .ls-card:hover { border-color: var(--amber); transform: translateY(-1px); box-shadow: var(--shadow-sm); }
    .ls-card.wide { background: color-mix(in srgb, var(--amber) 6%, var(--panel)); }
    .ls-play {
      flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
      background: var(--amber); color: var(--accent-ink); font-size: 13px; padding-left: 2px;
    }
    .ls-txt { display: flex; flex-direction: column; min-width: 0; font-size: calc(13.5px * var(--cs)); line-height: 1.35; }
    .ls-txt small { color: var(--ink3); font-size: calc(12px * var(--cs)); margin-top: 2px; }
    .ls-st { align-self: flex-start; margin-top: 5px; font-size: 11.5px; font-weight: 600; padding: 1px 8px; border-radius: 99px; color: var(--ink3); background: var(--panel2); }
    .ls-st[data-st='done'] { color: var(--ok); background: var(--ok-bg); }
    .ls-st[data-st='started'] { color: var(--warn); background: var(--warn-bg); }
    .seen { font-size: 11px; color: var(--ok); white-space: nowrap; flex: 0 0 auto; }
    .pg-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .pg { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; margin: 6px 0 8px; }
    .pg-n { border: 1px solid var(--line); border-radius: 10px; padding: 6px 12px; display: flex; flex-direction: column; }
    .pg-n b { font-size: 24px; line-height: 1.2; color: var(--ink); } .pg-n small { font-size: 14px; color: var(--ink3); }
    .pg-n span { font-size: 12px; color: var(--ink2); }
    .pg-n.ok b { color: var(--ok); } .pg-n.warn b { color: var(--warn); }
    .pg-bar { display: flex; height: 8px; border-radius: 99px; background: var(--line); overflow: hidden; margin-bottom: 8px; }
    .pg-bar i { display: block; height: 100%; transition: width var(--t); } .pg-bar .d { background: var(--ok); } .pg-bar .s { background: var(--warn); }
    .t-obj { font-size: calc(13.5px * var(--cs)); color: var(--ink2); font-style: italic; }
    .t-links { display: flex; gap: 7px; flex-wrap: wrap; }
    .t-links a { text-decoration: none; }

    /* ---------- nhãn ---------- */
    .kbadge {
      font-family: var(--f-mono); font-size: 10.5px; font-weight: 700; letter-spacing: .04em; white-space: nowrap;
      border: 1px solid var(--line2); border-radius: 5px; padding: 2px 7px; flex: 0 0 auto; color: var(--ink3);
    }
    .kbadge[data-kind='retired'] { color: var(--bad); border-color: var(--bad-line); background: var(--bad-bg); }
    .kbadge[data-kind='retiring'] { color: var(--warn); border-color: var(--warn-line); background: var(--warn-bg); }
    .kbadge[data-kind='renamed'] { color: var(--amber); border-color: color-mix(in srgb, var(--amber) 50%, transparent); background: color-mix(in srgb, var(--amber) 9%, transparent); }
    .kbadge[data-kind='changed'] { color: var(--extra); border-color: var(--extra-line); background: var(--extra-bg); }
    .kbadge[data-kind='kept'] { color: var(--ok); border-color: var(--ok-line); background: var(--ok-bg); }
    .kbadge.a9 { color: var(--accent-ink); border-color: var(--accent-bg); background: var(--accent-bg); }

    /* ---------- khung cập nhật ---------- */
    .upd {
      margin-top: 14px; border: 1px solid var(--line2); border-left-width: 4px; border-radius: 10px;
      padding: 11px 14px 6px; background: var(--panel);
    }
    .upd[data-kind='retired'] { border-left-color: var(--bad); background: color-mix(in srgb, var(--bad-bg) 60%, var(--panel)); }
    .upd[data-kind='retiring'] { border-left-color: var(--warn); background: color-mix(in srgb, var(--warn-bg) 60%, var(--panel)); }
    .upd[data-kind='renamed'] { border-left-color: var(--amber); }
    .upd[data-kind='changed'] { border-left-color: var(--extra); background: color-mix(in srgb, var(--extra-bg) 50%, var(--panel)); }
    .upd[data-kind='kept'] { border-left-color: var(--ok); }
    .upd-h { display: flex; gap: 8px; align-items: center; }
    .upd-v { font-family: var(--f-mono); font-size: 11px; color: var(--ink3); }
    .upd-lead { margin: 8px 0 6px; font-size: calc(14.5px * var(--cs)); line-height: 1.55; font-weight: 650; color: var(--ink); }
    .upd .pts { margin-bottom: 6px; color: var(--ink); }
    .upd-links { display: flex; gap: 14px; flex-wrap: wrap; margin: 2px 0 6px; }
    .upd-links a { color: var(--amber); font-size: calc(13px * var(--cs)); font-weight: 600; }

    .dg-ph {
      min-height: 160px; border: 1px dashed var(--line2); border-radius: 12px; display: flex; align-items: center;
      justify-content: center; color: var(--ink3); font-size: 12.5px;
    }

    @media (max-width: 900px) {
      .intro-top, .sec-head, .dm-head { padding-left: 14px; padding-right: 14px; }
      .intro-top { flex-direction: column; }
      .facts, .intro-sec, .sec-body, .a9-area, .group { padding-left: 14px; padding-right: 14px; }
      .extra-note { margin-left: 14px; margin-right: 14px; }
      .topic-body { padding-left: 16px; padding-right: 14px; }
      .topic-head { flex-wrap: wrap; }
      .tbadges { width: 100%; justify-content: flex-start; padding-left: 22px; }
      .dm-top { display: grid; grid-template-columns: auto minmax(0, 1fr); }
      .dm-btn { grid-column: 1 / -1; justify-self: start; }
      .legend-list, .facts { grid-template-columns: 1fr; }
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
  readonly checked = KNOWLEDGE_CHECKED;
  readonly skillsDate = AI901_SKILLS_DATE;
  readonly newObjectives = AI901_NEW_OBJECTIVES;

  readonly outlineOpen = signal(false);
  /** chủ đề vừa được mở từ đề cương AI-901, để tô sáng trong chốc lát */
  readonly flash = signal<string | null>(null);

  /* ---------- bài hoạt hình ---------- */
  private readonly lessonOpen = signal<Record<string, boolean>>({});

  private lessonView(id: LessonId) {
    const l = LESSON_META[id];
    return { id, title: this.i18n.pick(l.title[0], l.title[1]), steps: l.steps, minutes: l.minutes };
  }

  readonly lessonList = computed(() =>
    LESSON_ORDER.map((id) => {
      const t = TOPIC_BY_ID[LESSON_HOME[id]];
      return { ...this.lessonView(id), home: LESSON_HOME[id], where: this.i18n.pick(t.title, t.titleEn) };
    }),
  );

  isLessonOpen(topic: string, id: LessonId): boolean {
    return !!this.lessonOpen()[topic + '/' + id];
  }

  /** Mở bài hoạt hình trong chủ đề; từ danh sách đầu trang thì mở cả chủ đề rồi cuộn tới bài. */
  openLesson(topic: string, id: LessonId, scroll = false): void {
    this.lessonOpen.set({ ...this.lessonOpen(), [topic + '/' + id]: true });
    if (!scroll) return;
    if (!this.open()[topic]) this.progress.openTopic(topic);
    this.open.set({ ...this.open(), [topic]: true });
    setTimeout(() => {
      document.getElementById('lesson-' + topic + '-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  private pickBi(b: Bi): string {
    return this.i18n.lang() === 'en' ? b[1] : b[0];
  }

  kind(k: UpdateKind): string {
    return this.pickBi(KIND_LABEL[k]);
  }

  private noteView(n: KnowledgeNote | undefined): NoteView | null {
    if (!n) return null;
    const parts = sentences(this.pickBi(n.note));
    return {
      kind: n.kind,
      label: this.pickBi(KIND_LABEL[n.kind]),
      since: n.since,
      lead: parts[0] ?? '',
      rest: parts.slice(1),
      links: (n.links ?? []).map((l) => ({ label: this.pickBi(l.label), url: l.url })),
    };
  }

  /** 'YYYY-MM-DD' → 06/12/2026 (vi) hoặc 6 Dec 2026 (en) */
  fmtDay(s: string): string {
    const [y, m, d] = s.split('-');
    return this.i18n.lang() === 'en' ? `${+d} ${MONTHS[+m - 1]} ${y}` : `${d}/${m}/${y}`;
  }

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
      title: a.title,
      vi: en ? '' : a.vi,
      weight: a.weight,
      sections: a.sections.map((s) => ({
        title: s.title,
        vi: en ? '' : s.vi,
        objectives: s.objectives.map((o) => ({
          text: o.text,
          vi: en ? '' : o.vi,
          lessons: (OBJECTIVE_LESSONS[o.text] ?? []).map((id) => ({
            id,
            home: LESSON_HOME[id],
            title: this.i18n.pick(LESSON_META[id].title[0], LESSON_META[id].title[1]),
          })),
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
    DOMAINS.map((d) => {
      const topics = d.groups.flatMap((g) => g.topics);
      return {
        id: d.id,
        weight: d.weight,
        objective: d.objective,
        title: this.i18n.pick(d.title, d.titleEn),
        intro: sentences(this.i18n.pick(d.intro, d.introEn)),
        note: this.noteView(DOMAIN_NOTES[d.id]),
        topicCount: topics.length,
        ai901: topics.filter((t) => AI901_TOPICS.has(t.id)).length,
        groups: d.groups.map((g) => ({
          title: g.title,
          topics: g.topics.map((t) => ({
            id: t.id,
            objective: t.objective,
            links: t.links.map((l) => ({ url: l.url, label: this.i18n.pick(l.label, LINK_EN[l.label]) })),
            title: this.i18n.pick(t.title, t.titleEn),
            points: sentences(this.i18n.pick(t.overview, t.overviewEn)),
            note: this.noteView(TOPIC_NOTES[t.id]),
            ai901: AI901_TOPICS.has(t.id),
            diagrams: TOPIC_DIAGRAMS[t.id] ?? [],
            lessons: (TOPIC_LESSONS[t.id] ?? []).map((id) => this.lessonView(id)),
          })),
        })),
      };
    }),
  );

  private readonly open = signal<Record<string, boolean>>({});

  readonly topicTotal = computed(() =>
    DOMAINS.reduce((n, d) => n + d.groups.reduce((m, g) => m + g.topics.length, 0), 0),
  );

  isOpen(id: string): boolean {
    return !!this.open()[id];
  }

  toggle(id: string): void {
    const opening = !this.open()[id];
    this.open.set({ ...this.open(), [id]: opening });
    if (opening) this.progress.openTopic(id);
  }

  /* ---------- tiến độ học ---------- */
  readonly progress = inject(ProgressService);
  readonly pg = this.progress.summary;

  lessonSteps(id: LessonId): number {
    return LESSON_META[id].steps;
  }

  resetProgress(): void {
    if (confirm(this.i18n.t('study.pgResetQ'))) this.progress.reset();
  }

  /** Mở một chủ đề từ đề cương AI-901 và cuộn tới nó. */
  goTopic(id: string): void {
    if (!this.open()[id]) this.progress.openTopic(id);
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
