// Rysuje karty profilu w cards/. Użycie: node karty.cjs <folder z repozytorium Rhytm>
const fs = require("fs"), assert = require("assert");
const { execFileSync } = require("child_process");
// Godzina i dzień tygodnia według strefy autora commita, niezależnie od strefy serwera
const commity = execFileSync("git", ["-C", process.argv[2], "log", "--no-merges", "--format=%ad", "--date=format:%Y-%m-%d %u %H"], { encoding: "utf8", maxBuffer: 1e8 }).trim().split("\n").filter(Boolean).map((l) => l.split(" "));
assert(commity.length > 0, "Brak commitów, karty zostają bez zmian");
const rytm = Array.from({ length: 7 }, () => Array(24).fill(0));
for (const [, d, g] of commity) rytm[d - 1][+g]++;
const daty = [...new Set(commity.map((c) => c[0]))].sort(), pierwszy = daty[0], ostatni = daty.at(-1);
const DNI_AKTYWNE = daty.length, DNI = Math.round((new Date(ostatni) - new Date(pierwszy)) / 864e5) + 1;
const data = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const f = (n) => fs.readFileSync(`${__dirname}/fonts/${n}.woff2`).toString("base64");
const STYL = `@font-face{font-family:D;font-weight:400 700;src:url(data:font/woff2;base64,${f("dm-sans")})}@font-face{font-family:M;font-weight:400 500;src:url(data:font/woff2;base64,${f("geist-mono")})}
text{font-family:D,sans-serif}.m{font-family:M,monospace}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const KAF = "M13,6.5C13,12.92 12.92,13 6.5,13C0.08,13 0,12.92 0,6.5C0,0.08 0.08,0 6.5,0C12.92,0 13,0.08 13,6.5Z";
const kaf = (x, y, s, k, extra = "") => `<path transform="translate(${x} ${y}) scale(${s / 13})" d="${KAF}" fill="${k}" ${extra}/>`;
const svg = (w, h, opis, styl, srodek) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${opis}"><title>${opis}</title><style>${STYL}${styl}</style>${srodek}</svg>`;
// Głowa ludzika z włosami i okularami w układzie 13 × 13
const glowa = (id) => `<clipPath id="${id}"><path d="${KAF}"/></clipPath><path d="${KAF}" fill="#FCFBF8"/>
<g clip-path="url(#${id})"><path d="M-1 -1H14V3.1C12.6 2.5 11.2 2.75 9.6 2.6C7.4 2.4 5.2 2.5 3.7 3.1C3 3.4 2.8 4.1 2.5 5C2.2 6.1 1.5 7.1 .5 7.3L-1 7.4Z" fill="#33241D"/></g>
<path d="M0.4 5.55L4.2 5.2" stroke="#18181B" stroke-width=".62"/><path d="M8.1 5.5Q8.6 5.1 9.1 5.5" fill="none" stroke="#18181B" stroke-width=".6"/>
<path d="M3.9 5H8.4V6.4C8.4 7.9 7.5 8.6 6.2 8.6C4.8 8.6 3.9 7.8 3.9 6.4Z" fill="#18181B"/><path d="M8.9 5H13V6.4C13 7.9 12.3 8.6 11.1 8.6C9.8 8.6 8.9 7.8 8.9 6.4Z" fill="#18181B"/>
<path d="M4.8 5.8L6 5.8L5.2 7.2Z M9.8 5.8L11 5.8L10.2 7.2Z" fill="#fff" opacity=".28"/>
<path d="M7.9 10.5Q9.3 11.1 10.5 10.3" fill="none" stroke="#18181B" stroke-width=".42" stroke-linecap="round"/>`;

// Ludzik pracuje na słupku dnia z największą liczbą commitów; słupki to prawdziwe sumy od poniedziałku do niedzieli
const dzienne = rytm.map((r) => r.reduce((a, b) => a + b, 0)), top = dzienne.indexOf(Math.max(...dzienne));
const sx = (d) => 440 + d * 53, sy = (d) => 340 - (dzienne[d] / dzienne[top]) * 142;
const hero = svg(880, 354, "Mikołaj Frąk. I build apps that improve you, not just your work.", `
.r{animation:r .5s ease-in-out infinite alternate}@keyframes r{to{transform:translateY(-3px)}}
.n{transform-origin:24px 200px;animation:n 2.6s ease-in-out infinite alternate}@keyframes n{from{transform:rotate(-4deg)}to{transform:rotate(9deg)}}
.g{transform-origin:16px 120px;animation:g 5s ease-in-out infinite}@keyframes g{0%,60%,100%{transform:rotate(0)}72%,88%{transform:rotate(-5deg)}}`, `
<clipPath id="k"><rect width="880" height="340" rx="16"/></clipPath><g clip-path="url(#k)"><rect width="880" height="340" fill="#F3A06F"/>
${dzienne.map((_, d) => `<rect x="${sx(d)}" y="${sy(d)}" width="47" height="360" rx="10" fill="${d === top ? "#FCFBF8" : "#FBDCC6"}"/><text class="m" x="${sx(d) + 23.5}" y="326" text-anchor="middle" font-size="16" fill="#18181B">${"MTWTFSS"[d]}</text>`).join("")}
<g transform="translate(${sx(top) + 6} ${sy(top) - 198})">
<path d="M-6 196C-8 150 -6 116 18 116C44 116 48 146 46 196Z" fill="#18181B"/>
<g class="n"><path d="M14 187H62Q70 187 70 195V236" fill="none" stroke="#3B4A66" stroke-width="22" stroke-linejoin="round"/><path d="M59 234H84Q92 234 92 246H59Z" fill="#FCFBF8"/></g>
<path d="M14 187H60" stroke="#3B4A66" stroke-width="22" stroke-linecap="round"/>
<path d="M40 173H88L104 128" fill="none" stroke="#18181B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 173H88L104 128" fill="none" stroke="#D4D4D8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M18 138Q22 164 46 162" fill="none" stroke="#2F2F35" stroke-width="18" stroke-linecap="round"/><circle class="r" cx="58" cy="163" r="8.5" fill="#FCFBF8"/>
<g class="g"><g transform="translate(-34 14) rotate(5 52 52) scale(8.1)">${glowa("h")}</g></g></g></g>
<text x="40" y="112" font-size="78" font-weight="600" letter-spacing="-3.4" fill="#18181B">Mikołaj</text>
<text x="40" y="186" font-size="78" font-weight="600" letter-spacing="-3.4" fill="#18181B">Frąk</text>
<text font-size="24" font-weight="500" letter-spacing="-.3" fill="#18181B"><tspan x="42" y="254">I build apps that improve you,</tspan><tspan x="42" dy="31">not just your work.</tspan></text>`);

const suma = rytm.flat().reduce((a, b) => a + b, 0);
let maks = 0, pd = 0, pg = 0;
rytm.forEach((r, d) => r.forEach((n, g) => { if (n > maks) [maks, pd, pg] = [n, d, g]; }));
const dni = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], pelne = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"];
// Najmocniejsza z 28 pór tygodnia: 7 dni × 4 części dnia
const pory = [["night", "before 06:00"], ["morning", "06:00 to 12:00"], ["afternoon", "12:00 to 18:00"], ["evening", "after 18:00"]];
let szczyt = { n: 0 };
rytm.forEach((r, d) => pory.forEach(([nazwa, kiedy], i) => { const n = r.slice(i * 6, i * 6 + 6).reduce((a, b) => a + b, 0); if (n > szczyt.n) szczyt = { n, d, nazwa, kiedy }; }));
const tytul = `${pelne[szczyt.d].slice(0, -1)} ${szczyt.nazwa}s are my peak`;
assert.equal(suma, commity.length);
const KOL = ["#ECEBE6", "#FBDCC6", "#F7BE99", "#F3A06F", "#DC7440"];
const poz = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maks) * 6.5)));
const X = 92, Y = 138, K = 31, kr = 26.5;
let pola = "";
rytm.forEach((r, d) => r.forEach((n, g) => {
  if (d === pd && g === pg) return;
  pola += `<g class="p" style="animation-delay:${(g * 0.035 + d * 0.02).toFixed(2)}s">${kaf(X + g * K, Y + d * K, kr, KOL[poz(n)])}</g>`;
}));
const fakt = (x, duze, opis) => `<text x="${x}" y="432" font-size="34" font-weight="600" letter-spacing="-1.2" fill="#18181B">${duze}</text><text x="${x}" y="459" font-size="17" fill="#52525B">${opis}</text>`;
const rytmK = svg(880, 504, `${tytul}. ${suma} commits by weekday and hour.`, `
.p{animation:p .45s ease-out backwards}@keyframes p{from{opacity:.25}}
.j{transform-origin:${X + pg * K + 13}px ${Y + pd * K + 13}px;animation:j 4s cubic-bezier(.3,.7,.4,1) infinite}@keyframes j{0%,72%,100%{transform:translateY(0)}82%{transform:translateY(-9px)}91%{transform:translateY(0)}95%{transform:translateY(-2px)}}`, `
<rect x=".5" y=".5" width="879" height="489" rx="16" fill="#FAFAF8" stroke="#E2E0DA"/>
<text x="40" y="66" font-size="38" font-weight="600" letter-spacing="-1.5" fill="#18181B">${tytul}</text>
<text x="40" y="97" font-size="18" fill="#52525B">When I commit code, by weekday and hour. ${data(pierwszy)} to ${data(ostatni)}.</text>
${dni.map((d, i) => `<text class="m" x="40" y="${Y + i * K + 19}" font-size="16" fill="${i === pd ? "#18181B" : "#71717A"}">${d}</text>`).join("")}
${pola}<g class="j"><g transform="translate(${X + pg * K - 4} ${Y + pd * K - 5}) rotate(-6 17 17) scale(2.65)"><path d="${KAF}" fill="#DC7440" transform="translate(-.55 -.55) scale(1.085)"/>${glowa("m")}</g></g>
${[0, 6, 12, 18, 23].map((g) => `<text class="m" x="${X + g * K + kr / 2}" y="${Y + 7 * K + 18}" text-anchor="middle" font-size="16" fill="#71717A">${String(g).padStart(2, "0")}</text>`).join("")}
${fakt(40, suma.toLocaleString("en-US"), "commits in Rhytm")}${fakt(320, `${DNI_AKTYWNE} of ${DNI}`, "days with a commit")}${fakt(600, szczyt.n, `on ${pelne[szczyt.d]} ${szczyt.kiedy}`)}`);

// Tydzień w blokach: [dzień, początek, długość, kolor]
const bl = [[0, 0, 3, "#86CFA0"], [0, 4, 2, "#8FB0F0"], [1, 1, 2, "#8FB0F0"], [1, 4, 3, "#F3A06F"], [2, 0, 2, "#F0CF72"], [2, 3, 3, "#86CFA0"], [3, 2, 2, "#8FB0F0"], [3, 5, 2, "#86CFA0"], [4, 0, 4, "#86CFA0"], [4, 5, 1, "#F0CF72"], [5, 1, 2, "#F3A06F"], [6, 3, 2, "#8FB0F0"]];
const rhytm = svg(880, 294, "Rhytm: a week planner that looks back. In progress.", `.b{animation:b .6s cubic-bezier(.2,.8,.3,1) backwards}@keyframes b{from{transform:translateY(14px)}}`, `
<rect width="880" height="280" rx="16" fill="#1D3527"/>
<text x="40" y="78" font-size="46" font-weight="600" letter-spacing="-1.8" fill="#FAFAF8">Rhytm</text>
<text font-size="21" fill="#DCE7DF"><tspan x="40" y="122">A week planner that looks back. Calendar,</tspan><tspan x="40" dy="29">training, habits and sleep in one place, so</tspan><tspan x="40" dy="29">you can see what works for you.</tspan></text>
<text class="m" x="40" y="242" font-size="16" fill="#86CFA0">TypeScript, Next.js, Supabase, Claude Code</text>
${Array.from({ length: 7 }, (_, d) => `<rect x="${522 + d * 46}" y="36" width="40" height="208" rx="9" fill="#27432F"/>`).join("")}
${bl.map(([d, p, n, k], i) => `<rect class="b" style="animation-delay:${0.1 + i * 0.07}s" x="${522 + d * 46}" y="${36 + p * 29.7}" width="40" height="${n * 29.7 - 4}" rx="9" fill="${k}"/>`).join("")}`);

const maly = (nazwa, tlo, tech, linie, rys, opis) => svg(440, 270, opis, "", `<rect x="${nazwa === "LeetRepeat" ? 0 : 7}" width="433" height="256" rx="16" fill="${tlo}"/><g transform="translate(${nazwa === "LeetRepeat" ? 0 : 7} 0)">${rys}
<text x="32" y="138" font-size="28" font-weight="600" letter-spacing="-.9" fill="#18181B">${nazwa}</text><text font-size="18" fill="#18181B">${linie.map((l, i) => `<tspan x="32" y="${168 + i * 25}">${l}</tspan>`).join("")}</text><text class="m" x="32" y="229" font-size="15" fill="#18181B">${tech}</text></g>`);
const leet = maly("LeetRepeat", "#8FB0F0", "Python, FastAPI, React", ["Coding exercises that come back", "right before you forget them."],
  [32, 62, 112, 192, 322].map((x, i) => kaf(x, 40, 26 + i * 6, "#18181B", `opacity="${0.35 + i * 0.16}"`)).join(""), "LeetRepeat: spaced repetition for coding exercises");
const drony = maly("drone_fleet_sql", "#F0CF72", "SQL, Python", ["A 13-table database for a drone", "delivery fleet, with test data."],
  `<path d="M54 72C120 8 170 100 232 56S340 40 372 72" fill="none" stroke="#18181B" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${[[41, 59], [219, 43], [359, 59]].map(([x, y]) => kaf(x, y, 26, "#18181B")).join("")}`, "drone_fleet_sql: database for a drone delivery fleet");

fs.mkdirSync(__dirname + "/cards", { recursive: true });
for (const [n, s] of Object.entries({ hero, rhythm: rytmK, rhytm, leetrepeat: leet, drones: drony })) fs.writeFileSync(`${__dirname}/cards/${n}.svg`, s);
console.log(`${suma} commitów, ${tytul}`);
