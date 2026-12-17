/** Original clay-style illustrations, drawn in SVG (no third-party artwork, no downloads). */
const HUES = { red: "#e5383b", orange: "#f77f00", yellow: "#ffca3a", lime: "#a7c957", green: "#2a9d63", teal: "#17a2b8", blue: "#2f6fe4", purple: "#8b5cf6", pink: "#e85aad", cream: "#f1e6d0", pine: "#1f6f52" };
type Hue = keyof typeof HUES;
const g = (h: Hue) => `url(#clay-${h})`;

/** Gradients shared by every scene. Render once on the page. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {Object.entries(HUES).map(([name, c]) => (
          <radialGradient key={name} id={`clay-${name}`} cx=".34" cy=".28" r=".85">
            <stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".28" stopColor={c} /><stop offset=".72" stopColor={c} /><stop offset="1" stopColor="#1d1420" stopOpacity=".55" />
          </radialGradient>
        ))}
        <linearGradient id="clay-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#35b6d6" /><stop offset="1" stopColor="#bfeaf0" /></linearGradient>
        <linearGradient id="clay-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3ece0" /><stop offset="1" stopColor="#dccfb8" /></linearGradient>
      </defs>
    </svg>
  );
}

const Ball = ({ x, y, r = 13, h, d = 0, bob = true }: { x: number; y: number; r?: number; h: Hue; d?: number; bob?: boolean }) => (
  <circle className={bob ? "bob" : undefined} style={{ animationDelay: `${d}s` }} cx={x} cy={y} r={r} fill={g(h)} />
);
const Shadow = ({ x, y, w }: { x: number; y: number; w: number }) => <ellipse cx={x} cy={y} rx={w} ry={w / 6} fill="#10261c" opacity=".22" />;
const Tube = ({ d, h, w = 22 }: { d: string; h: Hue; w?: number }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={HUES[h]} strokeWidth={w} />
    <path d={d} stroke="#000" strokeOpacity=".16" strokeWidth={w * 0.35} transform={`translate(0 ${w * 0.22})`} />
    <path d={d} stroke="#fff" strokeOpacity=".45" strokeWidth={w * 0.22} transform={`translate(0 ${-w * 0.2})`} />
  </g>
);
const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-3" y="0" width="6" height="14" rx="3" fill="#7a5232" />
    {[0, 1, 2].map((i) => <path key={i} d={`M0 ${-58 + i * 15} L${14 + i * 4} ${-30 + i * 15} Q0 ${-22 + i * 15} ${-14 - i * 4} ${-30 + i * 15} Z`} fill={g("pine")} />)}
  </g>
);
const Envelope = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><rect width="62" height="42" rx="9" fill={g("cream")} /><path d="M6 7 31 26 56 7" fill="none" stroke="#e5383b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Chat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect width="92" height="66" rx="24" fill={g("green")} /><path d="M18 58 10 82 40 64 Z" fill="#2a9d63" />{[26, 46, 66].map((cx, i) => <Ball key={cx} x={cx} y={33} r={7} h="cream" d={i * 0.2} />)}</g>
);
const Lens = ({ x, y, h = "cream" }: { x: number; y: number; h?: Hue }) => (
  <g transform={`translate(${x} ${y})`}><rect x="-8" y="40" width="17" height="70" rx="8" fill={g(h)} /><circle r="46" fill="#dff5fb" opacity=".75" /><circle r="46" fill="none" stroke={HUES[h]} strokeWidth="13" /><Ball x={0} y={4} r={19} h="red" /><path d="M-30 -16 Q-18 -34 4 -34" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" /></g>
);
const Sheet = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><rect width="92" height="116" rx="14" fill={g("cream")} /><rect x="14" y="16" width="64" height="32" rx="8" fill={g("teal")} />{[60, 74, 88].map((v) => <rect key={v} x="14" y={v} width={v === 88 ? 40 : 64} height="7" rx="3.5" fill="#b9ab90" />)}</g>
);

export function HeroScene() {
  return (
    <svg className="art" viewBox="0 0 1024 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="1024" height="500" fill="url(#clay-sky)" />
      {[[90, 60, 1], [320, 36, .7], [640, 58, 1.2], [880, 34, .8]].map(([x, y, s]) => <g key={x} className="cloud" opacity=".55"><g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff"><ellipse cx="0" cy="10" rx="62" ry="15" /><ellipse cx="-16" cy="0" rx="30" ry="17" /><ellipse cx="22" cy="3" rx="26" ry="13" /></g></g>)}
      <path d="M0 210 Q180 110 380 200 T760 180 T1024 170 V500 H0Z" fill="#54a986" />
      <path d="M0 290 Q260 190 540 265 T1024 250 V500 H0Z" fill="#2f8a63" />
      <path d="M0 370 Q300 320 620 365 T1024 350 V500 H0Z" fill="#17734f" />
      {[[58, 196, .8], [84, 200, 1.1], [112, 262, 1.3], [152, 270, 1], [866, 208, .9], [912, 236, 1.5], [948, 176, .8], [972, 246, 1]].map(([x, y, s]) => <Tree key={x} x={x} y={y} s={s} />)}
      <Shadow x={240} y={372} w={70} /><Shadow x={400} y={392} w={66} /><Shadow x={742} y={386} w={80} />
      {/* pencil on a swing: the writer */}
      <path d="M196 368 214 270H262L282 368" fill="none" stroke={HUES.teal} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <g className="bob"><g transform="rotate(14 240 262)"><rect x="227" y="208" width="26" height="96" rx="8" fill={g("blue")} /><path d="M227 303H253L240 334Z" fill="#f0c9a0" /><rect x="227" y="196" width="26" height="22" rx="10" fill={g("red")} /></g></g>
      {/* funnel of leads */}
      <Tube d="M300 196 L452 150" h="orange" w={26} />
      <path d="M322 108 H458 L404 162 V204 H378 V162Z" fill={g("cream")} /><ellipse cx="390" cy="108" rx="70" ry="17" fill="#fff8ea" />
      {([["red", 352], ["blue", 376], ["purple", 400], ["orange", 424], ["pink", 388]] as [Hue, number][]).map(([h, x], i) => <Ball key={x} x={x} y={i === 4 ? 88 : 102} r={15} h={h} d={i * 0.3} />)}
      <rect className="bob" x="377" y="222" width="27" height="27" rx="7" fill={g("orange")} />
      {/* pipe, seesaw, windmill, lens */}
      <Tube d="M528 118 C540 196 650 210 668 150 C680 102 622 86 614 130 C604 200 690 240 740 168" h="blue" w={30} />
      <Tube d="M352 242 L604 306" h="lime" w={24} />
      <rect x="543" y="180" width="8" height="140" fill={g("teal")} />
      <g className="spin">{[0, 90, 180, 270].map((a) => <ellipse key={a} cx="547" cy="158" rx="8" ry="30" fill={g("teal")} transform={`rotate(${a} 547 184)`} />)}<circle cx="547" cy="184" r="9" fill={g("cream")} /></g>
      <Lens x={486} y={258} />
      {/* mailbox */}
      <rect x="398" y="360" width="16" height="44" rx="6" fill={g("blue")} /><path d="M344 362V328a32 32 0 0 1 32-32h40a32 32 0 0 1 32 32v34Z" fill={g("blue")} /><path d="M354 326h-4V292h26v16h-18v18Z" fill={g("red")} /><Ball x={412} y={336} h="pink" d={.6} />
      {/* steps up to a booked meeting */}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={676 + i * 28} y={310 - i * 34} width="30" height={70 + i * 34} rx="7" fill={g(i % 2 ? "orange" : "cream")} />)}
      <Chat x={790} y={96} s={.8} />
      <g className="bob" style={{ animationDelay: "1s" }}><Envelope x={120} y={104} /></g>
      <Ball x={490} y={126} h="yellow" d={.2} /><Ball x={764} y={154} r={12} h="orange" d={.9} /><Ball x={738} y={236} h="yellow" d={.4} /><Ball x={692} y={298} h="purple" d={1.1} /><Ball x={596} y={268} h="blue" d={.7} /><Ball x={308} y={326} h="yellow" bob={false} /><Ball x={548} y={350} h="orange" bob={false} />
    </svg>
  );
}

export type Scene = "leads" | "talk" | "write" | "story";
/** The beige studio panel inside each feature card. */
export function FeatureScene({ scene }: { scene: Scene }) {
  return (
    <svg className="art" viewBox="0 0 430 560" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="430" height="560" fill="url(#clay-floor)" /><rect y="330" width="430" height="230" fill="#d9ccb4" opacity=".7" />
      <Shadow x={212} y={468} w={140} />
      {scene === "leads" && <>
        <Tube d="M262 322 L440 372" h="cream" w={28} />
        <Lens x={180} y={260} h="blue" />
        <g transform="translate(180 420)"><rect x="-110" y="-12" width="220" height="24" rx="12" fill={g("blue")} transform="rotate(14)" /><rect x="-90" y="-12" width="180" height="24" rx="12" fill={g("blue")} transform="rotate(-24)" /><circle r="14" fill={g("teal")} /></g>
        <Ball x={340} y={320} r={20} h="pink" /><Ball x={100} y={180} r={14} h="orange" d={.5} />
      </>}
      {scene === "talk" && <>
        <Tube d="M-10 420 C90 420 140 470 215 460" h="cream" w={28} />
        <rect x="112" y="330" width="200" height="120" rx="26" fill={g("cream")} /><rect x="140" y="355" width="144" height="70" rx="18" fill="#3a2418" /><Ball x={184} y={390} r={17} h="blue" /><Ball x={240} y={390} r={17} h="red" d={.4} />
        <Chat x={150} y={190} s={1.35} /><g className="bob"><Envelope x={300} y={240} /></g><Ball x={84} y={260} r={20} h="orange" d={.8} />
      </>}
      {scene === "write" && <>
        <Tube d="M-10 200 C160 200 100 330 250 330 S360 430 450 420" h="cream" w={30} />
        <g className="bob"><Sheet x={176} y={160} /></g>
        <g transform="rotate(36 130 390)"><rect x="112" y="300" width="36" height="150" rx="12" fill={g("lime")} /><path d="M112 448H148L130 490Z" fill="#f0c9a0" /><rect x="112" y="282" width="36" height="32" rx="14" fill={g("red")} /></g>
        <Ball x={300} y={302} r={18} h="yellow" d={.3} /><Ball x={70} y={180} r={16} h="green" d={.7} />
      </>}
      {scene === "story" && <>
        <Tube d="M-10 110 L170 190" h="cream" w={26} />
        <path d="M150 460 215 330 280 460Z" fill={g("pink")} />
        <g transform="rotate(-9 215 330)">
          <rect x="60" y="318" width="310" height="24" rx="12" fill={g("pink")} />
          <g className="bob"><rect x="70" y="246" width="76" height="72" rx="16" fill={g("pink")} /><path d="M86 300 104 272 116 290 124 280 132 300Z" fill="#fff" /></g>
          <g className="bob" style={{ animationDelay: ".6s" }}><rect x="290" y="246" width="76" height="72" rx="16" fill={g("pink")} /><path d="M314 266 346 282 314 298Z" fill="#fff" /></g>
        </g>
        <Ball x={196} y={214} r={22} h="blue" d={.2} />
      </>}
    </svg>
  );
}

export function AuditScene() {
  return (
    <svg className="art" viewBox="0 0 860 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="860" height="420" fill="url(#clay-floor)" /><rect y="240" width="860" height="180" fill="#d9ccb4" opacity=".7" />
      <Tube d="M-10 330 C120 330 130 210 230 220 S260 370 380 360 440 170 540 200 570 340 680 330 780 220 880 240" h="cream" w={22} />
      <Shadow x={425} y={352} w={95} />
      <rect x="355" y="190" width="140" height="150" rx="30" fill={g("cream")} /><rect x="375" y="212" width="100" height="64" rx="18" fill="#3a2418" /><Ball x={405} y={244} r={12} h="red" /><Ball x={447} y={244} r={12} h="red" d={.3} /><rect x="392" y="296" width="66" height="14" rx="7" fill={g("orange")} />
      <ellipse cx="425" cy="152" rx="56" ry="24" fill={g("orange")} /><rect x="413" y="160" width="24" height="34" rx="8" fill={g("orange")} /><Ball x={425} y={134} r={14} h="orange" />
      <Lens x={150} y={270} h="blue" />
      <rect className="bob" x="590" y="270" width="90" height="62" rx="20" fill={g("lime")} />
      <g transform="translate(720 230)"><rect width="84" height="68" rx="16" fill={g("purple")} /><path d="M20 36 36 50 64 20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></g>
      <Ball x={262} y={266} r={14} h="blue" d={.5} /><Ball x={545} y={182} r={14} h="pink" d={.9} />
    </svg>
  );
}

/** A field of coloured balls; positions are computed from whole numbers, so server and browser draw the same thing. */
export function BallPit({ scenery = false }: { scenery?: boolean }) {
  const hues: Hue[] = ["red", "orange", "yellow", "lime", "teal", "blue", "purple", "pink", "cream"];
  const balls = [];
  const top = scenery ? 250 : 0, bottom = scenery ? 450 : 620;
  for (let row = 0, y = top; y < bottom; row++, y += 17) for (let i = 0; i < 49; i++) {
    const n = row * 49 + i;
    const x = i * 22 + (row % 2) * 11 + ((n * 37) % 9) - 4;
    const lift = scenery ? Math.round(((x - 512) * (x - 512) * 110) / 262144) : 0;
    balls.push(<circle key={n} cx={x} cy={y + lift + ((n * 53) % 7)} r={12} fill={g(hues[(n * 7 + row * 3) % hues.length])} />);
  }
  return (
    <svg className="art" viewBox={`0 0 1024 ${scenery ? 430 : 600}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      {scenery && <>
        <path d="M0 110 Q200 10 420 100 T840 90 T1024 80 V430 H0Z" fill="#54a986" /><path d="M0 190 Q300 110 620 185 T1024 160 V430 H0Z" fill="#2f8a63" />
        {[[30, 80, 1], [62, 90, 1.3], [180, 140, .8], [930, 110, 1], [962, 190, 1.8], [868, 150, .9]].map(([x, y, s]) => <Tree key={x} x={x} y={y} s={s} />)}
        <Tube d="M130 140 C70 185 330 170 270 215 S330 260 345 270" h="blue" w={20} />
        <path d="M452 275v-38a60 60 0 0 1 120 0v38Z" fill={g("blue")} /><path d="M474 275v-36a38 38 0 0 1 76 0v36Z" fill={g("green")} /><path d="M494 275v-32a18 18 0 0 1 36 0v32Z" fill={g("yellow")} />
      </>}
      {balls}
    </svg>
  );
}
