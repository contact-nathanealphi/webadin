// Latar struktur gambar kerja: portal frame 3 bentang x 2 tingkat dengan
// bracing silang, kolom, balok, dan garis dimensi. Sengaja besar dan tipis:
// garis putih opacity 0.15-0.25 stroke 1px; kuning safety HANYA titik joint kecil.
// Animasi "tergambar" stroke-dashoffset via CSS, hormati prefers-reduced-motion.

const DRAW_KEYFRAMES = `
@keyframes bp-draw { from { stroke-dashoffset: var(--len, 600); } to { stroke-dashoffset: 0; } }
@keyframes bp-fade { from { opacity: 0; } to { opacity: var(--o, 1); } }
@media (prefers-reduced-motion: reduce) {
  .bp-line { animation: none !important; stroke-dashoffset: 0 !important; }
  .bp-fade { animation: none !important; opacity: var(--o, 1) !important; }
}
`;

const W = 0.22; // putih garis utama
const D = 0.15; // putih samar (bracing, dimensi)

function Line({
  d,
  len,
  delay = 0,
  o = W,
}: {
  d: string;
  len: number;
  delay?: number;
  o?: number;
}) {
  return (
    <path
      className="bp-line"
      d={d}
      fill="none"
      stroke="#fff"
      strokeOpacity={o}
      strokeWidth={1}
      style={{
        strokeDasharray: len,
        ["--len" as string]: `${len}`,
        animation: `bp-draw 1.4s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
      }}
    />
  );
}

export default function BlueprintBackground({ className }: { className?: string }) {
  // Grid titik kolom: x = 80/280/480/680, y = 60 (atap) / 220 (lantai 1) / 380 (dasar)
  const xs = [80, 280, 480, 680];
  const ys = [60, 220, 380];

  return (
    <svg
      viewBox="0 0 760 440"
      className={className}
      aria-hidden
      fill="none"
      preserveAspectRatio="xMidYMid meet"
    >
      <style>{DRAW_KEYFRAMES}</style>

      {/* Kolom */}
      {xs.map((x, i) => (
        <Line key={`c${x}`} d={`M${x} 380 V60`} len={320} delay={i * 0.12} />
      ))}

      {/* Balok tingkat */}
      {ys.map((y, i) => (
        <Line key={`b${y}`} d={`M80 ${y} H680`} len={600} delay={0.3 + i * 0.15} />
      ))}

      {/* Garis tanah */}
      <Line d="M20 380 H740" len={720} delay={0.1} />

      {/* Bracing silang per bentang */}
      {xs.slice(0, 3).map((x, i) => (
        <g key={`x${i}`}>
          <Line d={`M${x} 380 L${x + 200} 220`} len={245} delay={0.7 + i * 0.08} o={D} />
          <Line d={`M${x + 200} 380 L${x} 220`} len={245} delay={0.78 + i * 0.08} o={D} />
          <Line d={`M${x} 220 L${x + 200} 60`} len={245} delay={0.94 + i * 0.08} o={D} />
          <Line d={`M${x + 200} 220 L${x} 60`} len={245} delay={1.02 + i * 0.08} o={D} />
        </g>
      ))}

      {/* Garis dimensi horizontal bawah + siku ujung */}
      <Line d="M80 412 H680" len={600} delay={1.3} o={D} />
      <path className="bp-fade" d="M76 408 l4 4 -4 4" stroke="#fff" strokeOpacity={D} strokeWidth={1} style={{ ["--o" as string]: D, animation: "bp-fade 0.5s ease-out 1.6s both" }} />
      <path className="bp-fade" d="M684 408 l-4 4 4 4" stroke="#fff" strokeOpacity={D} strokeWidth={1} style={{ ["--o" as string]: D, animation: "bp-fade 0.5s ease-out 1.6s both" }} />

      {/* Garis dimensi vertikal kanan */}
      <Line d="M712 60 V380" len={320} delay={1.4} o={D} />

      {/* Titik joint - satu-satunya kuning di layar, diameter kecil */}
      {xs.flatMap((x) =>
        ys.map((y) => (
          <circle
            key={`j${x}-${y}`}
            className="bp-fade"
            cx={x}
            cy={y}
            r={2.5}
            fill="var(--safety)"
            style={{ animation: `bp-fade 0.4s ease-out 1.5s both` }}
          />
        )),
      )}
    </svg>
  );
}
