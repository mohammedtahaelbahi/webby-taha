# Webby Taha

Portfolio statique de Taha El Bahi à Fès. Le livrable de production est composé de
`index.html`, `styles.css`, `player.js` et `assets/`. Aucune compilation ni dépendance à installer.
Les tarifs sont centralisés dans `pricing.json` et injectés dans `index.html` par
`node scripts/pricing.mjs`.

## Vérification et publication

1. Lancer `python3 -m http.server 4173 --bind 127.0.0.1` et ouvrir <http://127.0.0.1:4173/>.
2. Lancer `node scripts/pricing.mjs --check`, puis vérifier les tarifs, les liens Instagram
   et les trois projets sur téléphone et ordinateur.
   Dans l’onglet Réseau, aucun MP4 ne doit être chargé avant un clic. Tester le son,
   le déplacement dans la vidéo, le plein écran et la fermeture par Échap, clic extérieur et bouton.
   Sans JavaScript, chaque lien ouvre directement son MP4.
3. Sur le projet Vercel lié `webby-taha`, lancer `vercel deploy` pour une prévisualisation.
   Vérifier son URL avant diffusion. Les métadonnées restent liées au domaine de production.
4. **Après accord uniquement**, intégrer la branche validée à `main` et pousser `main`
   vers le [dépôt](https://github.com/mohammedtahaelbahi/webby-taha).
   Cette branche déclenche la production. Vérifier ensuite <https://webby-taha.vercel.app/>.
   Pour revenir en arrière, restaurer le déploiement précédent dans Vercel.

## Tarifs

`pricing.json` est la source unique des noms d’offres, des prix, des descriptions,
des fonctionnalités et des métadonnées de tarification. Après une modification :

    node scripts/pricing.mjs

La commande régénère l’introduction, les trois offres, les métadonnées et le JSON-LD
de `index.html`. Elle refuse les anciens prix et les libellés autres que « À partir de ».
Pour vérifier sans écrire :

    node scripts/pricing.mjs --check

Les prix affichés sont des prix de départ. Le devis précise les frais récurrents
(domaine, hébergement, base de données, stockage) et la maintenance facultative.
Le portfolio ne publie ni formulaire de devis ni modèle WhatsApp : le contact se fait
par Instagram. L’image de partage `assets/og-studio.jpg` (1200 × 630) reprend les mêmes
offres et doit être mise à jour si les prix changent.

## Reprise et contenus

- Base `1e89a03`. Le point de reprise local `e9105ac` conserve le MP4 LUMÉVIA
  trouvé hors suivi Git. Il manquait le lecteur, les autres vidéos, les vignettes,
  le logo final et les offres. La fiche Google Play identifie l’application et a été
  retirée des liens d’identité personnelle du JSON-LD.
- Identité issue de `~/Projectsvid/webby-reels/out/branding/01-dot/`, conforme au
  profil Instagram. Polices locales Bricolage Grotesque, Instrument Sans et DM Mono sous OFL.
- LUMÉVIA Beauty et IRONFUEL Nutrition sont des démos avec commande simulée.
  Les captures de 7anoti proviennent de la fiche Google Play de l’application publiée.
- Sources sous `~/Projectsvid/webby-reels/out/` pour les présentations de 20 secondes
  avec musique et effets, sans narration. Les exports retenus sont
  `webby-reel-02-lumevia-comastudio-subtle.mp4` (piste audio identique au MP4 récupéré),
  `webby-reel-03-ironfuel.mp4` et `webby-reel-04-7anoti-v2.mp4`.
  Copies web H.264/AAC 720 × 1280, index en tête, affiches WebP à 4,5 secondes.
- Les tarifs sont décrits dans `pricing.json` et la section « Tarifs » ci-dessus.

## Présentation du studio

La version éditoriale utilise la variante officielle bleue du logo sur ivoire.
Chaque lien de présentation juxtapose un extrait fixe du film et l’interface réelle.
Les images de `assets/showcase/` sont tirées des vidéos et des captures préparées
dans `public/7anoti-v2/` du projet des reels. Les vidéos originales restent inchangées.
Le lecteur charge l’affiche verticale indiquée par `data-poster` à l’ouverture.
Le lien Google Play figure uniquement dans la présentation de 7anoti.

Lors d’un changement tarifaire, modifier `pricing.json`, lancer `node scripts/pricing.mjs`,
puis mettre à jour `assets/og-studio.jpg` (1200 × 630).
