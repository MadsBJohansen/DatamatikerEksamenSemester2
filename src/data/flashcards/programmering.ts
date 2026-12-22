import { deck } from './deck';

// Programmering 1 (30 ECTS) og rapportens kapitel 7 Implementering.
// Kilder: opgavebeskrivelsens krav til kode, rapporten og jeres repo.
export const PROGRAMMERING_CARDS = deck('prog', [
  // --- Java grundbegreber ---
  ['Java', 'Hvad er forskellen på en klasse og et objekt?', 'En klasse er skabelonen (felter og metoder). Et objekt er en instans af klassen, oprettet med `new`, med sine egne værdier.'],
  ['Java', 'Hvad er en konstruktør?', 'En særlig metode med klassens navn og uden returtype, der kører ved `new` og giver objektet sine startværdier.'],
  ['Java', 'Hvad gør `this` i en konstruktør som `this.id = id`?', 'Peger på det aktuelle objekt, så feltet `id` skelnes fra parameteren `id`.'],
  ['Java', 'Hvad er overloading?', 'Flere metoder eller konstruktører med samme navn, men forskellige parametre. Jeres exceptions har fx en konstruktør med `message` og en med `message` og `cause`.'],
  ['Java', 'Hvad er forskellen på primitive typer og referencetyper?', '`int`, `double`, `boolean` m.fl. gemmer selve værdien og kan ikke være null. Referencetyper som `Integer`, `String` og egne klasser peger på et objekt og kan være null.'],
  ['Java', 'Hvorfor bruger `Contract` `Integer returnMileage` og ikke `int`?', 'Kilometertallet er NULL, indtil bilen er afleveret. `Integer` kan være null, mens `int` ville blive 0 og ligne en rigtig aflæsning.'],
  ['Java', 'Hvad betyder `static`?', 'At feltet eller metoden hører til klassen og ikke til det enkelte objekt. Kaldes med klassenavnet, fx `Role.valueOf(...)`.'],
  ['Java', 'Hvad betyder `final` på et felt?', 'At feltet kun kan tildeles én gang. Jeres services er `private final`, så afhængighederne ikke kan skiftes ud efter konstruktøren.'],
  ['Java', 'Hvad er forskellen på `==` og `equals()` for objekter?', '`==` tjekker, om det er samme objekt i hukommelsen. `equals()` tjekker, om indholdet er ens. Strenge skal sammenlignes med `equals()`.'],
  ['Java', 'Hvad er en enum, og hvilke har jeres projekt?', 'En type med et fast sæt værdier. `Role` (ADMIN, DATA_REGISTRATION, DAMAGE_AND_REPAIR, BUSINESS_DEVELOPER) og `CarStatus` (AVAILABLE, RENTED, RETURNED, UNDER_REPAIR, SOLD, DISCHARGED).'],
  ['Java', 'Hvorfor er en enum bedre end tekst til bilstatus?', 'Compileren fanger stavefejl, og en bil kan ikke få en status, der ikke findes. `status.name()` giver teksten til databasen.'],
  ['Java', 'Hvorfor bruges `BigDecimal` til priser?', '`double` kan ikke gemme alle decimaltal præcist (0.1 + 0.2 ≠ 0.3). BigDecimal regner præcist og passer til `DECIMAL(10,2)` i MySQL.'],
  ['Java', 'Hvorfor sammenlignes BigDecimal med `compareTo()` og ikke `equals()`?', '`equals()` ser også på antal decimaler, så 1482.0 og 1482.00 er forskellige. `compareTo()` giver 0, når værdierne er ens.'],
  ['Java', 'Hvad er `LocalDate`, og hvordan finder I en kontrakts slutdato?', 'En dato uden klokkeslæt. Slutdatoen beregnes som `startDate.plusMonths(period)` og gemmes ikke i databasen.'],
  ['Java', 'Hvad er varargs, fx `hasRole(Role... roles)`?', 'En parameter, der tager nul eller flere værdier som et array. Man kan kalde `hasRole(Role.ADMIN)` eller `hasRole(Role.A, Role.B)`.'],
  ['Java', 'Hvad er en lambda?', 'En kort, navnløs funktion, fx `(rs, rowNum) -> new Car(...)`. Bruges, hvor der forventes et interface med én metode.'],
  ['Java', 'Hvad er en metodereference som `this::contractStatusOrder`?', 'En kort skrivemåde for en lambda, der kalder en eksisterende metode. Bruges i `Comparator.comparingInt(this::contractStatusOrder)`.'],
  ['Java', 'Hvad er en text block (`"""`)?', 'En flerlinjet streng. Jeres repositories bruger den til længere SQL, så forespørgslen kan læses som i MySQL Workbench.'],

  ['Java', 'Hvorfor er `String` uforanderlig, og hvornår bruger man `StringBuilder`?', 'En String kan ikke ændres, så hver sammensætning laver et nyt objekt. `StringBuilder` bygger tekst op i ét objekt og er hurtigere i løkker.'],
  ['Java', 'Hvad er forskellen på `for`, for-each og `while`?', '`for` har tæller og betingelse, for-each (`for (Car c : cars)`) gennemløber alle elementer, og `while` kører, så længe en betingelse er sand.'],
  ['Java', 'Hvad betyder `public`, `protected`, `private` og ingen modifier?', 'public: alle. protected: pakken og subklasser. private: kun klassen selv. Ingen modifier: kun samme pakke.'],
  ['Java', 'Hvad gør `toString()`?', 'Giver en tekst for objektet. Den arves fra `Object` og kan overskrives, så objektet kan udskrives meningsfuldt.'],
  ['Java', 'Hvad er sammenhængen mellem `equals()` og `hashCode()`?', 'Er to objekter ens med `equals()`, skal de have samme `hashCode()`. Ellers virker de ikke korrekt i `HashMap` og `HashSet`.'],
  ['Java', 'Hvornår opstår en `NullPointerException`?', 'Når man kalder en metode eller læser et felt på en reference, der er null. Tjek for null først, som `if (user != null)` i login.'],

  // --- OOP ---
  ['OOP', 'Hvad er indkapsling?', 'Felter gøres `private` og tilgås gennem metoder. Objektet styrer selv sine data, og interne ændringer påvirker ikke resten af koden.'],
  ['OOP', 'Hvad er arv i Java?', 'En subklasse arver felter og metoder fra en superklasse med `extends`. Jeres fem exceptions arver fra `RuntimeException`.'],
  ['OOP', 'Hvad gør `super(message)` i `ContractException`?', 'Kalder superklassens konstruktør, så beskeden gemmes i `RuntimeException` og kan hentes med `getMessage()`.'],
  ['OOP', 'Hvad er polymorfi?', 'Samme kald giver forskellig adfærd afhængigt af objektets type. Fx kalder JdbcTemplate altid `mapRow()`, men `carRowMapper` og `contractRowMapper` laver hver sin type objekt.'],
  ['OOP', 'Hvad er et interface?', 'En kontrakt med metoder, som klasser implementerer med `implements`. Fx er `List` et interface, og `ArrayList` er en implementering.'],
  ['OOP', 'Hvad er forskellen på et interface og en abstrakt klasse?', 'En klasse kan implementere mange interfaces, men kun arve fra én klasse. En abstrakt klasse kan have felter, konstruktører og færdige metoder.'],
  ['OOP', 'Hvad er overriding?', 'En subklasse skriver sin egen udgave af en metode fra superklassen eller et interface (`@Override`).'],
  ['OOP', 'Hvad er forskellen på aggregering og komposition i koden?', 'Ved komposition lever delene kun i helheden (en skade findes kun i en rapport). Ved aggregering kan delene leve videre alene.'],

  // --- Collections ---
  ['Collections', 'Hvad er en ADT (abstrakt datatype)?', 'En beskrivelse af, hvad en datastruktur kan (fx tilføj, hent, fjern), uden at sige hvordan. `List`, `Set` og `Map` er ADT\'er fra Java Collections.'],
  ['Collections', 'Hvorfor bruger jeres repositories `List` og `ArrayList`?', 'Rækkefølgen bevares, den er hurtig at gennemløbe med `th:each`, og I slår ikke op på en nøgle eller har brug for at fjerne dubletter.'],
  ['Collections', 'Hvad er forskellen på `List`, `Set` og `Map`?', '`List`: ordnet, tillader dubletter. `Set`: ingen dubletter. `Map`: nøgle-værdi-par med opslag på nøglen.'],
  ['Collections', 'Hvornår ville en `HashMap` være bedre end en `ArrayList`?', 'Når man ofte slår op på en nøgle, fx kunde-id → kunde. Opslag er O(1) i gennemsnit mod O(n) ved at gennemløbe en liste.'],
  ['Collections', 'Hvad er forskellen på `ArrayList` og `LinkedList`?', '`ArrayList` er et array: hurtig til opslag på index. `LinkedList` er kædede noder: hurtig til at indsætte og fjerne i enderne, men langsom til at finde et element.'],
  ['Collections', 'Hvorfor kopierer `findContractsOrderedByStatus()` listen med `new ArrayList<>(...)`, før den sorterer?', 'Så den oprindelige liste fra repositoryet ikke ændres af sorteringen.'],
  ['Collections', 'Hvad gør `Comparator.comparingInt(...)`?', 'Laver en Comparator ud fra et tal for hvert element. Kontrakterne sorteres efter 1 = aktiv, 2 = returneret, 3 = annulleret.'],
  ['Collections', 'Hvad er en generisk type, fx `List<Contract>`?', 'Typen i `< >` fortæller, hvad samlingen indeholder. Compileren tjekker typerne, så man ikke skal caste.'],

  ['Collections', 'Hvor hurtigt finder man et element i en `ArrayList` og i en `HashMap`?', 'ArrayList: O(1) på index, men O(n) at søge efter en værdi. HashMap: O(1) i gennemsnit på nøglen.'],
  ['Collections', 'Hvad er en stak og en kø?', 'Stak (stack): sidst ind, først ud (LIFO), push og pop. Kø (queue): først ind, først ud (FIFO), offer og poll.'],

  // --- Exceptions ---
  ['Exceptions', 'Hvad er forskellen på checked og unchecked exceptions?', 'Checked (fx `IOException`) skal fanges eller erklæres med `throws`. Unchecked (`RuntimeException` og subklasser) behøver ikke.'],
  ['Exceptions', 'Hvorfor arver jeres exceptions fra `RuntimeException`?', 'I slipper for `throws` gennem alle lag, og Spring ruller som standard en `@Transactional`-metode tilbage ved en RuntimeException.'],
  ['Exceptions', 'Hvilke egne exceptions har projektet?', 'Fem, én pr. område: `ContractException`, `CarException`, `CustomerException`, `DamageException` og `UserException`.'],
  ['Exceptions', 'Hvordan kommer en fejlbesked fra servicen ud til brugeren?', 'Servicen kaster fx `ContractException("A car must be chosen")`. Controlleren fanger den, lægger `e.getMessage()` i modellen som `error`, og Thymeleaf viser den.'],
  ['Exceptions', 'Hvad gør `try`, `catch` og `finally`?', '`try` indeholder koden, der kan fejle, `catch` håndterer fejlen, og `finally` kører altid bagefter, fx for at lukke ressourcer.'],
  ['Exceptions', 'Hvad betyder `catch (ContractException | CarException e)`?', 'Multi-catch: samme håndtering for flere exception-typer i én blok.'],
  ['Exceptions', 'Hvorfor tager den anden konstruktør i jeres exceptions også en `cause`?', 'Så den oprindelige fejl (fx en `DataIntegrityViolationException`) ikke går tabt, når den pakkes ind i en ContractException.'],
  ['Exceptions', 'Hvad gør `@ExceptionHandler` i en controller?', 'Samler håndteringen af bestemte exceptions for alle controllerens metoder, fx konverteringsfejl, når der står tekst i et talfelt.'],

  // --- Spring Boot og MVC ---
  ['Spring MVC', 'Hvad er MVC?', 'Model (data), View (præsentation) og Controller (modtager forespørgsler og vælger view). I jeres projekt: modelklasser, Thymeleaf-skabeloner og Spring-controllere.'],
  ['Spring MVC', 'Hvilke lag har jeres applikation, og hvad må hvert lag?', 'Controller → Service → Repository → database. Hvert lag kalder kun laget under sig. Controller: HTTP og roller. Service: regler. Repository: SQL.'],
  ['Spring MVC', 'Hvad er separation of concerns?', 'At dele systemet op, så hver del har ét tydeligt ansvar. Controlleren ved intet om SQL, og repositoryet ved intet om HTML.'],
  ['Spring MVC', 'Hvad er dependency injection?', 'Spring opretter objekterne og giver hver klasse dens afhængigheder gennem konstruktøren, i stedet for at klassen selv skriver `new`.'],
  ['Spring MVC', 'Hvorfor er constructor injection godt for test?', 'Felterne kan være `final`, og i en test giver man bare mock-objekter med konstruktøren.'],
  ['Spring MVC', 'Hvad gør `@Controller`, `@Service` og `@Repository`?', 'Markerer klasser, som Spring selv opretter og forbinder (beans). Navnene viser også lagets rolle.'],
  ['Spring MVC', 'Hvad er forskellen på `@GetMapping` og `@PostMapping`?', 'GET henter en side og må ikke ændre data. POST sender en formular og ændrer data.'],
  ['Spring MVC', 'Hvad gør `Model model` i en controller-metode?', 'Bærer data fra controlleren til Thymeleaf. `model.addAttribute("cars", cars)` gør `${cars}` tilgængelig i skabelonen.'],
  ['Spring MVC', 'Hvad er forskellen på `@RequestParam` og `@PathVariable`?', '`@RequestParam` læser `?status=RENTED` eller et formularfelt. `@PathVariable` læser en del af stien, fx `{id}` i `/car/{id}/showCar`.'],
  ['Spring MVC', 'Hvad gør `@ModelAttribute Contract contract` i en POST-metode?', 'Spring opretter et `Contract`-objekt og fylder felterne fra formularens felter med samme navne.'],
  ['Spring MVC', 'Hvad er Post/Redirect/Get?', 'Efter en vellykket POST sender controlleren `redirect:` til en GET-side. Så sender et refresh ikke formularen igen.'],
  ['Spring MVC', 'Hvorfor returnerer controlleren skabelonen direkte ved en fejl i stedet for redirect?', 'Så fejlbeskeden i modellen bliver vist. Et redirect starter en ny request med en tom model.'],
  ['Spring MVC', 'Hvordan virker login i projektet?', 'Uden Spring Security. Efter korrekt login gemmes brugeren i `HttpSession`. Hver controller-metode tjekker sessionen og ved ændringer `user.hasRole(...)`.'],
  ['Spring MVC', 'Hvorfor tjekkes rollen på serveren og ikke kun ved at skjule knapper?', 'En skjult knap forhindrer ikke nogen i at sende en POST-request direkte. Kun serverens tjek beskytter data.'],
  ['Spring MVC', 'Hvorfor sætter controlleren `contract.setUserId(user.getId())` fra sessionen?', 'Data fra browseren kan manipuleres. Den indloggede bruger fra sessionen er den sikre kilde.'],
  ['Spring MVC', 'Hvad gør `@Transactional`?', 'Kører metoden i én databasetransaktion. Fejler noget undervejs, rulles alt tilbage, fx både den gemte kontrakt og statusskiftet.'],

  // --- Thymeleaf og HTML/CSS ---
  ['Thymeleaf', 'Hvad er forskellen på `${...}`, `*{...}` og `@{...}`?', '`${}` læser fra modellen, `*{}` fra objektet i `th:object`, og `@{}` bygger en URL.'],
  ['Thymeleaf', 'Hvad gør `th:each`?', 'Gentager elementet for hvert element i en liste, fx en tabelrække pr. bil.'],
  ['Thymeleaf', 'Hvad gør `th:if`?', 'Viser kun elementet, hvis betingelsen er sand. Fx vises "Cancel contract" kun, når `canCancel` er sand.'],
  ['Thymeleaf', 'Hvorfor ligger logikken for `canCancel` i servicen og ikke i HTML\'en?', 'Skabelonen skal kun vise det, den får. Reglen ligger ét sted og kan testes.'],
  ['Thymeleaf', 'Hvad gør `th:object` og `th:field` i en formular?', 'Binder formularen til et objekt. `th:field="*{carId}"` sætter `name`, `id` og den nuværende værdi.'],
  ['Thymeleaf', 'Hvad er et fragment, og hvor bruger I det?', 'En genbrugelig del af en side. Headeren ligger i `fragments/header.html` og indsættes på alle sider med `th:replace`.'],
  ['Thymeleaf', 'Hvorfor `th:text` og ikke `th:utext`?', '`th:text` escaper HTML, så brugerdata ikke kan køre som script (XSS).'],
  ['HTML og CSS', 'Hvordan åbner I formularer uden JavaScript?', 'Med HTML\'s indbyggede `popover`-attribut og `popovertarget` på knappen.'],
  ['HTML og CSS', 'Hvor bruger projektet JavaScript?', 'Kun til bekræftelser: `onsubmit="return confirm(...)"`.', 'bekræftelser'],
  ['HTML og CSS', 'Hvorfor ligger al styling i én `style.css`?', 'Genbrugelige klasser (`.btn`, `.panel`, `.badge`) giver ens udseende på alle sider og ét sted at rette.'],
  ['HTML og CSS', 'Hvad gør `required` og `min="0.01"` på et input?', 'Browseren stopper formularen, hvis feltet er tomt eller under minimum. Det er hurtig feedback, men servicen tjekker stadig selv.'],
  ['HTML og CSS', 'Hvad er CSS grid brugt til i jeres detaljesider?', 'En detaljeboks med to kolonner, så oplysningerne står pænt opstillet.'],

  // --- JDBC og repository ---
  ['JdbcTemplate', 'Hvorfor valgte I JdbcTemplate frem for JPA?', 'Casen kræver JDBC eller JdbcTemplate. I skriver selv SQL\'en og har fuld kontrol, mens JdbcTemplate åbner og lukker forbindelserne.'],
  ['JdbcTemplate', 'Hvad er forskellen på `query()`, `queryForObject()` og `update()`?', '`query()` giver en liste, `queryForObject()` præcis én række eller værdi, og `update()` kører INSERT/UPDATE/DELETE og returnerer antal ændrede rækker.'],
  ['JdbcTemplate', 'Hvad sker der, hvis `queryForObject()` ikke finder nogen række?', 'Den kaster `EmptyResultDataAccessException`, som repositoryet kan fange og omsætte.'],
  ['JdbcTemplate', 'Hvad gør en `RowMapper`?', 'Laver én række fra `ResultSet` om til et Java-objekt. Den genbruges, så sammenhængen mellem kolonner og felter står ét sted.'],
  ['JdbcTemplate', 'Hvorfor `rs.getObject("return_mileage", Integer.class)` og ikke `rs.getInt(...)`?', '`getInt()` giver 0 for NULL. `getObject` med `Integer.class` bevarer null.'],
  ['JdbcTemplate', 'Hvorfor bruger repositories `?` i SQL?', 'Værdierne sendes som parametre i et prepared statement. Brugerinput bliver aldrig en del af SQL-teksten, så det beskytter mod SQL injection.'],
  ['JdbcTemplate', 'Hvad er SQL injection?', 'Når brugerinput sættes direkte ind i SQL-strengen og bliver tolket som SQL, fx `\' OR 1=1 --`.'],
  ['JdbcTemplate', 'Hvordan forhindrer I dobbeltbooking af en bil?', 'En SQL-forespørgsel tjekker for overlappende kontrakter med en måneds buffer, og `lockCar()` låser bilens række med `SELECT ... FOR UPDATE` i transaktionen.'],
  ['JdbcTemplate', 'Hvad gør `SELECT ... FOR UPDATE`?', 'Låser rækken, til transaktionen slutter. En anden transaktion, der vil låse samme bil, må vente.'],
  ['JdbcTemplate', 'Hvordan blev samtidig booking testet?', 'I 100 runder bookede to brugere samme bil i samme periode. Systemet gemte én kontrakt og afviste den anden hver gang.'],

  // --- Unit test ---
  ['Unit test', 'Hvad er en unit test?', 'En automatisk test af den mindste enhed, typisk én metode, isoleret fra resten af systemet.'],
  ['Unit test', 'Hvad er et happy flow og et exception flow?', 'Happy flow: gyldige data giver det forventede resultat. Exception flow: ugyldige data giver den forventede fejl. Opgaven kræver mindst én af hver.'],
  ['Unit test', 'Hvad er Mockito?', 'Et bibliotek til mock-objekter, der erstatter afhængigheder som repositories, så servicen kan testes uden database.'],
  ['Unit test', 'Hvad gør `when(...).thenReturn(...)`?', 'Bestemmer, hvad en mock svarer. Fx lader testen `hasOverlappingContract()` returnere true for at teste afvisning af overlap.'],
  ['Unit test', 'Hvad gør `verify(damageRepo).saveDamage(damage)`?', 'Tjekker, at metoden blev kaldt på mocken med netop det objekt.'],
  ['Unit test', 'Hvad gør `verify(damageRepo, never()).saveDamage(any())`?', 'Tjekker, at skaden aldrig blev gemt. Bruges i exception flow, når prisen er 0 kr.'],
  ['Unit test', 'Hvad gør `assertThrows(DamageException.class, () -> ...)`?', 'Tjekker, at koden kaster den forventede exception.'],
  ['Unit test', 'Hvad gør `@Test` og `@BeforeEach` i JUnit?', '`@Test` markerer en testmetode. `@BeforeEach` kører før hver test, fx for at oprette mocks og den service, der testes.'],
  ['Unit test', 'Hvad kan jeres unit tests ikke vise?', 'Om databasen gemmer korrekt. Repositories er mocks, så det skal funktionstestene dække.'],
  ['Unit test', 'Hvor mange unit tests havde I, og hvordan gik det?', '8 tests i 5 testklasser, kørt med Maven. Alle bestod. GitHub Actions kører udvalgte tests ved pull requests til main.'],

  // --- SOLID (Adaptive Code) ---
  ['SOLID', 'Hvad står SOLID for?', 'Single responsibility, Open/closed, Liskov substitution, Interface segregation og Dependency inversion.'],
  ['SOLID', 'Hvad er Single Responsibility Principle?', 'En klasse skal kun have én grund til at ændre sig. Fx `CarService` til biler og `CustomerService` til kunder.'],
  ['SOLID', 'Hvad er Dependency Inversion?', 'Afhæng af abstraktioner (interfaces) og ikke af konkrete klasser. Dependency injection er en teknik, der gør det muligt.'],
  ['SOLID', 'Hvad er Open/Closed Principle?', 'Kode skal være åben for udvidelse, men lukket for ændring. Fx kan en ny RowMapper tilføjes uden at ændre JdbcTemplate.'],
  ['SOLID', 'Hvad er Liskov Substitution Principle?', 'En subklasse skal kunne bruges overalt, hvor superklassen forventes, uden at programmet opfører sig forkert.'],
  ['SOLID', 'Hvad er Interface Segregation Principle?', 'Hellere flere små, specifikke interfaces end ét stort, så en klasse ikke skal implementere metoder, den ikke bruger.'],
]);
