# Almadina Kulturverein e.V. – Webseite

Webseite des Almadina Islamischen Kulturvereins e.V. in Minden – auf Deutsch und Arabisch.

Reines HTML, CSS und JavaScript: **kein Build-Schritt, keine Frameworks**. Einfach die Dateien auf einen
Webserver (z. B. GitHub Pages) hochladen.

## Funktionen

- **Gebetszeiten** für Minden (live über die [Aladhan-API](https://aladhan.com/prayer-times-api)),
  inklusive Hijri-Datum und Markierung des nächsten Gebets
- **Unterricht & Noor Almadina Schule** – Anmeldung per E-Mail
- **Spenden** über PayPal (optional mit IBAN zum Kopieren)
- **Freitagsgebet-Anmeldung** (14:00 / 14:45 Uhr) über Google Forms
- **Mitglieder-Login** mit Firebase Authentication und geschütztem Mitgliederbereich
  (vorerst ausgeblendet – die Seiten `routing/mitglieder.html` und `routing/almadinaprogramm.html`
  sind noch vorhanden, aber nicht mehr verlinkt)
- **Mitglied werden** – Anfrage per E-Mail
- **Arabische Version** mit Rechts-nach-links-Layout
- Responsiv (Handy, Tablet, Desktop), barrierearm, ohne Google Fonts oder andere Tracker-CDNs

## Projektstruktur

```
index.html                  Startseite (Deutsch)
routing/
  arabic.html               Startseite (Arabisch)
  freitagsgebet.html        Anmeldung Freitagsgebet 14:00 Uhr
  freitagsgebet14_45_uhr.html  Anmeldung Freitagsgebet 14:45 Uhr
  mitglieder.html           Mitglieder-Login / Registrierung
  almadinaprogramm.html     Mitgliederbereich (nur nach Login)
  datenschutz.html          Datenschutzerklärung
  impressum.html            Impressum
assets/
  css/style.css             Gemeinsames Stylesheet
  js/config.js              ⚙️ Einstellungen (Links, Spenden, Termine)
  js/main.js                Navigation, Gebetszeiten, Dialoge, Karussell
  js/auth.js                Firebase-Login und Schutz des Mitgliederbereichs
  img/                      Bilder
```

## Inhalte anpassen

Fast alles, was sich regelmäßig ändert, steht in **`assets/js/config.js`**:

| Einstellung        | Bedeutung                                                         |
| ------------------ | ----------------------------------------------------------------- |
| `prayer`           | Stadt, Land und Berechnungsmethode der Gebetszeiten               |
| `email`            | Kontaktadresse (Footer, Anmelde-Buttons, Impressum)               |
| `social`           | Facebook-, YouTube- und WhatsApp-Links (leer = ausgeblendet)      |
| `donation`         | PayPal-Link und optional IBAN                                     |
| `sistersOnlyDates` | Tage, an denen der Unterricht nur für Schwestern ist (`JJJJ-MM-TT`) |

## Lokal testen

```bash
python3 -m http.server 8000
# dann http://localhost:8000 im Browser öffnen
```

Der Login funktioniert nur über `http(s)://` (nicht per Doppelklick auf die Datei), weil er
JavaScript-Module verwendet. Die Domain der Webseite muss in der Firebase Console unter
*Authentication → Settings → Authorized domains* eingetragen sein.
