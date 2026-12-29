/* Calculs discrets partagés par la page et les tests. Aucun son dans les données. */
"use strict";
(function (racine) {
  const indices = n => Array.from({length:n}, (_,i) => i);
  const cases = (s,h,d) => h.map(x=>(x+d)%s.length);
  function departs(s,h) {
    return indices(s.length).filter(d=>h.every(x=>s[(d+x)%s.length]==="1"));
  }
  function comparer(a,b,h) {
    return [departs(a,h), departs(b,h)];
  }
  function* pochoirs(n,k,d=[0]) {
    if(k===d.length) { yield d; return; }
    const fin=n-k+d.length;
    for(let i=d[d.length-1]+1;i<=fin;i++)yield* pochoirs(n,k,d.concat(i));
  }
  function bilan(a,b) {
    return [2,3,4].map(k=>{
      let total=0, differents=0, premier=null;
      for(const h of pochoirs(a.length,k)){
        total++;
        if(departs(a,h).length!==departs(b,h).length) {
          differents++;
          if(!premier)premier=h;
        }
      }
      return {k,total,differents,premier};
    });
  }
  function recouvrement(a,b) {
    const n=a.length;
    let meilleur={nombre:-1};
    for(const sens of [1,-1])for(let d=0;d<n;d++){
      let nombre=0;
      for(let x=0;x<n;x++)if(a[x]==="1" && b[(n+sens*(x-d))%n]==="1")nombre++;
      if(nombre>meilleur.nombre)meilleur={nombre,sens,d};
    }
    return meilleur;
  }
  function intervalles(s) {
    const taps=departs(s,[0]);
    return taps.map((x,j)=>(taps[j+1]??(taps[0]+s.length))-x).sort((a,b)=>a-b);
  }
  function fragments(s,k){
    return indices(s.length).map(i=>(s+s).slice(i,i+k)).sort().join(" ");
  }
  function ecartLocal(a,b) {
    for(let k=1;k<=a.length;k++)if(fragments(a,k)!==fragments(b,k))return k;
    return null;
  }
  function exemples(catalogue) {
    const a=catalogue[0][0],b=catalogue[0][1];
    return [
      ...catalogue,
      ["110010100000","110100010000"],
      [a, "0"+b.slice(1,12)+"1"+b.slice(13)],
      [a,a.slice(-5)+a.slice(0,-5)]
    ];
  }
  const api={indices,cases,departs,comparer,pochoirs,bilan,recouvrement,intervalles,fragments,ecartLocal,exemples};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else racine.Rythmes=api;
})(globalThis);
