import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  actions,
  ending,
  ends,
  fresh,
  isEnd,
  judgment,
  memory,
  options,
  scene,
  sceneKey,
  step,
} from "./engine.ts";
import {
  commit,
  decode,
  empty,
  read,
  replay,
  storageKey,
  type Save,
} from "./save.ts";
import { Portrait } from "./Portrait";
import "./style.css";

import { files, notebook } from "./records";
const findAction = (id: string) => actions.find((a) => a.id === id)!;
const pad = (n: number) => String(n).padStart(2, "0");
function Brand() {
  return (
    <div className="brand">
      <i className="logo">
        <b />
        <b />
        <b />
      </i>
      HUMAN FIRST<span>®</span>
    </div>
  );
}
function Badge() {
  return (
    <div className="badge-stage" aria-label="사원증 HF-017">
      <div className="cross c1">+</div>
      <div className="cross c2">+</div>
      <div className="cord" />
      <div className="badge">
        <div className="slot" />
        <div className="badge-meta">
          HUMAN FIRST <b>®</b>
        </div>
        <div className="badge-title">
          EMPLOYEE
          <br />
          ACCESS.
        </div>
        <div className="photo">
          <Portrait />
          <small>HF—017</small>
        </div>
        <div className="badge-bottom">
          <b>신입 검토자</b>
          <span>LEVEL 01</span>
        </div>
        <div className="barcode" />
        <div className="serial">HF / PERSONNEL DIVISION</div>
      </div>
    </div>
  );
}
function App() {
  const [boot] = useState(() => {
    try {
      return { save: read(), err: "" };
    } catch {
      return {
        save: empty(),
        err: "저장 기록을 읽을 수 없습니다. 설정에서 기록을 내려받거나 초기화하세요.",
      };
    }
  });
  const [save, setSave] = useState<Save>(boot.save),
    [s, setState] = useState(() => replay(boot.save));
  const [tab, setTab] = useState("desk"),
    [error, setError] = useState(boot.err),
    [busy, setBusy] = useState(false);
  const [short, setShort] = useState(() => {
      try {
        return localStorage.getItem("hf-compact") !== "off";
      } catch {
        return true;
      }
    }),
    [expanded, setExpanded] = useState(false);
  const lock = useRef(false),
    upload = useRef<HTMLInputElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  const terminal = isEnd(s.event),
    welcome = s.event === "E01",
    now = scene(s.event),
    last = s.log.at(-1);
  const old = s.log
    .filter((l) => l.shift < s.shift && findAction(l.id).event === s.event)
    .at(-1);
  const compact =
    short &&
    !expanded &&
    s.log.some((l) => l.shift < s.shift && l.scene === sceneKey(s));
  const collected = files.filter((f) => s.log.some((l) => l.id === f.id));
  useEffect(() => {
    const fn = (e: StorageEvent) => {
      if (e.key === storageKey) {
        try {
          const next = read();
          setSave(next);
          setState(replay(next));
          setExpanded(false);
        } catch {
          setError("다른 창의 저장을 읽을 수 없습니다.");
        }
      }
    };
    window.addEventListener("storage", fn);
    return () => window.removeEventListener("storage", fn);
  }, []);
  async function update(cmd: string | string[]) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const commands = typeof cmd === "string" ? [...save.commands, cmd] : cmd;
      const next =
        typeof cmd === "string" ? step(s, cmd) : replay({ ...save, commands });
      const written = await commit(save.rev, commands);
      setSave(written);
      setState(next);
      setError("");
      setExpanded(false);
      setTab("desk");
      requestAnimationFrame(() => {
        heading.current?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "저장 실패. 현재 화면에서 다시 시도하세요.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function download() {
    try {
      const blob = new Blob(
        [localStorage.getItem(storageKey) ?? JSON.stringify(save)],
        { type: "application/json" },
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "HF-017.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("저장 파일에 접근할 수 없습니다.");
    }
  }
  const title = welcome
    ? "YOU ARE REPLACEABLE."
    : terminal
      ? ending(s.event)[0]
      : now.name;
  const buttonList = (
    <div className="actions">
      {options(s).map((a, i) => (
        <button
          disabled={busy}
          key={a.id}
          data-action={a.id}
          className={
            (welcome && i === 0 ? "go " : "choice ") +
            (a.cond !== "*" ? "unlocked" : "")
          }
          onClick={() => update(a.id)}
        >
          {welcome && i === 0 ? (
            <span className="play">▶</span>
          ) : (
            <em>{pad(i + 1)}</em>
          )}
          <span>
            {welcome && i === 0
              ? s.shift === 1
                ? "첫 근무 시작"
                : "사원증을 찍고 출근"
              : a.label}
          </span>
          {!welcome && a.cond.includes("M") && <small>기록 대조</small>}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <header>
        <Brand />
        <div className="system">PERSONNEL OPERATING SYSTEM</div>
        <div className="online">
          <i /> 시스템 온라인
        </div>
      </header>
      <div className="shell">
        <nav aria-label="단말기 메뉴">
          {[
            ["desk", "▣", "근무 단말"],
            ["archive", "▤", "기록 보관함"],
            ["ends", "◈", "결과 도감"],
            ["settings", "⚙", "설정"],
          ].map(([key, icon, label]) => (
            <button
              key={key}
              aria-current={tab === key ? "page" : undefined}
              onClick={() => setTab(key)}
            >
              <strong>{icon}</strong>
              <span>{label}</span>
            </button>
          ))}
          <small>
            HF.OS
            <br />
            v1.0
          </small>
        </nav>
        <main>
          <div className="crumb">
            <span>
              HF.OS　/　
              {tab === "desk"
                ? "근무 단말"
                : tab === "archive"
                  ? "기록 보관함"
                  : tab === "ends"
                    ? "결과 도감"
                    : "시스템 설정"}
            </span>
            <span>SESSION　{pad(s.shift)}</span>
          </div>
          {error && (
            <p role="alert" className="alert">
              {error}
            </p>
          )}
          {tab === "desk" && welcome ? (
            <section className="hero">
              <div className="hero-copy">
                <p className="eyebrow">
                  <i /> EMPLOYEE ACCESS TERMINAL
                </p>
                <h1 ref={heading} tabIndex={-1}>
                  YOU ARE
                  <br />
                  REPLACEABLE<span>.</span>
                </h1>
                <h2>당신은 대체 가능합니다</h2>
                <p className="intro">
                  {s.shift === 1
                    ? "HUMAN FIRST에 오신 것을 환영합니다. 사원증을 찍으면 첫 근무가 시작됩니다."
                    : `같은 아침, 같은 사원증. 이전 근무에서 가져온 기록 ${s.memory.length}건이 수신 대장에 남아 있습니다.`}
                </p>
                {buttonList}
              </div>
              <Badge />
            </section>
          ) : tab === "desk" ? (
            <section className="work">
              <div className="document">
                <p className="eyebrow">
                  <i />
                  {terminal
                    ? "PERSONNEL DISPOSITION"
                    : "INTERNAL CORRESPONDENCE"}
                  　/　{s.event}
                </p>
                <div className="doc-meta">
                  {terminal
                    ? s.event === "K4"
                      ? "진엔딩"
                      : s.event.startsWith("F")
                        ? "근무 종료 · 실패"
                        : "근무 종료 · 부분 성공"
                    : now.channel + "　·　" + now.time}
                </div>
                <h1 ref={heading} tabIndex={-1}>
                  {title}
                </h1>
                {terminal ? (
                  <>
                    <div className="stamp">
                      {s.event === "K4"
                        ? "CLOSED"
                        : s.event.startsWith("F")
                          ? "TERMINATED"
                          : "RECEIVED"}
                    </div>
                    <p>{ending(s.event)[1]}</p>
                  </>
                ) : (
                  <>
                    {compact ? (
                      <button
                        className="minor"
                        onClick={() => setExpanded(true)}
                      >
                        읽은 장면 · 본문 다시 펼치기
                      </button>
                    ) : (
                      <p>{now.body}</p>
                    )}
                    {s.event === "E02" && (
                      <div className="receipt">
                        <small>야간 교통비　/　반려 예정</small>
                        <strong>₩18,400</strong>
                        <span>정류소 04　·　노선 폐지</span>
                      </div>
                    )}
                    {s.event === "E03" && (
                      <blockquote>
                        EVE　“
                        {s.memory.includes("W")
                          ? "한 줄을 맡기셨죠. 봉인 시각은 회사도 봅니다. 그래도 오늘 함께 열까요?"
                          : "사유 칸이 비었습니다. 빈칸도 발송할 수 있습니다."}
                        ”
                      </blockquote>
                    )}
                    {s.event === "E04" && (
                      <blockquote>
                        오기태　“미처리함만 비우면 돼요. 아, 책상 치수도 좀
                        알려줘요.”
                      </blockquote>
                    )}
                    {s.event === "E04" && s.memory.includes("W") && (
                      <div className="dispatch">
                        <small>EVE · 수신 대장</small>
                        <p>
                          “봉인한 원문은 지켰어요. 그런데 회사는 제가 도장을
                          찍은 시각으로 다음 검토 시간을 예측하더군요.”
                        </p>
                      </div>
                    )}
                    {s.event === "E11" &&
                      s.memory.includes("M3") &&
                      !s.flags.includes("pair") && (
                        <div className="receipt">
                          단건 청구 첨부란이 비었다. 오전에 내 이름으로 집계한
                          두 열의 출력물이 필요하다.
                        </div>
                      )}
                    {s.event === "E12" &&
                      s.memory.includes("M5") &&
                      !s.flags.includes("hold") && (
                        <div className="receipt">
                          사전 접수 시각 없음 · 다음 출근에서 게이트가 열리기
                          전에 접수할 수 있다.
                        </div>
                      )}
                    {s.event === "E07" && (
                      <div className="receipt">{judgment(s)}</div>
                    )}
                    {s.event === "E12" && (
                      <blockquote>
                        원본 HF–017　|　승인 / 반려
                        <br />두 판단의 시각과 인장이 같다. 나는 한 검토자의
                        첫날에서 발급된 작업 사본이다.
                      </blockquote>
                    )}
                  </>
                )}
                {s.event === "F1" && (
                  <div className="receipt">
                    <small>서명 전용 기록 · 인사팀 첨부</small>
                    <b>09:05　오전 배치　HF–017</b>
                    <b>11:50　자동 결재　HF–017</b>
                    <span>두 서명 모두 다음 배치의 예측본으로 이관됨</span>
                  </div>
                )}
                {s.result && (
                  <div className="dispatch" role="status">
                    <small>직전 처리 기록</small>
                    <p>{s.result}</p>
                  </div>
                )}
                {s.gained.map((m) => (
                  <div key={m} className="discovery">
                    <b>문서 복원　{memory(m)[0]}</b>
                    <p>{memory(m)[1]}</p>
                  </div>
                ))}
                {terminal ? (
                  <>
                    <details>
                      <summary>이번 근무의 처리 내역</summary>
                      {s.log
                        .filter((l) => l.shift === s.shift)
                        .map((l) => (
                          <p key={l.id}>{findAction(l.id).label}</p>
                        ))}
                    </details>
                    <button
                      className="go"
                      disabled={busy}
                      onClick={() => update("@")}
                    >
                      {s.event === "K4" ? "다른 판정 사본 열기" : "다시 출근"}
                    </button>
                  </>
                ) : (
                  buttonList
                )}
              </div>
              <aside>
                <small>직원 식별 카드</small>
                <div className="mini-photo">
                  <Portrait />
                </div>
                <b>HF–017</b>
                <p>신입 검토자</p>
                <hr />
                <small>이전 근무 흔적</small>
                <p>
                  {old
                    ? findAction(old.id).label
                    : "이 장소에 남은 내 기록이 없습니다."}
                </p>
                {s.flags.includes("witness") && (
                  <p className="accent">EVE 수신 동행 중</p>
                )}
                <details>
                  <summary>조사 수첩</summary>
                  <p>{notebook(s)}</p>
                </details>
              </aside>
            </section>
          ) : (
            <section className="panel">
              <p className="eyebrow">PERSONNEL DATABASE</p>
              <h1>
                {tab === "archive"
                  ? "기록 보관함"
                  : tab === "ends"
                    ? "결과 도감"
                    : "단말 설정"}
              </h1>
              {tab === "archive" ? (
                <>
                  <h2>보존한 기억 · {s.memory.length}</h2>
                  {!s.memory.length && (
                    <p>근무에서 획득한 문서가 여기에 보관됩니다.</p>
                  )}
                  {s.memory.map((m) => (
                    <article key={m}>
                      <small>수신 대장 / {m}</small>
                      <h3>{memory(m)[0]}</h3>
                      {memory(m)[1]}
                    </article>
                  ))}
                  <h2>선행 직원의 자료 · {collected.length}</h2>
                  {collected.map((f) => (
                    <article key={f.id}>
                      <h3>{f.name}</h3>
                      {f.body}
                    </article>
                  ))}
                  <h2>내 근무 기록</h2>
                  {Array.from(new Set(s.log.map((l) => l.shift)))
                    .reverse()
                    .map((n) => (
                      <details key={n}>
                        <summary>근무 {pad(n)} · 처리 이력</summary>
                        {s.log
                          .filter((l) => l.shift === n)
                          .map((l) => (
                            <p key={l.id}>
                              {findAction(l.id).label} —{" "}
                              {findAction(l.id).result}
                            </p>
                          ))}
                      </details>
                    ))}
                </>
              ) : tab === "ends" ? (
                <>
                  <p>
                    발견한 결과　{s.endings.length} / {Object.keys(ends).length}
                  </p>
                  {s.endings.map((id) => (
                    <article key={id}>
                      <small>
                        {id === "K4"
                          ? "진엔딩"
                          : id.startsWith("F")
                            ? "실패"
                            : "부분 성공"}{" "}
                        / {id}
                      </small>
                      <h3>{ending(id)[0]}</h3>
                      {ending(id)[1]}
                    </article>
                  ))}
                </>
              ) : (
                <>
                  <label>
                    <input
                      type="checkbox"
                      checked={short}
                      onChange={(e) => {
                        setShort(e.target.checked);
                        try {
                          localStorage.setItem(
                            "hf-compact",
                            e.target.checked ? "on" : "off",
                          );
                        } catch {
                          setError("설정 저장 실패");
                        }
                      }}
                    />{" "}
                    읽은 장면 요약
                  </label>
                  <h2>근무 데이터</h2>
                  <p>
                    이 브라우저에 자동 저장됩니다. 다른 기기에는 저장 파일을
                    가져가세요.
                  </p>
                  <button onClick={download}>저장 파일 내려받기</button>
                  <button onClick={() => upload.current?.click()}>
                    저장 가져오기
                  </button>
                  <input
                    hidden
                    type="file"
                    accept=".json"
                    ref={upload}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      try {
                        if (file.size > 2000000) throw Error();
                        const next = decode(await file.text());
                        if (confirm("현재 근무를 가져온 기록으로 교체할까요?"))
                          await update(next.commands);
                      } catch {
                        setError("유효한 근무 저장 파일이 아닙니다.");
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          "모든 근무와 기억을 삭제하고 처음부터 시작할까요?",
                        )
                      ) {
                        if (boot.err) {
                          localStorage.removeItem(storageKey);
                          location.reload();
                        } else void update([]);
                      }
                    }}
                  >
                    전체 초기화
                  </button>
                </>
              )}
            </section>
          )}
          <footer>
            <span>▥　HF INTERNAL NETWORK</span>
            <span>사번 HF–017　 /　근무 {pad(s.shift)}</span>
          </footer>
        </main>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
