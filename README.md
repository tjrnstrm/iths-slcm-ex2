# Task Manager

[![Tests](https://github.com/tjrnstrm/iths-slcm-ex2/actions/workflows/tests.yml/badge.svg)](https://github.com/tjrnstrm/iths-slcm-ex2/actions/workflows/tests.yml)

Ett enkelt ärendehanteringssystem där man skapar, slutför och tar bort arbetsuppgifter. Utöver själva appen innehåller projektet automatiserade enhetstester (Vitest) och E2E-tester (Playwright), loggning, en monitoreringspanel och en inbyggd incidentsimulering för att öva på att upptäcka och åtgärda fel.

![Task Manager](docs/screenshots/app.png)

## Innehåll

- [Funktioner](#funktioner)
- [Teknik](#teknik)
- [Kom igång](#kom-igång)
- [Köra testerna](#köra-testerna)
- [Testresultat](#testresultat)
- [VG: ytterligare tester](#vg-ytterligare-tester)
- [GitHub Actions](#github-actions)
- [Loggning](#loggning)
- [Monitorering](#monitorering)
- [Incident: lagringsfel](#incident-lagringsfel)
- [Analys och reflektion](#analys-och-reflektion)
- [Projektstruktur](#projektstruktur)

## Funktioner

- Skapa en uppgift med titel och beskrivning via **+**-knappen uppe till höger. En uppgift utan titel avvisas.
- Varje uppgift har statusen **In progress** (Pågående) eller **Completed** (Slutförd). Nya uppgifter är alltid In progress.
- Markera en uppgift som slutförd med bockknappen. Ett nytt klick ångrar.
- Ta bort en uppgift med soptunnan.
- Uppgifterna visas i två listor, *In progress* och *Completed*, med en sammanfattning av hur många som är slutförda.
- Allt sparas i `localStorage` och finns kvar när sidan laddas om.

Gränssnittet är på engelska. Statusarna motsvarar uppgiftens krav: *In progress* = Pågående och *Completed* = Slutförd.

## Teknik

| Område | Verktyg |
|---|---|
| Applikation | React 19 med TypeScript, byggd med Vite |
| Styling | Tailwind CSS |
| Lagring | `localStorage` (ingen backend) |
| Enhetstester | Vitest |
| E2E-tester | Playwright (Chromium) |
| Loggning och monitorering | Egen lösning: `src/lib/logger.ts` och `src/lib/monitor.ts` |

Projektet använder TypeScript, som är JavaScript med typer. All kod kompileras till vanlig JavaScript.

## Kom igång

Kräver **Node.js 22** eller senare.

```bash
npm install
npm run dev
```

Öppna sedan http://localhost:5173.

Andra kommandon:

```bash
npm run build     # typkontroll och produktionsbygge till dist/
npm run preview   # servera det byggda resultatet
npm run lint      # ESLint
```

## Köra testerna

### Enhetstester (Vitest)

```bash
npm test              # kör alla enhetstester en gång
npm run test:watch    # kör om testerna vid varje filändring
```

Testfilerna ligger bredvid koden de testar, i `src/lib/*.test.ts`.

### E2E-tester (Playwright)

Första gången behöver webbläsaren laddas ner:

```bash
npx playwright install chromium
```

Kör sedan:

```bash
npm run test:e2e              # kör alla E2E-tester
npx playwright test --ui      # grafiskt läge, steg för steg
npx playwright show-report    # öppna HTML-rapporten från senaste körningen
```

Inga manuella steg behövs. Playwright bygger appen och startar den själv på port 4173 (se `webServer` i `playwright.config.ts`), så den krockar inte med en dev-server som redan är igång. Varje test körs i en egen tom webbläsare, så localStorage är tomt från början.

## Testresultat

Det här avsnittet visar G-delens tester. VG-testerna och den fullständiga sviten (17 enhetstester och 7 E2E-tester) finns under [VG: ytterligare tester](#vg-ytterligare-tester).

### Enhetstester: 10 av 10 godkända

```
 ✓ src/lib/logger.test.ts > logger > formats time as HH:MM:SS with leading zeros
 ✓ src/lib/logger.test.ts > logger > writes INFO lines with timestamp and message to console.info
 ✓ src/lib/logger.test.ts > logger > writes ERROR lines to console.error and passes the original error along
 ✓ src/lib/monitor.test.ts > monitor > counts only ERROR log entries as errors
 ✓ src/lib/monitor.test.ts > monitor > persists counters so a new monitor (after reload) continues from them
 ✓ src/lib/tasks.test.ts > createTask > creates a task with the given title and description, status In progress
 ✓ src/lib/tasks.test.ts > createTask > throws a ValidationError when the title is missing
 ✓ src/lib/tasks.test.ts > completeTask > changes the status of the matching task to Completed and leaves others untouched
 ✓ src/lib/tasks.test.ts > deleteTask > removes the task with the given id from the list
 ✓ src/lib/tasks.test.ts > countCompleted > counts only tasks with status Completed

 Test Files  3 passed (3)
      Tests  10 passed (10)
```

![Vitest-körning](docs/screenshots/vitest-run.png)

De fem testerna i `tasks.test.ts` motsvarar kraven i uppgiften:

| Krav | Test |
|---|---|
| En uppgift kan skapas med korrekt information | `createTask > creates a task with the given title and description…` |
| En uppgift kan inte skapas utan titel | `createTask > throws a ValidationError when the title is missing` |
| Status kan ändras till Slutförd | `completeTask > changes the status of the matching task to Completed…` |
| En uppgift kan tas bort | `deleteTask > removes the task with the given id from the list` |
| Antalet slutförda beräknas korrekt | `countCompleted > counts only tasks with status Completed` |

Testerna i `logger.test.ts` och `monitor.test.ts` säkrar loggformatet och felräkningen.

### E2E-tester: 3 av 3 godkända

```
Running 3 tests using 3 workers
  ✓  [chromium] › e2e/tasks.spec.ts › creates a task and shows it in the list
  ✓  [chromium] › e2e/tasks.spec.ts › completes a task and shows the Completed status
  ✓  [chromium] › e2e/tasks.spec.ts › deletes a task so it is no longer shown
  3 passed
```

![Playwright-rapport](docs/screenshots/playwright-report.png)

| Flöde | Vad testet gör |
|---|---|
| 1. Skapa uppgift | Öppnar appen, fyller i titel och beskrivning, klickar *Create task* och kontrollerar att uppgiften visas under *In progress*. |
| 2. Slutför uppgift | Skapar en uppgift, klickar bockknappen och kontrollerar att den hamnar under *Completed*, att knappen är markerad och att sammanfattningen visar "1 of 1 completed". |
| 3. Ta bort uppgift | Skapar en uppgift, klickar soptunnan och kontrollerar att den inte längre visas och att "No tasks yet." syns. |

### Fångar testerna verkligen fel?

Ett test som aldrig kan bli rött testar ingenting, så båda sviterna kontrollerades genom att tillfälligt förstöra koden:

- I `tasks.ts` togs titelkontrollen bort, `deleteTask` fick behålla alla uppgifter och `countCompleted` fick räkna alla. Exakt de tre motsvarande enhetstesterna blev röda.
- I appen fick bockknappen sluta ändra status och soptunnan sluta ta bort. E2E-testerna för att slutföra och ta bort blev röda, men testet för att skapa var fortfarande grönt.

Koden återställdes efteråt och alla tester blev gröna igen.

## VG: ytterligare tester

G-testerna kontrollerar att det fungerar när allt går rätt. VG-testerna kontrollerar vad som händer när det inte gör det. De valdes utifrån fyra frågor:

| Fråga | Krav i uppgiften | Enhetstester | E2E-tester |
|---|---|---|---|
| Vad händer om användaren skriver fel? | Tomma eller ogiltiga inmatningar | 2 | 1 |
| Finns datan kvar efter omladdning? | Uppgifter kvar efter siduppdatering | 1 | 1 |
| Vad händer när sparandet misslyckas? | Fel vid lagring | 2 | 1 |
| Vilka konstiga lägen kan uppstå? | Ytterligare gränsfall | 2 | 1 |

Totalt 7 nya enhetstester och 4 nya E2E-tester (kravet är minst 3 respektive 2).

### Nya enhetstester och motivering

| Test | Fil | Varför det är valt |
|---|---|---|
| `rejects a title that only contains whitespace` | `tasks.test.ts` | "   " ser ifyllt ut men är tomt. Det är den vanligaste vägen förbi en enkel `if (!title)`. |
| `trims surrounding whitespace from title and description` | `tasks.test.ts` | Mellanslag som skrivits av misstag ska inte sparas. Testet skyddar mot att `trim()` tas bort. |
| `leaves the list unchanged when the id does not exist` | `tasks.test.ts` | Ett gammalt id, t.ex. från en annan flik, får inte ändra någon annan uppgift. |
| `loads exactly the tasks that were saved` | `storage.test.ts` | Det som sparas måste komma tillbaka oförändrat. Det är grunden för att uppgifterna överlever en omladdning. |
| `returns an empty list and logs an ERROR when stored data is corrupt` | `storage.test.ts` | Trasig data får inte krascha appen, och felet ska synas i loggen. |
| `throws a StorageError with the original cause when localStorage fails` | `storage.test.ts` | Ett riktigt `QuotaExceededError` fångas, och grundorsaken följer med till loggen. |
| `fails to save during the simulated incident and recovers afterwards` | `storage.test.ts` | Incidenten stoppar sparandet, och efter återställning fungerar det igen. |

Vitest körs i Node, som saknar localStorage. `storage.test.ts` ersätter den därför med en version i minnet (`vi.stubGlobal`) och spelar in konsolanropen (`vi.spyOn(console, "error")`), så att testet kan kontrollera att felet loggades.

### Nya E2E-tester och motivering

| Test | Varför det är valt |
|---|---|
| `keeps tasks and their status after a page reload` | Det enda sättet att bevisa att localStorage används hela vägen. Statusen ska också överleva omladdningen. |
| `rejects empty and whitespace-only titles without creating a task` | Användaren ser felet, modalen ligger kvar, ingen uppgift skapas och båda försöken räknas som fel i monitoreringen. |
| `storage incident: the failed save is logged and counted, and the app recovers` | Hela incidentflödet från uppgiften, automatiserat: aktivera felet, försök spara, kontrollera ERROR-raden i konsolen och panelen och att felräknaren ökar, återställ och spara igen. |
| `starts with an empty list and records the error when stored data is corrupt` | Trasig data vid start ger en tom lista i stället för en vit sida, och felet räknas. |

Testerna ligger i `e2e/edge-cases.spec.ts`. De använder `page.reload()` för omladdning, `page.on("console")` för att läsa konsolens loggrader och `page.addInitScript()` för att lägga in trasig data innan appen startar.

### Fullständigt testresultat: 17 enhetstester och 7 E2E-tester

```
 ✓ src/lib/logger.test.ts > logger > formats time as HH:MM:SS with leading zeros
 ✓ src/lib/logger.test.ts > logger > writes INFO lines with timestamp and message to console.info
 ✓ src/lib/logger.test.ts > logger > writes ERROR lines to console.error and passes the original error along
 ✓ src/lib/monitor.test.ts > monitor > counts only ERROR log entries as errors
 ✓ src/lib/monitor.test.ts > monitor > persists counters so a new monitor (after reload) continues from them
 ✓ src/lib/tasks.test.ts > createTask > creates a task with the given title and description, status In progress
 ✓ src/lib/tasks.test.ts > createTask > throws a ValidationError when the title is missing
 ✓ src/lib/tasks.test.ts > createTask > rejects a title that only contains whitespace
 ✓ src/lib/tasks.test.ts > createTask > trims surrounding whitespace from title and description
 ✓ src/lib/tasks.test.ts > completeTask > changes the status of the matching task to Completed and leaves others untouched
 ✓ src/lib/tasks.test.ts > completeTask > leaves the list unchanged when the id does not exist
 ✓ src/lib/tasks.test.ts > deleteTask > removes the task with the given id from the list
 ✓ src/lib/tasks.test.ts > countCompleted > counts only tasks with status Completed
 ✓ src/lib/storage.test.ts > storage > loads exactly the tasks that were saved
 ✓ src/lib/storage.test.ts > storage > returns an empty list and logs an ERROR when stored data is corrupt
 ✓ src/lib/storage.test.ts > storage > throws a StorageError with the original cause when localStorage fails
 ✓ src/lib/storage.test.ts > storage > fails to save during the simulated incident and recovers afterwards

 Test Files  4 passed (4)
      Tests  17 passed (17)
```

```
  ✓  [chromium] › e2e/tasks.spec.ts › creates a task and shows it in the list
  ✓  [chromium] › e2e/tasks.spec.ts › completes a task and shows the Completed status
  ✓  [chromium] › e2e/tasks.spec.ts › deletes a task so it is no longer shown
  ✓  [chromium] › e2e/edge-cases.spec.ts › keeps tasks and their status after a page reload
  ✓  [chromium] › e2e/edge-cases.spec.ts › rejects empty and whitespace-only titles without creating a task
  ✓  [chromium] › e2e/edge-cases.spec.ts › storage incident: the failed save is logged and counted, and the app recovers
  ✓  [chromium] › e2e/edge-cases.spec.ts › starts with an empty list and records the error when stored data is corrupt
  7 passed
```

### Fångar VG-testerna verkligen fel?

Varje nytt test kontrollerades genom att tillfälligt förstöra den kod det skyddar:

| Förstörd kod | Tester som blev röda |
|---|---|
| `trim()` borttaget i `createTask` | whitespace-titel och trimning (enhet), tomma titlar (E2E) |
| Sparar under fel nyckel i localStorage | sparad = laddad (enhet), omladdning och incident (E2E) |
| Trasig data loggas inte | trasig data (enhet och E2E) |
| Incidentflaggan ignoreras | incident (enhet och E2E) |
| Grundorsaken (`cause`) tappas bort | StorageError med cause (enhet) |

G-testerna förblev gröna hela tiden, eftersom de testar annat. Testet för ett okänt id gick inte att få rött med en rimlig ändring som bara det testet märkte. Det dokumenterar ett beteende som redan fungerar.

## GitHub Actions

Workflowet [`.github/workflows/tests.yml`](.github/workflows/tests.yml) körs vid varje push till alla brancher, vid pull requests mot `main` och manuellt via *Run workflow*. Det har två jobb som körs parallellt:

| Jobb | Steg |
|---|---|
| **Unit tests (Vitest)** | `npm ci` → `npm run lint` → `npm test` |
| **E2E tests (Playwright)** | `npm ci` → `npx playwright install --with-deps chromium` → `npm run test:e2e` → laddar upp HTML-rapporten som artefakt |

Om ett enda test misslyckas avslutas steget med en felkod. Jobbet blir då rött, och därmed hela körningen. Statusen syns på flera ställen:

- **Märket** överst i den här README:n är grönt eller rött beroende på senaste körningen på `main`.
- **Actions-fliken** visar en grön bock eller ett rött kryss för varje körning och varje jobb.
- **Commit-listan** på GitHub har samma bock eller kryss bredvid varje commit.
- **Felannoteringar:** Vitest och Playwright skriver felen direkt på körningens sammanfattningssida, med förväntat och faktiskt värde och vilken rad i testet som föll.
- **Playwright-rapporten** laddas upp som artefakt (`playwright-report`) även när testerna misslyckas, med skärmbild av varje fel.

På CI kör Playwright om ett misslyckat test upp till två gånger och sparar en trace vid omkörning, så att tillfälliga fel kan skiljas från riktiga.

### Genomförd körning: lyckad

[Körning #1](https://github.com/tjrnstrm/iths-slcm-ex2/actions/runs/46313444017) startades av pushen som lade till workflowet på `main`. Båda jobben gick igenom: 17 av 17 enhetstester och 7 av 7 E2E-tester.

![Lyckad körning i GitHub Actions](docs/screenshots/actions-run-passed.png)

### Genomförd körning: misslyckad (avsiktlig)

För att visa hur ett misslyckande ser ut pushades en avsiktligt trasig commit till branchen `demo/failing-test`, där `trim()` tagits bort ur `createTask`. Den har aldrig mergats till `main`. [Körning #2](https://github.com/tjrnstrm/iths-slcm-ex2/actions/runs/46313577481) blev röd i båda jobben:

- **Unit tests:** 2 av 17 föll, `rejects a title that only contains whitespace` och `trims surrounding whitespace from title and description`. Annoteringen på sammanfattningssidan visar exakt vad som var fel:
  ```
  AssertionError: expected '  Learn Vitest  ' to be 'Learn Vitest'
   ❯ src/lib/tasks.test.ts:45:24
  ```
- **E2E tests:** `rejects empty and whitespace-only titles without creating a task` föll i alla tre försöken, och de övriga 6 gick igenom.

![Misslyckad körning i GitHub Actions](docs/screenshots/actions-run-failed.png)

Samma bugg fångades alltså av både enhetstesterna och E2E-testerna, men på olika sätt. Enhetstestet pekade ut exakt rad och värde. E2E-testet visade vad användaren skulle ha sett: en uppgift med bara mellanslag gick att skapa.

## Loggning

Alla viktiga händelser loggas till webbläsarens konsol (DevTools → Console) i formatet `[NIVÅ] HH:MM:SS - meddelande`.

| Nivå | Konsolmetod | Används för |
|---|---|---|
| `INFO` | `console.info` | Normala händelser: uppgift skapad, status ändrad, uppgift borttagen |
| `WARN` | `console.warn` | Avsiktliga avvikelser, t.ex. att incidentsimuleringen slås på |
| `ERROR` | `console.error` | Alla fel. De räknas av monitoreringen |

Exempel på loggrader för varje typ av händelse:

```
[INFO] 22:01:07 - Task created: "Learn Vitest"
[INFO] 22:01:07 - Task status changed to Completed: "Learn Vitest"
[INFO] 10:32:10 - Task deleted: "Learn Vitest"
[ERROR] 10:33:00 - Failed to create task: Title is required
[ERROR] 22:01:08 - Failed to save task: "Write the report" - Failed to save tasks to localStorage (QuotaExceededError: Simulated incident: localStorage is unavailable)
[ERROR] 10:36:00 - Failed to load tasks: stored data is not valid JSON
[ERROR] 10:37:00 - Uncaught error: …
```

- **Felmeddelanden innehåller grundorsaken** inom parentes, t.ex. `QuotaExceededError`. Felobjektet skickas också med till `console.error`, så att konsolen visar var i koden felet uppstod.
- **Användaren får ett begripligt meddelande**, t.ex. "Could not save the task. Please try again.", medan den tekniska orsaken bara står i loggen.
- **Trasig data** i localStorage loggas som ERROR, och appen startar då med en tom lista i stället för att krascha.
- **Fel som ingen kod fångar** (`error` och `unhandledrejection`) loggas globalt från `main.tsx`.

Loggraderna syns också i monitoreringspanelen och kan laddas ner som `log.txt`.

## Monitorering

Längst ner i appen finns en hopfällbar panel, **Monitoring**. Även hopfälld visar den antal skapade uppgifter och fel, och en prick som är grön i normalt läge och röd under en incident.

| Del | Visar |
|---|---|
| Tasks created | Antal uppgifter som faktiskt sparats. Räknas först när sparningen lyckats. |
| Errors | Antal ERROR-rader i loggen. Visas i rött när det är fler än 0. |
| Status | *Operational*, eller *Incident: saving fails* när incidentsimuleringen är aktiv. |
| Recent log | De 8 senaste loggraderna, färgade efter nivå. |
| Simulate save failure / Restore normal mode | Slår incidentsimuleringen av och på. |
| Download log.txt | Laddar ner loggen från sessionen som en textfil. |
| Reset metrics | Nollställer räknarna. |

Så fungerar det:

- `monitor.ts` prenumererar på loggern, och varje ERROR ökar felräknaren. Därför räknas alla fel, även sådana som uppstår innan appen hunnit visas.
- Räknarna sparas i localStorage under en egen nyckel och finns kvar efter omladdning tills man trycker på *Reset metrics*.
- Loggraderna sparas bara i minnet (de senaste 200) och försvinner vid omladdning. Ladda ner `log.txt` om de behöver sparas.

## Incident: lagringsfel

### Vad som simuleras

Knappen **Simulate save failure** i monitoreringspanelen slår på ett kontrollerat fel. Så länge det är aktivt kastar `saveTasks` i `src/lib/storage.ts` samma fel som webbläsaren ger när localStorage är full eller blockerad:

```ts
if (isSaveFailureSimulated()) {
  throw new DOMException("Simulated incident: localStorage is unavailable", "QuotaExceededError");
}
```

Felet sitter i lagringen, inte i en enskild knapp. Därför misslyckas all sparning medan det är aktivt: nya uppgifter, statusändringar och borttagningar. Det är så en verklig lagringsincident beter sig. Flaggan sparas så att incidenten finns kvar efter omladdning, tills den stängs av.

### Så återskapar du incidenten

1. Starta appen och skapa några uppgifter.
2. Öppna **Monitoring** längst ner och notera *Tasks created* och *Errors*.
3. Klicka **Simulate save failure**.
4. Försök skapa en ny uppgift, t.ex. "Write the report".
5. Öppna webbläsarens konsol och titta på panelen.
6. Klicka **Restore normal mode** och skapa samma uppgift igen.

### Vad som hände

| Steg | Tasks created | Errors | Status |
|---|---|---|---|
| Normalt läge, tre uppgifter skapade | 3 | 0 | Operational |
| Felet aktiverat, "Write the report" försöker sparas | 3 | **1** | Incident: saving fails |
| Normalt läge återställt, samma uppgift skapas igen | **4** | 1 | Operational |

Uppgiften sparades inte. Modalen stängdes inte, behöll det användaren skrivit och visade ett felmeddelande:

![Felmeddelande i modalen](docs/screenshots/incident-modal.png)

Monitoreringen visade att något var fel, och loggen visade vad:

![Monitoreringspanelen under incidenten](docs/screenshots/incident-monitoring.png)

```
[INFO] 22:01:07 - Task created: "Learn Vitest"
[INFO] 22:01:07 - Task created: "Learn Playwright"
[INFO] 22:01:07 - Task created: "Set up GitHub Actions"
[INFO] 22:01:07 - Task status changed to Completed: "Learn Vitest"
[WARN] 22:01:08 - Incident simulation enabled: saving tasks will fail
[ERROR] 22:01:08 - Failed to save task: "Write the report" - Failed to save tasks to localStorage (QuotaExceededError: Simulated incident: localStorage is unavailable)
[INFO] 22:01:09 - Incident simulation disabled: normal mode restored
[INFO] 22:01:09 - Task created: "Write the report"
```

### Hur incidenten upptäcktes

1. **Användaren märkte det.** Modalen visade "Could not save the task. Please try again." och uppgiften dök inte upp i listan.
2. **Monitoreringen visade det.** *Errors* gick från 0 till 1 och blev röd, pricken blev röd och statusen bytte till *Incident: saving fails*. Det syns även med panelen hopfälld.
3. **Loggen förklarade det.** ERROR-raden visar *vad* som misslyckades (att spara "Write the report") och *varför* (`QuotaExceededError`, localStorage otillgänglig). WARN-raden strax före visar *när* problemet började.

### Orsak och hur det skulle åtgärdas

I en riktig drift kan localStorage sluta ta emot data av flera skäl. Den kan vara full (ungefär 5 MB per webbplats), avstängd av användaren eller blockerad i vissa privata lägen. Det som behöver göras:

- **Kortsiktigt:** låt användaren försöka igen utan att förlora det hen skrivit. Det gör appen redan, eftersom modalen inte töms vid fel. Rensa gammal data eller be användaren frigöra utrymme.
- **Långsiktigt:** spara uppgifterna i en backend med databas och använd localStorage bara som tillfällig kö som synkas när servern svarar igen.
- **Larm:** skicka felräknaren till en extern monitoreringstjänst som larmar när felandelen är hög under flera minuter, i stället för att förlita sig på att någon tittar i panelen.

### Återställning och verifiering

Efter **Restore normal mode** skapades samma uppgift igen. Fyra saker bekräftade att problemet var löst:

- Uppgiften syns i listan och finns kvar efter omladdning.
- *Tasks created* ökade från 3 till 4.
- *Errors* stod kvar på 1, alltså inga nya fel.
- Status är *Operational*, och loggen visar `[INFO] … Task created: "Write the report"`.

![Efter återställning](docs/screenshots/incident-resolved.png)

## Analys och reflektion

### Vilka typer av fel upptäcktes med enhetstester respektive E2E-tester?

De flesta fel som testerna fångade var **avsiktligt inlagda**. Varje test kontrollerades genom att tillfälligt förstöra koden det skyddar (se [Fångar testerna verkligen fel?](#fångar-testerna-verkligen-fel) och [Fångar VG-testerna verkligen fel?](#fångar-vg-testerna-verkligen-fel)). Felen delade sig tydligt i två sorter:

| | Enhetstester (Vitest) | E2E-tester (Playwright) |
|---|---|---|
| **Typ av fel** | Logikfel i en enskild funktion | Fel i hur delarna hänger ihop, sett från användaren |
| **Exempel som fångades** | Titelkontrollen borttagen, `trim()` borttaget, `deleteTask` filtrerade fel, `countCompleted` räknade alla, fel nyckel i localStorage, trasig data loggades inte, grundorsaken (`cause`) tappades bort | Bockknappen ändrade inte status, soptunnan tog inte bort, uppgifter försvann vid omladdning, felmeddelandet visades inte, felräknaren ökade inte |
| **Vad testet sa** | Exakt rad och värde, t.ex. `expected '  Learn Vitest  ' to be 'Learn Vitest'` på `tasks.test.ts:45` | Vad användaren skulle ha sett, t.ex. att en uppgift med bara mellanslag gick att skapa |
| **Tid** | Under en sekund för alla 17 | Några sekunder per test |

Två iakttagelser:

- **Vissa fel kan bara E2E-testerna hitta.** När bockknappen slutade ändra status var alla enhetstester fortfarande gröna, eftersom funktionen `setTaskStatus` fungerade. Felet låg i hur knappen använde den. Omvänt pekade E2E-testerna aldrig ut *vilken rad* som var fel.
- **E2E-sviten fångar också byggfel.** Under ett av försöken att förstöra koden blev det ett TypeScript-fel, och Playwright stoppade med `webServer was not able to start` innan något test hann köras. Eftersom E2E-testerna bygger appen först får man den kontrollen gratis.

I [körning #2 i GitHub Actions](#genomförd-körning-misslyckad-avsiktlig) fångades samma bugg av båda sviterna. Det visar hur de kompletterar varandra: enhetstestet säger *var*, E2E-testet säger *vad det betyder för användaren*.

Några riktiga problem upptäcktes inte av testerna utan vid manuell kontroll i webbläsaren under utvecklingen. Fel vid sidladdning loggades två gånger i dev-läge (React StrictMode), och misslyckade statusändringar och borttagningar försvann först helt tyst. Båda rättades, men det visar att automatiska tester inte ersätter att faktiskt titta på appen.

### Hur hjälpte loggningen till att identifiera incidenten?

Loggen gav svar på tre frågor som varken användaren eller monitoreringen kunde besvara:

```
[WARN] 22:01:08 - Incident simulation enabled: saving tasks will fail
[ERROR] 22:01:08 - Failed to save task: "Write the report" - Failed to save tasks to localStorage (QuotaExceededError: Simulated incident: localStorage is unavailable)
```

- **Vad** misslyckades: att spara uppgiften "Write the report", inte att skapa den. Valideringen gick igenom.
- **Varför:** `QuotaExceededError`, alltså att lagringen inte tog emot data. Utan grundorsaken inom parentes hade raden bara sagt "Failed to save task" och lämnat orsaken öppen. Därför lades `describeError` till, som tar fram felet som låg bakom.
- **När**, och vad som hände strax före: WARN-raden har samma tidsstämpel, så sambandet mellan ändringen och felet syns direkt. I en riktig incident är frågan "vad ändrades precis innan?" ofta den viktigaste.

Loggnivåerna gjorde det också lätt att skilja normala händelser (INFO) från avsiktliga avvikelser (WARN) och fel (ERROR).

### Vad kunde man se i monitoreringsinformationen?

| | Före | Under incidenten | Efter återställning |
|---|---|---|---|
| Tasks created | 3 | 3 | 4 |
| Errors | 0 | **1** (röd) | 1 |
| Status | Operational | **Incident: saving fails** | Operational |

Monitoreringen **upptäckte** problemet utan att man behövde öppna konsolen. Felräknaren blev röd och pricken på den hopfällda panelen bytte färg. Att *Tasks created* stod still medan ett försök gjordes visade att uppgiften verkligen inte sparades. Panelens senaste loggrader gjorde att orsaken också gick att se direkt.

Två begränsningar blev tydliga:

- **Räknarna är totaler, inte takt.** Man ser *att* det har blivit 1 fel, men inte om felen kommer nu eller kom för en timme sedan.
- **Användarfel och systemfel räknas ihop.** En tom titel ökar också *Errors*. I den här appen är det enkelt att hålla isär, men i ett större system skulle det dölja verkliga problem bakom vanliga inmatningsmisstag.

### Hur verifierades att problemet var löst?

1. **Manuellt:** efter *Restore normal mode* skapades samma uppgift igen. Den syntes i listan, *Tasks created* gick från 3 till 4, *Errors* stod kvar på 1, statusen blev *Operational* och loggen visade `[INFO] … Task created: "Write the report"`. Uppgiften fanns kvar efter omladdning, alltså var den verkligen sparad.
2. **Automatiskt:** hela förloppet är ett E2E-test (`storage incident: the failed save is logged and counted, and the app recovers`). Testet aktiverar felet, kontrollerar loggraden och räknarna, återställer, sparar igen och laddar om. Återhämtningen i lagringslagret testas också som enhetstest.
3. **Varje push:** båda testerna körs i GitHub Actions. Om någon senare ändring gör att appen inte återhämtar sig efter ett lagringsfel blir körningen röd.

Det viktiga var att upprepa **exakt samma handling** som misslyckades och kontrollera att den nu lyckas, och dessutom att den inte gav några nya fel.

### Hur kan testningen och monitoreringen förbättras i ett större system?

**Testning**

- **Fler testnivåer.** Med en backend behövs integrationstester mot en riktig testdatabas, och kontraktstester mellan frontend och API, mellan enhetstesterna och E2E-testerna.
- **Fler webbläsare.** Playwright kan köra samma tester i Firefox och WebKit (Safari). Här körs bara Chromium.
- **Kodtäckning med gräns.** Mät täckning i CI och låt körningen bli röd om den sjunker. Hög täckning betyder inte bra tester, men låg täckning visar var det saknas tester.
- **Tillgänglighetstester.** Eftersom testerna redan hittar element via roller och etiketter är steget kort till automatiska kontroller med t.ex. axe.
- **Skyddad `main`-branch.** Kräv att Actions-körningen är grön innan en pull request får mergas, så att röd kod aldrig når `main`.
- **Smoke tests efter deploy** som snabbt kontrollerar att det viktigaste fungerar i produktion, och automatisk rollback om de fallerar.
- **Bevaka flaky tester.** Om ett test bara går igenom efter omkörning ska det märkas och åtgärdas, annars slutar teamet lita på sviten.

**Monitorering och loggning**

- **Central loggning.** Loggar i webbläsarens konsol försvinner när fliken stängs. I ett riktigt system skickas de till en tjänst (t.ex. Sentry, Grafana Loki eller Datadog), strukturerade som JSON med tidsstämpel, nivå, tjänst och ett request-id som kopplar ihop loggar från flera delar.
- **Takt i stället för totaler:** fel per minut och andel misslyckade sparningar över tid, visade som grafer.
- **Larm** när felandelen är hög under flera minuter, i stället för att förlita sig på att någon tittar i en panel. Larmen ska kopplas till symptom som kräver åtgärd, annars uppstår larmtrötthet.
- **Separata kategorier** för användarfel (validering) och systemfel (lagring, nätverk), så att de inte döljer varandra.
- **Personuppgifter i loggen.** Appen loggar uppgifternas titlar, och en titel kan innehålla personuppgifter. I ett riktigt system bör man logga id i stället för text och bestämma hur länge loggar sparas och vem som får läsa dem.
- **Incidentprocess:** en checklista för vanliga fel, en tidslinje under incidenten och en genomgång efteråt där man skriver ett test som återskapar felet. Det sista gjordes här, men i liten skala.

## Projektstruktur

```
src/
  lib/
    tasks.ts            Ren affärslogik: skapa, slutföra, ta bort, räkna
    storage.ts          Läser och sparar i localStorage, StorageError
    logger.ts           Loggning med nivå och tidsstämpel, historik, log.txt
    monitor.ts          Räknare för skapade uppgifter och fel
    incident.ts         Av/på för det simulerade lagringsfelet
    *.test.ts           Enhetstester (Vitest)
  components/
    Home.tsx            Sidan: listor, felhantering, loggning
    TaskModal.tsx       Modalen för att skapa en uppgift
    TaskList.tsx        En lista med uppgifter
    MonitoringPanel.tsx Monitoreringspanelen
e2e/
  tasks.spec.ts         E2E-tester för G-flödena (Playwright)
  edge-cases.spec.ts    E2E-tester för VG: omladdning, ogiltig inmatning, lagringsfel
.github/workflows/
  tests.yml             GitHub Actions: enhetstester och E2E-tester vid varje push
docs/screenshots/       Skärmbilder som används i README:n
playwright.config.ts    Playwright-konfiguration, bygger och startar appen själv
```

Logiken i `tasks.ts` är skild från React och localStorage, så att den kan enhetstestas direkt. Hur delarna fungerar tillsammans i en riktig webbläsare täcks av E2E-testerna.
