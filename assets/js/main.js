/**
 * Almadina Kulturverein e.V. – Seitenlogik für alle öffentlichen Seiten.
 * Benötigt: assets/js/config.js (wird vorher geladen)
 * Inhalte (InfoBoard, Neuigkeiten, Gebetsplan): assets/data/inhalte.json
 */
(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const lang = document.documentElement.lang === "ar" ? "ar" : "de";

  // Wurzel der Webseite – main.js liegt in assets/js/
  const SITE_ROOT = new URL("../../", document.currentScript?.src || location.href);
  const siteUrl = (path) => new URL(path, SITE_ROOT).href;
  /** Nur Bilder aus assets/img/ zulassen (Inhalte kommen aus einer bearbeitbaren Datei) */
  const safeImage = (path) =>
    typeof path === "string" && /^assets\/img\/[\w\-./]+$/.test(path) && !path.includes("..") ? siteUrl(path) : null;

  const TEXT = {
    de: {
      locale: "de-DE",
      greeting: "As-salamu alaikum – heute ist",
      prayers: {
        Fajr: "Fajr",
        Sunrise: "Sonnenaufgang",
        Dhuhr: "Dhuhr",
        Asr: "Asr",
        Maghrib: "Maghrib",
        Isha: "Isha",
      },
      loading: "Gebetszeiten werden geladen …",
      error: "Die Gebetszeiten konnten gerade nicht geladen werden. Bitte später erneut versuchen.",
      nextPrayer: (name, time) => `Nächstes Gebet: ${name} um ${time} Uhr`,
      allDone: "Alle Gebete für heute sind vorbei.",
      copied: "Kopiert ✓",
      ramadan: {
        title: "Ramadan Mubarak",
        day: (d, n) => `Tag ${d} von ${n}`,
        fastStart: "Fastenbeginn in",
        iftar: "Iftar in",
        atFajr: (t) => `Fajr um ${t} Uhr`,
        atMaghrib: (t) => `Maghrib um ${t} Uhr`,
        tomorrow: (t) => `Fastenbeginn morgen um ${t} Uhr (Fajr)`,
        lastDone: "Der letzte Fastentag ist geschafft – Eid Mubarak!",
        eve: "Morgen beginnt der Ramadan",
        eveTime: (t) => `Fastenbeginn um ${t} Uhr (Fajr)`,
        eid: "Eid Mubarak! 🎉",
        eidText: "Wir wünschen allen ein gesegnetes Fest.",
        zakat: (b) => `Zakat al-Fitr: ${b} pro Person – bitte vor dem Eid-Gebet entrichten.`,
        donate: "Jetzt spenden",
        until: (n) => (n === 1 ? "Noch 1 Tag bis Ramadan" : `Noch ${n} Tage bis Ramadan`),
        countdownTitle: "Countdown bis Ramadan",
        units: ["Tage", "Std.", "Min.", "Sek."],
        expected: (d) => `Voraussichtlicher Beginn: ${d} (nach Mondsichtung)`,
      },
    },
    ar: {
      locale: "ar",
      greeting: "السلام عليكم – اليوم هو",
      prayers: {
        Fajr: "الفجر",
        Sunrise: "الشروق",
        Dhuhr: "الظهر",
        Asr: "العصر",
        Maghrib: "المغرب",
        Isha: "العشاء",
      },
      loading: "جارٍ تحميل أوقات الصلاة …",
      error: "تعذّر تحميل أوقات الصلاة حاليًا. يرجى المحاولة لاحقًا.",
      nextPrayer: (name, time) => `الصلاة القادمة: ${name} الساعة ${time}`,
      allDone: "انتهت جميع صلوات اليوم.",
      copied: "تم النسخ ✓",
      ramadan: {
        title: "رمضان مبارك",
        day: (d, n) => `اليوم ${d} من ${n}`,
        fastStart: "بداية الصيام بعد",
        iftar: "الإفطار بعد",
        atFajr: (t) => `الفجر الساعة ${t}`,
        atMaghrib: (t) => `المغرب الساعة ${t}`,
        tomorrow: (t) => `بداية الصيام غدًا الساعة ${t} (الفجر)`,
        lastDone: "أتممنا آخر يوم صيام – عيد مبارك!",
        eve: "غدًا يبدأ شهر رمضان",
        eveTime: (t) => `بداية الصيام الساعة ${t} (الفجر)`,
        eid: "عيد مبارك! 🎉",
        eidText: "تقبل الله منا ومنكم.",
        zakat: (b) => `زكاة الفطر: ${b} عن كل شخص – قبل صلاة العيد.`,
        donate: "تبرع الآن",
        until: (n) =>
          n === 1 ? "باقي يوم واحد على رمضان" : n === 2 ? "باقي يومان على رمضان" : n <= 10 ? `باقي ${n} أيام على رمضان` : `باقي ${n} يومًا على رمضان`,
        countdownTitle: "العد التنازلي لشهر رمضان",
        units: ["يوم", "ساعة", "دقيقة", "ثانية"],
        expected: (d) => `البداية المتوقعة: ${d} (حسب رؤية الهلال)`,
      },
    },
  }[lang];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  /** Datum als JJJJ-MM-TT in lokaler Zeit */
  const isoDate = (date) =>
    [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

  /* ------------------------------------------------------------------ */
  /* Navigation (Mobil-Menü)                                            */
  /* ------------------------------------------------------------------ */
  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#site-nav");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Footer-Jahr & Social-Links aus der Konfiguration                   */
  /* ------------------------------------------------------------------ */
  function initConfigBindings() {
    $$("[data-year]").forEach((el) => {
      el.textContent = new Date().getFullYear();
    });

    // WhatsApp-Link aus der Vorstandsnummer bilden, falls nicht separat gesetzt
    if (config.social && !config.social.whatsapp && whatsappUrl()) config.social.whatsapp = whatsappUrl();

    $$("[data-social]").forEach((el) => {
      const url = config.social?.[el.dataset.social];
      const item = el.closest("li") || el;
      if (url) {
        el.href = url;
        item.hidden = false;
      } else {
        item.hidden = true;
      }
    });

    $$("[data-email]").forEach((el) => {
      if (!config.email) return;
      const subject = el.dataset.email;
      el.href = `mailto:${config.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
      if (!el.textContent.trim()) el.textContent = config.email;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Begrüßung mit Datum                                                */
  /* ------------------------------------------------------------------ */
  function initGreeting() {
    const el = $("#greeting");
    if (!el) return;
    const formatted = new Intl.DateTimeFormat(TEXT.locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
    el.textContent = `${TEXT.greeting} ${formatted}`;
  }

  /* ------------------------------------------------------------------ */
  /* Hinweis „nur Schwestern“                                           */
  /* ------------------------------------------------------------------ */
  function initSistersNotice() {
    const el = $("#sisters-notice");
    if (!el) return;
    const today = isoDate(new Date());
    el.hidden = !(config.sistersOnlyDates || []).includes(today);
  }

  /* ------------------------------------------------------------------ */
  /* Freitagsgebet: Uhrzeit aus config.js, "Heute"-Hinweis am Freitag   */
  /* ------------------------------------------------------------------ */
  function initJumua() {
    const card = $("#freitagsgebet");
    if (!card) return;
    const { uhrzeit, gueltigBis } = config.jumua || {};
    const clock = $("[data-jumua-clock]", card);
    if (clock && /^\d{1,2}:\d{2}$/.test(uhrzeit || "")) clock.textContent = uhrzeit;

    const now = new Date();
    const expired = Boolean(gueltigBis && isoDate(now) > gueltigBis);
    const isFriday = now.getDay() === 5;
    $("[data-jumua-time]", card).hidden = expired;
    $("[data-jumua-note]", card).hidden = expired;
    $("[data-jumua-later]", card).hidden = !expired;
    const today = $("[data-jumua-today]", card);
    if (today) today.hidden = expired || !isFriday;
    card.classList.toggle("is-today", !expired && isFriday);
  }

  /* ------------------------------------------------------------------ */
  /* Gebetszeiten                                                       */
  /*  1. Eigener Gebetsplan des Vereins (assets/data/inhalte.json)      */
  /*  2. Sonst Aladhan-API mit angepassten Einstellungen (config.js),   */
  /*     pro Tag im sessionStorage zwischengespeichert                  */
  /* ------------------------------------------------------------------ */
  const PRAYER_KEYS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

  /** "6:17" -> "06:17" */
  const pad = (time) => time.padStart(5, "0");

  /** Zeiten für einen Tag aus dem eigenen Gebetsplan lesen (oder null) */
  function fromOwnPlan(date, content) {
    const monthKey = isoDate(date).slice(0, 7);
    const times = content?.gebetsplan?.[monthKey]?.[String(date.getDate())];
    if (!times) return null;
    if (!Array.isArray(times) || times.length !== PRAYER_KEYS.length || !times.every((t) => /^\d{1,2}:\d{2}$/.test(t))) {
      console.warn(`Gebetsplan ${monthKey}: Eintrag für Tag ${date.getDate()} ist unvollständig.`);
      return null;
    }
    return Object.fromEntries(PRAYER_KEYS.map((key, i) => [key, pad(times[i])]));
  }

  async function fromApi(date) {
    const p = config.prayer || {};
    const day = isoDate(date);
    const params = new URLSearchParams({
      latitude: p.latitude ?? 52.2899,
      longitude: p.longitude ?? 8.9165,
      method: p.method ?? 99,
      school: p.school ?? 0,
      timezonestring: p.timezone || "Europe/Berlin",
    });
    if (p.methodSettings) params.set("methodSettings", p.methodSettings);
    if (p.tune) params.set("tune", p.tune);

    const cacheKey = `prayer:${params}:${day}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {
      /* sessionStorage nicht verfügbar – einfach neu laden */
    }

    const [y, m, d] = day.split("-");
    const response = await fetch(`https://api.aladhan.com/v1/timings/${d}-${m}-${y}?${params}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    if (json.code !== 200 || !json.data?.timings) throw new Error("Unerwartete Antwort");

    const timings = Object.fromEntries(PRAYER_KEYS.map((key) => [key, cleanTime(json.data.timings[key])]));
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(timings));
    } catch {
      /* ignorieren */
    }
    return timings;
  }

  async function loadPrayerTimes(date, content) {
    return fromOwnPlan(date, content) || (await fromApi(date));
  }

  /** Hijri-Datum direkt im Browser berechnen (Umm-al-Qura-Kalender) */
  function hijriDate(date) {
    try {
      const locale = lang === "ar" ? "ar-u-ca-islamic-umalqura" : "de-DE-u-ca-islamic-umalqura";
      return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(date);
    } catch {
      return "";
    }
  }

  /** "05:43 (CET)" -> "05:43" */
  const cleanTime = (value) => String(value).slice(0, 5);

  function minutesOf(time) {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  }

  function highlightNext(list, status, timings) {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const next = PRAYER_KEYS.filter((key) => key !== "Sunrise").find(
      (key) => minutesOf(cleanTime(timings[key])) > nowMinutes
    );

    $$("li", list).forEach((li) => li.classList.toggle("is-next", li.dataset.prayer === next));
    status.textContent = next
      ? TEXT.nextPrayer(TEXT.prayers[next], cleanTime(timings[next]))
      : TEXT.allDone;
  }

  async function initPrayerTimes(content) {
    const list = $("#prayer-times");
    const status = $("#prayer-status");
    const hijriEl = $("#hijri-date");
    if (!list || !status) return;

    status.textContent = TEXT.loading;

    try {
      const today = new Date();
      const timings = await loadPrayerTimes(today, content);

      list.replaceChildren(
        ...PRAYER_KEYS.map((key) => {
          const li = document.createElement("li");
          li.dataset.prayer = key;
          const name = document.createElement("span");
          name.className = "name";
          name.textContent = TEXT.prayers[key];
          const time = document.createElement("time");
          time.className = "time";
          time.textContent = timings[key];
          li.append(name, time);
          return li;
        })
      );

      const hijri = hijriDate(today);
      if (hijriEl && hijri) hijriEl.textContent = ` · ${hijri}`;

      highlightNext(list, status, timings);
      // Markierung jede Minute aktualisieren
      setInterval(() => highlightNext(list, status, timings), 60_000);
    } catch (error) {
      console.warn("Gebetszeiten:", error);
      status.textContent = TEXT.error;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Dialoge (Spenden)                                                  */
  /* ------------------------------------------------------------------ */
  function initDialogs() {
    $$("[data-open-dialog]").forEach((trigger) => {
      const dialog = document.getElementById(trigger.dataset.openDialog);
      if (!dialog || typeof dialog.showModal !== "function") return;
      trigger.addEventListener("click", () => dialog.showModal());
    });

    $$("dialog").forEach((dialog) => {
      // Klick auf den Hintergrund schließt den Dialog
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      $$("[data-close-dialog]", dialog).forEach((btn) => btn.addEventListener("click", () => dialog.close()));
    });

    // Spendendaten aus der Konfiguration
    const donation = config.donation || {};
    $$("[data-paypal]").forEach((el) => {
      if (donation.paypal) el.href = donation.paypal;
      else el.hidden = true;
    });

    const ibanBox = $("#iban-box");
    if (ibanBox) {
      ibanBox.hidden = !donation.iban;
      if (donation.iban) {
        $("#iban-value").textContent = donation.iban;
        const holder = $("#iban-holder");
        if (holder) holder.textContent = donation.accountHolder || "";
        const copyBtn = $("#iban-copy");
        copyBtn?.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(donation.iban.replace(/\s+/g, ""));
            const label = copyBtn.textContent;
            copyBtn.textContent = TEXT.copied;
            setTimeout(() => (copyBtn.textContent = label), 2000);
          } catch {
            /* Zwischenablage nicht verfügbar */
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Inhalte aus assets/data/inhalte.json                               */
  /* ------------------------------------------------------------------ */
  async function loadContent() {
    try {
      // no-cache: Änderungen vom Telegram-Bot sofort sichtbar (Browser fragt kurz beim Server nach)
      const response = await fetch(siteUrl("assets/data/inhalte.json"), { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn("Inhalte:", error);
      return null;
    }
  }

  /** InfoBoard-Folien aus den Inhalten aufbauen (sonst bleiben die Folien aus dem HTML) */
  function renderInfoboard(content) {
    const items = (content?.infoboard || []).filter((item) => safeImage(item.bild));
    const track = $("[data-carousel] .carousel-track");
    if (!track || items.length === 0) return;

    track.replaceChildren(
      ...items.map((item) => {
        const li = document.createElement("li");
        li.className = "carousel-slide";
        if (item.stil === "logo") li.classList.add("slide-logo");
        if (item.stil === "plakat") li.classList.add("slide-poster");
        const img = document.createElement("img");
        img.src = safeImage(item.bild);
        img.alt = (lang === "ar" && item.titel_ar) || item.titel || "";
        img.loading = "lazy";
        li.append(img);
        const caption = (lang === "ar" && item.titel_ar) || item.titel;
        if (caption && item.stil !== "logo") {
          const p = document.createElement("p");
          p.className = "carousel-caption";
          p.textContent = caption;
          li.append(p);
        }
        return li;
      })
    );
  }

  /** Neuigkeiten & Termine anzeigen – abgelaufene ("bis" in der Vergangenheit) werden ausgeblendet */
  function renderNews(content) {
    const section = $("#neuigkeiten");
    const list = $("#news-list");
    if (!section || !list) return;

    // Ältere Einträge ohne "termin": nur eintägige (datum = bis) gelten als Termin
    const isEvent = (n) => (typeof n.termin === "boolean" ? n.termin : Boolean(n.datum && n.bis === n.datum));
    const today = isoDate(new Date());
    const items = (content?.neuigkeiten || [])
      .filter((n) => n && n.titel && (!n.bis || n.bis >= today))
      .sort((a, b) => {
        const ea = isEvent(a), eb = isEvent(b);
        if (ea !== eb) return ea ? -1 : 1; // Termine vor allgemeinen Neuigkeiten
        const cmp = String(a.datum || "").localeCompare(String(b.datum || ""));
        return ea ? cmp : -cmp; // Termine: nächster zuerst; Neuigkeiten: neueste zuerst
      });
    section.hidden = items.length === 0;
    if (items.length === 0) return;

    // Datum nur bei Terminen anzeigen, kurz: "Sa., 14. Dez." bzw. "Mo., 14. – Mi., 16. Dez."
    // "bis" ohne Termin ist nur das Ablaufdatum (wie lange der Eintrag sichtbar ist) und wird nicht angezeigt.
    const parse = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? new Date(`${iso}T12:00:00`) : null);
    const thisYear = new Date().getFullYear();
    const formatEvent = (n) => {
      const from = parse(n.datum);
      if (!from) return "";
      const to = parse(n.bis);
      const multiDay = to && to > from;
      const opts = { weekday: "short", day: "numeric", month: "short" };
      if (from.getFullYear() !== thisYear || (multiDay && to.getFullYear() !== thisYear)) opts.year = "numeric";
      const fmt = new Intl.DateTimeFormat(TEXT.locale, opts);
      if (!multiDay) return fmt.format(from);
      return typeof fmt.formatRange === "function" ? fmt.formatRange(from, to) : `${fmt.format(from)} – ${fmt.format(to)}`;
    };

    list.replaceChildren(
      ...items.map((n) => {
        const card = document.createElement("article");
        card.className = "card news-card";
        const image = safeImage(n.bild);
        const title = (lang === "ar" && n.titel_ar) || n.titel;
        // Porträt (z. B. Foto eines Lehrers): rundes Bild neben der Überschrift statt großem Bild oben
        const portrait = image && n.bildstil === "portrait";
        let head = card;
        if (portrait) {
          const row = document.createElement("div");
          row.className = "news-person";
          const img = document.createElement("img");
          img.src = image;
          img.alt = title;
          img.loading = "lazy";
          img.width = 80;
          img.height = 80;
          img.className = "news-avatar";
          head = document.createElement("div");
          row.append(img, head);
          card.append(row);
        } else if (image) {
          const img = document.createElement("img");
          img.src = image;
          img.alt = "";
          img.loading = "lazy";
          img.className = "news-image";
          card.append(img);
        }
        const date = isEvent(n) ? formatEvent(n) : "";
        if (date) {
          const time = document.createElement("time");
          time.className = "news-date";
          time.dateTime = n.datum;
          time.textContent = date;
          head.append(time);
        }
        const h3 = document.createElement("h3");
        h3.textContent = title;
        head.append(h3);
        const text = (lang === "ar" && n.text_ar) || n.text;
        if (text) {
          const p = document.createElement("p");
          p.className = "news-text";
          p.textContent = text;
          card.append(p);
        }
        return card;
      })
    );
  }

  /* ------------------------------------------------------------------ */
  /* Karussell (InfoBoard) – nutzt CSS scroll-snap                      */
  /* ------------------------------------------------------------------ */
  function initCarousels() {
    $$("[data-carousel]").forEach((carousel) => {
      const track = $(".carousel-track", carousel);
      const slides = $$(".carousel-slide", track);
      const dots = $(".carousel-dots", carousel);
      if (!track || slides.length < 2) return;

      const isRtl = getComputedStyle(carousel).direction === "rtl";
      let index = 0;

      const goTo = (i) => {
        index = (i + slides.length) % slides.length;
        // Slides sind 100 % breit; in RTL ist scrollLeft negativ
        track.scrollTo({ left: (isRtl ? -1 : 1) * index * track.clientWidth });
      };

      const dotButtons = slides.map((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `${i + 1} / ${slides.length}`);
        b.addEventListener("click", () => goTo(i));
        dots?.append(b);
        return b;
      });

      const updateDots = () => {
        const width = track.clientWidth || 1;
        index = Math.round(Math.abs(track.scrollLeft) / width);
        dotButtons.forEach((b, i) => b.setAttribute("aria-current", String(i === index)));
      };

      track.addEventListener("scroll", () => requestAnimationFrame(updateDots), { passive: true });
      $(".carousel-btn.prev", carousel)?.addEventListener("click", () => goTo(index - 1));
      $(".carousel-btn.next", carousel)?.addEventListener("click", () => goTo(index + 1));
      updateDots();

      // Automatisch weiterblättern, pausiert bei Hover/Fokus
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduceMotion) {
        let timer = setInterval(() => goTo(index + 1), 6000);
        const pause = () => clearInterval(timer);
        const resume = () => {
          clearInterval(timer);
          timer = setInterval(() => goTo(index + 1), 6000);
        };
        carousel.addEventListener("mouseenter", pause);
        carousel.addEventListener("mouseleave", resume);
        carousel.addEventListener("focusin", pause);
        carousel.addEventListener("focusout", resume);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Ramadan: Countdown bis Fastenbeginn (Fajr) bzw. Iftar (Maghrib)    */
  /* ------------------------------------------------------------------ */
  const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n, 12);
  const dayDiff = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);

  /** Hijri-Monat und -Tag nach Umm al-Qura (oder null, wenn der Browser das nicht kann) */
  function hijriParts(date) {
    try {
      const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric" }).formatToParts(date);
      const get = (t) => Number(parts.find((p) => p.type === t)?.value);
      return { month: get("month"), day: get("day") };
    } catch {
      return null;
    }
  }

  /** Erster und letzter Fastentag (aus config.js oder automatisch) für das Datum, oder null */
  function ramadanRange(date) {
    const cfg = config.ramadan || {};
    const parse = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? new Date(`${iso}T12:00:00`) : null);
    const start = parse(cfg.start), end = parse(cfg.ende);
    if (start && end) return { start, end };
    // automatisch: Ramadan = 9. Monat; Anfang suchen (bis 40 Tage zurück für Eid, 2 Tage voraus für den Vorabend)
    let s = null;
    for (let i = -40; i <= 2 && !s; i++) {
      const d = addDays(date, i), h = hijriParts(d);
      if (h && h.month === 9 && h.day === 1) s = d;
    }
    if (!s) return null;
    let e = s;
    while (hijriParts(addDays(e, 1))?.month === 9) e = addDays(e, 1);
    return { start: s, end: e };
  }

  /** Nächster erster Fastentag ab heute (aus config.js oder automatisch), höchstens maxDays voraus */
  function nextRamadanStart(date, maxDays) {
    const cfg = config.ramadan || {};
    if (/^\d{4}-\d{2}-\d{2}$/.test(cfg.start || "")) {
      const s = new Date(`${cfg.start}T12:00:00`);
      if (dayDiff(date, s) >= 0) return s;
    }
    for (let i = 0; i <= maxDays; i++) {
      const d = addDays(date, i), h = hijriParts(d);
      if (h && h.month === 9 && h.day === 1) return d;
    }
    return null;
  }

  /** Vorlauf: "Noch X Tage bis Ramadan" mit Live-Countdown */
  function renderRamadanCountdown(anchor, today) {
    const R = TEXT.ramadan;
    const maxDays = Number((config.ramadan || {}).countdownTage ?? 90);
    if (!maxDays) return;
    const start = nextRamadanStart(today, maxDays);
    if (!start) return;
    const days = dayDiff(today, start);
    if (days < 2 || days > maxDays) return; // 1 Tag vorher übernimmt der Vorabend-Hinweis

    const card = document.createElement("section");
    card.className = "ramadan-card is-countdown";
    card.id = "ramadan";
    const dateText = new Intl.DateTimeFormat(TEXT.locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(start);
    const unit = (key, label) =>
      `<div class="cd-unit"><span class="cd-num" data-cd="${key}">00</span><span class="cd-label">${label}</span></div>`;
    card.innerHTML = `
      <p class="ramadan-head"><span class="ramadan-moon" aria-hidden="true">🌙</span> <strong class="ramadan-title"></strong></p>
      <div class="cd-grid" role="timer" aria-live="off">
        ${unit("d", R.units[0])}${unit("h", R.units[1])}${unit("m", R.units[2])}${unit("s", R.units[3])}
      </div>
      <p class="ramadan-sub"></p>`;
    anchor.before(card);
    $(".ramadan-title", card).textContent = R.countdownTitle;
    $(".ramadan-sub", card).textContent = R.expected(dateText);

    const target = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0, 0);
    const tick = () => {
      const ms = Math.max(0, target - new Date());
      const t = Math.floor(ms / 1000);
      const d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
      const set = (k, v, pad = true) => ($(`[data-cd="${k}"]`, card).textContent = pad ? String(v).padStart(2, "0") : String(v));
      set("d", d, false);
      set("h", h);
      set("m", m);
      set("s", sec);
      $(".cd-grid", card).setAttribute("aria-label", R.until(d));
    };
    tick();
    setInterval(tick, 1000);
  }

  async function initRamadan(content) {
    const anchor = $("#gebetszeiten");
    if (!anchor) return;
    const R = TEXT.ramadan;
    const now = new Date();
    const today = addDays(now, 0);
    // Vorschau: ?vorschau=ramadan zeigt das Banner jederzeit mit den echten heutigen Zeiten (als 3. Fastentag)
    const preview = new URLSearchParams(location.search).get("vorschau") === "ramadan";
    const range = preview ? { start: addDays(today, -2), end: addDays(today, 27) } : ramadanRange(today);
    if (!range) return renderRamadanCountdown(anchor, today);

    const dayNo = dayDiff(range.start, today) + 1; // 1 = erster Fastentag
    const total = dayDiff(range.start, range.end) + 1;
    const eidDay = dayDiff(range.end, today); // 1..3 = Eid-Tage
    const isEve = dayNo === 0;
    const inRamadan = dayNo >= 1 && dayNo <= total;
    const isEid = eidDay >= 1 && eidDay <= 3;
    if (!isEve && !inRamadan && !isEid) return renderRamadanCountdown(anchor, today);

    let todayTimes, tomorrowTimes;
    try {
      [todayTimes, tomorrowTimes] = await Promise.all([loadPrayerTimes(today, content), loadPrayerTimes(addDays(today, 1), content)]);
    } catch (error) {
      console.warn("Ramadan:", error);
      if (!isEid) return;
    }

    const card = document.createElement("section");
    card.className = "ramadan-card";
    card.id = "ramadan";
    card.setAttribute("aria-live", "polite");
    card.innerHTML = `
      <p class="ramadan-head"><span class="ramadan-moon" aria-hidden="true">🌙</span> <strong class="ramadan-title"></strong> <span class="ramadan-day"></span></p>
      <p class="ramadan-label"></p>
      <p class="ramadan-count"></p>
      <p class="ramadan-sub"></p>
      <p class="ramadan-zakat" hidden><span></span> <button type="button" class="btn btn-gold">${R.donate}</button></p>`;
    anchor.before(card);
    const $c = (sel) => $(sel, card);
    if (preview) {
      const tag = document.createElement("p");
      tag.className = "ramadan-preview";
      tag.textContent = lang === "ar" ? "معاينة" : "Vorschau";
      card.prepend(tag);
    }

    if (isEid) {
      $c(".ramadan-moon").textContent = "🌙";
      $c(".ramadan-title").textContent = R.eid;
      $c(".ramadan-label").textContent = R.eidText;
      card.classList.add("is-eid");
    } else {
      $c(".ramadan-title").textContent = isEve ? R.eve : R.title;
      if (inRamadan) $c(".ramadan-day").textContent = `· ${R.day(dayNo, total)}`;
    }

    // Zakat al-Fitr (nur im Ramadan, wenn ein Betrag eingetragen ist)
    const zakat = (config.ramadan || {}).zakatAlFitr;
    if (zakat && inRamadan) {
      const z = $c(".ramadan-zakat");
      z.hidden = false;
      $("span", z).textContent = R.zakat(zakat);
      $("button", z).addEventListener("click", () => document.getElementById("donate-dialog")?.showModal());
    }
    if (isEid) return;

    const at = (hhmm, base) => {
      const [h, m] = hhmm.split(":").map(Number);
      return new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m);
    };
    const fmt = (ms) => {
      const t = Math.max(0, Math.floor(ms / 1000));
      const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const tick = () => {
      const n = new Date();
      const fajr = at(todayTimes.Fajr, today), maghrib = at(todayTimes.Maghrib, today);
      const label = $c(".ramadan-label"), count = $c(".ramadan-count"), sub = $c(".ramadan-sub");
      if (isEve) {
        // Vorabend: Hinweis auf morgen
        label.textContent = R.eveTime(tomorrowTimes.Fajr);
        count.textContent = "";
        sub.textContent = "";
      } else if (n < fajr) {
        label.textContent = R.fastStart;
        count.textContent = fmt(fajr - n);
        sub.textContent = R.atFajr(todayTimes.Fajr);
      } else if (n < maghrib) {
        label.textContent = R.iftar;
        count.textContent = fmt(maghrib - n);
        sub.textContent = R.atMaghrib(todayTimes.Maghrib);
      } else {
        label.textContent = dayNo >= total ? R.lastDone : R.tomorrow(tomorrowTimes.Fajr);
        count.textContent = "";
        sub.textContent = "";
      }
      count.hidden = !count.textContent;
      sub.hidden = !sub.textContent;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ */
  /* WhatsApp-Kontakt zum Vorstand                                      */
  /* ------------------------------------------------------------------ */
  function whatsappUrl() {
    const wa = config.whatsapp || {};
    const nummer = String(wa.nummer || "").replace(/\D/g, "");
    if (!nummer) return "";
    const text = lang === "ar" ? wa.text_ar : wa.text_de;
    return `https://wa.me/${nummer}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  }

  function initWhatsApp() {
    const url = whatsappUrl();
    if (!url || $(".wa-float")) return;
    const label = lang === "ar" ? "اسأل الإدارة" : "Fragen an den Vorstand";
    const a = document.createElement("a");
    a.className = "wa-float";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", `${label} (WhatsApp)`);
    a.innerHTML =
      '<svg viewBox="0 0 16 16" width="24" height="24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/></svg>' +
      `<span class="wa-float-label">${label}</span>`;
    document.body.append(a);
  }

  /* ------------------------------------------------------------------ */
  /* Als App installierbar (PWA): Service Worker + Installations-Button */
  /* ------------------------------------------------------------------ */
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    // Android/Chrome/Edge: eigenen Button statt der Browser-Leiste anzeigen
    event.preventDefault();
    installPrompt = event;
    const box = $("[data-install]");
    const btn = $("[data-install-btn]");
    if (box && btn) {
      box.hidden = false;
      btn.hidden = false;
    }
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    const box = $("[data-install]");
    if (box) box.hidden = true;
  });

  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSecure = () => location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname);

  function initApp() {
    if ("serviceWorker" in navigator && isSecure()) {
      navigator.serviceWorker.register(siteUrl("sw.js")).catch((error) => console.warn("Service Worker:", error));
    }
    const box = $("[data-install]");
    if (!box) return;
    $("[data-install-btn]", box)?.addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice.catch(() => null);
      installPrompt = null;
      box.hidden = true;
    });
    // iPhone/iPad (Safari kennt keinen Installations-Dialog): Hinweis anzeigen
    if (isIos() && !isStandalone()) {
      box.hidden = false;
      $("[data-install-ios]", box).hidden = false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Mitteilungen (Push) über Firebase Cloud Messaging                  */
  /* ------------------------------------------------------------------ */
  // Das Firebase-SDK wird erst geladen, wenn jemand Mitteilungen aktiviert –
  // vorher hat die Seite keinen Kontakt zu Google.
  const FIREBASE_SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
  const PUSH_KEY = "almadina-mitteilungen";
  const PUSH_REFRESH_DAYS = 7; // so oft prüfen, ob sich die Geräte-Kennung geändert hat
  const PUSH_TEXT = {
    de: {
      on: "🔔 Mitteilungen aktivieren",
      off: "🔕 Mitteilungen abbestellen",
      busy: "Einen Moment …",
      info: "Bei neuen Terminen und wichtigen Neuigkeiten eine Mitteilung aufs Handy bekommen.",
      active: "Mitteilungen sind aktiv. Sie werden bei neuen Terminen und wichtigen Neuigkeiten benachrichtigt.",
      enabled: "✅ Geschafft! Sie erhalten ab jetzt Mitteilungen.",
      disabled: "Mitteilungen sind abbestellt.",
      denied: "Mitteilungen sind in Ihrem Browser blockiert. Sie können sie in den Einstellungen des Browsers für diese Seite wieder erlauben.",
      ios: "Auf dem iPhone: zuerst die App installieren (Teilen-Symbol → „Zum Home-Bildschirm“), dann die App öffnen und hier Mitteilungen aktivieren.",
      error: "Das hat leider nicht geklappt. Bitte später noch einmal versuchen.",
      prayers: "Auch zu jeder Gebetszeit erinnern (5× täglich)",
      prayersOn: "✅ Sie werden ab jetzt zu jeder Gebetszeit erinnert.",
      prayersOff: "Die Erinnerung zu den Gebetszeiten ist ausgeschaltet.",
    },
    ar: {
      on: "🔔 تفعيل الإشعارات",
      off: "🔕 إلغاء الإشعارات",
      busy: "لحظة من فضلك …",
      info: "احصل على إشعار على هاتفك عند المواعيد الجديدة والأخبار المهمة.",
      active: "الإشعارات مفعّلة. ستصلك إشعارات عند المواعيد الجديدة والأخبار المهمة.",
      enabled: "✅ تم! ستصلك الإشعارات من الآن.",
      disabled: "تم إلغاء الإشعارات.",
      denied: "الإشعارات محظورة في متصفحك. يمكنك السماح بها من جديد في إعدادات المتصفح لهذه الصفحة.",
      ios: "على iPhone: ثبّت التطبيق أولاً (زر المشاركة ← «إضافة إلى الشاشة الرئيسية»)، ثم افتح التطبيق وفعّل الإشعارات هنا.",
      error: "للأسف لم ينجح ذلك. يرجى المحاولة لاحقاً.",
      prayers: "التذكير أيضاً عند كل وقت صلاة (5 مرات يومياً)",
      prayersOn: "✅ سيصلك تذكير عند كل وقت صلاة من الآن.",
      prayersOff: "تم إيقاف التذكير بأوقات الصلاة.",
    },
  }[lang];

  const pushStore = {
    get() {
      try {
        return JSON.parse(localStorage.getItem(PUSH_KEY) || "null");
      } catch {
        return null;
      }
    },
    set(value) {
      try {
        if (value) localStorage.setItem(PUSH_KEY, JSON.stringify(value));
        else localStorage.removeItem(PUSH_KEY);
      } catch {
        /* privater Modus: dann eben ohne Merken */
      }
    },
  };

  /** Gerät bei Firebase registrieren und über n8n für die Mitteilungen anmelden */
  async function pushSubscribe({ gebete = false, sprache = lang } = {}) {
    await navigator.serviceWorker.register(siteUrl("sw.js"));
    const registration = await navigator.serviceWorker.ready;
    const [{ initializeApp, getApps }, messagingSdk] = await Promise.all([
      import(`${FIREBASE_SDK}firebase-app.js`),
      import(`${FIREBASE_SDK}firebase-messaging.js`),
    ]);
    if (!(await messagingSdk.isSupported())) throw new Error("Push wird nicht unterstützt");
    const app = getApps()[0] || initializeApp(config.firebase);
    const token = await messagingSdk.getToken(messagingSdk.getMessaging(app), {
      vapidKey: config.push.vapidKey,
      serviceWorkerRegistration: registration,
    });
    if (!token) throw new Error("Keine Geräte-Kennung erhalten");
    const saved = pushStore.get();
    if (!saved || saved.token !== token || saved.sprache !== sprache || Boolean(saved.gebete) !== gebete) {
      const response = await fetch(config.push.anmeldeUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain" }, // einfache Anfrage, kein CORS-Preflight nötig
        // gebetszeiten: true/false trägt das Gerät in die Liste für Gebetszeit-Erinnerungen ein bzw. aus
        body: JSON.stringify({ token, sprache, gebetszeiten: gebete }),
      });
      if (!response.ok) throw new Error(`Anmeldung fehlgeschlagen (HTTP ${response.status})`);
    }
    pushStore.set({ token, sprache, gebete, geprueft: Date.now() });
  }

  /** Mitteilungen abbestellen: Push-Abo des Browsers beenden, die Kennung wird damit ungültig */
  async function pushUnsubscribe() {
    try {
      const registration = await navigator.serviceWorker.getRegistration(siteUrl("./"));
      const subscription = await registration?.pushManager.getSubscription();
      await subscription?.unsubscribe();
    } finally {
      pushStore.set(null);
    }
  }

  function initPush() {
    const boxes = $$("[data-push]");
    const settings = config.push || {};
    if (!boxes.length || !settings.vapidKey || !settings.anmeldeUrl || !config.firebase?.projectId) return;

    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && isSecure();
    // iPhone im Browser (nicht als App installiert): kein Push möglich, aber Hinweis zeigen
    if (!supported && !isIos()) return;

    const currentState = () => {
      if (!supported) return "ios";
      if (Notification.permission === "denied") return "denied";
      return Notification.permission === "granted" && pushStore.get() ? "active" : "off";
    };
    let state = currentState();

    // Schalter "zu jeder Gebetszeit erinnern" (in jeder Box einer, immer gleich gestellt)
    let gebete = Boolean(pushStore.get()?.gebete);
    for (const box of boxes) {
      const label = document.createElement("label");
      label.className = "push-opt";
      label.innerHTML = '<input type="checkbox" data-push-gebete> <span></span>';
      $("span", label).textContent = PUSH_TEXT.prayers;
      $("[data-push-info]", box).before(label);
    }

    const render = (shown, message) => {
      for (const box of boxes) {
        box.hidden = false;
        const option = $("[data-push-gebete]", box);
        option.checked = gebete;
        option.disabled = shown === "busy";
        option.closest("label").hidden = shown === "denied" || shown === "ios";
        const button = $("[data-push-btn]", box);
        button.hidden = shown === "denied";
        button.disabled = shown === "busy";
        button.textContent = shown === "busy" ? PUSH_TEXT.busy : shown === "active" ? PUSH_TEXT.off : PUSH_TEXT.on;
        $("[data-push-info]", box).textContent =
          message || (shown === "active" ? PUSH_TEXT.active : shown === "denied" ? PUSH_TEXT.denied : PUSH_TEXT.info);
      }
    };
    render(state);

    for (const box of boxes) {
      $("[data-push-btn]", box).addEventListener("click", async () => {
        if (state === "ios") return render(state, PUSH_TEXT.ios);
        const before = state;
        render("busy");
        try {
          if (before === "active") {
            await pushUnsubscribe();
            state = "off";
            render(state, PUSH_TEXT.disabled);
            return;
          }
          const permission = await Notification.requestPermission();
          if (permission !== "granted") {
            state = currentState();
            return render(state);
          }
          await pushSubscribe({ gebete });
          state = "active";
          render(state, PUSH_TEXT.enabled);
        } catch (error) {
          console.warn("Mitteilungen:", error);
          state = currentState();
          render(state, PUSH_TEXT.error);
        }
      });

      $("[data-push-gebete]", box).addEventListener("change", async (event) => {
        const wanted = event.target.checked;
        if (state !== "active") {
          // Noch nicht aktiviert: Wunsch merken, er wird beim Aktivieren mitgeschickt
          gebete = wanted;
          return render(state);
        }
        gebete = wanted;
        render("busy");
        try {
          await pushSubscribe({ gebete: wanted, sprache: pushStore.get()?.sprache || lang });
          render(state, wanted ? PUSH_TEXT.prayersOn : PUSH_TEXT.prayersOff);
        } catch (error) {
          console.warn("Mitteilungen:", error);
          gebete = !wanted;
          render(state, PUSH_TEXT.error);
        }
      });
    }

    // Die Geräte-Kennung kann sich ändern: gelegentlich still prüfen und neu anmelden
    const saved = pushStore.get();
    if (state === "active" && Date.now() - (saved.geprueft || 0) > PUSH_REFRESH_DAYS * 864e5) {
      pushSubscribe({ gebete: Boolean(saved.gebete), sprache: saved.sprache || lang }).catch((error) => console.warn("Mitteilungen:", error));
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    initNav();
    initConfigBindings();
    initGreeting();
    initSistersNotice();
    initJumua();
    initDialogs();
    initApp();
    initPush();
    initWhatsApp();

    const content = await loadContent();
    renderInfoboard(content);
    initCarousels();
    renderNews(content);
    initPrayerTimes(content);
    initRamadan(content);
  });
})();
