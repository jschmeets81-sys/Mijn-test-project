# Online Toolshop tests

## Ingelogde tests met MailSlurp

Als je voor de accounttests nog geen opgeslagen account hebt, stel dan in PowerShell je MailSlurp API-sleutel in voor de huidige terminal:

```powershell
$env:MAILSLURP_API_KEY = "jouw-api-sleutel"
```

Voer daarna alle tests uit:

```powershell
npm test
```

Alleen voor de accounttests voert Playwright eerst `auth.setup.ts` uit. Bestaat `.auth/credentials.json` nog niet, dan maakt de setup een nieuw MailSlurp-adres aan, registreert een account en bewaart de inloggegevens in dat bestand. Daarna logt de setup in en bewaart de ingelogde browserstatus in `.auth/user.json`. Iedere accounttest start in een eigen browsercontext met die ingelogde status. De overige UI- en API-tests draaien zonder inlogsetup en zonder ingelogde status.

Voer alleen de tests zonder inloggen uit met:

```powershell
npx playwright test --project=chromium
```

Voer alleen de accounttests en hun inlogsetup uit met:

```powershell
npx playwright test --project=chromium-authenticated
```

Bij de volgende runs wordt hetzelfde account hergebruikt: er wordt alleen opnieuw ingelogd en er wordt geen nieuwe MailSlurp-inbox aangemaakt. Wil je een nieuw account? Verwijder dan `.auth/credentials.json`. Doe dat ook als het account op de webshop is verdwenen en inloggen niet meer lukt.

Omdat het account wordt hergebruikt, moeten tests die gegevens wijzigen (zoals favorieten) zelf opruimen of met een schone staat beginnen.

De bestanden in `.auth/` staan in een genegeerd bestand en worden niet ingecheckt. De MailSlurp-mailbox blijft beschikbaar in MailSlurp; het aanmaken telt mee voor je MailSlurp-limiet.

Bewaar je API-sleutel niet in de code en deel hem niet.
