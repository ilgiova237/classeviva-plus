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
        `<button data-mode="${id}" aria-pressed="${id === currentMode}"><span class="phone ${id}" aria-hidden="true"><b>CV+</b>${"<i></i>".repeat(5)}</span>${label}<span class="radio"></span></button>`,
    )
    .join(
      "",
    )}</div><hr><small>Con Sistema l’app segue il tema del dispositivo.</small></div><div class="card"><h3>ClasseViva+</h3>Versione 0.0.4 Beta<br><small>Demo indipendente · Dati di esempio</small></div>`;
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
  const closeSplash = () => splash.remove();
  splash.addEventListener("animationend", (e) => {
    if (e.target === splash) closeSplash();
  });
  document.addEventListener("pointerdown", closeSplash, { once: true });
  document.addEventListener("keydown", closeSplash, { once: true });
  setTimeout(closeSplash, 3000);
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
