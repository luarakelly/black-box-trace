/**
 * Light or dark: what the visitor chose with the button, and until then light by day and dark at night, by the visitor's own clock.
 * The choice is kept for every page and visit. BaseLayout runs this before the first paint, so nobody sees the other theme for a moment.
 * It is plain JavaScript in a string, because it has to be there before any of the page's modules.
 */
export const themeScript = `
  window.themeNow = function () {
    var saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) { /* no storage: the clock decides */ }
    var hour = new Date().getHours();
    return saved === "dark" || saved === "light" ? saved : hour >= 7 && hour < 19 ? "light" : "dark";
  };
  window.showTheme = function () {
    var now = window.themeNow(), root = document.documentElement;
    if (root.dataset.theme === now) return;
    root.dataset.theme = now;
    // the phone's own bar takes the header's colour (--bar in global.css)
    var bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.setAttribute("content", now === "dark" ? "#173f2c" : "#c6d4bf");
    window.dispatchEvent(new Event("bbt:theme-change"));
  };
  window.showTheme();
  // a page that comes back (another tab, the Back button) shows what was chosen meanwhile, or what the clock says now
  addEventListener("pageshow", window.showTheme);
  addEventListener("storage", window.showTheme);
  document.addEventListener("visibilitychange", window.showTheme);
`;

declare global {
  interface Window {
    themeNow: () => "dark" | "light";
    showTheme: () => void;
  }
}
