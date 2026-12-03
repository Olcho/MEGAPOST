import type { State } from "./engine";

export type Investigation = { title: string; detail: string; command: string };

/** Guidance is contextual and deliberately limited to evidence already available to the operator. */
export function terminalGuidance(s: State): Investigation[] {
  const event = s.event;
  const has = (key: string) => s.flags.includes(key);
  const knows = (key: string) => s.memory.includes(key);
  if (event === "E01" && knows("M4") && knows("M5")) {
    return has("cityAuth")
      ? has("hold") ? [] : [{ title: "외부 예비 회선 예약", detail: "교대를 시작하기 전 확보한 권한을 사용합니다.", command: "route reserve C-918" }]
      : [{ title: "시 안전망 권한 신청", detail: "이전 분리 실패에서 확인한 회선이 필요합니다.", command: "auth request city" }];
  }
  if (["E02", "E10"].includes(event) && knows("M1")) {
    if (has("terminalTrace")) return [];
    if (has("flightAuth")) return [{ title: "오늘의 비행 좌표 복구", detail: "이미 승인된 권한으로 이번 근무의 비행기록을 확보합니다.", command: "logs D-204" }];
    return [{ title: "D-204 비행 기록 조사", detail: "이전 장애 시각을 발견했으므로 원본 접근을 요청할 수 있습니다.", command: "auth request flight" }];
  }
  if (event === "E05") {
    return has("photoAuth") ? [] : [
      { title: "오배송 증거 조회", detail: "15동과 51동의 차이를 사진 원본으로 확인할 수 있습니다.", command: "search R-771" },
      { title: "인수 사진 원본 권한 요청", detail: "원본 확보는 배송관제에서 추가 행동을 열 수 있습니다.", command: "auth request photo" },
    ];
  }
  if (["E06", "E11"].includes(event) && knows("M2"))
    return [{ title: "C-918 실물 기록 조회", detail: "현장에서 확인한 봉인 번호를 서버 기록과 비교합니다.", command: "search C-918" }];
  if (["E12", "E14"].includes(event) && knows("M4")) {
    if (event === "E14" && has("witness")) {
      if (has("identityLead")) return [];
      return [has("auditAuth")
        ? { title: "MP-S17 감사 기록 확인", detail: "EVE의 증언과 함께 승인된 감사 원본을 확인합니다.", command: "inspect MP-S17" }
        : { title: "독립 감사 권한 신청", detail: "EVE의 당일 수신 증언을 권한 신청에 활용합니다.", command: "auth request audit" }];
    }
    return [{ title: "중복 지시 발신원 조회", detail: "내 사번으로 발행된 낯선 배차 명령을 추적합니다.", command: "search MP-S17" }];
  }
  return [];
}

export function operatingNote(s: State): string {
  const e = s.event;
  if (e === "E01" || e === "E13") return "현재는 교대 준비 단계입니다. 보유한 단서가 없다면 배송 관제부터 진행하세요.";
  if (e === "E02" || e === "E10") return "D-204의 운항과 회수 방법을 결정하는 단계입니다.";
  if (e === "E04") return "기사 휴게와 픽업 마감, 예비 차량 중 무엇을 우선할지 결정하세요.";
  if (e === "E05") return "R-771 오배송을 조사합니다. 사진 원본은 관제 선택에도 활용할 수 있습니다.";
  if (e === "E06" || e === "E11") return "배송 완료 표기와 실제 화물 위치가 맞는지 조사하세요.";
  if (e === "E12" || e === "E14") return "실제 배송을 지키면서 중복 배차의 출처를 확인하는 단계입니다.";
  if (/^[FK]\d+$/.test(e)) return "이번 근무는 끝났습니다. 종료 분석과 보존된 기록을 확인하고 재출근하세요.";
  return "현재 목표와 선택은 배송 관제 화면에서 확인할 수 있습니다.";
}
