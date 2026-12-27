import { deck } from './deck';

// IT- og forretningsudvikling (10 ECTS) og rapportens kapitel 2.
// Kilder: ITO-slides og noter (feasibility, risiko, interessenter, SWOT, kommunikation,
// organisation, implementering, ERP/CRM/SCM, søgeteknologi) og rapporten.
export const ITO_CARDS = deck('ito', [
  // --- Feasibility ---
  ['Feasibility', 'Hvad er en feasibility study?', 'En vurdering af, om et projekt er gennemførligt, så man kan træffe en Go/No Go-beslutning, før projektet starter.'],
  ['Feasibility', 'Hvad er Hoffers seks feasibility-kategorier?', 'Operationel, teknisk, tidsmæssig (schedule), juridisk og kontraktmæssig, politisk og økonomisk.'],
  ['Feasibility', 'Hvad undersøger operationel feasibility?', 'Om systemet understøtter forretningsstrategien og arbejdsgangene. Hos jer: dataregistrering, skade og udbedring samt forretningsudvikling med rollebaseret adgang.'],
  ['Feasibility', 'Hvad undersøger teknisk feasibility?', 'Om teknologien og kompetencerne er til stede. Risikofaktorer: projektets størrelse, struktur og kendskab til teknologien og domænet.'],
  ['Feasibility', 'Hvad var jeres tekniske risiko?', 'Projektet var større end tidligere, og I kendte ikke bilabonnementsdomænet. Håndteret med et afgrænset MVP, iterativt arbejde og løbende test.'],
  ['Feasibility', 'Hvilket projekt har meget høj risiko i Hoffers risikomatrix?', 'Et stort projekt med lav struktur og lavt kendskab til teknologi og anvendelsesområde.'],
  ['Feasibility', 'Hvad undersøger schedule feasibility, og hvad var jeres tal?', 'Om tidsrammen holder. 4 personer × 25 timer × 5 uger = 500 timer til analyse, design, kode, test, dokumentation og møder.'],
  ['Feasibility', 'Hvad undersøger juridisk og kontraktmæssig feasibility?', 'Love og aftaler: GDPR, ophavsret, licenser og arbejdsret. Hos jer: kun nødvendige persondata, fiktive testdata og licensvilkår.'],
  ['Feasibility', 'Hvad siger GDPR artikel 5 og 6 om jeres system?', 'Art. 5: kun nødvendige personoplysninger må behandles (dataminimering). Art. 6: behandlingen kræver et lovligt grundlag.'],
  ['Feasibility', 'Hvad undersøger politisk/organisatorisk feasibility?', 'Hvordan nøgleinteressenter ser på systemet. Hos jer: ledelsen støtter, men medarbejderne kan gøre modstand, hvis det føles sværere end Excel.'],
  ['Feasibility', 'Hvad undersøger økonomisk feasibility?', 'Om projektet kan betale sig: en cost/benefit-analyse af omkostninger og gevinster, ofte med NPV, ROI og break-even.'],
  ['Feasibility', 'Hvad er forskellen på materielle og immaterielle omkostninger og gevinster?', 'Materielle (tangible) kan måles i kroner, fx hardware og færre fejl. Immaterielle (intangible) kan ikke, fx motivation og goodwill.'],
  ['Feasibility', 'Hvad er forskellen på engangsomkostninger og løbende omkostninger?', 'Engangs: i starten og under udviklingen. Løbende: drift og vedligeholdelse, fx hosting og konsulenttimer.'],
  ['Feasibility', 'Hvad er nutidsværdi (PV)?', 'Hvad et fremtidigt beløb er værd i dag, fordi penge kan forrentes. PV = beløb / (1 + rente)^år.'],
  ['Feasibility', 'Hvornår betaler en investering sig ifølge NPV?', 'Når den samlede NPV (nutidsværdi af gevinster minus nutidsværdi af omkostninger) er større end 0.'],
  ['Feasibility', 'Hvordan beregnes ROI i cost/benefit-analysen?', 'ROI = samlet NPV / NPV af alle omkostninger.'],
  ['Feasibility', 'Hvad er break-even?', 'Tidspunktet, hvor de akkumulerede gevinster og omkostninger er lige store: hverken tab eller gevinst.'],
  ['Feasibility', 'Hvordan finder man tallene til en feasibility study?', 'Interviews, målinger, lønoplysninger, estimater og tilbud fra leverandører.'],
  ['Feasibility', 'Hvad var jeres samlede konklusion på feasibility?', 'Gennemførligt teknisk, operationelt, tidsmæssigt, juridisk, organisatorisk og økonomisk, hvis minimumskravene prioriteres, tidsplanen følges, og der testes løbende.'],

  // --- Risiko ---
  ['Risiko', 'Hvad er en risiko?', 'Et potentielt problem: noget der kan gå galt, med en sandsynlighed og en konsekvens.'],
  ['Risiko', 'Hvad er de tre risikokategorier?', 'Tekniske, forretningsmæssige og projektmæssige risici.'],
  ['Risiko', 'Hvordan beregnes en risikos størrelse?', 'Sandsynlighed × konsekvens (S × K). Hos jer: S på 1–5 og K på 1–10. Husk altid at angive skalaen.'],
  ['Risiko', 'Hvornår regner I en risiko som alvorlig?', 'Når S × K er 15 eller mere.'],
  ['Risiko', 'Hvilke risici var størst i jeres analyse?', 'R9 og R10 med 20: medarbejderne bliver ved med at bruge Excel, og kundedata bliver lækket.'],
  ['Risiko', 'Hvordan håndterer I R10 (læk af kundedata)?', 'Kun fiktive testdata, rollebaseret adgang og adgangskoder gemt som hash (BCrypt).'],
  ['Risiko', 'Hvad står RMMM for?', 'Risk Mitigation, Monitoring and Management: forebyggelse, løbende overvågning og beredskabsplan, hvis forebyggelsen ikke virker.'],
  ['Risiko', 'Hvad skal defineres for hver risiko?', 'Et præventivt tiltag, et løsningsforslag (hvis den indtræffer) og en ansvarlig person eller rolle, ikke "gruppen".'],
  ['Risiko', 'Hvad er forskellen på reaktiv og proaktiv risikostyring?', 'Reaktiv: brandslukning, når problemet opstår. Proaktiv: risici identificeres og prioriteres, før arbejdet starter.'],
  ['Risiko', 'Hvad er "known unknowns" og "unknown unknowns"?', 'Known unknowns er risici, man kender, men ikke ved om indtræffer. Unknown unknowns er risici, man slet ikke har forudset.'],
  ['Risiko', 'Hvad siger Parkinsons lov?', 'Arbejdet udvider sig, så det fylder den tid, der er til rådighed. Derfor skal en tidsbuffer placeres med omtanke.'],
  ['Risiko', 'Hvorfor er risikoanalyse værd at lave?', 'Projektproblemer kan reduceres med op til 90 %, og der er mere information til planlægningen. Faren er at tro, at alle risici er dækket.'],
  ['Risiko', 'Hvilke fem risici vurderer I som alvorlige?', 'R9 afvisning af systemet og R10 læk af kundedata (20), R8 for lidt tid til rapporten (16), R2 konflikt i gruppen og R3 forsinkelse af minimumskrav (15).'],
  ['Risiko', 'Hvorfor er R3 (forsinkelse af minimumskrav) alvorlig, når sandsynligheden er lav?', 'Konsekvensen er 10, så 1,5 × 10 = 15. I håndterede den ved at lægge minimumskravene i sprint 1–2 og bruge sprint 3 som buffer.'],

  // --- Interessenter og kommunikation ---
  ['Interessenter', 'Hvad er en interessent?', 'En person eller organisation, der påvirker eller påvirkes af projektet og kan vinde eller tabe ved dets succes.'],
  ['Interessenter', 'Hvad er formålet og resultatet af en interessentanalyse?', 'Formål: overblik over, hvem der kan påvirke projektet. Resultat: en kommunikationsplan for hver interessent.'],
  ['Interessenter', 'Hvordan håndteres de fire felter i interessentmatricen?', 'Høj indflydelse og interesse: inddrag tæt. Høj indflydelse, lav interesse: hold tilfreds. Lav indflydelse, høj interesse: hold informeret. Lav/lav: overvåg.'],
  ['Interessenter', 'Hvem er jeres primære interessenter?', 'Dataregistrering, skade og udbedring samt forretningsudviklere. De arbejder direkte i systemet og har høj indflydelse og interesse.'],
  ['Interessenter', 'Hvem er jeres sekundære interessenter?', 'Kunden, ledelsen, systemadministratoren, projektgruppen og underviser/eksaminator.'],
  ['Interessenter', 'Hvor placerer I kunden i matricen?', 'Lav indflydelse og høj interesse: holdes informeret. Kunden bruger ikke systemet, men skal have korrekte aftaler og skadesopgørelser.'],
  ['Interessenter', 'Hvad siger jeres kommunikationsplan om ledelsen?', 'Høj indflydelse og middel interesse: holdes tilfredse med en kort status efter hvert sprint. Ledelsen melder selv ud, at systemet erstatter Excel.'],
  ['Interessenter', 'Hvordan og hvor ofte inddrager I de tre medarbejdergrupper?', 'De inddrages tæt med demo, brugertest og feedback ved hvert sprint review.'],
  ['Kommunikation', 'Hvad er kommunikationsmodellen?', 'En afsender koder et budskab og sender det via en kanal til en modtager, der afkoder det. Feedback går tilbage.'],
  ['Kommunikation', 'Hvad er støj i kommunikation?', 'Alt, der forstyrrer afkodningen: fagudtryk, ulogisk rækkefølge, for meget information, forkert kanal, fejltolkning eller fysisk støj.'],
  ['Kommunikation', 'Hvad er filtre i Shannon og Weavers model?', 'Personlige filtre (værdier, erfaring, holdninger) og organisationens kultur, som farver, hvordan budskabet opfattes.'],
  ['Kommunikation', 'Hvad er forskellen på digital og analog kommunikation?', 'Digital: ord og tal. Analog: stemmeføring, kropssprog og alt andet. Relationen bygger mest på det analoge.'],
  ['Kommunikation', 'Hvornår vælger man envejs- eller tovejskommunikation?', 'Envejs (fx memo, e-mail) for at informere mange. Tovejs (møde, video) når man vil have feedback eller diskussion.'],

  // --- SWOT og organisation ---
  ['SWOT', 'Hvad er SWOT?', 'Strengths og Weaknesses (interne faktorer) samt Opportunities og Threats (eksterne faktorer i marked og omverden).'],
  ['SWOT', 'Hvad er forskellen på en svaghed og en trussel i SWOT?', 'En svaghed er intern, og virksomheden kan selv ændre den. En trussel er ekstern og kommer fra marked, konkurrenter eller lovgivning.'],
  ['Organisation', 'Hvad kendetegner klassisk organisationsteori?', 'Rationelle principper og troen på "den ene bedste måde": bureaukratisk, administrativ og videnskabelig skole.'],
  ['Organisation', 'Hvad kendetegner human relations-teorien?', 'Fokus på menneskers behov, motivation og trivsel på arbejdet.'],
  ['Organisation', 'Hvad er kontrolspænd?', 'Antal personer, der refererer direkte til én leder. Traditionelt højst 10–12.'],
  ['Organisation', 'Hvad er forskellen på høje og flade organisationer?', 'Høje har mange ledelseslag: dyrere og dårligere information opad. Flade har få lag og bredere kontrolspænd.'],
  ['Organisation', 'Hvad er en funktionsorganisation?', 'Opdelt efter funktion (salg, produktion). Fordele: ekspertise og standardisering. Ulemper: afdelingsinteresser og koordineringsbehov.'],
  ['Organisation', 'Hvad er en matrixorganisation?', 'Projekter på tværs af afdelinger. Fleksibel og udviklende, men med konflikt i loyalitet og uklar ledelse.'],
  ['Organisation', 'Hvilke fire faktorer påvirker en organisations struktur?', 'Strategi, omverden, størrelse og teknologi.'],

  // --- Implementering ---
  ['Implementering', 'Hvad er de fire implementeringsstrategier?', 'Plunge (alt på én gang), parallel (gammelt og nyt kører samtidig), pilot (én afdeling først) og phased (i dele).'],
  ['Implementering', 'Hvorfor kunne pilot være godt for Bilabonnement?', 'Systemet afprøves i én afdeling, og fejl rettes, før alle skifter fra Excel. Det mindsker modstand (R9).'],
  ['Implementering', 'Hvad er de vigtigste faktorer for en vellykket implementering?', 'Topledelsens opbakning, lav risiko, oplæring af brugerne, brugeraccept og styring af implementeringen.'],
  ['Implementering', 'Hvad skal man vurdere ved et nyt system før og efter implementering?', 'Kompatibilitet, kompleksitet, pålidelighed og relativ fordel i forhold til det gamle.'],
  ['Implementering', 'Hvad mangler, før Bilabonnement kan tage jeres system i brug?', 'Især indkøb og salg af biler, afsendelse af skadesrapport og slutopgørelse, integration med bookingsystemet og brugertest med medarbejderne.'],

  // --- Virksomhedssystemer og søgeteknologi ---
  ['Virksomhedssystemer', 'Hvad er IT-siloer, og hvad er problemet?', 'Afdelinger med hver deres systemer, der ikke taler sammen: dobbelte og inkonsistente data og isolerede beslutninger.'],
  ['Virksomhedssystemer', 'Hvad er et ERP-system?', 'Et modulært system, der integrerer økonomi, HR, lager og andre funktioner i én fælles løsning.'],
  ['Virksomhedssystemer', 'Hvad er den største udfordring ved ERP-implementering?', 'Proces- og forandringsledelse, ikke teknikken: arbejdsgange skal redesignes, og jobs ændrer sig.'],
  ['Virksomhedssystemer', 'Hvad er formålet med CRM?', 'At holde styr på kunderne for at skabe loyalitet, fastholde og skaffe kunder og bruge marketingkronerne bedre.'],
  ['Virksomhedssystemer', 'Hvad er de tre strømme i supply chain management?', 'Materialer/produkter, information og penge.'],
  ['Virksomhedssystemer', 'Hvad er bullwhip-effekten?', 'Små ændringer i efterspørgslen giver store udsving længere tilbage i forsyningskæden.'],
  ['Virksomhedssystemer', 'Hvad er et legacy-system?', 'Et ældre system, der stadig bruges, fordi det løser kritiske opgaver, men er dyrt og svært at vedligeholde og integrere.'],
  ['Søgeteknologi', 'Hvad er forskellen på SEO og SEM?', 'SEO giver organisk trafik gennem optimerede sider. SEM omfatter også betalt annoncering, fx pay-per-click.'],
  ['Søgeteknologi', 'Hvad er et inverted index?', 'En liste over ord og de dokumenter, de står i. Det gør søgemaskiner hurtige.'],
  ['Søgeteknologi', 'Hvad er black hat SEO?', 'At snyde søgemaskinen: linkspam, skjult tekst, keyword-tricks og cloaked sider.'],
]);
