# Task Manager

Ett enkelt ärendehanteringssystem där man skapar, slutför och tar bort arbetsuppgifter. Utöver själva appen innehåller projektet automatiserade enhetstester (Vitest) och E2E-tester (Playwright), loggning, en monitoreringspanel och en inbyggd incidentsimulering för att öva på att upptäcka och åtgärda fel.

![Task Manager](docs/screenshots/app.png)

## Innehåll

- [Funktioner](#funktioner)
- [Teknik](#teknik)
- [Kom igång](#kom-igång)
- [Köra testerna](#köra-testerna)
- [Testresultat](#testresultat)
- [Loggning](#loggning)
- [Monitorering](#monitorering)
- [Incident: lagringsfel](#incident-lagringsfel)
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
  tasks.spec.ts         E2E-tester (Playwright)
docs/screenshots/       Skärmbilder som används i README:n
playwright.config.ts    Playwright-konfiguration, bygger och startar appen själv
```

Logiken i `tasks.ts` är skild från React och localStorage, så att den kan enhetstestas direkt. Hur delarna fungerar tillsammans i en riktig webbläsare täcks av E2E-testerna.
