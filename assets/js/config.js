/**
 * Zentrale Einstellungen der Webseite.
 * Hier können Links, Spendendaten und Termine angepasst werden,
 * ohne den restlichen Code anfassen zu müssen.
 */
window.SITE_CONFIG = {
  // Gebetszeiten
  // Vorrang hat immer der eigene Gebetsplan in assets/data/inhalte.json ("gebetsplan").
  // Nur für Monate ohne Plan werden die Zeiten über die Aladhan-API berechnet
  // (https://aladhan.com/prayer-times-api). Die Einstellungen unten wurden aus den
  // Vereinsplänen September–Dezember 2026 ermittelt: Abweichung dort höchstens 1–4 Minuten
  // (Dhuhr 1, Sonnenaufgang 2, Isha 2, Fajr 3, Asr 3, Maghrib 4).
  // Für Frühling/Sommer noch nicht überprüft – mit einem Sommerplan nachjustieren.
  prayer: {
    latitude: 52.2899, // Minden
    longitude: 8.9165,
    timezone: "Europe/Berlin", // Sommer-/Winterzeit wird automatisch berücksichtigt
    // Eigene Berechnung: Fajr 12°, Maghrib = Sonnenuntergang, Isha 12°
    method: 99,
    methodSettings: "12,null,12",
    // Asr nach Schafi'i/Maliki/Hanbali (0) – Hanafi wäre 1
    school: 0,
    // Minuten-Korrektur je Zeit: Imsak, Fajr, Shuruq, Dhuhr, Asr, Maghrib, Sonnenuntergang, Isha, Mitternacht
    tune: "0,-29,-4,3,4,6,0,26,0",
  },

  // Freitagsgebet: Uhrzeit und bis wann sie gilt (Format JJJJ-MM-TT).
  // Nach diesem Datum blendet die Seite die Uhrzeit aus und zeigt "wird bald bekannt gegeben".
  // Sommerzeit 2027 beginnt am 28. März.
  jumua: {
    uhrzeit: "13:15",
    gueltigBis: "2027-03-27",
  },

  // Ramadan: Banner mit Countdown bis Fastenbeginn (Fajr) bzw. Iftar (Maghrib).
  // Leer = automatisch nach dem Umm-al-Qura-Kalender (Ramadan 1448: 8.2.–8.3.2027).
  // Weicht der Beginn wegen der Mondsichtung ab, hier eintragen (JJJJ-MM-TT, erster und letzter Fastentag).
  ramadan: {
    start: "",
    ende: "",
    // Betrag pro Person, z. B. "10 €". Leer = Hinweis ausgeblendet.
    zakatAlFitr: "",
    // Countdown "Noch X Tage bis Ramadan" so viele Tage vor Beginn anzeigen (0 = aus)
    countdownTage: 90,
  },

  // Kontakt
  email: "info@almadinakulturverein.de",

  // Social-Media-Links. Leere Einträge werden auf der Seite automatisch ausgeblendet.
  social: {
    facebook: "",
    youtube: "",
    // wird automatisch aus "whatsapp.nummer" unten gebildet
    whatsapp: "",
  },

  // WhatsApp-Kontakt zum Vorstand (schwebender Button unten auf jeder Seite).
  // Nummer im internationalen Format ohne +, Leerzeichen und führende 0
  // (0176 62454588 -> 4917662454588). Leer lassen = Button ausgeblendet.
  whatsapp: {
    nummer: "4917662454588",
    text_de: "As-salamu alaikum, ich habe eine Frage an den Vorstand:",
    text_ar: "السلام عليكم، لدي سؤال لإدارة الجمعية:",
  },

  // Mitteilungen (Push) an Handys und Computer, die sie aktiviert haben – über Firebase Cloud Messaging.
  // Gesendet wird über den Telegram-Bot (siehe n8n/README.md, Abschnitt "Mitteilungen").
  push: {
    // Öffentlicher Schlüssel: Firebase Console → Projekteinstellungen → Cloud Messaging →
    // Web-Push-Zertifikate → "Schlüsselpaar generieren". Leer = Button ausgeblendet.
    vapidKey: "BH2PBrTaxxSUPk1Qf5pMe7k8G5mK1dH8BdhX2iIp_MTkkgB5CXuH3CLEAohq8wpx2nZEjewSaTs7wWNFIKmD0fM",
    // n8n-Webhook, der ein Gerät für die Mitteilungen anmeldet (Workflow n8n/push-anmelden-workflow.json)
    anmeldeUrl: "https://n8n.097eoi6.cserverhost.cloud/webhook/push-anmelden",
  },

  // Firebase-Projekt (für die Mitteilungen). Kein Geheimnis – identifiziert nur das Projekt.
  firebase: {
    apiKey: "AIzaSyBf63FTh-n1cOnMPzWO_V-zNwqvzIwNRfY",
    authDomain: "almadina-mitteilung.firebaseapp.com",
    projectId: "almadina-mitteilung",
    storageBucket: "almadina-mitteilung.firebasestorage.app",
    messagingSenderId: "519546058487",
    appId: "1:519546058487:web:24db1a2a454f86c56ec5f2",
  },

  // Spenden
  donation: {
    paypal: "https://www.paypal.com/pools/c/8In6O5IFpd",
    // IBAN eintragen, dann wird sie im Spenden-Dialog angezeigt (leer = ausgeblendet)
    iban: "",
    accountHolder: "Almadina Kulturverein e.V.",
  },

  // Tage, an denen der Unterricht nur für Schwestern stattfindet (Format: JJJJ-MM-TT)
  sistersOnlyDates: [],
};
