# Testplan winkelwagen-flow — Practice Software Testing

## Application Overview

Uitvoerbaar Chromium-testplan voor de demo-webshop practicesoftwaretesting.com, gericht op twee normale flows waarin twee producten aan een lege winkelwagen worden toegevoegd en daarna één rij wordt verwijderd, plus één foutscenario voor een ongeldig winkelwagenaantal.

## Test Scenarios

### 1. Winkelwagen — normale flows

#### 1.1. Twee verschillende producten toevoegen via productdetailpagina's en één verwijderen

**File:** `tests/shop.spec.ts`

**Steps:**
  1. Start in een verse Chromium-browsercontext met lege `localStorage`/cookies; open `https://practicesoftwaretesting.com/` en controleer dat de homepage en het productgrid zichtbaar zijn.
    - expect: De pagina heeft de titel met `Practice Software Testing - Toolshop`.
    - expect: Er is geen winkelwagenbadge met items zichtbaar in deze verse context.
  2. Open de productkaart `Combination Pliers` op de homepage.
    - expect: De URL eindigt op `/product/01M981W3T967DAT2Z0R1RSFBRN`.
    - expect: De kop `Combination Pliers` en de prijs `$14.15` zijn zichtbaar.
  3. Laat de hoeveelheid op `1` staan en klik op de primaire actie naast het hoeveelheidveld (`[data-test="add-to-cart"]`).
    - expect: Na de klik toont de navigatiebalk een winkelwagenbadge met `1`.
    - expect: Het product is niet automatisch uit de winkelwagen verwijderd of aangepast.
  4. Ga terug naar `/` en open `Pliers` via de tweede productkaart op de eerste pagina.
    - expect: De URL eindigt op `/product/01M981W3TCADXQ2B9YK8FS7Q3A`.
    - expect: De kop `Pliers` en de prijs `$12.01` zijn zichtbaar.
  5. Laat de hoeveelheid op `1` staan en klik opnieuw op `[data-test="add-to-cart"]`.
    - expect: De winkelwagenbadge toont `2`.
    - expect: De gekozen hoeveelheid van Pliers is `1`.
  6. Open de winkelwagen via `[data-test="nav-cart"]`.
    - expect: De URL is `/checkout`.
    - expect: De tabel toont twee rijen: `Combination Pliers` met `$14.15` en `Pliers` met `$12.01`.
    - expect: Elke rij heeft hoeveelheid `1`; het cart-totaal is `$26.16`.
  7. In de rij `Pliers` selecteer je met `tbody tr` of `[data-test="product-title"]` de rode X-remove-link in diezelfde rij en klik je daarop.
    - expect: Pliers verdwijnt uit de tabel.
    - expect: Combination Pliers blijft zichtbaar met hoeveelheid `1`, regelprijs `$14.15` en het cart-totaal `$14.15`.
    - expect: De winkelwagenbadge toont `1`.
  8. Open de winkelwagen nogmaals via `[data-test="nav-cart"]` om de huidige staat te controleren.
    - expect: Alleen Combination Pliers is over.
    - expect: Er is geen rij voor Pliers en er zijn geen neveneffecten op het totaal.

#### 1.2. Twee producten via homepage toevoegen met Continue Shopping en één verwijderen

**File:** `tests/shop.spec.ts`

**Steps:**
  1. Start in een verse Chromium-browsercontext zonder cookies; open `/` en controleer dat de homepage zichtbaar is.
    - expect: Het productgrid is geladen.
    - expect: De winkelwagenbadge is afwezig of toont `0`.
  2. Open `Hammer` op de homepage en voeg één exemplaar toe via `[data-test="add-to-cart"]`.
    - expect: De URL toont de Hammer-detailpagina.
    - expect: De winkelwagenbadge toont `1`.
  3. Klik op `Continue Shopping` of gebruik de knop-terugroute naar de homepage; open vervolgens `Claw Hammer` in het productgrid.
    - expect: Na terugkeren naar de homepage is het productgrid zichtbaar.
    - expect: Claw Hammer toont prijs `$11.48` op de detailpagina.
  4. Voeg één Claw Hammer toe via `[data-test="add-to-cart"]`.
    - expect: De winkelwagenbadge toont `2`.
  5. Open `[data-test="nav-cart"]` en controleer beide regels.
    - expect: De winkelwagen toont Hammer en Claw Hammer met elk hoeveelheid `1`.
    - expect: Het totaal is `$24.06`.
  6. Verwijder Claw Hammer via de rode X-link in precies de rij met `[data-test="product-title"]` gelijk aan `Claw Hammer`.
    - expect: Claw Hammer verdwijnt.
    - expect: Hammer blijft staan met hoeveelheid `1` en regelprijs `$12.58`.
    - expect: Het cart-totaal is `$12.58` en de badge toont `1`.
  7. Controleer de hoeveelheid en het totaal na een korte pagina-refresh.
    - expect: De verwijderde Claw Hammer blijft uit de winkelwagen.
    - expect: Hammer blijft behouden en het totaal blijft `$12.58`.

### 2. Winkelwagen — foutscenario

#### 2.1. Ongeldige winkelwagenhoeveelheid nul wordt geweigerd

**File:** `tests/shop.spec.ts`

**Steps:**
  1. Maak een lege verse browsercontext, open `/`, voeg `Combination Pliers` één keer toe via de productdetailpagina en open daarna `[data-test="nav-cart"]`.
    - expect: De winkelwagen heeft één rij voor Combination Pliers.
    - expect: Het inputveld `[data-test="product-quantity"]` bevat aanvankelijk `1`.
    - expect: Het totaal is `$14.15`.
  2. Selecteer het hoeveelheidveld, vul `0` in met `fill('0')` en verlaat het veld met `Tab` of door buiten het veld te klikken.
    - expect: De browser- of applicatievalidatie mag het veld niet als geldige hoeveelheid behouden.
    - expect: Een geldige minimale hoeveelheid is `1`; 0 mag niet worden geaccepteerd.
  3. Controleer het veld, het winkelwagentotaal en de rij.
    - expect: De hoeveelheid wordt niet op `0` gezet of blijft niet ongeldig zichtbaar.
    - expect: Combination Pliers blijft in de winkelwagen aanwezig.
    - expect: Het totaal blijft `$14.15` (verwacht correcte afhandeling; de test mag geen item stil verwijderen).
  4. Probeer zo nodig een negatieve hoeveelheid `-1` ook te testen in een onafhankelijke herhaling.
    - expect: Negatieve waarden worden geweigerd of automatisch teruggezet naar `1`.
    - expect: De rij en het totaal blijven ongewijzigd.

#### 2.2. Lege winkelwagen heeft geen verwijderactie

**File:** `tests/shop.spec.ts`

**Steps:**
  1. Start met een verse Chromium-context zonder winkelwagenitems; open direct `/checkout`.
    - expect: De checkoutpagina opent zonder accountvereisten voor deze controle.
    - expect: Er wordt geen controleknop of rode X-remove-link voor producten getoond.
  2. Controleer of een lege status, lege tabel of een eenvoudige doorgang naar winkelen wordt getoond.
    - expect: Er is geen verwijderbare productrij.
    - expect: De pagina bevat geen misleidende of actieve verwijderknop.
  3. Klik indien zichtbaar op `Continue Shopping`; controleer dat de homepage wordt geopend.
    - expect: De gebruiker komt terug op `/`.
    - expect: De homepage en het productgrid zijn zichtbaar.
