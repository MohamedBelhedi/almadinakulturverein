// Baut aus der Mitteilung je eine Nachricht für Firebase Cloud Messaging (Deutsch und Arabisch).
// Wer Mitteilungen auf der deutschen Seite aktiviert hat, ist im Thema "neuigkeiten-de",
// auf der arabischen Seite im Thema "neuigkeiten-ar".
const info = $('Änderung anwenden').first().json;
const m = info.mitteilung;
if (!m) return [];
if ($input.first().json.ok === false) return []; // Speichern auf GitHub fehlgeschlagen

const kurz = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1)}…` : s || '');
const seiten = { de: './', ar: 'routing/arabic.html' };

return ['de', 'ar']
  .filter((sprache) => m[sprache]?.titel)
  .map((sprache) => ({
    json: {
      chatId: info.chatId,
      sprache,
      warten: m.warten || 1,
      body: {
        message: {
          topic: `neuigkeiten-${sprache}`,
          webpush: {
            headers: { Urgency: 'high', TTL: '86400' }, // bis zu 1 Tag zustellen, falls das Handy aus ist
            // Nur Daten: Angezeigt wird die Mitteilung vom Service Worker der Webseite (sw.js)
            data: {
              titel: kurz(m[sprache].titel, 80),
              text: kurz(m[sprache].text, 180),
              link: seiten[sprache] + (m.anker ? `#${m.anker}` : ''),
              sprache,
            },
          },
        },
      },
    },
  }));
