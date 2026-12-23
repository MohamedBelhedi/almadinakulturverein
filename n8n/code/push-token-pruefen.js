// Prüft die Anmeldung eines Geräts von der Webseite: { token, sprache, gebetszeiten }.
// Speichert nichts: Das Gerät wird nur bei Firebase in Themen (Empfängerlisten) ein- oder ausgetragen.
//   neuigkeiten-de / neuigkeiten-ar     Neuigkeiten und Termine (immer)
//   gebetszeiten-de / gebetszeiten-ar   Erinnerung zu jeder Gebetszeit (nur wenn gewünscht)
let body = $input.first().json.body;
if (typeof body === 'string') {
  try { body = JSON.parse(body); } catch { body = {}; }
}
const token = String(body?.token || '');
if (!/^[\w:-]{100,4096}$/.test(token)) return [{ json: { ok: false } }];

const sprache = body?.sprache === 'ar' ? 'ar' : 'de';
const andere = sprache === 'ar' ? 'de' : 'ar';
const schritte = [
  ['batchAdd', `neuigkeiten-${sprache}`],
  ['batchRemove', `neuigkeiten-${andere}`], // Sprache gewechselt: alte Liste verlassen
];
// Ältere Webseiten-Versionen schicken "gebetszeiten" nicht mit: dann nichts daran ändern
if (body?.gebetszeiten === true) schritte.push(['batchAdd', `gebetszeiten-${sprache}`], ['batchRemove', `gebetszeiten-${andere}`]);
if (body?.gebetszeiten === false) schritte.push(['batchRemove', `gebetszeiten-${sprache}`], ['batchRemove', `gebetszeiten-${andere}`]);

return schritte.map(([aktion, thema]) => ({
  json: { ok: true, aktion, thema, body: { to: `/topics/${thema}`, registration_tokens: [token] } },
}));
