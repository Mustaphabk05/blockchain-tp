// Mini-blockchain : miner 4 blocs, falsifier le bloc 1, voir la chaîne casser
// Lancer avec : node mini_chaine.js
const crypto = require("crypto");

const DIFFICULTE = "000"; // l'empreinte doit commencer par 3 zéros hexadécimaux

const sha256 = (texte) => crypto.createHash("sha256").update(texte).digest("hex");
const calculerHash = (b) => sha256(`${b.numero}|${b.precedent}|${b.donnees}|${b.nonce}`);

// Essaie les nonces un par un jusqu'à une empreinte valide
function miner(bloc) {
  bloc.nonce = 0;
  bloc.hash = calculerHash(bloc);
  while (!bloc.hash.startsWith(DIFFICULTE)) {
    bloc.nonce++;
    bloc.hash = calculerHash(bloc);
  }
  return bloc.nonce + 1; // nombre d'essais
}

// Une chaîne est valide si chaque bloc a la bonne empreinte et pointe vers le précédent
function verifier(chaine) {
  const erreurs = [];
  chaine.forEach((b, i) => {
    if (b.hash !== calculerHash(b)) erreurs.push(`bloc ${i} : contenu modifié`);
    else if (!b.hash.startsWith(DIFFICULTE)) erreurs.push(`bloc ${i} : preuve de travail absente`);
    if (i > 0 && b.precedent !== chaine[i - 1].hash) erreurs.push(`bloc ${i} : lien cassé`);
  });
  return erreurs;
}

const transactions = ["Bloc genesis", "Alice paie 250 à Bob", "Bob paie 30 à Carole", "Alice paie 15 à Carole"];
const chaine = [];
console.log(`Minage (difficulté « ${DIFFICULTE} »)`);
transactions.forEach((donnees, numero) => {
  const bloc = { numero, precedent: numero ? chaine[numero - 1].hash : "0".repeat(64), donnees };
  const essais = miner(bloc);
  chaine.push(bloc);
  console.log(`  bloc ${numero}  nonce ${String(bloc.nonce).padStart(5)}  ${bloc.hash.slice(0, 16)}…  (${essais} essais)  ${donnees}`);
});
console.log("Chaîne valide ?", verifier(chaine).length === 0);

// Fraude : Bob s'attribue 2500 au lieu de 250
console.log("\nFraude : « 250 » devient « 2500 » dans le bloc 1");
chaine[1].donnees = chaine[1].donnees.replace("250", "2500");
chaine[1].hash = calculerHash(chaine[1]); // le fraudeur recalcule l'empreinte du bloc 1
const erreurs = verifier(chaine);
erreurs.forEach((e) => console.log("  " + e));
console.log("Chaîne valide ?", erreurs.length === 0);

// Pour réparer, il faut re-miner le bloc 1 ET tous les suivants
console.log("\nRéparation : re-miner les blocs 1 à 3");
let total = 0;
for (let i = 1; i < chaine.length; i++) {
  chaine[i].precedent = chaine[i - 1].hash;
  const essais = miner(chaine[i]);
  total += essais;
  console.log(`  bloc ${i} re-miné : ${essais} essais`);
}
console.log(`Chaîne valide ? ${verifier(chaine).length === 0} (${total} essais, pendant que le vrai réseau continue d'avancer)`);
