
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


// ===== MENU =====//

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


// ===== CARROUSEL « QUATRE ÉTAPES » (pages/cartographie.html) =====

(function () {
  const eventail = document.querySelector('.eventail');
  if (!eventail) return; // pas de carrousel sur cette page : on s'arrête là

  const cartes = Array.from(eventail.querySelectorAll('.carte'));
  const zonePoints = document.querySelector('.points');
  const N = cartes.length;

  // Réglages
  const BOUCLE = true;
  const AUTO_MS = 3200;
  const SEUIL_PX = 95;
  const SEUIL_VITESSE = 650;
  const ELASTIQUE = 0.18;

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
      if (avant !== '' && Math.abs(n - Number(avant)) > 1) {
        carte.classList.add('saut');
      }

      carte.style.setProperty('--n', n);
      carte.setAttribute('aria-hidden', n === 0 ? 'false' : 'true');
    });

    // Deux images plus tard, on rend la transition aux cartes qui ont sauté
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        cartes.forEach(function (c) {
          c.classList.remove('saut');
        });
      });
    });

    points.forEach(function (p, i) {
      p.setAttribute('aria-current', i === actif ? 'true' : 'false');
    });
  }

  function aller(i) {
    actif = BOUCLE ? (i + N) % N : Math.max(0, Math.min(N - 1, i));
    afficher();
  }

  function suivante() {
    aller(actif + 1);
  }

  function precedente() {
    aller(actif - 1);
  }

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
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      suivante();
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      precedente();
    }
  });

  // Glisser la carte active (souris et doigt)
  let depart = null;

  eventail.addEventListener('pointerdown', function (e) {
    const carte = cartes[actif];
    if (!carte.contains(e.target)) return;

    depart = {
      x: e.clientX,
      dernierX: e.clientX,
      dernierT: e.timeStamp,
      vitesse: 0
    };

    vientDeGlisser = false;
    carte.setPointerCapture(e.pointerId);
    carte.classList.add('en-glisse');
  });

  eventail.addEventListener('pointermove', function (e) {
    if (!depart) return;

    const dx = e.clientX - depart.x;
    const dt = e.timeStamp - depart.dernierT;

    if (dt > 0) {
      depart.vitesse = (e.clientX - depart.dernierX) / dt * 1000;
    }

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

    if (dx < -SEUIL_PX || v < -SEUIL_VITESSE) {
      suivante();
    } else if (dx > SEUIL_PX || v > SEUIL_VITESSE) {
      precedente();
    }

    setTimeout(function () {
      vientDeGlisser = false;
    }, 0);
  }

  eventail.addEventListener('pointerup', finGlisser);
  eventail.addEventListener('pointercancel', finGlisser);

  // Défilement automatique
  eventail.addEventListener('pointerenter', function () {
    enPause = true;
  });

  eventail.addEventListener('pointerleave', function () {
    enPause = false;
  });

  eventail.addEventListener('focusin', function () {
    enPause = true;
  });

  eventail.addEventListener('focusout', function () {
    enPause = false;
  });

  setInterval(function () {
    if (!enPause && !reduit.matches && !document.hidden) {
      suivante();
    }
  }, AUTO_MS);

  afficher();
})();


// ===== ANALYSES DU SOL : comparer avec une culture (pages/analyses.html) =====

// Les données viennent de js/donnees.js (analyseSol et besoinsCultures),
// chargé avant ce fichier dans le <head> de pages/analyses.html.
// Quand on choisit une culture, les colonnes « Repères » et « Interprétation »
// du tableau des résultats sont réécrites pour cette culture.

(function () {
  const choixCulture = document.querySelector('#choix-culture');
  const lignes = document.querySelectorAll('.tableau-resultats tr[data-critere]');

  if (!choixCulture || lignes.length === 0) return; // pas sur la page Analyses
  if (typeof besoinsCultures === 'undefined') return; // donnees.js absent

  // Unités des éléments nutritifs (₂ et ₅ : chiffres en indice, en simple texte)
  const unites = {
    azote: 'kg N/ha',
    phosphore: 'kg P₂O₅/ha',
    potassium: 'kg K₂O/ha'
  };

  // Nombre à la française (6.2 → « 6,2 ») ; texte avec une majuscule
  function formaterValeur(valeur) {
    if (typeof valeur === 'number') {
      return valeur.toLocaleString('fr-FR');
    }

    return valeur.charAt(0).toUpperCase() + valeur.slice(1);
  }

  // Renvoie les deux textes [Repères, Interprétation] d'un critère pour une culture
  function comparer(critere, culture) {
    if (critere === 'ph') {
      const ok = analyseSol.ph >= culture.phMin && analyseSol.ph <= culture.phMax;

      return [
        'Toléré : ' + formaterValeur(culture.phMin) + ' à ' + formaterValeur(culture.phMax),
        ok ? 'Dans la plage tolérée par la culture' : 'Hors de la plage tolérée par la culture'
      ];
    }

    if (critere === 'matiereOrganique') {
      const ok = analyseSol.matiereOrganique >= culture.matiereOrganiqueMin;

      return [
        'Minimum : ' + formaterValeur(culture.matiereOrganiqueMin) + ' %',
        ok ? 'Suffisante pour la culture' : 'Trop faible pour la culture'
      ];
    }

    if (critere === 'texture') {
      const ok = culture.textures.includes(analyseSol.texture);

      return [
        'Favorables : ' + culture.textures.join(', '),
        ok ? 'Texture favorable à la culture' : 'Texture peu favorable à la culture'
      ];
    }

    // Azote, phosphore, potassium : ce qui manque = besoin − ce que le sol contient
    const manque = Math.round(culture[critere] - analyseSol[critere]);

    return [
      'Besoin : ' + formaterValeur(culture[critere]) + ' ' + unites[critere],
      manque <= 0
        ? 'Suffisant pour la culture'
        : 'À apporter : ' + formaterValeur(manque) + ' ' + unites[critere]
    ];
  }

  // 1. Les cases marquées data-champ="…" prennent leur valeur dans analyseSol
  document.querySelectorAll('[data-champ]').forEach(function (cellule) {
    const valeur = analyseSol[cellule.dataset.champ];

    if (valeur !== null && valeur !== undefined) {
      cellule.textContent = formaterValeur(valeur);
    }
  });

  // 2. Une option par culture dans la liste déroulante
  besoinsCultures.forEach(function (culture) {
    const option = document.createElement('option');
    option.value = culture.id;
    option.textContent = culture.nom;
    choixCulture.appendChild(option);
  });

  // Réécrit Repères et Interprétation pour la culture choisie dans la liste
  function afficherCulture() {
    const culture = besoinsCultures.find(function (c) {
      return c.id === choixCulture.value;
    });

    if (!culture) return;

    lignes.forEach(function (ligne) {
      const cases = ligne.querySelectorAll('td'); // [valeur, unité, repères, interprétation]
      const textes = comparer(ligne.dataset.critere, culture);

      cases[2].textContent = textes[0];
      cases[3].textContent = textes[1];
    });
  }

  // 3. À chaque changement de culture, le tableau se met à jour
  choixCulture.addEventListener('change', afficherCulture);

  // 4. Au chargement, la liste montre la première culture (le maïs) : on l'affiche
  afficherCulture();
})();


// ===== OUTIL DE RECOMMANDATION (pages/recommandation.html) =====


// ===== FORMULAIRE DE CONTACT (pages/contact.html) =====

// Le formulaire n'est pas relié à un serveur : le script vérifie les champs,
// affiche les erreurs sous chaque champ, puis un message de confirmation.

(function () {
  const formulaire = document.querySelector('#formulaire-contact');
  if (!formulaire) return; // pas de formulaire sur cette page : on s'arrête là
  const messageEnvoi = document.querySelector('#message-envoi');

  // Une règle par champ obligatoire : elle renvoie le message d'erreur, ou '' si tout va bien
  const regles = [
    {
      id: 'nom',
      verifier: function (champ) {
        return champ.value.trim().length >= 2 ? '' : 'Indiquez votre nom (2 lettres minimum).';
      }
    },
    {
      id: 'email',
      verifier: function (champ) {
        // quelque chose @ quelque chose . quelque chose, sans espace
        const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return formatEmail.test(champ.value.trim()) ? '' : 'Indiquez un e-mail valide, par exemple awa.kone@exemple.ci.';
      }
    },
    {
      id: 'profil',
      verifier: function (champ) {
        return champ.value !== '' ? '' : 'Choisissez votre profil.';
      }
    },
    {
      id: 'objet',
      verifier: function (champ) {
        return champ.value !== '' ? '' : "Choisissez l'objet de votre demande.";
      }
    },
    {
      id: 'message',
      verifier: function (champ) {
        return champ.value.trim().length >= 10 ? '' : 'Écrivez votre message (10 caractères minimum).';
      }
    },
    {
      id: 'accord',
      verifier: function (champ) {
        return champ.checked ? '' : 'Cochez la case pour accepter.';
      }
    }
  ];

  // Vérifie un champ, affiche ou efface son erreur ; renvoie true si le champ est bon
  function verifierChamp(regle) {
    const champ = document.getElementById(regle.id);
    const zoneErreur = document.getElementById('erreur-' + regle.id);
    const erreur = regle.verifier(champ);
    zoneErreur.textContent = erreur;
    // aria-invalid : le CSS met une bordure rouge, le lecteur d'écran dit « invalide »
    if (erreur) {
      champ.setAttribute('aria-invalid', 'true');
    } else {
      champ.removeAttribute('aria-invalid');
    }
    return erreur === '';
  }

  // Envoi : on vérifie tout ; s'il y a une erreur, on place le curseur sur le premier champ faux
  formulaire.addEventListener('submit', function (e) {
    e.preventDefault(); // pas de rechargement de la page
    messageEnvoi.textContent = '';
    let premierChampFaux = null;

    regles.forEach(function (regle) {
      if (!verifierChamp(regle) && !premierChampFaux) {
        premierChampFaux = document.getElementById(regle.id);
      }
    });

    if (premierChampFaux) {
      premierChampFaux.focus();
      return;
    }

    const prenom = document.getElementById('nom').value.trim().split(' ')[0];
    messageEnvoi.textContent = 'Merci ' + prenom + ' ! Votre message a bien été validé.';
    formulaire.reset();
  });

  // Une fois l'erreur affichée, elle disparaît dès que le champ est corrigé
  regles.forEach(function (regle) {
    const champ = document.getElementById(regle.id);
    const evenement = champ.tagName === 'SELECT' || champ.type === 'checkbox' ? 'change' : 'input';
    champ.addEventListener(evenement, function () {
      if (champ.getAttribute('aria-invalid') === 'true') {
        verifierChamp(regle);
      }
    });
  });
})();
