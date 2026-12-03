// 실습 유형 안내: 유형 도식은 늘 보이고, 유형별 설명과 용어는 접어 두었다가 펼쳐 봄 (STEP 2·3에서 사용)
import { PRACTICUM_TYPES, TYPE_TREE, TYPE_LABELS, TYPE_GUIDE_INTRO, GLOSSARY, APPLICATION_NOTICE, SELF_APPLY_STEPS, SELF_APPLY_NOTE, OVERSEAS_SITES } from '../data/types.js';
import { esc } from '../utils.js';

const typeById = (id) => PRACTICUM_TYPES.find((t) => t.id === id);

/** 유형 하나의 본문: 참관 방식, 설명, 유의 사항, 기관 */
const typeBody = (t, showWork = false) => `
  ${showWork ? `<p class="tg-work">${esc(t.summary)}</p>` : ''}
  <p class="tg-desc">${esc(t.description)}</p>
  ${cautionsHTML(t)}
  <p class="tg-inst">기관: ${t.institutions ? (t.institutions.length ? t.institutions.map((i) => esc(i.name) + (i.hideIn?.includes('1') ? ' (2학기만)' : '')).join(', ') : '추후 안내') : '실습생이 직접 섭외'}</p>`;

/** 단계별 제목 (같은 단계는 같은 모양) */
function nodeHTML(n, level) {
  const head = `<div class="tg-head tg-l${level}"><b>${esc(n.title)}</b> <span>${esc(n.desc)}</span></div>`;
  let body = '';
  if (n.children) body = n.children.map((c) => nodeHTML(c, level + 1)).join('');
  // 유형 2·3처럼 제목에 활동이 없는 경우에만 참관 방식 줄을 보여 줌
  else if (n.types.length === 1) body = typeBody(typeById(n.types[0]), level === 1);
  else
    body = n.types
      .map((id) => `<div class="tg-item"><div class="tg-head tg-l${level + 1}"><b>${esc(TYPE_LABELS[id].sub)}</b></div>${typeBody(typeById(id))}</div>`)
      .join('');
  return `<section class="tg-node tg-n${level}">${head}<div class="tg-body">${body}</div></section>`;
}

// ---------------- 유형 도식 (TYPE_TREE로 그림: 유형 이름을 고치면 도식도 함께 바뀜) ----------------
const C = { brand: '#8a1538', line: '#c9a3b1', ink: '#1e2430', soft: '#f6e9ee' };
const DIAGRAM_TITLE = '한국어교육현장실습 실습 유형';
const svgWrap = (w, h, cls, body) =>
  `<svg class="tg-svg ${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${DIAGRAM_TITLE} 도식">
  <style>.tg-svg text{font-family:'Noto Sans KR',sans-serif}.dt{font-weight:800;fill:#fff}.d1{font-weight:800;fill:#fff}.ds{font-weight:500;fill:#fff}.d2{font-weight:800;fill:${C.brand}}.da{font-weight:500;fill:${C.ink}}</style>${body}</svg>`;
const poly = (pts) => `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${C.line}" stroke-width="2" stroke-linejoin="round"/>`;
const txt = (x, y, cls, size, t, anchor = 'start') => `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" text-anchor="${anchor}">${esc(t)}</text>`;

/** 1단계 상자 (유형 1·2·3): 번호 → 기관 → (활동) */
function box1(x, y, w, n, center) {
  const h = n.act ? 104 : 76;
  const tx = center ? x + w / 2 : x + 18;
  const an = center ? 'middle' : 'start';
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.brand}"/>`;
  s += txt(tx, y + 32, 'd1', 19, n.title, an) + txt(tx, y + 58, 'ds', 14.5, n.desc, an);
  if (n.act) s += `<line x1="${x + 18}" y1="${y + 72}" x2="${x + w - 18}" y2="${y + 72}" stroke="#fff" stroke-opacity=".4"/>` + txt(tx, y + 93, 'ds', 14.5, n.act, an);
  return { s, h };
}
/** 2단계 상자 (유형 1-1·1-2) */
function box2(x, y, w, n, center) {
  const tx = center ? x + w / 2 : x + 16;
  const an = center ? 'middle' : 'start';
  return `<rect x="${x}" y="${y}" width="${w}" height="62" rx="10" fill="${C.soft}" stroke="${C.brand}" stroke-width="2"/>` + txt(tx, y + 27, 'd2', 16, n.title, an) + txt(tx, y + 49, 'da', 14, n.desc, an);
}

/** 휴대폰: 세로로 쌓은 도식 */
function diagramMobile() {
  const W = 360;
  const out = [`<rect x="16" y="16" width="${W - 32}" height="48" rx="24" fill="${C.ink}"/>`, txt(W / 2, 46, 'dt', 16.5, DIAGRAM_TITLE, 'middle')];
  let y = 92;
  const branches = [];
  for (const n of TYPE_TREE) {
    const b = box1(48, y, W - 64, n, false);
    out.push(b.s);
    branches.push(y + 28);
    y += b.h;
    if (n.children) {
      let cy = y + 16;
      const mids = [];
      for (const c of n.children) {
        out.push(box2(88, cy, W - 104, c, false));
        mids.push(cy + 31);
        cy += 62 + 14;
      }
      out.push(poly([[68, y], [68, mids[mids.length - 1]], [88, mids[mids.length - 1]]]));
      mids.slice(0, -1).forEach((m) => out.push(poly([[68, m], [88, m]])));
      y = cy - 14;
    }
    y += 22;
  }
  branches.forEach((b) => out.push(poly([[28, b], [48, b]])));
  out.push(poly([[28, 64], [28, branches[branches.length - 1]]]));
  return svgWrap(W, y, 'tg-mobile', out.join(''));
}

/** PC: 가로로 놓은 도식 */
function diagramDesktop() {
  const W = 980;
  const n = TYPE_TREE.length;
  const bw = 250;
  const gap = (W - 60 - n * bw) / (n - 1);
  const xs = TYPE_TREE.map((_, i) => 30 + i * (bw + gap));
  const out = [`<rect x="${W / 2 - 190}" y="12" width="380" height="50" rx="25" fill="${C.ink}"/>`, txt(W / 2, 44, 'dt', 18, DIAGRAM_TITLE, 'middle')];
  const top = 110;
  const centers = xs.map((x) => x + bw / 2);
  out.push(poly([[W / 2, 62], [W / 2, 86]]), poly([[centers[0], top], [centers[0], 86], [centers[n - 1], 86], [centers[n - 1], top]]));
  centers.slice(1, -1).forEach((c) => out.push(poly([[c, 86], [c, top]])));
  let H = top + 104;
  TYPE_TREE.forEach((node, i) => {
    const b = box1(xs[i], top, bw, node, true);
    out.push(b.s);
    if (node.children) {
      const k = node.children.length;
      const cw = 164;
      const cgap = 16;
      const total = k * cw + (k - 1) * cgap;
      const cx0 = Math.max(10, centers[i] - total / 2);
      const cy = top + b.h + 50;
      const ccs = node.children.map((_, j) => cx0 + j * (cw + cgap) + cw / 2);
      out.push(poly([[centers[i], top + b.h], [centers[i], cy - 24]]), poly([[ccs[0], cy], [ccs[0], cy - 24], [ccs[k - 1], cy - 24], [ccs[k - 1], cy]]));
      node.children.forEach((c, j) => out.push(box2(cx0 + j * (cw + cgap), cy, cw, c, true)));
      H = Math.max(H, cy + 62);
    }
  });
  return svgWrap(W, H + 12, 'tg-desktop', out.join(''));
}

export const typeDiagramHTML = () => `<div class="tg-diagram">${diagramMobile()}${diagramDesktop()}</div>`;

/** 실습 유형 안내: 도식(늘 보임) + 유형별 자세히 보기(접힘) + 용어(접힘, STEP 2) */
export function typeGuideHTML({ withGlossary = false } = {}) {
  return `
  <div class="type-guide">
    <div class="card soft">${typeDiagramHTML()}</div>
    <details class="card soft has-hint">
      <summary><b>유형별 자세히 보기</b> <span class="open-hint"><span class="when-closed">눌러서 펼치기 ▾</span><span class="when-open">접기 ▴</span></span></summary>
      <p class="notice tiny">${esc(TYPE_GUIDE_INTRO)}</p>
      ${TYPE_TREE.map((n) => nodeHTML(n, 1)).join('')}
    </details>
    ${
      withGlossary
        ? `<details class="card soft has-hint">
      <summary><b>알아 두면 좋은 용어</b> <span class="open-hint"><span class="when-closed">눌러서 펼치기 ▾</span><span class="when-open">접기 ▴</span></span></summary>
      <dl class="glossary">${GLOSSARY.map((g) => `<dt>${esc(g.term)}</dt><dd>${esc(g.definition)}</dd>`).join('')}</dl>
    </details>`
        : ''
    }
  </div>`;
}

/** 유형별 유의 사항 목록 */
export const cautionsHTML = (t) =>
  t?.cautions?.length ? `<ul class="bullets tiny caution">${t.cautions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : '';

/** 실습 신청 안내 (selfApply: 유형 2·3 직접 섭외 절차도 함께) */
export function applicationNoticeHTML({ selfApply = false } = {}) {
  return `
  ${
    selfApply
      ? `<div class="notice">
    <b>유형 2·3 신청 절차 (실습 기관 직접 섭외)</b>
    <ol class="steps-ol tiny">${SELF_APPLY_STEPS.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="tiny">※ ${esc(SELF_APPLY_NOTE)}</p>
    <p class="tiny"><b>해외 한국어 교육기관을 찾아볼 수 있는 사이트</b></p>
    <ul class="bullets tiny">${OVERSEAS_SITES.map(
      (x) => `<li>${esc(x.name)} (${esc(x.path)})<br/><a class="link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.url)}</a></li>`
    ).join('')}</ul>
  </div>`
      : ''
  }
  <div class="notice">
    <b>실습 신청은 이렇게 합니다</b>
    <ul class="bullets tiny">${APPLICATION_NOTICE.map((x) => `<li><b>${esc(x.label)}</b>: ${esc(x.text)}</li>`).join('')}</ul>
  </div>`;
}
