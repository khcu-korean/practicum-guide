// =====================================================================
// 앱 기본 설정
// - 학기 정보, 알림 기준일, 서버(Supabase) 연결 정보를 여기서 관리합니다.
// =====================================================================

export const CONFIG = {
  appName: '한국어교육현장실습 길잡이',

  // 시범 운영 사본(pilot/)에서만 true: 화면 위 '시범 운영 중' 띠 표시
  pilot: false,
  // 브라우저 저장 이름 앞부분 (시범 사본은 'pg-pilot'으로 따로 저장)
  storagePrefix: 'pg',
  subtitle: '한국어교육실습 수강생을 위한 실습 안내',

  // 실습 문의처 (화면 아래와 자주 묻는 질문에 표시)
  contact: { label: '실습 조교', phone: '02-3299-1350', email: 'korean92@khcu.ac.kr' },

  // 학교 표시 (logo에 이미지 경로를 넣으면 글자 표시 대신 로고가 나옵니다. 예: 'icons/khcu-logo.png')
  school: {
    name: '경희사이버대학교',
    dept: '한국어문화학부',
    mark: 'KH',
    logo: 'icons/khcu-logo.png',
  },

  // 현재 운영 중인 학기 (학기가 바뀌면 여기만 수정)
  currentSemesterId: '2027-1',

  // 학기 목록: startDate = 개강일(1주차 월요일). 과제 날짜는 이 날짜 기준 'n주차 요일'로 자동 계산됩니다.
  // selectable: 학생이 '수강 학기'로 고를 수 있는 학기 (새 학기가 정해지면 추가)
  semesters: [
    { id: '2026-2', label: '2026학년도 2학기', startDate: '2026-08-31' },
    { id: '2027-1', label: '2027학년도 1학기', startDate: '2027-03-01', selectable: true },
    { id: '2027-2', label: '2027학년도 2학기', startDate: '2027-08-30', selectable: true },
  ],

  // 마감 며칠 전에 알림/강조할지
  alertDays: [7, 3, 1],
  urgentDays: 3, // 이 날짜 이하로 남으면 '마감 임박'으로 빨갛게 강조

  // ---------------------------------------------------------------
  // 서버 연결 (비워 두면 '로컬 체험 모드'로 동작: 이 기기 브라우저에만 저장)
  // Supabase 프로젝트를 만든 뒤 URL과 anon key를 넣으면
  // 이메일 인증 로그인 + 휴대폰/PC 간 기록 동기화가 켜집니다. (README 참고)
  // ---------------------------------------------------------------
  supabase: {
    url: '',
    anonKey: '',
  },
};

// ---------------------------------------------------------------
// 앱 종류 (같은 파일을 두 앱이 함께 씁니다. 한 번 고치면 두 앱에 모두 반영)
//  - full : 통합 앱 (수강 자격 + 유형 추천 + 과제 수행)  → /practicum-guide/
//  - apply: 신청 길잡이 (수강 자격 + 유형 추천 + FAQ)     → /practicum-guide/check/
//  check/index.html 의 <html data-edition="apply"> 로 정해집니다.
// ---------------------------------------------------------------
export const EDITION = (typeof document !== 'undefined' && document.documentElement.dataset.edition) || 'full';
export const isApplyEdition = () => EDITION === 'apply';
if (isApplyEdition()) {
  CONFIG.appName = '한국어교육현장실습 신청 길잡이';
  CONFIG.subtitle = '실습 수강 자격 점검과 실습 유형 추천';
}

/** 사이트 기준 경로(예: 'icons/khcu-logo.png')를 어느 입구에서 열어도 맞는 주소로 */
export const asset = (p) => new URL(`../${p}`, import.meta.url).href;

export const isServerMode = () => Boolean(CONFIG.supabase.url && CONFIG.supabase.anonKey);

export const selectableSemesters = () => CONFIG.semesters.filter((s) => s.selectable);

export const getSemester = (id) =>
  CONFIG.semesters.find((s) => s.id === id) || CONFIG.semesters[0];
