const demoVersion = "0.9.74";
const modes = { light: "Chiaro", dark: "Scuro", system: "Sistema" };
const preferred = window.matchMedia("(prefers-color-scheme: dark)");
let currentMode = "system";
try {
  const setting = localStorage.getItem("cvp:theme");
  if (Object.prototype.hasOwnProperty.call(modes, setting))
    currentMode = setting;
} catch {}
function applyMode() {
  const dark =
    currentMode === "dark" || (currentMode === "system" && preferred.matches);
  document.documentElement.dataset.appearance = dark ? "dark" : "light";
  document
    .querySelectorAll("[data-mode]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === currentMode)),
    );
}
function preferences() {
  return `<div class="card"><h3>Tema</h3><div class="choices">${Object.entries(
    modes,
  )
    .map(
      ([id, label]) =>
        `<button data-mode="${id}" aria-pressed="${id === currentMode}"><img class="phone" alt="" src="images/theme_${id === "light" ? "white" : id}_prev.svg">${label}<span class="radio"></span></button>`,
    )
    .join(
      "",
    )}</div><hr><small>Con Sistema l’app segue il tema del dispositivo.</small></div><div class="card"><h3>ClasseViva+</h3>Versione ${demoVersion} Beta<br><small>Demo indipendente · Dati di esempio</small></div>`;
}
applyMode();
preferred.addListener(applyMode);
document.addEventListener("click", (event) => {
  const choice = event.target.closest("[data-mode]");
  if (!choice) return;
  currentMode = choice.dataset.mode;
  try {
    localStorage.setItem("cvp:theme", currentMode);
  } catch {}
  applyMode();
});
const splash = document.querySelector(".splash");
if (
  location.hash ||
  sessionStorageSeen() ||
  matchMedia("(prefers-reduced-motion: reduce)").matches
)
  splash.remove();
else {
  playIntro(splash);
}
function sessionStorageSeen() {
  try {
    const shown = sessionStorage.getItem("intro");
    sessionStorage.setItem("intro", "1");
    return shown;
  } catch {
    return false;
  }
}
