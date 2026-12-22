function updateAppearance(){
  let mode;
  try {mode=localStorage.getItem("cvp:theme");}catch{}
  const dark=mode==="dark" || (mode!=="light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.appearance=dark?"dark":"light";
}
updateAppearance();
window.addEventListener("pageshow",updateAppearance);
