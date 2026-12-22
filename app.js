const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

const welcomeHeading = document.querySelector('.entry h1');
const welcomeLine = welcomeHeading?.querySelector('span');
const welcomeLanguages = [
  { text: 'Welcome to', lang: 'en', dir: 'ltr' },
  { text: 'Bienvenue chez', lang: 'fr', dir: 'ltr' },
  { text: 'Bienvenidos a', lang: 'es', dir: 'ltr' },
  { text: 'Benvenuti a', lang: 'it', dir: 'ltr' },
  { text: 'Willkommen bei', lang: 'de', dir: 'ltr' },
  { text: '欢迎来到', lang: 'zh', dir: 'ltr' },
  { text: 'Добро пожаловать в', lang: 'ru', dir: 'ltr' },
  { text: '환영합니다', lang: 'ko', dir: 'ltr' },
  { text: 'مرحبًا بكم في', lang: 'ar', dir: 'rtl' },
  { text: 'ようこそ', lang: 'ja', dir: 'ltr' }
];
const welcomeMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let welcomeTimer;
let welcomeRunning = false;
let welcomeLanguageIndex = 0;
if (welcomeLine) {
  welcomeHeading.setAttribute('aria-label', 'Welcome to The Shade House');
  welcomeLine.setAttribute('aria-hidden', 'true');
  welcomeHeading.querySelector('em')?.setAttribute('aria-hidden', 'true');
  welcomeLine.classList.add('welcome-language');
}
const typeWelcome = () => {
  const language = welcomeLanguages[welcomeLanguageIndex];
  welcomeLine.lang = language.lang;
  welcomeLine.dir = language.dir;
  welcomeLine.classList.remove('is-fading');
  welcomeLine.textContent = '';
  // Grapheme segmentation keeps accents and Indic vowel clusters together.
  const characters = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(language.lang, { granularity: 'grapheme' }).segment(language.text), item => item.segment)
    : Array.from(language.text);
  let letterIndex = 0;
  const typeNext = () => {
    if (!welcomeRunning) return;
    welcomeLine.textContent = characters.slice(0, ++letterIndex).join('');
    if (letterIndex < characters.length) welcomeTimer = setTimeout(typeNext, 85);
    else welcomeTimer = setTimeout(() => {
      welcomeLine.classList.add('is-fading');
      welcomeTimer = setTimeout(() => {
        welcomeLanguageIndex = (welcomeLanguageIndex + 1) % welcomeLanguages.length;
        typeWelcome();
      }, 450);
    }, 2400);
  };
  welcomeTimer = setTimeout(typeNext, 220);
};
const syncWelcome = () => {
  if (!welcomeLine) return;
  if (welcomeMotion.matches) {
    welcomeLine.textContent = 'Welcome to';
    welcomeLine.lang = 'en';
    welcomeLine.dir = 'ltr';
  }
  const shouldRun = !document.hidden && !document.body.classList.contains('membership-open') && !welcomeMotion.matches;
  if (shouldRun === welcomeRunning) return;
  welcomeRunning = shouldRun;
  clearTimeout(welcomeTimer);
  if (shouldRun) typeWelcome();
  else welcomeLine.classList.remove('is-fading');
  if (welcomeMotion.matches) {
    welcomeLine.textContent = 'Welcome to';
    welcomeLine.lang = 'en';
    welcomeLine.dir = 'ltr';
  }
};
document.addEventListener('visibilitychange', syncWelcome);
welcomeMotion.addEventListener('change', syncWelcome);

const loginView = document.querySelector('[data-view="login"]');
const membershipView = document.querySelector('[data-view="membership"]');
const loginFormEl = document.querySelector("[data-login-form]");

// Keeps whatever was typed in the login form so it can never come back blank.
const loginDraft = { clientId: "", password: "" };
const restoreLoginDraft = () => {
  if (!loginFormEl) return;
  const { clientId, password } = loginFormEl.elements;
  if (!clientId.value && loginDraft.clientId) clientId.value = loginDraft.clientId;
  if (!password.value && loginDraft.password) password.value = loginDraft.password;
};
if (loginFormEl) {
  loginFormEl.addEventListener("input", () => {
    loginDraft.clientId = loginFormEl.elements.clientId.value;
    loginDraft.password = loginFormEl.elements.password.value;
  });
}
window.addEventListener("pageshow", (event) => { if (event.persisted) restoreLoginDraft(); });

if (loginView && membershipView) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let running = [];
  let switchId = 0;

  const applyView = (membership) => {
    // Cancel any leftover fade so a view can never come back invisible.
    running.forEach((animation) => animation.cancel());
    running = [];
    loginView.classList.toggle("is-active", !membership);
    membershipView.classList.toggle("is-active", membership);
    loginView.setAttribute("aria-hidden", String(membership));
    membershipView.setAttribute("aria-hidden", String(!membership));
    loginView.inert = membership;
    membershipView.inert = !membership;
    document.body.classList.toggle("membership-open", membership);
    if (!membership) restoreLoginDraft();
    syncWelcome();
    (membership ? membershipView : loginView).querySelector("input:not(:disabled)")?.focus({ preventScroll: true });
  };

  const showView = (membership, updateHistory = true) => {
    const nextView = membership ? membershipView : loginView;
    const currentView = membershipView.classList.contains("is-active") ? membershipView : loginView;
    if (updateHistory) {
      if (membership && location.hash !== "#membership") history.pushState(null, "", "#membership");
      else if (!membership && location.hash) history.replaceState(null, "", location.pathname + location.search);
    }
    const id = ++switchId;
    running.forEach((animation) => animation.cancel());
    running = [];
    if (nextView === currentView) { applyView(membership); return; }
    if (reduceMotion.matches || typeof currentView.animate !== "function") { applyView(membership); return; }

    // Only opacity + transform are animated, so it stays on the GPU and never reflows.
    const fadeOut = currentView.animate(
      [{ opacity: 1, transform: "translate3d(0,0,0)" }, { opacity: 0, transform: "translate3d(0,-8px,0)" }],
      { duration: 200, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }
    );
    running = [fadeOut];
    fadeOut.finished.then(() => {
      if (id !== switchId) return;
      applyView(membership);
      const fadeIn = nextView.animate(
        [{ opacity: 0, transform: "translate3d(0,12px,0)" }, { opacity: 1, transform: "translate3d(0,0,0)" }],
        { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" }
      );
      running = [fadeIn];
    }).catch(() => {});
  };

  document.querySelector("[data-show-membership]").addEventListener("click", (event) => {
    event.preventDefault();
    showView(true);
  });
  document.querySelector("[data-show-login]").addEventListener("click", () => showView(false));
  window.addEventListener("popstate", () => showView(location.hash === "#membership", false));
  if (location.hash === "#membership") applyView(true);
}

// TEMPORARY ACCESS - front-end only demo login. Remove before going live.
// Anyone can read these values in the browser; replace with real server-side authentication.
const TEMP_ACCESS = { clientId: "12072019", password: "Sanjai@123", name: "Sanjai" };
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;
let failedAttempts = 0;

const loginForm = document.querySelector("[data-login-form]");
if (loginForm) loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(loginForm);
  const clientId = String(data.get("clientId") || "").trim();
  const password = String(data.get("password") || "");
  const message = document.querySelector("[data-login-message]");
  const submit = loginForm.querySelector('button[type="submit"]');
  message.classList.remove("message-success", "message-error");

  if (clientId === TEMP_ACCESS.clientId && password === TEMP_ACCESS.password) {
    failedAttempts = 0;
    try { sessionStorage.setItem("shadeHouseTempSession", TEMP_ACCESS.name); } catch (error) { /* storage unavailable */ }
    loginDraft.clientId = "";
    loginDraft.password = "";
    submit.disabled = true;
    // Soft fade, then on to the main page.
    document.body.style.transition = "opacity .35s ease";
    document.body.style.opacity = "0";
    setTimeout(() => { location.href = "house.html"; }, 350);
    return;
  }

  failedAttempts += 1;
  loginForm.elements.password.value = "";
  loginDraft.password = "";
  if (failedAttempts >= MAX_ATTEMPTS) {
    let remaining = LOCK_SECONDS;
    submit.disabled = true;
    const tick = () => {
      message.textContent = `Too many attempts. Try again in ${remaining}s.`;
      if (remaining-- <= 0) {
        clearInterval(timer);
        submit.disabled = false;
        failedAttempts = 0;
        message.textContent = "";
        message.classList.remove("message-error");
      }
    };
    const timer = setInterval(tick, 1000);
    tick();
  } else {
    message.textContent = "Client ID or password is incorrect.";
  }
  message.classList.add("message-error");
});

const applicationForm = document.querySelector("[data-application-form]");
if (applicationForm) applicationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const firstName = new FormData(applicationForm).get("firstName").trim();
  const message = document.querySelector("[data-application-message]");
  message.textContent = `Thank you${firstName ? `, ${firstName}` : ""}. We’ll get back to you after verification.`;
  message.classList.add("message-success");
  applicationForm.reset();
});

const notices = {
  privacy: ["A considered approach", "Privacy", "Our privacy details are being prepared. Information entered here stays in this browser demo and is not sent to a server."],
  terms: ["The house rules", "Terms", "Membership terms are being prepared. This frontend preview has no account or membership records connected."],
  contact: ["We are at your service", "Contact", "Our contact details are being prepared. You can express your interest through the membership form; direct correspondence will be available when the house opens."]
};
const dialog = document.querySelector("[data-notice]");
if (dialog) {
  dialog.querySelector(".notice__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll("[data-info]").forEach((link) => link.addEventListener("click", (event) => {
    event.preventDefault();
    const [eyebrow, title, copy] = notices[link.dataset.info];
    dialog.querySelector("[data-notice-eyebrow]").textContent = eyebrow;
    dialog.querySelector("[data-notice-title]").textContent = title;
    dialog.querySelector("[data-notice-copy]").textContent = copy;
    dialog.showModal();
  }));
}

syncWelcome();

// If the browser restores this page from cache (e.g. Back from the main page), reset the exit fade.
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  document.body.style.opacity = "";
  document.body.style.transition = "";
  const submit = document.querySelector('[data-login-form] button[type="submit"]');
  if (submit) submit.disabled = false;
});
