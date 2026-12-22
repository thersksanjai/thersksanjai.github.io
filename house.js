document.documentElement.classList.add("js");

const SESSION_KEY = "shadeHouseTempSession";
const readSession = () => { try { return sessionStorage.getItem(SESSION_KEY); } catch (error) { return null; } };
const leave = () => location.replace("index.html");

// Guard again when the page is restored from the back/forward cache.
window.addEventListener("pageshow", (event) => { if (event.persisted && !readSession()) leave(); });

const name = readSession();
if (!name) leave();
document.querySelectorAll("[data-member-name]").forEach((el) => { if (name) el.textContent = name; });

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

document.querySelectorAll("[data-signout]").forEach((button) => button.addEventListener("click", () => {
  try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* ignore */ }
  document.body.style.transition = "opacity .3s ease";
  document.body.style.opacity = "0";
  setTimeout(leave, 300);
}));

// Header turns solid after the hero. Passive listener + one rAF per frame.
const bar = document.querySelector("[data-bar]");
let ticking = false;
const updateBar = () => {
  ticking = false;
  const solid = window.scrollY > 72;
  if (bar.classList.contains("is-solid") !== solid) bar.classList.toggle("is-solid", solid);
  if (bar.classList.contains("is-scrolled") !== solid) bar.classList.toggle("is-scrolled", solid);
};
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
}, { passive: true });
updateBar();

// Reveal on scroll.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); observer.unobserve(entry.target); }
    });
  }, { rootMargin: "0px 0px 12% 0px", threshold: 0.01 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-in"));
}

// Videos: load maison clips only when near the screen, play only while visible.
const saveData = navigator.connection && navigator.connection.saveData;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const videos = document.querySelectorAll("video");
if ("IntersectionObserver" in window && !saveData && !reduceMotion.matches) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting) {
        if (video.dataset.src && !video.src) { video.src = video.dataset.src; video.load(); }
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { rootMargin: "200px 0px" });
  videos.forEach((video) => videoObserver.observe(video));
} else {
  videos.forEach((video) => video.removeAttribute("autoplay"));
  videos.forEach((video) => video.pause());
}
document.addEventListener("visibilitychange", () => { if (document.hidden) videos.forEach((video) => video.pause()); });

// Pre-order form on the Lunara page (front-end only for now: nothing is saved or sent).
const poForm = document.querySelector("[data-preorder-form]");
if (poForm) {
  const poMessage = document.querySelector("[data-preorder-message]");
  poForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const first = String(new FormData(poForm).get("name") || "").trim().split(/\s+/)[0];
    poMessage.textContent = `Thank you${first ? `, ${first}` : ""}. Your pre-order request is noted.`;
    poForm.reset();
  });
}

// Buttons that open another page with a soft fade.
const touchMaisonInput = window.matchMedia("(hover: none), (pointer: coarse)");
document.querySelectorAll("[data-href]").forEach((el) => el.addEventListener("click", (event) => {
  const card = el.closest(".maison");
  if (card && touchMaisonInput.matches) {
    event.preventDefault();
    if (el.dataset.navigationPending) return;
    el.dataset.navigationPending = "true";
    card.classList.add("is-activating");
    setTimeout(() => {
      document.body.style.transition = "opacity .24s ease";
      document.body.style.opacity = "0";
      setTimeout(() => { location.href = el.dataset.href; }, 240);
    }, reducedMaisonMotion.matches ? 0 : 1250);
    return;
  }
  document.body.style.transition = "opacity .3s ease";
  document.body.style.opacity = "0";
  setTimeout(() => { location.href = el.dataset.href; }, 300);
}));
document.querySelectorAll(".maison").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (!touchMaisonInput.matches || event.target.closest("[data-href]")) return;
    const wasActive = card.classList.contains("is-touch-hover");
    document.querySelectorAll(".maison.is-touch-hover").forEach((activeCard) => activeCard.classList.remove("is-touch-hover"));
    if (!wasActive) card.classList.add("is-touch-hover");
  });
});
document.addEventListener("click", (event) => {
  if (!touchMaisonInput.matches || event.target.closest(".maison")) return;
  document.querySelectorAll(".maison.is-touch-hover").forEach((card) => card.classList.remove("is-touch-hover"));
  const selectedHeroButton = event.target.closest(".lhero__cta .btn");
  document.querySelectorAll(".lhero__cta .btn.is-touch-hover").forEach((button) => {
    if (button !== selectedHeroButton) button.classList.remove("is-touch-hover");
  });
});
const reducedMaisonMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
document.querySelectorAll(".lhero__cta .btn[href^='#']").forEach((link) => link.addEventListener("click", (event) => {
  if (!touchMaisonInput.matches) return;
  event.preventDefault();
  if (link.dataset.navigationPending) return;
  link.dataset.navigationPending = "true";
  document.querySelectorAll(".lhero__cta .btn.is-touch-hover").forEach((button) => button.classList.remove("is-touch-hover"));
  link.classList.add("is-touch-hover");
  link.classList.add("is-activating");
  setTimeout(() => {
    const target = document.querySelector(link.hash);
    if (target) {
      history.pushState(null, "", link.hash);
      target.scrollIntoView({ behavior: reducedMaisonMotion.matches ? "auto" : "smooth", block: "start" });
    }
    link.classList.remove("is-activating");
    delete link.dataset.navigationPending;
  }, reducedMaisonMotion.matches ? 0 : 350);
}));
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    document.body.style.opacity = "";
    document.body.style.transition = "";
    document.querySelectorAll("[data-navigation-pending]").forEach((el) => delete el.dataset.navigationPending);
    document.querySelectorAll(".maison.is-activating").forEach((card) => card.classList.remove("is-activating"));
  }
});

// "Coming soon" notice for pages that do not exist yet.
const dialog = document.querySelector("[data-notice]");
if (dialog) {
  dialog.querySelector(".notice__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll("[data-social]").forEach((el) => el.addEventListener("click", (event) => {
    event.preventDefault();
    dialog.querySelector("[data-notice-title]").textContent = el.dataset.social;
    dialog.querySelector("[data-notice-copy]").textContent = "Our page is being set up and will be linked here soon.";
    dialog.showModal();
  }));
  document.querySelectorAll("[data-soon]").forEach((el) => el.addEventListener("click", (event) => {
    event.preventDefault();
    dialog.querySelector("[data-notice-title]").textContent = el.dataset.soon;
    dialog.querySelector("[data-notice-copy]").textContent = el.dataset.note || "This page is being prepared and will open shortly.";
    const previewLink = dialog.querySelector("[data-preview-link]");
    if (previewLink) previewLink.hidden = !el.hasAttribute("data-preview");
    dialog.showModal();
  }));
}
