// Fasst die Antworten von Firebase zu einer Antwort für die Webseite zusammen.
// Entscheidend sind die Eintragungen (batchAdd); ein Austragen aus einer Liste,
// in der das Gerät gar nicht war, ist kein Fehler.
const schritte = $('Token prüfen').all();
const antworten = $input.all();
const ok = antworten.length > 0 && antworten.every((r, i) =>
  r.json.statusCode === 200 || schritte[i]?.json.aktion === 'batchRemove'
);
return [{ json: { ok } }];
