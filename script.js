(() => {
  const tabs = Array.from(document.querySelectorAll("[data-tab]"));
  const panels = {
    nec: document.getElementById("panel-nec"),
    mal: document.getElementById("panel-mal")
  };
  const tabList = document.querySelector(".tabs");
  const menuToggle = document.querySelector(".menu-toggle");
  const archiveClock = document.getElementById("archive-clock");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function activateTab(name, updateHash = true) {
    if (!panels[name]) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    Object.entries(panels).forEach(([key, panel]) => {
      const active = key === name;
      panel.hidden = !active;
      panel.classList.toggle("is-visible", active);
    });

    if (updateHash && window.location.hash !== `#${name}`) {
      history.replaceState(null, "", `#${name}`);
    }

    tabList.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Открыть навигацию");
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      activateTab(next.dataset.tab);
    });
  });

  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Закрыть навигацию" : "Открыть навигацию");
    tabList.classList.toggle("is-open", expanded);
  });

  const initialTab = window.location.hash === "#mal" ? "mal" : "nec";
  activateTab(initialTab, false);
  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.slice(1);
    if (hash === "nec" || hash === "mal") activateTab(hash, false);
  });

  function updateClock() {
    const now = new Date();
    archiveClock.textContent = `6561 // ${now.toLocaleTimeString("ru-RU", { hour12: false })}`;
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    document.querySelectorAll(".fact-card, .timeline-item, .charter-main, .principle, .document-row").forEach((item) => {
      item.classList.add("reveal");
      observer.observe(item);
    });
  }
})();
