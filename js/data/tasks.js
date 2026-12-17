// =====================================================================
// ④ 타임라인 과업 + ⑤ 과제 수행 가이드 데이터
//
// [1] TASKS: 과업 목록 (여러 유형이 같이 하는 과업은 한 번만 적습니다)
// {
//   title: '과업 이름',
//   week: 3,                 ← (선택) 'n주차까지' 표시
//   due:  '2026-10-17'  |  { week: 3, day: 'sun' }  |  null
//         └ 날짜 직접 지정 | 개강일 기준 n주차 요일 | null = 날짜 미정
//   schedule: 'course' | 'institution'
//         └ 날짜 미정일 때 안내: course = 강의 공지에 따름, institution = 실습 기관 일정에 따름
//   note: '과업 목록에 함께 보여 줄 짧은 안내',
//   required: true,          ← 이수 완료 점검에 포함할지 (기본 true)
//   guide: { intro, important: [], templates: [{ name, url }], submit: { method, where, deadlineText } }
// }
//
// [2] SEQUENCES: 유형별 과업 순서 (타임라인에 이 순서대로 표시)
// =====================================================================

const TBD = '(내용 입력 예정)';

const guide = (intro = TBD, extra = {}) => ({
  intro,
  important: [],
  templates: [],
  submit: { method: TBD, where: TBD, deadlineText: '' },
  ...extra,
});

// 모든 과제 가이드에 공통으로 보여 줄 안내
export const COMMON_GUIDE_NOTES = [
  '제출하는 모든 과제는 학기 초에 제공하는 양식을 내려받아 사용합니다. 글자 크기 등 형식을 임의로 바꾸지 마세요. 표는 작성 내용에 따라 셀의 높이만 조절할 수 있습니다.',
  '일정은 상황에 따라 바뀔 수 있습니다. 바뀐 일정은 공지 사항에 따로 안내하니 자주 확인하세요.',
];

const TEACHING_PLAN_NOTE = '교안은 실습 기관의 현장 실습 담당자에게 제출하고 지도를 받습니다.';
const ORG_PLAN_NOTE =
  '실습 기관의 강의참관·강의실습 일정에 맞춰 작성합니다. LMS의 리포트 제출 기한이 지났다면 조교에게 제출합니다.';
const SEMINAR_NOTE = '세미나 날짜는 반마다 다릅니다. 반별 공지를 확인하고 날짜를 직접 입력하세요.';
const MOCK_BLOCK = '기한 안에 하지 않으면 모의수업에 참가할 수 없습니다. (유형 1-1·3)';

// 날짜 표기: { week: n, day: 'mon'~'sun' } = 개강 n주차 요일 (2027-1 기준 2026-2 일정에서 환산, 검토 전)
export const TASKS = {
  // ---------------- 모든 유형 ----------------
  orientation: {
    shiftMonths: true, // 2학기에는 글 속의 달을 6개월 뒤로 (예: 2월 → 8월)
    title: '한국어교육현장실습 교과목 오리엔테이션 참가',
    due: null,
    dueText: '2월 중 (개강 전)',
    schedule: 'course',
    guide: guide('개강 전 방학 중에 진행하는 한국어교육현장실습 교과목 오리엔테이션입니다. 실습계획서와 교안을 작성할 때 오리엔테이션 자료집을 참고하므로 꼭 참가하세요.', {
      submit: { method: '오리엔테이션 참가', where: '학과 공지 확인', deadlineText: '2월 중 (날짜는 추후 공지)' },
    }),
  },
  // 유형 1-1 국내, 온오프라인 중 경희사이버대학교 한국어센터에서 참관하는 실습생만
  'center-orientation': {
    title: '기관 소개 및 강의참관 온라인 오리엔테이션 참여',
    onlyInstitution: 'khcu-center',
    due: { week: 1, day: 'sun' },
    note: '경희사이버대학교 한국어센터 참관생',
    guide: guide('경희사이버대학교 한국어센터에서 진행하는 기관 소개 및 강의참관 온라인 오리엔테이션입니다. 참관 방법과 일지 작성 방법을 안내합니다.', {
      important: ['한국어센터에서 참관하는 실습생은 반드시 참여해야 합니다.'],
      submit: { method: '온라인 오리엔테이션 참여', where: '한국어센터 안내 확인', deadlineText: '개강 후 1주차' },
    }),
  },
  'seminar-1': {
    title: '1차 온라인 세미나 참여',
    due: null,
    dueText: '반별 공지 확인',
    schedule: 'course',
    scheduleNote: SEMINAR_NOTE,
    note: '수강생 모두 필참',
    guide: guide('자기소개, 학사 일정, 실습 관련 안내 사항, 각종 작성 양식 설명 등을 다루는 첫 온라인 세미나입니다.', {
      submit: { method: '온라인 세미나 참여 (수강생 모두 필참)', where: '접속 방법은 반별 공지 확인', deadlineText: '반별 공지 확인 (반마다 날짜가 다릅니다)' },
    }),
  },
  'seminar-2': {
    title: '2차 온라인 세미나 참여',
    due: null,
    dueText: '반별 공지 확인',
    schedule: 'course',
    scheduleNote: SEMINAR_NOTE,
    note: '수강생 모두 필참',
    guide: guide('교안 작성 방법을 다루는 온라인 세미나입니다.', {
      submit: { method: '온라인 세미나 참여 (수강생 모두 필참)', where: '접속 방법은 반별 공지 확인', deadlineText: '반별 공지 확인 (반마다 날짜가 다릅니다)' },
    }),
  },
  'seminar-3': {
    title: '3차 온라인 세미나 참여',
    due: null,
    dueText: '반별 공지 확인',
    schedule: 'course',
    scheduleNote: SEMINAR_NOTE,
    note: '수강생 모두 필참',
    guide: guide('교안 작성 방법을 다루는 온라인 세미나입니다.', {
      submit: { method: '온라인 세미나 참여 (수강생 모두 필참)', where: '접속 방법은 반별 공지 확인', deadlineText: '반별 공지 확인 (반마다 날짜가 다릅니다)' },
    }),
  },
  'lms-log-4': {
    title: 'LMS 강의 4차시 참관 일지 제출',
    start: { week: 4, day: 'mon' },
    due: { week: 6, day: 'sun' },
    guide: guide('온라인 강의실 4차시의 한국어 수업(초급 문법 수업)을 관찰하고 참관 일지를 작성하여 제출합니다.', {
      important: ['4차시 1강을 참관하고 참관 일지를 작성합니다.', MOCK_BLOCK],
      templates: [{ name: '참관 일지 양식', url: '' }],
      submit: { method: '참관 일지 제출', where: 'LMS 리포트 게시판', deadlineText: '4차시 강의 기간 시작 ~ 6주차 일요일' },
    }),
  },
  'lms-log-5': {
    title: 'LMS 강의 5차시 참관 일지 제출',
    start: { week: 5, day: 'mon' },
    due: { week: 7, day: 'sun' },
    guide: guide('온라인 강의실 5차시의 한국어 수업(초급 말하기 수업)을 관찰하고 참관 일지를 작성하여 제출합니다.', {
      important: ['5차시 1강을 참관하고 참관 일지를 작성합니다.', MOCK_BLOCK],
      templates: [{ name: '참관 일지 양식', url: '' }],
      submit: { method: '참관 일지 제출', where: 'LMS 리포트 게시판', deadlineText: '5차시 강의 기간 시작 ~ 7주차 일요일' },
    }),
  },
  'site-observe': {
    title: '현장 실습 기관 강의참관',
    due: null,
    schedule: 'institution',
    guide: guide('배정된 현장 실습 기관에서 한국어 강의를 참관합니다. 기관별 자세한 일정은 강의실 공지 사항으로 안내합니다.', {
      important: [
        '기관에서 정한 현장 참관 비용을 따로 내야 합니다.',
        '정해진 현장 강의참관을 하지 않으면(결석, 일부만 참관 등) 실습 조건을 충족하지 못해 모의수업에 참가할 수 없습니다. (유형 1-1·3)',
        '기타 기관에서 참관하는 경우 기관 교육과정을 따르며, 지도교수와 반드시 미리 논의해야 합니다.',
      ],
      submit: { method: '현장 강의참관', where: '배정된 실습 기관', deadlineText: '기관 일정에 따름 (유형 1-1·3은 모의수업 전까지)' },
    }),
  },
  'site-observe-log': {
    title: '현장 강의참관 일지 제출',
    due: null,
    schedule: 'institution',
    guide: guide('현장 실습 기관에서 강의를 참관한 뒤 실습 일지와 참관 일지를 작성하여 제출합니다.', {
      important: [MOCK_BLOCK],
      templates: [{ name: '실습 일지·참관 일지 양식', url: '' }],
      submit: { method: '실습 일지·참관 일지 제출', where: 'LMS 리포트 게시판', deadlineText: '참관 후 (유형 1-1·3은 모의수업 전까지)' },
    }),
  },

  // ---------------- 유형 1-1 · 3 (모의수업) ----------------
  plan: {
    title: '실습계획서 제출',
    start: { week: 2, day: 'wed' },
    due: { week: 3, day: 'sun' },
    guide: guide('방학 중 진행된 한국어 교육 현장 실습 워크숍과 오리엔테이션 자료집 등을 확인한 뒤, 필요한 내용을 넣어 실습계획서를 작성합니다.', {
      important: [
        '실습 기관: 소개, 연간 학사 일정, 교육과정, 교재, 학습자 특성 등',
        '실습 계획: 배정 문법, 교안 작성 계획, 실습 계획, 실습에 임하는 자세 등',
      ],
      templates: [{ name: '실습계획서 양식', url: '' }],
      submit: { method: '실습계획서 제출', where: 'LMS 리포트 게시판', deadlineText: '3주차 일요일까지' },
    }),
  },
  'draft-plan': {
    title: '초벌 교안 제출',
    start: { week: 3, day: 'mon' },
    due: { week: 5, day: 'sun' },
    guide: guide('배정된 문법 항목에 맞게 한 차시 수업을 위한 교안을 작성합니다.', {
      important: [
        '교안을 쓰기 전에 반드시 2차시 강의를 수강하고, 워크숍과 오리엔테이션 자료를 참고하세요.',
        '한 차시는 50분이며, 문법 수업의 5단계(도입-제시-연습-활용-마무리)에 맞게 작성합니다.',
        '교재: 《경희한국어》(경희대학교 출판문화원) 초급1~초급2 문법 또는 《세종한국어(2022)》 1A~2B',
        '기타 교육 기관에서 실습하는 경우 그 기관의 한 차시 기준에 맞게 작성할 수 있습니다. (지도교수와 반드시 미리 논의)',
        '기한 안에 초벌 교안, 1차 수정 교안, 2차 수정 교안을 내지 않으면 모의수업에 참가할 수 없고, 실습을 이수할 수 없습니다.',
      ],
      templates: [{ name: '교안 양식', url: '' }],
      submit: { method: '교안 제출 (두 곳 모두)', where: 'LMS 리포트 게시판 + 조별 게시판', deadlineText: '5주차 일요일까지' },
    }),
  },
  'peer-feedback': {
    title: '초벌 교안에 대한 동료 피드백',
    start: { week: 6, day: 'mon' },
    due: { week: 6, day: 'sun' },
    note: '조별 게시판에서 진행',
    guide: guide('조별 게시판에 올라온 동료의 교안을 내려받아 피드백을 적어 올리거나, 따로 작성하여 올립니다. 동료 피드백을 통해 자신의 교안도 돌아봅니다.', {
      important: [
        '반드시 조별 게시판에서 활동하고 제출하세요. 평가에 반영됩니다.',
        '피드백 전에 자료실의 소논문 「장미라(2010), 예비 한국어 교사의 학습지도안 구성에 대한 연구」를 읽고 피드백의 주안점을 잡으세요.',
        '단순한 오타 교정은 피하고, 교육 내용과 방법에 대한 의견이나 제안을 중심으로 작성하세요.',
        '조별 Zoom 회의 등을 함께 하는 것을 권장합니다.',
      ],
      submit: { method: '동료 교안에 피드백 작성', where: '조별 게시판', deadlineText: '6주차 월요일 ~ 일요일' },
    }),
  },
  'revise-1': {
    title: '1차 수정 교안 제출',
    start: { week: 7, day: 'mon' },
    due: { week: 7, day: 'sun' },
    guide: guide('동료 피드백을 확인하고 반영 여부를 판단하여 교안을 수정·보완해 제출합니다.', {
      important: [
        '동료 피드백을 모두 반영할 필요는 없지만, 다양한 의견을 검토하는 과정은 꼭 필요하니 반드시 확인하세요.',
        '지도교수 피드백은 8주차 일요일 무렵 게시판에 올라옵니다. 개인별 교안에 수정·보완 사항을 적어 주는 방식이니, 반드시 내려받아 확인하세요.',
        '피드백을 기다리는 동안에도 계속 스스로 수정해 나가세요. 동료 교안에 대한 교수 피드백도 함께 공부하면 좋습니다.',
      ],
      templates: [{ name: '교안 양식', url: '' }],
      submit: { method: '교안 제출', where: 'LMS 리포트 게시판', deadlineText: '7주차 월요일 ~ 일요일' },
    }),
  },
  'revise-2': {
    title: '2차 수정 교안 제출',
    start: { week: 10, day: 'mon' },
    due: { week: 11, day: 'sun' },
    guide: guide('지도교수의 피드백을 성실히 반영하여 수정 교안을 작성하여 제출합니다.', {
      important: [
        '2차 수정 교안으로 모의수업을 진행하므로 수정과 보완을 충실히 하세요.',
        '기한 안에 초벌 교안, 1차 수정 교안, 2차 수정 교안을 내지 않으면 모의수업에 참가할 수 없고, 실습을 이수할 수 없습니다.',
      ],
      templates: [{ name: '교안 양식', url: '' }],
      submit: { method: '교안 제출', where: 'LMS 리포트 게시판', deadlineText: '11주차 일요일까지' },
    }),
  },
  'mock-class': {
    title: '모의수업',
    start: { week: 12, day: 'sat' },
    due: { week: 13, day: 'sun' },
    note: '주말 중 지정된 날, 지정된 강의실',
    guide: guide('작성한 교안으로 문법 모의수업을 진행하고 지도교수의 지도를 받습니다. 워크숍 형식으로 "개별 모의수업 → 지도교수 개별 지도 및 평가 → 전체 간담회" 순서로 진행됩니다.', {
      important: [
        '같은 조의 동료 실습생이 학습자가 되어 실제 수업처럼 진행합니다. 모의수업은 15~20분으로 압축하여 진행합니다.',
        '자신의 모의수업 날 외에 동료의 모의수업 1일을 반드시 추가로 참관해야 합니다. (전체 참관 권장)',
        '모의수업일 기준으로 다음을 마치지 않으면 참가할 수 없고 실습 이수도 인정되지 않습니다: 실습계획서, 초벌 교안, 동료 피드백, 1·2차 수정 교안, 4·5차시 참관 일지, 현장 강의참관 및 참관 일지',
        '자세한 내용은 온라인 세미나 등에서 미리 안내합니다.',
      ],
      submit: { method: '모의수업 진행', where: '지정된 강의실', deadlineText: '12~13주차 토·일 중 지정일' },
    }),
  },
  'mock-observe-log': {
    title: '모의수업 참관 일지 제출',
    due: null,
    dueText: '모의수업 참관 다음 날',
    schedule: 'course',
    scheduleNote: '모의수업을 참관한 다음 날까지 제출합니다. 참관한 날이 정해지면 다음 날 날짜를 입력하세요.',
    guide: guide('동료의 모의수업을 참관하고 모의수업 참관 일지를 작성하여 제출합니다.', {
      important: [
        '모의수업을 참관한 다음 날까지 제출합니다.',
        '자신의 모의수업 날 외에 동료의 모의수업 1일을 반드시 추가로 참관해야 합니다.',
      ],
      templates: [{ name: '모의수업 참관 일지 양식', url: '' }],
      submit: { method: '모의수업 참관 일지 제출', where: 'LMS 리포트 게시판', deadlineText: '모의수업 참관 다음 날까지' },
    }),
  },
  'final-plan': {
    title: '최종 교안(자기성찰 포함) 제출',
    start: { week: 14, day: 'mon' },
    due: { week: 15, day: 'sun' },
    guide: guide('모의수업 실습 후 교수 피드백 및 평가를 반영하여 최종 교안을 작성합니다.', {
      important: [
        '반드시 ‘자기성찰’을 포함하여 작성합니다.',
        '자기성찰에서는 실습계획서의 목표 달성 정도, 동료 피드백, 교수 피드백의 반영과 수정 과정, 실습 전 과정과 앞으로의 계획을 돌아봅니다. (자세한 항목은 양식 참고)',
      ],
      templates: [{ name: '최종 교안 양식 (자기성찰 포함)', url: '' }],
      submit: { method: '최종 교안(자기성찰 포함) 제출', where: 'LMS 리포트 게시판', deadlineText: '15주차 일요일까지' },
    }),
  },

  // ---------------- 유형 1-2 · 2 (강의실습) ----------------
  'plan-org': {
    title: '실습계획서 제출',
    due: null,
    dueText: '실습 기관의 일정에 따라 개별 공지 예정',
    schedule: 'institution',
    scheduleNote: '실습 기관의 일정에 따라 개별 공지할 예정입니다. 날짜가 정해지면 직접 입력하세요.',
    guide: guide(ORG_PLAN_NOTE, {
      important: [
        '제출 기한은 실습 기관의 일정에 따라 개별 공지합니다.',
        '실습 기관: 소개, 연간 학사 일정, 교육과정, 교재, 학습자 특성 등',
        '실습 계획: 교안 작성 계획, 실습 계획, 실습에 임하는 자세 등',
      ],
      templates: [{ name: '실습계획서 양식', url: '' }],
      submit: { method: '실습계획서 제출', where: 'LMS 리포트 게시판 (기한이 지났다면 조교에게 제출)', deadlineText: '개별 공지 예정 (실습 기관 일정에 따름)' },
    }),
  },
  // 유형 1-2·2 교안: 모두 실습 기관의 현장 실습 담당자에게 제출
  'org-draft-plan': {
    title: '초벌 교안 제출',
    due: null,
    dueText: '실습 기관 일정에 따름',
    schedule: 'institution',
    note: '현장 실습 담당자에게 제출',
    guide: guide('강의실습을 위한 한 차시 수업 교안의 초안을 작성하여 실습 기관의 현장 실습 담당자에게 제출합니다.', {
      important: [TEACHING_PLAN_NOTE, '교안은 실습 기관에서 사용하는 교재와 한 차시 기준에 맞게 작성합니다.'],
      templates: [{ name: '교안 양식', url: '' }],
      submit: { method: '교안 제출', where: '실습 기관의 현장 실습 담당자', deadlineText: '실습 기관 일정에 따름' },
    }),
  },
  'org-revise-1': {
    title: '1차 수정 교안 제출',
    due: null,
    dueText: '실습 기관 일정에 따름',
    schedule: 'institution',
    note: '현장 실습 담당자에게 제출',
    guide: guide('현장 실습 담당자의 지도 내용을 반영하여 교안을 수정·보완해 제출합니다.', {
      important: [TEACHING_PLAN_NOTE],
      templates: [{ name: '교안 양식', url: '' }],
      submit: { method: '교안 제출', where: '실습 기관의 현장 실습 담당자', deadlineText: '실습 기관 일정에 따름' },
    }),
  },
  'org-revise-2': {
    title: '2차 수정 교안 제출',
    due: null,
    dueText: '실습 기관 일정에 따름',
    schedule: 'institution',
    note: '현장 실습 담당자에게 제출',
    guide: guide('현장 실습 담당자의 지도 내용을 다시 반영하여 강의실습에 사용할 교안을 완성해 제출합니다.', {
      important: [TEACHING_PLAN_NOTE, '2차 수정 교안으로 강의실습을 진행하므로 수정과 보완을 충실히 하세요.'],
      templates: [{ name: '교안 양식', url: '' }],
      submit: { method: '교안 제출', where: '실습 기관의 현장 실습 담당자', deadlineText: '실습 기관 일정에 따름 (강의실습 전)' },
    }),
  },
  'org-final-plan': {
    title: '최종 교안(자기성찰 포함) 제출',
    due: null,
    dueText: '실습 기관 일정에 따름',
    schedule: 'institution',
    note: '현장 실습 담당자에게 제출',
    guide: guide('강의실습 후 현장 실습 담당자의 피드백 및 평가를 반영하여 최종 교안을 작성합니다.', {
      important: [
        TEACHING_PLAN_NOTE,
        '반드시 ‘자기성찰’을 포함하여 작성합니다.',
        '자기성찰에서는 실습계획서의 목표 달성 정도, 현장 실습 담당자 피드백의 반영과 수정 과정, 실습 전 과정과 앞으로의 계획을 돌아봅니다. (자세한 항목은 양식 참고)',
      ],
      templates: [{ name: '최종 교안 양식 (자기성찰 포함)', url: '' }],
      submit: { method: '최종 교안(자기성찰 포함) 제출', where: '실습 기관의 현장 실습 담당자', deadlineText: '실습 기관 일정에 따름 (강의실습 후)' },
    }),
  },
  teaching: {
    title: '강의실습',
    due: null,
    schedule: 'institution',
    note: TEACHING_PLAN_NOTE,
    guide: guide('실습 기관에서 한국어를 배우는 학습자를 대상으로 직접 한 차시 수업을 합니다.', {
      important: [TEACHING_PLAN_NOTE, '교안은 실습 기관에서 사용하는 교재로 작성합니다.'],
      submit: { method: '강의실습 진행', where: '실습 기관', deadlineText: '실습 기관 일정에 따름' },
    }),
  },

  // ---------------- 유형 2 · 3 (직접 섭외 신청) ----------------
  'org-find': {
    shiftMonths: true, // 2학기에는 글 속의 달을 6개월 뒤로 (예: 2월 → 8월)
    title: '실습 기관 섭외 (실습 허가 받기)',
    due: null,
    dueText: '1월 말 (개강 전)',
    schedule: 'course',
    scheduleNote: '1월 말까지 섭외를 마치고 실습 신청서를 제출하세요.',
    guide: guide('실습생이 직접 현지 실습 기관에 연락하여 실습 허가를 받습니다.', {
      important: [
        '국립국어원의 한국어 교육경력 인정 기관에서만 실습할 수 있습니다.',
        '유형 2: 실습 기관에 자격을 갖춘 현장 실습 담당자가 있고, 강의참관뿐 아니라 한 차시 강의실습까지 할 수 있어야 합니다. 현장 실습 담당자가 없으면 유형 3으로 신청합니다.',
        '유형 3: 국외 한국어 교육기관에서 강의참관을 합니다.',
        '해외 한국어 교육기관 찾기: 세종학당재단 홈페이지(https://www.ksif.or.kr/ste/ksf/hkd/lochkd.do?menuNo=20101800), 국립국어원 한국어교원 홈페이지 경력기관 게시판(https://kteacher.korean.go.kr/career/list), 스터디코리안 한글학교 정보(https://study.korean.net/servlet/action.kei.HsiAction?p_menuCd=m40261&p_year_id=2025)',
      ],
      submit: { method: '실습 기관에서 실습 허가 받기', where: '실습생이 직접 섭외', deadlineText: '1월 말 (개강 전)' },
    }),
  },
  'org-apply': {
    shiftMonths: true, // 2학기에는 글 속의 달을 6개월 뒤로 (예: 2월 → 8월)
    title: '학부 홈페이지에서 실습 신청서(모아폼) 작성 및 제출',
    due: null,
    dueText: '1월 말 (개강 전)',
    schedule: 'course',
    scheduleNote: '정확한 신청 기간은 학부 홈페이지 공지를 확인하세요.',
    guide: guide('학부 홈페이지에서 실습 신청 공지를 확인하고 ‘실습 신청서’(모아폼)를 작성하여 제출합니다.', {
      submit: { method: '실습 신청서(모아폼) 제출', where: '학부 홈페이지', deadlineText: '1월 말 (개강 전)' },
    }),
  },
  'org-confirm': {
    shiftMonths: true, // 2학기에는 글 속의 달을 6개월 뒤로 (예: 2월 → 8월)
    title: '실습 기관 확인 요청서 작성 및 제출',
    due: null,
    dueText: '1월 말 (개강 전)',
    schedule: 'course',
    guide: guide('실습 조교에게 ‘실습 기관 확인 요청서’ 양식을 요청해 작성한 뒤 제출합니다.', {
      important: ['문의: 실습 조교 02-3299-1350 / korean92@khcu.ac.kr'],
      submit: { method: '실습 기관 확인 요청서 제출', where: '실습 조교', deadlineText: '1월 말 (개강 전)' },
    }),
  },
  'org-approval': {
    shiftMonths: true, // 2학기에는 글 속의 달을 6개월 뒤로 (예: 2월 → 8월)
    title: '학부의 최종 실습 가능 여부 확인',
    due: null,
    dueText: '2월 첫째 주',
    schedule: 'course',
    scheduleNote: '2월 첫째 주에 학부에서 결과를 통보합니다.',
    note: '학부에서 결과를 통보합니다',
    guide: guide('학부에서 제출 서류를 검토하여 최종 실습 가능 여부를 확정합니다.', {
      important: ['승인된 실습 기관에는 학교에서 공문을 보냅니다.'],
      submit: { method: '결과 확인', where: '학부 통보', deadlineText: '2월 첫째 주' },
    }),
  },
  // 유형 1-2·2: 학기 말 증빙서류
  evidence: {
    title: '현장 수업 참관·강의실습 증빙서류 제출',
    due: null,
    dueText: '학기 말 (반별 공지 확인)',
    schedule: 'course',
    guide: guide('학기 말에 9시간 이상의 현장 수업 참관과 1회 이상의 강의실습을 진행했다는 증빙서류를 제출합니다. (유형 1-2, 유형 2)', {
      submit: { method: '증빙서류 제출', where: '반별 공지 확인', deadlineText: '학기 말' },
    }),
  },
  'result-report': {
    shiftMonths: true, // 2학기에는 글 속의 달을 6개월 뒤로 (예: 2월 → 8월)
    title: '실습 결과 회보서 송부 확인',
    due: { week: 14, day: 'sun' },
    note: '실습 기관이 학부로 회보서를 보냅니다. 송부 여부를 실습생이 기관에 확인하세요.',
    guide: guide('학교가 승인된 실습 기관에 공문을 보낼 때 회보서 양식을 함께 보냅니다. 실습이 끝나면 실습 기관이 회보서를 작성하여 학부로 보내야 합니다.', {
      important: [
        '회보서는 실습 기관이 작성하여 학부로 보내는 서류입니다. 실습생은 기관이 기한 안에 보냈는지 확인하세요.',
        '6월 첫째 주까지 학부에 도착해야 합니다.',
      ],
      submit: { method: '실습 기관이 회보서 송부 (실습생은 송부 여부 확인)', where: '실습 기관 → 학부', deadlineText: '6월 첫째 주까지' },
    }),
  },
};

// 유형별 과업 순서
const SEQ_MOCK = [
  'orientation',
  'seminar-1',
  'plan',
  'seminar-2',
  'draft-plan',
  'lms-log-4',
  'lms-log-5',
  'peer-feedback',
  'site-observe',
  'seminar-3',
  'revise-1',
  'revise-2',
  'site-observe-log',
  'mock-class',
  'mock-observe-log',
  'final-plan',
];

const ORG_APPLY = ['org-find', 'org-apply', 'org-confirm', 'org-approval'];

export const SEQUENCES = {
  '1-1a': SEQ_MOCK,
  '1-1b': ['orientation', 'center-orientation', ...SEQ_MOCK.slice(1)],
  '1-1c': SEQ_MOCK,
  3: ['orientation', ...ORG_APPLY, ...SEQ_MOCK.slice(1)],
  2: [
    'orientation',
    ...ORG_APPLY,
    'seminar-1',
    'seminar-2',
    'plan-org',
    'lms-log-4',
    'lms-log-5',
    'seminar-3',
    'site-observe',
    'site-observe-log',
    'org-draft-plan',
    'org-revise-1',
    'org-revise-2',
    'teaching',
    'org-final-plan',
    'evidence',
    'result-report',
  ],
  '1-2': [
    'orientation',
    'seminar-1',
    'seminar-2',
    'plan-org',
    'lms-log-4',
    'lms-log-5',
    'seminar-3',
    'site-observe',
    'site-observe-log',
    'org-draft-plan',
    'org-revise-1',
    'org-revise-2',
    'teaching',
    'org-final-plan',
    'evidence',
  ],
};

// 날짜 미정 과업의 안내 문구
export const SCHEDULE_NOTE = {
  course: '제출일은 강의 공지를 확인하세요. 날짜가 정해지면 직접 입력할 수 있습니다.',
  institution: '실습 기관 일정에 따라 정해집니다. 일정이 확정되면 직접 입력하세요.',
};

// 이수 완료 점검에서 과업 외에 추가로 확인할 항목
export const COMPLETION_EXTRA_CHECKS = [
  { id: 'hours', label: '강의참관 9시간 이상과 강의참관 지도 1시간 이상을 모두 채웠다' },
  { id: 'lms', label: 'LMS에서 모든 과제의 제출 완료 상태를 확인했다' },
];

export const getTask = (id) => (TASKS[id] ? { id, ...TASKS[id] } : null);

// 학기 전·후 일정처럼 달이 적힌 과제: 2학기에는 글 속의 달을 6개월 뒤로 바꿔 보여 줌 (예: 2월 중 → 8월 중)
const shiftText = (v) =>
  typeof v === 'string'
    ? v.replace(/(\d{1,2})월/g, (m, n) => `${((Number(n) + 5) % 12) + 1}월`)
    : Array.isArray(v)
      ? v.map(shiftText)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'due' || k === 'start' ? x : shiftText(x)]))
        : v;
export const localizeTask = (task, semesterId) => (task?.shiftMonths && semesterId?.endsWith('-2') ? shiftText(task) : task);

/** 유형별 과업 목록 (순서대로, step = 순번) */
/** 유형별 과업 목록 (instId를 주면 그 기관 전용 과업만 남김) */
export const tasksForType = (typeId, instId) =>
  (SEQUENCES[typeId] || [])
    .filter((id) => !TASKS[id].onlyInstitution || instId === undefined || TASKS[id].onlyInstitution === instId)
    .map((id, i) => ({ id, step: i + 1, ...TASKS[id] }));

/** 이 과업을 하는 유형 목록 */
export const ALL_TYPE_IDS = ['1-1a', '1-1b', '1-1c', '1-2', '2', '3'];
export const typesOfTask = (id) => ALL_TYPE_IDS.filter((t) => SEQUENCES[t]?.includes(id));
