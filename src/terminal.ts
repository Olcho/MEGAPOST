import type { State } from "./engine";

export type TerminalLine = { kind: "system" | "ok" | "error"; text: string; command?: string; shift: number };
export type TerminalReply = { kind: "ok" | "error"; text: string; grant?: string };

const has = (s: State, flag: string) => s.flags.includes(flag);
const knows = (s: State, id: string) => s.memory.includes(id);
const working = (s: State) => !/^[FK]\d+$/.test(s.event);

export const terminalTip = (s: State): string => {
  if (!working(s)) return "근무 분석을 확인하고 다음 교대의 단서를 검색하세요. help로 명령을 확인할 수 있습니다.";
  if (s.event === "E01" && knows(s, "M5")) return "이전에 얻은 회선 예약법을 확인하세요. auth request city";
  if (["E02", "E10"].includes(s.event) && knows(s, "M1")) return "이전 장애 기록을 조회하려면 auth request flight 이후 logs D-204";
  if (s.event === "E11" && knows(s, "M2")) return "현장 봉인 번호로 확인할 기록이 있습니다. search C-918";
  if (s.event === "E14" && knows(s, "M4")) return "회사 기록의 원본이 궁금하다면 search MP-S17로 접근 방법을 확인하세요.";
  if (s.event === "E12") return "오늘의 운송 기록과 중복 명령을 비교하세요. search MP-S17";
  return "도움말: help  |  현황: status  |  현재 사건 힌트: hint";
};

export function terminalCommand(s: State, raw: string): TerminalReply {
  const cmd = raw.trim().replace(/\s+/g, " ").toLowerCase();
  const ok = (text: string, grant?: string): TerminalReply => ({ kind: "ok", text, grant });
  const error = (text: string): TerminalReply => ({ kind: "error", text });
  if (!cmd) return error("명령을 입력하세요. help로 사용 가능한 명령을 확인할 수 있습니다.");
  if (cmd.length > 100) return error("명령은 100자 이내로 입력하세요.");
  switch (cmd) {
    case "help":
      return ok("조회: status, hint, search D-204, search C-918, search MP-S17\n권한: auth, auth request flight, auth request city, auth request audit\n작업: logs D-204, route reserve C-918, inspect MP-S17\n사내 관제용 가상 명령입니다. 실제 컴퓨터의 코드를 실행하지 않습니다.");
    case "status":
      return ok(`근무 ${s.shift} | 현재 사건 ${s.event} | 완료 점수 ${s.P} | AI 이관 ${s.A}\n보존 기록 ${s.memory.length}건 | 허가된 작업: ${["flightAuth", "cityAuth", "auditAuth"].filter((flag) => has(s, flag)).length}종\n현재 목표는 배송관제에서 확인할 수 있습니다.`);
    case "hint":
      return ok(terminalTip(s));
    case "auth":
      return ok(`비행기록: ${has(s, "flightAuth") ? "승인" : "미승인"}\n서울시 예비회선: ${has(s, "cityAuth") ? "승인" : "미승인"}\n보안감사 기록: ${has(s, "auditAuth") ? "승인" : "미승인"}`);
    case "search d-204":
      return knows(s, "M1")
        ? ok("D-204: 08:12 장애 기록 확인. 전임자 블랙박스 조회 가능. 현재 기체에 접근할 때 auth request flight를 사용하세요.")
        : error("검색 결과: 현재 근무의 사고 보고만 있습니다. 이전 근무 종료 기록에 남은 장애 시각을 확보해야 상세 조회가 가능합니다.");
    case "search c-918":
      return knows(s, "M2")
        ? ok("C-918: 서부 환승장 실물 냉장 화물. 회사의 '배송 완료' 기록과 충돌합니다. 오후에는 이 번호와 당일 비행 좌표를 대조해야 합니다.")
        : error("봉인 번호 미확인. 오후 관제에서 현장 스캔을 확보해야 합니다.");
    case "search mp-s17":
      return knows(s, "M4")
        ? ok("MP-S17: 중복 배차 발신 계정. 실물 차량과 관제 회선을 공유하고 있습니다. 분리 전 예비 회선을 확보하세요. 감사 원본은 EVE의 현장 증언이 있을 때만 신청할 수 있습니다.")
        : error("검색 권한에 해당하는 발신 계정 정보가 없습니다. 실물 화물의 운송 기록을 먼저 대조하세요.");
    case "auth request flight":
      if (!working(s) || !["E02", "E10"].includes(s.event)) return error("비행기록 권한은 오전 D-204 재출발 관제에서만 발급할 수 있습니다.");
      if (!knows(s, "M1")) return error("권한 반려: 전임자의 사고 시각이 필요합니다. 이전 근무 종료 기록을 확인하세요.");
      return has(s, "flightAuth") ? ok("이미 비행기록 열람 권한이 있습니다.") : ok("비행기록 읽기 권한을 발급했습니다. logs D-204로 좌표를 복구할 수 있습니다.", "flightAuth");
    case "logs d-204":
      if (!working(s) || !["E02", "E10"].includes(s.event)) return error("기체 기록 복사는 오전 재출발 전에 수행해야 합니다. 다음 근무에서 다시 시도하세요.");
      if (!has(s, "flightAuth")) return error("접근 거부: 비행기록 열람 권한이 필요합니다. auth request flight");
      return has(s, "terminalTrace")
        ? ok("D-204 비행기록이 이미 오늘 관제에 복사되었습니다.")
        : ok("D-204 북쪽 구역에서 신호 단절. 강변 중계 경로는 정상입니다. 비행 좌표가 오늘의 조사 자료에 추가되었습니다. 배송관제로 돌아가 새 행동을 확인하세요.", "terminalTrace");
    case "auth request city":
      if (!working(s) || s.event !== "E01") return error("서울시 회선 신청은 교대 인수 직전(08:00)에만 가능합니다. 다음 근무 시작을 이용하세요.");
      if (!knows(s, "M4") || !knows(s, "M5")) return error("승인 불가: MP-S17의 회선 정보와 이전 분리 실패의 복구 기록이 모두 필요합니다.");
      return has(s, "cityAuth") ? ok("이미 시 안전망 회선 접근 권한이 있습니다.") : ok("시 물류 안전망 예약 권한 발급. route reserve C-918로 사전 예약하세요.", "cityAuth");
    case "route reserve c-918":
      if (!working(s) || s.event !== "E01") return error("회선 예약 마감: 교대 인수 시점에만 명령을 실행할 수 있습니다.");
      if (!has(s, "cityAuth")) return error("권한 부족. auth request city가 먼저 필요합니다.");
      return has(s, "hold") ? ok("C-918 예비회선은 이미 예약되어 있습니다.") : ok("C-918의 예비회선을 확보했습니다. 실물 인계를 위한 오전 비행기록과 오후 현장 스캔은 별도로 필요합니다.", "hold");
    case "auth request audit":
      if (!working(s) || s.event !== "E14") return error("보안 감사 권한은 실제 배송을 외부 안전망으로 옮긴 뒤에만 요청할 수 있습니다.");
      if (!knows(s, "M4") || !has(s, "witness")) return error("권한 반려: MP-S17 기록과 이번 근무에서 EVE가 확인한 원본 수신 증언이 필요합니다.");
      return has(s, "auditAuth") ? ok("감사 원본 열람 권한이 이미 있습니다.") : ok("독립 원본 수신을 확인했습니다. 감사 기록 읽기 권한 발급. inspect MP-S17을 실행할 수 있습니다.", "auditAuth");
    case "inspect mp-s17":
      if (!working(s) || s.event !== "E14") return error("감사 자료는 안전망 전환 후 확인할 수 있습니다. 현재는 검색 가능한 기본 기록만 있습니다.");
      if (!has(s, "auditAuth")) return error("보안 감사 권한이 없습니다. auth request audit가 필요합니다.");
      return has(s, "identityLead") ? ok("내부 운영자 등록부의 이상 항목을 이미 표시했습니다.") : ok("MP-S17 운영자: MP-H07. 직원 명부 검색 결과 없음. 기록 분류: 기체 배정 자산. 배송관제에 등록부를 직접 확인할 수 있는 새 행동이 나타납니다.", "identityLead");
    default:
      return error("알 수 없는 명령입니다. help로 지원하는 관제 명령을 확인하세요. 임의의 쉘이나 JavaScript 코드는 실행하지 않습니다.");
  }
}

export const incomingAfter: Record<string, string> = {
  "E02.a": "[D-204] 북쪽 경로에서 통신이 다시 끊겼습니다. 후속 로그는 사고 보고로 보관됩니다.",
  "E06.b": "[현장 수신] 봉인 번호 C-918. 터미널 검색: search C-918",
  "E06.c": "[차량 수신] 서부 환승장 봉인 C-918 확인. search C-918",
  "E11.a": "[인계] 동일 화물에 출고 지시가 두 개 있습니다. 회수팀 보고를 확인하세요.",
  "E12.a": "[진료소 인수증] 발신 계정 MP-S17. 다음 근무에 search MP-S17",
  "E12.b": "[외부 안전센터] MP-S17의 접속 경로를 반환했습니다. search MP-S17",
  "E12.c": "[분리 오류] 실물 차량도 같은 회선입니다. 재시도 시 예비회선 접근 권한을 확인하세요.",
  "E14.a": "[안전망] 냉장 화물 관제 인계 완료. MP-S17 접속 종료.",
  "E14.b": "[안전망] EVE의 수신증 발급. 냉장 화물 관제 인계 완료.",
};
