/**
 * Mitglieder-Login und geschützter Mitgliederbereich (Firebase Authentication).
 *
 * - routing/mitglieder.html:       Login, Registrierung, Passwort zurücksetzen
 * - routing/almadinaprogramm.html: nur für angemeldete Mitglieder (body[data-auth="required"])
 *
 * Hinweis: Der Firebase-API-Key ist kein Geheimnis – er identifiziert nur das Projekt.
 * Geschützt wird über die Firebase-Sicherheitsregeln und die erlaubten Domains
 * (Firebase Console → Authentication → Settings → Authorized domains).
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyD-O52FjJJPBUSOF5Pr3IAySRgsUqZD-0g",
  authDomain: "logintestalmadina.firebaseapp.com",
  projectId: "logintestalmadina",
  storageBucket: "logintestalmadina.appspot.com",
  messagingSenderId: "423749818722",
  appId: "1:423749818722:web:41e871d62b67149fc3f43b",
};

const MEMBER_PAGE = "almadinaprogramm.html";
const LOGIN_PAGE = "mitglieder.html";

const auth = getAuth(initializeApp(firebaseConfig));
auth.languageCode = "de";

/** Firebase-Fehlercodes in verständliche deutsche Meldungen übersetzen */
const ERRORS = {
  "auth/invalid-email": "Bitte eine gültige E-Mail-Adresse eingeben.",
  "auth/missing-email": "Bitte zuerst Ihre E-Mail-Adresse eingeben.",
  "auth/missing-password": "Bitte ein Passwort eingeben.",
  "auth/weak-password": "Das Passwort muss mindestens 6 Zeichen lang sein.",
  "auth/email-already-in-use": "Für diese E-Mail-Adresse existiert bereits ein Konto.",
  "auth/invalid-credential": "E-Mail oder Passwort ist falsch.",
  "auth/wrong-password": "E-Mail oder Passwort ist falsch.",
  "auth/user-not-found": "E-Mail oder Passwort ist falsch.",
  "auth/user-disabled": "Dieses Konto wurde deaktiviert.",
  "auth/too-many-requests": "Zu viele Versuche. Bitte warten Sie kurz und versuchen Sie es erneut.",
  "auth/network-request-failed": "Keine Verbindung. Bitte prüfen Sie Ihre Internetverbindung.",
};

const errorText = (error) => ERRORS[error?.code] || "Etwas ist schiefgelaufen. Bitte erneut versuchen.";

/* ------------------------------------------------------------------ */
/* Geschützter Mitgliederbereich                                      */
/* ------------------------------------------------------------------ */
function initMemberArea() {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.replace(LOGIN_PAGE);
      return;
    }
    const emailEl = document.getElementById("member-email");
    if (emailEl) emailEl.textContent = user.email;
    document.body.classList.remove("auth-pending");
  });

  document.getElementById("logout-btn")?.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.replace("../index.html");
    } catch (error) {
      alert(errorText(error));
    }
  });
}

/* ------------------------------------------------------------------ */
/* Login-Seite                                                        */
/* ------------------------------------------------------------------ */
function initLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) return;

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const message = document.getElementById("auth-message");
  const buttons = form.querySelectorAll("button");

  // Bereits angemeldet? Direkt weiter in den Mitgliederbereich.
  onAuthStateChanged(auth, (user) => {
    if (user) window.location.replace(MEMBER_PAGE);
  });

  const showMessage = (text, type = "error") => {
    message.textContent = text;
    message.className = `message ${type}`;
    message.hidden = false;
  };

  const credentials = () => ({
    email: emailInput.value.trim(),
    password: passwordInput.value,
  });

  /** Führt eine Aktion aus, sperrt dabei die Buttons und zeigt Fehler an */
  const run = async (action) => {
    message.hidden = true;
    buttons.forEach((b) => (b.disabled = true));
    try {
      await action();
    } catch (error) {
      showMessage(errorText(error));
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run(async () => {
      const { email, password } = credentials();
      await signInWithEmailAndPassword(auth, email, password);
      window.location.assign(MEMBER_PAGE);
    });
  });

  document.getElementById("register-btn")?.addEventListener("click", () => {
    run(async () => {
      const { email, password } = credentials();
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      try {
        await sendEmailVerification(user);
      } catch {
        /* Verifizierung ist optional – Registrierung war trotzdem erfolgreich */
      }
      window.location.assign(MEMBER_PAGE);
    });
  });

  document.getElementById("reset-btn")?.addEventListener("click", () => {
    run(async () => {
      const { email } = credentials();
      if (!email) {
        emailInput.focus();
        throw { code: "auth/missing-email" };
      }
      await sendPasswordResetEmail(auth, email);
      showMessage("Falls ein Konto existiert, wurde ein Link zum Zurücksetzen an Ihre E-Mail-Adresse gesendet.", "success");
    });
  });
}

if (document.body.dataset.auth === "required") {
  initMemberArea();
} else {
  initLoginPage();
}
