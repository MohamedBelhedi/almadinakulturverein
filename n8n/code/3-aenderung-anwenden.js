// Wertet Claudes Antwort aus, prüft sie und bereitet die Dateien für GitHub vor.
const start = $('Zugriff prüfen').first().json;
const vorher = $('Anfrage bauen').first().json;
const res = $input.first().json;
const inhalte = vorher.inhalte;

const nurAntwort = (antwort, mitteilung = null) => [{ json: { aenderung: false, chatId: start.chatId, antwort, mitteilung } }];

if (start.fehler) return nurAntwort(`⚠️ ${start.fehler}`);
if (res.type === 'error') return nurAntwort(`⚠️ Claude ist gerade nicht erreichbar (${res.error?.type || 'Fehler'}). Bitte später erneut versuchen.`);
if (res.stop_reason === 'refusal') return nurAntwort('⚠️ Die Anfrage wurde abgelehnt. Bitte anders formulieren.');
if (res.stop_reason === 'max_tokens') return nurAntwort('⚠️ Die Antwort war zu lang. Bitte kürzer formulieren.');

let e;
try {
  e = JSON.parse((res.content || []).find((b) => b.type === 'text').text);
} catch {
  return nurAntwort('⚠️ Ich habe die Antwort nicht verstanden. Bitte noch einmal versuchen.');
}

// Echtes Kalenderdatum? (Date.parse würde z. B. den 31.02. still in den 03.03. umwandeln)
const istDatum = (d) => {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const [j, m, t] = d.split('-').map(Number);
  const x = new Date(Date.UTC(j, m - 1, t));
  return x.getUTCFullYear() === j && x.getUTCMonth() === m - 1 && x.getUTCDate() === t;
};
const istZeit = (t) => typeof t === 'string' && /^([01]?\d|2[0-3]):[0-5]\d$/.test(t);
const minuten = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const text = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

const jetzt = new Date();
const stempel = jetzt.toLocaleString('sv-SE', { timeZone: 'Europe/Berlin' }).replace(/[^0-9]/g, '').slice(0, 14);
const id = `t${stempel}`;
const endung = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[start.bildTyp] || 'jpg';
const bildPfad = `assets/img/uploads/${stempel}.${endung}`;

const dateien = [];
let commitText;

// Mitteilung (Push) für den Knoten "Mitteilung vorbereiten".
// warten: Sekunden bis zum Senden – bei Änderungen an der Webseite, bis GitHub Pages sie veröffentlicht hat.
let mitteilung = null;
const neueMitteilung = (eintrag, anker, warten) => ({
  de: { titel: eintrag.titel, text: eintrag.text || '' },
  ar: eintrag.titel_ar ? { titel: eintrag.titel_ar, text: eintrag.text_ar || '' } : null,
  anker,
  warten,
});

switch (e.aktion) {
  case 'infoboard_hinzufuegen': {
    if (!start.bildBase64) return nurAntwort('Für das InfoBoard brauche ich ein Bild. Bitte schick das Bild mit einer kurzen Beschreibung.');
    dateien.push({ pfad: bildPfad, inhalt: start.bildBase64 });
    inhalte.infoboard.push({ id, bild: bildPfad, titel: text(e.titel) || '', titel_ar: text(e.titel_ar), stil: 'plakat' });
    if (e.mitteilung === true && text(e.titel)) {
      mitteilung = neueMitteilung({ titel: text(e.titel), titel_ar: text(e.titel_ar) }, '', 120);
    }
    commitText = `InfoBoard: ${text(e.titel) || 'neues Bild'}`;
    break;
  }
  case 'neuigkeit_hinzufuegen': {
    if (!text(e.titel)) return nurAntwort('Mir fehlt ein Titel für die Neuigkeit. Wie soll sie heißen?');
    if (e.datum && !istDatum(e.datum)) return nurAntwort('Das Datum konnte ich nicht lesen. Bitte als Datum angeben, z. B. 14.12.2026.');
    if (e.bis && !istDatum(e.bis)) return nurAntwort('Das Enddatum konnte ich nicht lesen.');
    const eintrag = {
      id, termin: e.termin === true, datum: e.datum || undefined, bis: e.bis || undefined,
      titel: text(e.titel), text: text(e.text), titel_ar: text(e.titel_ar), text_ar: text(e.text_ar),
    };
    if (start.bildBase64) {
      dateien.push({ pfad: bildPfad, inhalt: start.bildBase64 });
      eintrag.bild = bildPfad;
    }
    inhalte.neuigkeiten.push(eintrag);
    if (e.mitteilung === true) mitteilung = neueMitteilung(eintrag, 'neuigkeiten', 120);
    // Abgelaufene Einträge aufräumen (älter als 30 Tage)
    const grenze = new Date(jetzt.getTime() - 30 * 864e5).toISOString().slice(0, 10);
    inhalte.neuigkeiten = inhalte.neuigkeiten.filter((n) => !n.bis || n.bis >= grenze);
    commitText = `Neuigkeit: ${eintrag.titel}`;
    break;
  }
  case 'mitteilung_senden': {
    if (!text(e.titel)) return nurAntwort('Wie soll die Mitteilung lauten?');
    const m = neueMitteilung({ titel: text(e.titel), text: text(e.text), titel_ar: text(e.titel_ar), text_ar: text(e.text_ar) }, '', 1);
    return nurAntwort(`🔔 Mitteilung wird gesendet: „${m.de.titel}“`, m);
  }
  case 'gebetsplan_eintragen': {
    const plan = e.gebetsplan;
    if (!plan || !/^\d{4}-(0[1-9]|1[0-2])$/.test(plan.monat || '')) return nurAntwort('Ich konnte den Monat des Gebetsplans nicht erkennen. Für welchen Monat ist der Plan?');
    const [jahr, monat] = plan.monat.split('-').map(Number);
    const tageImMonat = new Date(jahr, monat, 0).getDate();
    const tage = {};
    const probleme = [];
    for (const t of plan.tage || []) {
      const zeiten = [t.fajr, t.shuruq, t.dhuhr, t.asr, t.maghrib, t.isha];
      if (!Number.isInteger(t.tag) || t.tag < 1 || t.tag > tageImMonat) { probleme.push(`ungültiger Tag ${t.tag}`); continue; }
      if (!zeiten.every(istZeit)) { probleme.push(`Tag ${t.tag}: Uhrzeit unlesbar`); continue; }
      const m = zeiten.map(minuten);
      if (!m.every((v, i) => i === 0 || v > m[i - 1])) { probleme.push(`Tag ${t.tag}: Reihenfolge der Zeiten stimmt nicht`); continue; }
      tage[t.tag] = zeiten.map((z) => z.padStart(5, '0'));
    }
    const fehlend = [];
    for (let d = 1; d <= tageImMonat; d++) if (!tage[d]) fehlend.push(d);
    if (probleme.length || fehlend.length) {
      return nurAntwort(
        `⚠️ Der Gebetsplan ${plan.monat} wurde NICHT gespeichert.\n` +
        (probleme.length ? `Probleme: ${probleme.slice(0, 5).join('; ')}\n` : '') +
        (fehlend.length ? `Fehlende Tage: ${fehlend.join(', ')}\n` : '') +
        'Bitte ein schärferes Foto des ganzen Plans senden.'
      );
    }
    inhalte.gebetsplan[plan.monat] = tage;
    // Nur die letzten 3 Monate behalten
    const monate = Object.keys(inhalte.gebetsplan).sort();
    for (const alt of monate.slice(0, Math.max(0, monate.length - 3))) delete inhalte.gebetsplan[alt];
    commitText = `Gebetsplan ${plan.monat}`;
    break;
  }
  case 'eintrag_loeschen': {
    const vorherAnzahl = inhalte.infoboard.length + inhalte.neuigkeiten.length;
    inhalte.infoboard = inhalte.infoboard.filter((i) => i.id !== e.loeschen_id);
    inhalte.neuigkeiten = inhalte.neuigkeiten.filter((n) => n.id !== e.loeschen_id);
    if (inhalte.infoboard.length + inhalte.neuigkeiten.length === vorherAnzahl) return nurAntwort('Diesen Eintrag habe ich nicht gefunden. Welchen meinst du genau?');
    commitText = `Eintrag gelöscht: ${e.loeschen_id}`;
    break;
  }
  default:
    return nurAntwort(e.antwort || 'Was genau soll ich auf der Webseite ändern?');
}

const json = JSON.stringify(inhalte, null, 2) + '\n';
dateien.push({ pfad: 'assets/data/inhalte.json', inhalt: Buffer.from(json, 'utf8').toString('base64'), sha: vorher.sha });

return dateien.map((d) => ({
  json: {
    aenderung: true,
    chatId: start.chatId,
    antwort: e.antwort,
    mitteilung,
    pfad: d.pfad,
    body: {
      message: `Telegram-Bot (${start.absender}): ${commitText}`,
      content: d.inhalt,
      branch: 'main',
      ...(d.sha ? { sha: d.sha } : {}),
    },
  },
}));
