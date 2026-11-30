/**
 * Zentrale Einstellungen der Webseite.
 * Hier können Links, Spendendaten und Termine angepasst werden,
 * ohne den restlichen Code anfassen zu müssen.
 */
window.SITE_CONFIG = {
  // Gebetszeiten (https://aladhan.com/prayer-times-api)
  prayer: {
    city: "Minden",
    country: "Germany",
    // Berechnungsmethode der Aladhan-API (1 = University of Islamic Sciences, Karachi)
    method: 1,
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
