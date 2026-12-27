# Bilabonnement Eksamenstræning

Træningsspil til eksamensprojektet Bilabonnement (datamatiker, 2. semester, EK). Du vælger et spil på startsiden, som også viser, hvor langt du er nået. Udseendet følger Bilabonnements hjemmeside: samme baggrund, topbjælke, paneler og knapper. Mørkt tema er standard, og du kan skifte til lyst øverst til højre.

- **SQL-træner**: 46 opgaver, der rettes automatisk mod jeres egen `createDB.sql` og `initData.sql`
- **Programmering**, **Systemudvikling**, **IT og forretning** og **Teknologi**: 176 quizspørgsmål med tre svarmuligheder. Kodespørgsmålene viser rigtige udsnit fra repoet.
- **Flash cards**: 392 kort om rapporten og pensum. Du kan skrive dit svar, og spillet giver det en procentscore ud fra nøgleord (`AnswerScorer`). Slår du AI-vurdering til, tæller betydningen også med (`SemanticScorer`). Den henter ca. 165 MB fra huggingface.co og cdn.jsdelivr.net første gang og virker derefter offline. Dit svar bliver på din computer. Man kan vælge ét fag eller alle fag. Hvert fag har en andel af kortene, der svarer til gennemsnittet af fagets ECTS og dets plads i rapporten.
- **Sandkasse**: fri SQL mod databasen

## Brug

Hent [`dist/Bilabonnement-Eksamenstraening.html`](dist/Bilabonnement-Eksamenstraening.html) (knappen "Download raw file") og åbn den med et dobbeltklik. Det er én fil, du kan flytte og dele, og den virker uden internet og uden installation. Fremskridt gemmes i browseren.

## Udvikling

Kræver [Node.js](https://nodejs.org). Ret altid i `src/`. Filen i `dist/` bliver bygget og skal ikke rettes i hånden.

```bash
npm install
npm run dev     # live-server på localhost:5173
npm test        # alle SQL-løsninger, quizdata, kortfordeling, logik og arkitektur
npm run build   # bygger dist/Bilabonnement-Eksamenstraening.html. Commit den sammen med ændringen
npm run sync -- ../projekt3_gruppe_4   # hent nyeste SQL og kodeudsnit fra Bilabonnement-repoet
```

`sync` skriver de udsnit, hvis indhold har ændret sig. Gennemse de tilhørende quizspørgsmål, når det sker.

## Arkitektur

Koden er delt i lag. Pilene viser, hvem der må bruge hvem.

```mermaid
flowchart TD
  app["app: App, ProgressStore"] --> ui["ui: startside, spil og komponenter"]
  ui --> ai["ai: AnswerJudge, SemanticScorer, LanguageModel"]
  ui --> db["db: database og retning af SQL"]
  ui --> data["data: spørgsmål, kort, SQL"]
  db --> data
  ai --> domain["domain: typer og regler"]
  data --> domain
```

- **domain** kender ingen andre lag og ingen HTML. Derfor kan reglerne testes uden en browser.
- **Hver klasse har ét ansvar.** Et skrevet svar går fx gennem `AnswerPanel` (viser feltet), `AnswerJudge` (samler scoren), `AnswerScorer` (nøgleord), `SemanticScorer` (betydning) og `LanguageModel` (henter og kører modellen).
- **Spillene er ens udadtil.** De implementerer alle `View`, så `App` kan vise dem uden at kende dem.
- `tests/architecture.test.ts` fejler, hvis et lag importerer fra et lag, det ikke må bruge.

## Hvor retter jeg hvad?

| Jeg vil … | Fil |
|---|---|
| tilføje eller rette et flash card | `src/data/flashcards/<fag>.ts` |
| tilføje eller rette et quizspørgsmål | `src/data/quiz/<fag>.ts` |
| vise kode til et quizspørgsmål | `src/data/quiz/code-refs.json`, og kør så `npm run sync` |
| tilføje en SQL-opgave | `src/data/exercises.ts` |
| ændre, hvornår et svar er rigtigt | `src/domain/AnswerScorer.ts` |
| gøre AI'en strengere eller mildere | `meaningPercent` i `src/ai/SemanticScorer.ts` |
| ændre udseendet | `src/styles/` (alle farver, mørkt og lyst tema, i `theme.css`) |
| ændre baggrunden | `src/assets/bg.webp` (hjemmesidens `bg.jpg` i et mindre format) |
| ændre startsiden | `src/ui/views/HomeView.ts` |
| ændre HTML'en i et spil | `src/ui/views/<spil>-view.html` |
| lave et nyt spil | ny klasse, der implementerer `View`, og tilføj den i `src/app/App.ts` |
| gemme noget nyt mellem besøg | `src/domain/progress.ts` og `src/app/ProgressStore.ts` |

Testen af kort tjekker, at fagfordelingen stadig passer til ECTS og rapporten.
