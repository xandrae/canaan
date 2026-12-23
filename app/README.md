## Retour : coordination et escalade — 31 octobre 2026

Règles campaign.7-escalation-dev : minimums de domaine combinés à l’influence sur les quatre derniers principaux. Croissance à partir du tour 4 dans les terres, accélération au tour 6 en finale, plafonds respectifs +6/+10. main-condition.js cible l’influence dans un arbre all ; mainGrowthStep partage le calendrier entre effets et présentation. Aides et difficulté modifient seulement l’influence. Voyage inchangé ; anciennes sauvegardes conservées sans migration. Contrat à la racine : design/campagne-escalade-contrat-v1.md. Les sections suivantes sont historiques.

## Campagne complète — 31 octobre 2026

Douze chapitres jusqu’à la libération, règles campaign.6-finale-dev. finale.js fournit deux chapitres et les aides dérivées des faits ; CAMPAIGN_RETURN_PATH ordonne Méren/Rémat/terres/ville. Le domaine annonce les aides (journal et fiche), adapte les commandements et termine après le principal final. Checkpoints/sauvegarde versionnée préservés. Contrat : design/campagne-finale-contrat-v1.md ; preuves : plans/campagne-finale-resultats-2026-10-31.md (à la racine du dépôt). Les sections antérieures ci-dessous sont historiques.

## Sources courantes — journey.11, 30 octobre 2026

## Campagne — dix chapitres, 31 octobre 2026

Règles campaign.5-return-dev : trois chapitres initiaux, cinq confrontations dans l’ordre libre, puis Méren et Rémat. Contenu supplémentaire dans content/v2/confrontations.js et return-chapters.js ; transitions, acquis et décisions restent dans le domaine. Halte avant chaque entrée, checkpoint après entrée effective, sauvegardes incompatibles conservées sans migration. Terres de Canaan et finale à venir. Référence : design/campagne-retour-contrat-v1.md (à la racine du dépôt). Les livraisons antérieures ci-dessous sont historiques.


Soins de caravane à Sarel, choix soins/vivres à Tazir, investissement plus accessible à Méren. Équipement +2 domaine = aussi +2 influence générale. [Résultats, vérifications et limites](../plans/personnalite-regions-resultats-2026-10-30.md). 203 tests ; sauvegardes anciennes préservées et refusées sans migration. ZIP Windows 0.4.4 antérieur ; les sections de livraison ci-dessous sont historiques.

## Sources courantes — journey.10, 29 octobre 2026

Rééquilibrage ciblé : gel périodique de Rémat sur le plus robuste, autres paramètres de journey.9 conservés. Prévision de vivres du bot versionnée séparément en objectives.4. [Rapport, variantes rejetées et preuves](../plans/reequilibrage-objectifs-resultats-2026-10-29.md). Sauvegardes antérieures préservées et refusées sans migration. Aucun nouveau ZIP Windows : le 0.4.4 reste en journey.8.

## État des sources — 29 octobre 2026

Le voyage web utilise maintenant journey.9 : préparatifs facultatifs, sept dangers régionaux et un exceptionnel par région. Les sauvegardes journey.8 sont incompatibles et conservées, sans migration. La distribution Windows 0.4.4 reste antérieure à cette refonte ; aucun nouveau paquet n’est livré dans ce lot. [Résultats, règles et vérifications](../plans/refonte-objectifs-resultats-2026-10-29.md).

# Canaan — Le bronze et le sel

Application active du jeu, indépendante du prototype historique. Version testeurs 0.4.4, règles de voyage journey.8 : cinq étapes, sept régions, choix d'approches et adversité annoncée. Catalogue de 121 illustrations pour les cartes, objectifs et ressources, dont 38 reprises pour mieux différencier leurs compositions. Grand lettrage massif bronze/sel et typographie de lecture avec polices locales ; portrait roux sans voile inclus. Accroche « Forgez votre chemin. » et registre aux rouleaux en haut/bas. Les anciennes sections de fondation ci-dessous sont historiques ; les règles livrées sont dans ../design/diversite-et-adversite.md.

Carte de production intégrée au parchemin depuis Windows 0.4.1 : [direction et contrôles](../design/art-direction/production-map-2026-10-28.md). Noms et parcours restent lisibles dans l’interface.

## Lancer

Version web et Windows du 28 octobre : prénoms et fonctions, lieux nommés, carte géographique et fiches narratives complètes. Les sauvegardes journey.8 restent rejouables. Détails et contrôles : [livraison 0.4.0](../design/livraison-narrative-0.4.0.md).

Prérequis : Node.js 22 ou plus récent. Aucune installation de dépendances nécessaire.

Depuis le dossier app :

    node scripts/serve.mjs

Ouvrir http://localhost:5173/?engine=v2. Arrêter avec Ctrl+C. Le port peut être changé avec la variable PORT. Le serveur écoute sur la boucle locale uniquement et sert les modules et ressources du dossier app. Ouvrir index.html directement en file:// ne convient pas aux modules ES.

Avec un gestionnaire npm disponible, npm run dev lance le même serveur.

## Lanceur Windows sans installation

Double-cliquer sur `start-canaan.bat`, ou créer un raccourci « Canaan » sur le Bureau avec `powershell -ExecutionPolicy Bypass -File launcher\Installer-raccourci.ps1`. Le lanceur (`launcher/Canaan.ps1`) démarre le serveur sans fenêtre de console sur le port 41730 (Node.js s’il est installé, sinon `serve-windows.ps1`), puis ouvre l’écran d’accueil `launcher/index.html` dans une fenêtre d’application Edge, ou Chrome à défaut. Fermer la fenêtre arrête le serveur.

L’accueil propose Jouer, Options, Nouveautés et Quitter, au clavier, à la manette comme à la souris. Jouer ouvre trois profils, chacun avec sa campagne et son voyage : le menu se remplace sur place (Jouer › Profil › Campagne ou Voyage), explique les deux modes, puis propose de reprendre, de commencer (avec confirmation si une partie serait remplacée) ou de supprimer le profil. Échap, ○ ou « Retour » remontent d’un cran. Le jeu s’ouvre directement dans le mode choisi (`?engine=v2&profile=N&mode=journey|campaign&action=resume|new`) et son bouton Menu ramène à l’accueil. Le profil 1 garde les clés historiques (`canaan.v2.journey-save`, `canaan.v2.campaign-save`) ; les profils 2 et 3 ajoutent `.p2` / `.p3` (`src/ui/v2/saveSlots.js`). Les Options tiennent dans un parchemin à onglets : Affichage (plein écran), Son (sons, musique, effets), Jeu (vitesse des animations, guide du premier tour) et Commandes (le même tableau que les Paramètres du jeu). Elles partagent les préférences du jeu. Dans la fenêtre du lanceur, le jeu est agrandi d’un même facteur quand l’écran dépasse 1280 × 960 (`fitFrame`), pour ne pas paraître minuscule sur un grand écran ; ouvert seul dans un navigateur, il garde sa taille d’origine. Canaan se rouvre en plein écran s’il a été quitté ainsi : le lanceur autorise le plein écran automatique pour sa seule adresse locale, dans le profil de Canaan. La fenêtre utilise son propre profil (`%LOCALAPPDATA%\Canaan\Navigateur`) : ses sauvegardes sont distinctes de celles d’un navigateur ouvert sur le port 5173. Journal : `%LOCALAPPDATA%\Canaan\lanceur.log`. L’icône `launcher/canaan.ico` se régénère avec `launcher/creer-icone.ps1`.

## Clavier et manette

La souris reste le mode principal ; le clavier et la manette appuient sur les mêmes boutons grâce à un curseur bronze, visible seulement quand on les utilise (`src/ui/input/`). Deux jeux de touches sont actifs par défaut : flèches, Entrée, Retour arrière, I, Page préc./suiv., P ; ou WASD (ZQSD en AZERTY), Espace, Échap, F, Q/E. À la manette (DualSense, DualShock, Xbox, disposition standard) : croix ou stick gauche, ✕ valider, ○ annuler, △ détails, L1/R1 zones, Options paramètres.

Les Paramètres du jeu reprennent le parchemin à onglets de l’accueil (Son, Jeu, Commandes, `src/ui/v2/SettingsSheet.js`). En partie, Échap retire d’abord le membre choisi, puis ouvre les Paramètres ; sous chaque onglet, « Sauvegarder et quitter » ramène au menu. La partie est de toute façon enregistrée après chaque action ; on la reprend par Jouer, le même profil, puis Reprendre. L’onglet Commandes permet de changer chaque touche ou bouton ; Suppr efface une touche, Réinitialiser revient aux valeurs d’origine. Les réglages sont enregistrés dans `canaan.controls.v1` et partagés avec le lanceur. Toutes les aides (pied du plateau, règles, aperçus, barre d’aide des menus) sont produites par `src/ui/input/labels.js` à partir des commandes en vigueur : un futur tutoriel doit passer par ces fonctions (`controlText`, `targetingHint`…) plutôt que d’écrire les touches en dur.

## Guide du premier tour

Au premier tour de la première région, un guide en bulles (`src/ui/tutorial/`) présente le principal, la main, l’affectation, les ressources, les pouvoirs, les fiches et la fin du tour. Il avance avec les gestes du joueur, ne bloque jamais le plateau et parle de la souris, du clavier ou de la manette selon ce qui est utilisé, avec les touches configurées. Une fois le premier membre posé, une étape d’avertissement rappelle qu’une affectation est définitive. « Passer le guide » le clôt ; Paramètres › « Revoir le guide du premier tour » le relance. État dans `canaan.tutorial.v1`.

## Langage visuel

La forme dit la famille, la couleur dit le domaine, l’icône dit l’effet (`src/ui/styles/visual-language.css`, chargé en dernier). Seuls Guerre, Science et Travail sont en couleur, avec des objets concrets pour icônes : épées croisées, rouleau, pioche (les dessins écartés restent en réserve dans `src/ui/icons.js`) ; les marques de type des lieux sont en bronze neutre et un lieu exceptionnel porte une étoile dorée. Un gain est un sceau rond doré, un danger un losange rouge (cœur fendu et PV perdus, ou sablier pour un seuil qui monte) ; un badge clair à droite dit quand il frappe (à chaque tour ou si le lieu reste incomplet), un badge sombre à gauche dit qui il touche : le plus robuste, le plus fragile, un membre au hasard, le groupe (blessures à répartir) ou le membre posé (`dangerSignal`, `DANGER_TRIGGERS`, `DANGER_TARGETS` dans `src/ui/v2/ObjectiveSignals.js` ; parties du danger du principal par `mainDangerParts`). Jetons : médaillon rond pour un membre, runes bleues seulement pour un talent, cercle doré et laurier pour le héros, hexagone de bronze pour un pouvoir avec le badge de la pile où il part après usage (défausse ou épuisés). Chaque icône n’a qu’un sens : sablier couché pour les épuisés, couronne pour le commandement, bouclier pour la protection. Vocabulaire : « protection » ne désigne que le bouclier d’un membre ; pour un lieu, un danger est « écarté » (entrée libre, groupe mis à l’abri, menace écartée d’avance), afin qu’une entrée « protégée » ne passe pas pour une porte gardée. Sur les plateaux larges, l’illustration d’un lieu commence juste sous ses sceaux (`src/ui/v2/placeArt.js`). La fenêtre Règles se termine par une page Symboles qui reprend ce lexique (`src/ui/v2/symbols.js`).

## Version Windows avec Electron

La version testeurs actuelle est dans `out/scroll-animation-fix-0.4.4/make/zip/win32/x64/Canaan-win32-x64-0.4.4.zip`. Construction séparée en PowerShell : `$env:CANAAN_OUT_DIR='out/narrative-0.4.0-future'; pnpm desktop:make`. Ce dossier évite de remplacer les anciennes distributions ou un exécutable utilisateur ouvert. Les commandes sans variable utilisent toujours out/.

Pour jouer : extraire entièrement le ZIP 0.4.4, puis ouvrir `Canaan.exe`. Le dossier contient `LISEZ-MOI.txt`, `GUIDE-DE-JEU.txt` et `TESTER-CANAAN.txt` (protocole, questionnaire volontaire et parcours de comparaison). Fonctionne hors ligne, sans Node chez le testeur. La version n'est pas signée ; Windows peut afficher un avertissement. Les archives 0.1.0 à 0.3.4 restent historiques.

Pour générer le client Windows x64, installez Node.js 22 ou plus récent, pnpm et les dépendances une première fois (`pnpm install --frozen-lockfile`). Depuis PowerShell, dans `app/`, exécutez :

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build-electron.ps1

L'option `-ExecutionPolicy Bypass` ne s'applique qu'à cette exécution ; elle ne change pas la politique du système.

Le script lit la version de `package.json`, produit le ZIP et l'exécutable dans un nouveau dossier `out/release-<version>-<date-heure>/`, puis affiche le chemin de l'archive. Chaque exécution utilise un dossier distinct afin de préserver les distributions précédentes. Pour tester l'application avant de la distribuer, `pnpm desktop` la lance depuis `app/`.

L'installation télécharge les outils de développement et Electron ; le jeu web conserve son fonctionnement sans dépendances à installer. `pnpm-workspace.yaml` autorise la construction du seul paquet Electron et utilise la disposition hoisted requise par Forge. L'archive embarque seulement `index.html`, `src/`, `public/`, `desktop/` et les métadonnées du paquet ; ni rapports, ni fixtures, ni sauvegardes locales.

Le jeu v2 s'ouvre sur `canaan://game/?engine=v2`, sans port réseau. Sauvegardes et préférences sont stockées dans `%APPDATA%\Canaan`, séparément du navigateur et conservées en remplaçant le dossier de distribution. Les règles et le format de sauvegarde restent identiques.

Dans Electron, le son est activé dès l'ouverture, en respectant la sourdine et les volumes enregistrés. Le navigateur conserve le démarrage par interaction. Vérification ciblée sans clic : `node scripts/desktop-audio-smoke.cjs` avec Playwright disponible ; résultat dans `work/electron/audio-smoke.json`.

Les récompenses des objectifs sont représentées par des sceaux : survoler, focaliser au clavier ou toucher une icône affiche son explication. Les bonus avant une certaine date sont séparés et barrés une fois expirés. À 620 px de largeur ou moins, faire défiler le plateau pour consulter les quatre objectifs ; la main reste accessible en bas. Contrôle visuel/interactions : `node scripts/visual-surface-smoke.cjs` (Playwright, profil de test distinct).

Contrôle de distribution : `node scripts/desktop-smoke.cjs [chemin-vers-Canaan.exe]`, avec Playwright disponible comme outil de développement (`NODE_PATH` possible). Il crée un profil distinct dans `work/electron/`, teste lancement, ressources, reprise après fermeture et export d'un bilan réel ; captures et résultat y sont conservés. Il ne faut pas distribuer ce profil.

## Vérifier le jeu

    node scripts/check.mjs
    node --test
    node scripts/simulate.mjs 100

Ces commandes sont autonomes et fonctionnent sans navigateur, sans console de jeu et sans dépendances du prototype. La simulation est une politique tactique concentrée ; elle ne mesure pas la difficulté pour un débutant.

## Organisation

- src/content/ : définitions des cartes, objectifs et étapes ; aucune interface.
- src/domain/ : état de partie, commandes, pioche, pouvoirs, objectifs, tours, niveaux, RNG et contrats JSDoc.
- src/application/ : store observable, isolation des états exposés et orchestration des commandes.
- src/ui/components/ : composants du menu, trajet, plateau, main, cartes, objectifs, réserves, réglages et fenêtres.
- src/ui/styles/ : tokens, fondations, menu, layout, cartes, objectifs, dialogues et responsive.
- src/infrastructure/ : références d’assets, audio et préférences locales.
- public/assets/ : ressources distribuées avec l’application, sans lien vers prototype/.
- tests/ : règles, invariants et frontières entre les couches.
- scripts/ : serveur local, contrôle de syntaxe, simulation et contrôles dans Chromium (`board-readability.mjs` : lisibilité de chaque plateau à cinq tailles ; `play-through-ui.mjs` : partie entière jouée par clics ; Playwright nécessaire).

Voir ARCHITECTURE.md pour le flux de données et les conventions.

## Jouer

Sélectionner un minion, puis l’affecter à un objectif avec le bouton correspondant ou les touches 1 à 5. Le glisser-déposer est également disponible. Entrée/Espace sélectionnent une carte ; les flèches déplacent le focus dans la main. Les pouvoirs se jouent au clic. Échap annule une sélection.

Terminer le tour résout les secondaires prêts, ouvre leurs récompenses, vérifie le principal puis applique la pression. Les renforcements sont épuisés après usage. Les bonus persistent pendant le niveau puis disparaissent au suivant. La victoire suit trois étapes. Les réglages permettent de couper le son et de régler séparément musique de menu et effets ; ils sont conservés localement.

## Validation de cette fondation

33 tests automatiques passent (règles, trace, séquenceur et architecture). 200 simulations sur graines fixes atteignent la victoire, avec conservation des 17 cartes. Un parcours réel du navigateur a traversé les trois étapes jusqu’à la victoire, puis le redémarrage. La prévisualisation d’affectation, l’épuisement d’un pouvoir, la consultation des réserves et les réglages audio ont été exercés. La défaite est vérifiée par le moteur, pas encore par une partie navigateur complète dédiée.

Les dimensions bureau et mobile sont contrôlées dans le navigateur. Le confort tactile du glisser-déposer reste à tester sur appareil ; la sélection suivie d’une affectation fournit une alternative.

## Limites actuelles

Six portraits sont partagés par les douze minions. Les objectifs utilisent des cadrages du même paysage ; les lieux propres aux étapes suivantes et les illustrations de pouvoirs restent à produire. La musique de menu validée est conservée. Une musique de partie originale de 64 secondes et 26 effets courts sont intégrés, avec fondus, pause en arrière-plan, volumes séparés et préécoute. Les sons sont synthétisés avec des timbres inspirés de matières ; ils ne sont pas des enregistrements acoustiques. La qualité artistique et le confort du mixage restent à juger à l’écoute. Les trois étapes partagent encore la même musique.

La règle de défaite reste celle approuvée. Les situations bloquées avec des minions vivants dispersés n’ont pas reçu de nouveau mécanisme de sortie. Aucun rappel gratuit ou abandon automatique n’a été ajouté. Pas de sauvegarde de run : recharger la page ouvre le menu et perd la partie.

Cette version est une base de développement jouable, pas une déclaration de MVP terminé. Les règles de référence sont celles du projet parent, gameplay.md section 13 et décisions ultérieures validées.

## Résolution visuelle progressive

Les actions sont présentées étape par étape : source, cible, changement de valeur et déplacement éventuel. Les blessures montrent les PV avant/après ; un minion reste à 0 PV avant de rejoindre les épuisés. Renforts, pression, récompenses, pioche et transitions suivent la même séquence.

Récompenses et passage de niveau sont intégrés au plateau. Les fins de partie ont un écran dédié. Les fenêtres ouvertes volontairement (règles, réglages, inspection et confirmation de redémarrage) restent modales.

Pendant la lecture, les actions de jeu sont bloquées. Vitesse ×1/×2 et Terminer les animations sont disponibles : le passage rapide ne choisit jamais une récompense et ne produit pas de rafale de sons. La réduction des mouvements suit le réglage système. Le retour au menu annule la présentation et conserve l’état calculé ; aucune ancienne animation ne touche une nouvelle partie.

Validation : blessures 2 → 1 puis 1 → 0 → Épuisées observées ; renfort par objectif, blessure puis pression séparés ; parcours complet des trois étapes avec décisions intégrées et passage rapide ; redémarrage pendant une résolution ; bandeau sans débordement horizontal à 390 px. La défaite reste couverte par le moteur.


## Région v2 jouable

La route /?engine=v2 ouvre la première région de refonte : huit rencontres finies, vivres, commandement, famine, préparatifs, talents, deux bannières et récompenses ciblées. La racine garde la version précédente. Il s’agit d’une région d’essai sur la graine 42, pas du voyage complet ; équilibrage et tests humains restent nécessaires. Vérification : 70 tests passent. Rapport : ../plans/region_v2_livraison.md.

## Expédition v2

Ouvrir /?engine=v2. Choisir caravane et difficulté avant le départ ; laisser la graine vide pour un tirage neuf ou saisir un entier entre 0 et 4294967295 pour reproduire le départ. Les paramètres affichent le mode et la graine du voyage en cours. Le bilan permet le rejeu et l’export local des commandes. Les offres de recrutement et de pouvoirs montrent les cartes et peuvent être refusées.

Prologue et récits après les objectifs principaux : [livraison 0.4.2](../design/recits-de-voyage-2026-10-28.md).

Ouverture animée des récits, sans déplacement du contenu, mouvement réduit respecté : [livraison 0.4.3](../design/parchemin-anime-2026-10-28.md).

Animation corrigée en 0.4.4 : papier et cadre solidaires, texte après ouverture.

## Campagne expérimentale

Depuis l’accueil du moteur v2 : « Campagne · première tranche ». Choisir la bannière puis un héros parmi Maïra, Élem, Eshara, Hador et Tirsa. Canaan assiégée → Sarel → Tazir, avec une halte à activité unique entre chapitres, sauvegarde et reprise séparées du voyage rapide. Talent passif/actif, un actif par région ; héros à zéro PV : échec immédiat, réessai au début du chapitre avec même héros/bannière/graine. Les valeurs restent expérimentales ; les cinq confrontations sont présentées après Tazir mais ne sont pas encore jouables. Anciennes campagnes conservées sans conversion. Le ZIP Windows 0.4.4 est antérieur.

Contrats : [Tazir](../design/campagne-tazir-contrat-v1.md), [héros](../design/campagne-heros-contrat-v1.md), [tranche initiale](../design/campagne-contrat-v1.md). [Rapport courant](../plans/tazir-resultats-2026-10-30.md). Outils : `node scripts/tazir-simulations.mjs` et `node scripts/tazir-ui-smoke.cjs` (Playwright via `CANAAN_PLAYWRIGHT_MODULE`, profil séparé). Les anciens outils et preuves des campagnes à un/deux chapitres sont historiques.
