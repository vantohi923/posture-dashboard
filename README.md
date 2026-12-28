# posture-dashboard

[![CI](https://github.com/vantohi923/posture-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/vantohi923/posture-dashboard/actions/workflows/ci.yml)

Dashboard web în **React + TypeScript + CSS** pentru [posture-api](https://github.com/vantohi923/posture-api) (backend Java / Spring Boot), care primește datele de la [posture-monitor-ml](https://github.com/vantohi923/posture-monitor-ml) (camera + modelul ML, în Python).

Arată **cât ai stat drept sau cocoșat** azi și în ultima săptămână, lista sesiunilor de lucru și setarea alertei.

> **Online:** **[posture-dashboard-sage.vercel.app](https://posture-dashboard-sage.vercel.app)** (Vercel, se republică singur la fiecare push), cu datele de la [posture-api din AWS](https://posture-vali.duckdns.org/swagger-ui.html).
>
> **Stadiu:** Zilele 0–13 ✅ — statistici de azi, grafic pe 7 zile (doar CSS), sesiuni cu detalii la click, formularul de setări, reîmprospătare la 10 s, temă luminoasă/întunecată, adaptat pentru telefon, **19 teste** care trec, **CI cu GitHub Actions** (lint + teste + build la fiecare push), salvarea setărilor cere **cheia API** a serverului. Urmează: deploy pe AWS.

![Dashboard-ul online, cu date reale trimise de aplicația ML](docs/dashboard.png)

Explicația fiecărui fișier, pe înțelesul unui începător: **[COD_EXPLICAT.md](COD_EXPLICAT.md)**.

---

## Cum se leagă cele 3 proiecte

```mermaid
flowchart LR
    A(("app.py<br/>Python + ML")) -- "perioade de postură" --> B(("posture-api<br/>Java :8080"))
    B --> C[("PostgreSQL")]
    D(("posture-dashboard<br/>React :5173")) -- "fetch: JSON" --> B
```

```
posture-monitor-ml   → VEDE postura (camera, modelul ML)
posture-api          → ȚINE MINTE și CALCULEAZĂ (Java, bază de date)
posture-dashboard    → ARATĂ frumos (React, în browser)   ← acest repository
```

---

## Ce va arăta

```
┌─────────────────────────────────────────────────────────────┐
│  🪑 Posture Dashboard                              🌙 / ☀️   │
├───────────────┬───────────────┬─────────────────────────────┤
│ Drept azi     │ Cocoșat azi   │ Postură greșită             │
│ 6 min 15 s    │ 2 min         │ ████░░░░░░  24 %            │
├───────────────┴───────────────┴─────────────────────────────┤
│ Ultimele 7 zile (% postură greșită)                         │
│   ▇    ▅    ▆    ▃    ▇    ▂    ▅                           │
│  Lu   Ma   Mi   Jo   Vi   Sâ   Du                           │
├──────────────────────────────┬──────────────────────────────┤
│ Sesiuni                      │ Detalii sesiune #3           │
│ #3 azi 16:50 · 20 min  ◄     │ 16:50 drept    5 min         │
│ #2 ieri 10:02 · 45 min       │ 16:55 cocoșat  40 s          │
├──────────────────────────────┴──────────────────────────────┤
│ Setări: alertă după [ 3 ] secunde        [ Salvează ]       │
└─────────────────────────────────────────────────────────────┘
```

---

## Regulile codului: nivel junior / internship

Scopul e un cod pe care **îl pot explica rând cu rând la interviu**.

| Folosim ✅ | Evităm ❌ (și de ce) |
|---|---|
| componente funcție, `useState`, `useEffect` | Redux, Zustand, Context complicat — prea mult pentru o pagină |
| `fetch` + `async/await`, toate cererile într-un singur fișier (`api.ts`) | React Query, Axios, biblioteci de cache — ascund ce se întâmplă |
| **CSS scris de mână** (flexbox, grid, variabile CSS) | Tailwind, Bootstrap, Material UI — vreau să se vadă că știu CSS |
| graficul săptămânal din `div`-uri și CSS | biblioteci de grafice — un grafic cu bare e simplu de făcut singur |
| `type` TypeScript simple pentru datele de la server | tipuri generice complicate |
| o singură pagină | router, mai multe pagini — nu e nevoie |
| nume de componente în engleză, comentarii în română | — |

---

## Structura (la final)

```
src/
├── main.tsx              ← pornirea: pune <App /> în pagină
├── App.tsx               ← pagina: așază componentele
├── index.css             ← culori (variabile), fonturi, layout general
├── api.ts                ← TOATE cererile către posture-api (un singur loc)
├── types.ts              ← forma datelor de la server (Session, DailyStats...)
├── setupTests.ts        ← pregătirea testelor
├── utils/
│   ├── format.ts         ← 375 → "6 min 15 s", date frumoase       (+ format.test.ts)
│   ├── validation.ts     ← verifică pragul alertei (1–600)          (+ validation.test.ts)
│   └── theme.ts          ← tema citită / salvată în localStorage
└── components/
    ├── Header.tsx        + Header.css          (titlu, ora actualizării, butonul de temă)
    ├── ThemeToggle.tsx
    ├── StatCard.tsx      + StatCard.css        (un card refolosibil)        (+ test)
    ├── TodayStats.tsx                          (cele 3 carduri de azi)       (+ test)
    ├── WeeklyChart.tsx   + WeeklyChart.css     (graficul cu bare)
    ├── SessionList.tsx   + SessionList.css
    ├── SessionDetails.tsx + SessionDetails.css
    └── SettingsForm.tsx  + SettingsForm.css                              (+ test)
```

---

## Ce endpoint-uri folosim din posture-api

| Cerere | Pentru |
|---|---|
| `GET /api/stats/daily?date=2027-01-10` | cardurile de azi + fiecare bară din graficul săptămânal |
| `GET /api/sessions` | lista sesiunilor |
| `GET /api/sessions/{id}/events` | detaliile unei sesiuni |
| `GET /api/settings`, `PUT /api/settings` | formularul de setări; `PUT` cere headerul `X-API-Key` (Ziua 12) |

---

## Planul pe zile

Fiecare zi = o bucată mică, scrisă pas cu pas, testată în browser, apoi commit.

| Zi | Ce fac | Ce învăț (concepte React / web) | Stadiu |
|---|---|---|---|
| **0** | generez proiectul cu Vite, îl pornesc | `npm install`, `npm run dev`, structura proiectului, hot reload | ✅ |
| **1** | șterg pagina demo; fac `Header` și `StatCard` | **componente**, **JSX**, **props**, CSS: flexbox și grid | ✅ |
| **2** | activez **CORS** în posture-api; `api.ts` + `types.ts`; cardurile iau datele reale | `fetch`, `async/await`, **`useState`**, **`useEffect`**, tipuri TypeScript, CORS | ✅ |
| **3** | stările „se încarcă…”, „nu există date” și „serverul nu răspunde”; `format.ts` (375 → „6 min 15 s”) | randare condiționată, tratarea erorilor, funcții pure | ✅ |
| **4** | graficul pe 7 zile, din `div`-uri și CSS | `Promise.all`, `map` pe liste, `key`, înălțimi calculate în CSS | ✅ |
| **5** | lista sesiunilor (zi, oră, durată, „în desfășurare”) | liste, formatarea datelor (`Date`), componente mici | ✅ |
| **6** | click pe o sesiune → detaliile ei | **state ridicat în părinte** („lifting state up”), `onClick`, `key` care resetează o componentă, ignorarea răspunsurilor vechi | ✅ |
| **7** | formularul de setări (citește + salvează cu `PUT`) | **input controlat**, `onSubmit`, validare în browser + mesajul de eroare de la server (400) | ✅ |
| **8** | reîmprospătare automată la 10 s; tema luminoasă / întunecată salvată în browser | `setInterval` + **cleanup în `useEffect`**, `localStorage`, variabile CSS | ✅ |
| **9** | arată bine pe telefon; accesibilitate (butoane reale, `label`, contur la Tab, contrast) | **media queries**, `focus-visible`, `aria-*`, `prefers-reduced-motion` | ✅ |
| **10** | 17 teste (Vitest + React Testing Library); `npm run build` | teste pentru funcții și componente, **mock-uri** pentru server | ✅ |
| **11** | **CI** cu GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)): `npm ci`, lint, teste, build; folderul `dist/` salvat ca artefact; insigna „CI passing” | ce e CI, YAML, `npm ci` vs `npm install`, cache npm | ✅ |
| **12** | câmpul **Cheie API** în formularul de setări (`type="password"`, păstrată în `localStorage` după o salvare reușită); mesaj clar la `401`; 2 teste noi (19) | headere proprii în `fetch`, de ce un secret nu poate sta în codul React, `localStorage`, inițializare leneșă în `useState(() => ...)` | ✅ |
| **13** | **online pe Vercel**: conectat la GitHub (deploy automat la fiecare push pe `main`), `VITE_API_URL=https://posture-vali.duckdns.org`; pe server `CORS_ORIGIN` = adresa Vercel | hosting static, variabile de build, CORS între domenii, mixed content (de ce și API-ul trebuie pe HTTPS) | ✅ |

---

## Conceptele React, pe scurt (le folosim pe rând)

| Concept | Pe scurt | Exemplu din proiect |
|---|---|---|
| **Componentă** | o funcție care întoarce bucata de pagină (JSX) | `StatCard` = un card |
| **JSX** | HTML scris în TypeScript | `<h2>{title}</h2>` |
| **props** | datele pe care părintele i le dă unei componente | `<StatCard title="Drept azi" value="6 min" />` |
| **state** (`useState`) | „memoria” componentei; când se schimbă, React redesenează | statisticile primite de la server |
| **effect** (`useEffect`) | cod care rulează *după* afișare (ex. cererea la server) | „când apare pagina, cere statisticile” |
| **randare condiționată** | arăt altceva în funcție de stare | „se încarcă…” / eroare / datele |
| **liste + `key`** | `array.map(...)` → câte un element pentru fiecare rând | lista sesiunilor |
| **input controlat** | valoarea din câmp e ținută în state | pragul alertei în formular |

---

## Cum arată codul (nivelul țintă)

**O componentă cu props** — doar afișează ce primește:

```tsx
type StatCardProps = {
  title: string;
  value: string;
};

function StatCard({ title, value }: StatCardProps) {
  return (
    <div className="stat-card">
      <p className="stat-card__title">{title}</p>
      <p className="stat-card__value">{value}</p>
    </div>
  );
}
```

**Cererea la server** — toate stau în `api.ts`:

```ts
const API_URL = "http://localhost:8080";

export async function getDailyStats(date: string): Promise<DailyStats> {
  const response = await fetch(`${API_URL}/api/stats/daily?date=${date}`);
  if (!response.ok) {
    throw new Error("Serverul a raspuns cu " + response.status);
  }
  return response.json();
}
```

**State + effect** — „când apare componenta, cere datele și ține-le minte”:

```tsx
function TodayStats() {
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDailyStats(today())
      .then((data) => setStats(data))
      .catch(() => setError("posture-api nu raspunde"));
  }, []);   // [] = o singură dată, la prima afișare

  if (error) return <p className="error">{error}</p>;
  if (stats === null) return <p>Se încarcă...</p>;

  return <StatCard title="Postură greșită" value={stats.badPosturePercent + " %"} />;
}
```

---

## Rulare

Cerințe: **Node.js 20+** și, pentru date reale, **posture-api pornit** pe `http://localhost:8080`.

```powershell
cd E:\An3\posture-dashboard
npm install        # doar prima dată (sau după ce se adaugă o bibliotecă)
npm run dev        # pornește pe http://localhost:5173
```

| Comandă | Ce face | Echivalentul din Java |
|---|---|---|
| `npm install` | descarcă bibliotecile în `node_modules/` | `.\mvnw` descarcă în `~/.m2` |
| `npm run dev` | server de dezvoltare cu hot reload | `.\mvnw spring-boot:run` |
| `npm run build` | versiunea finală, optimizată, în `dist/` | `.\mvnw package` → `.jar` |
| `npm test` | rulează cele 19 teste (nu au nevoie de server) | `.\mvnw test` |
| `npm run lint` | verifică automat codul (Oxlint) | — |

> Un singur server pe port: dacă `npm run dev` spune *„Found another Vite dev process”*, serverul rulează deja în alt terminal (în VS Code apare ca **„node”** în lista de terminale).

---

## Tehnologii

| Ce | Versiune | Pentru ce |
|---|---|---|
| React | 19 | interfața, din componente |
| TypeScript | — | JavaScript cu tipuri: greșelile apar înainte de rulare |
| Vite | 8 | pornește proiectul, hot reload, build |
| CSS | — | stilul, scris de mână (flexbox, grid, variabile, media queries) |
| Oxlint | — | verifică automat codul (linter) |
| Vitest + React Testing Library + jsdom | — | teste (Ziua 10) |
| GitHub Actions | — | CI: lint, teste, build la fiecare push (Ziua 11) |
