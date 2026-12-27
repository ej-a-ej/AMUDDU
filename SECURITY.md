# Sécurité

**Vous avez trouvé une faille dans AMUDDU ?** Merci de nous le dire en privé : onglet **Security**, puis **Report a vulnerability**.
Si ce bouton n'apparaît pas, ouvrez une « issue » qui demande seulement un contact privé : ni détail technique, ni donnée personnelle ou médicale, car les « issues » sont publiques.

Version concernée : celle qui est en ligne (branche `main`).

**Found a security issue?** Please report it privately: **Security** tab, then **Report a vulnerability**. If the button is missing, open an issue that only asks for a private contact, with no technical detail and no personal or medical data.

## Pour qui modifie ce code

- **Tout ce qui vient d'ailleurs est neutralisé avant d'entrer dans la page** : `esc()`, `sesc()`, `cardEsc()` ou `E()` autour de chaque `${…}` placé dans du HTML. Cela vaut pour une sauvegarde, un fichier de langue, un QR code, une carte signée ou la réponse d'un service.
- **Une sauvegarde reçue passe par `propre()`** ; un nouveau champ technique (numéro, couleur, position, mesure) s'ajoute à `SIGNES` ou à `MESURES`.
- **Pas de `onclick=` dans le HTML** : la règle de sécurité de la page (Content-Security-Policy, en haut de chaque `index.html`) les bloque. On branche les boutons avec `addEventListener`.
- **Un nouveau service en ligne** s'ajoute à `connect-src`, dans cette même règle. Pour l'app, il s'ajoute aussi dans `vercel.json` et `_headers`, qui répètent la règle.
- **Le code d'un dossier ou d'une sauvegarde** a le même format dans `index.html` (« Dossier à code ») et dans `app/js/coffre.js`. Un réglage ne se change que des deux côtés à la fois, sinon des dossiers ne s'ouvriraient plus. Un nouveau champ privé d'un dossier s'ajoute à `cfPrendre` et `cfVide`, et à `Coffre.prendre` et `Coffre.vide` : sinon il resterait lisible dossier fermé.
- **La moitié secrète de la clé fondatrice**, un mot de passe ou un jeton n'entrent jamais dans ce dépôt, même un instant : l'historique garde tout, et il est public.
