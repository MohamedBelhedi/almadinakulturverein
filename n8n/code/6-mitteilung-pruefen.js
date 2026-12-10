// Meldet nur Fehler beim Senden der Mitteilung an Telegram zurück.
const fehler = $input.all().filter((r) => r.json.statusCode !== 200);
if (!fehler.length) return [];
const code = [...new Set(fehler.map((f) => f.json.statusCode))].join(', ');
const hinweis = fehler.some((f) => [401, 403].includes(f.json.statusCode))
  ? 'Bitte das Credential „Firebase Dienstkonto“ in n8n prüfen.'
  : fehler.some((f) => f.json.statusCode === 404)
    ? 'Bitte prüfen, ob die „Firebase Cloud Messaging API (V1)“ im Firebase-Projekt aktiviert ist.'
    : 'Bitte später noch einmal versuchen.';
return [{ json: { chatId: $('Mitteilung vorbereiten').first().json.chatId, antwort: `⚠️ Die Mitteilung konnte nicht gesendet werden (HTTP ${code}). ${hinweis}` } }];
