// Prüft die Anmeldung eines Geräts von der Webseite: { token, sprache }.
// Speichert nichts: Das Gerät wird nur bei Firebase dem passenden Thema hinzugefügt.
let body = $input.first().json.body;
if (typeof body === 'string') {
  try { body = JSON.parse(body); } catch { body = {}; }
}
const token = String(body?.token || '');
const sprache = body?.sprache === 'ar' ? 'ar' : 'de';
if (!/^[\w:-]{100,4096}$/.test(token)) return [{ json: { ok: false } }];
return [{ json: { ok: true, token, thema: `neuigkeiten-${sprache}` } }];
