/* Renders the bottom in-app tab bar (Home / Analysis / History / Profile). */
function renderTabBar(active) {
  const items = [
    { key: "Home", href: "home.html", label: "Home",
      icon: '<path d="M3 11l9-8 9 8M5 10v10h14V10" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>' },
    { key: "Analysis", href: "analisis.html", label: "Analysis",
      icon: '<rect x="4" y="12" width="4" height="8" fill="currentColor"/><rect x="10" y="7" width="4" height="13" fill="currentColor"/><rect x="16" y="3" width="4" height="17" fill="currentColor"/>' },
    { key: "History", href: "riwayat.html", label: "History",
      icon: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 8v4l3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { key: "Profile", href: "profil.html", label: "Profile",
      icon: '<circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  ];
  const html = items.map((it) => `
    <a class="tab-item${it.key === active ? " active" : ""}" href="${it.href}">
      <span class="tab-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none">${it.icon}</svg></span>
      <span class="tab-label">${it.label}</span>
    </a>`).join("");
  return `<nav class="tab-bar">${html}</nav>`;
}

function mountTabBar(active) {
  const mount = document.getElementById("tabbar-mount");
  if (mount) mount.outerHTML = renderTabBar(active);
}
