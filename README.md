# Blockchain et Bitcoin : TP de simulation

TP du cours **Sécurité des systèmes d’information** : expliquer le code de l’article *Introduction à la blockchain* et le simuler.

**Simulation en ligne :** https://Mustaphabk05.github.io/blockchain-tp/

Réalisé par Mustapha Ben Khelifa.

## Contenu du dépôt

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page de simulation interactive : SHA-256, nonce, preuve de travail, cible, en-tête de bloc, mini-chaîne falsifiable |
| `tp_blockchain.js` | Le code de l’article (sections 3.4 à 3.10), mis à jour pour Node.js 18+ |
| `mini_chaine.js` | Une chaîne de 4 blocs : minage, fraude sur le bloc 1, puis réparation (sections 4 et 5) |

## Lancer les scripts

Il faut [Node.js](https://nodejs.org) version 18 ou plus. Aucune dépendance à installer : seul le module `crypto` intégré à Node.js est utilisé.

```bash
node tp_blockchain.js          # ou : node tp_blockchain.js VotrePrenom
node mini_chaine.js
```

La page `index.html` s’ouvre aussi directement dans un navigateur, sans serveur ni connexion.

## Ce que fait le code

| Section de l’article | Fonctions | Résultat attendu |
| --- | --- | --- |
| 3.4 L’algorithme SHA-256 | `hash` | `hash("hello world")` = `b94d27b9…2efcde9` |
| 3.5 Le nonce | `numberToInt32LE` | 1000 → `e8030000`, `hash(message + nonce)` = `51b25831…` |
| 3.6 La preuve de travail | `toReverseHexaNotation`, `calculateProofOfWork`, `testProofOfWork` | préfixe `00` → nonce `0e000000` (14) ; puis `00001f0a`, `0000fca8`, `0008e973` |
| 3.7 La cible | `bitsToTarget` | `0x04012345` → `1234500` ; `0x1d00ffff` → `00000000ffff0000…` |
| 3.8 L’indice de difficulté | `difficulty` | cible `0x404CB…` → 16 307,42 |
| 3.10 L’empreinte d’un bloc | `serializeHeader`, `hexaNotationToInt256LE`, `dateToInt32LE` | bloc 125552 → `00000000000000001e8d…` ; genesis → `000000000019d668…8ce26f` |
| 4 et 5 Consensus et fraude | `mini_chaine.js` | « 250 » devient « 2500 » → `Chaîne valide ? false`, réparée en 18 339 essais |

Une empreinte SHA-256 fait 32 octets, soit 64 caractères hexadécimaux (1 caractère = 4 bits). Bitcoin écrit les nombres en Little-Endian (octet de poids faible d’abord) : `toReverseHexaNotation` les relit à l’envers pour les afficher. Chercher un nonce est long, vérifier ne coûte qu’un calcul : c’est le principe de la preuve de travail.

## Différences avec le code de l’article (2016)

- `new Buffer(...)` est obsolète depuis Node.js 10 : remplacé par `Buffer.alloc` et `Buffer.from`.
- Le bit de signe de la cible se lit avec `(bits & 0x00800000) >> 23`. L’article écrit `>> 24`, ce qui donne toujours 0.
- L’opérateur `<<` de JavaScript travaille sur 32 bits : pour les grandes cibles (256 bits), le calcul utilise `BigInt`.
- `mini_chaine.js` n’est pas dans l’article : il illustre les sections 4 (consensus) et 5 (double dépense).

## Résultats obtenus

Les temps de calcul dépendent de la machine ; les nonces et les empreintes sont toujours identiques.

```text
$ node tp_blockchain.js
1. Empreinte SHA-256 (section 3.4)
  message en hexa : 68656c6c6f20776f726c64
  hash(message)   : b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
  hash(Mustapha)   : 50153e8f2b4482159bebca60906ddafdaf224f61c3f0e93936e5e3c23df18adc
  hash(MUstapha)   : 5cce8e8b16f219413a6953423bfd076397654029917ae7600754d0c7d98962bb

2. Nonce Little-Endian (section 3.5)
  numberToInt32LE(1000) : e8030000
  hash(message + nonce) : 51b2583117a8e0c8551883127bba6bdc3fe6603ac58ce4ad5c1c2a6def9be485
  avec le nonce 1001    : c9021f06190b15c8c3acf8a5e777e3040c6cf6ff2228ed0dc2293bf89bd78f89

3. Preuve de travail (section 3.6)
  calculateProofOfWork('00') : 0e000000
  vérification immédiate     : 003a669f5c15dd75046bae1661f6a7326bbb80ec217080bff5c97286dc03d7c6
  testProofOfWork(message, 5) :
  hash: 003a669f5c15dd75… nonce: 0000000e (14) elapsedTime: 0 ms
  hash: 003a669f5c15dd75… nonce: 0000000e (14) elapsedTime: 0 ms
  hash: 0001c1c7a764d470… nonce: 00001f0a (7946) elapsedTime: 44 ms
  hash: 00008e8dc456ce49… nonce: 0000fca8 (64680) elapsedTime: 194 ms
  hash: 000003aaa63ca127… nonce: 0008e973 (584051) elapsedTime: 1780 ms

4. Cible et difficulté (sections 3.7 et 3.8)
  bitsToTarget(0x04012345) : 1234500
  bitsToTarget(0x1d00ffff) : 00000000ffff0000000000000000000000000000000000000000000000000000
  difficulté (cible 0x404CB…) : 16307.42093852

5. Empreinte d'un bloc (section 3.10)
  en-tête 125552 : 80 octets, 0100000081cd02ab7e569e8bcd9317e2fe99f2de…
  hash 125552    : 00000000000000001e8d6829a8a21adc5d38d0a473b144b6765798e61f98bd1d
  hash genesis   : 000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f
  difficulté du bloc 125552 : 244112.48777433

6. Altération : nonce + 1 sur le bloc 125552
  hash : c629ed69d9343781a6df600b37f4d1e256a31a23f0bf0f4123d3b6f8ec416ca7 -> preuve de travail perdue, bloc rejeté
```

```text
$ node mini_chaine.js
Minage (difficulté « 000 »)
  bloc 0  nonce  5725  000caf170ccb888e…  (5726 essais)  Bloc genesis
  bloc 1  nonce   683  0004bb9eb0065660…  (684 essais)  Alice paie 250 à Bob
  bloc 2  nonce  5807  0007ec24019be90e…  (5808 essais)  Bob paie 30 à Carole
  bloc 3  nonce  3599  0002664c33b1e827…  (3600 essais)  Alice paie 15 à Carole
Chaîne valide ? true

Fraude : « 250 » devient « 2500 » dans le bloc 1
  bloc 1 : preuve de travail absente
  bloc 2 : lien cassé
Chaîne valide ? false

Réparation : re-miner les blocs 1 à 3
  bloc 1 re-miné : 111 essais
  bloc 2 re-miné : 9770 essais
  bloc 3 re-miné : 8458 essais
Chaîne valide ? true (18339 essais, pendant que le vrai réseau continue d'avancer)
```



## Sources

- *Introduction à la blockchain* (2016), d’après l’article de Satoshi Nakamoto et le wiki de bitcoin.org.
- Satoshi Nakamoto, *Bitcoin: A Peer-to-Peer Electronic Cash System*, 2008.
- Cours Sécurité des systèmes d’information, partie 4 : Blockchain et Bitcoin.
