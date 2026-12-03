import type { State } from "./engine";

/** A direction to investigate, not a command or a solution. */
export type Investigation = { title: string; detail: string };

export function terminalGuidance(s: State): Investigation[] {
  const event = s.event;
  const has = (key: string) => s.flags.includes(key);
  const knows = (key: string) => s.memory.includes(key);
  if (event === "E01" && knows("M4") && knows("M5")) {
    return has("hold") ? [] : [{
      title: "교대 시작 전에만 가능한 준비",
      detail: has("cityAuth")
        ? "외부 회선 사용 권한을 확보했습니다. 이전 실패의 회선 예약 기록을 떠올려 보세요."
        : "이전 근무에서 실제 차량이 같은 회선에 묶여 있었습니다. 외부 회선에 접근할 수 있을까요?",
    }];
  }
  if (["E02", "E10"].includes(event) && knows("M1") && !has("terminalTrace")) return [{
    title: "이전 근무의 장애 시각",
    detail: has("flightAuth")
      ? "비행기록 열람 권한이 생겼습니다. 오늘의 기체 이동 내역을 확보해 보세요."
      : "같은 장애가 또 일어났습니다. 기체의 운항 기록을 확인할 방법을 찾아보세요.",
  }];
  if (event === "E05") return [{
    title: "오배송 사진의 건물 번호",
    detail: has("photoAuth")
      ? "원본을 볼 수 있습니다. 배송관제에서도 증거를 보존할 수 있는지 확인해 보세요."
      : "인수 사진과 실제 주소가 다릅니다. 배송 로봇이 남긴 원본을 조회할 수 있을까요?",
  }];
  if (["E06", "E11"].includes(event) && knows("M2")) return [{
    title: "화물에 붙은 실제 봉인 번호",
    detail: "현장 확인 결과와 서버의 배송 기록이 맞는지 비교해 보세요.",
  }];
  if (["E12", "E14"].includes(event) && knows("M4")) {
    if (event === "E14" && has("witness") && !has("identityLead")) return [{
      title: "두 지시에 찍힌 같은 사번",
      detail: has("auditAuth")
        ? "감사 원본을 열람할 수 있습니다. 중복 명령의 발신 기록을 살펴보세요."
        : "EVE의 수신 증언이 있습니다. 회사의 비공개 감사 자료를 볼 수 있을까요?",
    }];
    return [{ title: "알 수 없는 지시 발신자", detail: "서버 지시가 어디서 왔는지, 실제 차량의 회선과 어떤 관계인지 조사해 보세요." }];
  }
  return [];
}

export function operatingNote(s: State): string {
  switch (s.event) {
    case "E01": case "E13": return "교대 준비 중입니다. 배송을 시작하기 전 할 일이 있는지 확인하세요.";
    case "E02": case "E10": return "드론이 멈췄습니다. 냉장 화물의 운송 방법을 결정해야 합니다.";
    case "E04": return "기사의 휴식과 픽업 시간을 조정하는 중입니다.";
    case "E05": return "배송 로봇이 남긴 인수 사진과 실제 주소가 다릅니다.";
    case "E06": case "E11": return "전산상의 배송 완료와 실제 화물 위치가 일치하지 않습니다.";
    case "E12": case "E14": return "화물을 보호하면서 중복 지시의 출처를 확인해야 합니다.";
    default: return /^[FK]\d+$/.test(s.event)
      ? "근무가 끝났습니다. 다음 교대에는 종료 분석에서 얻은 단서를 활용하세요."
      : "현재 상황은 배송관제에서 확인할 수 있습니다.";
  }
}
