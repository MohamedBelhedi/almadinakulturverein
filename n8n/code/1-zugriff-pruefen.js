// Telegram-IDs der Personen, die Inhalte ändern dürfen.
// Eigene ID herausfinden: in Telegram @userinfobot anschreiben.
const ERLAUBTE_IDS = [123456789];

const MAX_BILD_BYTES = 4 * 1024 * 1024; // Claude akzeptiert Bilder bis 5 MB
const BILD_TYPEN = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const eingang = $input.first();
const msg = eingang.json.message;
if (!msg || !ERLAUBTE_IDS.includes(msg.from?.id)) {
  return []; // Unbekannte Absender: stillschweigend ignorieren
}

const item = {
  chatId: msg.chat.id,
  absender: [msg.from.first_name, msg.from.last_name].filter(Boolean).join(' '),
  text: (msg.text || msg.caption || '').trim(),
  bildBase64: null,
  bildTyp: null,
  fehler: null,
};

const bin = eingang.binary?.data;
if (bin) {
  const typ = (bin.mimeType || 'image/jpeg').toLowerCase();
  const buf = await this.helpers.getBinaryDataBuffer(0, 'data');
  if (!BILD_TYPEN.includes(typ)) {
    item.fehler = 'Diese Datei ist kein Bild (JPG, PNG, WebP oder GIF).';
  } else if (buf.length > MAX_BILD_BYTES) {
    item.fehler = 'Das Bild ist zu groß (max. 4 MB). Bitte als normales Foto senden, nicht als Datei.';
  } else {
    item.bildBase64 = buf.toString('base64');
    item.bildTyp = typ;
  }
}
return [{ json: item }];
