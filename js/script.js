// =========================================================
// CartoDrone — script.js (À ÉCRIRE)
// Un seul script pour toutes les pages : il est chargé partout.
// Chaque partie commence donc par vérifier que ses éléments existent :
// sur les pages où ils sont absents, querySelector renvoie null,
// et null.addEventListener(…) casse tout le reste du script.
//
// Règles du jeu (comme au sprint 1) :
// - const par défaut, let si la valeur change, jamais var ; === plutôt que == ;
// - addEventListener, jamais onclick="…" dans le HTML ;
// - classes plutôt que style : le JS décide QUAND, le CSS décide COMMENT ;
// - textContent plutôt qu'innerHTML pour afficher des données ;
// - noms en français et en camelCase (boutonMenu, afficherResultat) ;
// - des fonctions courtes, commentées : expliquez le POURQUOI ;
// - console propre avant le rendu : 0 erreur, 0 console.log oublié.
//
// Sur pages/recommandation.html, js/donnees.js est chargé AVANT ce fichier :
// les constantes analyseSol et besoinsCultures y sont donc utilisables.
// =========================================================

// ===== MENU =====


// ===== OUTIL DE RECOMMANDATION (pages/recommandation.html) =====


// ===== FORMULAIRE DE CONTACT (pages/contact.html) =====



// ===== MENU =====

const boutonMenu = document.querySelector('.bouton-menu');
const enTete = document.querySelector('.en-tete');

// Ouvre le menu 
function basculerMenu(ouvrir) {
  enTete.classList.toggle('menu-ouvert', ouvrir);
  // aria-expanded dit aux lecteurs d'écran si le menu est ouvert ou fermé
  boutonMenu.setAttribute('aria-expanded', ouvrir);
  boutonMenu.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');
}

if (boutonMenu && enTete) {
  // Clic sur ☰ (ou ✕) : on ouvre si c'est fermé, on ferme si c'est ouvert
  boutonMenu.addEventListener('click', function () {
    basculerMenu(!enTete.classList.contains('menu-ouvert'));
  });

  // Clic sur un lien du menu : la barre se referme
  enTete.querySelectorAll('.menu a').forEach(function (lien) {
    lien.addEventListener('click', function () {
      basculerMenu(false);
    });
  });

  // Touche Échap : la barre se referme
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      basculerMenu(false);
    }
  });
}


// ===== CARROUSEL « QUATRE ÉTAPES » (index.html) =====

(function () {
  const eventail = document.querySelector('.eventail');
  if (!eventail) return; // pas de carrousel sur cette page : on s'arrête là
  const cartes = Array.from(eventail.querySelectorAll('.carte'));
  const zonePoints = document.querySelector('.points');
  const N = cartes.length;

  // Réglages
  const BOUCLE = true;          // après la dernière carte, on revient à la première
  const AUTO_MS = 3200;         // défilement automatique toutes les 3,2 s
  const SEUIL_PX = 95;          // distance de glisser pour changer de carte
  const SEUIL_VITESSE = 650;    // ou vitesse de lancer, en px par seconde
  const ELASTIQUE = 0.18;       // la carte ne suit le doigt qu'à 18 %

  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
  let actif = 0;
  let enPause = false;

  // Pastilles
  const points = cartes.map(function (_, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Carte ' + (i + 1) + ' sur ' + N);
    b.addEventListener('click', function () { aller(i); });
    zonePoints.appendChild(b);
    return b;
  });


  function decalage(i) {
    let n = i - actif;
    if (BOUCLE) {
      if (n > N / 2) n -= N;
      if (n < -N / 2) n += N;
    }
    return n;
  }

  function afficher() {
    cartes.forEach(function (carte, i) {
      const n = decalage(i);
      const avant = carte.style.getPropertyValue('--n');
      // Une carte qui saute d'un bord à l'autre ne doit pas traverser l'écran
      if (avant !== '' && Math.abs(n - Number(avant)) > 1) carte.classList.add('saut');
      carte.style.setProperty('--n', n);
      carte.setAttribute('aria-hidden', n === 0 ? 'false' : 'true');
    });
    // Deux images plus tard, on rend la transition aux cartes qui ont sauté
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        cartes.forEach(function (c) { c.classList.remove('saut'); });
      });
    });
    points.forEach(function (p, i) { p.setAttribute('aria-current', i === actif ? 'true' : 'false'); });
  }

  function aller(i) {
    actif = BOUCLE ? (i + N) % N : Math.max(0, Math.min(N - 1, i));
    afficher();
  }
  function suivante() { aller(actif + 1); }
  function precedente() { aller(actif - 1); }

  // Clic sur une carte de côté : elle passe au centre
  let vientDeGlisser = false;
  cartes.forEach(function (carte, i) {
    carte.addEventListener('click', function () {
      if (vientDeGlisser) return;
      if (i !== actif) aller(i);
    });
  });

  // Flèches du clavier, seulement quand le carrousel a le focus
  eventail.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); suivante(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); precedente(); }
  });

  // Glisser la carte active (souris et doigt)
  let depart = null;
  eventail.addEventListener('pointerdown', function (e) {
    const carte = cartes[actif];
    if (!carte.contains(e.target)) return;
    depart = { x: e.clientX, dernierX: e.clientX, dernierT: e.timeStamp, vitesse: 0 };
    vientDeGlisser = false;
    carte.setPointerCapture(e.pointerId);
    carte.classList.add('en-glisse');
  });
  eventail.addEventListener('pointermove', function (e) {
    if (!depart) return;
    const dx = e.clientX - depart.x;
    const dt = e.timeStamp - depart.dernierT;
    if (dt > 0) depart.vitesse = (e.clientX - depart.dernierX) / dt * 1000;
    depart.dernierX = e.clientX;
    depart.dernierT = e.timeStamp;
    if (Math.abs(dx) > 5) vientDeGlisser = true;
    cartes[actif].style.setProperty('--glisse', (dx * ELASTIQUE) + 'px');
  });
  function finGlisser(e) {
    if (!depart) return;
    const carte = cartes[actif];
    const dx = e.clientX - depart.x;
    const v = depart.vitesse;
    depart = null;
    carte.classList.remove('en-glisse');
    carte.style.setProperty('--glisse', '0px');
    if (dx < -SEUIL_PX || v < -SEUIL_VITESSE) suivante();
    else if (dx > SEUIL_PX || v > SEUIL_VITESSE) precedente();
    setTimeout(function () { vientDeGlisser = false; }, 0);
  }
  eventail.addEventListener('pointerup', finGlisser);
  eventail.addEventListener('pointercancel', finGlisser);

  // Défilement automatique
  eventail.addEventListener('pointerenter', function () { enPause = true; });
  eventail.addEventListener('pointerleave', function () { enPause = false; });
  eventail.addEventListener('focusin', function () { enPause = true; });
  eventail.addEventListener('focusout', function () { enPause = false; });
  setInterval(function () {
    if (!enPause && !reduit.matches && !document.hidden) suivante();
  }, AUTO_MS);

  afficher();
})();


// ===== OUTIL DE RECOMMANDATION (pages/recommandation.html) =====


// ===== FORMULAIRE DE CONTACT (pages/contact.html) =====
