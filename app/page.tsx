import "./home.css";
export default function Home() {
  return (
    <main className="house">
      <svg className="night" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A dark old house at night with one lit window and a path to the door">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05060f"/><stop offset="1" stopColor="#2a1a28"/></linearGradient>
          <radialGradient id="moon"><stop offset="0" stopColor="#fff6dc"/><stop offset="1" stopColor="#fff6dc00"/></radialGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffb457"/><stop offset="1" stopColor="#ffb45700"/></radialGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#sky)"/>
        {Array.from({ length: 60 }, (_, i) => <circle key={i} className="twinkle" cx={(i * 263) % 1600} cy={(i * 97) % 420} r={1 + (i % 3) * 0.6} fill="#fff" style={{ animationDelay: `${-i * 0.37}s` }}/>)}
        <circle cx="1260" cy="190" r="170" fill="url(#moon)" opacity=".5"/><circle cx="1260" cy="190" r="56" fill="#f4ecd2"/>
        <path d="M0 640Q300 560 620 620T1220 600T1600 640V900H0Z" fill="#0a0709"/>
        <path d="M430 520L800 330L1170 520Z" fill="#150c10"/><rect x="470" y="520" width="660" height="260" fill="#1d1216"/>
        <rect x="1000" y="360" width="50" height="110" fill="#150c10"/>
        <rect x="540" y="580" width="110" height="120" fill="#0b0608" stroke="#3a2a2e" strokeWidth="6"/>
        <g className="lit"><circle cx="1010" cy="620" r="150" fill="url(#glow)"/><rect x="940" y="570" width="140" height="130" fill="#ffc372" stroke="#3a2a2e" strokeWidth="6"/><path d="M1010 570V700M940 635H1080" stroke="#3a2a2e" strokeWidth="6"/></g>
        <path d="M740 780h120l60 120H680Z" fill="#2b2024"/><rect x="745" y="610" width="110" height="170" rx="4" fill="#3a1f1a" stroke="#120808" strokeWidth="6"/><circle cx="835" cy="700" r="6" fill="#c9a24a"/>
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${60 + i * 40} 800v-70l8-14l8 14v70`} fill="#0b0608"/>)}
        {Array.from({ length: 14 }, (_, i) => <path key={"r" + i} d={`M${1010 + i * 40} 800v-70l8-14l8 14v70`} fill="#0b0608"/>)}
      </svg>
      <div className="copy">
        <p className="eyebrow">404 Hackathon entry</p>
        <h1>The Lost Room</h1>
        <p>A quiet house with two real pages. Take a wrong turn and you will end up inside.</p>
        <a className="cta" href="/pricng">Knock on the door</a>
        <nav aria-label="Wrong turn"><a href="/deep/lost/page">Take a wrong turn</a></nav>
      </div>
    </main>
  );
}
