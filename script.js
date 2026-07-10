const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");

const closeMenu = (returnFocus = false) => {
  const wasOpen = menuToggle?.getAttribute("aria-expanded") === "true";
  menuToggle?.setAttribute("aria-expanded", "false");
  nav?.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  if (returnFocus && wasOpen) menuToggle?.focus();
};

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  if (isOpen) {
    closeMenu();
    return;
  }

  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  nav?.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu(true);
});

const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const modeContent = {
  pair: {
    label: "Think with me",
    copy: "Explore an architecture, pressure-test an approach, or turn a loose idea into a buildable plan.",
  },
  delegate: {
    label: "Hand it over",
    copy: "Give me a scoped feature, bug, migration, or review and I’ll carry it through focused verification.",
  },
  scale: {
    label: "Split the work",
    copy: "When tasks separate cleanly, I can coordinate parallel investigation and implementation without losing the thread.",
  },
};

const modePanel = document.querySelector("#mode-panel");
const modeLabel = document.querySelector("[data-mode-label]");
const modeCopy = document.querySelector("[data-mode-copy]");
const modeTabs = [...document.querySelectorAll("[data-mode]")];

const selectMode = (tab) => {
  const mode = modeContent[tab.dataset.mode];
  if (!mode || !modePanel || !modeLabel || !modeCopy) return;

  modeTabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
  });

  modeLabel.textContent = mode.label;
  modeCopy.textContent = mode.copy;
  modePanel.setAttribute("aria-labelledby", tab.id);
};

modeTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectMode(tab));
  tab.addEventListener("keydown", (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + direction + modeTabs.length) % modeTabs.length;
    modeTabs[nextIndex].focus();
    selectMode(modeTabs[nextIndex]);
  });
});

const prompts = {
  bug: "Inspect this project, reproduce the bug, and trace it to the root cause. Explain the viable fixes and recommend one. Then make the smallest complete change, run the relevant checks, and show me the evidence.",
  feature: "Inspect the existing project and build this feature so it fits the current architecture and design language. State your assumptions, keep the change focused, then verify the complete user flow and show me what changed.",
  review: "Review this approach in the context of the whole project. Identify the important trade-offs, risks, and missing cases. Give me a few viable options, recommend the strongest one, and explain how we should verify it.",
};

const brief = document.querySelector("[data-brief]");
const presetButtons = [...document.querySelectorAll("[data-prompt]")];
const copyButton = document.querySelector("[data-copy-brief]");
const copyLabel = document.querySelector("[data-copy-label]");
const copyStatus = document.querySelector("[data-copy-status]");

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!brief) return;
    brief.value = prompts[button.dataset.prompt] ?? brief.value;
    presetButtons.forEach((item) => item.classList.toggle("is-selected", item === button));
    brief.focus();
    brief.setSelectionRange(brief.value.length, brief.value.length);
  });
});

const copyText = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const selectionStart = brief.selectionStart;
  const selectionEnd = brief.selectionEnd;
  brief.select();
  const copied = document.execCommand("copy");
  brief.setSelectionRange(selectionStart, selectionEnd);
  if (!copied) throw new Error("Copy command was unavailable");
};

copyButton?.addEventListener("click", async () => {
  if (!brief || !copyLabel || !copyStatus) return;

  try {
    await copyText(brief.value);
    copyLabel.textContent = "Brief copied";
    copyStatus.textContent = "Ready to paste into a new Codex task.";
  } catch {
    copyLabel.textContent = "Select the brief";
    copyStatus.textContent = "Copy is unavailable here; the brief has been selected for you.";
    brief.focus();
    brief.select();
  }

  window.setTimeout(() => {
    copyLabel.textContent = "Copy task brief";
  }, 2400);
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  revealItems.forEach((item) => item.classList.add("is-revealable"));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10%", threshold: 0.12 },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}
