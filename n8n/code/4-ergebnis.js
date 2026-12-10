// Fasst die Upload-Ergebnisse zu einer Telegram-Antwort zusammen.
const info = $('Änderung anwenden').first().json;
const fehler = $input.all().filter((r) => ![200, 201].includes(r.json.statusCode));
if (fehler.length) {
  const code = fehler.map((f) => f.json.statusCode).join(', ');
  const hinweis = fehler.some((f) => f.json.statusCode === 409)
    ? 'Gleichzeitig wurde etwas anderes geändert – bitte die Nachricht einfach noch einmal senden.'
    : 'Bitte später noch einmal versuchen oder den GitHub-Token prüfen.';
  return [{ json: { ok: false, chatId: info.chatId, antwort: `⚠️ Speichern fehlgeschlagen (HTTP ${code}). ${hinweis}` } }];
}
const push = info.mitteilung ? '\n🔔 Die Mitteilung geht in 2 Minuten raus.' : '';
return [{ json: { ok: true, chatId: info.chatId, antwort: `✅ ${info.antwort}\nIn 1–2 Minuten auf der Webseite sichtbar.${push}` } }];
