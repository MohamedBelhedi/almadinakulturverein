// Baut die Anfrage an Claude: aktuelle Inhalte + Nachricht (+ Bild).
const start = $('Zugriff prüfen').first().json;
const datei = $input.first().json;
const inhalte = JSON.parse(Buffer.from(datei.content, 'base64').toString('utf8'));
inhalte.infoboard = inhalte.infoboard || [];
inhalte.neuigkeiten = inhalte.neuigkeiten || [];
inhalte.gebetsplan = inhalte.gebetsplan || {};

const heute = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }); // JJJJ-MM-TT

const nullable = (schema) => ({ anyOf: [schema, { type: 'null' }] });
const zeit = { type: 'string', description: 'Uhrzeit HH:MM (24 Stunden)' };
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['aktion', 'antwort', 'titel', 'titel_ar', 'text', 'text_ar', 'termin', 'datum', 'bis', 'loeschen_id', 'mitteilung', 'gebetsplan'],
  properties: {
    aktion: {
      type: 'string',
      enum: ['infoboard_hinzufuegen', 'neuigkeit_hinzufuegen', 'mitteilung_senden', 'gebetsplan_eintragen', 'eintrag_loeschen', 'rueckfrage'],
    },
    antwort: { type: 'string', description: 'Kurze Antwort an den Absender auf Deutsch' },
    titel: nullable({ type: 'string' }),
    titel_ar: nullable({ type: 'string' }),
    text: nullable({ type: 'string' }),
    text_ar: nullable({ type: 'string' }),
    termin: nullable({ type: 'boolean', description: 'true = Veranstaltung an einem bestimmten Tag/Zeitraum, false = allgemeine Neuigkeit' }),
    datum: nullable({ type: 'string', description: 'JJJJ-MM-TT' }),
    bis: nullable({ type: 'string', description: 'JJJJ-MM-TT' }),
    loeschen_id: nullable({ type: 'string' }),
    mitteilung: { type: 'boolean', description: 'true = zusätzlich eine Mitteilung (Push) an alle senden, die Mitteilungen aktiviert haben' },
    gebetsplan: nullable({
      type: 'object',
      additionalProperties: false,
      required: ['monat', 'tage'],
      properties: {
        monat: { type: 'string', description: 'JJJJ-MM' },
        tage: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['tag', 'fajr', 'shuruq', 'dhuhr', 'asr', 'maghrib', 'isha'],
            properties: {
              tag: { type: 'integer' },
              fajr: zeit, shuruq: zeit, dhuhr: zeit, asr: zeit, maghrib: zeit, isha: zeit,
            },
          },
        },
      },
    }),
  },
};

const SYSTEM = `Du pflegst die Webseite des Al-Madina Kulturvereins e.V. in Minden (Moschee).
Vorstandsmitglieder schicken dir per Telegram Nachrichten, oft mit Foto. Entscheide, welche Aktion gemeint ist, und fülle die Felder aus. Felder, die zur Aktion nicht passen, sind null.

Aktionen:
- infoboard_hinzufuegen: Ein Bild (Plakat, Foto, Ankündigung) soll ins InfoBoard-Karussell. Nur mit Bild möglich. "titel" = kurze Bildunterschrift.
- neuigkeit_hinzufuegen: Eine Neuigkeit oder ein Termin. "titel" und "text" auf Deutsch.
  * Termin (termin = true): eine Veranstaltung an einem bestimmten Tag oder Zeitraum, z. B. Kermes am 14.12., Elternabend am 20.12., Seminar vom 3. bis 5.1. "datum" = erster Tag, "bis" = letzter Tag (bei eintägigen Terminen gleich "datum"). Das Datum wird auf der Webseite angezeigt.
  * Allgemeine Neuigkeit (termin = false): Hinweise ohne festen Tag oder regelmäßige Angebote, z. B. "Wöchentlicher Unterricht", "Neue Öffnungszeiten", "Spendenaufruf". "datum" = heute, "bis" = letzter Tag der Anzeige (30 Tage nach heute, wenn nichts anderes gesagt wird). Auf der Webseite wird dann kein Datum angezeigt.
  Ein mitgeschicktes Bild wird automatisch angezeigt.
- mitteilung_senden: Nur eine kurze Mitteilung (Push-Benachrichtigung) an alle, die Mitteilungen aktiviert haben – OHNE Eintrag auf der Webseite, z. B. "Heute fällt der Unterricht aus", "Erinnerung: Heute Abend Kermes". "titel" (kurz, max. 60 Zeichen) und "text" (max. 2 Sätze) auf Deutsch, dazu Arabisch. mitteilung = true.
- gebetsplan_eintragen: Das Bild ist ein monatlicher Gebetsplan. Lies JEDE Zeile ab und gib pro Tag fajr, shuruq, dhuhr, asr, maghrib, isha an. Achtung: Die Tabelle ist oft von rechts nach links aufgebaut (Datum rechts, Isha links) – ordne die Spalten anhand der Überschriften zu (Fajr/Morgn/فجر, Shrk/شروق, Mittag/ظهر, NMitg/عصر, Mgrb/مغرب, Isha/عشاء). Übernimm die Zeiten exakt wie gedruckt, auch wenn dir ein Wert falsch vorkommt; erwähne mögliche Tippfehler in "antwort". "monat" = Monat des Plans.
- eintrag_loeschen: Ein vorhandener Eintrag soll entfernt werden. "loeschen_id" = id aus der Liste unten.
- rueckfrage: Wenn unklar ist, was gemeint ist, oder Angaben fehlen (z. B. InfoBoard ohne Bild). Stelle in "antwort" eine kurze Rückfrage.

Mitteilung (Push) an die App-Nutzer – Feld "mitteilung":
- neuigkeit_hinzufuegen: standardmäßig true. false nur, wenn der Absender "ohne Mitteilung", "keine Benachrichtigung" o. Ä. schreibt.
- infoboard_hinzufuegen: standardmäßig false. true nur, wenn ausdrücklich eine Mitteilung/Benachrichtigung gewünscht wird.
- mitteilung_senden: immer true. Alle anderen Aktionen: false.
Erwähne in "antwort", ob eine Mitteilung gesendet wird.

Übersetze Titel und Text zusätzlich ins Arabische ("titel_ar", "text_ar"), sofern es sich um eine Neuigkeit, eine Mitteilung oder einen InfoBoard-Titel handelt. Erfinde keine Details, die nicht in der Nachricht stehen.
"antwort" beschreibt in einem Satz auf Deutsch, was gespeichert wird (oder die Rückfrage).`;

const liste = [
  ...inhalte.infoboard.map((i) => `InfoBoard | id=${i.id} | ${i.titel || ''}`),
  ...inhalte.neuigkeiten.map((n) => `Neuigkeit | id=${n.id} | ${n.datum || ''} | ${n.titel}`),
].join('\n') || '(keine)';

const content = [];
if (start.bildBase64) {
  content.push({ type: 'image', source: { type: 'base64', media_type: start.bildTyp, data: start.bildBase64 } });
}
content.push({
  type: 'text',
  text:
    `Heute ist ${heute}.\n\nVorhandene Einträge:\n${liste}\n\n` +
    `Gebetsplan vorhanden für: ${Object.keys(inhalte.gebetsplan).join(', ') || '(keine)'}\n\n` +
    `Nachricht von ${start.absender}${start.bildBase64 ? ' (mit Bild)' : ' (ohne Bild)'}:\n${start.text || '(kein Text)'}`,
});

const body = {
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  // Lehnt Claude aus Sicherheitsgründen ab, springt automatisch ein anderes Modell ein
  fallbacks: 'default',
  output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
  system: SYSTEM,
  messages: [{ role: 'user', content }],
};

return [{ json: { body, inhalte, sha: datei.sha } }];
