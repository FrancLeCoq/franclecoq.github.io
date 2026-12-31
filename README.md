# Site « Le Coq Français »

Site statique bilingue : fil d'actu en direct, 17 jeux, $FRANC, connexion du wallet, présentation.
Pas d'installation ni de compilation : GitHub Pages sert ce dépôt tel quel, à l'adresse https://franclecoq.github.io/. Chaque envoi sur `main` met le site à jour en une ou deux minutes.

## Changer quelque chose

| Je veux… | Fichier |
|---|---|
| Ajouter ou retirer un réseau social | `js/config.js`, bloc `reseaux` : coller l'adresse, l'icône apparaît (dessins dans `js/site.js`, `ICONES`) |
| Changer un lien d'achat ou un contrat | `js/config.js` |
| Ajouter un jeu ou corriger ses règles | `js/jeux.js` + deux images dans `img/jeux/` |
| Modifier l'histoire du projet | `nous.html` |
| Modifier les mentions légales | `mentions.html` |
| Changer les couleurs | début de `css/site.css` |

Chaque texte existe deux fois, dans `<… lang="fr">` et `<… lang="en">` : modifier les deux.

## Comment ça marche

- **Actu** : `js/actu.js` lit la fonction Supabase `site-feed` (dépôt `supabase`). Le fil garde 72 h, la suite est sur Telegram. Une seule lecture à l'ouverture, puis toutes les 5 minutes si l'onglet est visible.
- **Wallet** : `js/site.js` envoie l'adresse publique à `site-wallet`, puis note le résultat dans le navigateur (`flc_holder` et les autres clés lues par les jeux). Revérifié une fois par jour. Si la blockchain ne répond pas, le dernier statut est conservé.
- **Même adresse obligatoire** : le site et les jeux doivent rester sur la même adresse (`franclecoq.github.io`), sinon les jeux ne voient plus le wallet connecté ici.
- **Bouton wallet dans un jeu** : `connect-wallet.html` (dépôt `Wallet`) revient sur `wallet.html` quand la partie a été lancée depuis le site. Depuis Telegram, rien ne change.
- **PC et Telegram séparés** : la connexion du site reste dans le navigateur, celle de Telegram dans la base (`link-wallet`). Le même wallet peut servir partout, aucun ne déconnecte l'autre.
- **Visites** : `js/site.js` envoie chaque page vue à la fonction `site-visit`, qui ne garde que des totaux par jour (lus par `/audience` dans le bot). Ni cookie, ni adresse IP ; le visiteur peut refuser depuis `mentions.html`.
- **Photos et vidéos** : toutes les 10 minutes, `.github/workflows/medias.yml` copie celles du fil sur la branche `medias` (`outils/medias.mjs`) et efface celles de plus de 72 h. Cette branche n'a qu'un commit, remplacé à chaque passage : rien ne s'accumule. En secours, le message s'affiche au clic avec la fenêtre officielle de Telegram.
- **Francis en promenade** : scénario dans `js/coq.js`, dessin animé par `js/puppet.js` (moteur du Tamagotchi).
- **Moteurs de recherche** : `plan.py` écrit `sitemap.xml` et `robots.txt`. À relancer après l'ajout d'un jeu ou d'une page. `googlee40ccf59c39a57a1.html` et la balise `google-site-verification` de `index.html` prouvent à Google que le site est à toi : ne pas les supprimer.
- **QR code** : sur PC, `wallet.html` affiche un code qui ouvre `relier.html` dans Phantom ou Solflare, sur le téléphone. L'adresse publique revient au PC par un canal temporaire (Supabase Realtime), sans base de données ni signature.
- **Le Poulailler Interdit 🔞** n'apparaît jamais dans le fil général. Après confirmation des 18 ans, la rubrique montre les actus du groupe privé (Le Poulailler VIP) et son entrée. Les messages de Hot Wings ne sont pas repris : leurs photos ne sortent pas de Telegram, et ils ne se comprennent pas sans elles.
- **Noms des rubriques** : `RUBRIQUES` dans `js/site.js`. En français, ils diffèrent des sujets Telegram (Le Monde vu du Poulailler = World Roost, Le Poulailler Bleu-Blanc-Rouge = French Coop, La Crypto-Basse-Cour = Crypto Coop, Le Micro du Coq = posts de Francis, Le Poulailler Interdit = Hot Wings, Le Poulailler VIP = Golden Rooster).
- **Pas de nudité dans ce dépôt** : les règles de GitHub peuvent faire fermer le compte, donc les jeux avec.

## Essayer en local

`python3 -m http.server 8123` dans ce dossier, puis `http://127.0.0.1:8123/`. Pour essayer aussi les jeux, ajoute leurs dossiers à côté des pages : le site les cherche à la racine.

Polices : Bangers, Fredoka et Nunito (licence OFL). TON Connect UI 2.4.4 (licence Apache 2.0).

© 2026 Francis Le Coq. Tous droits réservés, voir `LICENSE`.
