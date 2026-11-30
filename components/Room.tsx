"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const ROUTES = ["/", "/about", "/pricing"];
const SW = 2800;
function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
type Note = { text: string; x: number; y: number };
const G: number[][] = [[300, 380, -5, 38], [1300, 520, -22, 46], [1900, 430, -33, 54]];
const WHISPERS = ["The key sleeps in the wardrobe.", "The gate leads home. It only needs the key.", "Press the camera. We hate being photographed."];
const GHOST = "M0 70Q0 0 35 0Q70 0 70 70L58 58L47 70L35 58L23 70L12 58Z";
const BOOKS = ["#6a2230", "#2f4a3a", "#5a4a2a", "#2a3a5a", "#4a2a4a"];

export default function Room() {
  const path = usePathname() || "/";
  const best = ROUTES.map((r) => [r, lev(path.toLowerCase(), r)] as const).sort((a, b) => a[1] - b[1])[0];
  const maybe = best[1] <= 3 && best[0] !== "/" ? best[0] : null;
  const [light, setLight] = useState(false), [cur, setCur] = useState([false, false]);
  const [ward, setWard] = useState(false), [key, setKey] = useState(false), [gate, setGate] = useState(false), [book, setBook] = useState(false);
  const [flash, setFlash] = useState(0), [sound, setSound] = useState(false), [form, setForm] = useState(false), [text, setText] = useState("");
  const [msg, setMsg] = useState("Move the mouse (or drag) to look around the big room. Everything can be touched.");
  const [data, setData] = useState<{ notes: Note[]; visits: number }>({ notes: [], visits: 0 });
  const [vb, setVb] = useState({ x: 600, w: 1600 }), [anim, setAnim] = useState(false);
  const [ghostsShow, setGhostsShow] = useState(false), [vis, setVis] = useState(-1), [heard, setHeard] = useState<number[]>([]), [say, setSay] = useState("");
  const root = useRef<HTMLDivElement>(null), audio = useRef<AudioContext | null>(null);

  const load = (count: boolean) => fetch(`/api/room?path=${encodeURIComponent(path)}&visit=${count ? 1 : 0}`).then((r) => r.json()).then(setData).catch(() => {});
  useEffect(() => { load(true); }, [path]); // eslint-disable-line
  useEffect(() => {
    const width = () => Math.min(SW, (900 * innerWidth) / innerHeight);
    const move = (e: PointerEvent) => {
      const r = root.current; if (!r) return;
      r.style.setProperty("--mx", e.clientX + "px"); r.style.setProperty("--my", e.clientY + "px");
      const w = width(), x = (SW - w) * (e.clientX / innerWidth);
      setVb((v) => (v.x === x && v.w === w ? v : { x, w }));
      const cl = (n: number) => Math.max(-5, Math.min(5, n));
      r.style.setProperty("--ex", String(cl((e.clientX - ((380 - x) * innerWidth) / w) / 80)));
      r.style.setProperty("--ey", String(cl((e.clientY - (190 * innerHeight) / 900) / 80)));
    };
    const size = () => { const w = width(); setVb((v) => ({ x: Math.min(v.x, SW - w), w })); };
    size(); setVb((v) => ({ ...v, x: (SW - width()) / 2 }));
    addEventListener("pointermove", move); addEventListener("resize", size);
    return () => { removeEventListener("pointermove", move); removeEventListener("resize", size); audio.current?.close(); };
  }, []);

  const b = (label: string, fn: () => void, wx?: number) => ({
    role: "button", tabIndex: 0, "aria-label": label, className: "hot", onClick: fn,
    onFocus: (e: React.FocusEvent) => { if (wx != null && e.currentTarget.matches(":focus-visible")) setVb((v) => ({ ...v, x: Math.min(SW - v.w, Math.max(0, wx - v.w / 2)) })); },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } },
  });
  const doFlash = () => { setFlash((f) => f + 1); setMsg("Flash! The photo shows shapes that were not there a second ago."); setGhostsShow(true); setTimeout(() => setGhostsShow(false), 1800); };
  const talk = (i: number) => {
    const h = heard.includes(i) ? heard : [...heard, i]; setHeard(h); setSay(WHISPERS[i]); setVis(i);
    setMsg(h.length === 3 ? "All three ghosts have spoken. They look relieved." : `The ghost whispers (${h.length}/3 heard).`);
    setTimeout(() => { setSay(""); setVis(-1); }, 3500);
  };
  const toggleLight = () => { setLight(!light); setMsg(light ? "Light off. The torch is all you have." : "The bulb buzzes on. The room is bigger than you thought."); };
  const clickGate = () => {
    if (gate) { location.assign("/"); return; }
    if (key) { setGate(true); setMsg("The padlock drops. The gate swings open. Walk through to go home."); } else setMsg("Padlocked. Something in this room must open it.");
  };
  const toggleSound = () => {
    if (audio.current) { audio.current.close(); audio.current = null; setSound(false); setMsg("The radio goes quiet."); return; }
    try {
      const a = new AudioContext(), g = a.createGain(); g.gain.value = 0.04; g.connect(a.destination);
      [55, 57.5].forEach((f) => { const o = a.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); });
      audio.current = a; setSound(true); setMsg("The radio hums. Nobody is broadcasting.");
    } catch {}
  };
  const post = async () => {
    const t = text.trim(); if (!t) return;
    const r = await fetch("/api/room", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path, text: t, x: Math.random(), y: Math.random() }) }).catch(() => null);
    setMsg(r?.ok ? "Your note is pinned to the wall for the next lost person." : "The pin would not hold. Try again in a few seconds.");
    setText(""); setForm(false); if (r?.ok) load(false);
  };

  const Win = (x: number, i: number) => {
    const o = cur[i], w = o ? 26 : 72;
    return (
      <g>
        <g {...b(o ? "Close curtains" : "Open curtains", () => { setCur((c) => c.map((v, k) => (k === i ? !v : v))); setMsg(o ? "Curtains drawn." : "Moonlight. Outside is just more 404."); }, x + 70)}>
          <rect x={x} y="190" width="140" height="210" fill="url(#sky)"/><circle cx={x + 98} cy="250" r="22" fill="#efe6c8"/>
          {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={x + 18 + k * 27} cy={212 + ((k * 37) % 70)} r="1.6" fill="#fff"/>)}
          <path d={`M${x} 295H${x + 140}M${x + 70} 190V400`} stroke="#2a1a14" strokeWidth="6"/>
          <rect x={x - 8} y="182" width="156" height="224" fill="none" stroke="#5a3d2c" strokeWidth="10"/>
          <rect x={x - 4} y="186" width={w} height="214" fill="url(#cur)"/><rect x={x + 144 - w} y="186" width={w} height="214" fill="url(#cur)"/>
          <rect x={x - 14} y="176" width="168" height="8" fill="#1a0f0b"/><rect x={x - 10} y="404" width="160" height="10" fill="#4b3226"/>
        </g>
        {o && <polygon pointerEvents="none" points={`${x},400 ${x + 140},400 ${x + 400},800 ${x + 40},880`} fill="url(#beam)"/>}
      </g>
    );
  };

  return (
    <div className={"room" + (anim ? " anim" : "")} ref={root}>
      <svg className="scene" viewBox={`${vb.x} 0 ${vb.w} 900`} preserveAspectRatio="xMidYMid slice" role="group" aria-label="A big dim old room with a fireplace, a portrait, a rocking chair, two windows, a bookshelf, an iron gate, a wardrobe, a table with a camera and a notebook, and a radio. Each object can be activated.">
        <defs>
          <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3438"/><stop offset="1" stopColor="#24161a"/></linearGradient>
          <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#33211a"/><stop offset="1" stopColor="#0c0605"/></linearGradient>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1328"/><stop offset="1" stopColor="#25395c"/></linearGradient>
          <linearGradient id="cur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6a2230"/><stop offset=".5" stopColor="#8a3040"/><stop offset="1" stopColor="#5a1c28"/></linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bcd0ff" stopOpacity=".3"/><stop offset="1" stopColor="#bcd0ff" stopOpacity="0"/></linearGradient>
          <linearGradient id="home" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd89a"/><stop offset="1" stopColor="#a8642a"/></linearGradient>
          <radialGradient id="bulb"><stop offset="0" stopColor="#ffe3a8" stopOpacity=".5"/><stop offset="1" stopColor="#ffe3a8" stopOpacity="0"/></radialGradient>
          <radialGradient id="firegl"><stop offset="0" stopColor="#ff8a2a" stopOpacity=".6"/><stop offset="1" stopColor="#ff8a2a" stopOpacity="0"/></radialGradient>
          <pattern id="pap" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="45" height="90" fill="#000" opacity=".1"/><path d="M67 30l8 15l-8 15l-8-15Z" fill="#f1e6d6" opacity=".05"/></pattern>
          <filter id="sh"><feGaussianBlur stdDeviation="10"/></filter>
          <filter id="nz"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
        </defs>
        <rect width={SW} height="900" fill="#0d0708"/>
        <rect width={SW} height="600" fill="url(#wl)"/><rect width={SW} height="600" fill="url(#pap)"/>
        <rect width={SW} height="50" fill="#1a0f12"/><path d="M0 50H2800" stroke="#4b3226" strokeWidth="6"/>
        <rect y="470" width={SW} height="130" fill="#2a1a14"/><path d="M0 470H2800M0 590H2800" stroke="#4b3226" strokeWidth="6"/>
        {Array.from({ length: 19 }, (_, i) => <rect key={i} x={20 + i * 150} y="488" width="120" height="86" fill="none" stroke="#4b3226" strokeWidth="3"/>)}
        <rect y="600" width={SW} height="300" fill="url(#fl)"/>
        <g stroke="#000" strokeOpacity=".5" strokeWidth="2">
          {Array.from({ length: 26 }, (_, i) => { const x = -500 + i * 200; return <line key={i} x1={x} y1="900" x2={1400 + (x - 1400) * 0.6} y2="600"/>; })}
          {[640, 690, 750, 830].map((y) => <line key={y} x1="0" y1={y} x2={SW} y2={y}/>)}
        </g>
        <ellipse cx="1400" cy="790" rx="540" ry="70" fill="#4a1a22" stroke="#c9a24a" strokeWidth="4" opacity=".85"/><ellipse cx="1400" cy="790" rx="470" ry="52" fill="none" stroke="#c9a24a" strokeWidth="2" opacity=".6"/>

        {/* fireplace, mantel candles */}
        <rect x="150" y="285" width="440" height="26" fill="#5a3d2c"/><rect x="190" y="311" width="360" height="289" fill="#3a2d2d"/><rect x="250" y="410" width="240" height="190" fill="#070203"/>
        {[0, 1, 2].map((k) => <path key={k} className="fire" d={`M${300 + k * 60} 600q-30-60 0-100q20 40 40 0q30 50 0 100z`} fill={k === 1 ? "#ffcf5a" : "#ff7a2a"}/>)}
        <circle className="flick" pointerEvents="none" cx="370" cy="540" r="340" fill="url(#firegl)"/>
        {[195, 540].map((x) => <g key={x}><rect x={x - 5} y="248" width="10" height="37" fill="#e8dcc0"/><ellipse className="flame" cx={x} cy="240" rx="5" ry="10" fill="#ff9d3c"/></g>)}
        {/* portrait with following eyes */}
        <g {...b("Portrait", () => setMsg("The portrait blinks. It does not like being looked at."), 380)}>
          <rect x="300" y="70" width="160" height="210" fill="#b08a3c" stroke="#5a431a" strokeWidth="6"/><rect x="312" y="82" width="136" height="186" fill="#1d1612"/>
          <ellipse cx="380" cy="175" rx="42" ry="56" fill="#cdb79a"/><path d="M335 130Q380 80 425 130L425 150Q380 120 335 150Z" fill="#2a1a14"/>
          <ellipse cx="364" cy="168" rx="9" ry="6" fill="#fff"/><ellipse cx="396" cy="168" rx="9" ry="6" fill="#fff"/>
          <circle className="pupil" cx="364" cy="168" r="3.5" fill="#111"/><circle className="pupil" cx="396" cy="168" r="3.5" fill="#111"/>
          <path d="M366 205Q380 212 394 205" stroke="#6b3a30" strokeWidth="3" fill="none"/><path d="M320 262Q380 220 440 262V268H320Z" fill="#3a2a40"/>
        </g>
        {/* rocking chair */}
        <ellipse cx="715" cy="625" rx="90" ry="12" fill="#000" opacity=".5" filter="url(#sh)"/>
        <g {...b("Rocking chair", () => setMsg("It was rocking before you got here."), 715)}>
          <g className="rock"><path d="M665 440L680 590M745 440L760 590M672 490H752M670 525H756" stroke="#2a1a12" strokeWidth="9" fill="none"/><rect x="660" y="560" width="110" height="14" fill="#3a2518"/><path d="M640 610Q715 650 790 610" stroke="#2a1a12" strokeWidth="8" fill="none"/></g>
        </g>
        {Win(820, 0)}
        <rect x="820" y="428" width="140" height="48" fill="#1a1012" stroke="#6b5a3a" strokeWidth="3"/>
        <text x="890" y="449" textAnchor="middle" fontSize="15" fill="#d9c79a">{data.visits || "…"} people got lost at</text>
        <text x="890" y="468" textAnchor="middle" fontSize="15" fill="#ff8f93">{path.slice(0, 16)}</text>
        {/* bookshelf with a special red book */}
        <ellipse cx="1165" cy="606" rx="120" ry="12" fill="#000" opacity=".5" filter="url(#sh)"/>
        <rect x="1060" y="200" width="210" height="400" fill="#2f1e16" stroke="#150c08" strokeWidth="6"/>
        {[0, 1, 2, 3].map((r) => <g key={r}><rect x="1068" y={208 + r * 98} width="194" height="92" fill="#120a07"/>{Array.from({ length: 9 }, (_, k) => <rect key={k} x={1074 + k * 21} y={222 + r * 98 + (k % 3) * 4} width="17" height={74 - (k % 3) * 4} fill={BOOKS[(k + r) % 5]}/>)}</g>)}
        <g {...b("Pull the red book", () => { setBook(!book); setMsg(book ? "You push the red book back." : "A scrap behind it: Ask the ghosts. They know the way."); }, 1165)} transform={book ? "translate(0 12)" : ""}><rect x="1158" y="320" width="17" height="74" fill="#e04050"/></g>

        {/* gate + clock */}
        <g transform="translate(675 0)">
          <g {...b(gate ? "Gate is open. Go home" : key ? "Unlock the gate" : "Locked iron gate", clickGate, 1400)}>
            <rect x="640" y="280" width="170" height="320" fill={gate ? "url(#home)" : "#050304"}/>
            {gate && <text x="725" y="450" textAnchor="middle" fontSize="28" fill="#2a1a14">HOME →</text>}
            <g transform={gate ? "translate(640 0) scale(.25 1) translate(-640 0)" : ""}>
              {Array.from({ length: 8 }, (_, k) => <rect key={k} x={650 + k * 20} y="290" width="7" height="310" fill="#141012" stroke="#3a3236"/>)}
              <path d="M640 380H810M640 520H810" stroke="#141012" strokeWidth="9"/>
            </g>
            <path d="M640 600V340Q725 250 810 340V600" fill="none" stroke="#17131a" strokeWidth="12"/>
            {!gate && <g><rect x="712" y="470" width="30" height="24" rx="3" fill="#b8923c"/><path d="M718 470v-12a9 9 0 0 1 18 0v12" fill="none" stroke="#b8923c" strokeWidth="5"/></g>}
          </g>
          <g {...b("Clock", () => setMsg("Stopped at 4:04. Of course it is."), 1400)} transform="translate(725 205)">
            <circle r="30" fill="#e8dcc4" stroke="#2a1a14" strokeWidth="5"/><line y2="-17" stroke="#2a1a14" strokeWidth="4" transform="rotate(122)"/><line y2="-25" stroke="#2a1a14" strokeWidth="2.5" transform="rotate(24)"/>
          </g>
        </g>
        <g {...b(light ? "Light switch: turn off" : "Light switch: turn on", toggleLight, 1523)}>
          <rect x="1505" y="418" width="36" height="62" rx="4" fill="#d8ccb4" stroke="#6b5a3a" strokeWidth="3"/><rect x="1515" y={light ? 426 : 448} width="16" height="24" rx="3" fill="#8a7a5a"/>
        </g>
        <line x1="1400" y1="50" x2="1400" y2="190" stroke="#000" strokeWidth="3"/><circle cx="1400" cy="203" r="13" fill={light ? "#ffe9b8" : "#3a3438"}/>
        {light && <circle className="flick" pointerEvents="none" cx="1400" cy="203" r="520" fill="url(#bulb)"/>}
        {Win(1700, 1)}
        {/* wardrobe + key */}
        <ellipse cx="2210" cy="606" rx="130" ry="12" fill="#000" opacity=".5" filter="url(#sh)"/>
        <g transform="translate(1100 0)">
          <g {...b(ward ? "Close wardrobe" : "Open wardrobe", () => { setWard(!ward); setMsg(ward ? "The wardrobe creaks shut." : "Something small glints inside the wardrobe."); }, 2210)}>
            <rect x="1010" y="330" width="200" height="270" fill="#3b2619" stroke="#1b0f0a" strokeWidth="6"/>
            {ward ? <><rect x="1020" y="340" width="180" height="250" fill="#070304"/><rect x="1010" y="330" width="26" height="270" fill="#4a3022"/><rect x="1184" y="330" width="26" height="270" fill="#4a3022"/></> :
              <><rect x="1020" y="342" width="84" height="246" fill="#47301f" stroke="#1b0f0a" strokeWidth="3"/><rect x="1116" y="342" width="84" height="246" fill="#47301f" stroke="#1b0f0a" strokeWidth="3"/><circle cx="1096" cy="470" r="6" fill="#c9a24a"/><circle cx="1124" cy="470" r="6" fill="#c9a24a"/></>}
          </g>
          {ward && !key && <g {...b("Take the brass key", () => { setKey(true); setMsg("You took a brass key. Try the gate."); }, 2210)}><circle cx="1110" cy="440" r="15" fill="none" stroke="#e0b84a" strokeWidth="6"/><path d="M1110 455v60M1110 495h16M1110 515h12" stroke="#e0b84a" strokeWidth="6"/></g>}
        </g>
        {/* notes pinned from the database */}
        {data.notes.map((n, i) => {
          const X = 620 + n.x * 1750, Y = 80 + n.y * 90, L = [n.text.slice(0, 20), n.text.slice(20, 40), n.text.slice(40, 60)].filter(Boolean);
          return <g key={i} transform={`rotate(${(i % 5) - 2} ${X} ${Y})`}><rect x={X} y={Y} width="150" height={22 + L.length * 16} fill="#e9dcc0"/><circle cx={X + 75} cy={Y + 5} r="4" fill="#c33"/>{L.map((l, k) => <text key={k} x={X + 8} y={Y + 28 + k * 16} fontSize="13" fill="#2a1a14">{l}</text>)}</g>;
        })}
        {/* table: camera, guestbook, candle */}
        <g transform="translate(700 0)">
          <ellipse cx="380" cy="770" rx="290" ry="26" fill="#000" opacity=".5" filter="url(#sh)"/>
          <polygon points="150,720 640,720 610,760 120,760" fill="#4a3022"/><rect x="140" y="760" width="16" height="140" fill="#2b1a12"/><rect x="580" y="760" width="16" height="140" fill="#2b1a12"/>
          <g {...b("Camera: take a flash photo", doFlash, 945)}><rect x="200" y="672" width="90" height="50" rx="6" fill="#1d1d22" stroke="#666" strokeWidth="2"/><circle cx="245" cy="697" r="17" fill="#0a0a10" stroke="#888" strokeWidth="3"/><circle cx="245" cy="697" r="7" fill="#3a5a8a"/><rect x="205" y="662" width="26" height="12" fill="#eee"/></g>
          <g {...b("Guestbook: leave a note", () => setForm(true), 1096)}><polygon points="330,718 450,718 462,688 342,688" fill="#e9dcc0"/><path d="M396 688L408 718M350 698h40M352 706h38M414 698h36M416 706h34" stroke="#2a1a14" strokeWidth="1.5"/></g>
          <rect x="530" y="672" width="14" height="48" fill="#e8dcc0"/><ellipse className="flame" cx="537" cy="660" rx="6" ry="13" fill="#ff9d3c"/><circle pointerEvents="none" cx="537" cy="660" r="80" fill="url(#bulb)" opacity=".6"/>
        </g>
        {/* cabinet + radio */}
        <g transform="translate(1280 0)">
          <rect x="1230" y="745" width="240" height="155" fill="#2f1e16" stroke="#150c08" strokeWidth="4"/>
          <g {...b(sound ? "Radio: mute hum" : "Radio: play hum", toggleSound, 2630)}><line x1="1390" y1="690" x2="1440" y2="640" stroke="#999" strokeWidth="3"/><rect x="1260" y="692" width="170" height="54" rx="6" fill="#5a3d2c" stroke="#1b0f0a" strokeWidth="3"/><circle cx="1292" cy="719" r="15" fill="#1b0f0a" stroke="#c9a24a" strokeWidth="3"/><path d="M1330 704h80M1330 716h80M1330 728h80" stroke="#2a1a14" strokeWidth="3"/>{sound && <path d="M1450 705q15 14 0 28M1462 697q25 22 0 44" fill="none" stroke="#9dff7a" strokeWidth="3"/>}</g>
        </g>
        {/* ghosts roam the whole room */}
        {G.map(([x, y, d, t], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(1.5)`}>
            <g {...b("Ghost: talk to it", () => talk(i))} className={"hot ghost" + (ghostsShow || vis === i ? " show" : "")} style={{ animationDelay: `${d}s`, animationDuration: `${t}s` }}>
              <path d={GHOST} fill="#e9eef8"/><circle cx="24" cy="30" r="5" fill="#111"/><circle cx="46" cy="30" r="5" fill="#111"/>
            </g>
          </g>
        ))}
        {Array.from({ length: 40 }, (_, i) => <circle key={i} className="dust" cx={(i * 71) % SW} cy={250 + ((i * 89) % 650)} r={2 + (i % 3)} style={{ animationDelay: `${-i * 1.1}s` }}/>)}
        <rect pointerEvents="none" width={SW} height="900" filter="url(#nz)" opacity=".1"/>
      </svg>
      <div className={"dark" + (light ? " on" : "")}/>
      {flash > 0 && <div key={flash} className="flash"/>}
      {say && <div className="say" role="status">{say}</div>}
      {form && <div className="modal" role="dialog" aria-label="Leave a note">
        <p style={{ margin: "0 0 .5rem" }}>Leave a note for the next lost person (max 60 characters).</p>
        <input autoFocus maxLength={60} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && post()} aria-label="Your note"/>
        <p style={{ margin: ".6rem 0 0", display: "flex", gap: "1rem" }}><button onClick={post}>Pin it</button><button onClick={() => setForm(false)}>Cancel</button></p>
      </div>}
      <div className="bar">
        <b>404</b><span>No page at <strong>{path}</strong>.{maybe && <> Did you mean <a href={maybe}>{maybe}</a>?</>}</span>
        <span className="msg" aria-live="polite">{msg}</span>
        <a href="/">Go home</a><button onClick={() => history.back()}>Go back</button>
        <button className="mo" onClick={() => setAnim(!anim)}>{anim ? "Motion off" : "Motion on"}</button>
      </div>
    </div>
  );
}
