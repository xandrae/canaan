# Canaan — prochaines étapes

Référence d’état : plans/etat_actuel.md. Les listes anciennes de plans/refonte_v2.md ne reflètent pas toujours les livraisons récentes.

- [ ] Écouter le mix halte → départ → Sarel en partie de test, vérifier la jonction des boucles et confirmer les conditions de redistribution de l’échantillon LMMS avant un ZIP testeurs.
- [ ] Écouter les fonds régionaux et les signaux de recrutement, famine et bilan en résolution normale et accélérée.

- [x] Préparer les commits du projet pour GitHub (2 décembre 2026) : 291 tests réussis ; distributions et fichiers de travail exclus.
- [x] Traiter les retours de test du 4 décembre (branche ameliorations) : trois profils, menu unique accueil/jeu, paramètres à onglets, guide éclairé avec Précédent/Suivant, croix des fiches, piles en jetons, agrandissement sur grand écran. 308 tests réussis.
- [x] Essayer le lanceur réel (`start-canaan.bat`) : double lancement confirmé par l’utilisateur le 4 décembre. Plein écran retenu, profils et agrandissement sur l’écran large encore à confirmer.
- [x] Donner une icône et un nom aux douze préparatifs de campagne qui retombaient sur l’icône de la route (4 décembre), avec un test de couverture.
- [x] Harmoniser le langage visuel des cartes (forme = famille, couleur = domaine, icône = effet) d’après le catalogue du 4 décembre : sceaux de gain et de danger, moment et cible des dangers, héros, runes, sort des pouvoirs, page Symboles. 312 tests réussis.
- [x] Icônes des domaines moins conceptuelles, choisies par l’utilisateur le 4 décembre : épées croisées (Guerre), rouleau (Science), pioche (Travail). Les autres dessins sont gardés en réserve dans `icons.js` (lance, épée, polyèdre, lampe, compas, outil, marteau).
- [x] Échap ouvre les Paramètres ; « Sauvegarder et quitter » en partie (4 décembre).
- [x] « Protégé » réservé au bouclier d’un membre ; pour les lieux : entrée libre, danger écarté, groupe à l’abri (4 décembre).
- [x] Lieux plus lisibles sur les plateaux larges : tailles de texte, gains en ligne, illustration sous les sceaux (4 décembre).
- [x] Pouvoirs lisibles sans description : A (pastilles) et runes ivoire appliqués le 7 décembre ; liseré du meilleur domaine refusé.
- [x] Table de jeu (zones autour de la main), choix de cartes en éventail sans pages, suppression de profil depuis la liste des profils (8 décembre, non commité).
- [x] Un seul menu d’accueil : la version Windows (Electron) ouvre le lanceur avec ses profils ; le menu interne du jeu renvoie au lanceur (8 décembre, non commité).
- [x] Retours de test du 8 décembre au soir : soins répartis en une fois, Espace pour finir le tour, règle de la main expliquée, journal par tours avec les raisons, sceau doré sur un lieu accompli, seuil en plusieurs parties regroupé et coché, choix écrits illustrés, XP visible à la halte, cartes qui volent de la pioche et vers la défausse une à une, deux emplacements d'objets sur les cartes, Rappel au camp expliqué, texte non sélectionnable, récit de victoire dans le parchemin. 328 tests réussis.
- [x] « Reprendre la campagne » agrandissait la fenêtre : le lanceur ouvre désormais l'accueil sur toute la zone de travail et ne redimensionne plus la fenêtre au lancement d'une partie.
- [x] Lecture des présages : un seul écran avec les positions 1, 2, 3 ; on y glisse les cartes (ou on clique pour poser sur la première libre), puis l'ordre est donné d'un coup, sans recharger le choix entre deux cartes.
- [x] Campagne alignée sur le voyage, plus allégé : lieux espacés en quinconce, route principale et antagoniste côte à côte, antagoniste sans plaque sombre, sur une ombre qui laisse voir la scène.
- [x] Rappel au camp tiré au hasard parmi les membres défaussés encore debout, à la demande de l'utilisateur ; icône « au hasard » et texte sur la carte. Les sauvegardes d'avant gardent l'ancienne règle (marque `recall: "random"` dans la sauvegarde).
- [ ] Narration à voix haute des récits de début et de fin de région : gratuite, pas de voix robotique (pistes : Gemini TTS, Chatterbox en local à partir de la voix de l'utilisateur). Choix de l'outil en attente.
- [ ] Version Windows : essayer le paquet Electron (Electron absent de ce poste) et mettre à jour les scripts Playwright qui attendent l’ancien menu interne (desktop-smoke, testers-release…).
- [ ] Sauvegardes : export et import faits le 23 décembre depuis l’accueil ; reste : archives d’anciennes versions des règles jamais visibles ni effacées avec le profil.
- [x] Campagne : choisir la confrontation sur la carte peinte (emplacements confirmés le 8 décembre, non commité).
- [x] Animations du plateau (jauges, lieu accompli, opposition qui s’efface, récompenses qui volent, vivres) et caravanes en images (8 décembre, non commité).
- [x] Barre du haut (Menu, Trajet, héros), écrans caravane/héros, survol seul à la souris, pioche dans le désordre, journal à droite (8 décembre au soir, non commité).
- [x] Lieux en scène : les 15 décors de l’utilisateur (Annexes/decors-scenes) sont le fond du plateau de chaque région, voyage et campagne ; lieux grisés tant qu’ils ne sont pas gagnés (8 décembre, non commité). Reste : avis de l’utilisateur en partie réelle, emplacements peints fixes de la maquette non repris (les fiches gardent leur grille).
- [x] Équilibrer l’espace de la tablette du principal, de l’antagoniste et des ressources (4 décembre 2026).
- [x] Lieu obligatoire pour le principal : refusé par l’utilisateur le 4 décembre 2026. Les préparatifs restent facultatifs et l’équilibre voulu par l’auteur est conservé ; seul le lien principal–lieux est affiché.
- [ ] Idée pour plus tard (utilisateur, 4 décembre) : distinguer des types d’attaque, par exemple à distance (arc) ou par surprise (dague et masque), en s’appuyant sur les dessins en réserve (lance, épée seule).
- [ ] Faire valider le langage visuel par l’auteur du jeu (choix artistiques) ; l’hexagone de bronze nu est une recoloration de l’asset bleu, à remplacer par un dessin définitif si besoin.

- [ ] Compléter les essais de la PR #1 après fusion validée : manette réelle, formats étroits et lanceur Windows natif. Premier essai local du 4 décembre : 315 tests, affectation/sortie/reprise vérifiées sur profil 3.

## Amélioration continue

Passages autonomes sur la branche `claude/ameliorations`, présentés dans une seule demande de fusion vers `ameliorations`. Premier audit : 23 décembre 2026 (28 états de partie réels à 360, 1366 et 3440 px, axe-core, mesure des zones cliquables, parties jouées par clics).

### Critères de « version finale »

- [x] Rien de ce qu’il faut lire ne se recouvre sur le plateau, en voyage et en campagne, à 360 × 740, 740 × 360, 820 × 1180, 1366 × 640, 1366 × 768, 1920 × 1080 et 3440 × 1440, dans les 12 chapitres et les 7 régions (`node scripts/board-readability.mjs`, 399 plateaux mesurés, 0 défaut) ; la main et « Fin du tour » restent toujours dans la fenêtre.
- [x] Sur téléphone, aucun texte utile au choix sous 11 px ; boutons d’au moins 24 × 24 px (`node scripts/screens-readability.mjs` pour les écrans hors plateau ; sur le plateau, sceaux, piles et journal contrôlés). Reste à surveiller : noms des lieux (15 px de haut, doublés par le « i »).
- [x] Une partie complète de voyage et une de campagne jouées par l’interface, de l’accueil à l’écran de fin, sans erreur, à la souris ; un chapitre entier au clavier et un à la manette simulée (`node scripts/play-through-ui.mjs --input keyboard` ou `gamepad`).
- [ ] Avec une carte choisie, au moins 70 % de chaque lieu l’accepte ; aucun choix définitif pris par un seul clic accidentel.
- [ ] axe-core : aucune alerte sérieuse, hors contrastes sur image vérifiés à l’œil.
- [ ] Sauvegardes : export, import, reprise et refus propre d’un fichier abîmé ou d’une autre version ; anciennes archives visibles.
- [ ] `node --test` entièrement réussi ; aucune tâche de priorité 1 ou 2 ouverte ci-dessous.

### Priorité 1

- [x] Toute la surface d’un lieu accepte la carte choisie (21 % seulement répondaient sur tablette, 40 à 60 % sur téléphone).
- [x] Un seul clic prenait définitivement une carte offerte, contre l’aide affichée : le premier la soulève, le second la prend.
- [x] Plateau de campagne sur téléphone : conditions des derniers chapitres recouvertes, défilement perdu à chaque carte choisie.
- [x] Importer et exporter une sauvegarde depuis l’accueil.
- [x] Campagne à 1366 × 768 et sur tablette : conditions, jauges, antagoniste, membres engagés ; les 12 chapitres mesurés (23 décembre, second passage).
- [x] Voyage sur téléphone : préparatifs, dangers et conditions à 11 px au moins, sans recouvrement.
- [x] Jouer par l’interface un voyage et une campagne entiers, de l’accueil à l’écran de fin (`node scripts/play-through-ui.mjs`).

### Priorité 2

- [x] Clavier et manette : parties complètes et retour du curseur après chaque fenêtre (`node scripts/windows-by-cursor.mjs`). Huit blocages corrigés, dont le choix de la caravane, l’offrande à l’autel et une route sur téléphone.
- [x] Règles en jeu : le texte était réduit à une hauteur nulle, seule la légende apparaissait, sans défiler. Même cause pour la fin de la fiche Trajet en campagne.
- [x] Rendre visibles les archives d’anciennes règles et les effacer avec le profil, après confirmation.
- [x] Petits boutons sur téléphone : « i » des lieux et piles répondent sur 24 px au moins.
- [x] Petits boutons sur téléphone, suite : sceaux de gain et de danger et journal répondent sur 26 px de haut, dessin inchangé.
- [x] Titre principal (`h1`) absent du plateau pour les lecteurs d’écran.
- [x] Choix de route et fin de campagne : bande beige coupée net dans le paysage sur écran large ; la feuille est posée sur la scène assombrie, comme la halte.
- [x] Fenêtres de moins de 700 px de haut (téléphone tenu en largeur, petit portable, fenêtre réduite) : la main et « Fin du tour » sortaient de l’écran sans défilement possible, la partie était bloquée à la souris et au doigt. Corrigé par `short-window.css`.

- [x] Écran de fin du voyage sur téléphone : le titre et la dernière ligne du récit touchent le bord déchiré du parchemin.
- [x] Appliquer la même mesure de lisibilité aux écrans hors plateau (`node scripts/screens-readability.mjs`, 35 écrans et fenêtres, cinq tailles). Corrigés : récit de fin de voyage sur les rouleaux du parchemin, avertissement « Approche irréversible » illisible, éventail de cartes coupé sur téléphone en largeur, textes de 7 à 10 px.
- [ ] Passer axe-core sur les mêmes écrans et vérifier les sauvegardes abîmées par l’accueil (critères encore ouverts, avec celui des choix pris par un clic accidentel).
- [x] Guide du premier tour : ses bulles restent dans la fenêtre à 740 × 360 et 1366 × 640.

### Priorité 3

- [ ] Fenêtre de 1001 px et plus sur 500 px de haut : huit légers recouvrements de sceaux (`board-readability.mjs --sizes 1024x500`).
- [ ] Glisser une carte vers un lieu hors de la partie visible du plateau : le plateau ne défile pas pendant le geste ; toucher la carte puis le lieu fonctionne.
- [ ] Mesurer le chargement (images, polices, musiques) et la fluidité ; rien n’a été mesuré.
- [ ] Scripts Playwright historiques qui attendent l’ancien menu interne.

### Décisions prises

- 23 décembre : sur téléphone, principal et antagoniste l’un sous l’autre. Il faut donc faire défiler un peu plus pour voir les lieux, mais tout se lit et le défilement est conservé.
- 23 décembre : sur téléphone, les flèches ‹ › de l’éventail disparaissent, chaque carte se touche directement.
- 23 décembre : un fichier importé est rejoué par le moteur puis réécrit ; une version de règles différente est refusée sans conversion.

- 23 décembre, second passage : à 1366 × 768, l’illustration d’un lieu est retirée quand il n’en resterait qu’une bande de moins de 24 px ; le sceau « ✓ » du lieu accompli est alors posé sur le parchemin.
- 23 décembre, second passage : sur tablette, le portrait de l’antagoniste est réduit pour laisser son nom et ses conditions tenir.
- 24 décembre : au clavier, Espace termine le tour sur le plateau, et presse le bouton choisi partout ailleurs (menus, fenêtres, accueil).
- 24 décembre : la difficulté ne change qu’avec gauche et droite ; haut et bas quittent la rangée.
- 24 décembre : l’offrande de l’autel s’atteint seulement en descendant depuis son lieu, pour ne pas la payer par accident.
- 24 décembre : supprimer un profil efface aussi ses anciennes sauvegardes ; l’écran de confirmation en donne le nombre, et elles peuvent être exportées avant.

- 24 décembre, quatrième passage : sous 700 px de haut, seul le plateau défile ; main, réserves et fin du tour restent visibles. Sous 500 px, main et registre passent à droite du plateau. Le défilement du plateau est normalement à éviter (AGENTS.md) ; ici, c’est cela ou des commandes hors d’atteinte.

### Questions pour l’utilisateur

- Harmonisation voyage/campagne : lequel des deux aspects sert de modèle ?
- Narration à voix haute : quel outil ?
- Nouveaux types d’attaque (distance, surprise) : à retenir ou non ?
- Les règles de campagne affichées en jeu parlent encore de « cette tranche » et de « version de développement » : l’auteur veut-il les réécrire ?

## Présentation — audit du 31 octobre

- [x] Recomposer la halte autour des activités et du départ, corriger le parchemin étiré et replier les bilans. Quatre formats vérifiés le 8 novembre.

- [x] Fermer les parchemins d’histoire avec une animation et remplacer les cadres exceptionnels et le parchemin antagoniste par des marques locales et un médaillon.

- [x] Ajouter le récapitulatif de la campagne sauvegardée à côté des actions, empilé sur mobile. Restauration et reprise vérifiées le 8 novembre.

- [x] Simplifier le menu Campagne et hiérarchiser reprise, nouvelle partie et retour à l’accueil. Trois états dans trois formats vérifiés le 8 novembre.

- [x] Simplifier l’accueil autour de Campagne et Voyage, retirer les accroches et le pied de page promotionnel, rendre le détail de sauvegarde dépliable. Trois états et trois formats vérifiés le 8 novembre.

- [x] Animer les récits d’ouverture et de clôture de campagne avec le parchemin.

- [x] Traiter les priorités hautes et moyennes de la [revue visuelle du 4 novembre](app/work/revue-visuelle-2026-11-04/revue.md). Plateau, ciblage, ressources, routes, haltes, confrontations, bilans et choix du héros.
- [ ] Reprendre les finitions de la revue. Ouverture de chapitre, libellés de fiches, journal, préparation et prologue.

- [x] Vérifier les offres en jeu sur écran étroit et simplifier le choix de route. Contrôle des deux pages à 320 et 1140 px et des boutons de destination à 320 px.

- [x] Corriger slop et coupures des menus : 15 états, quatre formats, 60 contrôles DOM, captures et navigation ciblée. Preuves dans plans/region_v2_livraison.md.

- [x] Intégrer les priorités de lisibilité de l’[audit transitions et animations](plans/audit-animations-2026-10-31.md) : polarité, ciblage/prévision, dégâts/épuisement, mouvements de main, XP regroupés, antagoniste neutralisé et clôture campagne. Tests/syntaxe réussis ; validation visuelle distincte ci-dessous.

## Campagne — douze chapitres jouables

- [x] Préparer le [plan dev campagne](plans/dev-campagne-2026-10-30.md) : Canaan, halte, Sarel, contrat, systèmes persistants, tests et simulations.
- [x] Implémenter la tranche expérimentale hors héros : Canaan assiégée → halte → Sarel, sauvegarde séparée, famine/XP/promotions/deux équipements, antagonistes et faits, tests/UI/36 parcours et rejeux. [Résultats](plans/campagne-tranche-resultats-2026-10-30.md), [contrat de travail](design/campagne-contrat-v1.md).
- [x] Cadrer le héros choisi par le joueur, membre de la caravane, avec passif + actif en plus de la bannière ; [note](design/campagne-heros-2026-10-30.md) et [plan dev actualisé](plans/dev-campagne-2026-10-30.md).
- [x] Intégrer les cinq héros, sélection/passif/actif/échec immédiat et checkpoint par chapitre confirmé ; règles campaign.2-heroes-dev, anciennes campagnes conservées, UI/tests et pilote ciblé. [Contrat](design/campagne-heros-contrat-v1.md), [résultats](plans/heros-resultats-2026-10-30.md).
- [x] Séparer le choix du héros du choix de bannière et valoriser les portraits dans un cadre bronze ; retour/clavier/options/départ et trois formats contrôlés, captures sous `app/work/hero-selection-2026-10-30/`.
- [x] Générer et intégrer cinq portraits héroïques distincts des membres ordinaires ; galerie/jetons/fiches, six tests et UI en trois formats. [Direction et preuves](design/art-direction/heroes-portraits-2026-10-30.md).
- [x] Rendre Tazir jouable après Sarel : deuxième halte, principal/Prévôt/quatre secondaires, choix de sortie, conservation et reprise, aperçu des cinq confrontations. [Contrat](design/campagne-tazir-contrat-v1.md), [résultats](plans/tazir-resultats-2026-10-30.md).
- [ ] Essais humains héros : risque d’engagement des deux PV, refus de Maïra/coût Hador, protections locales d’Élem, informations d’Eshara et XP de Tirsa ; valeurs expérimentales, pilote d’une graine sans preuve d’équilibrage.
- [ ] Éprouver la tranche avec des humains et enrichir les effets personnels/réserve ; les valeurs du contrat restent expérimentales. La matrice n’a atteint naturellement ni famine ni promotion.
- [x] Cinq confrontations jouables dans l’ordre libre, récompenses/acquis, recrutement facultatif, continuité de Sévra et opposition sans blessure du Dépositaire ; 120 ordres logiques contrôlés.
- [x] Méren et Rémat jouables après les confrontations : principaux, antagonistes, huit secondaires, choix de sortie, haltes et checkpoints. [Contrat](design/campagne-retour-contrat-v1.md), [preuves](plans/campagne-retour-resultats-2026-10-31.md).
- [x] Terres de Canaan et libération finale : effets des acquis, choix d’approche, variantes des commandements, victoire et épilogue ; [contrat](design/campagne-finale-contrat-v1.md), [preuves](plans/campagne-finale-resultats-2026-10-31.md).
- [x] Playtest simulé complet pressé/prudent/opportuniste : 30 cas appariés, cinq héros, deux graines et trois bannières ; [résultats et limites](plans/campagne-profils-resultats-2026-10-31.md).
- [x] Répéter les profils en difficile/extrême : 60 nouvelles tentatives, 60 rejeux, 13 restaurations ; [comparaison des trois niveaux](plans/campagne-profils-difficultes-resultats-2026-10-31.md).
- [x] Premier durcissement du retour : quatre principaux combinés, escalade plafonnée et annoncée, badges, 262 tests et 90 comparaisons ; [résultats et limites](plans/campagne-escalade-resultats-2026-10-31.md).
- [ ] Faire éprouver les minimums de domaine et les calendriers en partie humaine ; hausse mesurée encore modérée, pas de climax uniformément plus long.
- [ ] Étudier séparément les soutiens activables et nouveaux pouvoirs proposés ; aucune intégration dans le premier lot.
- [x] Corriger la prévision Eshara sur tout le parcours : deux lieux par destination encore accessible avant choix libre, prochain chapitre fixe au retour et fin explicite en finale ; campaign.8-foresight-dev, tests ciblés et rejeu.
- [ ] Comparer à règles fixes une variante du bot opportuniste anticipant entrée + pression + danger local, sur les mêmes conditions.
- [ ] Essais humains campagne complète : durée réelle, héros fragile/en réserve, valeur des exceptionnels et choix finaux ; simulations insuffisantes pour équilibrage humain.
- [ ] Définir les unités de bénédictions avant attribution numérique ; préciser la géographie et l’entrelacement des confrontations.

## Campagne — histoire et art

- [x] Présenter les obstacles et préparatifs utiles à l’entrée des douze chapitres.
- [x] Illustrer les introductions avec les scènes des objectifs principaux.

- [x] Donner une voix aux douze antagonistes dans leurs fiches, avec trois variantes pour les officiers.

- [x] Retirer les commentaires de conception et garanties défensives des récits, faits de campagne et écran des routes (31 octobre). Passe ciblée ; réécriture des portraits et audit visuel distincts.

- [x] Inventorier les illustrations de campagne : [72 emplacements, variantes et priorités — inventaire soldé](design/art-direction/campagne-illustrations-manquantes-2026-10-31.md).
- [x] Produire et intégrer les 72 objectifs et trois variantes d’antagonistes, en préservant les portraits héroïques : [galerie](design/art-direction/campagne-illustrations-galerie-2026-10-31.html), [livraison](design/art-direction/campagne-illustrations-livraison-2026-10-31.md).
- [ ] Relire artistiquement la galerie ; finition distincte : halte/refuge/épilogue et carte après fixation des accès.

- [x] Proposer [48 secondaires de campagne](design/campagne-objectifs-secondaires-2026-10-30.md), quatre candidats par étape dont un exceptionnel, avec scènes et dangers locaux.
- [ ] Relire/sélectionner ces secondaires, supprimer les doublons puis préciser réserve, protections utiles et récompenses avant traduction mécanique ou production d’images.

- [x] Faire une [passe de design des régions/confrontations](design/campagne-design-regions-2026-10-30.md) : espaces, palettes, scènes, repères de Canaan et points géographiques ouverts.
- [ ] Valider le trajet de fuite et les accès tardifs, les repères communs de Canaan et l’échelle des anges avant production visuelle des régions.

- [x] Approfondir [les sept régions fixes et cinq confrontations](design/campagne-trame-detaillee-2026-10-30.md), leurs liens au final et la continuité des antagonistes ; trois recherches visuelles conservées.
- [ ] Affiner les scènes et objets proposés, dessiner les accès des cinq confrontations et préciser les variantes d’Aram/Sévra avant transmission au développement campagne.

## Personnalité stratégique des régions — journey.11 livré

- [x] Documenter les [sept personnalités et les consignes dev/simulations](design/personnalite-regions-2026-10-29.md).
- [x] Mettre en œuvre les bénéfices régionaux et les vérifier sur états appariés puis 72 voyages ; [rapport et contre-exemples](plans/personnalite-regions-resultats-2026-10-30.md).
- [x] Conserver les équipements dans l’influence générale ; corriger la consigne contradictoire du design.
- [ ] Essais humains journey.11 : soins contre vivres, renoncement à Méren après un équipement utile, franchissement final proche du seuil.
- [ ] Expérience de politique à règles fixes : limiter la sur-préparation à Méren, puis élargir graines/bannières si nécessaire. Les essais Gardes initial/−4 restent rejetés.

## Rééquilibrage livré — journey.10

- [x] Exécuter les consignes de rééquilibrage : politiques à règles constantes, protections, Namar/Audience et gel de Rémat ; [rapport](plans/reequilibrage-objectifs-resultats-2026-10-29.md).
- [x] Retenir seulement le gel sur le plus robuste ; préserver les anciennes sauvegardes/fixtures et vérifier tests, rejeux et UI.
- [ ] Faire jouer journey.10 : Namar/Audience avec usage des pouvoirs, coût de repioche, renoncement et gel moins automatiquement fatal aux fragiles.
- [ ] Étudier l’avantage persistant de la vitesse ; les essais actuels ne justifient pas de baisser les conditions ni de changer la famine.
- [ ] Avant un nouvel ajustement de l’Audience ou des soins, tester une seule hypothèse de récompense pertinente ; aucune alternative intégrée dans ce lot.

## Refonte des objectifs livrée — journey.9

- [x] Intégrer les sept régions, les préparatifs facultatifs et les 64 secondaires dont sept exceptionnels, sans anciennes sanctions superposées.
- [x] Vérifier moteur, UI, sauvegarde/rejeu et exécuter les comparaisons prévues ; [résultats](plans/refonte-objectifs-resultats-2026-10-29.md).
- [x] Rédiger les [consignes de rééquilibrage pour les développeurs](plans/consignes-reequilibrage-objectifs-journey9.md).
- [x] Conduire les essais ciblés selon cette consigne : exécutés dans journey.10, avec variantes rejetées et limites documentées.
- [ ] Faire jouer journey.9 : coût d’entrée compris avant engagement, choix direct/protection/investissement, repioche après exceptionnel, soins utiles et famine.
- [ ] Tester les contre-exemples Namar/Audience avec des humains avant de modifier les nombres ; améliorer la réserve de vivres prévisionnelle du bot opportuniste.
- [ ] Prévoir sept illustrations dédiées aux exceptionnels si la direction est retenue après essais ; assets existants préservés.
- [ ] Produire une nouvelle distribution Windows si demandée ; le ZIP 0.4.4 reste antérieur.

## Priorité : valider le solo actuel

- [ ] Faire jouer une expédition de cinq étapes sans accompagnement : durée, compréhension des préparatifs, engagements et raisons d’abandon.
- [ ] Équilibrer après mesure : aides de camp, coût du temps, récompenses/recrutement et soutiens. Conserver les trois réglages validés tant qu’aucun changement n’est retenu explicitement.
- [ ] Distinguer blocages stratégiques, éventuelles erreurs du détecteur, épuisement et famine. Ne pas promettre une preuve exhaustive de blocage.
- [x] Préparer une version testeurs : Windows 0.4.4/journey.8 avec noms, récits, fiches et carte de production ; exécutable hors ligne et archive contrôlés. [Livraison](design/art-direction/production-map-2026-10-28.md). Archive : app/out/scroll-animation-fix-0.4.4/make/zip/win32/x64/Canaan-win32-x64-0.4.4.zip.
- [ ] Vérifier cette distribution sur une autre machine Windows ; recueillir ensuite les premiers retours humains.
- [ ] Finaliser le nettoyage des artefacts UI temporaires identifiés dans plans/etat_actuel.md, sans effacer les rapports ni toucher à la partie utilisateur.

## Ensuite, selon le périmètre choisi

- [x] Consigner [histoire et parcours de campagne](design/campagne-histoire-et-parcours-2026-10-29.md) : introduction Canaan, antagonistes, ordre des confrontations libre, toutes à accomplir une fois.
- [ ] Préciser les douze chapitres envisagés, la place de l’introduction/finale et les conséquences narratives de l’ordre choisi avant développement de campagne.

- [x] Documenter la [qualité éditoriale et la prévention du slop](design/qualite-editoriale-et-slop.md) pour les autres conversations.
- [ ] **Après stabilisation des règles/gameplay** : passe éditoriale complète sur noms, objets, textes, récits et cohérence avec images/géographie ; conserver, supprimer ou retravailler selon l’inventaire. Ne pas lancer ce chantier global pendant la refonte des objectifs.

- [x] Documenter le compromis temps/forces et la direction des dangers des principaux : [cadrage](design/dangers-principaux-2026-10-28.md).
- [x] Proposer une [refonte des objectifs](design/refonte-objectifs-2026-10-29.md) : principaux régionaux et secondaires utiles au compromis temps/forces, sans implémentation.
- [x] Ajouter à la refonte un secondaire exceptionnel par région : difficulté élevée et forte récompense, sept propositions documentées.
- [x] Préparer le [plan de développement et de simulations post-intégration](plans/dev-refonte-objectifs-2026-10-29.md), transmissible à une autre conversation.
- [x] Relire la refonte : synthèse et six pistes d’amélioration documentées, retour des participants en défausse précisé.
- [x] Arbitrer les recommandations de relecture : traité dans journey.9 ; voir le rapport de refonte pour les règles retenues et limites.
- [x] Vérifier conditions, récompenses et place : traité dans journey.9 ; voir le rapport de refonte pour les règles retenues et limites.
- [x] Arbitrer les préparatifs facultatifs : traité dans journey.9 ; voir le rapport de refonte pour les règles retenues et limites.
- [x] Définir puis tester les dangers régionaux : traité dans journey.9 ; voir le rapport de refonte pour les règles retenues et limites.

- [x] Documenter la direction narrative et les principes des textes d’ambiance : [référence éditoriale](design/narration-principes.md).
- [x] Étudier les noms des cartes et des lieux : [116 entrées examinées](design/etude-noms-2026-10-27.md), propositions de prénoms/fonctions et de toponymes, sans renommage exécuté.
- [x] Établir une [géographie de travail v0.1](design/geographie-v0.1.md) et sa carte : régions, eau, reliefs, repères locaux et règles de continuité ; sept régions/neuf liaisons/quatre parcours conformes au graphe actuel.
- [x] Intégrer les noms et la géographie autorisés : prénoms/fonctions, lieux, pouvoirs et équipements, carte du trajet ; IDs et règles conservés, rejeu et UI bureau/mobile vérifiés. [Livraison du 28 octobre](design/integration-noms-geographie-2026-10-28.md).
- [ ] Éprouver la mémorisation des noms et la lecture de la carte avec les testeurs.
- [x] Remplacer le schéma par une carte illustrée de production fondue dans le parchemin, avec noms/routes natifs ; web et Windows 0.4.1 contrôlés. [Rapport](design/art-direction/production-map-2026-10-28.md).
- [x] Reconstruire et vérifier la distribution Windows 0.4.0, en conservant les anciennes archives.
- [x] Recenser et rédiger un premier corpus de textes d’ambiance : [109 propositions](design/narration-corpus.md), couverture et titres comparés au catalogue actif journey.8, sans doublon.
- [x] Intégrer les textes d’ambiance des cartes et équipements dans les panneaux de survol, avec contrôle bureau/mobile.
- [x] Confronter les 109 textes aux illustrations actuelles : 63 corrigés, corpus/catalogue synchronisés, 135 aperçus vérifiés en trois formats. [Relecture visuelle](design/narration-relecture-visuelle-2026-10-27.md).
- [x] Afficher les 64 textes d’objectifs dans les panneaux de survol ; titres nommés et rendu vérifiés en trois formats.
- [x] Compléter les fiches narratives des personnages, pouvoirs, équipements portés et objectifs, y compris depuis le bilan ; contrôles web/Windows en trois formats.
- [x] Ajouter un prologue au départ et sept récits après les principaux ; web/Windows 0.4.2 et sauvegardes vérifiés. [Livraison](design/recits-de-voyage-2026-10-28.md).
- [x] Animer l’ouverture du parchemin et l’apparition des récits ; géométrie stable, mouvement réduit et Windows 0.4.3 vérifiés. [Livraison](design/parchemin-anime-2026-10-28.md).
- [x] Corriger les anomalies du parchemin : cadre solidaire, rouleaux natifs, texte révélé après ouverture ; captures intermédiaires et Windows 0.4.4 contrôlés.
- [x] Accentuer légèrement la tragédie du prologue et des sept récits, sans perte inventée ; sources et principes actualisés, ZIP 0.4.4 antérieur.
- [x] Retravailler les huit récits en voix collective et langue sobre, avec une arrivée plus joyeuse et le prologue rédigé par le porteur du projet (rester impossible, avenir des enfants) ; essai personnel et clé abandonnés selon le dernier arbitrage, sources actualisées, ZIP 0.4.4 antérieur.
- [ ] Poursuivre la relecture éditoriale avec les retours de jeu.

- [x] Premier lot diversité/adversité : approches, outils tactiques, nouveaux talents, échéances régionales, menaces ponctuelles et raccourcis dangereux (journey.8).
- [ ] Tester ces choix avec des humains et enrichir ensuite les synergies ; équipements à malus et recrues blessées restent proposés, non implémentés.
- [ ] Générer des trajets déterministes et des accès conditionnels, avec contraintes de faisabilité ; le graphe actuel reste fixe.
- [ ] Déblocages d’options entre les expéditions, sans bonus numériques de campagne dans le mode rapide.
- [ ] Campagne persistante : suivre [les décisions du 27 octobre](design/campagne-decisions-2026-10-27.md), avec héros, bénédictions, deux équipements, XP/rareté et haltes à choix unique ; garder le voyage rapide séparé.
- [ ] Prototype de concurrence entre caravanes, puis réseau seulement après validation de ses règles.

## Livré, ne pas refaire à la reprise

- [x] Parchemin des ressources tourné : rouleaux haut/bas, textes et boutons droits, quatre formats et clics vérifiés ; Windows 0.3.4 inclut aussi « Forgez votre chemin. ».

- [x] Grand lettrage repris : capitales Cinzel massives, bronze patiné et incrustations de sel ; accueil/plateau contrôlés en quatre formats et contraste forcé, Windows 0.3.3 hors ligne.

- [x] Typographie thématique : Cinzel Decorative, Alegreya et Alegreya Sans embarquées, chiffres alignés, accents et menus/plateau/dialogues vérifiés en quatre formats ; Windows 0.3.2 hors ligne.

- [x] Porteur des blessés roux : voile retiré, portrait tête nue intégré au web ; 120 autres images préservées. Retouche incluse dans le ZIP 0.3.2.

- [x] Reprise de 38 illustrations trop proches : silhouettes/compositions/lumières différenciées, 83 images conservées, comparaison et UI vérifiées ; web et ZIP 0.3.1 actualisés.

- [x] Catalogue illustré distinct : 30 personnages, 12 pouvoirs, 64 objectifs et 15 objets/ressources ; intégration main/offres/groupes/camp, images des récompenses et équipements, contrôles bureau/mobile. Prompts et provenance : design/art-direction/illustrations-2026-10-26.md.
- [x] Application séparée du prototype, moteur extensible et rejeu.
- [x] Voyage cinq étapes/sept régions, trois caravanes et quatre parcours fixes.
- [x] Difficultés sélectionnables, graines aléatoires/rejouables, bilan et export local.
- [x] Enveloppe Electron Windows x64 et archive ZIP, reprise et export vérifiés sur profil de test séparé.
- [x] Son automatique au lancement Electron, avec respect de la sourdine et des volumes enregistrés ; version navigateur inchangée.
- [x] Objectifs en parchemins, cartes de main/offres en jetons de bronze, récompenses en icônes et infobulles. Défilement du plateau autorisé uniquement en fenêtre très étroite, sans pagination des objectifs.
- [x] Main renouvelée, recrutement régional, équipements, talents et soutiens ciblés.
- [x] Retrait des plafonds de participants ; effets visuels successifs et interface adaptée aux fenêtres étroites.
- [x] Retours graphiques main/parchemins : noms conditionnés au chevauchement, effets en infobulle avec sceau, domaines à gauche et marges du principal corrigées (web ; ZIP non reconstruit).
- [x] Indicateur d'effet spécial intégré aux gravures du bronze : surbrillance discrète à la place du sceau ajouté.
- [x] Détails v2 en parchemin déroulé et lueur limitée aux détails gravés du pourtour des jetons à effet.
- [x] Menus harmonisés : panneaux parchemin et boutons bronze pour accueil, préparatifs, paramètres, trajet/camp et bilan ; vérification web bureau/mobile, ZIP inchangé.
- [x] Plateau optimisé : compteurs opaques devant la lueur, marges du principal augmentées, registre ressources parchemin/bronze et bande de main réduite.
- [x] Accueil : trois boutons de même taille et marges verticales du parchemin augmentées ; vérifié en 1120 et 390 px.
- [x] Accueil : musique en icône à côté des paramètres, retirée des grands boutons du parchemin.
- [x] Seuils secondaires aux couleurs/symboles des cartes ; Fin du tour en bas du registre des ressources.
- [x] Déplacement de main par pointeur : jeton incliné avec ombre, source masquée, retour si annulé, cibles validées ; souris/tactile émulé, pouvoirs et 8 tests ciblés vérifiés.
- [x] Marges corrigées à la source : bordures fixes pour préparatifs/camp/trajet et padding identique du principal prêt/non prêt. Flèches de main conditionnelles et journal en icône discrète ; contrôles des marges intérieures en 1103/390 px.
- [x] Sauvegardes incompatibles conservées par archivage avant remplacement ; suite complète 166 tests, 12 simulations ciblées et UI en trois formats. Voir plans/diversite_adversite_2026-10-25.md.

- [x] Éclairer en bleu les gravures des cartes à effet spécial, en conservant la matière bronze (27 octobre, intégré au web ; archive Windows 0.3.4 antérieure).

- [x] Intégrer le principal en stèle gravée, les pouvoirs hexagonaux et le fondu latéral des paysages secondaires (web, 27 octobre).

- [x] Renommer les niveaux Facile / Normal / Difficile sans changer leurs réglages ni les sauvegardes.

- [x] Mettre en évidence les approches alternatives et les dangers par icônes et infobulles ; protéger les titres des bords du parchemin.

- [x] Lettrage ancien des noms, cadres/symboles des piles, commandement hexagonal et icônes de récompenses avec illustrations au survol.

- [x] Séparer les bonus verts à gauche et les malus/dangers rouges à droite des objectifs.

- [x] Expliquer Pioche / Défausse / Épuisés / Perdus dans des infobulles.
- [ ] Implémenter les bénédictions d’expédition après cadrage de leur attribution et de leur cumul (design/benedictions-expedition.md).

- [x] Finir le centrage/les pièces bonus-danger, l’icône des vivres et le cadrage sans défilement de la sélection bureau.

- [x] Adoucir les bords des illustrations de détails et épaissir les rouleaux des grands dialogues.

- [x] Aperçu agrandi au survol des membres affectés, effets à côté, petit jeton conservé.

- [x] PV des membres affectés blessés en rouge et choix de route en blocs de pierre sous une carte sur parchemin.

- [x] Séparer le cadre de stèle et son illustration pour afficher un principal distinct dans chacune des sept régions.

- [x] Dépôt des jetons avec chute, impact et rebond ; geste souris/tactile et mouvement réduit contrôlés (28 octobre).

- [x] Stèles des choix de route et animation de fermeture des parchemins résolus (28 octobre).

- [x] Séquencer la fermeture avant apparition du suivant et centrer les mains courtes (28 octobre).

- [x] Ouverture des parchemins secondaires à leur apparition (28 octobre).
