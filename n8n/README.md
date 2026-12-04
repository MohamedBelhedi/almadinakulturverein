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

## Fehlersuche

In n8n unter **Executions** den letzten Durchlauf öffnen. Der fehlerhafte Knoten ist rot markiert.

| Meldung des Bots / Fehler | Ursache | Lösung |
|---|---|---|
| „Claude ist gerade nicht erreichbar (authentication_error)“ | API-Schlüssel abgelehnt | Credential `Anthropic API Key`: Name genau `x-api-key`, Value nur der Schlüssel (ohne „Bearer“, ohne Leerzeichen). Schlüssel auf platform.claude.com prüfen. |
| „… (billing_error)“ oder „credit balance“ | Kein Guthaben | Auf platform.claude.com unter Billing aufladen |
| „Speichern fehlgeschlagen (HTTP 401/403/404)“ | GitHub-Token falsch oder abgelaufen | Credential `GitHub Token`: Value `Bearer github_pat_…`; Token-Rechte: nur dieses Repository, Contents: Read and write |
| „Speichern fehlgeschlagen (HTTP 409)“ | Zwei Änderungen gleichzeitig | Nachricht einfach noch einmal senden |
| Bot antwortet gar nicht | Workflow nicht veröffentlicht oder Telegram-ID nicht freigeschaltet | Oben rechts **Publish**; ID in „Zugriff prüfen“ prüfen |

## Sicherheit
- Nachrichten von Personen, die nicht in `ERLAUBTE_IDS` stehen, werden ignoriert.
- Der GitHub-Token darf nur Dateien in diesem einen Repository ändern.
- Die Webseite zeigt nur Bilder aus `assets/img/` an und gibt Texte nie als HTML aus.
- Jede Änderung ist ein eigener Commit („Telegram-Bot (Name): …“) und lässt sich auf GitHub
  jederzeit zurücknehmen.

## Code der Knoten
Die JavaScript-Knoten liegen zusätzlich lesbar in [`code/`](code/). Der Workflow enthält dieselben
Dateien. Wer einen Knoten ändert, sollte die Datei hier ebenfalls anpassen.
