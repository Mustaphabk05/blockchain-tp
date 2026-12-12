// TP blockchain : le code de l'article « Introduction à la blockchain », mis à jour
// pour Node.js 18+ (Buffer.from / Buffer.alloc à la place de new Buffer, obsolète).
// Lancer avec : node tp_blockchain.js [prénom]
const crypto = require("crypto");

// ---------- 3.4 L'algorithme SHA-256 ----------
// Calcule l'empreinte SHA-256 d'un buffer d'octets (32 octets = 256 bits)
const hash = function (buffer) {
  const f = crypto.createHash("sha256");
  const h = f.update(buffer);
  return h.digest();
};

// ---------- 3.5 Le nonce ----------
// Écrit un nombre sur 32 bits, octet de poids faible d'abord (Little-Endian)
const numberToInt32LE = function (n) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(n, 0);
  return buffer;
};

// ---------- 3.6 La preuve de travail ----------
// Lit un nombre Little-Endian en partant du dernier octet : affichage « humain »
Buffer.prototype.toReverseHexaNotation = function () {
  let hexa = "";
  for (let i = this.length - 1; i >= 0; i--) {
    const digits = this[i].toString(16);
    hexa += ("0" + digits).slice(-2); // ajoute un "0" devant un seul chiffre
  }
  return hexa;
};

// proof est une chaîne de "0" : chaque caractère hexa vaut 4 bits à zéro
const calculateProofOfWork = function (proof, message) {
  const len = proof.length;
  for (let nonce = 0; ; nonce++) {
    const nonceLE = numberToInt32LE(nonce);
    const hashCode = hash(Buffer.concat([message, nonceLE]));
    const result = hashCode.toReverseHexaNotation();
    if (result.substr(0, len) === proof) return nonceLE;
  }
};

const testProofOfWork = function (message, loops) {
  let proof = "0";
  for (let i = 0; i < loops; i++) {
    const t1 = Date.now();
    const nonce = calculateProofOfWork(proof, message);
    const t2 = Date.now();
    const hashCode = hash(Buffer.concat([message, nonce]));
    console.log(
      "  hash:", hashCode.toReverseHexaNotation().slice(0, 16) + "…",
      "nonce:", nonce.toReverseHexaNotation(),
      "(" + nonce.readUInt32LE(0) + ")",
      "elapsedTime:", t2 - t1, "ms"
    );
    proof += "0";
  }
};

// ---------- 3.7 La cible de la preuve de travail ----------
// bits = forme compacte sur 32 bits : 1 octet d'exposant + 23 bits de valeur (mantisse)
// BigInt évite le dépassement de « << » sur 32 bits pour les grandes cibles
const bitsToTarget = function (bits) {
  const sign = (bits & 0x00800000) >> 23; // le bit de signe (24e bit)
  const exponent = (bits & 0xff000000) >>> 24; // décalage en nombre d'octets
  const mantissa = bits & 0x007fffff; // la valeur
  const target = BigInt(mantissa) << BigInt(8 * (exponent - 3));
  return sign ? -target : target;
};
const toHexa256 = (n) => n.toString(16).padStart(64, "0");

// ---------- 3.8 L'indice de difficulté ----------
const MAX_TARGET = bitsToTarget(0x1d00ffff); // effort minimum : difficulté 1
const difficulty = (target) => Number((MAX_TARGET * 10n ** 8n) / target) / 1e8;

// ---------- 3.10 L'empreinte numérique d'un bloc ----------
const dateToInt32LE = function (date) {
  const time = date.getTime() / 1000; // retire les millisecondes
  return numberToInt32LE(time);
};

// Lit 64 caractères hexa et les range à l'envers : 256 bits en Little-Endian
const hexaNotationToInt256LE = function (hexa) {
  const bytes = new Array(32);
  for (let i = 0, j = 31, len = hexa.length; i < len; i += 2, j--) {
    bytes[j] = parseInt(hexa[i] + hexa[i + 1], 16);
  }
  return Buffer.from(bytes);
};

const serializeHeader = function (header) {
  const buffers = [];
  buffers.push(numberToInt32LE(header.version));
  buffers.push(hexaNotationToInt256LE(header.previousBlockHash));
  buffers.push(hexaNotationToInt256LE(header.merkleRootHash));
  buffers.push(dateToInt32LE(header.time));
  buffers.push(numberToInt32LE(header.bits));
  buffers.push(numberToInt32LE(header.nonce));
  return Buffer.concat(buffers); // 4 + 32 + 32 + 4 + 4 + 4 = 80 octets
};

const blockHash = (header) => hash(hash(serializeHeader(header))).toReverseHexaNotation(); // hachage double

// ======================= Exécution =======================
console.log("1. Empreinte SHA-256 (section 3.4)");
const message = Buffer.from("hello world");
console.log("  message en hexa :", message.toString("hex"));
console.log("  hash(message)   :", hash(message).toString("hex"));
const prenom = process.argv[2] || "Mustapha";
const prenomMaj = prenom.slice(0, 2).toUpperCase() + prenom.slice(2); // une majuscule de plus
for (const p of [prenom, prenomMaj]) {
  console.log(`  hash(${p})`.padEnd(18), ":", hash(Buffer.from(p)).toString("hex"));
}

console.log("\n2. Nonce Little-Endian (section 3.5)");
const nonce = numberToInt32LE(1000);
console.log("  numberToInt32LE(1000) :", nonce.toString("hex"));
console.log("  hash(message + nonce) :", hash(Buffer.concat([message, nonce])).toString("hex"));
console.log("  avec le nonce 1001    :", hash(Buffer.concat([message, numberToInt32LE(1001)])).toString("hex"));

console.log("\n3. Preuve de travail (section 3.6)");
const n00 = calculateProofOfWork("00", message);
console.log("  calculateProofOfWork('00') :", n00.toString("hex"));
console.log("  vérification immédiate     :", hash(Buffer.concat([message, n00])).toReverseHexaNotation());
console.log("  testProofOfWork(message, 5) :");
testProofOfWork(message, 5);

console.log("\n4. Cible et difficulté (sections 3.7 et 3.8)");
console.log("  bitsToTarget(0x04012345) :", bitsToTarget(0x04012345).toString(16));
console.log("  bitsToTarget(0x1d00ffff) :", toHexa256(MAX_TARGET));
const exemple = BigInt("0x00000000000404CB000000000000000000000000000000000000000000000000");
console.log("  difficulté (cible 0x404CB…) :", difficulty(exemple));

console.log("\n5. Empreinte d'un bloc (section 3.10)");
const bloc125552 = {
  version: 1,
  previousBlockHash: "00000000000008a3a41b85b8b29ad444def299fee21793cd8b9e567eab02cd81",
  merkleRootHash: "2b12fcf1b09288fcaff797d71e950e71ae42b91e8bdb2304758dfcffc2b620e3",
  time: new Date("2011-05-21T17:26:31Z"),
  bits: 440711666,
  nonce: 2504433986,
};
const genesis = {
  version: 1,
  previousBlockHash: "0".repeat(64),
  merkleRootHash: "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b",
  time: new Date("2009-01-03T18:15:05Z"),
  bits: 0x1d00ffff,
  nonce: 2083236893,
};
const header = serializeHeader(bloc125552);
console.log("  en-tête 125552 :", header.length, "octets,", header.toString("hex").slice(0, 40) + "…");
console.log("  hash 125552    :", blockHash(bloc125552));
console.log("  hash genesis   :", blockHash(genesis));
console.log("  difficulté du bloc 125552 :", difficulty(bitsToTarget(bloc125552.bits)));

console.log("\n6. Altération : nonce + 1 sur le bloc 125552");
console.log("  hash :", blockHash({ ...bloc125552, nonce: bloc125552.nonce + 1 }), "-> preuve de travail perdue, bloc rejeté");
