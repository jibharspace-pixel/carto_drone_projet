# CartoDrone — documentation technique

## Description

CartoDrone est un site web statique qui présente le travail mené sur une parcelle à Yamoussoukro (Côte d'Ivoire) : la cartographie par drone, la fosse pédologique et les analyses du sol. Il sert de support pédagogique aux futurs élèves du cours de pédologie, et aide les agriculteurs à savoir si une culture peut réussir sur ce sol.

## Liens

- Site en ligne (GitHub Pages) : https://jibharspace-pixel.github.io/carto_drone_projet/
- Dépôt GitHub : https://github.com/jibharspace-pixel/carto_drone_projet
- Maquette (Figma) : https://www.figma.com/design/xojCeEVxGKfxegIwejNsis/Sans-titre?node-id=75-6195&t=JXHZc2VsEdsAqIP8-1

## Arborescence

cartoDrone/
├── index.html                  accueil : vidéo, le projet, la démarche en 3 étapes, l'outil
├── pages/
│   ├── cartographie.html       le vol du drone : carrousel des 4 étapes, carte et capsule vidéo
│   ├── fosse.html              la fosse pédologique : les 4 étapes, pas à pas
│   ├── analyses.html           les résultats du sol, comparés à la culture choisie
│   ├── recommandation.html     l'outil de recommandation de cultures
│   ├── a-propos.html           le projet, ses publics, les rapports et les sources du CNRA
│   └── contact.html            le formulaire de contact, vérifié en JavaScript
├── css/
│   └── style.css               la feuille de style unique, pour toutes les pages
├── js/
│   ├── script.js               le script unique : menu, carrousel, analyses, formulaire
│   └── donnees.js              les données : le sol de la parcelle et les besoins des cultures
├── images/                     photos et illustrations
├── videos/                     vidéo du hero et capsule de la cartographie
└── docs/                       cette documentation et les deux rapports
```

## Pages et fonctionnalités

| Page | Ce qu'on y trouve | Ce que le visiteur peut faire |

|---|---|---| 

| Accueil | Vidéo en plein écran, présentation du projet, les 3 étapes de la démarche, accès à l'outil | Ouvrir chaque étape, lancer l'outil |

| Cartographie | Le vol du drone en 4 étapes, la carte obtenue, la capsule vidéo | Faire défiler les étapes (clic, clavier, glisser), regarder la vidéo |

| Fosse pédologique | Les 4 étapes de la fosse : emplacement, creusement, horizons, prélèvement | Lire la méthode |

| Analyses du sol | Le tableau des résultats : valeur, unité, repères, interprétation | Choisir une culture : le tableau affiche ses besoins et ce qu'il faut apporter |

| Recommandation | L'outil de recommandation | page non terminée en raison de manque de données à confronter |

| À propos | Le projet, ses trois publics, les rapports, les sources du CNRA | Lire les rapports et les sources |

| Contact | Le formulaire | Envoyer une question ; les erreurs s'affichent sous chaque champ |


## Choix techniques

### HTML

- **Balises sémantiques** : `header`, `nav`, `main`, `section`, `article`, `figure`, `footer`, listes `ul` et `ol` pour les cartes et les étapes, vrai `table` pour les résultats.
- **Titres** : un seul `h1` par page, puis des `h2` et des `h3` dans l'ordre. Chaque section est reliée à son titre avec `aria-labelledby`.
- **Images** : un texte `alt` qui décrit l'image, ou un `alt=""` vide pour une image décorative. Les attributs `width` et `height` réservent la place de l'image pendant le chargement.
- **Accessibilité** :
  - le bouton du menu indique s'il est ouvert ou fermé (`aria-expanded`), et la page en cours est marquée avec `aria-current="page"` ;
  - dans le formulaire, chaque champ a son `label`, et son message d'erreur est relié par `aria-describedby` ;
  - les textes réservés aux lecteurs d'écran utilisent la classe `.texte-masque`

### CSS

- **Une seule feuille**, `css/style.css`, pour toutes les pages, sans framework.
- **Charte graphique en variables** dans `:root` : couleurs (brique `#8C3B28`, vert `#1F3A2B`, sable, crème), polices (Sora pour les titres, Inter pour le texte, Plus Jakarta Sans pour le carrousel), arrondis, ombre, largeur du contenu.
- **Mise en page** : Grid pour les grilles de cartes et les colonnes texte + image, Flexbox pour les alignements (en-tête, cartes, boutons).
- **Mobile first** : le CSS est d'abord écrit pour le téléphone, puis complété par des points de rupture :
  - 501 px : cartes du carrousel plus larges ;
  - 768 px (tablette) : deux colonnes pour les cartes et les champs du formulaire ;
  - 1024 px (ordinateur) : trois ou quatre colonnes, titres plus grands ;
  - 1200 px : le menu latéral devient une ligne dans l'en-tête, quand il y a assez de place pour tous les liens.
- **« Réduire les animations »** : `@media (prefers-reduced-motion: reduce)` coupe les mouvements.

### JavaScript

Le principe : le JavaScript décide **quand** quelque chose change (il ajoute une classe ou une variable), le CSS décide **comment** ça s'affiche. Chaque partie de `script.js` vérifie d'abord que ses éléments existent sur la page.

- **Menu** : le bouton ajoute ou retire la classe `menu-ouvert` sur l'en-tête, et le CSS fait glisser le menu. `aria-expanded` change en même temps. Le menu se ferme au clic sur un lien ou avec la touche Échap.
- **Carrousel (Cartographie)** : le script retient la carte active et donne à chaque carte une variable CSS `--n`, sa place par rapport au centre (0 au centre, 1 à droite, −1 à gauche). Le CSS utilise ce nombre pour décaler, tourner et colorer chaque carte. On change de carte avec un clic, les flèches du clavier ou un glisser à la souris ou au doigt. Le carrousel avance seul toutes les 3,2 secondes, sauf si la souris ou le focus est dessus, ou si le visiteur a demandé moins d'animations.
- **Analyses du sol** : `donnees.js` est chargé avant `script.js`.
  1. Les cases du tableau qui ont un attribut `data-champ` prennent leur valeur dans `analyseSol`.
  2. La liste déroulante est remplie avec les cultures de `besoinsCultures`.
  3. Quand on choisit une culture, la fonction `comparer()` réécrit les colonnes Repères et Interprétation :
     - pH dans la plage tolérée ;
     - azote, phosphore et potassium : à apporter = besoin de la culture − quantité dans le sol (en kg/ha) ;
     - matière organique au-dessus du minimum ;
     - texture dans la liste des textures favorables.
- **Outil de recommandation** : données non disponibles
- **Formulaire de contact** :
  - **Champs ajoutés** : profil du visiteur, objet de la demande, culture concernée, case d'accord.
  - **Validation** : chaque champ obligatoire a sa règle (nom d'au moins 2 lettres, e-mail au bon format, choix fait dans les listes, message d'au moins 10 caractères, case cochée).
  - **À l'envoi** : les erreurs s'affichent sous les champs et le curseur va sur le premier champ faux. Si tout est bon, un message de confirmation s'affiche et le formulaire se vide.

### Performances

| Fichier | Poids actuel | Après optimisation |
|---|---|---|
| videos/hero-cartodrone.mp4 | 4,8 Mo |
| videos/cartographie-video.mp4 | 1,2 Mo | 
| images/pedologie.png | 3,2 Mo | 
| images/cartodrone.png | 2,9 Mo | 
| images/Innovation.png | 2,8 Mo | 
| images/analysesol.png | 2,2 Mo | 
| images/projet-agriculteurs.jpg | 2,1 Mo | 
| images/projet-eleves.jpg | 1,9 Mo 
| images/projet-terrain.jpg | 1,7 Mo | 
| images/logo-cartodrone.png | 1,2 Mo | 
| images/carto1.jpg | 0,2 Mo | |

Score Lighthouse (mode mobile, site servi en local), avant optimisation des images :

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | Poids de la page |
|---|---|---|---|---|---|
| Accueil | 74 | 100 | 96 | 100 | 20,8 Mo |
| Cartographie | 74 | 100 | 96 | 100 | 7,1 Mo |
| Analyses du sol | 74 | 100 | 96 | 100 | 3,5 Mo |
| Contact | 75 | 100 | 96 | 100 | 1,2 Mo |

La note de performance vient surtout du poids des images PNG et de la vidéo de l'accueil. Piste d'amélioration : convertir les images en WebP ou en JPEG compressé, à la taille où elles sont affichées, et compresser la vidéo.

## Tests réalisés

| Test | Outil | Résultat |
|---|---|---|
| Validation HTML (chaque page) | html-validate (règles standard) ; [validator.w3.org] | 0 erreur sur les 7 pages |
| Validation CSS | jigsaw.w3.org/css-validator | [à compléter] |
| Accessibilité | Lighthouse ; [WAVE ou axe DevTools] | 100/100 sur les pages testées |
| Navigateurs | Chrome ; [Firefox, Edge, Safari] | Chrome : affichage correct, aucune erreur dans la console |
| Appareils | Chrome, largeurs 390 px (téléphone) et 1440 px (ordinateur) ; [vrai téléphone, tablette] | Pas de défilement horizontal, menu mobile fonctionnel |
| Lighthouse | Outils de développement de Chrome | Voir le tableau Performances |

## Difficultés rencontrées et solutions

1. **Hero vide sur la page Cartographie**
   - Symptôme : le haut de la page restait vide
   - Cause : l'image appelée (`hero-cartographie.png`) n'existait pas dans le dossier `images/`
   - Correction : utiliser une image présente dans le dossier

2. **Photos étirées en hauteur**
   - Symptôme : les photos des pages Fosse et Analyses étaient beaucoup trop hautes
   - Cause : l'attribut `height` du HTML passait avant le format `aspect-ratio` du CSS
   - Correction : ajouter `height: auto` dans le CSS

3. **HTML invalide sur l'accueil**
   - Symptôme : erreur au validateur
   - Cause : une balise `section` était ouverte mais jamais fermée.
   - Correction : supprimer cette section inutile

4. **Cartes du carrousel qui traversaient l'écran**
   - Symptôme : en revenant au début, une carte passait d'un bord à l'autre en traversant toute la largeur
   - Correction : le script détecte ce saut, ajoute la classe `.saut` qui coupe l'animation, puis la retire deux images plus tard

5. **Site en ligne pas à jour**
   - Symptôme : les modifications n'apparaissaient pas sur GitHub Pages
   - Cause : les commits étaient faits, mais pas envoyés (`git push`), et le navigateur gardait l'ancienne version en mémoire
   - Correction : `git push`, puis rechargement forcé avec Ctrl + F5

6. **Image invisible en ligne mais visible sur le PC**
   - Cause : Windows ne fait pas la différence entre majuscules et minuscules dans les noms de fichiers, alors que GitHub Pages la fait
   - Correction : écrire le nom exactement comme le fichier (`Innovation.png`).

## Sources et crédits

- **Données agronomiques** : Centre National de Recherche Agronomique (CNRA) de Côte d'Ivoire et publications de ses chercheurs

La liste complète est dans `docs/rapport-fosse.md` et sur la page À propos

- **Images** : KROMAN JIBHAR SAMUEL
- **Vidéos** : KROMAN JIBHAR SAMUEL


  - `cartographie-video.mp4` : vidéo filmée par drone pendant l'activité sur la parcelle

- **Polices** : Sora, Inter et Plus Jakarta Sans, de Google Fonts 

- **Icônes** : icônes SVG intégrées directement dans le code HTML

