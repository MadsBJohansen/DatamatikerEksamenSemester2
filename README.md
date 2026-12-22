# Bilabonnement Eksamenstræning

Træningsspil til eksamensprojektet Bilabonnement (datamatiker, 2. semester, EK). Det har seks faner:

- **SQL-træner**: 43 opgaver, der rettes automatisk mod jeres egen `createDB.sql` og `initData.sql`
- **Programmering**, **Systemudvikling** og **IT og forretning**: quizzer med tre svarmuligheder. Kodespørgsmålene viser rigtige udsnit fra repoet.
- **Flash cards**: 359 kort om rapporten og pensum. Du kan skrive dit svar, og spillet giver det en procentscore ud fra nøgleord (`AnswerScorer`). Slår du AI-vurdering til, tæller betydningen også med (`SemanticScorer`). Den henter ca. 150 MB fra huggingface.co og cdn.jsdelivr.net første gang og virker derefter offline. Dit svar bliver på din computer. Man kan vælge ét fag eller alle fag. Hvert fag har en andel af kortene, der svarer til gennemsnittet af fagets ECTS og dets plads i rapporten.
- **Sandkasse**: fri SQL mod databasen

## Brug

Kræver [Node.js](https://nodejs.org). Hent repoet, og byg spillet:

```bash
npm install
npm run build
```

Åbn derefter `dist/Bilabonnement-Eksamenstraening.html` med et dobbeltklik. Det er én fil, du kan flytte og dele, og den virker uden internet og uden installation. Fremskridt gemmes i browseren.

## Udvikling

```bash
npm install
npm run dev     # live-server på localhost:5173
npm test        # alle SQL-løsninger, quizdata, kortfordeling og logik
npm run build   # dist/Bilabonnement-Eksamenstraening.html (én fil)
npm run sync -- ../projekt3_gruppe_4   # hent nyeste SQL og kodeudsnit fra Bilabonnement-repoet
```

`sync` skriver de udsnit, hvis indhold har ændret sig. Gennemse de tilhørende quizspørgsmål, når det sker.

## Struktur

```
index.html                skal: topbar, proceslinje, ERD
src/main.ts               starter App og indlæser sql.js
src/app/                  App (faner) og ProgressStore (localStorage)
src/domain/               typer, QuizSession, FlashcardSession – ren logik uden DOM
src/ai/                   SemanticScorer: sprogmodel i browseren (transformers.js)
src/db/                   TrainingDatabase, SqlDialect (MySQL→SQLite), ExerciseGrader, ResultComparer
src/ui/                   ProgressLine, SchemaPanel, CodeHighlighter, ResultTable, dom-hjælpere
src/ui/views/             én klasse + én .html-skabelon pr. fane (View-interfacet)
src/data/                 opgaver, quizspørgsmål, flash cards, SQL-scripts, genererede kodeudsnit
src/styles/               CSS pr. område
tests/                    Vitest
```

En ny fane laves som en klasse, der implementerer `View` (`src/ui/views/View.ts`), og tilføjes i `App`. Nye kort tilføjes i `src/data/flashcards/<fag>.ts`. Testen tjekker, at fagfordelingen stadig holder.
