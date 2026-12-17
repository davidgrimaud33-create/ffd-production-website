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

  /* Bewegung: Lenis, Farbdramaturgie (Gold → Kalt), sich öffnende Tür, ruhige Einblendungen.
     Bei reduzierter Bewegung oder fehlendem GSAP passiert nichts: die Seite bleibt statisch. */
  var FARBEN = { warm: '#1A1612', tuer: '#121212', kalt: '#131A1D', neutral: '#121212' };

  function initBewegung() {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ruhig || !window.gsap || !window.ScrollTrigger) return;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    document.documentElement.classList.add('bewegt');

    if (window.Lenis) {
      var lenis = new window.Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 0.9 });
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    // Farbdramaturgie: der Seitengrund folgt der Station in der Bildmitte
    var stationen = gsap.utils.toArray('.station');
    gsap.set(document.body, { backgroundColor: FARBEN[stationen[0].dataset.mood] });
    stationen.forEach(function (st) {
      ST.create({
        trigger: st, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (self) {
          if (self.isActive) gsap.to(document.body, { backgroundColor: FARBEN[st.dataset.mood] || FARBEN.neutral, duration: 1.2, ease: 'power2.out', overwrite: true });
        }
      });
    });

    // Die Tür: geht beim Herannahen auf und ist offen, wenn die Station endet.
    // Auf breiten Bildschirmen bleibt die Station dabei stehen (Pin), auf dem Handy nicht.
    var station = document.getElementById('tuer');
    var tuer = station && station.querySelector('.tuer');
    if (tuer && location.hash === '#tuer') {
      // Direkt zur Tür gesprungen: dann steht sie schon offen, statt verschlossen neben der Szene zu stehen
      gsap.set(tuer, { '--zu': '50%' });
    } else if (tuer) {
      // gsap.matchMedia baut Pin und Tür neu auf, wenn sich die Breite ändert (z. B. Tablet drehen).
      // Grenze passend zu film.css: bis 900 px ist die Station gestapelt und wird nicht gepinnt.
      var mm = gsap.matchMedia();
      mm.add({ breit: '(min-width: 901px)', schmal: '(max-width: 900px)' }, function (ctx) {
        var pinLaenge = ctx.conditions.breit ? 1.2 : 0;
        if (pinLaenge) ST.create({ trigger: station, start: 'top top', end: function () { return '+=' + window.innerHeight * pinLaenge; }, pin: true, anticipatePin: 1 });
        gsap.fromTo(tuer, { '--zu': '96%' }, {
          '--zu': '50%', ease: 'none',
          scrollTrigger: {
            trigger: station, start: 'top 70%', scrub: 1, invalidateOnRefresh: true,
            end: function () { return '+=' + window.innerHeight * (0.7 + pinLaenge); }
          }
        });
      });
    }

    // Einblendungen: einmalig, ruhig
    gsap.utils.toArray('.reveal:not(.paar)').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 24, duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
    // Gegensatzpaare: erst das Gezeigte, dann das Verdrängte
    gsap.utils.toArray('.paar.reveal').forEach(function (paar) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: paar, start: 'top 85%', once: true } });
      tl.from(paar, { opacity: 0, y: 24, duration: 0.9, ease: 'power2.out' })
        .from(paar.querySelector('.paar__verdraengt'), { opacity: 0, x: -12, duration: 0.9, ease: 'power2.out' }, 0.4);
    });

    window.addEventListener('load', function () { ST.refresh(); });
  }

  /* Vergleich (nur Vorschau): Filmkorn und Licht ein- und ausblenden.
     Aus = Klasse ohne-korn / ohne-licht am <html>; ohne JS bleibt beides an. */
  function initTiefe() {
    document.querySelectorAll('.tiefe-schalter button[data-tiefe]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var an = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(an));
        document.documentElement.classList.toggle('ohne-' + btn.dataset.tiefe, !an);
      });
    });
  }

  function start() {
    initTiefe();
    initFiguren(document);
    initBewegung();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
