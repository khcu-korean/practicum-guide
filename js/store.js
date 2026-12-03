// =====================================================================
// 데이터 저장소 + 로그인
//  - 로컬 체험 모드: 브라우저 localStorage에 저장 (서버 설정 전 개발/시연용)
//  - 서버 모드: Supabase 이메일 인증 + DB 저장 (휴대폰/PC 동기화)
//
// 사용자 데이터 구조:
// {
//   currentSemesterId: '2026-2',
//   semesters: {
//     '2026-2': {
//       eligibility: { input, result, at },
//       diagnosis:   { answers, recommended: ['1','1-1'], at },
//       typeId:      '1-1',              ← 확정한 실습 유형
//       tasks:       { [taskId]: { done, doneAt, customDue, memo } },
//       extraChecks: { [checkId]: true },
//     }
//   }
// }
// =====================================================================

import { CONFIG, isServerMode } from './config.js';

const P = CONFIG.storagePrefix || 'pg';
const LS_SESSION = `${P}:session`;
const LS_DATA = (key) => `${P}:data:${key}`;
const GUEST = 'guest';

let supabase = null;
let user = null; // { id, email }
let data = emptyData();
const listeners = new Set();

function emptyData() {
  return { currentSemesterId: CONFIG.currentSemesterId, semesters: {}, typeScheme: 2 };
}

// ---------------- 초기화 ----------------
export async function initStore() {
  if (isServerMode()) {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    supabase = createClient(CONFIG.supabase.url, CONFIG.supabase.anonKey);
    const { data: s } = await supabase.auth.getSession();
    if (s.session) user = { id: s.session.user.id, email: s.session.user.email };
    supabase.auth.onAuthStateChange(async (_e, session) => {
      const next = session ? { id: session.user.id, email: session.user.email } : null;
      if (next?.id !== user?.id) {
        user = next;
        await loadData();
        emit();
      }
    });
  } else {
    const saved = localStorage.getItem(LS_SESSION);
    if (saved) user = JSON.parse(saved);
  }
  await loadData();
}

// 유형 번호 체계 변경 (2026. 12.): 예전 번호로 저장된 기록을 새 번호로 바꿈
const OLD_TYPE = { 1: '1-1a', '1-1': '1-1b', '1-2': '1-1c', '2-1': '1-2' };
function migrate(d) {
  if (!d || d.typeScheme === 2) return d;
  for (const s of Object.values(d.semesters || {})) {
    if (s.typeId && OLD_TYPE[s.typeId]) s.typeId = OLD_TYPE[s.typeId];
    if (Array.isArray(s.diagnosis?.recommended)) s.diagnosis.recommended = s.diagnosis.recommended.map((t) => OLD_TYPE[t] || t);
  }
  d.typeScheme = 2;
  return d;
}

async function loadData() {
  if (user && supabase) {
    const { data: row } = await supabase.from('user_data').select('data').eq('user_id', user.id).maybeSingle();
    data = migrate(row?.data || emptyData());
    // 로그인 전 자격진단 결과가 있으면 이어 붙이기
    mergeGuestData();
  } else {
    const key = user ? user.email : GUEST;
    data = migrate(JSON.parse(localStorage.getItem(LS_DATA(key)) || 'null') || emptyData());
    if (user) mergeGuestData();
  }
}

function mergeGuestData() {
  const guest = JSON.parse(localStorage.getItem(LS_DATA(GUEST)) || 'null');
  if (!guest) return;
  for (const [semId, g] of Object.entries(guest.semesters || {})) {
    const s = (data.semesters[semId] ||= {});
    if (g.eligibility && !s.eligibility) s.eligibility = g.eligibility;
  }
  localStorage.removeItem(LS_DATA(GUEST));
  save();
}

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    if (user && supabase) {
      await supabase.from('user_data').upsert({ user_id: user.id, data, updated_at: new Date().toISOString() });
    } else {
      localStorage.setItem(LS_DATA(user ? user.email : GUEST), JSON.stringify(data));
    }
  }, 300);
}

// ---------------- 구독 ----------------
export const subscribe = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const emit = () => listeners.forEach((fn) => fn());

// ---------------- 조회/수정 ----------------
export const getUser = () => user;
export const getData = () => data;
// 학생은 항상 관리자가 정한 현재 학기로 이용 (학기가 바뀌면 새 학기 기록으로 시작, 이전 기록은 보관)
export const semesterId = () => CONFIG.currentSemesterId;

/** 학생이 고른 수강 학기 (타임라인 날짜 계산에 사용). 고르지 않았으면 현재 운영 학기 */
export const planSemesterId = () => {
  const id = sem().takeSemester;
  return CONFIG.semesters.some((x) => x.id === id) ? id : CONFIG.currentSemesterId;
};

export function sem() {
  const id = semesterId();
  return (data.semesters[id] ||= { tasks: {}, extraChecks: {} });
}

/** 현재 학기 데이터 수정: update(s => { s.typeId = '1' }) */
export function update(fn) {
  const s = sem();
  s.tasks ||= {};
  s.extraChecks ||= {};
  fn(s);
  save();
  emit();
}

/** 기록 코드: 다른 기기로 기록을 옮길 때 사용 */
export function exportCode() {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

export function importCode(code) {
  const obj = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!obj || typeof obj !== 'object' || !obj.semesters) throw new Error('올바른 기록 코드가 아닙니다.');
  data = migrate(obj);
  save();
  emit();
}

export function resetData() {
  data = emptyData();
  save();
  emit();
}

export function setSemester(id) {
  data.currentSemesterId = id;
  save();
  emit();
}

// ---------------- 로그인 ----------------
/** 1단계: 이메일로 인증 코드 발송 */
export async function requestCode(email) {
  if (supabase) {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
    return { demo: false };
  }
  // 로컬 체험 모드: 실제 메일 발송 없음 → 화면에 코드 표시
  const code = String(Math.floor(100000 + Math.random() * 900000));
  sessionStorage.setItem('pg:demoCode', JSON.stringify({ email, code }));
  return { demo: true, code };
}

/** 2단계: 코드 확인 후 로그인 */
export async function verifyCode(email, code) {
  if (supabase) {
    const { data: r, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) throw error;
    user = { id: r.user.id, email: r.user.email };
  } else {
    const demo = JSON.parse(sessionStorage.getItem('pg:demoCode') || 'null');
    if (!demo || demo.email !== email || demo.code !== code) throw new Error('인증 코드가 올바르지 않습니다.');
    user = { id: email, email };
    localStorage.setItem(LS_SESSION, JSON.stringify(user));
  }
  await loadData();
  emit();
}

export async function logout() {
  if (supabase) await supabase.auth.signOut();
  localStorage.removeItem(LS_SESSION);
  user = null;
  await loadData();
  emit();
}
