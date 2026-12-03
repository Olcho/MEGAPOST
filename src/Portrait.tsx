// A terminal portrait printed from monospaced raster glyphs on the employee pass.
export function Portrait() {
  const lines = [];
  for (let y = 0; y < 54; y++) {
    let row = "";
    for (let x = 0; x < 57; x++) {
      const u = (x - 28) / 13,
        v = (y - 21) / 17;
      const skull = u * u * (1 + 0.34 * Math.max(v, 0)) + v * v < 1;
      const neck = Math.abs(u) < 0.39 && v > 0.65 && v < 1.36;
      const shoulders = v > 1.14 && Math.abs(u) < 0.46 + (v - 1.14) * 3.7;
      const noise = ((x * 37 + y * 67 + x * y * 3) % 23) / 23;
      let light = 0.45 + 0.32 * u + 0.16 * Math.sin(v * 5) + noise * 0.3;
      if (skull && v < -0.43 + 0.14 * u) light = 0.12 + noise * 0.26;
      if (skull && Math.abs(v + 0.02) < 0.11 && Math.abs(u) > 0.15)
        light -= 0.36;
      if (skull && v > 0.08 && v < 0.37 && u > -0.2 && u < 0.15) light += 0.28;
      if (skull && Math.abs(v - 0.55) < 0.055 && Math.abs(u) < 0.43)
        light -= 0.4;
      if (neck || shoulders) light = 0.15 + noise * 0.35 + Math.abs(u) * 0.09;
      row +=
        skull || neck || shoulders
          ? "@%#*+=-:. "[Math.max(0, Math.min(9, Math.floor(light * 9)))]
          : " ";
    }
    lines.push(row);
  }
  return (
    <pre className="portrait" aria-label="문자로 인쇄된 익명의 사원 사진">
      {lines.join("\n")}
    </pre>
  );
}
