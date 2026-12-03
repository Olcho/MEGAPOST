import type { State } from "./engine";

/** Tell the player WHAT to investigate, never paste a complete command. */
export type Investigation = { title: string; detail: string };
const task = (title: string, detail: string): Investigation[] => [{ title, detail }];

export function terminalGuidance(s: State): Investigation[] {
  const event = s.event;
  const has = (key: string) => s.flags.includes(key);
  const knows = (key: string) => s.memory.includes(key);
  if (event === "E01" && knows("M4") && knows("M5")) {
    if (has("hold")) return [];
    return has("cityAuth")
      ? task("출근 전에 외부 회선을 예약하세요", "시 물류 안전망 권한은 확보했습니다. 지난번 확인한 냉장 화물 번호로 예비 회선을 예약해야 합니다.")
      : task("외부 배송망 접근 권한부터 확보하세요", "지난 근무에서 실제 차량까지 끊겼습니다. 오늘은 관제 업무를 시작하기 전에 서울시 안전망 사용 권한을 신청해 보세요.");
  }
  if (["E02", "E10"].includes(event) && knows("M1") && !has("terminalTrace")) {
    return has("flightAuth")
      ? task("오늘의 드론 비행 로그를 확보하세요", "비행기록 열람이 승인됐습니다. D-204의 이번 근무 좌표를 확인한 뒤 배송관제에서 기존 기록과 비교하세요.")
      : task("드론 사고 기록을 조회하고 열람 권한을 신청하세요", "D-204의 이전 통신 장애를 확인하세요. 오늘의 비행기록이 잠겨 있다면 비행기록 열람 권한을 신청한 뒤 로그를 확인해 보세요.");
  }
  if (event === "E05") {
    return has("photoAuth")
      ? task("배송관제에서 인수 사진 원본을 보존하세요", "사진 열람 권한을 확보했습니다. R-771이 실제로 어느 동에 물건을 놓았는지 원본을 확인하고 증거를 남겨 보세요.")
      : task("오배송 사진의 원본 열람 권한을 얻으세요", "주문은 15동인데 사진에는 51동이 보입니다. R-771의 인수 사진 원본을 확인하려면 이미지 열람 권한이 필요합니다.");
  }
  if (["E06", "E11"].includes(event) && knows("M2")) {
    if (has("trace")) return task("화물의 현장 기록과 비행 좌표를 대조하세요", "현장에서 확인한 봉인 번호와 오늘 확보한 비행 좌표가 같은 화물을 가리키는지 확인해 보세요.");
    return task("실물 화물의 봉인 번호를 조회하세요", "환승장에서 확인한 C-918의 위치를 서버의 배송 완료 기록과 비교하세요. 필요한 경우 다음 근무에는 기체의 비행 로그도 확보해야 합니다.");
  }
  if (event === "E12" && knows("M4")) {
    return task("중복 지시를 보낸 계정을 조사하세요", "내 사번으로 두 건의 명령이 발송됐습니다. 배송 기록 대신 발신 계정의 접속 흔적을 확인해 보세요.");
  }
  if (event === "E14" && knows("M4") && has("witness") && !has("identityLead")) {
    return has("auditAuth")
      ? task("중복 배차를 만든 계정의 감사 원본을 조사하세요", "보안 감사 자료 열람이 승인됐습니다. MP-S17이 어떤 운영자 계정으로 지시를 내렸는지 확인할 수 있습니다.")
      : task("중복 배차 계정의 감사 권한을 요청하세요", "EVE의 수신 증언과 발신 계정 정보가 있습니다. 회사 보안 감사 자료의 열람 권한을 신청해 보세요.");
  }
  if (event === "E14" && knows("M4")) {
    return task("발신 계정과 실제 차량의 연결을 확인하세요", "MP-S17이 어떤 지시를 내렸는지 확인하세요. 기록을 더 깊이 조사하려면 추가 증언이 필요할 수 있습니다.");
  }
  return [];
}

export function operatingNote(s: State): string {
  switch (s.event) {
    case "E01": case "E13": return "교대 준비 중입니다. 배송을 시작하기 전 처리할 일이 있는지 확인하세요.";
    case "E02": case "E10": return "드론이 멈췄습니다. 냉장 화물의 운송 방법을 결정해야 합니다.";
    case "E03": return "사고 대응 결과를 어디에 보관할지 정해야 합니다.";
    case "E04": return "기사의 휴식과 픽업 시간을 조정하는 중입니다.";
    case "E05": return "배송 로봇의 사진에 찍힌 건물과 주문 주소가 다릅니다.";
    case "E06": case "E11": return "전산상의 배송 완료와 실제 화물 위치가 일치하지 않습니다.";
    case "E12": case "E14": return "화물을 보호하면서 중복 지시의 발신자를 확인해야 합니다.";
    default: return /^[FK]\d+$/.test(s.event)
      ? "근무가 끝났습니다. 다음 교대에는 종료 분석에서 얻은 단서를 활용하세요."
      : "현재 상황은 배송관제에서 확인할 수 있습니다.";
  }
}
