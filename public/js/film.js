/* Präsentationsseite „Dem Schweigen so nah – Der Film“.
   Alles hier ist Zugabe: ohne JavaScript ist die Seite vollständig (zweite Ebenen offen, Tür offen). */
(function () {
  'use strict';

  /* Doppelporträts: der Umschalter blendet die zweite Ebene („Was er nicht sagt“) ein und aus.
     Hover auf Geräten mit Maus zeigt sie zusätzlich (nur CSS), ohne den Zustand zu ändern. */
  function initFiguren(root) {
    root.querySelectorAll('.figur').forEach(function (fig) {
      var btn = fig.querySelector('.figur__umschalter');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var an = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(an));
        fig.classList.toggle('is-gespuert', an);
      });
    });
  }

  function start() {
    initFiguren(document);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
