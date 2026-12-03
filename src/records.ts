export type TraceSource = "authored" | "self" | "community";
export const files = [
  {
    source: "authored" as const,
    id: "E10.a",
    name: "퇴직자 채널 · 마지막 인계",
    body: "오기태 / “좌석 반납은 완료했습니다. 그런데 퇴직한 검토자 이름으로 영수증이 하나 더 나왔어요. 오늘 출력분 둘을 같이 보관해 주세요.”",
  },
  {
    source: "authored" as const,
    id: "E05.a",
    name: "윤서의 접힌 영수증",
    body: "“그냥 보내면 또 완료가 돼요. 폐기 전에, 네 번째 칸.” 종이 뒷면에 작은 우편함 네 개가 그려져 있다.",
  },
  {
    source: "authored" as const,
    id: "E11.c",
    name: "집계 승인문 · 임주원",
    body: "같은 검토자의 서로 다른 실행본을 별도 인간 검토로 등록한다. 사람마다 새로 고용하는 비용은 발생하지 않는다. 승인자 임주원.",
  },
  {
    source: "authored" as const,
    id: "E12.c",
    name: "윤서의 기각 통지",
    body: "모번호는 일치함. 배치 생성 후 도착한 보류 청구는 소급되지 않음. 사원증 발급 전 수신 대장에 제출할 것.",
  },
];

import type { State } from "./engine";
import { memory } from "./engine";
export function notebook(s: State) {
  for (const key of ["M5", "M4", "M3", "M2", "M1"]) {
    if (!s.memory.includes(key)) continue;
    if (key === "M5" && s.flags.includes("hold")) continue;
    if (key === "M4" && s.memory.includes("M5")) continue;
    if (key === "M3" && s.event === "E12") continue;
    return memory(key)[1];
  }
  return "획득한 사실은 다음 근무에도 이곳에 남습니다.";
}
