(() => {
  const DISMISS_KEY = "no-contact-pwa-dismissed-v1";
  const STANDALONE_SESSION_KEY = "no-contact-pwa-standalone-reported-v1";

  if ("serviceWorker" in navigator) {
    const isSecure =
      location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1";
    if (isSecure) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {
          /* Offline caching is progressive enhancement. */
        });
      });
    }
  }

  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator.standalone === true;

  if (isStandalone) {
    let alreadyReported = false;
    try {
      alreadyReported = sessionStorage.getItem(STANDALONE_SESSION_KEY) === "1";
    } catch {
      alreadyReported = false;
    }
    let isReload = false;
    try {
      const navEntry = performance.getEntriesByType?.("navigation")?.[0];
      isReload = navEntry?.type === "reload";
    } catch {
      isReload = false;
    }
    if (!alreadyReported && !isReload) {
      try {
        sessionStorage.setItem(STANDALONE_SESSION_KEY, "1");
      } catch {
        /* Storage is optional. */
      }
      window.trackEvent?.("pwa_standalone_opened");
    }
  }

  const banner = document.querySelector("#installPwaBanner");
  if (!banner) return;

  let dismissed = false;
  try {
    dismissed = localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    dismissed = false;
  }

  if (isStandalone || dismissed) return;

  const messageEl = banner.querySelector("#installPwaMessage");
  const installBtn = banner.querySelector("#installPwaBtn");
  const dismissBtn = banner.querySelector("#dismissPwaBtn");
  let deferredPrompt = null;
  let promptShownTracked = false;

  function dismissBanner() {
    banner.classList.add("hidden");
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* Storage is optional. */
    }
  }

  dismissBtn?.addEventListener("click", dismissBanner);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (messageEl) {
      messageEl.textContent = "Install No Contact Days on your home screen for one-tap offline check-ins.";
    }
    installBtn?.classList.remove("hidden");
    banner.classList.remove("hidden");
    if (!promptShownTracked) {
      promptShownTracked = true;
      window.trackEvent?.("pwa_prompt_shown");
    }
  });

  installBtn?.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        banner.classList.add("hidden");
        window.trackEvent?.("pwa_installed");
      }
    } catch {
      /* User cancelled install. */
    }
    deferredPrompt = null;
  });

  window.addEventListener("appinstalled", () => {
    banner.classList.add("hidden");
    window.trackEvent?.("pwa_install_confirmed");
  });

  // Gentle iOS Safari home-screen hint (since iOS does not fire beforeinstallprompt)
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  if (isIOS && isSafari) {
    if (messageEl) {
      messageEl.textContent = "Keep your counter one tap away (works offline): tap Share in Safari, then choose Add to Home Screen.";
    }
    installBtn?.classList.add("hidden");
    banner.classList.remove("hidden");
    window.trackEvent?.("pwa_ios_hint_shown");
  }
})();
