/* AMUDDU : les cartes signées, vérifiées sur le téléphone, sans réseau. Même format et mêmes règles que la première version du site (clé racine → licence mère → sous-licence → carte).
   Ici on ne fait que lire et vérifier : les outils qui fabriquent et signent restent hors de l'app. © E.J.A. */
"use strict";
const KC = (() => {
  const subtle = globalThis.crypto.subtle;
  const ALG = { name: 'ECDSA', namedCurve: 'P-256' };
  const SIG = { name: 'ECDSA', hash: 'SHA-256' };
  const enc = new TextEncoder(), dec = new TextDecoder();

  // --- petits outils ---
  const b64u = (buf) => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (str) => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
  // JSON « canonique » : clés triées, pour que la même carte donne toujours les mêmes octets
  const canon = (v) => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined)
      .map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
    : JSON.stringify(v);
  const sansSig = (o) => { const c = { ...o }; delete c.sig; return c; };

  // --- clés ---
  const importerPublique = (b) => subtle.importKey('raw', unb64u(b), ALG, false, ['verify']);
  async function verifierSig(publique, obj) {
    try { return await subtle.verify(SIG, await importerPublique(publique), unb64u(obj.sig), enc.encode(canon(sansSig(obj)))); }
    catch { return false; }
  }


  // --- vérification hors ligne : la seule chose que AMUDDU connaît d'avance est la clé racine ---
  /* --- RÈGLES v1 : plus une structure a de pouvoir, plus il lui faut de parrains ---
     grande : 5 parrains, 10 ans max, 2 niveaux de sous-licences
     petite : 2 parrains, 1 an max, 1 niveau
     ong    : 3 parrains, 3 ans max, 1 niveau
     fondateur : la clé du fondateur débloque seule, mais pour 1 an (« provisoire ») tant que de vrais parrains ne confirment pas */
  const REGLES = { v: 1, provisoireJours: 366, types: {
    grande: { parrains: 5, dureeMaxJours: 3653, profondeur: 3 },
    petite: { parrains: 2, dureeMaxJours: 366, profondeur: 2 },
    ong: { parrains: 3, dureeMaxJours: 1096, profondeur: 2 },
    fondateur: { parrains: 0, dureeMaxJours: 36525, profondeur: 3 } } };
  const jours = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const plusJours = (d, n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
  const normRacines = (r) => [].concat(r).filter(Boolean).map((x) => typeof x === 'string' ? { cle: x, type: 'fondateur' } : x);
  /* une signature ne vaut que pour ce qu'elle signe. Les champs propres aux autres documents sont refusés : sinon la carte d'admission d'une racine, que tout le monde peut lire, servirait aussi à la retirer, à lever sa suspension ou de licence */
  const JOUR = /^\d{4}-\d{2}-\d{2}$/, INTRUS = { licence: ['type', 'regles', 'motif', 'emetteur'], racine: ['role'], retrait: ['nom', 'type', 'regles', 'role', 'du', 'au'], suspension: ['nom', 'type', 'regles', 'role'], levee: ['nom', 'type', 'regles', 'role', 'au'] };
  const estDate = (d) => typeof d === 'string' && JOUR.test(d) && !isNaN(Date.parse(d)), estTexte = (x) => typeof x === 'string' && !!x.trim();
  const bonActe = (genre, x) => !!x && typeof x === 'object' && !INTRUS[genre].some((k) => k in x) && (!/^(suspension|levee)$/.test(genre) || estDate(x.du));
  /* une licence dit toujours pour qui, avec quelle clé, quel rôle, et de quand à quand : sans date de fin, elle ne finirait jamais */
  const estLicence = (l) => bonActe('licence', l) && (l.role === 'mere' || l.role === 'sous') && estTexte(l.nom) && estTexte(l.cle) && estDate(l.du) && estDate(l.au);
  async function signaturesValides(liste, objet, signatures, exclure) {
    const cles = new Set(normRacines(liste).map((r) => r.cle)), bons = new Set();
    for (const p of signatures || []) {
      if (!cles.has(p.cle) || p.cle === exclure) continue;
      if (await verifierSig(p.cle, { ...objet, sig: p.sig })) bons.add(p.cle);
    }
    return bons;
  }
  async function verifierRacine(rc, racines, maintenant = new Date().toISOString().slice(0, 10), cleFondateur = null) {
    const liste = normRacines(racines);
    if (!rc || rc.type !== 'racine' || !rc.racine || !rc.racine.cle || !bonActe('racine', rc.racine)) return { ok: false, raison: 'carte racine illisible' };
    const R = rc.racine, regle = REGLES.types[R.type];
    if (!regle || R.type === 'fondateur') return { ok: false, raison: 'type de racine inconnu (grande, petite ou ong)' };
    if (!estTexte(R.nom) || !estTexte(R.cle) || !estDate(R.du) || !estDate(R.au)) return { ok: false, raison: 'carte racine illisible' };
    if ((R.regles || 1) > REGLES.v) return { ok: false, raison: 'règles plus récentes que cette version de AMUDDU : mettez AMUDDU à jour' };
    const deja = liste.find((x) => x.cle === R.cle);
    if (deja && !deja.provisoire) return { ok: false, raison: 'cette racine est déjà connue' };
    if (R.du > maintenant) return { ok: false, raison: 'racine pas encore valable' };
    if (R.au < maintenant) return { ok: false, raison: 'racine expirée' };
    if (jours(R.du, R.au) > regle.dureeMaxJours) return { ok: false, raison: `durée trop longue pour une racine « ${R.type} »` };
    const bons = await signaturesValides(liste, R, rc.parrains, R.cle);
    if (bons.size >= regle.parrains) return { ok: true, nom: R.nom, cle: R.cle, type: R.type, au: R.au, provisoire: false, parrains: bons.size, confirmee: !!deja };
    if (deja) return { ok: false, raison: `déjà là en provisoire ; pour la confirmer il faut ${regle.parrains} parrains, il y en a ${bons.size}` };
    if (cleFondateur && bons.has(cleFondateur)) {
      const fin = [R.au, plusJours(maintenant, REGLES.provisoireJours)].sort()[0];
      return { ok: true, nom: R.nom, cle: R.cle, type: R.type, au: fin, provisoire: true, parrains: bons.size };
    }
    return { ok: false, raison: `une racine « ${R.type} » demande ${regle.parrains} parrains reconnus, il y en a ${bons.size}` };
  }
  /* --- retrait d'une racine : autant de signatures qu'il en a fallu pour l'admettre ; le fondateur seul peut retirer ce qu'il a débloqué seul --- */
  async function verifierRetrait(rt, racines, cleFondateur = null, toutes = null) {
    const liste = normRacines(racines);
    if (!rt || rt.type !== 'retrait' || !rt.retrait || !rt.retrait.cle || !bonActe('retrait', rt.retrait)) return { ok: false, raison: 'carte de retrait illisible' };
    /* « toutes » compte aussi les racines en pause : sinon le retrait décidé pendant une suspension serait refusé, et la racine redeviendrait « vérifiée » à la fin de la pause */
    const cible = normRacines(toutes || racines).find((x) => x.cle === rt.retrait.cle);
    if (!cible) return { ok: false, raison: 'cette racine n’est pas connue ici' };
    if (cible.type === 'fondateur') return { ok: false, raison: 'la racine du fondateur ne se retire que par une mise à jour' };
    const bons = await signaturesValides(liste, rt.retrait, rt.signatures, cible.cle);
    if (cible.provisoire && cleFondateur && bons.has(cleFondateur)) return { ok: true, cle: cible.cle, nom: cible.nom };
    const besoin = (REGLES.types[cible.type] || REGLES.types.grande).parrains;
    if (bons.size >= besoin) return { ok: true, cle: cible.cle, nom: cible.nom };
    return { ok: false, raison: `il faut ${besoin} signatures pour retirer « ${cible.nom} », il y en a ${bons.size}` };
  }


  /* --- SUSPENSION (règles v1.1) : la clé du fondateur peut, seule, mettre une racine en pause 30 jours au plus,
     le temps que les parrains décident. Renouvelable par une nouvelle carte. Les parrains (même nombre qu'à l'admission)
     peuvent lever la pause ; après une levée, pas de nouvelle suspension pendant 90 jours. */
  const SUSP_MAX = 30, LEVEE_PROTEGE = 90;
  async function verifierSuspension(sp, racines, cleFondateur, maintenant = new Date().toISOString().slice(0, 10), derniereLevee = null, dernierActe = '') {
    const liste = normRacines(racines), X = sp && sp.suspension;
    if (!sp || sp.type !== 'suspension' || !X || !X.cle || !bonActe('suspension', X) || !estDate(X.au)) return { ok: false, raison: 'carte de suspension illisible' };
    const cible = liste.find((x) => x.cle === X.cle);
    if (!cible) return { ok: false, raison: 'cette racine n’est pas connue ici' };
    if (cible.type === 'fondateur') return { ok: false, raison: 'la racine du fondateur ne se suspend pas' };
    if (!cleFondateur) return { ok: false, raison: 'pas de clé fondateur' };
    const bons = await signaturesValides([cleFondateur], X, sp.signatures, null);
    if (!bons.has(cleFondateur)) return { ok: false, raison: 'une suspension doit être signée par la clé du fondateur' };
    if (jours(X.du, X.au) > SUSP_MAX) return { ok: false, raison: `une suspension dure ${SUSP_MAX} jours au plus` };
    if (X.du > maintenant) return { ok: false, raison: 'suspension pas encore valable' };
    if (X.au < maintenant) return { ok: false, raison: 'suspension déjà terminée' };
    if (dernierActe && X.du < dernierActe) return { ok: false, raison: 'une décision plus récente est déjà là pour cette organisation' };
    if (derniereLevee && X.du <= plusJours(derniereLevee, LEVEE_PROTEGE) && X.du >= derniereLevee)
      return { ok: false, raison: `les parrains ont levé une suspension le ${derniereLevee} : pas de nouvelle suspension avant le ${plusJours(derniereLevee, LEVEE_PROTEGE + 1)}` };
    return { ok: true, cle: cible.cle, nom: cible.nom, du: X.du, au: X.au };
  }
  /* finSusp : fin de la suspension en cours sur ce téléphone. dernierActe : date du dernier acte reçu pour cette racine.
     Une levée plus ancienne que la suspension a déjà servi : elle ne peut pas resservir (celle des parrains protège quand même 90 jours, c'est la règle) */
  async function verifierLevee(lv, racines, cleFondateur, toutes = null, finSusp = null, dernierActe = '') {
    const liste = normRacines(racines), X = lv && lv.levee;
    if (!lv || lv.type !== 'levee' || !X || !X.cle || !bonActe('levee', X)) return { ok: false, raison: 'carte de levée illisible' };
    const debut = dernierActe.slice(0, 10) || (estDate(finSusp) ? plusJours(finSusp, -SUSP_MAX) : ''), vieille = { ok: false, raison: 'cette levée est plus ancienne que la suspension' };
    const cible = normRacines(toutes || racines).find((x) => x.cle === X.cle);
    if (!cible) return { ok: false, raison: 'cette racine n’est pas connue ici' };
    const bons = await signaturesValides(liste.concat(cleFondateur ? [cleFondateur] : []), X, lv.signatures, cible.cle);
    if (cleFondateur && bons.has(cleFondateur)) return X.du < debut ? vieille : { ok: true, cle: cible.cle, nom: cible.nom, du: X.du, parFondateur: true };
    const besoin = (REGLES.types[cible.type] || REGLES.types.grande).parrains;
    if (bons.size >= besoin) return plusJours(X.du, LEVEE_PROTEGE) < debut ? vieille : { ok: true, cle: cible.cle, nom: cible.nom, du: X.du };
    return { ok: false, raison: `il faut ${besoin} signatures pour lever la suspension de « ${cible.nom} », il y en a ${bons.size}` };
  }

  async function verifier(fichier, racine, maintenant = new Date().toISOString().slice(0, 10)) {
    const non = (raison) => ({ statut: 'non_verifiee', raison, emetteur: fichier?.carte?.emetteur || 'inconnu' });
    if (!fichier || fichier.kairos !== 1 || !Array.isArray(fichier.chaine) || !fichier.carte) return non('fichier illisible');
    const ch = fichier.chaine;
    if (ch.length < 1 || ch.length > 3 || !ch.every(estLicence)) return non('chaîne de licences anormale');
    const racines = normRacines(racine);
    let cleParent = null, rac = null;
    for (let i = 0; i < ch.length; i++) {
      const l = ch[i];
      if (i === 0) {
        for (const r of racines) { if (await verifierSig(r.cle, l)) { rac = r; break; } }
        if (!rac) return non(`licence « ${l.nom} » signée par aucune racine connue`);
        const regle = REGLES.types[rac.type] || REGLES.types.petite;
        if (ch.length > regle.profondeur) return non(`trop de niveaux de sous-licences pour une racine « ${rac.type} »`);
        if (rac.au && l.au > rac.au) return non('licence plus longue que sa racine');
      } else if (!(await verifierSig(cleParent, l))) return non(`licence « ${l.nom} » pas signée par le bon niveau`);
      if (i < ch.length - 1 && l.role !== 'mere') return non(`« ${l.nom} » n’a pas le droit de donner des sous-licences`);
      if (l.du > maintenant) return non(`licence « ${l.nom} » pas encore valable`);
      if (l.au < maintenant) return { statut: 'expiree', raison: `licence « ${l.nom} » terminée le ${l.au}`, emetteur: fichier.carte.emetteur };
      if (i > 0 && (l.au > ch[i - 1].au)) return non('sous-licence plus longue que la licence au-dessus');
      cleParent = l.cle;
    }
    const der = ch[ch.length - 1], c = fichier.carte;
    if (!estTexte(c.emetteur) || (c.fin !== undefined && !estDate(c.fin))) return non('carte illisible');
    if (!(await verifierSig(der.cle, c))) return non('carte modifiée ou pas signée par son émetteur');
    if (c.emetteur !== der.nom) return non('le nom sur la carte ne correspond pas à la licence');
    if (c.fin > der.au) return non('carte valable plus longtemps que la licence');
    if (c.fin < maintenant) return { statut: 'expiree', raison: `carte terminée le ${c.fin}`, emetteur: c.emetteur };
    return { statut: 'verifiee', emetteur: c.emetteur, via: ch.length >= 2 ? ch[0].nom : null, fin: c.fin, racine: rac.nom || null };
  }

  // --- emballage pour le QR : JSON compressé, en base64url, précédé de « K1. » ---
  async function flux(octets, transfo) {
    const r = new Blob([octets]).stream().pipeThrough(transfo).getReader(), l = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 200000) { r.cancel().catch(() => {}); throw new Error('trop lourd'); } l.push(value); }
    const o = new Uint8Array(n); n = 0; for (const x of l) { o.set(x, n); n += x.length; } return o;
  }
  const emballer = async (f) => 'K1.' + b64u(await flux(enc.encode(JSON.stringify(f)), new CompressionStream('deflate-raw')));
  async function deballer(txt) {
    if (!txt.startsWith('K1.')) throw new Error('pas une carte AMUDDU');
    return JSON.parse(dec.decode(await flux(unb64u(txt.slice(3)), new DecompressionStream('deflate-raw'))));
  }

  return { verifier, emballer, deballer, verifierRacine, verifierRetrait, verifierSuspension, verifierLevee };
})();
