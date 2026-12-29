/* node verifier.cjs · Contrôle direct de l'expérience, des CSV et des sons.
   Aucun calcul de la population entière. Pour le refaire, voir recenser.py. */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const R=require("./rythmes.js"), {rendre}=require("./frappe.js");
require("./donnees/paires.js");
const paires=globalThis.Paires;
const lignes=f=>fs.readFileSync(path.join(__dirname,"donnees",f+".csv"),"utf8")
    .trim().split(/\r?\n/).slice(1).map(l=>l.split(","));
const tous=lignes("pochoirs"),recensement=lignes("recensement");
const motifs=R.exemples(paires);
assert.equal(paires.length,24);
assert.equal(recensement.length,81);
assert.deepEqual([2,3,4,5,6].map(j=>recensement.reduce((s,l)=>s+Number(l[j]),0)),[810576,414240,24,8,0]);
assert.equal(new Set(paires.map(p=>p.join("/"))).size,24);
let memes=0;
for(const [a,b] of paires){
  for(const s of [a,b]){
    assert.match(s,/^[01]{24}$/);
    assert.equal(R.departs(s,[0]).length,12);
    assert.equal((s+s).indexOf(s,1),24);
    for(let i=0;i<12;i++)assert.notEqual(s[i],s[i+12]);
  }
  assert(R.recouvrement(a,b).nombre<12);
  if(R.intervalles(a).join()===R.intervalles(b).join())memes++;
}
assert.equal(memes,8);
// Un même couple de formes est présent avec plusieurs choix de sens.
function sansSens(s){
  const mots=[s,[...s].reverse().join("")];
  return mots.flatMap(m=>R.indices(m.length).map(i=>m.slice(i)+m.slice(0,i))).sort()[0];
}
const classes=new Map();
paires.forEach((p,i)=>{
  const cle=p.map(sansSens).sort().join("/");
  if(!classes.has(cle))classes.set(cle,[]);
  classes.get(cle).push(i+1);
});
assert.deepEqual([...classes.values()],[
  [1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,21,22],[15,16,17,18],[19,20,23,24]
]);
console.log("Six paires à retournements près, quatre choix de sens par paire.");
const [a,b]=paires[0];
assert.equal(R.recouvrement(a,b).nombre,10);
assert.equal(R.ecartLocal(a,b),6);
assert.deepEqual(R.intervalles(a),[1,1,1,1,1,1,1,2,3,3,4,5]);
const t=[0,2,3],u=[0,2,3,5],v=[0,1,2,3];
for(const [i,s,tousLesDeparts] of [
  [0,t,[[6,8],[1,8]]],[0,u,[[6],[]]],[0,v,[[8],[8]]],
  [12,t,[[4,6,7,8],[7,8,11,14]]],[12,u,[[4,6],[8,11]]],[12,v,[[6,7,8],[7,8]]],
  [24,[0,1,3],[[],[0]]],[25,[0,1,6],[[0,5,9,10],[3,4,8]]]
])assert.deepEqual(R.comparer(...motifs[i],s),tousLesDeparts);
assert.deepEqual(R.cases(a,u,23),[23,1,2,4]);
assert.equal(R.recouvrement(...motifs[26]).nombre,12);
assert(R.bilan(...motifs[26]).every(x=>x.differents===0));
assert.equal(R.bilan(...motifs[24])[0].differents,0);

const catalogue=[...new Set(paires.flat())];
const nombre=(s,h)=>R.departs(s,h).length;
let ligne=0;
const formes=[],nombreSepares=Array(24).fill(0);
for(const k of [2,3,4])for(const h of R.pochoirs(24,k)){
  const totaux=new Map(catalogue.map(s=>[s,nombre(s,h)]));
  if(k===3){
    // Décomposition d'un trio en trois paires de trous.
    for(const s of catalogue){
      const [z,i,j]=h;
      const somme=nombre(s,[z,i])+nombre(s,[z,j])+nombre(s,[z,j-i]);
      assert.equal(somme,12+2*totaux.get(s));
    }
  }
  let select=0;
  paires.forEach(([x,y],i)=>{
    if(totaux.get(x)!==totaux.get(y)){
      select|=1<<i;
      nombreSepares[i]++;
    }
  });
  const combien=select.toString(2).split("1").length-1;
  if(k<=3)assert.equal(combien,0);
  else formes.push({h,select,combien});
  const champs=[k,...h,...Array(4-k).fill(""),totaux.get(a),totaux.get(b),combien];
  assert.equal(tous[ligne++].join(","),champs.join(","));
}
assert.equal(tous.length,ligne);
assert.equal(ligne,2047);
assert.equal(formes.length,1771);
assert.equal(nombreSepares[0],592);
assert(nombreSepares.every(x=>x>0));
assert.equal(Math.max(...formes.map(z=>z.combien)),16);
const courts=formes.filter(z=>z.h[3]<6);
const total=(1<<24)-1;
const largeur5=courts.filter(z=>z.h[3]<5).reduce((s,v)=>s|v.select,0);
const nonResolues=R.indices(24).filter(i=>!(largeur5&(1<<i))).map(i=>i+1);
assert.deepEqual(nonResolues,[1,4,5,8]);
const bandes=[];
courts.forEach((z,i)=>{
  for(const w of courts.slice(i+1))if((z.select|w.select)===total)bandes.push([z.h,w.h]);
});
assert.deepEqual(bandes,[[v,u],[[0,1,3,4],u]]);
assert.equal(formes.find(z=>z.h.join()===v.join()).combien,16);
assert.equal(formes.find(z=>z.h.join()===u.join()).combien,16);
console.log("24 paires, 8 inventaires de durées partagés. 2 047 pochoirs vérifiés sur chaque paire.");
console.log("Paire 01, 0 écart sur 23 doubles et 253 trios. 592 écarts sur 1 771 quadruplets.");
console.log("Maximum isolé 16/24. Bandes de largeur 5 ou moins, restent",nonResolues.join(", ")+".");
console.log("Couples de quatre trous sur six cases séparant toutes les paires",JSON.stringify(bandes));

// Contrôle échantillon par échantillon. Les frappes ne dépendent pas de la boucle.
for(const hz of [44100,48000])for(const vitesse of [.11,.16,.25]){
  const {pas,valeurs}=rendre([a,b],vitesse,hz);
  assert.equal(valeurs.length,pas*48);
  for(let i=0;i<48;i++){
    const present=(a+b)[i]==="1";
    for(let j=0;j<pas;j++){
      const x=valeurs[i*pas+j];
      assert(Number.isFinite(x)&&Math.abs(x)<1);
      assert.equal(x,present?valeurs[j]:0);
    }
  }
  assert(valeurs.some(x=>Math.abs(x)>.05));
  assert.equal(valeurs[pas-1],0);
}
console.log("Deux fréquences d’échantillonnage et trois vitesses. Frappes identiques, silences nuls.");
