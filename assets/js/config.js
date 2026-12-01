/**
 * Zentrale Einstellungen der Webseite.
 * Hier können Links, Spendendaten und Termine angepasst werden,
 * ohne den restlichen Code anfassen zu müssen.
 */
window.SITE_CONFIG = {
  // Gebetszeiten
  // Vorrang hat immer der eigene Gebetsplan in assets/js/gebetsplan.js.
  // Nur für Monate ohne Plan werden die Zeiten über die Aladhan-API berechnet
  // (https://aladhan.com/prayer-times-api). Die Einstellungen unten sind so gewählt,
  // dass sie dem Gebetsplan des Vereins möglichst nahe kommen (meist ±1 Minute).
  prayer: {
    latitude: 52.2899, // Minden
    longitude: 8.9165,
    timezone: "Europe/Berlin",
    // Eigene Berechnung: Fajr 18°, Maghrib = Sonnenuntergang, Isha 17°
    method: 99,
    methodSettings: "18,null,17",
    // Asr nach Schafi'i/Maliki/Hanbali (0) – Hanafi wäre 1
    school: 0,
    // Minuten-Korrektur je Zeit: Imsak, Fajr, Shuruq, Dhuhr, Asr, Maghrib, Sonnenuntergang, Isha, Mitternacht
    tune: "0,11,-3,2,3,4,0,-9,0",
  },

  // Kontakt
  email: "almadinakulturvereinev@gmail.com",

  // Social-Media-Links. Leere Einträge werden auf der Seite automatisch ausgeblendet.
  social: {
    facebook: "",
    youtube: "",
    // z. B. "https://wa.me/4915112345678"
    whatsapp: "",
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
