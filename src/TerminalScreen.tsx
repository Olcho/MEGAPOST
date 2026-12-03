import { useEffect, useRef, useState } from "react";
import type { State } from "./engine";
import { operatingNote, terminalGuidance } from "./terminalGuidance";

export function TerminalScreen({ state, busy, send, returnToDesk, draft }: {
  state: State;
  busy: boolean;
  send: (command: string) => Promise<boolean>;
  returnToDesk: () => void;
  draft: string;
}) {
  const [input, setInput] = useState(draft);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const suggested = terminalGuidance(state);
  const latest = state.terminal.at(-1);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "instant" }); }, [state.terminal.length]);
  useEffect(() => { field.current?.focus(); }, []);
  useEffect(() => { if (draft) setInput(draft); }, [draft]);
  async function submit() {
    const value = input.trim();
    if (!value || busy) return;
    const succeeded = await send(value);
    if (succeeded) setInput("");
    field.current?.focus();
  }
  return (
    <section className="terminal-panel" aria-label="배송 관제 터미널">
      <div className="terminal-heading">
        <div>
          <span className="terminal-eyebrow">MEGAPOST / INTERNAL SHELL</span>
          <h1>관제 터미널</h1>
          <p>현재 근무의 사고 기록과 접근 권한을 확인합니다.</p>
        </div>
        <button type="button" className="terminal-back" onClick={returnToDesk}>← 배송관제로 돌아가기</button>
      </div>
      <div className="terminal-context" aria-label="현재 업무와 조사 연결">
        <div>
          <span className="terminal-context-label">현재 업무 · {state.event}</span>
          <strong>{operatingNote(state)}</strong>
        </div>
        {suggested.length > 0 ? (
          <div className="terminal-task-list">
            {suggested.map((item) => (
              <button type="button" key={item.command} onClick={() => { setInput(item.command); field.current?.focus(); }} disabled={busy}>
                <span>{item.title}<small>{item.detail}</small></span>
                <code>{item.command}</code>
              </button>
            ))}
          </div>
        ) : <p className="terminal-no-task">지금 필수로 실행할 조사 명령은 없습니다. 일반 조회는 help로 확인할 수 있습니다.</p>}
      </div>
      <div className="terminal-output" role="log" aria-label="이번 근무의 터미널 기록" aria-live="polite">
        {state.terminal.length === 0 && <p className="terminal-empty">이번 근무의 터미널 출력이 비어 있습니다. 필요한 기록만 조회하세요.</p>}
        {state.terminal.map((line, i) => (
          <div key={i} className={`terminal-line ${line.kind}`}>
            {line.command && <div className="terminal-command">MP@{String(line.shift).padStart(2, "0")}:~$ {line.command}</div>}
            <pre>{line.text}</pre>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="terminal-form" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <label htmlFor="terminal-command">명령 입력</label>
        <div className="terminal-input-row">
          <span aria-hidden="true">$</span>
          <input id="terminal-command" ref={field} value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="명령 또는 조사 대상 입력" maxLength={100} autoComplete="off" autoCapitalize="off" spellCheck={false} disabled={busy} />
          <button type="submit" disabled={busy || !input.trim()}>실행</button>
        </div>
      </form>
      <div className="terminal-footer">
        <div className="terminal-suggestions" aria-label="일반 명령">
          <span>일반 조회</span>
          {["help", "status", "auth", "cls"].map((cmd) => <button key={cmd} type="button" onClick={() => { setInput(cmd); field.current?.focus(); }} disabled={busy}>{cmd}</button>)}
        </div>
        {latest?.kind === "ok" && latest.command && !["help", "status", "auth", "cls", "clear"].includes(latest.command.toLowerCase()) &&
          <button type="button" className="terminal-return" onClick={returnToDesk}>조사 결과를 배송관제에 반영했는지 확인 →</button>}
      </div>
    </section>
  );
}
