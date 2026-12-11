# Almadina Kulturverein e.V. – Webseite

Webseite des Almadina Islamischen Kulturvereins e.V. in Minden – auf Deutsch und Arabisch.

Reines HTML, CSS und JavaScript: **kein Build-Schritt, keine Frameworks**. Einfach die Dateien auf einen
Webserver (z. B. GitHub Pages) hochladen.

## Funktionen

- **Gebetszeiten** für Minden aus dem eigenen Gebetsplan des Vereins (`assets/data/inhalte.json`),
  inklusive Hijri-Datum und Markierung des nächsten Gebets. Für Monate ohne Plan werden sie über die
  [Aladhan-API](https://aladhan.com/prayer-times-api) berechnet, mit an den Plan angepassten Einstellungen.
- **Unterricht** – Anmeldung per E-Mail; **Noor Almadina Schule** – Anmeldung über das Online-Formular (n8n)
- **Spenden** über PayPal (optional mit IBAN zum Kopieren)
- **Mitglieder-Login** mit Firebase Authentication und geschütztem Mitgliederbereich
  (vorerst ausgeblendet – die Seiten `routing/mitglieder.html` und `routing/almadinaprogramm.html`
  sind noch vorhanden, aber nicht mehr verlinkt)
- **Mitglied werden** – Anfrage per E-Mail
- **InfoBoard und Neuigkeiten & Termine** aus `assets/data/inhalte.json`; abgelaufene Termine verschwinden automatisch
- **Pflege per Telegram:** Über einen n8n-Workflow lassen sich Bilder, Termine und Gebetspläne per Telegram-Nachricht eintragen, siehe [`n8n/README.md`](n8n/README.md)
- **Arabische Version** mit Rechts-nach-links-Layout
- **Als App installierbar (PWA):** `manifest.webmanifest` und Service Worker `sw.js`. Auf Android erscheint im Footer
  „App installieren“, auf dem iPhone ein Hinweis („Teilen → Zum Home-Bildschirm“). Bereits besuchte Seiten funktionieren
  auch offline. Nach größeren Änderungen an `sw.js` die Versionsnummer `CACHE` erhöhen.
- **Mitteilungen (Push):** Besucher können unter „Neuigkeiten & Termine“ und im Footer Mitteilungen aktivieren.
  Gesendet wird über Firebase Cloud Messaging, ausgelöst vom Telegram-Bot. Einrichtung: siehe
  [`n8n/README.md`](n8n/README.md#mitteilungen-push). Solange `push.vapidKey` in `config.js` leer ist, bleibt der Button ausgeblendet.
- **Suchmaschinen:** `sitemap.xml`, `robots.txt`, strukturierte Daten (schema.org `Mosque` mit Adresse), Vorschaubild für WhatsApp/Facebook (`assets/img/og-bild.jpg`). Neue öffentliche Seiten in `sitemap.xml` eintragen.
- Responsiv (Handy, Tablet, Desktop), barrierearm, ohne Google Fonts oder andere Tracker-CDNs

## Projektstruktur

```
index.html                  Startseite (Deutsch)
routing/
  arabic.html               Startseite (Arabisch)
  mitglieder.html           Mitglieder-Login / Registrierung
  almadinaprogramm.html     Mitgliederbereich (nur nach Login)
  datenschutz.html          Datenschutzerklärung
  impressum.html            Impressum
assets/
  css/style.css             Gemeinsames Stylesheet
  js/config.js              ⚙️ Einstellungen (Links, Spenden, Termine)
  js/main.js                Navigation, Gebetszeiten, Dialoge, Karussell
  js/auth.js                Firebase-Login und Schutz des Mitgliederbereichs
  data/inhalte.json         📝 Inhalte: InfoBoard, Neuigkeiten, Gebetsplan
  img/                      Bilder (img/uploads/: vom Telegram-Bot hochgeladen)
n8n/                        Telegram-Workflow zum Pflegen der Inhalte
```

## Inhalte anpassen

Fast alles, was sich regelmäßig ändert, steht in **`assets/js/config.js`**:

| Einstellung        | Bedeutung                                                         |
| ------------------ | ----------------------------------------------------------------- |
| `prayer`           | Stadt, Land und Berechnungsmethode der Gebetszeiten               |
| `email`            | Kontaktadresse (Footer, Anmelde-Buttons, Impressum)               |
| `social`           | Facebook-, YouTube- und WhatsApp-Links (leer = ausgeblendet)      |
| `donation`         | PayPal-Link und optional IBAN                                     |
| `push`, `firebase` | Mitteilungen: öffentlicher Web-Push-Schlüssel (VAPID), n8n-Anmeldeadresse, Firebase-Projekt |
| `ramadan`          | Erster/letzter Fastentag (leer = automatisch nach Umm al-Qura), Betrag für Zakat al-Fitr, ab wie vielen Tagen vorher der Countdown erscheint (`countdownTage`) |
| `jumua`            | Uhrzeit des Freitagsgebets und bis wann sie gilt (`gueltigBis`, JJJJ-MM-TT) |
| `sistersOnlyDates` | Tage, an denen der Unterricht nur für Schwestern ist (`JJJJ-MM-TT`) |

## Inhalte: InfoBoard, Neuigkeiten, Gebetsplan

Am einfachsten über den **Telegram-Bot** (siehe [`n8n/README.md`](n8n/README.md)). Von Hand geht es in
[`assets/data/inhalte.json`](assets/data/inhalte.json):

- `infoboard`: Liste der Karussell-Folien: `bild` (Pfad unter `assets/img/`), `titel`, optional `titel_ar`
  und `stil` (`logo`, `plakat` oder leer für Fotos)
- `neuigkeiten`: `titel`, `text`, optional `titel_ar`/`text_ar`, `datum` und `bis` (JJJJ-MM-TT; nach `bis`
  wird der Eintrag nicht mehr angezeigt), `termin` (`true` = Veranstaltung, das Datum wird angezeigt;
  `false` = allgemeine Neuigkeit ohne Datumsanzeige) sowie `bild`
- `gebetsplan`: pro Monat (`"2027-01"`) und Tag (`"1"`) die Zeiten Fajr, Shuruq, Dhuhr, Asr, Maghrib, Isha

Fehlt der Gebetsplan für einen Monat, berechnet die Seite die Zeiten automatisch über die API. Die
Einstellungen in `config.js` wurden aus den Vereinsplänen September–Dezember 2026 ermittelt
(Abweichung dort höchstens 1–4 Minuten).

## Lokal testen

```bash
python3 -m http.server 8000
# dann http://localhost:8000 im Browser öffnen
```

Der Login funktioniert nur über `http(s)://` (nicht per Doppelklick auf die Datei), weil er
JavaScript-Module verwendet. Die Domain der Webseite muss in der Firebase Console unter
*Authentication → Settings → Authorized domains* eingetragen sein.
