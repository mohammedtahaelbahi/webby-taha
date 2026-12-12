# webby.taha

Portfolio d’une page pour Taha, développeur web et mobile à Fès.
Site statique, sans dépendance ni étape de build.

## Structure

- `index.html` — contenu, liens et métadonnées.
- `styles.css` — mise en page et polices.
- `assets/` — captures des projets, icône, image de partage, polices auto-hébergées.

## Aperçu local

```bash
python3 -m http.server 4173
```

Puis ouvrir <http://127.0.0.1:4173>.

## Mise en ligne

Déposer le dossier tel quel sur Vercel, Netlify ou n’importe quel hébergement statique.
Aucune commande de build n’est nécessaire.

## Déploiement

- Site : <https://webby-taha.vercel.app>
- Dépôt : <https://github.com/mohammedtahaelbahi/webby-taha>

Le projet Vercel est relié au dépôt : chaque push sur `main` déclenche un déploiement.
Si le domaine change, mettre à jour les URLs absolues dans `index.html` (canonical, Open Graph, JSON-LD).

## Crédits

Captures de Loviniya Beauty et PROPROTEIN réalisées sur les sites en ligne.
Captures et icône de 7anoti issues de la fiche Google Play.
Polices : Bricolage Grotesque, Instrument Sans et DM Mono (licence OFL, voir `assets/fonts/OFL.txt`).