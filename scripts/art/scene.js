/* The 3D scenes of the home page, ray-marched in WebGL. Positions are written in "picture units":
   x/y are where the object appears on a W x H picture, z is depth (positive = nearer). Run scripts/art/render.mjs to redraw. */
const C = { red: "#e0383c", orange: "#ee7411", yellow: "#f5bc27", lime: "#93b83e", green: "#24915c", teal: "#15939b", blue: "#1f86d0", navy: "#2b62d9", purple: "#8657e8", pink: "#e255a6", cream: "#eadcc0", white: "#f4efe4", pine: "#175c48", wood: "#d9a879", dark: "#35241c", grey: "#d8d2c4" };
const hex = (c) => { const n = parseInt((C[c] || c).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };
const f = (v) => (+v).toFixed(4);
const v3 = (a) => `vec3(${a.map(f).join(",")})`;

/* Every shape knows its GLSL distance and a bounding sphere. */
const sphere = (p, r, col) => ({ col, c: p, br: r, sdf: `length(p-${v3(p)})-${f(r)}` });
const capsule = (a, b, r, col) => ({ col, c: mid(a, b), br: dist(a, b) / 2 + r, sdf: `cap(p,${v3(a)},${v3(b)},${f(r)})` });
const cone = (a, b, ra, rb, col) => ({ col, c: mid(a, b), br: dist(a, b) / 2 + Math.max(ra, rb) + 4, sdf: `cone(p,${v3(a)},${v3(b)},${f(ra)},${f(rb)})` });
const box = (c, half, rad, col, rz = 0, ry = 0) => ({ col, c, br: Math.hypot(...half) + 2, sdf: `rbox(rot(p-${v3(c)},${f(rz)},${f(ry)}),${v3(half)},${f(rad)})` });
const torus = (c, R, r, col, rz = 0, ry = 0) => ({ col, c, br: R + r, sdf: `torus(rot(p-${v3(c)},${f(rz)},${f(ry)}),${f(R)},${f(r)})` });
const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const ring = (c, R, r, col) => ({ col, c, br: R + r, sdf: `torus((p-${v3(c)}).xzy,${f(R)},${f(r)})` }); // lying flat

/* A smooth tube through points (Catmull-Rom), as a chain of capsules. */
function tube(pts, r, col, steps = 6) {
  const out = [], at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < steps; s++) {
    const P = (t) => [0, 1, 2].map((k) => { const [a, b, c, d] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); });
    out.push(capsule(P(s / steps), P((s + 1) / steps), r, col));
  }
  return out;
}

function makeScene(name) {
  const W = { hero: 1024, audit: 860, pit: 1024, balls: 1024 }[name] || 430;
  const H = { hero: 500, audit: 420, pit: 430, balls: 600 }[name] || 560;
  // picture coordinates (x right, y down) to world (x right, y up)
  const P = (x, y, z = 0) => [x - W / 2, H / 2 - y, z];
  const groups = [];
  const add = (...shapes) => groups.push(shapes.flat());
  const ball = (x, y, z, r, col) => add(sphere(P(x, y, z), r, col));
  const tree = (x, y, z, s) => add(
    capsule(P(x, y, z), P(x, y - 14 * s, z), 4 * s, "wood"),
    cone(P(x, y - 10 * s, z), P(x, y - 36 * s, z), 17 * s, 5 * s, "pine"),
    cone(P(x, y - 26 * s, z), P(x, y - 50 * s, z), 14 * s, 4 * s, "pine"),
    cone(P(x, y - 41 * s, z), P(x, y - 66 * s, z), 10 * s, 1.5 * s, "pine"));
  const lens = (x, y, z, R, col, handle) => add(
    torus(P(x, y, z), R, R * 0.14, col),
    sphere(P(x, y + 2, z - R * 0.1), R * 0.4, "red"),
    cone(P(x, y + R, z), P(x, y + R + handle, z), R * 0.13, R * 0.18, col));
  const envelope = (x, y, z, s, rz = 0) => {
    const c = P(x, y, z), k = Math.cos(rz), n = Math.sin(rz), at = (dx, dy, dz) => [c[0] + dx * k * s - dy * n * s, c[1] + dx * n * s + dy * k * s, c[2] + dz * s];
    add(box(c, [32 * s, 21 * s, 8 * s], 6 * s, "cream", rz), capsule(at(-26, 15, 10), at(0, -3, 10), 3.6 * s, "red"), capsule(at(0, -3, 10), at(26, 15, 10), 3.6 * s, "red"));
  };
  const chat = (x, y, z, s) => add(
    box(P(x, y, z), [44 * s, 31 * s, 15 * s], 22 * s, "green"),
    cone(P(x - 22 * s, y + 20 * s, z), P(x - 36 * s, y + 46 * s, z), 12 * s, 2 * s, "green"),
    ...[-19, 0, 19].map((d) => sphere(P(x + d * s, y, z + 16 * s), 6 * s, "white")));
  const robot = (x, y, z, s) => {
    add(box(P(x, y, z), [70 * s, 70 * s, 45 * s], 22 * s, "cream"), box(P(x, y - 14 * s, z + 40 * s), [52 * s, 34 * s, 10 * s], 14 * s, "dark"));
    add(sphere(P(x - 20 * s, y - 14 * s, z + 50 * s), 12 * s, "red"), sphere(P(x + 20 * s, y - 14 * s, z + 50 * s), 12 * s, "blue"), box(P(x, y + 40 * s, z + 46 * s), [30 * s, 6 * s, 4 * s], 3 * s, "orange"));
    add(capsule(P(x, y - 70 * s, z), P(x, y - 94 * s, z), 9 * s, "orange"), cone(P(x, y - 94 * s, z), P(x + 8 * s, y - 112 * s, z + 14 * s), 16 * s, 46 * s, "orange"), sphere(P(x + 14 * s, y - 126 * s, z + 24 * s), 12 * s, "orange"));
  };
  const rail = (pts, r = 11) => add(tube(pts.map(([x, y, z = 0]) => P(x, y, z)), r, "grey", 7));
  let env = "studio", floor = 0;

  if (name === "hero") {
    env = "meadow"; floor = 380;
    for (const [x, y, z, s] of [[52, 214, -150, 1], [80, 220, -130, 1.35], [112, 282, -60, 1.3], [152, 290, -50, 1], [870, 226, -140, 0.95], [915, 262, -70, 1.6], [950, 192, -160, 0.9], [974, 268, -90, 1.1]]) tree(x, y, z, s);
    // pencil on a stand
    add(tube([P(196, 372, 30), P(216, 272, 20)], 11, "teal", 2), tube([P(284, 372, 30), P(264, 272, 20)], 11, "teal", 2), capsule(P(212, 274, 20), P(268, 274, 20), 9, "teal"), box(P(240, 372, 30), [62, 8, 26], 6, "teal"));
    add(capsule(P(252, 214, 36), P(230, 308, 36), 15, "navy"), cone(P(230, 312, 36), P(221, 346, 36), 14, 2, "wood"), capsule(P(255, 200, 36), P(258, 188, 36), 15, "red"), capsule(P(253, 208, 36), P(254.5, 203, 36), 17, "grey"));
    // funnel of leads with its chute
    add(cone(P(390, 112, -10), P(390, 166, -10), 68, 17, "white"), capsule(P(390, 166, -10), P(390, 204, -10), 15, "white"), ring(P(390, 112, -10), 66, 7, "white"));
    for (const [x, y, z, r, c] of [[352, 100, 4, 17, "red"], [378, 90, -14, 18, "blue"], [405, 98, 8, 17, "purple"], [428, 103, -12, 15, "orange"], [386, 106, 20, 14, "pink"]]) ball(x, y, z, r, c);
    add(capsule(P(294, 196, -40), P(462, 144, -40), 14, "orange"), capsule(P(296, 208, -28), P(460, 158, -28), 7, "orange"));
    add(box(P(392, 236, 20), [13, 13, 13], 4, "orange", 0.35, 0.6));
    // twisting pipe
    add(tube([P(524, 112, -30), P(548, 180, -20), P(610, 188, 10), P(668, 160, 0), P(668, 112, -20), P(628, 98, -30), P(608, 136, 0), P(622, 190, 30), P(680, 214, 20), P(742, 172, -10)], 17, "blue", 7));
    add(capsule(P(523, 110, -30), P(527, 124, -28), 22, "navy"), capsule(P(742, 172, -10), P(731, 183, -7), 22, "navy"));
    // seesaw rope, windmill, lens
    add(capsule(P(352, 240, 6), P(602, 304, 6), 13, "lime"), capsule(P(354, 253, 14), P(600, 316, 14), 8, "lime"));
    add(capsule(P(547, 190, -46), P(547, 318, -46), 6, "teal"), box(P(547, 320, -46), [18, 6, 18], 4, "teal"));
    lens(486, 258, 34, 44, "cream", 66);
    // mailbox
    add(box(P(396, 340, 30), [50, 30, 27], 25, "blue"), box(P(345, 340, 30), [5, 24, 23], 10, "navy"), capsule(P(398, 368, 30), P(398, 392, 30), 8, "blue"), capsule(P(356, 330, 60), P(356, 296, 60), 4, "red"), box(P(367, 300, 60), [13, 8, 3], 2, "red"));
    // steps up to a booked meeting
    for (let i = 0; i < 5; i++) add(box(P(684 + i * 29, 375 - (i * 36 + 56) / 2, -4 - i * 8), [14, (i * 36 + 56) / 2, 22], 4, i < 2 ? "orange" : i < 3 ? "#eaa04a" : "cream"));
    chat(824, 122, -20, 0.78); envelope(148, 126, -40, 1, 0.18);
    ball(308, 328, 60, 13, "yellow"); ball(550, 352, 60, 14, "orange"); ball(692, 294, 24, 13, "purple");
  }
  if (name === "leads") {
    floor = 455;
    lens(186, 244, 20, 68, "blue", 108);
    add(box(P(188, 440, 30), [105, 13, 24], 10, "navy", 0.1, 0.5), box(P(188, 440, 30), [100, 13, 24], 10, "navy", -0.2, -0.75), sphere(P(188, 424, 30), 16, "teal"));
    rail([[258, 312, -30], [330, 340, 0], [460, 378, 30]], 17);
    ball(330, 326, 0, 24, "pink"); ball(92, 190, -40, 17, "orange"); ball(360, 170, -90, 13, "yellow"); ball(92, 436, 70, 20, "red");
  }
  if (name === "talk") {
    floor = 470;
    rail([[-30, 420, 0], [70, 425, 20], [140, 466, 50], [240, 462, 70], [330, 440, 30], [460, 446, 0]], 15);
    add(box(P(214, 380, -10), [104, 68, 55], 30, "cream"), box(P(214, 378, 40), [74, 40, 12], 18, "dark"), sphere(P(188, 378, 54), 18, "blue"), sphere(P(240, 378, 54), 18, "red"));
    chat(196, 222, 10, 1.45); envelope(322, 262, 40, 1.15, -0.22);
    ball(82, 270, 20, 25, "orange"); ball(340, 160, -60, 14, "purple"); ball(360, 436, 70, 18, "yellow");
  }
  if (name === "write") {
    floor = 462;
    rail([[-30, 205, -30], [90, 215, -20], [130, 300, 0], [220, 335, 20], [300, 340, 10], [360, 420, 30], [460, 425, 0]], 16);
    add(box(P(236, 216, -10), [62, 78, 12], 14, "cream", 0.1, -0.35), box(P(232, 184, 4), [42, 22, 6], 8, "teal", 0.1, -0.35), box(P(235, 228, 6), [42, 5, 4], 3, "grey", 0.1, -0.35), box(P(237, 248, 6), [42, 5, 4], 3, "grey", 0.1, -0.35), box(P(228, 268, 8), [28, 5, 4], 3, "grey", 0.1, -0.35));
    add(capsule(P(184, 330, 70), P(108, 440, 90), 24, "lime"), cone(P(96, 458, 92), P(72, 492, 98), 22, 3, "wood"), capsule(P(194, 316, 68), P(206, 298, 66), 24, "red"), capsule(P(186, 327, 70), P(190, 321, 69), 27, "grey"));
    ball(310, 310, 20, 23, "yellow"); ball(66, 176, -20, 19, "green"); ball(352, 130, -70, 13, "pink"); ball(330, 452, 80, 18, "blue");
  }
  if (name === "story") {
    floor = 468;
    add(cone(P(215, 462, 0), P(215, 340, 0), 70, 16, "pink"));
    add(box(P(215, 330, 0), [165, 13, 30], 10, "pink", 0.16), sphere(P(215, 330, 34), 14, "purple"));
    add(box(P(92, 258, 0), [42, 40, 36], 13, "pink", 0.16, 0.45), box(P(98, 256, 36), [22, 20, 6], 7, "white", 0.16, 0.45));
    add(box(P(336, 328, 0), [42, 40, 36], 13, "pink", 0.16, -0.45), cone(P(322, 326, 40), P(354, 330, 40), 19, 1, "white"));
    rail([[-30, 100, -20], [60, 130, -10], [170, 182, 0]], 15);
    ball(198, 206, 0, 27, "blue"); ball(356, 160, -60, 17, "orange"); ball(72, 440, 60, 22, "yellow"); ball(376, 452, 50, 15, "teal");
  }
  if (name === "audit") {
    floor = 372;
    rail([[-40, 330, 20], [90, 325, 40], [140, 225, -30], [235, 222, -40], [285, 345, 20], [385, 362, 80], [450, 190, -90], [545, 205, -80], [585, 335, 20], [690, 330, 50], [770, 222, -20], [900, 245, 0]], 11);
    robot(425, 284, 10, 0.98);
    lens(150, 262, 60, 46, "blue", 54);
    add(box(P(636, 320, 40), [46, 32, 34], 18, "lime"), capsule(P(636, 290, 40), P(636, 268, 40), 7, "lime"), sphere(P(636, 262, 40), 11, "yellow"));
    add(box(P(755, 318, 30), [42, 34, 30], 12, "purple", 0, -0.4), capsule(P(736, 318, 66), P(750, 332, 66), 6, "white"), capsule(P(750, 332, 66), P(778, 304, 66), 6, "white"));
    ball(262, 348, 80, 17, "blue"); ball(545, 186, -70, 16, "pink"); ball(505, 362, 90, 13, "orange");
  }
  if (name === "pit") {
    env = "pit"; floor = 300;
    for (const [x, y, z, s] of [[34, 150, -80, 1.2], [70, 162, -60, 1.6], [190, 172, -170, 0.9], [928, 170, -100, 1.2], [968, 232, -30, 2], [862, 196, -120, 1], [110, 180, -130, 1]]) tree(x, y, z, s);
    add(tube([P(150, 168, -150), P(100, 196, -110), P(190, 212, -90), P(300, 222, -60), P(268, 258, -10), P(318, 286, 40), P(350, 322, 70)], 13, "blue", 8), torus(P(150, 163, -150), 18, 7, "navy", 0.2, 0));
    add(torus(P(512, 306, 20), 56, 19, "blue"), torus(P(512, 306, 20), 34, 9, "green"), torus(P(512, 306, 20), 17, 8, "yellow"));
    ball(712, 236, -60, 11, "orange"); ball(748, 232, -70, 10, "blue"); ball(775, 246, -40, 11, "yellow");
  }
  if (name === "balls") { env = "balls"; floor = 600; }
  return { W, H, floor, env, groups };
}

function fragment(s) {
  const map = s.groups.map((g) => {
    const lo = [0, 1, 2].map((k) => Math.min(...g.map((o) => o.c[k] - o.br))), hi = [0, 1, 2].map((k) => Math.max(...g.map((o) => o.c[k] + o.br)));
    const c = mid(lo, hi), br = Math.max(...g.map((o) => dist(c, o.c) + o.br));
    return `b=length(p-${v3(c)})-${f(br)}; if(b<h.x){\n${g.map((o) => `h=U(h,${o.sdf},${v3(hex(o.col))});`).join("\n")}\n}`;
  }).join("\n");
  const fy = f(s.H / 2 - s.floor);
  return `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; out vec4 o;
const float W=${f(s.W)}, H=${f(s.H)};
vec3 gc;
float hash(vec2 p){uvec2 q=uvec2(ivec2(floor(p*16.+.5))+100000);uint n=(q.x*1597334677u)^(q.y*3812015801u);n*=1597334677u;return float(n>>8)/16777215.;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){return (noise(p.xy)+noise(p.yz+17.3)+noise(p.zx+41.7))/3.;}
vec3 rot(vec3 p,float z,float y){float c=cos(z),s=sin(z);p.xy=mat2(c,-s,s,c)*p.xy;c=cos(y);s=sin(y);p.xz=mat2(c,-s,s,c)*p.xz;return p;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float torus(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb){
  float rr=2.5, rba=(rb-ra), baba=dot(b-a,b-a), papa=dot(p-a,p-a), paba=dot(p-a,b-a)/baba;
  float x=sqrt(max(papa-paba*paba*baba,0.)), cax=max(0.,x-((paba<0.5)?ra:rb)+rr), cay=abs(paba-0.5)-0.5, k=rba*rba+baba;
  float f=clamp((rba*(x-ra)+paba*baba)/k,0.,1.), cbx=x-ra-f*rba+rr, cby=paba-f;
  float sg=(cbx<0.&&cay<0.)?-1.:1.; return sg*sqrt(min(cax*cax+cay*cay*baba,cbx*cbx+cby*cby*baba))-rr;}
struct Hit{float x; vec3 c;};
Hit U(Hit h,float d,vec3 c){ if(d<h.x){h.x=d;h.c=c;} return h; }
vec3 palette(float k){ int i=int(k*8.999);
  vec3 c[9]=vec3[9](${["red", "orange", "yellow", "lime", "teal", "navy", "purple", "pink", "cream"].map((n) => v3(hex(n))).join(",")}); return c[i]; }
float ground(vec2 q){ // height of the land at (x, depth)
  ${s.env === "meadow" ? `float back=clamp(-q.y/520.,0.,1.);
  return ${fy} + back*190. + sin(q.x*.0085+1.3)*52.*smoothstep(.12,.7,back) + sin(q.x*.019-q.y*.01)*9.*back;`
    : s.env === "pit" ? `float back=clamp(-q.y/420.,0.,1.); float side=pow(abs(q.x)/512.,2.);
  return ${fy}-60. + back*150. + side*70. + sin(q.x*.011+.6)*30.*back;` : `return ${fy};`}
}
Hit map(vec3 p){
  Hit h; h.x=1e5; h.c=vec3(0); float b;
  ${s.env === "balls" || s.env === "pit" ? `{ // a field of jumbled balls; outside their layer the ray may take long steps, inside it short ones
    float slab=${s.env === "balls" ? "abs(p.z-9.)-27." : `max(p.y-(${fy}-10.+pow(abs(p.x)/512.,2.)*62.), max(-30.-p.z, p.z-260.))`};
    if(slab>1.) h.x=min(h.x,slab); else {
    float cell=${s.env === "balls" ? "24." : "26."}; vec2 q=${s.env === "balls" ? "p.xy" : "p.xz"}; vec2 id=floor(q/cell); float near=6.; vec3 tone=vec3(0);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 k=id+vec2(i,j); vec2 jit=vec2(hash(k),hash(k+7.1))-.5; vec2 c=(k+.5+jit*.5)*cell;
      ${s.env === "balls" ? `vec3 ctr=vec3(c,hash(k+3.3)*18.);` : `if(c.y<-10.||c.y>230.) continue; float side=pow(abs(c.x)/512.,2.); vec3 ctr=vec3(c.x, ${fy}-44.+side*62.+hash(k+3.3)*14.-c.y*.12, c.y);`}
      float d=length(p-ctr)-15.5; if(d<near){near=d; tone=palette(hash(k+11.7));} }
    if(near<h.x){ h.x=near; h.c=tone; } } }` : ""}
  ${s.env === "balls" ? "" : `h=U(h,(p.y-ground(p.xz))*.82, ${s.env === "studio" ? "vec3(-1)" : "vec3(-2)"});`}
  ${map}
  return h;
}
vec3 normal(vec3 p){const vec2 k=vec2(1,-1);const float e=.6;
  return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shadow(vec3 ro,vec3 rd){float r=1.,t=3.;for(int i=0;i<48;i++){float d=map(ro+rd*t).x;r=min(r,7.*d/t);t+=clamp(d,4.,30.);if(r<.01||t>520.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=5;i++){float h=float(i)*6.;o+=max(h-map(p+n*h).x,0.)*s;s*=.68;}return clamp(1.-o*.038,0.,1.);}
vec3 srgb(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 backdrop(vec2 uv){ // uv in picture units, y down
  ${s.env === "meadow" || s.env === "pit" ? `vec3 sky=mix(vec3(.052,.45,.62),vec3(.52,.79,.83),clamp(uv.y/230.,0.,1.));
  float cl=noise(uv*vec2(.011,.026))*.6+noise(uv*vec2(.031,.06))*.3+noise(uv*.12)*.1;
  sky=mix(sky,vec3(.86,.91,.92),smoothstep(.5,.78,cl)*.85);
  float hill=${s.env === "pit" ? "118." : "178."}+sin(uv.x*.0098+2.2)*46.+sin(uv.x*.023)*9.;
  vec3 far=mix(vec3(.14,.42,.33),vec3(.055,.27,.18),clamp((uv.y-hill)/120.,0.,1.))*(.92+.16*noise(uv*.7));
  ${s.env === "pit" ? "vec3 page=vec3(1.); float a=smoothstep(-1.,1.,uv.y-hill); return mix(page,far,a);" : "return mix(sky,far,smoothstep(-1.,1.,uv.y-hill));"}`
    : s.env === "balls" ? "return vec3(.2,.1,.15);" : "return vec3(.82,.73,.59);"}
}
vec3 shade(vec2 frag){
  vec2 px=frag/res*vec2(W,H); vec2 uv=vec2(px.x,H-px.y);
  vec3 eye=vec3(0, ${s.env === "balls" ? "0." : s.env === "studio" ? "260." : "210."}, 2100.);
  vec3 tgt=vec3(px.x-W*.5, px.y-H*.5, 0.); vec3 rd=normalize(tgt-eye);
  float t=${s.env === "balls" ? "2040." : "1500."}; Hit h; bool hit=false;
  for(int i=0;i<320;i++){vec3 p=eye+rd*t; h=map(p); if(h.x<.25){hit=true;break;} t+=h.x*.92; if(t>2900.)break;}
  if(!hit) return srgb(backdrop(uv));
  vec3 p=eye+rd*t, n=normal(p); vec3 alb=h.c; bool land=alb.x<-1.5, studio=alb.x<0.&&!land;
  if(land){ float g=noise(p.xz*.55)*.55+noise(p.xz*.19)*.45; alb=mix(vec3(.012,.135,.078),vec3(.075,.33,.15),g);
    alb=mix(alb,vec3(.004,.105,.07),smoothstep(-20.,150.,p.z)); alb*=.78+.44*hash(floor(p.xz*.9)); }
  else if(studio){ alb=vec3(.76,.66,.5)*(.93+.14*noise(p.xz*.8)); }
  else { float bump=${s.env === "balls" ? "0." : "1."}; n=normalize(n+bump*.16*(vec3(n3(p*.11),n3(p*.11+9.),n3(p*.11+23.))-.5)+bump*.05*(vec3(n3(p*.5),n3(p*.5+5.),n3(p*.5+31.))-.5)); alb*=1.-bump*(.06-.12*n3(p*.3)); }
  vec3 L=normalize(vec3(-.55,.78,.52));
  float dif=clamp(dot(n,L),0.,1.), sh=shadow(p+n*1.5,L), oc=ao(p,n);
  float wrap=clamp(dot(n,L)*.5+.5,0.,1.), amb=.5+.5*n.y;
  vec3 lin=vec3(1.5,1.33,1.12)*dif*mix(.28,1.,sh) + vec3(.34,.42,.55)*(.55+.45*amb)*oc + vec3(.2,.16,.12)*wrap*oc + vec3(.22,.14,.08)*clamp(-n.y,0.,1.)*oc;
  vec3 col=alb*lin;
  float spec=pow(clamp(dot(reflect(rd,n),L),0.,1.),14.); col+=spec*sh*(studio||land?0.:.16);
  col+=pow(1.-clamp(dot(n,-rd),0.,1.),3.)*.07*oc*(studio||land?0.:1.);
  if(studio){ float fade=smoothstep(-60.,-420.,p.z); col=mix(col,vec3(.83,.74,.6),fade); }
  if(land && ${s.env === "meadow" ? "true" : "false"}){ col=mix(col,backdrop(uv),smoothstep(-330.,-520.,p.z)); col=mix(col,vec3(.001,.11,.058),smoothstep(392.,498.,uv.y)); }
  col=col/(1.+col*.12)*1.08;
  return srgb(col);
}
void main(){
  vec3 c=(shade(gl_FragCoord.xy+vec2(-.25,-.25))+shade(gl_FragCoord.xy+vec2(.25,.25)))*.5;
  c+=(hash(gl_FragCoord.xy)-.5)*${s.env === "meadow" ? ".075" : ".055"};
  ${s.env === "meadow" ? "c=mix(c,vec3(3.,93.,68.)/255.,smoothstep(455.,500.,H-gl_FragCoord.y/res.y*H));" : ""}
  o=vec4(c,1);
}`;
}

/* Draw one scene in horizontal strips (so the graphics driver never times out) and return it as a WebP data URL. */
window.render = async (name, scale = 2) => {
  const s = makeScene(name), cv = document.createElement("canvas");
  cv.width = s.W * scale; cv.height = s.H * scale;
  const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fragment(s)));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(gl.getUniformLocation(pr, "res"), cv.width, cv.height);
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < cv.height; y += 40) { gl.scissor(0, y, cv.width, 40); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); await new Promise((r) => setTimeout(r, 0)); }
  return cv.toDataURL("image/webp", 0.86);
};
