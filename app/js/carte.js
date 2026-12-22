/* AMUDDU — fichier carte v1 : fabriquer, signer, emballer pour QR, vérifier hors ligne.
   Marche dans le navigateur et dans Node 20+ (WebCrypto, ECDSA P-256 + SHA-256).
   Chaîne de confiance : clé racine AMUDDU → licence mère → sous-licence → carte. */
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
  async function nouvellesCles() {
    const k = await subtle.generateKey(ALG, true, ['sign', 'verify']);
    return { prive: k.privateKey, publique: b64u(await subtle.exportKey('raw', k.publicKey)) };
  }
  const importerPublique = (b) => subtle.importKey('raw', unb64u(b), ALG, false, ['verify']);
  const exporterPrive = async (k) => subtle.exportKey('jwk', k);            // à garder secret
  const importerPrive = (jwk) => subtle.importKey('jwk', jwk, ALG, false, ['sign']);

  async function signer(prive, obj) { return b64u(await subtle.sign(SIG, prive, enc.encode(canon(sansSig(obj))))); }
  async function verifierSig(publique, obj) {
    try { return await subtle.verify(SIG, await importerPublique(publique), unb64u(obj.sig), enc.encode(canon(sansSig(obj)))); }
    catch { return false; }
  }

  // --- licences : { nom, cle, role: 'mere'|'sous', du, au, cartesMax } signée par le niveau au-dessus ---
  async function delivrerLicence(prive, info) { const l = { v: 1, ...info }; l.sig = await signer(prive, l); return l; }

  // --- carte ---
  async function signerCarte(prive, chaine, carte) {
    const c = { v: 1, ...carte }; c.sig = await signer(prive, c);
    return { kairos: 1, chaine, carte: c };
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
  async function signaturesValides(liste, objet, signatures, exclure) {
    const cles = new Set(normRacines(liste).map((r) => r.cle)), bons = new Set();
    for (const p of signatures || []) {
      if (!cles.has(p.cle) || p.cle === exclure) continue;
      if (await verifierSig(p.cle, { ...objet, sig: p.sig })) bons.add(p.cle);
    }
    return bons;
  }
  function nouvelleRacine(info) { return { kairos: 1, type: 'racine', racine: { v: 1, regles: 1, ...info }, parrains: [] }; }
  async function parrainer(prive, clePubParrain, rc) {
    const sig = await signer(prive, rc.racine);
    rc.parrains = (rc.parrains || []).filter((p) => p.cle !== clePubParrain).concat({ cle: clePubParrain, sig });
    return rc;
  }
  async function verifierRacine(rc, racines, maintenant = new Date().toISOString().slice(0, 10), cleFondateur = null) {
    const liste = normRacines(racines);
    if (!rc || rc.type !== 'racine' || !rc.racine || !rc.racine.cle) return { ok: false, raison: 'carte racine illisible' };
    const R = rc.racine, regle = REGLES.types[R.type];
    if (!regle || R.type === 'fondateur') return { ok: false, raison: 'type de racine inconnu (grande, petite ou ong)' };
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
  function nouveauRetrait(cle, motif) { return { kairos: 1, type: 'retrait', retrait: { v: 1, cle, motif: motif || '' }, signatures: [] }; }
  async function signerRetrait(prive, clePub, rt) {
    const sig = await signer(prive, rt.retrait);
    rt.signatures = (rt.signatures || []).filter((p) => p.cle !== clePub).concat({ cle: clePub, sig });
    return rt;
  }
  async function verifierRetrait(rt, racines, cleFondateur = null) {
    const liste = normRacines(racines);
    if (!rt || rt.type !== 'retrait' || !rt.retrait || !rt.retrait.cle) return { ok: false, raison: 'carte de retrait illisible' };
    const cible = liste.find((x) => x.cle === rt.retrait.cle);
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
  function nouvelleSuspension(cle, du, motif) { return { kairos: 1, type: 'suspension', suspension: { v: 1, cle, du, au: plusJours(du, SUSP_MAX), motif: motif || '' }, signatures: [] }; }
  function nouvelleLevee(cle, du, motif) { return { kairos: 1, type: 'levee', levee: { v: 1, cle, du, motif: motif || '' }, signatures: [] }; }
  async function signerActe(prive, clePub, acte) {
    const corps = acte[acte.type]; const sig = await signer(prive, corps);
    acte.signatures = (acte.signatures || []).filter((p) => p.cle !== clePub).concat({ cle: clePub, sig });
    return acte;
  }
  async function verifierSuspension(sp, racines, cleFondateur, maintenant = new Date().toISOString().slice(0, 10), derniereLevee = null) {
    const liste = normRacines(racines), X = sp && sp.suspension;
    if (!sp || sp.type !== 'suspension' || !X || !X.cle || !X.du || !X.au) return { ok: false, raison: 'carte de suspension illisible' };
    const cible = liste.find((x) => x.cle === X.cle);
    if (!cible) return { ok: false, raison: 'cette racine n’est pas connue ici' };
    if (cible.type === 'fondateur') return { ok: false, raison: 'la racine du fondateur ne se suspend pas' };
    if (!cleFondateur) return { ok: false, raison: 'pas de clé fondateur' };
    const bons = await signaturesValides([cleFondateur], X, sp.signatures, null);
    if (!bons.has(cleFondateur)) return { ok: false, raison: 'une suspension doit être signée par la clé du fondateur' };
    if (jours(X.du, X.au) > SUSP_MAX) return { ok: false, raison: `une suspension dure ${SUSP_MAX} jours au plus` };
    if (X.du > maintenant) return { ok: false, raison: 'suspension pas encore valable' };
    if (X.au < maintenant) return { ok: false, raison: 'suspension déjà terminée' };
    if (derniereLevee && X.du <= plusJours(derniereLevee, LEVEE_PROTEGE) && X.du >= derniereLevee)
      return { ok: false, raison: `les parrains ont levé une suspension le ${derniereLevee} : pas de nouvelle suspension avant le ${plusJours(derniereLevee, LEVEE_PROTEGE + 1)}` };
    return { ok: true, cle: cible.cle, nom: cible.nom, au: X.au };
  }
  async function verifierLevee(lv, racines, cleFondateur, toutes = null) {
    const liste = normRacines(racines), X = lv && lv.levee;
    if (!lv || lv.type !== 'levee' || !X || !X.cle) return { ok: false, raison: 'carte de levée illisible' };
    const cible = normRacines(toutes || racines).find((x) => x.cle === X.cle);
    if (!cible) return { ok: false, raison: 'cette racine n’est pas connue ici' };
    const bons = await signaturesValides(liste.concat(cleFondateur ? [cleFondateur] : []), X, lv.signatures, cible.cle);
    if (cleFondateur && bons.has(cleFondateur)) return { ok: true, cle: cible.cle, nom: cible.nom, du: X.du, parFondateur: true };
    const besoin = (REGLES.types[cible.type] || REGLES.types.grande).parrains;
    if (bons.size >= besoin) return { ok: true, cle: cible.cle, nom: cible.nom, du: X.du };
    return { ok: false, raison: `il faut ${besoin} signatures pour lever la suspension de « ${cible.nom} », il y en a ${bons.size}` };
  }

  async function verifier(fichier, racine, maintenant = new Date().toISOString().slice(0, 10)) {
    const non = (raison) => ({ statut: 'non_verifiee', raison, emetteur: fichier?.carte?.emetteur || 'inconnu' });
    if (!fichier || fichier.kairos !== 1 || !Array.isArray(fichier.chaine) || !fichier.carte) return non('fichier illisible');
    const ch = fichier.chaine;
    if (ch.length < 1 || ch.length > 3) return non('chaîne de licences anormale');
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
    if (!(await verifierSig(der.cle, c))) return non('carte modifiée ou pas signée par son émetteur');
    if (c.emetteur !== der.nom) return non('le nom sur la carte ne correspond pas à la licence');
    if (c.fin > der.au) return non('carte valable plus longtemps que la licence');
    if (c.fin < maintenant) return { statut: 'expiree', raison: `carte terminée le ${c.fin}`, emetteur: c.emetteur };
    return { statut: 'verifiee', emetteur: c.emetteur, via: ch.length >= 2 ? ch[0].nom : null, fin: c.fin, racine: rac.nom || null };
  }

  // --- emballage pour le QR : JSON compressé, en base64url, précédé de « K1. » ---
  async function flux(octets, transfo) {
    const r = new Blob([octets]).stream().pipeThrough(transfo);
    return new Uint8Array(await new Response(r).arrayBuffer());
  }
  const emballer = async (f) => 'K1.' + b64u(await flux(enc.encode(JSON.stringify(f)), new CompressionStream('deflate-raw')));
  async function deballer(txt) {
    if (!txt.startsWith('K1.')) throw new Error('pas une carte AMUDDU');
    return JSON.parse(dec.decode(await flux(unb64u(txt.slice(3)), new DecompressionStream('deflate-raw'))));
  }

  return { nouvellesCles, exporterPrive, importerPrive, delivrerLicence, signerCarte, verifier, emballer, deballer, canon, nouvelleRacine, parrainer, verifierRacine, nouveauRetrait, signerRetrait, verifierRetrait, nouvelleSuspension, nouvelleLevee, signerActe, verifierSuspension, verifierLevee, REGLES };
})();
if (typeof module !== 'undefined') module.exports = KC;
window.KC = window.KC || KC;
