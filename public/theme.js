const rootEl = document.documentElement, savedTheme = localStorage.getItem('theme');
if (savedTheme) rootEl.dataset.theme = savedTheme;
document.getElementById('theme').onclick = () => {
  const dark = rootEl.dataset.theme ? rootEl.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  rootEl.dataset.theme = dark ? 'light' : 'dark';
  localStorage.setItem('theme', rootEl.dataset.theme);
};
