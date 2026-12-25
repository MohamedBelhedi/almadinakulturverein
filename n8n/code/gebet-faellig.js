// Läuft jede Minute. Prüft, ob gerade eine Gebetszeit beginnt, und baut dann die
// Mitteilung für Firebase – auf Deutsch (Thema gebetszeiten-de) und Arabisch (gebetszeiten-ar).
// Die Zeiten kommen wie auf der Webseite aus dem eigenen Gebetsplan (inhalte.json);
// fehlt der Plan für den Monat, aus der Aladhan-API mit denselben Einstellungen wie config.js.
const SEITE = 'https://almadinakulturverein.de/';
const NACHHOLEN_MIN = 5; // verspätete Läufe senden die Mitteilung bis zu 5 Minuten später noch
// Freitags: Erinnerung so viele Minuten vor dem Freitagsgebet – an ALLE, die Mitteilungen
// aktiviert haben (Themen neuigkeiten-de/-ar), nicht nur an die Gebetszeit-Liste
const JUMUA_VORLAUF_MIN = 45;
const API = {
  latitude: '52.2899', longitude: '8.9165', method: '99', methodSettings: '12,null,12',
  school: '0', tune: '0,-29,-4,3,4,6,0,26,0', timezonestring: 'Europe/Berlin',
};
// Reihenfolge im Gebetsplan: Fajr, Shuruq, Dhuhr, Asr, Maghrib, Isha (Shuruq ist kein Gebet)
const GEBETE = [
  { i: 0, de: 'Fajr', ar: 'صلاة الفجر' },
  { i: 2, de: 'Dhuhr', ar: 'صلاة الظهر' },
  { i: 3, de: 'Asr', ar: 'صلاة العصر' },
  { i: 4, de: 'Maghrib', ar: 'صلاة المغرب' },
  { i: 5, de: 'Isha', ar: 'صلاة العشاء' },
];

const teile = Object.fromEntries(
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
  }).formatToParts(new Date()).map((p) => [p.type, p.value])
);
const heute = `${teile.year}-${teile.month}-${teile.day}`;
const jetzt = Number(teile.hour) * 60 + Number(teile.minute);
const minuten = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const istZeit = (t) => /^\d{1,2}:\d{2}$/.test(String(t));

// Merkt sich pro Tag die Zeiten und was schon gesendet wurde (nur im aktiven Workflow gespeichert)
const speicher = $getWorkflowStaticData('global');
if (speicher.tag !== heute) {
  speicher.tag = heute;
  speicher.zeiten = null;
  speicher.jumua = null;
  speicher.gesendet = [];
}

if (!speicher.zeiten) {
  let zeiten = null;
  try {
    const inhalte = await this.helpers.httpRequest({ url: `${SEITE}assets/data/inhalte.json?t=${Date.now()}`, json: true });
    const plan = inhalte?.gebetsplan?.[heute.slice(0, 7)]?.[String(Number(teile.day))];
    if (Array.isArray(plan) && plan.length === 6 && plan.every(istZeit)) zeiten = plan;
  } catch { /* dann eben die API */ }
  if (!zeiten) {
    try {
      const qs = new URLSearchParams(API).toString();
      const r = await this.helpers.httpRequest({ url: `https://api.aladhan.com/v1/timings/${teile.day}-${teile.month}-${teile.year}?${qs}`, json: true });
      const t = r?.data?.timings || {};
      zeiten = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((k) => String(t[k] || '').slice(0, 5));
      if (!zeiten.every(istZeit)) zeiten = null;
    } catch { zeiten = null; }
  }
  if (!zeiten) return []; // nächste Minute erneut versuchen
  speicher.zeiten = zeiten;

  // Freitagsgebet: Uhrzeit aus config.js (jumua.uhrzeit, gültig bis jumua.gueltigBis)
  if (teile.weekday === 'Fri') {
    try {
      const cfg = await this.helpers.httpRequest({ url: `${SEITE}assets/js/config.js?t=${Date.now()}`, json: false });
      const m = String(cfg).match(/jumua:\s*\{[^}]*?uhrzeit:\s*"(\d{1,2}:\d{2})"[^}]*?gueltigBis:\s*"(\d{4}-\d{2}-\d{2})"/);
      if (m && heute <= m[2]) speicher.jumua = m[1];
    } catch { /* ohne Freitagsgebet-Zeit: normale Dhuhr-Mitteilung */ }
  }
}

// Ramadan (Umm-al-Qura-Kalender): Fajr = Fastenbeginn, Maghrib = Iftar
let ramadan = false;
try {
  const monat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date());
  ramadan = Number(monat) === 9;
} catch { /* ohne Ramadan-Text */ }

const faellig = [];
for (const g of GEBETE) {
  let zeit = speicher.zeiten[g.i];
  let name = { de: g.de, deText: g.de, ar: g.ar };
  let zusatz = { de: '', ar: '' };
  if (g.de === 'Dhuhr' && speicher.jumua) {
    zeit = speicher.jumua;
    name = { de: 'Freitagsgebet', deText: 'das Freitagsgebet', ar: 'صلاة الجمعة' };
  }
  if (ramadan && g.de === 'Fajr') zusatz = { de: ' – Fastenbeginn', ar: ' – بداية الصيام' };
  if (ramadan && g.de === 'Maghrib') zusatz = { de: ' – Zeit für den Iftar', ar: ' – حان وقت الإفطار' };
  const start = minuten(zeit);
  if (jetzt >= start && jetzt < start + NACHHOLEN_MIN && !speicher.gesendet.includes(g.de)) {
    speicher.gesendet.push(g.de);
    faellig.push({ zeit: zeit.padStart(5, '0'), name, zusatz });
  }
}

const nachricht = (thema, sprache, titel, text, link, tag) => ({
  message: {
    topic: `${thema}-${sprache}`,
    webpush: {
      headers: { Urgency: 'high', TTL: '1200' }, // nach 20 Minuten nicht mehr zustellen
      data: { titel, text, link, sprache, tag },
    },
  },
});

const ausgabe = faellig.flatMap(({ zeit, name, zusatz }) => [
  { json: { body: nachricht('gebetszeiten', 'de', `🕌 ${name.de}${zusatz.de}`, `Es ist ${zeit} Uhr – Zeit für ${name.deText}. Almadina Moschee Minden`, './#gebetszeiten', 'gebet') } },
  { json: { body: nachricht('gebetszeiten', 'ar', `🕌 ${name.ar}${zusatz.ar}`, `حان الآن وقت ${name.ar} (${zeit}) – مسجد المدينة، مندن`, 'routing/arabic.html#gebetszeiten', 'gebet') } },
]);

// Erinnerung an das Freitagsgebet (nur wenn in config.js eine gültige Uhrzeit steht)
if (speicher.jumua) {
  const start = minuten(speicher.jumua) - JUMUA_VORLAUF_MIN;
  if (jetzt >= start && jetzt < start + NACHHOLEN_MIN && !speicher.gesendet.includes('jumua-erinnerung')) {
    speicher.gesendet.push('jumua-erinnerung');
    const zeit = speicher.jumua.padStart(5, '0');
    ausgabe.push(
      { json: { body: nachricht('neuigkeiten', 'de', `🕌 Heute Freitagsgebet um ${zeit} Uhr`,
        `In ${JUMUA_VORLAUF_MIN} Minuten beginnt das Freitagsgebet in der Almadina Moschee. Denkt an Sure al-Kahf und kommt rechtzeitig.`,
        './#gebetszeiten', 'jumua') } },
      { json: { body: nachricht('neuigkeiten', 'ar', `🕌 صلاة الجمعة اليوم الساعة ${zeit}`,
        `تبدأ صلاة الجمعة في مسجد المدينة بعد ${JUMUA_VORLAUF_MIN} دقيقة. لا تنسوا قراءة سورة الكهف والحضور مبكراً.`,
        'routing/arabic.html#gebetszeiten', 'jumua') } },
    );
  }
}

return ausgabe;
