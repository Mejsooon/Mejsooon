// Rysuje karty profilu w cards/. Użycie: node karty.cjs <folder z repozytorium Rhytm>
const fs = require("fs"), assert = require("assert");
const { execFileSync } = require("child_process");
const C = "#0C0C0E", KORAL = "#D9622B", SZARY = "#5B5B61", LINIA = "#D6D6D1";
const b64 = (p) => fs.readFileSync(`${__dirname}/${p}`).toString("base64");
const STYL = `@font-face{font-family:D;font-weight:400 700;src:url(data:font/woff2;base64,${b64("fonts/dm-sans.woff2")})}@font-face{font-family:M;font-weight:400 500;src:url(data:font/woff2;base64,${b64("fonts/geist-mono.woff2")})}
text{font-family:D,sans-serif}.m{font-family:M,monospace}.h{font-weight:500}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const svg = (w, h, opis, styl, tresc) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="${C}" role="img" aria-label="${opis}"><title>${opis}</title><style>${STYL}${styl}</style>${tresc}</svg>`;
const rama = (w, h, tlo) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="${tlo}" stroke="${LINIA}"/>`;
const etykieta = (x, y, t) => `<text class="m" x="${x}" y="${y}" font-size="16"><tspan fill="#8A8A90">:: </tspan>${t}</text>`;

// Kafelki 100 × 100, po jednym na projekt: kolor tła, kolor rysunku, rysunek
const KAFELKI = {
  leet: ["#8FA6F5", "#2643A8", (k) => [[8, 9], [23, 13], [42, 18], [68, 24]].map(([x, s]) => `<rect x="${x}" y="${88 - s * 3}" width="${s}" height="${s * 3}" fill="${k}"/>`).join("")],
  aes: ["#86CFA0", "#1D5A38", (k) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => `<circle cx="${16.7 + c * 33.3}" cy="${16.7 + r * 33.3}" r="${(r + c) % 2 ? 5 : 13.5}" fill="${k}"/>`)).join("")],
  drony: ["#F0CF72", "#8A6410", (k) => `<path d="M0 0h50v50zM50 0h50v50zM50 50h50v50z" fill="${k}"/><rect x="18" y="68" width="14" height="14" fill="${k}" opacity=".45"/>`],
  rhytm: ["#F3A06F", "#A8431A", (k) => `<path d="M12 88L30 88V66ZM34 88L54 88V44ZM58 88L88 88V14Z" fill="${k}"/><path d="M8 88L88 8" stroke="#fff" stroke-width="5"/>`],
};
const kafelek = (n) => { const [tlo, k, rys] = KAFELKI[n]; return `<rect width="100" height="100" fill="${tlo}"/>${rys(k)}`; };
const ciemniej = (hex, m) => "#" + hex.slice(1).match(/../g).map((x) => Math.round(parseInt(x, 16) * m).toString(16).padStart(2, "0")).join("");

// Głowa z ikonki (13 × 13) z grubym obrysem jak u ludzika na stronie
const KAF = "M13,6.5C13,12.92 12.92,13 6.5,13C0.08,13 0,12.92 0,6.5C0,0.08 0.08,0 6.5,0C12.92,0 13,0.08 13,6.5Z";
const glowa = `<path d="${KAF}" fill="#FCFBF8" stroke="${C}" stroke-width="1.5"/><clipPath id="gl"><path d="${KAF}"/></clipPath>
<path clip-path="url(#gl)" d="M-1 -1H14V3.1C12.6 2.5 11.2 2.75 9.6 2.6C7.4 2.4 5.2 2.5 3.7 3.1C3 3.4 2.8 4.1 2.5 5C2.2 6.1 1.5 7.1 .5 7.3L-1 7.4Z" fill="#4A342A"/>
<path d="M0.4 5.55L4.2 5.2" stroke="${C}" stroke-width=".7"/><path d="M8.1 5.5Q8.6 5.1 9.1 5.5" fill="none" stroke="${C}" stroke-width=".6"/>
<path d="M3.9 5H8.4V6.4C8.4 7.9 7.5 8.6 6.2 8.6C4.8 8.6 3.9 7.8 3.9 6.4ZM8.9 5H13V6.4C13 7.9 12.3 8.6 11.1 8.6C9.8 8.6 8.9 7.8 8.9 6.4Z" fill="${C}"/><path d="M4.8 5.8L6 5.8L5.2 7.2ZM9.8 5.8L11 5.8L10.2 7.2Z" fill="#fff" opacity=".3"/>`;
const konczyna = (d, k, g) => `<path d="${d}" fill="none" stroke="${C}" stroke-width="${g + 9}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${k}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Krok pod górę; punkt 0,0 to stopa, na której stoi
const ludzik = `<g class="a1">${konczyna("M2 -118L-30 -98L-38 -72", "#2B2B31", 15)}</g>${konczyna("M0 -74L-6 -38L-44 -22", "#33456F", 19)}
${konczyna("M2 -74L26 -46L6 -8L16 -7", "#5F7BC0", 19)}${konczyna("M4 -120L0 -80", "#4A4A52", 34)}
<g class="a2">${konczyna("M6 -118L26 -92L54 -104", "#77777F", 15)}</g><g transform="translate(-18 -206) rotate(4) scale(4.9)">${glowa}</g>`;

// 1. Powitanie: schodki z projektów w kolejności powstawania
const ex = [122, -20], ey = [-46, -62], O = [372, 478];
const PROJ = [["leet", "LeetRepeat", "07 Nov", 14], ["aes", "Encrypter", "09 Nov", 44], ["drony", "Drones", "13 Nov", 74], ["rhytm", "Rhytm", "14 Nov", 104]];
const pkt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const schodki = PROJ.map(([n, nazwa, data, h], i) => {
  const x = O[0] + ex[0] * i, y = O[1] + ex[1] * i, tlo = KAFELKI[n][0];
  return `<g class="s" style="animation-delay:${i * 0.12}s"><path d="M${pkt(x, y)}L${pkt(x + ey[0], y + ey[1])}V${y + ey[1] - h}L${pkt(x, y - h)}Z" fill="${ciemniej(tlo, 0.74)}"/><path d="M${pkt(x, y)}L${pkt(x + ex[0], y + ex[1])}V${y + ex[1] - h}L${pkt(x, y - h)}Z" fill="${ciemniej(tlo, 0.88)}"/>
<g transform="matrix(${ex[0] / 100} ${ex[1] / 100} ${-ey[0] / 100} ${-ey[1] / 100} ${x + ey[0]} ${y + ey[1] - h})">${kafelek(n)}</g></g>
<g transform="matrix(1 ${(ex[1] / ex[0]).toFixed(3)} 0 1 ${x + 4} ${y + 24})"><text class="m" font-size="15" fill="${SZARY}">${data}</text><text class="h" y="25" font-size="21" letter-spacing="-.6">${nazwa}</text></g>`;
}).join("");
const siatka = Array.from({ length: 26 }, (_, i) => `M${-1400 + i * 122} ${560 + 230 - i * 20}l${ey[0] * 11} ${ey[1] * 11}`).join("") + Array.from({ length: 11 }, (_, i) => `M-200 ${572 + 94 - i * 69.5}l1300 -213`).join("");
const hero = svg(880, 572, "I build apps that improve you, not just your work. Mikołaj Frąk, Lublin, Poland.", `
.s{animation:s .7s cubic-bezier(.2,.8,.2,1) backwards}@keyframes s{from{transform:translateY(26px)}}
.l{animation:l 1.1s ease-in-out infinite alternate}@keyframes l{to{transform:translateY(-4px)}}
.a1{transform-origin:2px -118px;animation:a 1.1s ease-in-out infinite alternate}.a2{transform-origin:6px -118px;animation:a 1.1s ease-in-out infinite alternate-reverse}@keyframes a{from{transform:rotate(-8deg)}to{transform:rotate(10deg)}}`, `
<clipPath id="k"><rect width="880" height="560"/></clipPath><linearGradient id="z" x1="0" y1="0" x2=".5" y2="1"><stop offset=".25" stop-color="#fff"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient>
<g clip-path="url(#k)"><rect width="880" height="560" fill="#fff"/><path d="${siatka}" stroke="#E4E4DF" fill="none"/><rect width="880" height="560" fill="url(#z)"/>
${schodki}<g transform="translate(${O[0] + ex[0] * 3.5 + ey[0] * 0.45} ${O[1] + ex[1] * 3.5 + ey[1] * 0.45 - 106})"><ellipse cx="8" cy="3" rx="36" ry="8" fill="${C}" opacity=".16"/><g class="l">${ludzik}</g></g></g>
<rect x=".5" y=".5" width="879" height="559" fill="none" stroke="${LINIA}"/>
${etykieta(36, 50, 'MIKOŁAJ FRĄK <tspan fill="#5B5B61" dx="14">LUBLIN, POLAND</tspan>')}
<text class="h" font-size="77" letter-spacing="-4"><tspan x="32" y="132">I build apps</tspan><tspan x="32" dy="76">that improve <tspan fill="${KORAL}">you,</tspan></tspan><tspan x="32" dy="76">not just</tspan><tspan x="32" dy="76">your work.</tspan></text>`);

// 2. Co weszło do Rhytm: jedno scalenie do głównej gałęzi = jeden klocek, ostatnie 35 dni
const DZIEN = 864e5;
const scalenia = execFileSync("git", ["-C", process.argv[2], "log", "--first-parent", "--merges", "--format=%ad", "--date=format:%Y-%m-%d"], { encoding: "utf8" }).trim().split("\n").filter(Boolean);
assert(scalenia.length > 0, "Brak scaleń, karty zostają bez zmian");
const ostatni = +new Date(scalenia.reduce((a, b) => (a > b ? a : b)));
const dni = Array.from({ length: 35 }, (_, i) => { const t = ostatni - (34 - i) * DZIEN, d = new Date(t).toISOString().slice(0, 10); return { t, n: scalenia.filter((x) => x === d).length }; });
const suma = dni.reduce((a, d) => a + d.n, 0), maks = Math.max(...dni.map((d) => d.n)), rekord = dni.findLastIndex((d) => d.n === maks);
const data = (t, o = { day: "2-digit", month: "short" }) => new Date(t).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const kx = 36, kr = 23.2, dol = 470, kh = Math.min(12, 250 / maks);
const wykres = dni.map(({ t, n }, i) => `<g class="k" style="animation-delay:${(i * 0.018).toFixed(2)}s">${Array.from({ length: n }, (_, j) => `<rect x="${(kx + i * kr).toFixed(1)}" y="${(dol - (j + 1) * kh).toFixed(1)}" width="20" height="${(kh - 2).toFixed(1)}" fill="${i === rekord ? "#F3A06F" : "#86CFA0"}"/>`).join("")}${n ? "" : `<rect x="${(kx + i * kr + 8).toFixed(1)}" y="${dol - 7}" width="4" height="4" fill="#B9B9B4"/>`}</g>${i % 7 === 0 ? `<text class="m" x="${(kx + i * kr).toFixed(1)}" y="${dol + 28}" font-size="15" fill="${SZARY}">${data(t)}</text>` : ""}`).join("");
const rx = kx + rekord * kr, ry = dol - maks * kh;
const zmiany = svg(880, 532, `${suma} changes shipped to Rhytm in the last 35 days. Most in one day: ${maks}.`, `.k{animation:k .5s cubic-bezier(.2,.8,.2,1) backwards}@keyframes k{from{transform:translateY(10px)}}`, `
${rama(880, 520, "#F3F3EF")}${etykieta(36, 50, "BUILDING RHYTM")}
<text class="h" font-size="56" letter-spacing="-2.7"><tspan x="33" y="116">${suma} changes shipped.</tspan><tspan x="33" dy="58" fill="${KORAL}">In 35 days.</tspan></text>
<path d="M36 ${dol}.5H844" stroke="${C}"/>${wykres}
<text class="m" x="${rx < 200 ? rx : rx + 20}" y="${ry - 12}" text-anchor="${rx < 200 ? "start" : "end"}" font-size="16">${maks} on ${data(dni[rekord].t)}</text>
<text class="m" x="844" y="50" text-anchor="end" font-size="15" fill="${SZARY}">1 bar = 1 merged change</text>`);

// 3. Rhytm: prawdziwy ekran aplikacji
const rhytm = svg(880, 512, "Every app knows a piece of you. Rhytm connects them. Calendar, training, habits and sleep in one week.", "", `
<clipPath id="r"><rect width="880" height="500"/></clipPath><g clip-path="url(#r)"><rect width="880" height="500" fill="#CDB9EC"/>
<rect x="371" y="59" width="722" height="452" fill="${C}"/><image x="372" y="60" width="720" height="450" href="data:image/jpeg;base64,${b64("rhytm.jpg")}"/></g>
${etykieta(36, 50, "RHYTM").replace("#8A8A90", C)}<text class="h" font-size="46" letter-spacing="-2.2"><tspan x="34" y="118">Every app</tspan><tspan x="34" dy="48">knows a piece</tspan><tspan x="34" dy="48">of you. Rhytm</tspan><tspan x="34" dy="48">connects them.</tspan></text>
<text font-size="20"><tspan x="36" y="322">Calendar, training, habits</tspan><tspan x="36" dy="28">and sleep in one week.</tspan></text>
<text class="m" font-size="16"><tspan x="36" y="440">TypeScript, Next.js,</tspan><tspan x="36" dy="24">Supabase, Claude Code</tspan></text>`);

// 4. Wcześniejsze projekty, w kolorach schodków
const maly = (n, i, nazwa, linie, tech) => svg(300, 330, `${nazwa}: ${linie.join(" ")}`, "", `<g transform="translate(${i * 6} 0)"><rect x=".5" y=".5" width="287" height="329" fill="#fff" stroke="${LINIA}"/>
<clipPath id="t"><rect width="288" height="140"/></clipPath><g clip-path="url(#t)"><rect width="288" height="140" fill="${KAFELKI[n][0]}"/><g transform="translate(148 0) scale(1.4)">${kafelek(n)}</g></g>
<text class="h" x="22" y="184" font-size="27" letter-spacing="-1">${nazwa}</text><text font-size="17.5">${linie.map((l, j) => `<tspan x="22" y="${214 + j * 24}">${l}</tspan>`).join("")}</text><text class="m" x="22" y="306" font-size="15" fill="${SZARY}">${tech}</text></g>`);

const karty = {
  hero, zmiany, rhytm,
  leetrepeat: maly("leet", 0, "LeetRepeat", ["Coding exercises that", "come back right before", "you forget them."], "Python, React"),
  encrypter: maly("aes", 1, "Encrypter", ["Keeps passwords locked", "with AES encryption."], "Python"),
  drones: maly("drony", 2, "Drones", ["A 13-table database for", "a drone delivery fleet,", "with test data."], "SQL, Python"),
};
fs.mkdirSync(__dirname + "/cards", { recursive: true });
for (const [n, s] of Object.entries(karty)) fs.writeFileSync(`${__dirname}/cards/${n}.svg`, s);
console.log(`${suma} zmian w 35 dni, rekord ${maks} (${data(dni[rekord].t)})`);
