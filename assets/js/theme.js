/* Colour theme switch for the text pages (the homepage has its own in home.js). */
(function () {
  var root = document.documentElement, buttons = document.querySelectorAll('.themes button');
  function set(t, save) {
    root.dataset.theme = t;
    buttons.forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.t === t)); });
    if (save) try { localStorage.setItem('gc-theme', t); } catch (e) {}
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.t, true); }); });
  set(root.dataset.theme || 'black', false);
})();
