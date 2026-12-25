# Webseite per Telegram pflegen (n8n)

Mit diesem Workflow können freigeschaltete Personen die Webseite über einen Telegram-Bot ändern,
ohne PC und ohne GitHub. Die Nachricht wird von Claude ausgewertet, n8n speichert die Änderung
im GitHub-Repository und GitHub Pages veröffentlicht sie nach 1–2 Minuten.

```
Telegram  →  Zugriff prüfen  →  Inhalte laden (GitHub)  →  Claude  →  Änderung prüfen
                                                                       ├─ speichern (GitHub) → ✅ Antwort
                                                                       └─ Rückfrage / Fehler  → Antwort
```

## Was der Bot kann

| Nachricht (Beispiel) | Ergebnis |
|---|---|
| Foto + „Plakat für das InfoBoard: Kermes am 14.12.“ | Bild erscheint im InfoBoard-Karussell |
| „Am 20.12. um 18 Uhr Elternabend für die Noor-Almadina-Schule“ | Termin unter „Neuigkeiten & Termine“ (auf Arabisch übersetzt), verschwindet nach dem Termin automatisch |
| Foto des neuen Gebetsplans + „Gebetsplan Januar“ | Alle Zeiten des Monats werden eingetragen; die Webseite zeigt sie exakt an |
| „Lösche das Kermes-Plakat“ | Eintrag wird entfernt |
| „Mitteilung: Heute fällt der Unterricht aus“ | Nur eine Mitteilung (Push) an alle, die Mitteilungen aktiviert haben – ohne Eintrag auf der Webseite |

Bei **neuen Neuigkeiten und Terminen** geht automatisch eine Mitteilung raus (2 Minuten später, wenn die
Webseite aktualisiert ist). Wer das nicht möchte, schreibt „ohne Mitteilung“ dazu. Beim InfoBoard gibt es
nur auf Wunsch eine Mitteilung („… und schick eine Mitteilung“).

Bei Unklarheiten fragt der Bot nach. Ein Gebetsplan mit unlesbaren oder unplausiblen Zeiten wird
**nicht** gespeichert. Der Bot nennt dann die betroffenen Tage.

Alle Inhalte stehen in [`assets/data/inhalte.json`](../assets/data/inhalte.json). Der Bot ändert
nur diese Datei und legt Bilder in `assets/img/uploads/` ab, den Code der Webseite fasst er nie an.

## Einrichtung (einmalig, ca. 20 Minuten)

### 1. Telegram-Bot anlegen
1. In Telegram **@BotFather** öffnen, `/newbot` senden und einen Namen vergeben.
2. Den angezeigten **Token** kopieren.
3. In n8n: *Credentials → Add credential → Telegram API*, Name **`Telegram Bot`**, Token einfügen.

### 2. Eigene Telegram-ID herausfinden
**@userinfobot** in Telegram anschreiben. Er antwortet mit deiner ID (eine Zahl).
Die IDs aller Personen, die Inhalte ändern dürfen, kommen später in den Knoten „Zugriff prüfen“.

### 3. GitHub-Token erstellen (nur für dieses Repository)
1. GitHub → *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*
2. **Repository access:** *Only select repositories* → `almadinakulturverein`
3. **Permissions → Repository permissions → Contents:** *Read and write* (sonst nichts)
4. Ablaufdatum wählen und den Token kopieren (`github_pat_…`).
5. In n8n: *Credentials → Add credential → Header Auth*, Name **`GitHub Token`**
   - Name: `Authorization`
   - Value: `Bearer github_pat_…`

### 4. Anthropic-API-Schlüssel
1. Auf [platform.claude.com](https://platform.claude.com) einen API-Schlüssel erstellen und Guthaben aufladen.
2. In n8n: *Credentials → Add credential → Header Auth*, Name **`Anthropic API Key`**
   - Name: `x-api-key`
   - Value: der Schlüssel (`sk-ant-…`)

Kosten: Eine Nachricht kostet nur wenige Cent (Modell Claude Opus 5.5). Ein Gebetsplan-Foto kostet etwas mehr als eine Textnachricht.

### 5. Workflow importieren
1. In n8n: *Workflows → Import from File* → [`telegram-workflow.json`](telegram-workflow.json)
2. Bei den Knoten **Telegram Trigger**, **Inhalte laden**, **Claude**, **Auf GitHub speichern** und
   **Antwort senden** die passenden Credentials auswählen, falls n8n sie nicht automatisch zuordnet.
3. Knoten **Zugriff prüfen** öffnen und `ERLAUBTE_IDS` mit euren Telegram-IDs füllen, z. B.
   `const ERLAUBTE_IDS = [123456789, 987654321];`
4. Speichern und den Workflow **aktivieren**.

> **Voraussetzung:** Telegram muss euren n8n-Server über **HTTPS** erreichen können (öffentliche
> Adresse, in n8n als `WEBHOOK_URL` eingestellt). Läuft n8n nur im Heimnetz, funktioniert der
> Telegram-Trigger nicht.

### 6. Testen
Dem Bot zum Beispiel schreiben: „Neuigkeit: Test, bitte ignorieren, nur heute anzeigen“.
Er antwortet mit ✅, nach 1–2 Minuten steht der Eintrag auf der Webseite. Danach: „Lösche den Test-Eintrag“.

## Mitteilungen (Push)

Besucher der Webseite können Mitteilungen aktivieren (Android, Windows, Mac; auf dem iPhone nur, wenn die
Seite als App installiert ist). Der Telegram-Bot verschickt sie über **Firebase Cloud Messaging** an alle
Geräte im Thema `neuigkeiten-de` bzw. `neuigkeiten-ar`. Kennungen werden nirgends bei uns gespeichert.

```
Webseite „Mitteilungen aktivieren“ → n8n „Gerät anmelden“ → Firebase (Thema neuigkeiten-de/-ar)
Telegram-Bot → … → Mitteilung vorbereiten → 2 Min. warten → Firebase → Handys
```

### Einrichtung (einmalig, ca. 15 Minuten)

1. **Web-Push-Schlüssel:** [Firebase Console](https://console.firebase.google.com) → Projekt
   `almadina-mitteilung` → ⚙️ *Projekteinstellungen → Cloud Messaging*.
   - Prüfen, dass **Firebase Cloud Messaging API (V1)** *aktiviert* ist.
   - Unten bei *Web-Push-Zertifikate* → **Schlüsselpaar generieren** und den angezeigten Schlüssel kopieren.
     Er ist öffentlich und kommt in [`assets/js/config.js`](../assets/js/config.js) bei `push.vapidKey`.
     Erst danach erscheint der Button auf der Webseite.
2. **Dienstkonto:** *Projekteinstellungen → Dienstkonten → Neuen privaten Schlüssel generieren*. Eine
   JSON-Datei wird heruntergeladen. ⚠️ **Geheim** – nur in n8n eintragen, nie ins Repository und danach vom PC löschen.
3. In n8n: *Credentials → Add credential → Google Service Account API*, Name **`Firebase Dienstkonto`**
   - Service Account Email: `client_email` aus der JSON-Datei
   - Private Key: `private_key` aus der JSON-Datei (komplett, mit `-----BEGIN PRIVATE KEY-----`)
   - **Set up for use in HTTP Request node** einschalten, Scopes:
     `https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/cloud-platform`
4. Workflow **[`push-anmelden-workflow.json`](push-anmelden-workflow.json)** importieren, im Knoten
   *Thema abonnieren* das Credential auswählen und veröffentlichen. Die Adresse
   `https://<euer-n8n>/webhook/push-anmelden` muss mit `push.anmeldeUrl` in `config.js` übereinstimmen.
   Der Workflow speichert keine Ausführungen, damit keine Geräte-Kennungen in n8n liegen bleiben.
5. Den Telegram-Workflow neu importieren (oder die Knoten *Anfrage bauen*, *Änderung anwenden*, *Ergebnis*
   aktualisieren und *Mitteilung vorbereiten*, *Warten bis veröffentlicht*, *Mitteilung senden*,
   *Mitteilung prüfen* übernehmen). Im Knoten *Mitteilung senden* das Credential `Firebase Dienstkonto` wählen.

### Erinnerung zu jeder Gebetszeit

Unter dem Mitteilungen-Button gibt es den Schalter **„Auch zu jeder Gebetszeit erinnern (5× täglich)“**.
Wer ihn einschaltet, kommt zusätzlich in das Thema `gebetszeiten-de` bzw. `gebetszeiten-ar`.

Der Workflow **[`gebetszeiten-workflow.json`](gebetszeiten-workflow.json)** läuft jede Minute:
- Er nimmt die Zeiten des Tages aus dem Gebetsplan in `inhalte.json`, ohne Plan für den Monat aus der Aladhan-API
  mit denselben Einstellungen wie `config.js`.
- Zu Fajr, Dhuhr, Asr, Maghrib und Isha sendet er „🕌 Dhuhr – Es ist 12:26 Uhr …“ (Shuruq nicht).
- Freitags kommt statt Dhuhr das **Freitagsgebet** zur Uhrzeit aus `config.js` (`jumua`).
- Freitags kommt außerdem **45 Minuten vorher** eine Erinnerung „🕌 Heute Freitagsgebet um 13:15 Uhr“ an **alle**,
  die Mitteilungen aktiviert haben (Themen `neuigkeiten-de/-ar`), also auch ohne Gebetszeit-Haken.
  Die Vorlaufzeit steht oben im Knoten *Gebetszeit fällig?* (`JUMUA_VORLAUF_MIN`). Ist in `config.js` keine gültige
  Jumua-Zeit eingetragen (`gueltigBis` abgelaufen), entfällt die Erinnerung.
- Im **Ramadan** heißt Fajr „Fastenbeginn“ und Maghrib „Zeit für den Iftar“.
- Läuft n8n kurz nicht, holt er die Mitteilung bis zu 5 Minuten später nach. Ältere Mitteilungen stellt
  Firebase nicht mehr zu (nach 20 Minuten), und jede neue ersetzt die vorige auf dem Handy.

Einrichten: Workflow importieren, im Knoten *Mitteilung senden* das Credential `Firebase Dienstkonto` wählen,
speichern und aktivieren. Erfolgreiche Läufe werden nicht gespeichert (sonst 1440 Einträge am Tag), Fehler schon.
Ändern sich die Einstellungen der Gebetszeiten in `config.js` (`prayer`), die Werte oben im Knoten
*Gebetszeit fällig?* (`API`) ebenfalls anpassen.

**Test:** Auf dem Handy die Webseite öffnen → „Mitteilungen aktivieren“ → erlauben. Dann dem Bot schreiben:
„Mitteilung: Test, bitte ignorieren“. Nach wenigen Sekunden kommt die Benachrichtigung.

## Fehlersuche

In n8n unter **Executions** den letzten Durchlauf öffnen. Der fehlerhafte Knoten ist rot markiert.

| Meldung des Bots / Fehler | Ursache | Lösung |
|---|---|---|
| „Claude ist gerade nicht erreichbar (authentication_error)“ | API-Schlüssel abgelehnt | Credential `Anthropic API Key`: Name genau `x-api-key`, Value nur der Schlüssel (ohne „Bearer“, ohne Leerzeichen). Schlüssel auf platform.claude.com prüfen. |
| „… (billing_error)“ oder „credit balance“ | Kein Guthaben | Auf platform.claude.com unter Billing aufladen |
| „Speichern fehlgeschlagen (HTTP 401/403/404)“ | GitHub-Token falsch oder abgelaufen | Credential `GitHub Token`: Value `Bearer github_pat_…`; Token-Rechte: nur dieses Repository, Contents: Read and write |
| „Speichern fehlgeschlagen (HTTP 409)“ | Zwei Änderungen gleichzeitig | Nachricht einfach noch einmal senden |
| „Die Mitteilung konnte nicht gesendet werden (HTTP 401/403)“ | Dienstkonto falsch | Credential `Firebase Dienstkonto` prüfen (E-Mail, kompletter Private Key, Scopes, „HTTP Request node“ eingeschaltet) |
| „… (HTTP 404)“ | FCM-API aus oder falsches Projekt | In der Firebase Console *Cloud Messaging API (V1)* aktivieren; Projekt-ID in der Adresse des Knotens *Mitteilung senden* prüfen |
| Webseite: „Das hat leider nicht geklappt“ beim Aktivieren | Workflow „Gerät anmelden“ nicht veröffentlicht, falscher `vapidKey` oder Credential fehlt | In n8n unter *Executions* nachsehen (dafür kurzzeitig das Speichern von Ausführungen einschalten) |
| Bot antwortet gar nicht | Workflow nicht veröffentlicht oder Telegram-ID nicht freigeschaltet | Oben rechts **Publish**; ID in „Zugriff prüfen“ prüfen |

## Sicherheit
- Mitteilungen kann nur der Telegram-Bot senden (über das Dienstkonto in n8n). Der Anmelde-Webhook kann
  ein Gerät nur in die Empfängerliste eintragen, nicht senden.
- Nachrichten von Personen, die nicht in `ERLAUBTE_IDS` stehen, werden ignoriert.
- Der GitHub-Token darf nur Dateien in diesem einen Repository ändern.
- Die Webseite zeigt nur Bilder aus `assets/img/` an und gibt Texte nie als HTML aus.
- Jede Änderung ist ein eigener Commit („Telegram-Bot (Name): …“) und lässt sich auf GitHub
  jederzeit zurücknehmen.

## Code der Knoten
Die JavaScript-Knoten liegen zusätzlich lesbar in [`code/`](code/). Der Workflow enthält dieselben
Dateien. Wer einen Knoten ändert, sollte die Datei hier ebenfalls anpassen.
