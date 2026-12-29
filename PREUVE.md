# Ce que trois trous ne disent pas

Deux rythmes de 24 pas résistent à **tous les pochoirs à trois trous**. Ils ne se superposent jamais, même en retournant l’une des boucles. Un quatrième trou au bon endroit tranche. Essayez la [feuille en français](feuille.svg) ou [en anglais](sheet.svg).

## Le cas à vérifier avant le recensement

Chaque boucle se lit de 0 à 23. Le premier pas suit le dernier. Un pochoir compte une fois au départ d quand toutes les positions d + décalage, ramenées sur le cercle, sont frappées. Une case sans trou peut contenir une frappe ou un silence. Essayez tous les départs, sans supprimer les chevauchements.

| Paire 01 | Pas frappés |
|---|---|
| A | 0, 1, 2, 5, 6, 8, 9, 10, 11, 15, 16, 19 |
| B | 0, 1, 3, 4, 5, 8, 9, 10, 11, 14, 18, 19 |

Avec les trous 0, 2, 3, les départs de A sont 6 et 8. Ceux de B sont 1 et 8. **Les totaux sont égaux, les listes de départs diffèrent.** Connaître ces listes serait une information supplémentaire.

Ajoutez le trou 5. Le départ 6 de A tient, car les pas 6, 8, 9, 11 sont frappés. Son départ 8 échoue au pas 13. Dans B, le départ 1 échoue au pas 6 et le départ 8 au pas 13. Le compte devient **1 contre 0**. La frappe supplémentaire de A au pas 10 est permise.

### L’objection du premier temps

Les deux boucles ont le même nombre de frappes et le même inventaire des intervalles successifs, jonction comprise. Il y a sept intervalles de 1, un de 2, deux de 3, un de 4 et un de 5. Leur ordre diffère. La plus longue pause, unique, fixe un repère commode. La lire en sens inverse donne une autre possibilité.

Le calcul vérifie les 24 décalages dans chacun des deux sens. Au mieux, B recouvre 10 des 12 frappes de A, pour le reflet qui envoie le pas x sur 19 − x modulo 24. Dans le seul sens de lecture, on ne dépasse pas 9. Un décalage de cinq pas de A, fourni comme témoin, retrouve bien 12 frappes sur 12.

Autre tentative, découper mentalement le rythme en petits fragments **consécutifs**. Relevez à chaque pas les cinq cases qui commencent là, en gardant les silences, puis triez les 24 mots. Les deux listes triées coïncident. Sur six cases, elles diffèrent. Par exemple `X.XXXX` commence au pas 6 de A et n’apparaît jamais dans B. Cela porte sur les fréquences des fragments, sans mémoriser leur ordre autour du cercle.

## Pourquoi 253 égalités en découlent

Appelez P(r) le nombre de départs avec une frappe au départ et une autre r pas après. P(r) et P(24 − r) sont égaux car on peut intervertir les deux frappes. Voici donc les seuls comptes à deux trous à vérifier pour la paire 01.

| r | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 7 | 4 | 5 | 6 | 7 | 6 | 5 | 6 | 7 | 8 | 5 | 0 |
| B | 7 | 4 | 5 | 6 | 7 | 6 | 5 | 6 | 7 | 8 | 5 | 0 |

Au pas opposé à chaque frappe, douze cases plus loin, il y a un silence. Les douze diamètres portent chacun exactement une frappe. Cela se lit dans les deux partitions et découle aussi de P(12) = 0 avec douze frappes.

Prenez un pochoir quelconque de trois trous 0, a, b avec 0 < a < b < 24. Décomposez-le en trois paires et groupez chaque départ d avec son opposé d + 12. Sur ces deux placements, les trois trous révèlent deux configurations complémentaires.

| Frappes vues aux deux départs | Paires réussies sur les deux placements | Trios réussis |
|---|---:|---:|
| 3 et 0, dans un sens ou l’autre | 3 | 1 |
| 2 et 1, dans un sens ou l’autre | 1 | 0 |

Chaque couple de départs donne une paire, plus deux par trio. En additionnant sur les douze couples, le nombre T de trios vérifie

```text
P(a) + P(b) + P(b − a) = 12 + 2 T(0, a, b)
```

Exemple pour 0, 2, 3. On trouve 4 + 5 + 7 = 16. Après retrait de 12 et division par deux, il reste 2. Les P étant égaux pour A et B, tous les T le sont aussi. Il y a 23 × 22 / 2 = 253 choix avec un trou à zéro. Plusieurs choix décrivent la même forme décalée. Le calcul les garde tous.

### Ce qui peut casser l’égalité

- **La moitié opposée ne suffit pas.** Dans « B modifiée », déplacez la frappe 0 de B en 12. Chaque diamètre porte encore une frappe. À 0, 1, 6, A compte quatre passages et B modifiée trois. Les comptes à deux trous ont changé.
- **Les mêmes paires ne suffisent pas en général.** Sur le témoin à 12 pas, A frappe en 0, 1, 4, 6 et B en 0, 1, 3, 7. Les 11 pochoirs à deux trous donnent les mêmes totaux. À 0, 1, 3, on obtient 0 et 1. Les diamètres ne suivent plus la règle.
- **Un quatrième trou peut être inutile.** Pour la paire 01, les trous 0, 1, 2, 3 donnent un passage chacun. Seuls 592 des 1 771 pochoirs à quatre trous donnent un désaccord.

## De la prévision au recensement

Avant le calcul, j’attendais une première ambiguïté à 20 pas, au moins une paire conservant aussi les mêmes intervalles triés, et aucune ambiguïté restante après quatre trous dans la plage étudiée. **Le seuil de 20 est réfuté.** Les deux autres prévisions tiennent dans ce périmètre.

- De 8 à 24 pas inclus, de quatre frappes à la moitié des pas au plus, à longueur et nombre de frappes égaux. Un rythme qui répète plusieurs fois une boucle plus courte est écarté.
- Une seule boucle par rotation. Les deux sens sont gardés lors des comparaisons, car un reflet peut modifier le compte d’un pochoir orienté. On exclut ensuite toute paire formée d’une boucle et de son reflet. Une paire est non ordonnée. Des choix de sens différents peuvent donc désigner les mêmes deux formes retournées.
- Comparaison de tous les totaux avec leurs décalages, deux trous puis trois. Pour chaque paire encore égale, on essaie quatre trous. Le nombre de paires à une étape désigne les paires encore égales à **toutes** les étapes précédentes et à celle-ci.

| Plage | Boucles orientées à rotation près | Paires égales à deux trous | Encore à trois | Encore à quatre |
|---|---:|---:|---:|---:|
| 8 à 23 | 404 921 | 107 237 | 0 | 0 |
| 24 | 405 655 | 307 003 | 24 | 0 |
| Ensemble | 810 576 | 414 240 | 24 | 0 |

Les 24 paires restantes ont 12 frappes et une frappe par diamètre dans chaque boucle. **Si on permet de retourner séparément chaque boucle, les 24 paires se ramènent à six.** Pour le vérifier, écrivez chaque boucle dans les deux sens depuis chaque départ. Gardez le plus petit des 48 mots dans l’ordre alphabétique, puis rangez les deux mots de la paire dans cet ordre. Les numéros 01 à 04, par exemple, donnent tous le même couple de mots. Pour les essais de pochoirs, les 24 orientations restent dans le catalogue.

Huit paires ont aussi les mêmes intervalles successifs triés. Pour choisir la paire 01, priorité à cette égalité, puis à la longueur, au nombre de frappes, au plus grand écart de comptes à quatre trous et aux deux mots de plus petite valeur binaire. Le pas 0 est le bit de poids faible. Le plus grand écart de la paire 01 vaut deux, par exemple un passage contre trois à 0, 1, 6, 7. L’écran privilégie un motif plus court pour la manipulation.

## Une paire inconnue, les mêmes bandes pour toute la classe

Cette question vient **après** le recensement. J’attendais qu’un seul pochoir de quatre trous soit insuffisant et que deux bandes de huit cases chacune suffisent. Le test porte sur les 24 paires numérotées, sans les témoins. Une bande sépare une paire si ses deux totaux diffèrent.

1. Appliquez les 1 771 pochoirs aux 24 paires. Le meilleur total de paires distinguées par un seul pochoir est 16. Aucun pochoir à quatre trous ne suffit pour les 24 paires à la fois.
2. Les décalages 0, 1, 2, 3 séparent 16 paires. Les décalages 0, 2, 3, 5 en séparent aussi 16. Huit sont communes. Leur union couvre les 24. Les deux bandes se choisissent avant de voir les rythmes.
3. La largeur est le numéro du dernier trou plus un, pour une bande commençant à zéro. Même en utilisant **tous** les pochoirs à quatre trous de largeur au plus cinq, les paires 01, 04, 05 et 08 restent indiscernables. Il faut donc atteindre six cases. Toutes les formes tiennent compte de la jonction en cours de lecture.
4. Sur une largeur de six, deux couples de pochoirs suffisent. On peut remplacer le premier par 0, 1, 3, 4 et conserver 0, 2, 3, 5.

« Deux bandes suffisent » signifie qu’au moins une des deux révèle une différence dans chaque paire présélectionnée. Il ne s’agit pas d’identifier une boucle arbitraire avec deux nombres.

### Ce que changent les deux exemples de la feuille

Restreignons d’abord la question aux paires 01 et 13 et aux **trois bandes imprimées**. I donne des totaux égaux dans les deux paires. II sépare seulement 01 et III seulement 13. Aucune de ces trois bandes ne sépare les deux exemples à elle seule.

Gardons les mêmes paires et déplaçons le trou 3 de II en 4. Le motif **0, 2, 4, 5** donne un seul départ en A (6) et aucun en B sur la paire 01. Sur la paire 13, A passe en 4 et 6, B en 9. À ce dernier départ, les quatre frappes se lisent en 9, 11, 13 et 14.

Cette bande supplémentaire sépare donc **les deux exemples**, mais seulement **12 des 24 paires**. Elle a quatre trous et s’étend sur six cases. Elle respecte à la fois les égalités à trois trous, le maximum de 16 paires pour une bande à quatre trous et la largeur minimale de six pour couvrir tout le catalogue avec deux bandes. La conclusion sur les deux bandes concerne un choix fixé avant de connaître la paire.

## Données et contrôle

- [paires.js](donnees/paires.js) contient les 24 paires. Chaque chaîne se lit de gauche à droite à partir de 0. Le chiffre 1 indique une frappe. L’ordre du tableau donne le numéro de paire.
- [recensement.csv](donnees/recensement.csv) donne les 81 choix de longueur et de nombre de frappes. La colonne `egales_3_memes_intervalles` est un sous-ensemble de `egales_3`.
- [pochoirs.csv](donnees/pochoirs.csv) donne les 2 047 pochoirs ancrés, les deux comptes de la paire 01 et le nombre de paires distinguées dans le catalogue. Un champ de position vide indique un trou absent.
- [verifier.cjs](verifier.cjs) fait tourner les pochoirs sur les mots fournis. Il contrôle les comptes du CSV, la formule des trios, la couverture des bandes, les témoins et la synthèse sonore.
- [check_sheets.py](check_sheets.py) lit les cases et les repères des deux feuilles, fait glisser les bandes puis compare les départs et les totaux au corrigé bilingue.
- [recenser.py](recenser.py) refait le dénombrement et la sélection sans utiliser la page ni la liste des paires avant comparaison finale. Les deux commandes sont dans la [notice](README.md).

Pour le recensement, le plus petit mot binaire non constant de chaque classe par rotation commence par 0 et finit par 1, en lisant le bit de poids fort en premier. Une rotation strictement plus petite élimine le mot. Une rotation non triviale égale signale une période plus courte. Au contrôle du nombre, on soustrait des combinaisons de k frappes parmi n pas tous les mots déjà obtenus en répétant un mot de période minimale plus courte. Chaque mot de période minimale n possède n départs distincts.

Le programme regroupe les boucles par les distances courtes de leurs paires de frappes. Pour une distance inférieure au demi-tour, chaque paire non ordonnée contribue une fois à chacun des deux décalages opposés. Un diamètre contribue deux fois au même décalage. L’égalité de ces histogrammes équivaut donc à celle des comptes à deux trous. La suite du calcul compare les trios sur les boucles doublées puis construit directement les quadruplets de frappes réalisés.

## Origine et portée

Les rythmes, tableaux, sons, dessins et textes de cette expérience ont été produits pour elle. Aucun enregistrement musical extérieur. Le son est un coup bref construit numériquement, sans accent de début de mesure. Les exercices comparent des comptes précis. Aucune expérience d’écoute humaine n’est rapportée.

La question mathématique a des antécédents. La contribution proposée ici est une manipulation musicale et son contrôle sur papier, avec une comparaison de deux bandes courtes.

- Godfried T. Toussaint décrit les boucles sur un cercle et les distances entre frappes. [Interlocking Rhythms, Duration Interval Content, Cyclotomic Sets, and the Hexachordal Theorem](https://cgm.cs.mcgill.ca/~godfried/publications/interlocking-rhythms.pdf).
- Tamás Keleti et Mihail N. Kolountzakis étudient les comptes de translations de petits ensembles et la reconstruction à rotation près. Notre convention exclut aussi les paires qui ne diffèrent que par reflet. [On the determination of sets by their triple correlation in finite cyclic groups](https://arxiv.org/abs/math/0603415).
- Jan Simon étudie la reconstruction de coloriages de groupes finis à partir de motifs de taille donnée. [Reconstructing Colourings of Finite Groups, thèse, RWTH Aachen, 2017](https://publications.rwth-aachen.de/record/698365).

Aucune conclusion au-delà de la plage du test sur des rythmes plus longs, irréguliers, accentués ou joués avec plusieurs timbres. Le calcul ne donne aucune probabilité de confusion à l’oreille.
