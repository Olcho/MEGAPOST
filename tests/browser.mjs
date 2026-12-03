import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  ...(process.env.HF_BROWSER ? { executablePath: process.env.HF_BROWSER } : {}),
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 900 },
  });
  const faults = [];
  page.on("pageerror", (e) => faults.push(e.message));
  await page.goto(process.env.HF_URL || "http://127.0.0.1:5173");
  if (process.env.HF_CAPTURE)
    await page.screenshot({ path: process.env.HF_CAPTURE });
  async function route(ids) {
    for (const id of ids.split(" "))
      await page.locator('[data-action="' + id + '"]').click();
  }
  const outcome = async (name) => {
    await page.getByRole("heading", { name, exact: true }).waitFor();
  };
  const restart = () =>
    page.getByRole("button", { name: "다시 출근", exact: true }).click();
  const saved = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("human-first.casefile.v1")),
    );
  assert.equal(await page.locator('[data-action="E01.b"]').count(), 0);
  await route("E01.a E02.a E03.b E04.a E05.a E06.a E07.a E08.a");
  await outcome("무인 인계");
  const before = await saved();
  await page.reload();
  await outcome("무인 인계");
  assert.deepEqual(await saved(), before);
  await restart();
  await page.setViewportSize({ width: 360, height: 780 });
  const fits = async () => {
    const over = await page.evaluate(() =>
      Array.from(document.querySelectorAll("body *"))
        .filter(
          (el) =>
            el.getBoundingClientRect().right > innerWidth + 1 &&
            getComputedStyle(el).position !== "absolute",
        )
        .map((el) => [
          el.tagName,
          el.className,
          Math.round(el.getBoundingClientRect().right),
        ]),
    );
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    ) {
      console.log("overflow", over);
      return false;
    }
    return true;
  };
  assert.ok(await fits(), "mobile gate overflow");
  await route("E01.a E02.c E10.a E03.c E04.b E05.b E06.b E11.a");
  await outcome("열람 권한 정지");
  assert.ok(await fits(), "mobile notice overflow");
  await restart();
  const start = "E01.a E02.c E10.a E03.c E04.b E05.b E06.b E11.c";
  await route(start + " E12.b");
  await outcome("접수되었습니다");
  await page.getByText("근무 종료 · 부분 성공", { exact: true }).waitFor();
  await restart();
  await route(start + " E12.c");
  await outcome("배치 동결 실패");
  await restart();
  await route(
    "E01.b E13.a E02.c E10.a E03.c E04.b E05.b E06.b E11.c E12.d E14.b",
  );
  await outcome("마지막 출근");
  await page.getByText("진엔딩", { exact: true }).waitFor();
  await page.getByRole("button", { name: "기록 보관함" }).click();
  await outcome("기록 보관함");
  await page.getByRole("heading", { name: "윤서의 기각 통지" }).waitFor();
  await page.getByRole("button", { name: "설정" }).click();
  const data = await saved();
  const dl = page.waitForEvent("download");
  await page.getByText("저장 파일 내려받기").click();
  const backup = await dl;
  page.on("dialog", (dlg) => dlg.accept());
  await page.getByText("전체 초기화").click();
  await page.locator('[data-action="E01.a"]').waitFor();
  await page.getByRole("button", { name: "설정" }).click();
  await page.locator("input[type=file]").setInputFiles(await backup.path());
  await outcome("마지막 출근");
  assert.deepEqual((await saved()).commands, data.commands);
  await page.reload();
  await outcome("마지막 출근");
  assert.deepEqual(faults, []);
  // A second blank profile can survive its first shift; knowledge is independent of the first dismissal.
  const separate = await browser.newContext();
  const other = await separate.newPage();
  await other.goto(process.env.HF_URL || "http://127.0.0.1:5173");
  for (const id of "E01.a E02.a E03.a E04.b E05.a E06.b E11.b E07.a E08.c E09.a".split(
    " ",
  ))
    await other.locator('[data-action="' + id + '"]').click();
  await other
    .getByRole("heading", { name: "내일도 출근", exact: true })
    .waitFor();
  await other.getByRole("button", { name: "다시 출근", exact: true }).click();
  for (const id of "E01.a E02.c E10.a E03.a E04.b E05.b E06.b E11.c".split(" "))
    await other.locator('[data-action="' + id + '"]').click();
  assert.equal(await other.locator('[data-action="E12.b"]').count(), 0);
  await other.locator('[data-action="E12.a"]').click();
  await other
    .getByRole("heading", { name: "서명 한 자리", exact: true })
    .waitFor();
  await separate.close();
  console.log(
    "Browser A–F passed: F1/reload, F3, K3, F4, K4, archive, export/reset/import, 360px overflow.",
  );
} finally {
  await browser.close();
}
