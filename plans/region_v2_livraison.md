## Fenêtres basses et écrans hors plateau — 24 décembre 2026

Avant correction, à 844 × 390, 900 × 600 et 1280 × 600, le bouton « Fin du tour » se trouvait sous le bord de la fenêtre et la page ne défilait pas. Après : voyages entiers gagnés par clics à 740 × 360, 1366 × 640 et 360 × 740, campagne entière à 740 × 360 (306 commandes), deux premiers chapitres à 3440 × 1440 et, au clavier, à 844 × 390 ; journal comparé à une session témoin. Fenêtres ouvertes et fermées au clavier et à la manette simulée à 740 × 360 et 1366 × 640. 57 plateaux mesurés dans huit tailles et 35 écrans hors plateau dans cinq, 0 défaut. À 1024 × 500, huit légers recouvrements de sceaux ont été relevés et non corrigés. 351 tests réussis. Non vérifié : vrai téléphone, vraie manette, version Windows, glisser-déposer vers un lieu hors de la partie visible du plateau.

## Clavier, manette et règles lisibles — 24 décembre 2026

Parties entières gagnées par l’interface dans Chromium sans fenêtre, journal comparé à une session témoin : campagne au clavier (1366 × 768), campagne à la manette simulée (360 × 740), voyage au clavier (1920 × 1080) et à la manette simulée (360 × 740 et 1366 × 768). Campagne au clavier à 3440 × 1440 jouée sans erreur jusqu’au douzième chapitre, puis arrêtée par la limite de temps du contrôle. Fenêtres ouvertes, lues et fermées au clavier et à la manette à 1366 et 360 px (16 points par appareil), pouvoir actif d’Eshara compris. 285 plateaux mesurés, 0 défaut. 349 tests réussis. Non vérifié : vraie manette, vrai téléphone, version Windows, actif des quatre autres héros par l’interface.

## Ouvertures illustrées — 4 novembre 2026

Les douze introductions reprennent chacune l’illustration existante de leur objectif principal. La présentation utilise la zone de lecture défilante des fiches. Le rendu des douze panneaux et la présence des fichiers ont été vérifiés avec un DOM simulé.

## Introductions de campagne — 4 novembre 2026

Les douze chapitres présentent leur ouverture narrative et leurs obstacles à l’arrivée. Le panneau revient au réessai d’un chapitre. Le branchement de présentation a été contrôlé sur douze événements d’arrivée, le réessai et la fermeture, avec un DOM simulé.

## Voix des antagonistes — 4 novembre 2026

Les fiches et survols des douze antagonistes donnent la parole à leur commandement, avec trois répliques distinctes lorsque les officiers remplacent Sévra ou Aram. Quinze textes vérifiés via le contenu présenté par les fiches.

## Retour — coordination et escalade, 31 octobre 2026

campaign.7-escalation-dev, 262 tests réussis, 90 comparaisons/rejeux et 18 checkpoints ; préfixes de huit chapitres mesurés identiques. Dix-huit vues UI puis quatre contrôles badges. Effet mesuré modéré ; nouveau cas de famine finale gagnable depuis le même checkpoint avec une autre priorité. [Rapport et limites](campagne-escalade-resultats-2026-10-31.md). Sauvegardes antérieures conservées, aucun ZIP.

## Profils campagne — difficultés élevées, 31 octobre 2026

60 nouveaux cas : difficile 9/10, 10/10, 6/10 ; extrême 8/10, 10/10, 4/10 (pressé/prudent/opportuniste). 60 rejeux et 13 checkpoints contrôlés, zéro erreur ; aucune famine. Règles inchangées, résultats de bots et non de joueurs humains. [Rapport](campagne-profils-difficultes-resultats-2026-10-31.md).

## Playtest simulé campagne — 31 octobre 2026

30 cas appariés : pressé 10/10, prudent 10/10, opportuniste 6/10 ; 30 rejeux identiques, quatre checkpoints restaurés, aucune erreur de commande/conservation. Défaut de couverture Eshara confirmé. [Rapport et limites](campagne-profils-resultats-2026-10-31.md). Règles inchangées.

## Campagne complète — 31 octobre 2026

Douze chapitres sous campaign.6-finale-dev. Suite 258/258 puis trois tests finaux ; cinq victoires/rejeux réels sur douze chapitres et douze vues UI sans erreur JS/HTTP. [Rapport](campagne-finale-resultats-2026-10-31.md). Valeurs expérimentales, aucun nouveau ZIP.

## Personnalités régionales — journey.11, 30 octobre 2026

## Campagne — retour, 31 octobre 2026

Dix chapitres sous campaign.5-return-dev, 256 tests réussis, 120 ordres logiques et cinq parcours/rejeux réels jusqu’à Rémat et 42 vues UI en trois formats sans erreur JS/HTTP. [Rapport et limites](campagne-retour-resultats-2026-10-31.md). Aucun ZIP reconstruit.

[rapport du 30 octobre](personnalite-regions-resultats-2026-10-30.md) : trois familles intégrées, formule d’influence conservée. 72 voyages appariés (8→10 victoires sur 36/version), zéro limite ; diagnostics isolés, bifurcations communes et témoins directs exposent aussi les régressions de Méren. 203/203 tests ; 36 rejeux production, quatre fixtures complètes, décisions restaurées. Preuves dans app/work/region-personalities-2026-10-29, sources et résultats hachés. Anciennes sauvegardes préservées ; pas de ZIP ni publication.

# Canaan — Première région v2 jouable

## Carte de production et Windows 0.4.1 — 28 octobre 2026

[Rapport](../design/art-direction/production-map-2026-10-28.md). Fond cartographique image_gen avec transparence, intégré au parchemin ; labels/positions/routes restent natifs. Huit tests ciblés ; 21 vues web et 21 vues dans l’exécutable réel (sept régions, trois formats), capturées et inspectées, zéro erreur JS/HTTP ou requête externe. Sauvegarde de test inchangée, profil isolé. 326 fichiers conformes au manifeste ; ZIP CRC, ASAR/exécutable/documents comparés. Archive app/out/production-map-0.4.1/make/zip/win32/x64/Canaan-win32-x64-0.4.1.zip, 220 507 527 octets. Règles journey.8, partie utilisateur et anciennes archives préservées.

## Clôture narrative et Windows 0.4.0 — 28 octobre 2026

[Livraison](../design/livraison-narrative-0.4.0.md) : fiches cartes/pouvoirs/équipements/objectifs complètes, consultation depuis le plateau et le bilan, titre/fermeture fixes. 13 tests ciblés ; 327 fiches vérifiées en trois formats sur le web puis dans l’exécutable. Reprise journey.8 et relancement identiques, consultation sans mutation, affectation animée et 121 illustrations hors ligne ; zéro erreur JS/HTTP ou accès externe. 325 fichiers identiques au manifeste ; métadonnées de production conformes ; ZIP CRC et ASAR/exécutable/trois documents comparés. Archive finale : app/out/narrative-0.4.0-r1/make/zip/win32/x64/Canaan-win32-x64-0.4.0.zip, 219 718 606 octets. Preuves app/work/narrative-release-0.4.0/ (release-desktop/, package.json, zip-release.json). Anciennes archives et partie utilisateur conservées ; autres machines et tests humains à faire.

## Noms et géographie intégrés — 28 octobre 2026

[Rapport](../design/integration-noms-geographie-2026-10-28.md) : catalogue de 116 correspondances de présentation, 30 prénoms avec fonctions et carte géographique du trajet, sans modifier le moteur ou journey.8. 26 tests ciblés réussis, syntaxe des 103 modules valide ; UI isolée 1140/825/390 px : 135 aperçus de cartes/équipements, 192 objectifs, 21 vues de carte, 21 offres ; fiches, piles, destination au pointeur et rapport exporté vérifiés, zéro erreur JS/HTTP. Captures inspectées ; preuves app/work/names-geography-2026-10-28/. Partie utilisateur préservée, ZIP Windows non reconstruit. Anciennes mentions « non appliqué » ci-dessous historiques.

## Cadrage narratif — 27 octobre 2026

Ébauche géographique ajoutée : [référence v0.1](../design/geographie-v0.1.md) et [carte](../design/geographie-v0.1.svg), avec positions relatives, deux bassins distincts, reliefs, six repères locaux et règles de continuité. Comparaison exécutée au graphe journey.8 : sept régions, neuf liaisons, quatre parcours de cinq étapes ; rattachements des six repères conformes. SVG XML valide, rendu inspecté. Preuves app/work/geography-2026-10-27/. Aucun code/asset du jeu/règle/sauvegarde changé, aucune simulation ni suite moteur lancée.

Étude de dénomination ajoutée : [design/etude-noms-2026-10-27.md](../design/etude-noms-2026-10-27.md). Vérification par import du catalogue actif : 116 entrées distinctes et intitulés conformes (30 personnages, 12 pouvoirs, trois équipements, sept régions, 64 objectifs) ; trente prénoms proposés distincts, 31 objectifs conservés et 33 remplacements proposés. Étude seule, sans changement des noms exécutés ni nouveau contrôle UI, moteur ou simulation.

Relecture visuelle effectuée ensuite : [rapport](../design/narration-relecture-visuelle-2026-10-27.md). 109 illustrations et bas-relief détaillé du défilé inspectés, 63 textes corrigés, 46 conservés. Corpus et catalogue narrative.js synchronisés, 109/109 et résolution par identifiant/nom conformes ; images inchangées par SHA256. 135 aperçus contrôlés sur navigateur/profil et serveur isolés en 1140/825/390 px, aucun débordement ni erreur JS/HTTP ; trois captures inspectées. Preuves : app/work/narrative-visual-review-2026-10-27/. Règles/sauvegardes inchangées, aucun test moteur général ou simulation. Les objectifs restent non affichés ; ZIP inchangé.

Premier corpus rédigé ensuite : [109 propositions](../design/narration-corpus.md), non intégrées. Comparaison exécutée par import des catalogues actifs : 109 entrées attendues/rédigées (30 personnages, 12 pouvoirs, trois familles d’équipements, 64 objectifs), titres conformes, aucun identifiant ni texte dupliqué. Relecture éditoriale et cohérence textuelle avec les définitions ; accord avec les illustrations à vérifier visuellement. Aucun code modifié, test UI ou simulation lancé.

Principes et neuf exemples de ton consignés dans [design/narration-principes.md](../design/narration-principes.md), avec renvois dans l’état actuel et le TODO. Lot documentaire uniquement ; corpus et intégration à faire. Relecture de la référence et contrôle des différences documentaires ; aucun test moteur, simulation ou contrôle UI lancé.

Date : 24 octobre 2026. Version d’essai, une région, graine de référence 42. Le voyage à embranchements, la campagne et le multijoueur ne sont pas inclus dans cette livraison.

## Accès

Serveur app/ : node scripts/serve.mjs. Route nouvelle version : /?engine=v2. La racine conserve le jeu précédent, qui propose aussi un lien vers la nouvelle expédition. Pendant la vérification, la version v2 est servie sur http://127.0.0.1:5174/?engine=v2 (le port 5173 était déjà occupé).

## Jouable

- Huit rencontres finies : grenier, passage, pont, stèles, carrière, escorte, source et autel.
- Conditions composées, limite de participants, tenue sur deux tours, seuil évolutif, bonus à échéance et paiement alternatif explicite.
- Principal : deux préparatifs différents parmi Passage/Ouvrage/Itinéraire, puis Influence 12.
- Vivres, commandement, élan, renforcements ciblés, famine 1/2/4… sans avertissement et affectations irréversibles.
- Équipement choisi et remplaçable, soins répartis, protection ciblée et préparation de pioche via décisions du moteur.
- Trois talents : Gardienne, Archiviste, Artisan. Deux départs comparables : Bâtisseurs et Veilleurs.
- File de choix sauvegardable en mémoire, ordre des réussites sélectionnable, sessions isolant les lecteurs de l’état.
- Plateau fixe, main superposée, interaction directe avec les objectifs, détails consultables, effets flottants et réglage ×1/×2/×4.
- Fin de région distincte d’une victoire de voyage ; disparition, épuisement et détection prudente de blocages connus.

## Structure

Le noyau extensible reste dans app/src/domain/v2/. Les mécaniques de cette région sont regroupées dans domain/v2/region/ : rencontres, récompenses, talents et preuve limitée de blocage. Le catalogue est dans content/v2/salt-region.js. L’assemblage et la session sont dans application/v2/. Les vues et la présentation sont séparées dans ui/v2/.

Les blessures passent par une étape préalable permettant interception et prévention, sans assimiler la famine à une blessure. Le compteur de tenue avance avant de figer la liste des réussites. La prévision des réussites ne retourne que des identifiants et titres : aucune victime de famine n’est prévisualisée.

Le détecteur de blocage ne se prononce que sur les mécaniques connues de ce catalogue. S’il rencontre un pouvoir, talent ou type de condition non pris en charge, il conserve un résultat indéterminé plutôt que déclencher un faux game over.

## Vérifications réalisées

- 79 modules contrôlés ; 70 tests réussis, dont 30 pour la v2.
- 100 simulations de commandes légales sur deux bannières : 2 779 commandes, 26 décisions, aucune erreur, conservation des 17 cartes et aucune limite atteinte. Politique volontairement peu stratégique : 4 sorties, 96 défaites ; ce résultat n’est pas une mesure d’équilibrage humain.
- Navigateur : choix de bannière, paramètres, affectations, renforcement ciblé, réussite de pont, préparation de pioche, second préparatif, sortie de région et redémarrage.
- Navigateur : neuf consommations de vivres sans perte prématurée, puis famine avec 1, 3 et 7 pertes cumulées, et disparition à la quatrième famine. Aucun panneau d’avertissement.
- Formats vérifiés : 1440×900, 1366×768 et 390×844 ; page sans défilement, détails de lieux accessibles sur mobile. Ajustements des espaces pour éviter de couper les portraits.
- Aucune erreur console observée pendant ces parcours. Les sons sont chargés ; l’agrément d’écoute n’a pas été évalué par une écoute humaine dans cette passe.

## Limites et prochaine passe

Une combinaison sur la graine 42 permet de sortir en deux tours. Les valeurs du cadrage ont été conservées : équilibrer la durée et la puissance des renforcements avant d’ajouter le trajet complet. Le catalogue de huit rencontres est implémenté mais tout n’est pas nécessaire à une victoire.

La sélection de graine est actuellement fixe dans la vue d’essai pour comparer les décisions ; les simulations varient les graines. Pas encore de sauvegarde disque/reprise, de transition régionale, de récupération de camp, d’illustrations propres à tous les lieux ni d’ambiance propre à chaque région. Les tests humains du jalon L4 restent à réaliser.

Le diagnostic de blocage est conservateur et spécifique au catalogue actuel ; ce n’est pas un solveur général des futurs effets.

Commandes de vérification depuis app/ : node scripts/check.mjs ; node --test ; node scripts/simulate-v2.mjs.

### Troisième caravane : Conquérants

La sélection propose désormais trois bannières issues d’un catalogue commun au moteur et à l’interface. Les Conquérants reprennent en main un survivant du premier objectif Guerre accompli dans la région. Le joueur choisit parmi les membres concernés ; un survivant unique est repris automatiquement. Blessures et équipement sont conservés. Aucune retraite ni résurrection n’est permise. Le bonus est limité à une utilisation par région.

Validation : 72 tests réussis, dont le choix du survivant blessé, la limite régionale, le retour automatique et la restriction au domaine Guerre. Affichage sur trois colonnes sur ordinateur, sélection par onglets sur mobile.

### Lot livré : sauvegarde/reprise locale

Sauvegarde versionnée fondée sur les options initiales et les commandes validées. Reprise exacte des affectations, ressources, famine, zones, RNG et choix de récompense en attente. Sauvegarde du résultat moteur avant la présentation, pour ne pas rejouer les gains lors d’un rechargement. Menu Continuer avec caravane et tour ; remplacement protégé ; erreurs de stockage non bloquantes. Un emplacement local par origine, pas de synchronisation entre navigateurs.

76 tests passent ; 100 simulations sans erreur ni limite atteinte. Navigateur : affectation puis recharge/reprise, récompense en attente puis recharge/choix, annulation du remplacement sans perte. Ce lot prépare L5 sans introduire le trajet : les essais humains et l’équilibrage de L4 restent à faire.

### Lot livré : première passe d’équilibrage

Valeurs centralisées dans content/v2/balance.js, appliquées seulement à la région pilote. Renforcements +1 (durée et épuisement inchangés), principal 16, vivres initiaux 7, Grenier Travail 5 / +4 vivres, Pont Travail 6 + Science 4, Stèles Science 7, opportunité de la Source avant le tour 6.

Nouveau benchmark scripts/balance-v2.mjs : trois politiques tactiques (équilibrée, ravitaillement, économie de pouvoirs), graines reproductibles, trois caravanes, journal complet de commandes et réglages précédents figés via BASELINE=1. SEEDS et FIRST_SEED permettent de séparer comparaison et contrôle. Les décisions de récompense sont simplifiées ; les limites de recherche et les succès de bots ne valident pas la ludicité.

54 essais avant/après : 2–3 puis 3–7 tours, médiane 3 inchangée, 18 puis 49 objectifs alimentaires accomplis. 108 contrôles sur graines 7–18 : 3–5 tours, médiane 4. Graine 42 : victoires en 4–5 tours, trois parcours enregistrés dans tests/fixtures/v2-expeditions.json. L’ancienne ouverture rapide ne remplit plus le Pont au premier tour.

Les aides affichées utilisent désormais les valeurs du catalogue. rulesetId incrémenté à canaan.v2.salt.2 : sauvegardes anciennes conservées mais incompatibles, sans migration silencieuse. Le prototype et le contenu de fondation sont préservés.

77 tests passent, 100 simulations aléatoires légales sur les trois caravanes sans erreur ni limite atteinte (1 sortie / 99 défaites, sans interprétation d’équilibrage humain). Les essais humains restent requis avant le trajet complet.

### Corrections après essais : progression, équipement, glisser-déposer

Les jauges composées exposent tous les compteurs : ET suit le critère le moins rempli, OU la meilleure voie. Un dépassement de limite de participants invalide la jauge ; le principal inclut les préparatifs distincts et l’influence. Les détails sont accessibles dans la fenêtre du lieu. Aucun changement de condition de réussite.

Un équipement ne peut être attribué qu’à un survivant affecté à l’objectif accompli. Le moteur capture les participants avant leur défausse ; les options et l’effet d’équipement sont bornés à ces identifiants. Un seul porteur se résout automatiquement. Le choix entre plusieurs porteurs montre leurs cartes, PV et caractéristiques, le bonus proposé et le remplacement éventuel. Pagination par deux cartes, sans liste longue.

Les pouvoirs ciblés sont glissables sur un objectif occupé. Clic et dépôt partagent une fonction de validation des cibles ; coût, état actif et occupation sont vérifiés, puis le moteur conserve l’autorité. Les cibles possibles s’illuminent et le survol de dépôt est renforcé. Les pouvoirs sans cible ne sont pas glissables sur les lieux.

Version des règles canaan.v2.salt.3 (changement d’éligibilité de l’équipement). Sauvegardes anciennes conservées, incompatibles sans migration silencieuse. 85 tests réussis, dont critères ET/OU imbriqués, préparation/influence, limites de membres, tenue/PV, porteurs exclus et cibles de pouvoirs. Les parcours de référence ont été rejoués et actualisés avec la nouvelle attribution d’équipement.

### Suppression du choix d’ordre

La fin de tour est envoyée directement, sans fenêtre de résolution. Ordre automatique du plateau, de gauche à droite. Les vrais choix de récompense restent modaux. Deux régressions couvrent l’envoi direct et deux succès simultanés avec pause d’équipement puis continuation dans l’ordre. Compatibilité de sauvegarde conservée.

### Lot L5 initial : trajet, camp et voyage complet

Après validation utilisateur de la région pilote, la route v2 propose le premier voyage : Salines → Marais ou Défilé → Canaan. La structure est fixe, annoncée et consultable en jeu. Les définitions des régions et du graphe sont séparées des commandes de transition et des vues.

Les phases camp et route-choice sont sauvegardables et rejouables. Commandes atomiques de soin, départ du camp et entrée en région. Récupération des épuisés à 1 PV, 4 soins à répartir, +3 vivres plafonnés ; blessures et équipements préservés, bonus régionaux expirés, cartes brûlées exclues. Famine remise à zéro seulement à l’entrée. Le choix de destination ne peut être annulé après engagement.

93 tests réussis. 18 voyages simulés avec politique tactique limitée sur trois graines et trois caravanes, deux branches : 12 victoires, 6 défaites, 1 714 commandes, aucune limite atteinte ni erreur, conservation de toutes les cartes et rejeu exact des états. Une politique de ravitaillement permet aussi aux Conquérants de gagner par les Marais sur la graine 42. Ce sont des parcours techniques, pas une mesure du plaisir ou d’équilibrage humain. Deux voyages réels enregistrés (deux branches, Bâtisseurs, graine 42) sont rejoués en tests jusqu’à Canaan.

Navigateur : une victoire complète aux Salines, camp, rechargement/reprise, choix de destination, entrée et reprise dans les Marais. Carte de trajet et plateau vérifiés sur mobile sans défilement de page ; aucune erreur console observée. Les scènes de région réutilisent les assets existants.

Restent pour la suite de L5 : génération de trajets, extension du catalogue, recrutement/construction de caravane et équilibrage humain de la durée. La campagne et le réseau ne sont pas inclus.

### Choix visuels pour toutes les cartes

CardChoices remplace la présentation réservée à l’équipement : repérage de pioche, soins, protection, retour des Conquérants et équipement montrent maintenant les cartes. Les pouvoirs exposent effet, coût et épuisement ; les membres exposent portrait, domaines et PV. Les actions sans carte, comme Terminer les soins, restent des boutons séparés. Pagination par deux cartes.

Les options de choix portent cardId et un libellé d’action court. Le rendu accepte aussi les décisions précédentes via leur identifiant de carte. Aucun changement de règle ni de version de sauvegarde. Reprise de la fenêtre signalée vérifiée dans le navigateur, sans modifier le choix du joueur. 96 tests réussis.

### Récompenses facultatives et consultation pendant une décision

Ajout de SKIP_REWARD, commande validée en phase awaiting-choice avec identifiant de décision et permission canSkip. Les offres de récompense exposent leur caractère facultatif ; ignorer reprend la file d’effets sans octroyer le gain proposé. Les commandes sont sauvegardables et rejouables. Aucune incompatibilité ajoutée aux sauvegardes existantes.

L’interface peut masquer la fenêtre pour consulter le plateau, puis revenir au choix. Bouton de retour dans l’en-tête, visible même quand le pied de page est masqué. Lecture des objectifs, cartes, pouvoirs, piles et journal ; aucune action tactique permise. Les fiches de membres exposent les valeurs actuelles, y compris les bonus applicables sur leur objectif. Les décisions successives de l’Archiviste sont identifiées par leur source.

99 tests passent. Navigateur sur un serveur distinct : inspection d’un objectif et d’un pouvoir, fin du tour désactivée, retour aux mêmes cartes, puis abandon de récompenses et poursuite du tour. La partie utilisateur est préservée.

### Signal de disponibilité

Le libellé Prêt à résoudre est vert. Un carillon discret accompagne le passage d’un objectif à l’état prêt, calculé entre les instantanés présentés. Une sélection, une consultation ou un simple nouveau rendu ne rejoue pas le signal ; plusieurs disponibilités simultanées produisent un seul carillon. Le son respecte le volume des effets, la coupure audio et la présentation accélérée/ignorée. Aucun changement de règle ou de sauvegarde.

### Repères visuels des types d’objectifs

Passage, Ouvrage et Itinéraire ont des pictogrammes SVG distincts, repris dans les titres des secondaires et la légende du principal. La légende n’affiche que les voies autorisées pour ce principal et coche celles déjà obtenues. Les objectifs de ravitaillement ont un panier distinct. Le type est dérivé de la récompense réelle, pas du nom ou de l’identifiant du lieu (la Barque des Marais donne bien Itinéraire).

Aucune modification de règles ni de sauvegarde. Placement dans les zones existantes, icônes compactes sur mobile ; légende du principal maintenue visible dans les fenêtres basses. 103 tests passent, dont l’attribution des types régionaux et l’état des préparatifs. Vérification navigateur ordinateur/mobile sans défilement de page ni erreur console.

### Cadre du principal avec plusieurs membres

La zone du principal utilise des rangées réservées pour titre, progression, conditions, préparatifs et membres. Portraits compacts et PV contenus dans leur vignette, sans agrandir le plateau ni masquer des informations hors cadre. Vérifié sur la sauvegarde signalée avec cinq membres : aucun débordement dans le cadre de 140 px sur ordinateur et de 120 px sur mobile. Aucune modification du moteur ou de la sauvegarde.

### Interactions et objectifs prêts — 24 octobre 2026
- Pouvoirs globaux : double-clic ou dépôt sur le plateau, sans confirmation ; clic simple pour sélectionner.
- Objectifs prêts : fond et bordure verts, en complément du texte et du son.
- Vérification native des deux gestes dans des parties de test ; 105 tests réussis et 106 modules vérifiés.


### Pression globale du principal — 24 octobre 2026
- Chaque fin de tour non victorieux : une blessure sur un membre vivant aléatoire de toute la caravane, après les secondaires et avant la consommation. Protections ordinaires conservées.
- Menace affichée sur le principal ; signal flottant puis blessure dans la séquence visuelle.
- Effet paramétrable dans le contenu ; hasard reproductible. Règles de sauvegarde journey.2 / salt.4, nouvelle partie requise.
- 108 tests réussis ; six voyages complets sur graine 42 (trois caravanes, deux branches), sauvegarde et replay identiques. Ce contrôle ne remplace pas un équilibrage multigraines.


### Voyage à cinq étapes — 24 octobre 2026
- Sept régions, cinq étapes et quatre parcours ; Oasis, Cité ensevelie et Hauts plateaux ajoutés avec conditions/récompenses propres.
- Carte de trajet générée depuis le graphe ; indicateurs, victoire, simulations et sauvegardes adaptés. Règles journey.3 ; nouvelle partie requise.
- Camps conservés pour isoler la mesure de l’allongement. Vingt simulations sur les graines 1, 2 et 42 : douze victoires, huit défaites ; 21–30 tours pour les victoires. Politique automatique limitée, durée humaine non mesurée.
- 109 tests passent ; quatre parcours vérifiés structurellement, deux voyages gagnants rejoués dans les tests ; 107 modules vérifiés.

### Renouvellement de main et basse du menu — 24 octobre 2026
- Main entièrement défaussée puis cinq cartes piochées à chaque nouveau tour. Les récupérations de résolution sont réservées pendant le remélange, puis livrées en supplément ; les rappels de préparation restent immédiats.
- Sauvegarde/replay adaptés (journey.4, salt.5). Parcours enregistrés renouvelés ; dix-huit simulations gagnantes sur trois graines avec la politique actuelle, équilibrage à réévaluer avec joueurs.
- Menu : basse centrée sur huit phrases, notes graves longues à enveloppe douce ; niveau global conservé à −21 dB RMS, crête −3,35 dB. Génération --menu-only pour laisser la musique de partie intacte.

### Comparaison des profils — 25 octobre 2026
- Profils bon joueur, aléatoire légal, et oracle limité au meilleur de trois heuristiques (aucune optimalité absolue revendiquée). Cinq graines, trois caravanes, quatre parcours imposés : soixante situations par profil, 240 trajectoires et 180 résultats retenus.
- Bon et oracle : 60/60 victoires ; aléatoire : 60 blocages en première région. Aucun arrêt au plafond ni famine. Bon : 22,23 tours, 9,13 vivres et 25,13 PV à l’arrivée en moyenne.
- Rapport avec points forts/durs : simulations_profils_2026-10-25.md ; commandes et agrégats dans work/simulations/2026-10-25/. Répétitions et limites des bots explicitées.
- 116 tests réussis, dont quatre sur les profils. Aucune règle ou valeur d’équilibrage modifiée. Priorité proposée : essais séparés sur les soins et vivres de camp, puis profil débutant plausible et tests humains.

### Profil moyen à 50 % — 25 octobre 2026
- Nouveau tirage à chaque action atomique hors trajet : première action du bon plan avec probabilité 50 %, sinon action légale uniforme. Le hasard peut lui aussi produire un bon choix.
- Même matrice de soixante cas ; 9 victoires (15 %), 50 blocages, une disparition. Quatre famines ; 26,89 tours par victoire. 50,5 % des 6 346 décisions ont utilisé la branche conseillée.
- Profil enregistré dans la comparaison complète et script d’ajout reprenant les cas terminés. Commandes rejouées, invariants de cartes contrôlés ; 118 tests passent. Aucune règle modifiée.
- Résultats et analyse : simulations_joueur_moyen_2026-10-25.md ; données profile-results-four.json / profile-summary-four.json dans work/simulations/2026-10-25/.

### Quatre profils et trois difficultés — 25 octobre 2026
- 720 parties (60 par cellule), excellent/bon/moyen/médiocre, camps 4/+3, 2/+1, 0/0. Récupération des épuisés à 1 PV et récompenses des objectifs conservées.
- Paramétrage des camps dans la fabrique moteur ; identifiant de règles distinct si le camp change. Réglage Normal et sauvegardes actuelles inchangés. Aucune sélection de difficulté ajoutée à l’interface.
- Exécution rapide réservée au banc de simulation (sans snapshots ni copies défensives de lectures pures), protections normales conservées par défaut. États finaux rejoués exactement pour les 720 parties ; douze comparaisons supplémentaires avec le moteur ordinaire.
- 128 tests réussis, 123 modules vérifiés. Rapport : simulations_difficultes_2026-10-25.md ; données work/simulations/2026-10-25/difficulties-v2.json.

### Retrait des plafonds de participants — 25 octobre 2026
- Retrait de tous les max des conditions de membres dans les catalogues fondation, Salines et voyage. Les lieux, seuils de domaine, récompenses, minimums et menaces restent disponibles. Les Marais n’annoncent plus de petits groupes imposés.
- Régression couverte : trois participants sur les Stèles ne font plus retomber la progression à zéro et ne déclenchent pas un blocage. Vérification récursive des sept régions, du pilote et du catalogue de fondation.
- Identifiants journey.5 / salt.6 / foundation.3 ; nouvelle partie requise. Voyages de référence rejoués et validés avant mise à jour de leur version de fixture.
- Anciennes matrices de simulation conservées comme historiques ; garde-fous ajoutés pour empêcher leur mélange avec les nouvelles règles. Nouveau fichier de matrice par défaut : difficulties-no-member-cap.json.

### Recrutement — 25 octobre 2026
- Une offre facultative de deux membres sur les convois/refuges de chaque région, en plus des soins et du préparatif existants. Quatorze définitions, portraits existants, arrivée dans la défausse, aucun coût ajouté dans cette première version.
- Création d’instances uniques, comptage dynamique, sauvegarde et rejeu ; recrues soumises au camp, aux équipements et à la famine. Simulateurs et politique excellente adaptés.
- Choix en cartes avec Ignorer et Consulter le plateau ; bug corrigé dans le retour au plateau (références aux boutons retirés de la navigation). Vérifié dans une vraie sauvegarde de test sur serveur séparé : recruter, trouver le membre dans la pioche, consulter/revenir, ignorer sans création.
- 137 tests réussis, dont sept sur le recrutement. Trois expéditions de région et deux voyages gagnants de référence régénérés sous les règles courantes. Matrice d’équilibrage complète non relancée.
- Versions journey.6 / salt.7 : nouvelle partie requise ; anciennes sauvegardes conservées mais incompatibles.

### Lot départ, bilan et soutien — 25 octobre 2026
- Trois difficultés sélectionnables avant le départ ; source commune DIFFICULTIES pour jeu/simulation. JourneySession compose une session configurée et restaure atomiquement le mode et les commandes.
- Graine aléatoire par défaut, saisie facultative, affichage dans paramètres/bilan et rejeu du départ. Export local du bilan avec la sauvegarde.
- Écran de fin extrait dans EndScreen, données de résultat dans runOutcome ; effectifs et objectifs expliqués, préparatifs utiles obtenus, membres et conditions consultables. Pagination et hauteur stable en fenêtre étroite.
- Autels : choix entre Baume des voyageurs et Feu de veille, à la place de la protection immédiate. Coût 1, épuisement régional, arrivée dans la défausse. Effets visuels et sons de récupération ; cibles compatibles clic et drag/drop. Quelques recrues reçoivent des talents, dont Intendant (+1 vivre au premier ravitaillement réussi avec un Intendant par région, bonus non cumulatif).
- Nouvelle matrice de 720 parties : current-mvp-difficulties.json et current-mvp-summary.json dans work/simulations/2026-10-25/ ; rapport simulations_mvp_actuel_2026-10-25.md. Toutes les séquences rejouées exactement, douze comparaisons avec le moteur ordinaire.
- 147 tests réussis, 133 modules vérifiés ; parcours navigateur et fenêtre 390 × 690 validés. 3 références de région et 2 voyages complets régénérés. Versions journey.7 / salt.8, nouvelle partie requise. Les anciennes sauvegardes incompatibles sont conservées.
- Serveur principal relancé sur 127.0.0.1:5174 ; serveur temporaire 5175 réservé aux tests, à fermer après validation. Équilibrage avec humains, génération de routes, déblocages, campagne et multijoueur restent à venir.

### Distribution Electron Windows — 25 octobre 2026

### Habillage parchemins et bronze — 25 octobre 2026
- Draft validé puis intégration : deux textures RGBA nouvelles sous `app/public/assets/ui/`, sans remplacement des illustrations validées. Objectifs en parchemins, jetons ronds pour la main/offres, domaines/PV/coûts en HTML, symboles différenciés pour soins/protection/pioche. Prompts et provenance dans `design/art-direction/parchemins-et-bronze.md`.
- Récompenses projetées depuis les effets rewards réels : sceaux d'icônes, quantités, description en popover hors flux au survol/focus/clic ; bonus avant un tour séparés et barrés après expiration. Aucun changement de moteur, règles, conservation ou sauvegarde.
- Arbitrage utilisateur : autoriser le défilement uniquement pour les fenêtres très étroites, sans paginer les objectifs. Application à largeur <=620 px : plateau défilant, main et fin de tour fixes. Ailleurs, plateau fixe. Main mobile défilante horizontalement avec flèches.
- 2 tests ciblés passent : couverture des récompenses des sept régions et frontière du bonus conditionnel. Syntaxe des composants et du script contrôlée. Vérification Electron en 1440×900, 1280×720, 900×700, 390×690 : contenus d'objectifs sans débordement, infobulles dans la fenêtre au focus, défilement étroit, clic de récompense sans affectation, affectations clic/glisser-déposer et pouvoir global double-clic. Offres grand/étroit et captures inspectées, 16 sceaux rendus, aucune erreur JavaScript. Corrections de hauteur après détection de débordements à 900×700 ; le dernier parcours passe.
- Preuves : `app/work/bronze-parchment/visual-smoke.json`, captures plateau/infobulles/offres et `affectations.png`. Script reproductible `app/scripts/visual-surface-smoke.cjs`, profil séparé.
- Distribution séparée pour préserver le dossier verrouillé de la version ouverte : `app/out/bronze-parchment/make/zip/win32/x64/Canaan-win32-x64-0.1.0.zip`, 188 248 922 octets. Forge accepte CANAAN_OUT_DIR ; textures présentes dans ASAR, work/tests/outils exclus. L'ancienne archive reste disponible. Pas de contrôle téléphone physique, partie humaine complète, suite moteur générale ou simulation d'équilibrage pour ce lot visuel.

### Preuves de la première distribution Electron
- Correctif suivant : `src/main.js` déverrouille l'audio uniquement sur l'origine desktop canaan: ; politique autoplay explicite dans la fenêtre Electron. ZIP reconstruit au même chemin (la taille indiquée ci-dessous décrit la première construction). Script `desktop-audio-smoke.cjs` observe les vrais éléments audio via CDP, sans appeler play/unlock ni cliquer : musique menu en lecture à 0,35 et temps > 2 s ; sourdine et volume zéro respectés après rechargement, aucune erreur JS. Résultat dans `app/work/electron/audio-smoke.json`. Syntaxe des trois fichiers touchés contrôlée ; pas de suite moteur relancée pour ce changement audio.
- Enveloppe desktop séparée du moteur ; chargement hors ligne du voyage v2 via canaan://game/, profil persistant distinct du navigateur. Forge produit `app/out/make/zip/win32/x64/Canaan-win32-x64-0.1.0.zip` (182 933 306 octets), avec Canaan.exe et LISEZ-MOI.txt. Archive non signée.
- 7 tests ciblés réussis (chemins de ressources, options/reprise de voyage) et syntaxe desktop/config/script contrôlée. ASAR : 154 entrées, dossiers de travail/tests/outils exclus ; ZIP vérifié pour exe, ASAR et mode d'emploi.
- Exécutable packagé testé par Playwright avec profil distinct : image 1672 px, décodage menu 64 s/jeu 96 s/effet 1,1 s, sauvegarde puis fermeture/reprise exacte, défaite réelle après 11 tours vides, export natif JSON graine 20261025/difficulté hard. Aucune erreur JavaScript capturée ; captures plateau/bilan inspectées. Preuves : `app/work/electron/smoke.json`, `plateau.png`, `bilan.png`, `bilan-exporte.json`.
- Le test utilise l'événement natif will-download d'Electron pour enregistrer le bilan sans dialogue système. Les premières attentes Playwright close/download ont été remplacées dans le banc ; aucune modification des règles ou de l'export du jeu. Pas de nouveau contrôle de gameplay général ni simulation d'équilibrage. Autre machine et tests humains restent à faire.

### 25 octobre — lisibilité des jetons et parchemins

Preuves ciblées : app/work/bronze-feedback/smoke.json et plateau-{704,1023,390,1440}.png, sources web servies sur 5176 dans Electron avec profil de test séparé. Cinq contenus d'objectifs sans débordement mesuré aux quatre formats, infobulles bornées à la fenêtre, descriptions permanentes masquées, domaines en colonne, zéro erreur JS. Syntaxe RegionHand.js/TokenFace.js vérifiée. Aucun test moteur ni simulation relancé ; distribution ZIP inchangée.

Retours gravures/dialogues : masque de luminance de la texture bronze intersecté avec la couronne extérieure ; dialogues textuels v2 en parchemin. Parcours isolé aux largeurs 390, 704, 1023, 1440 : dialogues ouverts/fermés et bornés à la fenêtre, zéro erreur JS. Captures app/work/bronze-feedback/detail-*.png et plateau-*.png ; mesures smoke.json. ZIP non reconstruit.

### Menus parchemin/bronze

Contrôle web isolé Edge headless, 1280×800 et 390×690 : sept vues (accueil, paramètres, préparatifs, trajet, camp, bilan et objectifs du bilan), zéro erreur JS, aucun débordement horizontal. Paramètres ouverts/fermés, départ et consultation du trajet ; états de camp/bilan rendus directement pour inspection. Preuves : app/work/menu-materials/smoke.json et captures *.png. Script : app/scripts/menu-materials-smoke.cjs. Pas de suite moteur ni de simulation, ZIP non reconstruit.

### Plateau compact et registre des ressources

Preuves : app/work/tabletop-refinements/smoke.json et plateau-*.png. Edge headless isolé : 1120×850, 704×850, 1280×720, 390×690 ; contenus d'objectifs et ressources sans débordement, document aux dimensions du viewport, compteurs opaques. Infobulles, pioche et affectations au clic, glisser-déposer en 1120 px. Main 204 px à 850 px de hauteur, 158 px mobile. Aucun changement moteur/asset ni reconstruction ZIP.

### Déplacement Pointer Events des jetons

Module UI TokenDrag.js, sans changement moteur/sauvegarde. Script app/scripts/token-drag-smoke.cjs, preuves app/work/token-drag/smoke.json et captures. Contrôles souris/tactile émulé : masquage source, absence de drag natif, annulations hors cible/Échap/touchCancel sans mutation, affectation, pouvoirs ciblé/global, balayage horizontal et prefers-reduced-motion. Zéro erreur JS ; 8 tests global-power/equipment/support-powers passent et syntaxe des modules vérifiée. Pas de test tactile physique ni reconstruction ZIP.

### Marges utiles et commandes discrètes

Rapport/captures : app/work/parchment-bounds/ ; script app/scripts/parchment-bounds-smoke.cjs. Corrections : bordures fixes en CSS pour préparatifs/camp/trajet ; suppression de la divergence de padding du principal prêt ; navigation de main selon défilement possible ; journal en petite icône près du titre. Web isolé 1103×850 / 390×690 : enfants bornés à la zone intérieure des panneaux, principal prêt avec douze membres sans débordement vertical et mêmes marges que non prêt, camp sain/blessé, routes dont second choix atteint après scroll mobile, flèches début/fin et ouverture/fermeture du journal. Zéro erreur JS ; syntaxe vérifiée. Règles et ZIP inchangés.

### 25 octobre — diversité et adversité (journey.8)

Règles détaillées : design/diversite-et-adversite.md ; synthèse et simulations : plans/diversite_adversite_2026-10-25.md. Approches, raccourcis blessants, cinq pouvoirs tactiques, quatre talents/recrues, nouvelles rencontres, deux échéances par région, alarme des pillards et renforts bornés. Difficultés/famine/graphe conservés ; sauvegardes historiques archivées sans migration, références journey.7 conservées.

Preuves utiles : 166 tests (16 nouveaux), deux références de voyages complets/reprises, 12 simulations ciblées Bâtisseurs avec graines 7/42 (11 victoires de bot et 1 défaite, tous les états rejoués, deux comparaisons moteur ordinaire), UI isolée 1103/704/390 px : choix/refus/reprise, dangers, sept soutiens, conservation ancienne sauvegarde ; zéro erreur JS capturée. Sources des preuves : app/work/diversity/ et nouveaux scripts diversity-*. Les simulations ne mesurent pas les taux humains ni le plaisir ; pas de téléphone physique ou de partie humaine complète. Web actualisé, ZIP Electron non reconstruit.

### Distribution testeurs 0.2.0 — 25 octobre

ZIP actuel : app/out/testers-journey8/make/zip/win32/x64/Canaan-win32-x64-0.2.0.zip ; 188 279 373 octets, SHA256 83dbbcceffa3336320c75cdd52dbcd4e3d8ccf6af60f9a8ea111994bdcd9a081. Trois documents inclus et comparés aux sources : LISEZ-MOI, GUIDE-DE-JEU, TESTER-CANAAN. Aide actualisée, questionnaire volontaire et parcours comparables ; règles inchangées.

Exécutable réel sur profil distinct : version 0.2.0, aide des trois modes en bureau/390 px, fermeture/reprise exacte avec approche en attente, engagement puis défaite réelle et export JSON graine/difficulté/règles. Aucune requête externe ni erreur JS. Script reproductible app/scripts/testers-release-smoke.cjs ; preuves app/work/testers-0.2.0/{smoke,package,zip}.json et captures. ASAR 170 entrées, sources comparées par empreinte, documents du ZIP identiques, dossiers de développement exclus. Un test desktop ciblé et syntaxe réussis ; aucune suite moteur ni simulation relancée. Autre machine et tests humains restent à faire ; sauvegarde utilisateur préservée.

### 26 octobre — illustrations distinctes et Windows 0.3.0

121 illustrations générées avec image_gen intégré : 30 personnages, 12 pouvoirs, 64 objectifs, 15 objets/ressources. Après inspection des planches, douze portraits repris pour renforcer la distinction des visages, âges et tenues. Catalogue/prompts/empreintes : design/art-direction/illustrations-2026-10-26.{md,json}. 121 WebP dans app/public/assets/illustrations/, 18 925 022 octets ; PNG et variantes initiales conservés dans app/work/illustrations/, anciens assets validés inchangés. Aucun changement de moteur, règles ou format de sauvegarde.

Six tests ciblés réussis : couverture et identité des définitions/exemplaires, fichiers réellement distincts et WebP, architecture, projection des récompenses. UI isolée 1103/704/390 px : plateau, sept régions, offres équipement/soutien/recrutement, infobulles, détails illustrés ; aucune erreur JS ni ressource manquante. Planches complètes inspectées. Correction finale du détail illustré en petite fenêtre : bordures de parchemin fixes et liste intérieure défilante ; titre/bouton bornés à la zone intérieure. Contrôle ciblé supplémentaire réussi. Preuves/scripts : app/work/illustrations/ui/, illustrations-smoke.cjs.

Exécutable réel 0.3.0 sur profil distinct : 121 images décodées, aucune requête externe ni erreur JS. ASAR 295 entrées ; toutes les images et dix sources d'intégration comparées par SHA256, fichiers de développement et PNG originaux exclus. ZIP de 207 221 292 octets : ASAR identique à l'exécutable testé, trois documents inclus et identiques. Chemin : app/out/illustrated-0.3.0/make/zip/win32/x64/Canaan-win32-x64-0.3.0.zip ; SHA256 23e89c04c78b40d887f1114c65bb320dcb6e743c0d366e9d37d3ca9904c99492. Preuves : app/work/illustrations/desktop/{smoke,package,zip}.json. Pas de nouvelle suite moteur, simulation, test humain, téléphone physique ou essai sur une autre machine.

### 26 octobre — reprise des images trop similaires, 0.3.1

38 images redessinées avec image_gen intégré : 12 personnages, 21 objectifs, 4 pouvoirs et un équipement. Cadrages, silhouettes, actions et éclairages différenciés ; 83 autres images strictement conservées, comparaison SHA256 au relevé avant installation. Sources précédentes sauvegardées dans app/work/art-distinction-2026-10-26/before/, nouvelles sorties dans generated/. Prompts exacts, fichiers et empreintes dans design/art-direction/distinction-illustrations-2026-10-26.json ; explication dans le .md associé. Sept planches avant/après inspectées ; deux ajouts après premier périmètre : Éclaireuse des lueurs et Lecture des signes.

Deux tests du catalogue passent. Contrôle UI sur profil isolé aux largeurs 1103/704/390, sept régions, offres, détails et infobulles : zéro ressource manquante et erreur JS. Captures du plateau et comparaisons inspectées. Catalogue courant de 121 WebP, 17 262 650 octets. Règles, sauvegardes et géométrie inchangées ; aucun nouveau test moteur général ou simulation.

ZIP app/out/illustrated-0.3.1/make/zip/win32/x64/Canaan-win32-x64-0.3.1.zip : 205 553 663 octets, SHA256 cd6eefb475407e8a17c1e21b49d5301adefb2a5935526be9473ead7faa566383. Exécutable réel 0.3.1 avec profil distinct : 121 images décodées hors ligne, zéro erreur JS ou requête externe. ASAR 295 entrées, sources et toutes les images comparées ; ZIP ASAR identique, trois documents vérifiés, originaux et outils exclus. Preuves : app/work/art-distinction-2026-10-26/{installation.json,ui/smoke.json,desktop/smoke.json,desktop/package.json,desktop/zip.json}. Autre machine et téléphone physique non vérifiés ; aucune mesure automatisée ne garantit à elle seule une distinction artistique suffisante.

Retouche ponctuelle suivante : voile retiré du Porteur des blessés roux avec image_gen en édition du portrait existant. Visage, pose, rouleaux, vêtements et décor conservés ; inspection du résultat puis intégration web en 512×512 WebP. 120 autres images inchangées par SHA256. Avant/après et vérification : app/work/porteur-sans-voile-2026-10-26/ ; prompt/source : design/art-direction/porteur-sans-voile-2026-10-26.json, catalogue général actualisé. Pas de suite moteur ni reconstruction du ZIP 0.3.1 pour cette image ; cette archive garde la version avec voile.

### 26 octobre — typographie et Windows 0.3.2

Trois familles intégrées localement : Cinzel Decorative pour le logotype gravé, Alegreya romain/italique pour titres, cartes et devises, Alegreya Sans pour règles/navigation/compteurs. Six fichiers TTF inchangés (1 706 820 octets), trois licences OFL et URLs/SHA256 sous app/public/assets/fonts/. Pas de service de polices à l'exécution. Styles dans typography.css, préchargements HTML, MIME TTF du serveur. Dialogues d'aide : bordures de parchemin fixes et contenu défilant, titres/boutons dans la zone d'écriture. Règles et sauvegardes inchangées.

36 vues en 1280×900, 1103×850, 900×720 et 390×690 : accueil, paramètres, préparatifs, plateau, détails, aide, trajet, camp, bilan. Noms des polices effectivement rendues contrôlés via CDP ; 45 glyphes de français/chiffres testés dans chacune des trois familles, sans police de substitution ; largeur des séries 11111 et 88888 égale. Tous les fichiers chargés, aucune requête externe ou erreur JS. Géométrie horizontale et marges intérieures des dialogues vérifiées ; contenus d'objectifs mesurés sans dépassement vertical, captures inspectées. Preuves : app/work/typography-2026-10-26/{smoke.json,font-probe.json} et captures. Syntaxe des scripts concernés vérifiée ; aucune suite moteur ni simulation pour ce lot de styles.

Windows 0.3.2 : six polices chargées et utilisées dans l'exécutable réel, sans requête externe ni erreur JS, profil de test distinct. ASAR 310 entrées, polices/licences/images/sources comparées par SHA256 ; ZIP identique à l'exécutable testé et trois documents présents. Portrait roux sans voile inclus. Archive : app/out/typography-0.3.2/make/zip/win32/x64/Canaan-win32-x64-0.3.2.zip ; 206 393 482 octets, SHA256 269e11ee4ad8278241911d0dda287b035df90ad6d575c88146ed20becb8fa47c. Preuves desktop/{smoke,package,zip}.json dans ce même dossier de travail. Sources et choix artistiques : design/art-direction/typographie-2026-10-26.md. Pas de test sur téléphone physique ou autre machine.

### 26 octobre — grand titre bronze et sel, 0.3.3

Cinzel Decorative remplacée dans le grand titre et l'en-tête par Cinzel variable, graisses 800/700. Accueil : bronze validé découpé dans le texte, patine cuivrée/olive, grain et stries ivoire évoquant le sel, contour et relief discret. En-tête simplifié en ivoire salin/ombre bronze pour préserver la lisibilité. Texte HTML conservé ; repli couleur unie et contraste forcé. Les familles de lecture, règles, sauvegardes et illustrations restent inchangées. Police Cinzel non modifiée et licence embarquées ; anciennes ressources de police conservées sans chargement actif. Détails : design/art-direction/lettrage-bronze-sel-2026-10-26.md.

Contrôle ciblé : accueil/plateau en 1280×900, 1103×850, 900×720 et 390×690, vraies polices et graisses rendues, géométrie bornée, zéro erreur JS, ressource manquante ou requête externe ; mode contraste forcé vérifié en 390 px. Captures inspectées. Preuves : app/work/bronze-lettering-2026-10-26/smoke.json. Pas de suite moteur ni nouvelle simulation pour cette retouche.

Windows réel 0.3.3 sur profil distinct : Cinzel effectivement rendue, six faces actives chargées hors ligne ; zéro erreur/requête externe. ASAR 313 entrées et sept fichiers TTF conservés, sources/licences/images comparées. ZIP identique à l'exécutable testé et trois documents vérifiés : app/out/bronze-lettering-0.3.3/make/zip/win32/x64/Canaan-win32-x64-0.3.3.zip, 206 456 518 octets, SHA256 467972df7aba6a12e2064a57366cd0ba13b44499201b41ec0ac4fa03846c2baa. Preuves desktop/{smoke,package,zip}.json dans ce même dossier de travail. Autre machine et téléphone physique non vérifiés.

### 26 octobre — parchemin du registre tourné, Windows 0.3.4

CSS resource-parchment.css : pseudo-élément décoratif à dimensions transposées et rotation 90°, texture de parchemin existante, rouleaux en haut/bas. Contenu du registre non transformé. Bordures/marges et placement des commandes conservés, décor sans capture des événements de pointeur. La barre compacte reçoit la même orientation. Aucun asset bitmap, règle ou format de sauvegarde modifié.

Scénario ciblé 1280×900, 1103×850, 900×720 et 390×690 : dimensions/rotation du décor, boutons droits et hit-test dans leurs limites, absence de débordement horizontal, pioche/journal ouverts et fermés ; zéro erreur JS. Captures inspectées. Preuves : app/work/resource-parchment-2026-10-26/smoke.json et plateau/registre-*.png. Pas de suite moteur ni simulation pour ce changement visuel.

Exécutable réel 0.3.4 avec profil séparé : orientation confirmée et contenu droit, six faces locales chargées, zéro erreur JS, ressource manquante ou requête externe. ASAR 314 entrées, sources/images/polices/licences comparées, ZIP et trois documents identiques à l'exécutable testé. Inclut l'accroche « Forgez votre chemin. ». Archive app/out/resource-parchment-0.3.4/make/zip/win32/x64/Canaan-win32-x64-0.3.4.zip : 206 456 886 octets, SHA256 eb04226c1b6fb2e50e817d795cbb3df029d4d048a174c79fa1ee55f497b6a17a. Preuves desktop/{smoke,package,zip}.json dans le même dossier de travail. Autre machine et téléphone physique non testés.

## Gravures bleues des cartes à effet — 27 octobre

Nouvel asset bronze-medallion-runes-blue.png généré avec image_gen depuis le médaillon original conservé. Lumière bleue dans les gravures triangulaires et points ; matière bronze conservée pour distinguer la future rareté de l'effet spécial. Variante dorée écartée. Intégré au composant partagé TokenFace (main et offres), pour pouvoirs, talents et équipements. Ancien masque de surbrillance retiré. Prompt et provenance : design/art-direction/runes-bleues-2026-10-27.json.

Contrôle UI isolé en 1103 et 390 px : carte ordinaire, talent, équipement et pouvoir, chargement des images, absence de masque et zéro erreur JS/HTTP. Captures et preuve : app/work/blue-runes-2026-10-27/. Règles et sauvegardes inchangées ; ZIP Windows 0.3.4 non reconstruit pour cette retouche.

## Stèle principale et pouvoirs hexagonaux — 27 octobre

Intégrés au web : fond calcaire sans texte avec frise gravée et caravane en bas-relief pour le principal ; pouvoirs en bronze hexagonal, gravures bleues, illustration découpée en hexagone. Membres ronds conservés ; composant partagé main/offres et clones de glisser-déposer. Bords latéraux des illustrations secondaires fondus par masque CSS. Aucun changement de règles, sauvegarde ni données de rareté. Assets originaux conservés. Prompts image_gen : design/art-direction/stone-and-powers-2026-10-27.json.

Contrôle isolé 1103/914/390 px, cas membre ordinaire/talent/équipement/pouvoir, sources des fonds, chargement et largeur du document ; zéro erreur JS/HTTP, captures inspectées. Preuves : app/work/stone-and-powers-2026-10-27/. Syntaxe TokenFace vérifiée. ZIP Windows 0.3.4 reste antérieur.

## Lisibilité des objectifs secondaires — 27 octobre

OU mis en évidence ; infobulle top-layer donnant conditions, gains, coût et blessures éventuelles de chaque approche. Phrase « Gains selon l’approche choisie » retirée. Menaces locales et échéances remplacées par des boutons avec icônes, quantités et explication individuelle au survol, focus ou toucher ; échéance affichée avec son effet (ex. T3, −2 vivres). Titres rentrés dans la zone sûre du parchemin, hauteur adaptée aux retours à la ligne. Stèle principale conservée.

Preuves : app/work/objective-signals-2026-10-27/ (1103/1001/914/390 px, interactions OU et deux dangers, cadrage des titres, zéro erreur JS/HTTP) ; quatre tests reward-icons/objective-types réussis, syntaxe des composants vérifiée. Partie utilisateur non touchée ; règles inchangées.

## Registre et lettrage ancien — 27 octobre

IM Fell English remplace Alegreya pour les titres et noms, police locale OFL originale ; lecture des règles et nombres conservée. Quatre cadres SVG et symboles propres aux piles ; commandement en hexagone bronze. Récompenses : icônes nettes et quantités sur le plateau, illustration détaillée dans les infobulles. Documentation : design/art-direction/registre-et-lettrage-2026-10-27.md.

Vérifications : quatre formats, fonte réellement rendue via navigateur, quatre symboles, infobulle illustrée, ouverture/fermeture des quatre piles sur téléphone, zéro erreur JS/HTTP ; deux tests reward-icons réussis. Preuves app/work/engraved-ledger-2026-10-27/. Règles/sauvegardes inchangées, ZIP 0.3.4 antérieur.

## Bonus et dangers séparés — 27 octobre

Objectifs secondaires : bonus/récompenses et états sûrs à gauche sur fond vert (--good), blessures et échéances à droite sur fond rouge (--bad). Quantités, icônes et infobulles conservées ; pas de mutation des règles. Colonnes bornées, badges adaptables aux petits écrans. Contrôle dédié bonus-and-danger-smoke.cjs : 1103/1001/914/390 px, positions et couleurs réelles, absence de chevauchement, interactions et infobulles préservées, zéro erreur JS/HTTP. Preuves app/work/bonus-and-danger-2026-10-27/.

## Finition responsive et petits symboles — 27 octobre

Choix de caravane compacté sur bureau sans masquer le contenu ; zéro défilement vérifié en 825/1001/1162 × 850. Seuils centrés et jetons bonus/dangers rapprochés des bords, cerclage bronze et badge sablier patiné ; vert/rouge conservés. Vivres : pictogramme et quantité sur une ligne, miniature retirée. Symboles des piles simplifiés (cartes empilées, retour de carte, cœur épuisé, crâne). Captures inspectées et pile-help-smoke.cjs réussi en quatre formats avec infobulles/listes. Preuves : app/work/pile-help-2026-10-27/ et app/work/selection-polish-*.png. Règles/sauvegardes inchangées.

## Aperçu des membres affectés — 27 octobre

Survol/focus d’un petit jeton : copie agrandie du jeton avec portrait, domaines et PV réels ; effets de talent/équipement dans une bulle adjacente si présents. Petit jeton conservé sur l’objectif. Popover top-layer hors flux, borné à la fenêtre, sans interception du pointeur ; clic conserve la fiche de détail. Contrôle assigned-preview-smoke.cjs sur profil isolé : 1140/825/390 px, membre ordinaire et à effet, survol/focus/clic, absence de déplacement du plateau, zéro erreur JS. Captures app/work/assigned-preview-*.png inspectées. Règles et partie utilisateur inchangées.

## PV blessés et choix de route en pierre — 27 octobre

Petits jetons affectés : badge PV rouge lorsque hp < maxHp, y compris sur le principal ; valeurs et aperçu inchangés. Écran trajet : carte/parcours sur son parchemin, destinations candidates dans des blocs de pierre distincts avec boutons bronze. Fond vectoriel texturé créé pour le projet (route-stone-block.svg), sans texte peint ; camp conservé. Contrôle route-stones-smoke.cjs isolé en 1140/825/390 px : carte hors des blocs, cadrage des textes/boutons, choix de destination, membre blessé vs intact et zéro erreur JS/HTTP. Captures app/work/route-stones-*.png inspectées ; syntaxe des composants vérifiée. Règles et sauvegardes inchangées.

## Illustrations régionales des stèles — 27 octobre

La caravane unique était peinte dans le fond de pierre. Nouveau fond vide main-objective-stele-empty.png, original conservé, édité avec image_gen ; prompt/provenance : design/art-direction/main-regional-reliefs-2026-10-27.json. Illustration réelle de chaque principal réaffichée en couche séparée, masque doux et filtre SVG pierre/relief conservant les volumes. Sept images différentes chargées selon region.id + objectif.id. main-relief-smoke.cjs : sept régions, fonds chargés et affichés, contrôle mobile, zéro erreur JS/HTTP ; captures app/work/main-relief-*.png inspectées. Règles et sauvegardes inchangées.

## Textes d’ambiance dans les aperçus — 27 octobre

Corpus de l’autre agent conservé sans réécriture : catalogue de 109 entrées dans app/src/content/v2/narrative.js. Affichage des textes des 42 cartes (30 membres/recrues, 12 pouvoirs) et des trois domaines d’équipements dans les panneaux de survol main/affectés. Paragraphes italiques séparés des effets par un filet, aucune règle modifiée. Les 64 textes d’objectifs sont conservés dans le catalogue mais pas encore affichés. Résolution par definitionId puis par nom pour les exemplaires/recrues. Vérification des 42 correspondances (identifiant/nom), trois équipements et repli inconnu ; contrôles hand-preview-smoke.cjs et assigned-preview-smoke.cjs réussis en 1140/825/390 px, captures inspectées, zéro erreur JS.

28 octobre — Dépôt pesant : token-placement-smoke.cjs (origine, source masquée, impact, nettoyage et mouvement réduit) et token-drag-smoke.cjs (souris/tactile, annulations, pouvoirs). Tests isolés, aucune règle changée.

28 octobre : route-stones-smoke (1140/825/390, choix et marges) ; scroll-resolution-smoke (rouleaux, géométrie stable, commit/nettoyage, mouvement réduit). Règles et partie utilisateur inchangées.

## 28 octobre — récits de voyage, Windows 0.4.2

Prologue et sept épilogues intégrés aux écrans existants. Quatre tests ciblés, 24 vues web et 24 vues Windows, sauvegarde inchangée/reprise au camp, zéro erreur ou requête externe ; 330 fichiers conformes au manifeste. [Rapport](../design/recits-de-voyage-2026-10-28.md). Preuves : app/work/journey-stories-2026-10-28/.

## 28 octobre — parchemin animé, Windows 0.4.3

Ouverture 1,1 s et encre progressive ; espace réservé et mouvement réduit. Quatre tests ciblés, neuf animations + neuf vues sans mouvement, 24 vues narratives web puis Windows ; pagination sans relance, sauvegarde inchangée, zéro erreur/requête externe. 330 fichiers conformes au manifeste. [Rapport](../design/parchemin-anime-2026-10-28.md).

28 octobre : assertion explicite sans rouleaux au commit du remplacement ; mains de 1/3/17 cartes en 1053/390 px, centrage et accès au premier jeton vérifiés.

## 28 octobre — correction du parchemin, Windows 0.4.4

Rouleaux artificiels et texte découpé supprimés ; cadre solidaire du papier, texte après ouverture. Neuf animations/neuf vues sans mouvement, 24 vues Windows et captures intermédiaires inspectées ; sauvegarde inchangée, zéro erreur ou requête externe. 330 fichiers conformes au manifeste. [Rapport](../design/parchemin-anime-2026-10-28.md). Preuves : app/work/scroll-animation-fix-2026-10-28/.

28 octobre : scroll-resolution-smoke valide aussi rouleaux sortants, papier révélé et nettoyage de l’ouverture, avec mode réduit.


## 29 octobre 2026 — refonte des objectifs journey.9

[Rapport](refonte-objectifs-resultats-2026-10-29.md) et [catalogue des 64 secondaires](../design/catalogue-objectifs-journey9-2026-10-29.md). Suite complète 189/189 après intégration, tests complémentaires après ajout des sources au journal. Deux pilotes de 12 et deux matrices de 108 ; seconde matrice motivée par zéro tentative exceptionnelle dans le premier bot, politique objectives.2 corrigée. Dernière comparaison : rapide 18/36, prudent 12/36, opportuniste 6/36, zéro erreur/limite ; 36 relectures avec moteur ordinaire et relecture finale des 108 journaux. Diagnostics : 18 sorties Namar et cinq états naturels de Canaan, mêmes préfixes de commandes.

UI isolée : sept régions en 1140/825/390 px, fiches, clic et geste pointeur, reprise sans changement, traces de préparatif acquis, cumul local/global et deux offres d’équipement ; mouvement réduit en 390 px. Preuves neuves : app/work/objectives-refactor-2026-10-29/. Référence journey.8 et manifeste conservés, fixtures historiques intactes, aucun asset validé modifié, partie utilisateur préservée. Aucun ZIP/publish/commit global. Essais humains et illustrations exceptionnelles dédiées restent à faire.


## 29 octobre 2026 — rééquilibrage journey.10

[Rapport](reequilibrage-objectifs-resultats-2026-10-29.md). Gel de Rémat : fragile → robuste, période 2 et dégât 1 conservés ; aucune autre règle du joueur modifiée. Variantes de protections et conditions exceptionnelles rejetées après diagnostics ; politique objectives.4 avec prévision visible de vivres/croissance. Les anciennes estimations Namar/Audience sont nuancées par l’usage corrigé des pouvoirs.

198/198 tests, 36 journaux candidats rejoués à état de bilan/composition identique dans la production, 12 comparaisons au moteur ordinaire pendant l’élargissement ; neuf paires de vagues, 90 sorties protections et 76 sorties/fins exceptionnelles définitives. 36 voyages fixes : mêmes issues 5/2/2 par profil sur 12 ; épuisements dus au gel 21 → 9, contre-exemples de PV finaux consignés. UI Rémat en trois formats et trois traces, clic/glisser/reprise/écran final, zéro erreur. Preuves et SHA256 des sources figées sous app/work/objectives-rebalance-2026-10-29/. Sauvegardes et fixtures journey.9 conservées, aucune migration silencieuse ni ZIP/publication/commit global.
## 31 octobre — illustrations des objectifs de campagne

72 objectifs et trois variantes sans Aram/Sévra raccordés. 64 nouveaux WebP, réemplois explicites et portraits partagés ; [galerie, provenance et limites](../design/art-direction/campagne-illustrations-livraison-2026-10-31.md). Sept tests ciblés, syntaxe, 45 plateaux/trois fiches en trois formats puis 18 plateaux/trois fiches pour le dernier cadrage ; 75 clés décodées, aucune mutation d’état/stockage de test, aucune erreur JS/HTTP ni requête externe. Quatre planches inspectées. Pas de règles, simulation ou ZIP modifié dans ce lot ; carte/ambiances de finition séparées.

## 30 octobre — première tranche de campagne expérimentale

Héros reportés sur demande utilisateur. `campaign.1-dev`, menu/sauvegarde indépendants, Canaan assiégée → halte → Sarel, XP/promotions, deux objets, famine distincte, antagonistes, faits/digue et réessai de chapitre. [Contrat](../design/campagne-contrat-v1.md), [rapport et preuves](campagne-tranche-resultats-2026-10-30.md). Suite initiale 216/216 puis contrôles ciblés des dernières évolutions ; 36 fins de tranche/36 rejeux sans erreur ni limite, aucune famine/promotion naturelle (tests ciblés dédiés). Edge isolé : 12 vues en trois formats, clic/dépôt/reprise/soins/halte, voyage rapide de test conservé, zéro erreur JS/HTTP. Pas de ZIP ni d’asset produit. Héros, unités/objectifs de bénédiction, catalogue définitif et extension restent ouverts à cette livraison.

## Tazir — troisième chapitre jouable

`campaign.3-tazir-dev`, Canaan/Sarel/Tazir avec deux haltes, même caravane, refuge/principal à croissance, Prévôt facultatif et quatre secondaires. Choix de sortie vivres/soins ; gain unique automatique sans acquittement. Fin sauvegardée/exportable et cinq confrontations présentées sans départ possible. [Contrat](../design/campagne-tazir-contrat-v1.md), [rapport](tazir-resultats-2026-10-30.md). Suite 246/246 puis 48 ciblés ; dix parcours/trois chapitres et dix rejeux identiques, aucune erreur/limite/famine dans ce pilote. Douze vues UI en trois formats, transition/choix/reprise, sauvegarde voyage de test conservée, zéro erreur JS/HTTP et débordement. Preuves sous `app/work/tazir-2026-10-30/`. Anciennes campagnes et preuves préservées sans migration. Aucun nouveau portrait, asset de région, bonus sacré gratuit ou ZIP Windows ; paramètres expérimentaux et essais humains restent ouverts.

## 30 octobre — cinq héros intégrés

Portraits dédiés ajoutés ensuite : cinq appels intégrés image_gen, originaux PNG préservés, cinq WebP 768×960 avec SHA256 et prompts exacts dans [la provenance](../design/art-direction/heroes-portraits-2026-10-30.json). Résolution héroïque dans sélection/jetons/fiches, portraits ordinaires et règles inchangés. Six tests ciblés ; galerie et fiche en UI isolée, trois formats, clavier/retour/départ/sauvegarde voyage, zéro erreur JS/HTTP et débordement, captures inspectées sous `app/work/hero-portraits-2026-10-30/ui/`. [Rapport](../design/art-direction/heroes-portraits-2026-10-30.md). Aucune suite générale, simulation ou reconstruction Windows pour ce lot d’images.

Retouche UI suivante : écran héros distinct après bannière/paramètres, grands portraits dans cadres bronze CSS, talents du héros choisi dans un panneau réservé, retour conservant les choix. Script `app/scripts/hero-selection-ui.cjs`, serveur/profil Edge isolés, trois formats 1140/825/390 et captures inspectées. Contrôles retour/clavier/départ avec bonnes options, aucune sauvegarde avant départ, voyage de test préservé, zéro erreur JS/HTTP ni débordement. Preuves sous `app/work/hero-selection-2026-10-30/`. Aucune règle, image validée ou archive Windows modifiée ; pas de suite générale ni de matrice relancée pour cette retouche.

`campaign.2-heroes-dev`, sélection en cartes en plus de la bannière, cinq passifs/actifs, échec immédiat après protections, checkpoint par chapitre confirmé. Anciennes campagnes sans héros conservées sans conversion. [Contrat](../design/campagne-heros-contrat-v1.md), [rapport](heros-resultats-2026-10-30.md). Suite complète 235/235 puis 41 ciblés après les derniers cas de seuil/transition/réessai. Pilote 21 cas/21 rejeux, 15 fins de tranche/six défaites héros, six réessais vérifiés, aucune erreur/limite ; une seule graine et politiques limitées. Edge isolé : 19 vues, cinq actifs exécutés en trois formats, clavier et reprise pendant décision, sauvegarde voyage identique, zéro erreur JS/HTTP. Captures inspectées. Pas de modification des portraits ni de ZIP reconstruit ; valeurs expérimentales et essais humains ouverts.

## 31 octobre 2026 — textes de campagne et Eshara

Retrait ciblé des commentaires de conception dans campaign.js, confrontations.js, return-chapters.js et écran des routes. Aucun changement de seuil, danger ou récompense. Prévision corrigée : réserve locale prioritaire, embranchements libres identifiés, retour fixe complet, dernière confrontation vers Méren, finale sans avenir explicite ; nettoyage interrégional. Version campaign.8-foresight-dev, anciennes campagnes refusées sans migration et archivage existant conservé ; journey.11 inchangé.

Contrôles : `node --test tests/v2/heroes.test.js tests/v2/campaign.test.js tests/v2/names.test.js` : 39/39 ; après ajout des cas affectation et rejeu Eshara, `node --test tests/v2/heroes.test.js tests/v2/campaign-session.test.js tests/v2/campaign-escalation.test.js` : 28/28. Le fichier héros commun comporte 20 tests au premier passage et 22 au second ; ces totaux ne représentent pas 67 tests distincts. `node --check` sur V2App.js, CampaignScreens.js, presenters.js : succès. Recherche des formulations ciblées : aucune occurrence restante dans les catalogues actifs concernés. Pas de test UI visuel (accès navigateur indisponible lors de l’audit), ni simulation, ni ZIP.

## 31 octobre 2026 — affectations simultanées

V2App applique et sauvegarde immédiatement une affectation si son seul événement est assigned et que la phase reste playing sans décision. AssignmentMotion anime les déplacements indépendamment, sans snapshot ni commande différée ; arrivée masquée jusqu’à la fin et resynchronisée après reconstruction du DOM. Vol de 540 ms à 1×, cible du membre plutôt que centre commun de l’objectif, pas de rebond bloquant. Source de dépôt conservée pour le repli séquentiel. Conséquences supplémentaires, choix et échec conservent le directeur existant ; END_TURN/pouvoir termine les vols avant sa présentation. Menu/annulation et onglet masqué nettoient les vols ; mouvement réduit sans vol ni délai. Aucun changement moteur/règles/sauvegarde.

Preuves : `node --test tests/v2/assignment-motion.test.js` 4/4 (garde sur événements moteur réels, deux vols simultanés, remplacement DOM, nettoyage/annulation/mouvement réduit, contrôleur et END_TURN) ; `node --test tests/v2/resolution-order.test.js tests/v2/heroes.test.js` 24/24. `node --check` V2App.js, AssignmentMotion.js, TokenPlacement.js réussi. Vérifications automatisées avec doubles DOM ; trajectoires et fluidité à l’écran non vérifiées faute d’accès navigateur. Pas de suite générale, simulation ni ZIP.

## 31 octobre 2026 — flèches temporaires

EffectArrow crée un SVG fixe non interactif, avec trajectoire incurvée et pointe, coupé aux bords des objets. Affectation au clic pendant le vol (y compris parallèle), aucune flèche redondante au dépôt ; métadonnées du geste conservées dans les WeakMap de présentation. Pouvoir ciblé : lien depuis la carte vers l’objectif au lancement, avant ses effets. Dangers : entrée/local depuis leur objectif, vague depuis le principal, antagoniste retrouvé par titre exact enregistré. Interception : protecteur vers protégé ; protection d’entrée Hador : héros vers compagnon. Aucun effet moteur ni source causale inventée, aucune prévision des victimes de famine. Impact visuel du membre atteint activé pour les dangers identifiés. Flèches sous les panneaux, non focalisables et hors flux ; nettoyage avec les animations/annulations, repositionnement au défilement/redimensionnement, mouvement réduit statique pour les effets. Pas de prévisualisation de flèche pendant le choix de cible avant validation.

Preuves : `node --test tests/v2/effect-arrow.test.js tests/v2/assignment-motion.test.js` 8/8 ; après ajustement de géométrie pour membres adjacents, `node --test tests/v2/effect-arrow.test.js` 4/4. Vérifient géométrie/directions, omission des sources inconnues, overlay/listeners/nettoyage/mouvement réduit, clic/dépôt après capture et compatibilité des vols. `node --check` RegionEffects.js, EffectArrow.js et TokenPlacement.js réussi. Tests avec doubles DOM ; aucun contrôle visuel navigateur dans ce lot, ni simulation ni paquet Windows.

## 31 octobre 2026 — lisibilité et rythme de présentation

Prévision avant pose via commande moteur sur copie : contribution contextualisée, conditions obtenues, blessures/protections immédiates, risque fatal et décisions suspendues. Pour les pouvoirs ciblés, validité vérifiée par le moteur et coût local affiché. Panneau hors flux avec lien ARIA temporaire, flèche prospective valide/invalide (invalide rouge pointillée) ; aperçu au drag sans flèche doublant le geste. Fermeture au clic, sélection globale, reconstruction, annulation et masquage. Aucun danger de fin de tour ou victime de famine prédit ; règles inchangées.

Présentation : pertes et hausses de seuil en danger, victime de blessure mise en évidence même sans source identifiable, épuisement vers sa pile. Regroupement visuel des XP et mouvements adjacents ; défausse, nouvelle pioche, mélange éventuel et récupérations conservent leur ordre. Antagoniste neutralisé avec message/badge propres et menace inactive également dans les fiches. Promotion sur le membre, début de tour explicite, entrée de région moins échelonnée. Plateau de campagne conservé pendant la clôture, brève apparition de halte/bilan ensuite. Mode réduit : suppression des vols, cadence d’entrée groupée, pas de défilement animé de main.

Preuves : contrôles initiaux affectations/flèches/ordre 10/10 ; `node scripts/check.mjs` : 253 modules, ressources présentes. `node --test > work/presentation-feedback-tests-2026-10-31.log 2>&1` : 285/285. Après finitions (antagoniste et accessibilité des aperçus), `node --test tests/v2/presentation-feedback.test.js` : 11/11 ; syntaxe ciblée BatchEffects, TargetPreview, RegionBoard, ObjectivePreview et V2App réussie. Tests sur états moteurs réels et doubles DOM : invariance de graine/état/checkpoint, blessures fatales/protection, approches/pouvoirs invalides, ordre des snapshots, nettoyage des overlays/listeners/descriptions, présentation groupée et cibles d’effets. Aucun changement domaine, règles ou protocole de sauvegarde.

Limites : nouvel essai du navigateur intégré vers le serveur de test 127.0.0.1:5175 terminé en ERR_CONNECTION_TIMED_OUT. Tentative de démarrage sur ce port refusée EADDRINUSE ; aucun processus existant arrêté. Aucun contrôle visuel nouveau, aucune mesure de FPS, aucune partie utilisateur ouverte ou remplacée. La vérification bureau/mobile en mouvement et le ZIP Windows restent distincts.

## 31 octobre 2026 — onglet et captures réelles

Serveur de test lancé hors restriction réseau sur 127.0.0.1:5176 : accès IAB opérationnel, onglet marqué livrable. Campagne test distincte : Hador, Bâtisseurs, graine 42, tour 1. Captures 740×884 : `app/work/screenshots-improvements-2026-10-31/01-prevision-blessure.jpg` (Eshara entrée 2→1 PV), `02-prevision-contribution.jpg` (Aban Travail 3/5) et `03-cible-impossible.jpg` (pouvoir sur groupe vide, flèche rouge pointillée). Sélection et focus clavier réalisés dans le jeu, aucune injection DOM ni état moteur ; aucune affectation ni fin de tour. Ces captures valident l’affichage des aperçus/flèches à ce format, pas la fluidité générale. Les échecs locaux consignés plus haut précèdent ce lancement hors restriction.

## 31 octobre 2026 — slop et coupures après retour utilisateur

Constats reproduits sur le plateau de test : titre principal hors de sa ligne de 28 px ; participants d’objectifs secondaires à 630–671 px pour des cartes finissant à 610 px ; antagoniste débordant aussi à 1140 px. Mobile antérieur : objectifs inférieurs jusqu’à 1004 px pour un plateau finissant à 607 px. Correction de la grille interne et du mode mobile campagne (deux objectifs majeurs côte à côte, quatre secondaires dans le reste de la surface). Après correction : participants à 602 px pour cartes finissant à 610 px au format étroit ; sur mobile, dernière carte à 591 px et participants à 583 px, plateau à 607 px ; aucun groupe hors carte au contrôle bureau. Aucun défilement de plateau ajouté.

Prévision raccourcie sans +0 ni rappel répétitif, blessure d’entrée explicite et prénom. Causes de refus distinctes : groupe vide, commandement insuffisant, aucun blessé ou objectif terminé. Position au-dessus si l’espace sous l’en-tête suffit, sinon en dessous de la cible avant recours au bord de fenêtre. Journal latéral et complet issus des mêmes lignes : événements adjacents regroupés, aucun remplissage pour événement technique. Accroche du menu remplacée par une consigne concrète, ancien libellé première tranche retiré ; titres génériques des effets supprimés lorsqu’un texte suffit.

Vérifications : `node --test tests/v2/presentation-feedback.test.js` 14/14 ; syntaxe V2App, TargetPreview, RegionEffects, RegionResources et JournalEntries réussie. Navigateur réel : 390×844, 740×884 et 1140×884 ; captures `04-prevision-corrigee.jpg`, `05-mobile-sans-coupure.jpg`, `06-refus-explicite.jpg` dans `app/work/screenshots-improvements-2026-10-31/`. Connexion navigateur rétablie après réinitialisation de sa session de contrôle ; rechargement et reprise de la campagne test existante, aucune affectation ni fin de tour. Taille par défaut restaurée, onglet conservé. Pas de suite complète répétée ni de simulation : règles et domaine inchangés. Les scènes avec de nombreux participants, autres chapitres et résolutions complètes ne sont pas couvertes par ces seules captures.

## 31 octobre 2026 — audit des menus

Marges de parchemin et hauteurs rigides corrigées ; menus longs déroulés dans la page entière, camp à deux blessés par page sur mobile sans rangée vide ni découpe interne. Portrait sélectionné recentré au premier affichage, navigation clavier conservée. Boutons, statistiques et actions autorisent les retours à la ligne. Accroches décoratives de préparation supprimées, bannière présentée par son effet, paramètres fermés par « Fermer », reprise sans phase technique brute ; bilans et halte raccourcis sans changer les règles.

Preuves : 15 états des composants réels, dont états tardifs synthétiques isolés sans stockage, en 320×690, 390×844, 740×690 et 1140×884. Les 60 contrôles DOM ne détectent ni débordement horizontal du document ni textes/boutons hors d’un ancêtre masquant ; le défilement naturel des longues pages est volontaire. Mesures : app/work/menu-audit-2026-10-31/layout-checks.json. Captures représentatives inspectées : accueil campagne, héros, route, camp, bilan et victoire ; captures conservées dans ce dossier. Navigation héros au clavier (End), pagination des blessés et des objectifs, fermeture des paramètres contrôlées. Tests run-options et heroes : 28/28 ; syntaxe ciblée CaravanSelection, HeroChoices, AudioSettings, CampaignScreens, JourneyScreens, EndScreen et V2App réussie. Pas de nouvelle suite générale ni simulation, domaine inchangé.

Format navigateur restauré, onglet réel rechargé et laissé sur l’accueil campagne avec reprise disponible. Aucune affectation, aucun tour ni nouvelle campagne lancés. Les contrôles de géométrie et captures ne constituent pas une partie complète ni une mesure de fluidité. Assets et sauvegardes non modifiés par ce lot.

## 4 novembre 2026 — offres de cartes et routes

À 320 px, les colonnes des offres font 102 px chacune. Les médaillons adoptent cette largeur et les actions se répartissent sur deux lignes sans débordement horizontal. La carte seule est centrée. Le navigateur a confirmé la pagination et l’accès aux actions sur une offre isolée à 320×690 et 1140×690. Les boutons des deux premières destinations tiennent dans leurs cartes à 320 px. Capture dans app/work/menu-audit-2026-10-31/recrutement-320.jpg. 17 tests ciblés réussis (recruitment, skip-reward et journey). Le scénario de mise en page utilise les composants du jeu avec des actions de test et aucun stockage.

## 4 novembre 2026 — revue visuelle

Quinze états isolés de menus et fins de partie capturés à 390 et 1140 px. Campagne de test graine 42, Maïra, jouée jusqu’au tour 2 pour examiner le ciblage, une affectation, une fiche et le journal. Le [rapport illustré](../app/work/revue-visuelle-2026-11-04/revue.md) consigne les mesures et les priorités. Le bandeau coupé à 320 px, la taille des aperçus et le sixième raccourci sont les premiers sujets relevés.

## Suite de la revue visuelle du 4 novembre 2026

Les actions et le ciblage du plateau ont été vérifiés dans une campagne de test, dont l’affectation par la touche 6 aux Magasins du canal et l’accès au journal à 320 px. Le bandeau atteint au plus x=303 px pour ses boutons. Sur téléphone bas, les cartes d’objectif gardent leur hauteur minimale et défilent dans la zone existante. À 390 px, les boutons des routes commencent à y=420 et 693 au lieu de 868 et 1135. Le départ de la halte commence à y=401 au lieu de 999, le réessai à 167 au lieu de 765 et le départ avec le héros à 742 au lieu de 996. Sept vues isolées mesurées à 390 et 1140 px. Ouverture de la carte, du registre, du récit et des détails de confrontation vérifiée. Captures sous app/work/revue-visuelle-2026-11-04/corrections/. Contrôle de 256 modules et 50 tests ciblés réussis. Les états tardifs du banc ne simulent pas une campagne entière.

## 4 novembre 2026 — parchemins de campagne

À 390 px dans une campagne isolée, le panneau d’ouverture passe d’une révélation partielle avec texte transparent à un parchemin entièrement visible aux mêmes dimensions. Le bouton mène au plateau. Le banc de test montre le déploiement du récit de victoire et le panneau de reprise après défaite. Le CSS applique la préférence de mouvement réduit. Tests campaign et finale, 16/16, et syntaxe ciblée réussis.

## 8 novembre 2026 — accueil

Deux boutons de mode donnent la longueur du voyage et de la campagne. Accroches génériques et pied de page retirés. Reprise directe, nouveau voyage et détail dépliable de sauvegarde conservés dans le parcours. Neuf contrôles navigateur sur états neuf, reprise et erreur à 320, 390 et 1140 px, aucun débordement horizontal ou bouton tronqué. Les états de reprise et d’erreur utilisent un banc isolé. Navigation réelle vers campagne, choix de caravane et paramètres vérifiée sans lancer de partie. Syntaxe V2App réussie. Captures sous app/work/accueil-2026-11-08/. Format navigateur restauré.

## 8 novembre 2026 — menu Campagne

Menu ramené au titre Campagne, à ses actions et au retour vers l’accueil. La reprise est prioritaire lorsqu’elle existe. Le détail de sauvegarde est dépliable. Neuf vues contrôlées à 320, 390 et 1140 px, aucun débordement horizontal, toutes les actions dans le premier écran. États de reprise et d’erreur isolés. Nouvelle campagne vers la préparation et retour à l’accueil contrôlés par les commandes du jeu. Syntaxe CampaignScreens réussie. Captures campagne-*.jpg sous app/work/accueil-2026-11-08/. Format navigateur restauré.

## 8 novembre 2026 — récapitulatif sauvegardé

Panneau alimenté par l’état validé à la restauration et la dernière sauvegarde réussie. Chapitre, phase, héros, bannière, difficulté, vivres, membres, épuisés et compteurs de progression. Trois contrôles de disposition à 320, 390 et 1140 px sans débordement horizontal. Campagne de test sur port 5191, graine 42, Maïra. Récapitulatif identique avant et après rechargement, reprise vers le plateau vérifiée. Trois tests campaign-session et syntaxe V2App/CampaignScreens réussis. Capture de démonstration Hador dans app/work/accueil-2026-11-08/campagne-recap-1140.jpg.

## 8 novembre 2026 — présentation antagoniste et fermeture des récits

Les dialogues de présentation de chapitre se referment avant de rendre le plateau accessible. Gestion des doubles fermetures et de l’annulation par un nouveau dialogue, mouvement réduit immédiat. Ouverture observée en cours dans le navigateur puis fermeture par Continuer et dialogue effectivement fermé. Médaillon antagoniste à la place du parchemin, fiche conservée. Cadre exceptionnel retiré, sceau local renforcé. Contrôle 390 et 1140 px sur campagne isolée graine 42. Fiche d’Aram ouverte et fermée, enfants de sa carte dans ses limites au contrôle mobile. Syntaxe Dialog réussie. Capture antagoniste-detail.jpg sous app/work/accueil-2026-11-08/.

## 8 novembre 2026 — halte remaniée

Récit sur parchemin à bord fixe dans une colonne, trois activités dans l’autre. Gains et limites séparés, choix retenu marqué et activités restantes verrouillées. Destination au-dessus, départ près du choix, accomplissements et registre dépliables en dessous. À 800 px et moins, les colonnes s’empilent. Quatre contrôles à 320, 390, 740 et 1140 px sans débordement horizontal des documents ni des cartes. Banc de halte synthétique avec moteur réel, sans stockage. Fourrager active le départ puis LEAVE_CAMP entre aux digues de Sarel. Consultation des 12 membres et des faits vérifiée. 35 tests campaign/heroes et syntaxe CampaignScreens réussis. Captures sous app/work/halte-2026-11-08/.

## Essai de la PR #1 — 4 décembre 2026

- Révision 5725df0, branche locale codex/pr-1 ; main conservée, aucune fusion ni push.
- Depuis app/ : node --test, 315/315 réussis ; journal local ignoré pr-1-tests.log.
- Serveur isolé 127.0.0.1:5188, lanceur web dans le navigateur intégré, format bureau 1280 × 720 observé. Profil 3 libre utilisé ; aucune action sur la sauvegarde du profil 1.
- Campagne Bâtisseurs/Maïra : introduction, plateau et guide affichés ; Dalia affectée au four (4/4 Travail), paramètres ouverts, sauvegarde et retour au lanceur, reprise avec Dalia toujours affectée.
- Limites : aucun tour résolu, aucune manette réelle, aucun contrôle mobile ou lancement du script Windows natif. Aucun exécutable régénéré.

Suite à la validation utilisateur : fusion dans main (8e4d8b7) et push GitHub effectués. Contrôles complémentaires réussis : 276 modules, syntaxe de launcher/launcher.js et analyse PowerShell de Canaan.ps1, serve-windows.ps1 et Installer-raccourci.ps1. Aucun changement de code depuis ces contrôles.
