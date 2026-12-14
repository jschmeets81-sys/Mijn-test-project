# Projectcontext

Playwright + TypeScript testproject voor de demo-webshop https://practicesoftwaretesting.com (Online Toolshop). Er zijn UI-tests en API-tests (https://api.practicesoftwaretesting.com/products).

## Structuur

- `pages/HomePage.ts` – Page Object Model (POM): locators, acties en hulpfuncties voor prijzen. Exporteert ook het type `ProductsResponse`.
- `fixtures.ts` – breidt Playwright `test` uit met de fixture `homePage` (een `HomePage`).
- `tests/shop.spec.ts` – UI-tests: zoeken, categorieën, sorteren (naam, prijs, CO2-rating) en prijsslider.
- `tests/shop.api.spec.ts` – API-tests: sortering op naam, prijs en CO2-rating (1 pagina en alle pagina's).
- `playwright.config.ts` – `baseURL`, alleen Chromium, 1 worker, geen retries, HTML-reporter.

## Commando's

- `npm test` – alle tests (`npx playwright test`)
- `npm run test:ui` – Playwright UI-modus
- `npx tsc --noEmit -p .` – typecontrole

## Conventies

- Logica die bij de webshop hoort (locators, prijs formatteren/parsen/vergelijken) staat in de POM, niet in de spec-bestanden.
- Prijshulpfuncties in `HomePage` zijn `static` (`HomePage.formatPrice`, `HomePage.parsePrice`, `HomePage.comparePrices`) zodat API-tests ze zonder `Page` kunnen gebruiken. Instance-members `parsePrice` en `comparePrices` verwijzen naar dezelfde statische functies.
- In specs de statische functies direct aanroepen (`HomePage.formatPrice(...)`), niet destructuren naar een losse `const`.
- UI-tests gebruiken de `homePage` fixture uit `fixtures.ts`.
- Testnamen en `describe`-titels zijn Engels, bijv. `Online Toolshop - API Tests, ...`.
- Communiceer met de gebruiker in het Nederlands.

## Niveau van de gebruiker

De gebruiker is beginner met programmeren, Playwright en TypeScript. Ga uit van weinig voorkennis en kies bewust voor code die een beginner stap voor stap kan volgen:
- Kies de meest eenvoudige oplossing, ook als die wat langer is. Gebruik duidelijke namen, kleine stappen en gewone `for`-loops.
- Vermijd compacte of abstracte constructies, zoals ingewikkelde callbacks, ketens met `map`/`filter`, ternary-operators, destructuring, aliassen, generics en onnodige hulpfuncties. Gebruik ze alleen als de eenvoudige aanpak niet goed werkt.
- Introduceer niet onnodig nieuwe programmeerconcepten. Als een concept nodig is, leg dan in het Nederlands kort uit wat het doet en waarom het hier wordt gebruikt.
- Leg bij uitleg eerst uit wat de code stap voor stap doet; ga er niet vanuit dat termen als `static`, alias, fixture of Promise al bekend zijn.
- Voeg comments toe bij niet voor de hand liggende stappen en nieuwe concepten, maar niet bij iedere eenvoudige regel. Schrijf comments in het Nederlands.
- Behoud bestaande projectconventies waar dat kan. Als een bestaande conventie de oplossing moeilijker maakt, kies dan niet stilzwijgend een ingewikkeld patroon: leg de afweging eenvoudig uit.
- Maak kleine wijzigingen en doe niet meer dan gevraagd.
