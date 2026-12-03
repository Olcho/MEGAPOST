import { useEffect, useRef, useState } from "react";
import type { State } from "./engine";
import { terminalTip } from "./terminal";

export function TerminalScreen({ state, busy, send }: {
  state: State;
  busy: boolean;
  send: (command: string) => Promise<boolean>;
}) {
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const tip = terminalTip(state);
  const suggestions = state.event === "E14"
    ? ["help", "search MP-S17", "auth request audit", "inspect MP-S17"]
    : state.event === "E01" && state.memory.includes("M5")
      ? ["help", "auth request city", "route reserve C-918"]
      : ["help", "status", "hint", "search D-204"];

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "instant" }); }, [state.terminal.length]);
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
          <p>사고 기록 검색, 접근 권한 신청, 배송망 보조 명령을 실행합니다.</p>
        </div>
        <span className="terminal-indicator">● CONNECTED</span>
      </div>
      <div className="terminal-hint" role="note">
        <b>현재 확인할 단서</b>
        <span>{tip}</span>
      </div>
      <div className="terminal-output" role="log" aria-label="터미널 기록" aria-live="polite">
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
            placeholder="예: search D-204" maxLength={100} autoComplete="off" autoCapitalize="off" spellCheck={false} disabled={busy} />
          <button type="submit" disabled={busy || !input.trim()}>실행</button>
        </div>
      </form>
      <div className="terminal-suggestions" aria-label="명령 입력 도움말">
        <span>입력 예시</span>
        {suggestions.map((cmd) => <button key={cmd} type="button" onClick={() => { setInput(cmd); field.current?.focus(); }} disabled={busy}>{cmd}</button>)}
      </div>
      <p className="terminal-disclaimer">실제 운영체제의 셸이 아닌 게임 전용 터미널입니다. 입력은 게임 내 허용된 명령으로만 처리됩니다.</p>
    </section>
  );
}
