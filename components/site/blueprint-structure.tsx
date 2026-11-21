// Bingkai struktur gambar kerja 2D mengelilingi penuh Hero dari ujung ke ujung:
// - Desktop/Laptop (>= 768px): rangka portal melebar kiri-kanan (bracing sayap kiri & kanan + dimensi).
// - Mobile/HP (< 768px): rangka portal meninggi atas-bawah menyusuri kedua sisi layar.
// Hormati prefers-reduced-motion; titik joint pink (tanpa kuning).

const DRAW_KEYFRAMES = `
@keyframes bp-draw { from { stroke-dashoffset: var(--len, 1000); } to { stroke-dashoffset: 0; } }
@keyframes bp-fade { from { opacity: 0; } to { opacity: var(--o, 1); } }
@media (prefers-reduced-motion: reduce) {
  .bp-line { animation: none !important; stroke-dashoffset: 0 !important; }
  .bp-fade { animation: none !important; opacity: var(--o, 1) !important; }
}
`;

const W = 0.28; // garis struktur utama
const D = 0.16; // bracing silang & garis dimensi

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
      vectorEffect="non-scaling-stroke"
      style={{
        strokeDasharray: len,
        ["--len" as string]: `${len}`,
        animation: `bp-draw 1.4s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
      }}
    />
  );
}

export default function BlueprintBackground({ className }: { className?: string }) {
  // Desktop/laptop: rangka melebar kiri-kanan mengelilingi ujung ke ujung
  const dXs = [20, 240, 500, 760, 980];
  const dJoints = [
    ...dXs.flatMap((x) => [
      { x, y: 62 },
      { x, y: 566 },
    ]),
    ...[20, 240, 760, 980].map((x) => ({ x, y: 314 })),
  ];

  // Mobile/HP: rangka tinggi menyusuri sisi kiri-kanan dari bawah navbar hingga dasar Hero
  const mXs = [14, 386];
  const mYs = [54, 238, 422, 606, 790, 978];

  return (
    <div className={className ? `overflow-hidden ${className}` : "relative h-full w-full overflow-hidden"} aria-hidden>
      <style>{DRAW_KEYFRAMES}</style>

      {/* Desktop & Laptop (>= 768px): keliling melebar kanan-kiri */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="h-full w-full" fill="none">
          {/* Bingkai keliling luar */}
          <Line d="M20 62 H980" len={960} delay={0.12} o={W} />
          <Line d="M20 566 H980" len={960} delay={0.22} o={W} />
          <Line d="M20 62 V566" len={504} delay={0.08} o={W} />
          <Line d="M980 62 V566" len={504} delay={0.32} o={W} />

          {/* Kolom sayap kiri/kanan & sumbu tengah tipis */}
          <Line d="M240 62 V566" len={504} delay={0.18} o={0.2} />
          <Line d="M760 62 V566" len={504} delay={0.26} o={0.2} />
          <Line d="M500 62 V566" len={504} delay={0.34} o={0.09} />
          <Line d="M20 314 H980" len={960} delay={0.42} o={0.1} />

          {/* Bracing silang di sayap terluar kiri & kanan (tengah tetap bersih untuk 3D & teks) */}
          <Line d="M20 62 L240 314" len={335} delay={0.62} o={D} />
          <Line d="M240 62 L20 314" len={335} delay={0.7} o={D} />
          <Line d="M20 314 L240 566" len={335} delay={0.78} o={D} />
          <Line d="M240 314 L20 566" len={335} delay={0.86} o={D} />

          <Line d="M760 62 L980 314" len={335} delay={0.66} o={D} />
          <Line d="M980 62 L760 314" len={335} delay={0.74} o={D} />
          <Line d="M760 314 L980 566" len={335} delay={0.82} o={D} />
          <Line d="M980 314 L760 566" len={335} delay={0.9} o={D} />

          {/* Garis dimensi keliling ujung ke ujung */}
          <Line d="M20 46 H980" len={960} delay={1.05} o={D} />
          <Line d="M20 584 H980" len={960} delay={1.12} o={D} />
          <Line d="M9 62 V566" len={504} delay={1.18} o={D} />
          <Line d="M991 62 V566" len={504} delay={1.24} o={D} />
        </svg>

        {/* Titik joint bulat presisi (tidak ikut ketarik rasio layar) */}
        {dJoints.map(({ x, y }) => (
          <span
            key={`dj-${x}-${y}`}
            className="bp-fade pointer-events-none absolute h-[5.5px] w-[5.5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] shadow-[0_0_6px_rgba(229,72,127,0.75)]"
            style={{
              left: `${x / 10}%`,
              top: `${y / 6}%`,
              ["--o" as string]: 0.95,
              animation: "bp-fade 0.45s ease-out 1.3s both",
            }}
          />
        ))}
      </div>

      {/* Mobile / HP (< 768px): keliling meninggi atas-bawah menyusuri tepi layar */}
      <div className="pointer-events-none absolute inset-0 block md:hidden">
        <svg viewBox="0 0 400 1000" preserveAspectRatio="none" className="h-full w-full" fill="none">
          {/* Kolom tepi kiri & kanan sepanjang penuh atas-bawah */}
          <Line d="M14 54 V978" len={924} delay={0.1} o={W} />
          <Line d="M386 54 V978" len={924} delay={0.2} o={W} />

          {/* Balok pengikat horizontal bertingkat */}
          {mYs.map((y, idx) => (
            <Line
              key={`mb-${y}`}
              d={`M14 ${y} H386`}
              len={372}
              delay={0.25 + idx * 0.08}
              o={idx === 0 || idx === mYs.length - 1 ? W : 0.13}
            />
          ))}

          {/* Bracing silang di segmen teratas & terbawah agar tengah tetap lega */}
          <Line d="M14 54 L386 238" len={415} delay={0.65} o={D} />
          <Line d="M386 54 L14 238" len={415} delay={0.72} o={D} />
          <Line d="M14 790 L386 978" len={417} delay={0.8} o={D} />
          <Line d="M386 790 L14 978" len={417} delay={0.88} o={D} />

          {/* Garis dimensi vertikal kiri & horizontal bawah */}
          <Line d="M6 54 V978" len={924} delay={1.05} o={D} />
          <Line d="M14 988 H386" len={372} delay={1.12} o={D} />
        </svg>

        {mXs.flatMap((x) =>
          mYs.map((y) => (
            <span
              key={`mj-${x}-${y}`}
              className="bp-fade pointer-events-none absolute h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] shadow-[0_0_6px_rgba(229,72,127,0.75)]"
              style={{
                left: `${x / 4}%`,
                top: `${y / 10}%`,
                ["--o" as string]: 0.95,
                animation: "bp-fade 0.45s ease-out 1.2s both",
              }}
            />
          )),
        )}
      </div>
    </div>
  );
}
