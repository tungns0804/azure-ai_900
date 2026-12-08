import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ProgressService } from '../core/progress.service';
import { I18nService } from '../core/i18n.service';
import { Bi, Glyph, LESSON_META, LessonId, LessonNode, Tone } from '../core/lessons';
import { LESSON_BODY } from '../core/lesson-data';

/**
 * Trình phát bài học hoạt hình: cảnh SVG + khung giải thích + thanh bước.
 * Gói dữ liệu chạy bằng SMIL (<animateMotion>), nên Tạm dừng / Phát lại dùng thẳng
 * pauseAnimations() / setCurrentTime() của thẻ <svg>. Phím: ← → đổi bước, R phát lại, Space tạm dừng.
 *
 * Animated lesson player. Packets move with SMIL so pause/replay map onto the <svg> timeline.
 */

const W = 760;
const H = 300;
const NH = 56;
const MOVE = 1.35;
const GAP = 0.25;
const HOLD = 1.4;

/** Biểu tượng nét mảnh 24 × 24 */
const GLYPH: Record<Glyph, string> = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
  app: 'M3 5h18v14H3zM3 9h18M6 7h.01M8.5 7h.01',
  model: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  tool: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
  cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h3v3H8z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  chart: 'M4 20V11M10 20V5M16 20v-6M2 20h20',
  split: 'M4 6h16M4 12h7M15 12h5M4 18h4M12 18h8',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5',
  text: 'M4 7V5h16v2M12 5v14M9 19h6',
  grid: 'M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4z',
  cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 19 18z',
  robot: 'M5 9h14v11H5zM12 5v4M9 14h.01M15 14h.01M9.5 17h5M12 3.5h.01M2 13v3M22 13v3',
  spark: 'M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M5 19l3.5-3.5M15.5 8.5 19 5',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  speaker: 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM9 12l2 2 4-4',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
  scale: 'M12 4v17M7 21h10M4 7h16M4 7l-2.5 6a2.5 2.5 0 0 0 5 0zM20 7l-2.5 6a2.5 2.5 0 0 0 5 0z',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3.5 6',
  filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  alert: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  face: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 10h.01M15 10h.01M8.5 15a4.5 4.5 0 0 0 7 0',
  tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  wave: 'M2 16l4-6 4 4 4-8 4 10 4-6',
  key: 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11.5 11H21M18 11v3M15 11v2',
};

interface Box {
  cx: number;
  cy: number;
  w: number;
}

/** điểm trên viền khối a theo hướng tới tâm khối b */
function rim(a: Box, b: Box, pad = 5): [number, number] {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const sx = dx ? (a.w / 2 + pad) / Math.abs(dx) : Infinity;
  const sy = dy ? (NH / 2 + pad) / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return [a.cx + dx * s, a.cy + dy * s];
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const f3 = (n: number) => n.toFixed(3);
/** bề rộng ước tính của một nhãn chữ 11.5px */
const textW = (s: string) => s.length * 6.4 + 18;

/** "**đậm** thường" → đoạn có cờ đậm */
function bold(s: string): { t: string; b: boolean }[] {
  return s.split('**').map((t, i) => ({ t, b: i % 2 === 1 })).filter((x) => x.t);
}

const reduced = (() => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
})();

@Component({
  selector: 'app-lesson',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ls-host' },
  template: `
    <section class="ls" #root tabindex="0" (keydown)="key($event)" [class.paused]="paused()" [attr.aria-label]="P(lesson().title)">
      <header class="hd">
        <div class="hd-tt">
          <div class="crumb">{{ L('BÀI HOẠT HÌNH', 'ANIMATED LESSON') }} · {{ L('Bước', 'Step') }} {{ step() + 1 }} / {{ n() }}@if (visits()) { · <span class="visits">{{ visits() }}</span>}</div>
          <h4>{{ P(lesson().title) }}</h4>
          <p>{{ P(lesson().lead) }}</p>
        </div>
        <div class="chips">
          <span class="l-chip c1">◷ {{ lesson().minutes }} {{ L('phút', 'min') }}</span>
          <span class="l-chip c2">☰ {{ n() }} {{ L('bước', 'steps') }}</span>
        </div>
      </header>

      <div class="l-grid">
        <div class="stage">
          <div class="l-bar">
            <div class="l-stats">
              <div class="l-stat">
                <span class="k">{{ L('MỤC TIÊU ĐẠT', 'GOALS MET') }}</span>
                <b class="v acc">{{ goals() }} / {{ lesson().goals.length }}</b>
              </div>
              @for (s of stats(); track $index) {
                <div class="l-stat" [attr.data-tone]="s.tone">
                  <span class="k">{{ s.k }}</span>
                  <b class="v">{{ s.v }}</b>
                </div>
              }
            </div>
            <div class="ctl">
              <button class="btn sm" (click)="replay()" [title]="L('Phát lại bước này (R)', 'Replay this step (R)')">↻ {{ L('Phát lại', 'Replay') }}</button>
              <button class="btn sm" (click)="togglePause()" [title]="L('Tạm dừng / chạy tiếp (Space)', 'Pause / resume (Space)')">
                {{ paused() ? '▶ ' + L('Chạy', 'Play') : '❚❚ ' + L('Tạm dừng', 'Pause') }}
              </button>
              <button class="btn sm" [class.on]="auto()" (click)="toggleAuto()" [title]="L('Tự sang bước sau', 'Advance on its own')">
                {{ auto() ? '■ ' + L('Dừng tự chạy', 'Stop autoplay') : '⏵⏵ ' + L('Tự chạy', 'Autoplay') }}
              </button>
              <button class="btn sm" (click)="full()" [title]="L('Toàn màn hình', 'Full screen')">⛶</button>
            </div>
          </div>

          <div class="scene">
            <svg #svg [attr.viewBox]="'0 0 ' + Wd + ' ' + Hd" role="img" [attr.aria-label]="P(cur().title)">
              <defs>
                <marker [attr.id]="uid + 'a'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah" /></marker>
                <marker [attr.id]="uid + 'b'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah on" /></marker>
                <pattern [attr.id]="uid + 'g'" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" class="gridln" /></pattern>
              </defs>
              <rect [attr.width]="Wd" [attr.height]="Hd" [attr.fill]="'url(#' + uid + 'g)'" />

              @for (e of edges(); track e.id) {
                <line [attr.x1]="e.x1" [attr.y1]="e.y1" [attr.x2]="e.x2" [attr.y2]="e.y2" class="edge" [class.on]="e.on" [class.dash]="e.dash" [attr.marker-end]="'url(#' + uid + (e.on ? 'b' : 'a') + ')'" />
              }

              @for (nd of nodes(); track nd.id) {
                <g class="node" [attr.data-tone]="nd.tone" [class.focus]="nd.focus" [class.dim]="nd.dim" [attr.transform]="'translate(' + nd.x0 + ',' + nd.y0 + ')'">
                  <g class="pop">
                    @if (nd.focus) {
                      <rect class="ring" x="-5" y="-5" [attr.width]="nd.w + 10" [attr.height]="NHd + 10" rx="15" />
                    }
                    <rect class="nb" [attr.width]="nd.w" [attr.height]="NHd" rx="11" />
                    <g transform="translate(11,16) scale(1)"><path [attr.d]="nd.glyph" class="ic" /></g>
                    <text x="44" [attr.y]="nd.sub ? 24 : 33" class="nl">{{ nd.label }}</text>
                    @if (nd.sub) {
                      <text x="44" y="41" class="ns">{{ nd.sub }}</text>
                    }
                  </g>
                </g>
              }

              @for (t of tags(); track t.key) {
                <g class="l-tag" [attr.data-tone]="t.tone" [attr.transform]="'translate(' + t.x + ',' + t.y + ')'">
                  <rect [attr.x]="-t.w / 2" y="-11" [attr.width]="t.w" height="22" rx="11" />
                  <text y="4" class="tt">{{ t.text }}</text>
                </g>
              }

              @for (p of packets(); track p.key) {
                <g class="pk" [attr.data-tone]="p.tone" opacity="0">
                  <rect [attr.x]="-p.w / 2" y="-11" [attr.width]="p.w" height="22" rx="6" />
                  <text y="4" class="tt">{{ p.text }}</text>
                  <animateMotion begin="indefinite" [attr.dur]="p.dur" repeatCount="indefinite" [attr.path]="p.path" calcMode="spline" [attr.keyTimes]="p.kt" keyPoints="0;0;1;1" keySplines="0 0 1 1;.45 0 .2 1;0 0 1 1" />
                  <animate begin="indefinite" attributeName="opacity" [attr.dur]="p.dur" repeatCount="indefinite" values="0;0;1;1;0;0" [attr.keyTimes]="p.ot" />
                </g>
              }
            </svg>
          </div>

          @if (cur().card; as c) {
            <div class="l-card">
              <div class="cap">{{ P(c.cap) }}</div>
              @for (l of cardLines(); track $index) {
                <div class="cl" [attr.data-k]="l.k">{{ l.t }}</div>
              }
            </div>
          }

          <ol class="steps">
            @for (s of lesson().steps; track $index) {
              <li [class.done]="$index < step()" [class.now]="$index === step()">
                <button (click)="go($index)" [attr.aria-current]="$index === step() ? 'step' : null">
                  <span class="dot">{{ $index + 1 }}</span>
                  <span class="sl">{{ P(s.short) }}</span>
                </button>
              </li>
            }
          </ol>
        </div>

        <aside class="side">
          <div class="sh">
            <span class="cap">{{ L('BƯỚC', 'STEP') }} {{ step() + 1 }} / {{ n() }}</span>
            @if (cur().kind; as k) {
              <span class="kind" [attr.data-k]="k">{{ kindLabel(k) }}</span>
            }
          </div>
          <h5>{{ P(cur().title) }}</h5>
          @for (para of body(); track $index) {
            <p>@for (s of para; track $index) {<span [class.b]="s.b">{{ s.t }}</span>}</p>
          }
          @if (cur().changed?.length) {
            <div class="cap mt">{{ L('ĐIỀU GÌ VỪA ĐỔI', 'WHAT CHANGED') }}</div>
            <ul class="chg">
              @for (c of cur().changed; track $index) {
                <li [attr.data-k]="c[0]"><span>{{ c[0] === '-' ? '−' : c[0] }}</span>{{ P(c[1]) }}</li>
              }
            </ul>
          }
          <div class="nav">
            <button class="btn" (click)="go(step() - 1)" [disabled]="step() === 0">← {{ L('Lùi', 'Back') }}</button>
            @if (step() < n() - 1) {
              <button class="btn primary" (click)="go(step() + 1)">{{ L('Tiếp', 'Next') }}: {{ P(lesson().steps[step() + 1].short) }} →</button>
            } @else {
              <button class="btn primary" (click)="go(0)">↺ {{ L('Xem lại từ đầu', 'Start over') }}</button>
            }
          </div>
          <div class="l-hint">← → {{ L('đổi bước', 'step') }} · R {{ L('phát lại', 'replay') }} · Space {{ L('tạm dừng', 'pause') }}</div>

          <div class="cap mt">{{ L('BẠN SẼ HỌC', 'YOU’LL LEARN') }}</div>
          <ul class="learn">
            @for (g of lesson().goals; track $index) {
              <li [class.ok]="$index < goals()"><span class="box">{{ $index < goals() ? '✓' : '' }}</span>{{ P(g) }}</li>
            }
          </ul>
        </aside>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .ls { width: 100%; container-type: inline-size; border: 1px solid var(--line); border-radius: 14px; background: var(--panel); padding: 14px; outline: none; }
    .ls:focus-visible { box-shadow: 0 0 0 3px var(--accent-ring); }
    .ls:fullscreen { overflow: auto; background: var(--bg); padding: 20px; border-radius: 0; }
    .hd { display: flex; gap: 12px; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; margin-bottom: 12px; }
    .hd-tt { flex: 1 1 320px; min-width: 0; }
    .crumb, .cap, .k { font-family: var(--f-mono); font-size: 10.5px; letter-spacing: .07em; color: var(--ink3); font-weight: 600; }
    .visits { color: var(--ok); }
    h4 { margin: 2px 0 4px; font-size: calc(18px * var(--cs)); line-height: 1.3; color: var(--ink); }
    .hd p { margin: 0; font-size: calc(13.5px * var(--cs)); color: var(--ink2); }
    .chips { display: flex; gap: 6px; }
    .l-chip { font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 99px; border: 1px solid; white-space: nowrap; }
    .c1 { background: var(--warn-bg); border-color: var(--warn-line); color: var(--warn); }
    .c2 { background: var(--extra-bg); border-color: var(--extra-line); color: var(--extra); }
    .l-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
    .stage, .side { min-width: 0; }
    @container (min-width: 900px) { .l-grid { grid-template-columns: minmax(0, 1fr) 300px; } }
    .l-bar { display: flex; gap: 8px; justify-content: space-between; flex-wrap: wrap; margin-bottom: 8px; }
    .l-stats { display: flex; gap: 6px; flex-wrap: wrap; }
    .l-stat { border: 1px solid var(--line); border-left: 3px solid var(--line2); border-radius: 8px; padding: 3px 10px; background: var(--panel2); min-width: 92px; }
    .l-stat .k { display: block; font-size: 9.5px; }
    .v { font-size: 13.5px; color: var(--ink); }
    .v.acc { color: var(--amber); }
    .l-stat[data-tone='ok'] { border-left-color: var(--ok); } .l-stat[data-tone='ok'] .v { color: var(--ok); }
    .l-stat[data-tone='bad'] { border-left-color: var(--bad); } .l-stat[data-tone='bad'] .v { color: var(--bad); }
    .l-stat[data-tone='warn'] { border-left-color: var(--warn); } .l-stat[data-tone='warn'] .v { color: var(--warn); }
    .l-stat[data-tone='acc'] { border-left-color: var(--amber); } .l-stat[data-tone='acc'] .v { color: var(--amber); }
    .ctl { display: flex; gap: 6px; flex-wrap: wrap; align-items: flex-start; }
    .btn.on { border-color: var(--amber); color: var(--amber); }
    .scene { overflow-x: auto; border: 1px solid var(--line); border-radius: 12px; background: var(--bg); }
    svg { display: block; width: 100%; min-width: 600px; height: auto; }
    .gridln { fill: none; stroke: var(--line); stroke-width: .6; opacity: .7; }
    text { font-family: var(--f-ui); fill: var(--ink); }
    .nl { font-size: 13px; font-weight: 700; }
    .ns { font-size: 11px; fill: var(--ink3); }
    .tt { font-size: 11.5px; font-weight: 600; text-anchor: middle; }
    .ic { fill: none; stroke: var(--ink2); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    .ah { fill: var(--line2); } .ah.on { fill: var(--amber); }
    .edge { stroke: var(--line2); stroke-width: 1.6; transition: stroke var(--t); }
    .edge.dash { stroke-dasharray: 5 4; }
    .edge.on { stroke: var(--amber); stroke-width: 2.2; stroke-dasharray: 7 5; animation: flow 1s linear infinite; }
    @keyframes flow { to { stroke-dashoffset: -24; } }
    .node { transition: opacity var(--t); }
    .node.dim { opacity: .5; }
    .pop { animation: pop .45s var(--ease-back) both; transform-box: fill-box; transform-origin: center; }
    @keyframes pop { from { opacity: 0; transform: scale(.85); } }
    .nb { fill: var(--panel); stroke: var(--line2); stroke-width: 1.3; filter: drop-shadow(0 2px 2px rgb(0 0 0 / 8%)); transition: fill var(--t), stroke var(--t); }
    .focus .nb { stroke: var(--amber); stroke-width: 2.2; }
    .focus .ic { stroke: var(--amber); }
    .ring { fill: none; stroke: var(--amber); stroke-width: 2; opacity: .5; animation: ring 1.6s ease-in-out infinite; }
    @keyframes ring { 50% { opacity: .1; } }
    .node[data-tone='ok'] .nb { fill: var(--ok-bg); stroke: var(--ok); }
    .node[data-tone='bad'] .nb { fill: var(--bad-bg); stroke: var(--bad); }
    .node[data-tone='bad'] .ring { stroke: var(--bad); } .node[data-tone='ok'] .ring { stroke: var(--ok); }
    .l-tag { animation: fade .4s .25s var(--ease) both; }
    @keyframes fade { from { opacity: 0; } }
    .l-tag rect { fill: var(--panel2); stroke: var(--line2); }
    .pk rect { fill: var(--panel); stroke: var(--ink3); stroke-width: 1.2; }
    [data-tone='acc'] > rect { fill: color-mix(in srgb, var(--amber) 14%, var(--panel)); stroke: var(--amber); }
    [data-tone='ok'] > rect { fill: var(--ok-bg); stroke: var(--ok-line); }
    [data-tone='bad'] > rect { fill: var(--bad-bg); stroke: var(--bad-line); }
    [data-tone='warn'] > rect { fill: var(--warn-bg); stroke: var(--warn-line); }
    [data-tone='ok'] > .tt { fill: var(--ok); } [data-tone='bad'] > .tt { fill: var(--bad); } [data-tone='warn'] > .tt { fill: var(--warn); }
    .paused * { animation-play-state: paused !important; }
    .l-card { margin-top: 10px; border: 2px solid var(--ink3); border-radius: 12px; padding: 10px 14px; background: var(--panel); animation: fade .35s var(--ease) both; }
    .cl { font-family: var(--f-mono); font-size: calc(12.5px * var(--cs)); line-height: 1.55; color: var(--ink); white-space: pre-wrap; padding: 2px 6px; border-radius: 5px; }
    .cl[data-k='ok'] { background: var(--ok-bg); color: var(--ok); font-weight: 600; }
    .cl[data-k='acc'] { background: color-mix(in srgb, var(--amber) 12%, var(--panel)); font-family: var(--f-ui); }
    .cl[data-k='bad'] { background: var(--bad-bg); color: var(--bad); }
    .steps { list-style: none; margin: 12px 0 0; padding: 10px 4px 2px; display: flex; overflow-x: auto; border-top: 1px solid var(--line); }
    .steps li { flex: 1 0 70px; position: relative; }
    .steps li + li::before { content: ''; position: absolute; top: 14px; right: 50%; width: 100%; height: 2px; background: var(--line2); }
    .steps li.done::before, .steps li.now::before { background: var(--amber); }
    .steps button { position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; width: 100%; background: none; border: 0; padding: 0; color: var(--ink2); }
    .dot { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 700; background: var(--panel); border: 2px solid var(--line2); transition: all var(--t); }
    .done .dot { border-color: var(--amber); color: var(--amber); }
    .now .dot { background: var(--amber); border-color: var(--amber); color: var(--accent-ink); box-shadow: 0 0 0 4px var(--accent-ring); }
    .sl { font-size: 11.5px; text-align: center; line-height: 1.25; }
    .now .sl { color: var(--ink); font-weight: 700; }
    .side { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 12px; padding: 14px; background: var(--panel2); }
    .sh { display: flex; justify-content: space-between; align-items: center; }
    .kind { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; padding: 2px 9px; border-radius: 99px; border: 1px solid; }
    .kind[data-k='problem'] { color: var(--bad); background: var(--bad-bg); border-color: var(--bad-line); }
    .kind[data-k='fix'] { color: var(--ok); background: var(--ok-bg); border-color: var(--ok-line); }
    .kind[data-k='idea'] { color: var(--extra); background: var(--extra-bg); border-color: var(--extra-line); }
    .kind[data-k='recap'] { color: var(--warn); background: var(--warn-bg); border-color: var(--warn-line); }
    h5 { margin: 8px 0 6px; font-size: calc(17px * var(--cs)); line-height: 1.3; color: var(--ink); }
    .side p { margin: 0 0 8px; font-size: calc(14px * var(--cs)); line-height: 1.6; color: var(--ink2); }
    .side p .b { color: var(--ink); font-weight: 700; }
    .mt { margin-top: 10px; }
    .chg, .learn { list-style: none; margin: 6px 0 0; padding: 0; font-size: calc(13px * var(--cs)); color: var(--ink); }
    .chg li { display: flex; gap: 8px; margin-bottom: 4px; }
    .chg span { width: 18px; text-align: center; border-radius: 4px; font-weight: 700; flex: none; }
    .chg [data-k='+'] span { background: var(--ok-bg); color: var(--ok); }
    .chg [data-k='~'] span { background: var(--warn-bg); color: var(--warn); }
    .chg [data-k='-'] span { background: var(--bad-bg); color: var(--bad); }
    .nav { display: flex; gap: 8px; margin-top: 14px; }
    .nav .primary { flex: 1; }
    .l-hint { font-size: 11px; color: var(--ink3); margin-top: 6px; text-align: center; }
    .learn li { display: flex; gap: 8px; align-items: flex-start; margin-bottom: 5px; color: var(--ink2); }
    .learn li.ok { color: var(--ink); }
    .learn .box { flex: none; width: 17px; height: 17px; margin-top: 2px; border: 1.5px solid var(--line2); border-radius: 4px; display: grid; place-items: center; font-size: 11px; font-weight: 800; }
    .learn .ok .box { background: var(--ok); border-color: var(--ok); color: var(--panel); }
  `,
})
export class LessonComponent {
  readonly id = input.required<LessonId>();
  private readonly i18n = inject(I18nService);
  private readonly progress = inject(ProgressService);
  /** đã chạm bước cuối trong lần học này chưa */
  private finished = false;
  private opened = false;
  private readonly svg = viewChild<ElementRef<SVGSVGElement>>('svg');
  private readonly root = viewChild<ElementRef<HTMLElement>>('root');

  readonly uid = 'ls' + Math.random().toString(36).slice(2, 8);
  readonly Wd = W;
  readonly Hd = H;
  readonly NHd = NH;

  readonly step = signal(0);
  readonly paused = signal(reduced);
  readonly auto = signal(false);
  private readonly run = signal(0);

  readonly lesson = computed(() => ({ ...LESSON_META[this.id()], ...LESSON_BODY[this.id()] }));
  readonly n = computed(() => this.lesson().steps.length);
  readonly cur = computed(() => this.lesson().steps[this.step()]);
  private readonly en = computed(() => this.i18n.lang() === 'en');

  P = (p: Bi): string => p[this.en() ? 1 : 0];
  L = (vi: string, en: string): string => (this.en() ? en : vi);

  private readonly boxes = computed(() => {
    const m: Record<string, Box & { node: LessonNode }> = {};
    for (const nd of this.lesson().nodes) m[nd.id] = { cx: nd.x, cy: nd.y, w: nd.w ?? 150, node: nd };
    return m;
  });
  private readonly visible = computed(() => new Set(this.lesson().nodes.filter((x) => (x.at ?? 0) <= this.step()).map((x) => x.id)));

  /** khối đang được nhắc tới ở bước này: focus + hai đầu của mọi gói dữ liệu */
  private readonly involved = computed(() => {
    const s = new Set(this.cur().focus ?? []);
    for (const p of this.cur().packets ?? []) p.e.split('>').forEach((x) => s.add(x));
    return s;
  });

  readonly nodes = computed(() => {
    const st = this.cur();
    const inv = this.involved();
    const vis = this.visible();
    return this.lesson()
      .nodes.filter((x) => vis.has(x.id))
      .map((x) => {
        const w = x.w ?? 150;
        return {
          id: x.id,
          w,
          x0: x.x - w / 2,
          y0: x.y - NH / 2,
          label: this.P(x.label),
          sub: x.sub ? this.P(x.sub) : '',
          glyph: GLYPH[x.icon],
          focus: !!st.focus?.includes(x.id),
          dim: inv.size > 0 && !inv.has(x.id),
          tone: st.mark?.[x.id] ?? null,
        };
      });
  });

  readonly edges = computed(() => {
    const b = this.boxes();
    const vis = this.visible();
    const used = new Set((this.cur().packets ?? []).flatMap((p) => [p.e, p.e.split('>').reverse().join('>')]));
    return this.lesson()
      .edges.filter((e) => vis.has(e.from) && vis.has(e.to))
      .map((e) => {
        const [x1, y1] = rim(b[e.from], b[e.to]);
        const [x2, y2] = rim(b[e.to], b[e.from], 8);
        return { id: e.from + '>' + e.to, x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), dash: !!e.dash, on: used.has(e.from + '>' + e.to) };
      });
  });

  readonly packets = computed(() => {
    const b = this.boxes();
    const list = this.cur().packets ?? [];
    const starts: number[] = [];
    let t = 0.3;
    list.forEach((p, i) => {
      if (i > 0 && p.par) starts.push(starts[i - 1]);
      else {
        if (i > 0) t += MOVE + GAP;
        starts.push(t);
      }
    });
    const T = (starts.length ? Math.max(...starts) + MOVE : 0) + HOLD;
    return list.map((p, i) => {
      const [from, to] = p.e.split('>');
      const text = this.P(p.t);
      const w = textW(text);
      // dừng ngay trước khối đích: theo chiều ngang thì chừa nửa bề rộng nhãn
      const flat = Math.abs(b[to].cx - b[from].cx) > Math.abs(b[to].cy - b[from].cy);
      const [x1, y1] = rim(b[from], b[to], 2);
      const [x2, y2] = rim(b[to], b[from], (flat ? w / 2 : 11) + 6);
      const s = starts[i];
      const e = s + MOVE;
      return {
        key: `${this.run()}-${this.step()}-${i}`,
        text,
        w,
        tone: p.tone ?? null,
        path: `M${r1(x1)},${r1(y1)} L${r1(x2)},${r1(y2)}`,
        dur: T.toFixed(2) + 's',
        kt: `0;${f3(s / T)};${f3(e / T)};1`,
        ot: `0;${f3(s / T)};${f3((s + 0.15) / T)};${f3((e + 0.5) / T)};${f3(Math.min(e + 0.9, T) / T)};1`,
      };
    });
  });

  readonly tags = computed(() => {
    const b = this.boxes();
    return (this.cur().tags ?? [])
      .filter((t) => this.visible().has(t.n))
      .map((t, i) => {
        const bx = b[t.n];
        const text = this.P(t.t);
        const w = textW(text);
        const x = Math.min(Math.max(bx.cx, w / 2 + 4), W - w / 2 - 4);
        const y = t.pos === 'b' ? bx.cy + NH / 2 + 16 : bx.cy - NH / 2 - 16;
        return { key: `${this.step()}-${i}`, x, y, w, text, tone: t.tone ?? null };
      });
  });

  /** trạng thái các ô số liệu — bước nào không ghi thì giữ giá trị bước trước */
  readonly stats = computed(() => {
    const labels = this.lesson().stats ?? [];
    const vals: (readonly [Bi, Tone?] | undefined)[] = labels.map(() => undefined);
    for (const s of this.lesson().steps.slice(0, this.step() + 1)) s.stats?.forEach((v, i) => (vals[i] = v));
    return labels.map((k, i) => ({ k: this.P(k), v: vals[i] ? this.P(vals[i]![0]) : '—', tone: vals[i]?.[1] ?? null }));
  });

  readonly goals = computed(() => Math.max(0, ...this.lesson().steps.slice(0, this.step() + 1).map((s) => s.goal ?? 0)));
  readonly body = computed(() => this.cur().body.map((p) => bold(this.P(p))));
  readonly cardLines = computed(() =>
    (this.cur().card?.lines ?? []).map((l) => ({ t: this.en() ? l[1] : l[0], k: (l as readonly string[])[2] ?? null })),
  );

  /** "Lần học thứ 3 · đã xong 2 lần" ở đầu bài */
  readonly visits = computed(() => {
    const p = this.progress.lesson(this.id());
    if (!p) return '';
    return this.L(`Lần học thứ ${p.opens}`, `Session ${p.opens}`) + (p.done ? this.L(` · đã xong ${p.done} lần`, ` · finished ${p.done}×`) : '');
  });

  constructor() {
    // Ghi tiến độ: mở bài = một lần học; chạm bước cuối = học xong (mỗi lần học chỉ tính một lần).
    effect(() => {
      const id = this.id();
      const i = this.step();
      untracked(() => {
        if (!this.opened) {
          this.opened = true;
          this.progress.openLesson(id);
        }
        const last = i === this.n() - 1;
        this.progress.reachStep(id, i, last && !this.finished);
        if (last) this.finished = true;
      });
    });
    // Gói mới được vẽ → khởi động hoạt hình SMIL của chúng (begin="indefinite").
    afterRenderEffect(() => {
      this.packets();
      const svg = this.svg()?.nativeElement;
      if (!svg) return;
      svg.querySelectorAll<SVGAnimationElement>('animateMotion, animate').forEach((a) => {
        try {
          a.beginElement();
        } catch {
          /* trình duyệt không hỗ trợ SMIL */
        }
      });
      // màn hẹp: cảnh cuộn ngang được — đưa khối đang nhấn vào giữa khung nhìn
      const sc = svg.parentElement;
      const f = this.nodes().filter((x) => x.focus);
      if (sc && f.length && sc.scrollWidth > sc.clientWidth + 4) {
        const cx = f.reduce((a, x) => a + x.x0 + x.w / 2, 0) / f.length;
        sc.scrollTo({ left: (cx / W) * sc.scrollWidth - sc.clientWidth / 2, behavior: 'smooth' });
      }
      if (this.paused()) {
        if (reduced) svg.setCurrentTime(svg.getCurrentTime() + 1.2);
        svg.pauseAnimations();
      }
    });
    effect(() => {
      const svg = this.svg()?.nativeElement;
      if (!svg) return;
      if (this.paused()) svg.pauseAnimations();
      else svg.unpauseAnimations();
    });
    // Tự chạy: sang bước sau khi gói cuối đã tới nơi.
    effect((onCleanup) => {
      if (!this.auto() || this.paused()) return;
      const i = this.step();
      const k = (this.cur().packets?.length ?? 0) * (MOVE + GAP);
      const ms = Math.max(6500, k * 1000 + 4500);
      const h = setTimeout(() => (i < this.n() - 1 ? this.step.set(i + 1) : this.auto.set(false)), ms);
      onCleanup(() => clearTimeout(h));
    });
  }

  go(i: number): void {
    if (i < 0 || i >= this.n()) return;
    this.step.set(i);
  }

  replay(): void {
    this.run.update((x) => x + 1);
  }

  togglePause(): void {
    this.paused.update((x) => !x);
  }

  toggleAuto(): void {
    this.auto.update((x) => !x);
    if (this.auto()) this.paused.set(false);
  }

  full(): void {
    const el = this.root()?.nativeElement;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => undefined);
  }

  kindLabel(k: string): string {
    const m: Record<string, Bi> = {
      problem: ['VẤN ĐỀ', 'PROBLEM'],
      fix: ['GIẢI PHÁP', 'SOLUTION'],
      idea: ['Ý CHÍNH', 'KEY IDEA'],
      recap: ['TÓM TẮT', 'RECAP'],
    };
    return this.P(m[k] ?? ['', '']);
  }

  key(ev: KeyboardEvent): void {
    if ((ev.target as HTMLElement).tagName === 'BUTTON' && (ev.key === ' ' || ev.key === 'Enter')) return;
    if (ev.key === 'ArrowRight') this.go(this.step() + 1);
    else if (ev.key === 'ArrowLeft') this.go(this.step() - 1);
    else if (ev.key === 'r' || ev.key === 'R') this.replay();
    else if (ev.key === ' ') this.togglePause();
    else return;
    ev.preventDefault();
  }
}
