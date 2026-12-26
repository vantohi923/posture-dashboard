# Codul explicat — posture-dashboard

Zilele 1–5 sunt în secțiunile 1–6; zilele 6–10 în secțiunea 7.

Fiecare fișier, pe rând, în ordinea în care e bine să le citești.

---

## 1. Imaginea de ansamblu

```
index.html                 ← o singură pagină HTML, cu <div id="root"></div>
   └── main.tsx            ← pune componenta <App /> în acel div
         └── App.tsx       ← AȘAZĂ secțiunile
               ├── Header           (titlul)
               ├── TodayStats       ──► api.ts ──► GET /api/stats/daily?date=azi
               │     └── StatCard × 3
               ├── WeeklyChart      ──► api.ts ──► GET /api/stats/daily × 7 zile
               └── SessionList      ──► api.ts ──► GET /api/sessions
```

- **Componentele** desenează pagina.
- **`api.ts`** e singurul loc care vorbește cu serverul Java.
- **`types.ts`** descrie forma datelor primite.
- **`utils/format.ts`** transformă numere și date în text frumos.

---

## 2. Ce se întâmplă când deschid pagina (pas cu pas)

Exemplu: `TodayStats`.

```
1. React desenează TodayStats prima dată       stats = null, error = null  → „Se încarcă statisticile de azi...”
2. După desenare rulează useEffect             → getDailyStats("2026-12-22")  → fetch către :8080
3a. Serverul răspunde cu JSON                  → setStats(data)  → React redesenează → 3 carduri
3b. Serverul e oprit                           → setError("...") → React redesenează → mesaj roșu
```

Asta e toată „magia” React: **schimbi starea (state), iar React redesenează singur** ce trebuie.

---

## 3. Fiecare fișier

### `types.ts` — forma datelor

```ts
export type DailyStats = {
  date: string;
  secondsPerPosture: { drept: number; cocosat: number; aplecat: number };
  totalSeconds: number;
  badPosturePercent: number;
};
```

Copiază forma JSON-ului trimis de `posture-api` (aceeași ca `DailyStatsResponse` din Java). Dacă scriu greșit un câmp, de exemplu `stats.totalSecond`, TypeScript îmi arată eroarea **înainte** să rulez.

### `api.ts` — cererile la server

```ts
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(API_URL + path);
  if (!response.ok) {
    throw new Error("Serverul a raspuns cu " + response.status);
  }
  return response.json();
}
```

| Bucată | Ce înseamnă |
|---|---|
| `fetch(url)` | trimite o cerere HTTP GET (asta e „AJAX”-ul din anunțuri) |
| `async` / `await` | „așteaptă răspunsul fără să blochezi pagina” |
| `response.ok` | `true` doar pentru coduri 200–299; altfel aruncăm o eroare |
| `response.json()` | transformă textul JSON în obiect |
| `<T>` | „tipul rezultatului îl spun la apel”: `getJson<DailyStats>(...)` sau `getJson<Session[]>(...)` |
| `?? "http://localhost:8080"` | dacă variabila `VITE_API_URL` nu există, folosește adresa locală (pe AWS pun altă adresă, fără să schimb codul) |

De ce toate cererile într-un singur fișier: dacă se schimbă o adresă pe server, modific **un singur loc**.

### `utils/format.ts` — text frumos

| Funcție | Exemplu |
|---|---|
| `formatDuration(375)` | `"6 min 15 s"` (`3725` → `"1 h 2 min"`) |
| `toIsoDate(new Date())` | `"2026-12-22"` — data **locală** (`toISOString()` folosește ora UTC și după miezul nopții poate da ziua de ieri) |
| `lastDays(7)` | `[acum 6 zile, …, ieri, azi]` |
| `dayLabel(date)` | `"Lu"`, `"Ma"`… |
| `parseServerDate("2026-12-22T16:50:03.5009697")` | `Date`; tai la `"2026-12-22T16:50:03"`, formatul înțeles sigur de toate browserele |
| `formatTime(date)` | `"16:50"` |
| `formatDay(date)` | `"azi"`, `"ieri"` sau `"20.12"` |

`formatDuration` pas cu pas, pentru 375:

```
ore     = floor(375 / 3600)        = 0
minute  = floor((375 % 3600) / 60) = floor(375 / 60) = 6
secunde = 375 % 60                 = 15
→ ore = 0, minute > 0 → "6 min 15 s"
```

Sunt **funcții pure** (același input → același rezultat, nu ating pagina sau serverul), deci sunt cele mai ușor de testat (Ziua 10).

### `components/Header.tsx` — Ziua 1

Cea mai simplă componentă: o funcție care întoarce **JSX** (HTML scris în TypeScript). Nu primește nimic, nu ține nimic minte.

În JSX se scrie `className`, nu `class` (`class` e cuvânt rezervat în JavaScript).

### `components/StatCard.tsx` — Ziua 1, **props**

```tsx
type StatCardProps = { title: string; value: string; tone?: "good" | "bad" | "neutral" };

function StatCard({ title, value, tone = "neutral" }: StatCardProps) {
  return (
    <div className={"stat-card stat-card--" + tone}>
      <p className="stat-card__title">{title}</p>
      <p className="stat-card__value">{value}</p>
    </div>
  );
}
```

- **props** = datele primite de la părinte: `<StatCard title="Drept azi" value="6 min" tone="good" />`;
- `tone?` = opțional; `tone = "neutral"` = valoarea implicită;
- `"good" | "bad" | "neutral"` = doar una dintre aceste 3 valori; altceva → eroare TypeScript;
- `{title}` = pun valoarea unei variabile în JSX;
- aceeași componentă e folosită de 3 ori cu date diferite → **cod refolosibil**.

### `components/TodayStats.tsx` — Zilele 2–3, **state + effect**

```tsx
const [stats, setStats] = useState<DailyStats | null>(null);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  getDailyStats(toIsoDate(new Date()))
    .then((data) => setStats(data))
    .catch(() => setError("posture-api nu răspunde..."));
}, []);
```

| Bucată | Ce înseamnă |
|---|---|
| `useState(null)` | memoria componentei, pornește cu `null` („încă nu am datele”) |
| `[stats, setStats]` | valoarea + funcția care o schimbă; **nu** scriu niciodată `stats = ...` direct |
| `useEffect(() => {...}, [])` | rulează **după** ce apare componenta; `[]` = o singură dată |
| `.then(...)` / `.catch(...)` | ce fac când vine răspunsul / când e eroare |

**Randare condiționată** (Ziua 3) — 4 situații posibile, fiecare cu mesajul ei:

```tsx
if (error !== null)         return <p className="message message--error">{error}</p>;
if (stats === null)         return <p className="message">Se încarcă...</p>;
if (stats.totalSeconds === 0) return <p className="message">Azi nu există încă date...</p>;
return <div className="card-grid"> ...3 carduri... </div>;
```

De ce `[]` la `useEffect`: fără el, efectul ar rula după **fiecare** redesenare → cerere → `setStats` → redesenare → cerere… o buclă infinită.

### `components/WeeklyChart.tsx` — Ziua 4, **liste + Promise.all**

```tsx
const requests = lastDays(7).map((day) => getDailyStats(toIsoDate(day)));
Promise.all(requests).then((results) => setWeek(results));
```

- `map` transformă lista de 7 zile în lista de 7 cereri;
- `Promise.all` le trimite **în paralel** și așteaptă să răspundă toate (mai rapid decât una după alta); dacă una eșuează → `catch`.

Desenarea:

```tsx
{week.map((day) => (
  <div className="chart__column" key={day.date}>
    ...
    <div className="chart__bar" style={{ height: day.badPosturePercent + "%" }} />
  </div>
))}
```

- `key` = identificator unic pentru fiecare element dintr-o listă; React îl folosește ca să știe ce s-a schimbat între două desenări;
- `style={{ height: "24.2%" }}` = înălțimea barei calculată din date (acolada exterioară = „aici e cod”, cea interioară = obiectul cu stiluri);
- bara e `position: absolute; bottom: 0` în „șina” gri de 160px → crește de jos în sus.

**Graficul e făcut doar din CSS**, fără bibliotecă: o șină gri + o bară colorată cu înălțime în procente.

### `components/SessionList.tsx` — Ziua 5

- `sessions.map(...)` → câte un `<li>` pentru fiecare sesiune, cu `key={session.id}`;
- durata = `sfârșit − început`; dacă sesiunea încă rulează (`endedAt === null`), socotesc până acum;
- `getTime()` dă milisecunde, de aceea împart la 1000;
- `{session.ended ? null : <span>în desfășurare</span>}` = afișez eticheta doar dacă sesiunea nu s-a terminat.

### `App.tsx` — pagina

Doar așază componentele în `<section>`-uri. Fiecare componentă își ia singură datele → `App` rămâne scurt și ușor de citit.

---

## 4. CSS-ul

**Variabile** (în `index.css`): culorile definite o singură dată.

```css
:root { --good: #2f9e66; --bad: #d9534f; }
.stat-card--good { border-left-color: var(--good); }
```

În Ziua 8, tema întunecată = doar alte valori pentru aceleași variabile.

**Grid** pentru carduri — se adaptează singur la lățimea ecranului:

```css
grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
```

= „atâtea coloane câte încap, fiecare de minimum 200px”: pe laptop 3 coloane, pe telefon una sub alta.

**Flexbox** pentru rânduri (grafic, lista de sesiuni): `display: flex; gap: 12px;`, iar `margin-left: auto` împinge un element la dreapta.

**Numele claselor (BEM):** `bloc__element--varianta` → `stat-card`, `stat-card__title`, `stat-card--bad`. Se vede imediat ce clasă aparține cărei componente.

---

## 5. CORS (modificarea din posture-api)

Pagina vine de la `http://localhost:5173`, datele de la `http://localhost:8080`. Pentru browser sunt **două site-uri diferite** (alt port = altă „origine”) și, din motive de securitate, nu lasă pagina să citească răspunsul… decât dacă serverul spune explicit că are voie.

În `posture-api`, `config/CorsConfig.java` adaugă la răspuns antetul:

```
Access-Control-Allow-Origin: http://localhost:5173
```

Am verificat: din dashboard → `200` cu antetul; de pe alt site → `403`. Adresa permisă vine din `application.properties` (`CORS_ORIGIN`), ca pe AWS să pun adresa reală.

---

## 6. Întrebări de interviu

| Întrebare | Răspuns scurt |
|---|---|
| Ce e o componentă? | o funcție care întoarce JSX; o bucată de pagină refolosibilă |
| props vs state? | **props** vin de la părinte și nu se modifică în copil; **state** e memoria proprie a componentei și se schimbă cu `setX` |
| De ce `useEffect` pentru fetch? | cererea e un „efect secundar”: rulează după desenare, nu în timpul ei |
| Ce face `[]` la `useEffect`? | rulează o singură dată; fără el → buclă infinită de cereri |
| De ce `key` în liste? | ca React să știe ce element s-a schimbat, s-a adăugat sau s-a șters |
| `Promise.all`? | trimite mai multe cereri în paralel, așteaptă să răspundă toate |
| Ce e CORS? | regula browserului care blochează cererile între origini diferite, dacă serverul nu le permite explicit |
| De ce toate cererile în `api.ts`? | un singur loc de schimbat; componentele nu știu de adrese |
| De ce fără bibliotecă de grafice? | un grafic cu bare e simplu în CSS; arată că știu CSS și nu adaug o dependență |
| De ce TypeScript? | prinde greșelile (câmpuri scrise greșit, tipuri greșite) înainte de rulare |
| Ce ai îmbunătăți? | un endpoint `/api/stats/weekly` în backend (1 cerere în loc de 7); actualizări „push” (WebSocket) în loc de întrebat la 10 s |

---

## 7. Zilele 6–10

### Ziua 6 — detaliile sesiunii: **lifting state up**

Problema: când dai click pe o sesiune, **două** componente trebuie să afle: `SessionList` (ca s-o coloreze) și `SessionDetails` (ca să-i încarce perioadele). Două componente „frați” nu-și pot da date direct.

Soluția: starea urcă la **părintele comun**, `App`:

```
                App
   selectedSessionId = 3   (useState)
        │                        │
        ▼ props                  ▼ props
  SessionList                SessionDetails
  selectedId = 3             sessionId = 3
  onSelect(id) ──► setSelectedSessionId(id)
```

```tsx
// App.tsx
const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);

<SessionList selectedId={selectedSessionId} onSelect={setSelectedSessionId} ... />
<SessionDetails key={selectedSessionId} sessionId={selectedSessionId} ... />
```

- **datele coboară** prin props (`selectedId`), **evenimentele urcă** prin funcții primite ca props (`onSelect`);
- rândurile din listă sunt `<button>`, nu `<div>`: merg și din tastatură (Tab + Enter), iar `aria-pressed` spune cititoarelor de ecran care e selectat;
- `key={selectedSessionId}` pe `SessionDetails`: când se schimbă cheia, React aruncă componenta veche și face una **nouă**, cu state gol → nu rămân pe ecran perioadele sesiunii anterioare cât se încarcă cele noi.

**Răspunsuri vechi** (în `SessionDetails`):

```tsx
useEffect(() => {
  let ignore = false;
  getSessionEvents(sessionId).then((data) => {
    if (!ignore) setEvents(data);
  });
  return () => { ignore = true; };   // CLEANUP
}, [sessionId, refreshKey]);
```

Dacă dai click repede pe #2, apoi pe #3, răspunsul pentru #2 poate sosi **după** cel pentru #3. Funcția din `return` (cleanup) rulează înainte de efectul următor și marchează cererea veche ca „ignoră-mă”.

### Ziua 7 — formularul de setări: **input controlat**

```tsx
const [value, setValue] = useState("");

<input value={value} onChange={(event) => setValue(event.target.value)} />
```

Textul din câmp stă în **state**; câmpul doar îl afișează. La fiecare tastă: `onChange` → `setValue` → React redesenează câmpul cu noua valoare. Avantaj: în orice moment știu exact ce e în câmp (pentru validare, trimitere, resetare).

Trimiterea, pas cu pas:

```
click „Salvează”
  → onSubmit: event.preventDefault()        (altfel browserul reîncarcă pagina)
  → validateAlertSeconds("0")  → eroare     → mesaj roșu, NU trimit nimic
  → validateAlertSeconds("5")  → ok
       → saving = true (butonul devine „Se salvează...” și dezactivat)
       → updateSettings(5): fetch PUT, body: {"alertAfterSeconds":5}
            ok  → mesaj verde „Salvat”
            400 → mesajul trimis de server ({ "error": "..." } din GlobalExceptionHandler)
       → finally: saving = false
```

- **validare în ambele locuri**: în browser pentru mesaje rapide; pe server (`@Min(1) @Max(600)`) pentru siguranță, pentru că oricine poate trimite cereri direct (ex. din Swagger);
- `noValidate` pe `<form>`: opresc bulele automate ale browserului, ca să apară mesajele mele, la fel în toate browserele;
- `<label htmlFor="alert-seconds">` + `<input id="alert-seconds">`: eticheta e legată de câmp (click pe text → cursor în câmp; cititoarele de ecran citesc eticheta);
- `role="status"` pe mesaj: cititoarele de ecran îl anunță când apare;
- `PUT` are nevoie de `headers: { "Content-Type": "application/json" }` și `body: JSON.stringify(...)` (obiect → text JSON). Browserul trimite întâi o cerere `OPTIONS` („preflight”) ca să întrebe serverul dacă are voie; `CorsConfig` din Java răspunde că `PUT` e permis.

### Ziua 8 — reîmprospătare automată și tema

**Reîmprospătare** (în `App`):

```tsx
const [refreshKey, setRefreshKey] = useState(0);

useEffect(() => {
  const timer = setInterval(() => {
    setRefreshKey((previous) => previous + 1);
  }, 10_000);
  return () => clearInterval(timer);   // CLEANUP: opresc cronometrul
}, []);
```

- la fiecare 10 s `refreshKey` crește: 0 → 1 → 2…;
- componentele îl au în lista de dependențe: `useEffect(..., [refreshKey])` → când se schimbă, cer din nou datele;
- `setRefreshKey((previous) => previous + 1)`: forma cu funcție primește **valoarea cea mai nouă**; în interiorul lui `setInterval`, `refreshKey` ar fi rămas mereu 0;
- **cleanup** (`clearInterval`): fără el, la fiecare repornire a componentei ar apărea încă un cronometru, iar cererile s-ar dubla;
- formularul de setări **nu** se reîmprospătează, ca să nu-ți șteargă ce scrii.

**Tema**:

```
click pe buton → setTheme("dark")
  → useEffect([theme]):  <html data-theme="dark">  +  localStorage.setItem(...)
  → CSS: :root[data-theme="dark"] { --card-bg: #1d2027; ... }   → toate culorile se schimbă
```

- toate culorile sunt **variabile CSS**, deci tema întunecată = aceleași variabile cu alte valori, fără să ating componentele;
- `localStorage` păstrează alegerea și după refresh; la prima vizită folosesc tema sistemului (`prefers-color-scheme`);
- `try/catch` în jurul lui `localStorage`: în modul privat sau cu setări stricte poate arunca o eroare, iar pagina trebuie să meargă oricum;
- `useState(loadTheme)` (fără paranteze): React cheamă funcția **o singură dată**, la prima afișare.

### Ziua 9 — telefon și accesibilitate

| Ce | Unde | De ce |
|---|---|---|
| `@media (max-width: 720px)` | `index.css` | sub 720px: lista și detaliile una sub alta, margini mai mici |
| `@media (max-width: 640px)` | `Header.css` | titlul și butoanele una sub alta |
| `@media (max-width: 480px)` | `WeeklyChart.css` | barele mai apropiate și mai scunde |
| `grid ... auto-fit, minmax(200px, 1fr)` | `.card-grid` | cardurile trec singure pe rânduri noi |
| `button:focus-visible { outline: ... }` | `index.css` | contur vizibil pentru cine folosește tastatura (Tab) |
| `<button>` în loc de `<div onClick>` | `SessionList` | se poate folosi din tastatură |
| `<label htmlFor>`, `aria-label`, `aria-pressed`, `role="status"` | formular, temă, listă | cititoarele de ecran înțeleg pagina |
| culori cu contrast mai mare (`--text-muted: #5f6672`) | `index.css` | text gri ușor de citit pe alb |
| `prefers-reduced-motion` | `index.css` | fără animații pentru cine le-a oprit din sistem |
| `parseServerDate` taie zecimalele | `format.ts` | **cross-browser**: unele browsere nu înțeleg 7 zecimale la secunde |
| `<html lang="ro">` | `index.html` | cititoarele de ecran pronunță corect româna |

Cum verifici: în Chrome **F12** → iconița de telefon (*Toggle device toolbar*) → alegi un telefon; apoi navighezi pagina doar cu **Tab**, **Enter** și **Space**.

### Ziua 10 — testele (17)

```powershell
npm test
```

| Fișier | Ce testează | Tip |
|---|---|---|
| `utils/format.test.ts` | 375 → „6 min 15 s”, zilele săptămânii, data de la Java | funcții pure |
| `utils/validation.test.ts` | 1–600 acceptat; gol, 2.5, 0, 601 refuzate | funcții pure |
| `components/StatCard.test.tsx` | afișează titlul, valoarea și culoarea | componentă |
| `components/TodayStats.test.tsx` | date / eroare / zi fără date | componentă + **mock** |
| `components/SettingsForm.test.tsx` | citește valoarea, refuză 0 fără să trimită, salvează 5, arată eroarea serverului | componentă + **mock** + utilizator simulat |

**Mock** = o dublură falsă pentru `api.ts`, căreia îi spun ce să răspundă. Testele **nu au nevoie de serverul Java**, sunt rapide și dau mereu același rezultat:

```tsx
vi.mock("../api");                                       // api.ts devine fals
vi.mocked(getDailyStats).mockRejectedValue(new Error()); // „serverul e căzut”
render(<TodayStats refreshKey={0} />);
expect(await screen.findByText(/posture-api nu răspunde/)).toBeInTheDocument();
```

- `render(...)` desenează componenta într-un browser simulat (**jsdom**);
- `screen.getByText`, `getByLabelText`, `getByRole` caută elemente **cum le vede utilizatorul** (după text, etichetă, rol), nu după clase CSS;
- `findBy...` **așteaptă** să apară elementul (datele vin asincron);
- `userEvent.type(...)`, `userEvent.click(...)` simulează un om care scrie și dă click.

Testul formularului a prins o problemă reală: cu `min={1}` pe câmp, **browserul** bloca trimiterea și arăta propria bulă, deci mesajul meu nu apărea niciodată. Rezolvarea: `noValidate` pe formular.

### Întrebări de interviu (zilele 6–10)

| Întrebare | Răspuns scurt |
|---|---|
| Ce e „lifting state up”? | starea folosită de mai multe componente urcă în părintele lor comun și coboară prin props |
| Ce e un input controlat? | valoarea câmpului stă în state; câmpul doar o afișează, `onChange` o actualizează |
| De ce `event.preventDefault()`? | altfel trimiterea formularului reîncarcă toată pagina |
| De ce validezi și în browser, și pe server? | browser = mesaje rapide; server = siguranță, pentru că cererile pot veni și din alte locuri |
| Ce e cleanup-ul din `useEffect`? | funcția din `return`; rulează înainte de efectul următor sau când componenta dispare (oprește cronometre, ignoră răspunsuri vechi) |
| Ce se întâmplă fără `clearInterval`? | cronometrele se adună și cererile se dublează |
| Ce e `localStorage`? | memorie de texte a browserului, păstrată după refresh; doar pentru preferințe, nu pentru date importante |
| Cum faci tema întunecată? | variabile CSS + `data-theme` pe `<html>`; aceleași variabile, alte valori |
| Ce e un media query? | reguli CSS aplicate doar în anumite condiții (ex. ecran sub 720px) |
| Ce înseamnă accesibilitate la tine? | butoane reale, etichete legate de câmpuri, contur la Tab, contrast, `aria-*` |
| De ce mock-uri în teste? | testele nu depind de server: rapide, stabile, pot simula și erori |
| `getByText` vs `findByText`? | `get` caută acum; `find` așteaptă să apară (pentru date încărcate asincron) |

---

## 8. CI cu GitHub Actions (Ziua 11)

**CI (Continuous Integration)** = la fiecare `git push`, GitHub pornește o mașină Linux curată și verifică automat proiectul. Fișierul: [.github/workflows/ci.yml](.github/workflows/ci.yml).

Pașii, în ordine (dacă unul pică, restul nu mai rulează și commit-ul primește ❌):

| Pas | Comanda | Ce prinde |
|---|---|---|
| 1. descarc codul | `actions/checkout@v5` | — |
| 2. instalez Node 24 | `actions/setup-node@v5` (+ cache npm) | — |
| 3. dependențele | `npm ci` | `package.json` și `package-lock.json` care nu se potrivesc |
| 4. lint | `npm run lint` | cod suspect (variabile nefolosite, greșeli comune) |
| 5. teste | `npm test` | o componentă sau o funcție stricată (cele 17 teste) |
| 6. build | `npm run build` | **erori de tipuri TypeScript** (`tsc -b`) și erori de build |
| 7. salvez `dist/` | `actions/upload-artifact@v4` | — (site-ul gata construit, descărcabil 7 zile) |

**`npm ci` vs `npm install`:** `npm install` poate actualiza `package-lock.json`; `npm ci` șterge `node_modules`, instalează **exact** ce scrie în lock și pică dacă ceva nu se potrivește. În CI vreau rezultate identice la fiecare rulare, deci `npm ci`.

**De ce nu are nevoie de posture-api pornit:** testele folosesc **mock-uri** pentru `fetch` (Ziua 10), deci nu fac cereri reale.

Același tip de pipeline există și în [posture-api](https://github.com/vantohi923/posture-api) (teste Java, ShellCheck, imagine Docker); explicația completă a cuvintelor din YAML e acolo, în `COD_EXPLICAT.md`, secțiunea 10.

### Întrebări de interviu

| Întrebare | Răspuns scurt |
|---|---|
| Ce verifică CI-ul tău pe frontend? | lint, 17 teste, verificarea tipurilor TypeScript și build-ul; la final salvez `dist/` ca artefact |
| De ce build-ul în CI, dacă am teste? | testele nu verifică toate tipurile; `tsc -b` din build prinde erorile de TypeScript din tot proiectul |
| Ce e un artefact? | un fișier produs de pipeline și păstrat (aici: site-ul construit); la deploy (Ziua 12), exact `dist/` ajunge în S3 |

---

## 9. Cheia API în formularul de setări (Ziua 12)

**De ce:** din Ziua 22 a [posture-api](https://github.com/vantohi923/posture-api), serverul cere headerul `X-API-Key` la tot ce modifică date. Dashboard-ul doar citește, **cu o excepție**: `PUT /api/settings`.

**De ce nu pun cheia direct în cod (sau în `.env` cu `VITE_...`)?** Tot ce ajunge în JavaScript-ul din `dist/` poate fi citit de oricine deschide pagina (F12 → Sources). O cheie scrisă acolo **nu mai e secretă**. Variabilele `VITE_...` sunt și ele copiate în codul final, deci nu sunt pentru secrete. Soluția simplă: cheia o scrie **utilizatorul**, în formular.

**Ce s-a schimbat:**

| Fișier | Schimbare |
|---|---|
| `api.ts` | `updateSettings(alertAfterSeconds, apiKey)` trimite `"X-API-Key": apiKey` în `headers`; la `401` aruncă eroarea „Cheia API e greșită sau lipsește.” |
| `SettingsForm.tsx` | câmp nou `type="password"` (cheia apare ca puncte, nu se vede într-o captură sau un video) cu `<label>` legat prin `htmlFor`; fără cheie nu trimit nimic; după o salvare **reușită** cheia rămâne în `localStorage` |
| `SettingsForm.css` | câmpul cheii e mai lat, dar `max-width: 100%` pe telefon |
| `SettingsForm.test.tsx` | 2 teste noi: „nu trimite fără cheie” și „completează cheia salvată”; testul de salvare verifică `updateSettings(5, "cheia-mea")` și `localStorage` |

**Inițializare leneșă:** `useState(() => localStorage.getItem(...) ?? "")`. Când dai `useState` o **funcție**, React o apelează o singură dată, la prima afișare. Cu `useState(localStorage.getItem(...))`, citirea ar rula la fiecare randare, degeaba.

**De ce salvez cheia doar după un răspuns reușit:** ca să nu rămână în browser o cheie greșită.

**Limită (spusă sincer):** `localStorage` poate fi citit de orice JavaScript din pagină. Dacă site-ul ar avea o vulnerabilitate XSS, cheia ar putea fi furată. Pentru utilizatori reali: login + JWT, cu token care expiră (Spring Security pe server).

### Întrebări de interviu

| Întrebare | Răspuns scurt |
|---|---|
| Unde ții un secret într-o aplicație React? | **nicăieri în cod**: tot ce e în bundle e public. Secretele stau pe server; în browser doar ce introduce utilizatorul (sau un token de sesiune primit după login) |
| Sunt sigure variabilele `VITE_...`? | nu, sunt copiate în JavaScript-ul final; sunt pentru configurări publice (ex. adresa API-ului) |
| Ce face `type="password"`? | ascunde textul pe ecran; **nu** criptează nimic. Cheia e protejată pe drum doar de HTTPS |
| De ce `useState(() => ...)`? | inițializare leneșă: funcția rulează doar la prima afișare |
