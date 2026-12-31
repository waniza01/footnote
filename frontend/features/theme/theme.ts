const STORAGE_KEY = "footnote-theme";

export const THEME_SCRIPT = `(function () {
  var theme;
  try { theme = localStorage.getItem("${STORAGE_KEY}"); } catch (error) {}
  if (!theme) theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
})()`;

export function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (error) {
    console.warn("The theme choice couldn't be saved.", error);
  }
}
