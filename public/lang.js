// Inglés salvo que se haya elegido español. Se carga antes de pintar, para que no parpadee.
{
  let lang;
  try { lang = localStorage.getItem('lang'); } catch {}
  document.documentElement.lang = lang === 'es' ? 'es' : 'en';
}
