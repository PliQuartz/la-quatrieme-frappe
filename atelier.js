"use strict";
(()=>{
  const $=id=>document.getElementById(id);
  const anglais=()=>location.hash==="#en"||location.hash==="#en-verification";
  const detail=()=>location.hash==="#verification"||location.hash==="#en-verification";
  let en=anglais();
  const t=(fr,english)=>en?english:fr;
  // Store the French copy once. No trial data, audio or DOM subtree is reset on a language change.
  const textes=Array.from(document.querySelectorAll("[data-en]"),el=>[el,el.textContent]);
  const noms=Array.from(document.querySelectorAll("[data-name]"),el=>[el,el.getAttribute("aria-label")]);
  const titres=Array.from(document.querySelectorAll("[data-title]"),el=>[el,el.title]);
  const langues=[$("langue"),$("langue-regle")];
  const meta=document.querySelector('meta[name="description"]'), description=meta.content;
  const complet=!!(window.Paires&&window.Rythmes&&window.Frappe);
  let panneAudio=false;
  function incident(){
    $("incident").hidden=complet&&!panneAudio;
    $("incident").textContent=!complet?t(
      "Il manque un fichier. Ouvrez index.html dans le dossier extrait avec ses scripts et le dossier donnees.",
      "A file is missing. Extract the entire folder and keep the scripts and donnees folder beside index.html."
    ):panneAudio?t(
      "Le son est indisponible dans ce navigateur. Les cercles, les comptes et la feuille restent utilisables.",
      "Sound is unavailable. You can still use the circles, counts and paper worksheet."
    ):"";
  }
  function page(){
    document.documentElement.lang=t("fr","en");
    document.title=t("La quatrième frappe","The fourth hit")+" · PliQuartz";
    meta.content=t(description,"Listen to two rhythm loops or follow the dots. Slide a stencil around each loop and compare counts on screen or on paper.");
    for(const [el,fr] of textes)el.textContent=t(fr,el.dataset.en);
    for(const [el,fr] of noms)el.setAttribute("aria-label",t(fr,el.dataset.name));
    for(const [el,fr] of titres)el.title=t(fr,el.dataset.title);
    for(const a of document.querySelectorAll("a.feuille"))a.setAttribute("href",t("feuille.svg","sheet.svg"));
    $("lien-detail").setAttribute("href",t("#verification","#en-verification"));
    for(const b of langues){
      b.lang=t("en","fr");
      b.textContent=t("English","Français");
      b.setAttribute("aria-label",t("Switch to English","Passer au français"));
    }
    incident();
  }
  page();
  if(!complet){
    for(const id of ["aide","machine","avant"])$(id).hidden=true;
    for(const b of langues)b.addEventListener("click",()=>{en=!en;page();});
    return;
  }
  const R=Rythmes, groupes=R.exemples(Paires), lettres=["A","B"];
  const trois=[0,2,3], quatre=[0,2,3,5];
  const reste=matchMedia("(prefers-reduced-motion: reduce)");
  const nom=i=>i<24?t("Paire ","Pair ")+String(i+1).padStart(2,"0"):
    [t("Témoin · 12 pas","12-step control"),t("B modifiée","Changed B"),t("A décalée","Shifted A")][i-24];
  const platine=i=>$("disque"+lettres[i]);
  const fmt=x=>x.toLocaleString(t("fr-FR","en-GB"));
  const liste=x=>x.join(", ");
  const decompte=n=>n+t(" passage"+(n>1?"s":""),n===1?" match":" matches");
  const est=(s,h)=>s.join()===h.join();
  const diff=(a,b,h)=>R.departs(a,h).length!==R.departs(b,h).length;
  let numero=0,duo=groupes[0],n=24,h=trois.slice(),d=0,choix="",ancrages=[];
  let vitesse=$("tempo").querySelector("option[selected]").value;
  let enLecture="",piste=[],finie=false,limite="",statistiques,dernierMessage="",total=0;
  function texteBouton(b,texte,marche){
    b.setAttribute("aria-pressed",String(marche));
    b.querySelector("use").setAttribute("href",marche?"#stop":"#jouer");
    b.querySelector("svg + span").textContent=texte;
  }
  function affichageSon(){
    for(const l of lettres){
      const actif=enLecture===l;
      const b=$("ecoute"+l);
      const verbe=actif?t("Arrêter","Stop"):t("Écouter","Play");
      texteBouton(b,verbe,actif);
      b.setAttribute("aria-label",verbe+t(" la boucle "," loop ")+l);
    }
    const deux=enLecture==="AB";
    texteBouton($("duo"),deux?t("Arrêter la lecture","Stop playback"):t("Écouter A puis B","Play A then B"),deux);
    $("etat-son").textContent=deux?t("Lecture de A puis B.","Playing A then B."):
      enLecture?t("Lecture de la boucle ","Playing loop ")+enLecture+".":
      finie?t("Lecture terminée.","Playback ended."):"";
  }
  function suivre(i,t){
    for(const j of [0,1]){
      const m=platine(j).querySelector(".aiguille");
      if(!m)continue;
      const actif=piste[i]===j&&t>=0;
      m.setAttribute("visibility",actif&&!reste.matches?"visible":"hidden");
      if(actif)m.setAttribute("transform","rotate("+(360*t/n)+" 180 180)");
      platine(j).classList.toggle("active",actif);
    }
  }
  function finSon(){
    enLecture="";piste=[];finie=!panneAudio;
    affichageSon();
  }
  const audio=Frappe.lecteur(suivre,finSon,()=>{
    panneAudio=true;
    finSon();
    incident();
  });
  function arreter(){
    audio.couper();
    if(enLecture)finSon();
  }
  function jouer(cible){
    if(enLecture===cible){arreter();return;}
    arreter();
    if(panneAudio){panneAudio=false;incident();}
    enLecture=cible;finie=false;
    piste=cible.split("").map(l=>lettres.indexOf(l));
    affichageSon();
    audio.lancer(piste.map(i=>duo[i]),Number(vitesse));
  }
  for(const l of lettres)$("ecoute"+l).addEventListener("click",()=>jouer(l));
  $("duo").addEventListener("click",()=>jouer("AB"));
  $("tempo").addEventListener("change",()=>{
    vitesse=$("tempo").value;
    arreter();
  });
  window.addEventListener("pagehide",arreter);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)arreter();});

  // Les trous sont des décalages. Le départ d tourne, le rythme reste fixe.
  function xy(i,r){
    const a=2*Math.PI*i/n;
    return [(180+r*Math.sin(a)).toFixed(3),(180-r*Math.cos(a)).toFixed(3)];
  }
  function cercle(i,r,rayon,classe){
    const [x,y]=xy(i,r);
    return '<circle cx="'+x+'" cy="'+y+'" r="'+rayon+'" class="'+classe+'"/>';
  }
  function trait(i,a,b,classe){
    const [x,y]=xy(i,a), [u,v]=xy(i,b);
    return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" class="'+classe+'"/>';
  }
  function dessiner(j){
    const mot=duo[j];
    let g='<circle cx="180" cy="180" r="150" fill="#0b1b22"/>';
    for(let r=82;r<=119;r+=3.5)g+='<circle cx="180" cy="180" r="'+r+'" class="couronne"/>';
    g+='<circle cx="180" cy="180" r="150" fill="none" stroke="#465f66" stroke-width="1"/>';
    for(let i=0;i<n;i++){
      const fort=i%(n/4)===0;
      const [x,y]=xy(i,167);
      g+=trait(i,150,fort?156:153,fort?"repere":"ligne");
      g+='<text x="'+x+'" y="'+y+'" dy=".35em" class="'+(fort?"fort":n===24&&i%2?"pair-impair":"")+'">'+i+'</text>';
      g+=cercle(i,134,mot[i]==="1"?9.7:6.8,mot[i]==="1"?"touche":"pause");
    }
    g+='<g class="vue-trous"></g><g class="aiguille" visibility="hidden">'+trait(0,81,118,"curseur")+cercle(0,112,3,"sonne")+'</g>';
    platine(j).innerHTML=g;
  }
  function marquer(){
    const depart=t("Départ ","Start ")+d;
    const places=R.cases(duo[0],h,d);
    const trous=t(["Deux","Trois","Quatre"][h.length-2]+" trous",["Two","Three","Four"][h.length-2]+" holes");
    $("etape").textContent=$("question").hidden?trous+" · "+depart:depart+t(" · Pas "," · Steps ")+liste(places);
    for(const j of [0,1]){
      const s=duo[j],pl=platine(j);
      let nomImage=t("Boucle ","Loop ")+lettres[j]+t(". Frappes aux pas ",". Hits at steps ")+liste(R.departs(s,[0]))+".";
      const dessin=places.map(x=>cercle(x,134,14.2,"fenetre")).join("")+trait(d,103,116,"repere");
      const manque=places.filter(i=>s[i]==="0");
      nomImage+=t(" Trous aux pas "," Holes at steps ")+liste(places)+". "+
        (manque.length?t("Silence aux pas ",manque.length===1?"Rest at step ":"Rests at steps ")+liste(manque)+".":t("Passage complet.","All holes match."));
      pl.querySelector(".vue-trous").innerHTML=dessin;
      pl.setAttribute("aria-label",nomImage);
    }
  }
  function pochoir(){
    const fin=h[h.length-1];
    const largeur=fin<6?6:fin<8?8:fin<12?12:24;
    const g=$("gabarit");
    g.className="gabarit"+(largeur>8?" long":largeur===8?" moyen":"");
    g.setAttribute("aria-label",t("Trous aux positions ","Holes at offsets ")+liste(h)+t(". Toutes les autres cases sont libres.",". Other steps are unrestricted."));
    g.innerHTML=R.indices(largeur).map(i=>'<span class="case'+(h.includes(i)?" trou":"")+'">'+i+'</span>').join("");
  }
  // Le navigateur peut restaurer des champs après le chargement, sans événement change.
  // Le document courant reste la référence, y compris si Précédent le sort du cache.
  function commandes(){
    const curseur=$("depart");
    if($("paire").value!==String(numero))$("paire").value=String(numero);
    if(curseur.max!==String(n-1))curseur.max=n-1;
    if(curseur.value!==String(d))curseur.value=d;
    if($("tempo").value!==vitesse)$("tempo").value=vitesse;
  }
  window.addEventListener("pageshow",commandes);
  window.addEventListener("popstate",commandes);
  function entete(){
    for(const [j,mot] of Paires[10].entries()){
      const l=lettres[j],ligne=$("ligne11"+l);
      const signes=mot.replaceAll("1","X").replaceAll("0",".");
      ligne.textContent=l+" "+signes.match(/.{6}/g).join(" ")+" | "+signes.slice(0,5);
      ligne.setAttribute("aria-label",t("Paire 11, boucle ","Pair 11, loop ")+l+
        t(". Frappes aux pas ",". Hits at steps ")+liste(R.departs(mot,[0]))+".");
    }
    $("tour").textContent=t(
      "Le curseur s’arrête à "+(n-1)+". Le bouton → ramène à 0. Comptez chaque départ une seule fois.",
      "The slider stops at "+(n-1)+". The → button takes you back to 0. Count each start only once."
    );
    $("numero").textContent=nom(numero);
    $("mesure").textContent=n+t(" pas · "," steps · ")+R.departs(duo[0],[0]).length+t(" frappes"," hits");
  }
  function compter(){
    const [a,b]=ancrages.map(r=>r.length);
    const meme=a===b;
    $("totaux").textContent=meme?decompte(a)+t(" chacun"," each"):"A · "+a+"   /   B · "+b;
    let phrase;
    if(numero===0&&est(h,trois)){
      phrase=t("A passe aux départs 6 et 8. B passe à 1 et 8. Les 253 pochoirs à trois trous donnent tous égalité.",
        "A matches at starts 6 and 8. B matches at 1 and 8. All 253 three-hole stencils give equal counts.");
    }else if(numero===0&&est(h,quatre)){
      phrase=t("Au départ 6, A frappe aux pas 6, 8, 9 et 11. B ne réunit ces quatre frappes à aucun départ.",
        "From start 6, A hits steps 6, 8, 9 and 11. No start in B gives this pattern of four hits.");
    }else if(numero===26){
      phrase=t("B est la boucle A décalée de cinq pas. Chaque passage change de place et le total reste le même.",
        "B is loop A shifted by five steps. Matches move with the loop and the count stays the same.");
    }else if(numero===25){
      phrase=t("La frappe de B au pas 0 a été déplacée au pas 12. Le demi-tour échange encore frappes et silences.",
        "The hit at step 0 of B moved to step 12. A half turn still swaps hits and rests.");
    }else if(numero===24){
      phrase=t("Sur ce témoin de 12 pas, deux trous donnent toujours égalité. Les trous 0, 1 et 3 distinguent A de B.",
        "In this 12-step control all two-hole counts tie. Holes 0, 1 and 3 tell A and B apart.");
    }else{
      phrase=meme?t("Le total est le même. Les départs peuvent différer.","The counts tie. The starting steps can differ."):
        t("Ces deux nombres suffisent pour distinguer les boucles.","The counts distinguish the two loops.");
    }
    $("pari").hidden=!choix;
    $("pari").textContent=choix?t("Votre pari · ","Your guess · ")+$(choix).textContent:"";
    if(choix)phrase=((choix==="oui")===meme?t("Bien vu. ","Good call. "):t("Vérifiez les départs. ","Check the starting steps. "))+phrase;
    $("constat").textContent=phrase;
    $("modifier").textContent=est(h,trois)?t("Ajouter le quatrième trou","Add the fourth hole"):
      est(h,quatre)?t("Revenir à trois trous","Back to three holes"):t("Reprendre les trous 0, 2, 3","Restore holes 0, 2, 3");
  }
  function creerTrous(){
    $("trous").replaceChildren();
    for(let i=0;i<n;i++){
      const b=document.createElement("button");
      b.textContent=i;
      b.disabled=i===0;
      b.addEventListener("click",()=>{
        const present=h.includes(i);
        if((present&&h.length===2)||(!present&&h.length===4)){
          limite=present?"min":"max";
          conseil();
          return;
        }
        changerTrous(present?h.filter(x=>x!==i):h.concat(i).sort((a,b)=>a-b),false);
      });
      $("trous").append(b);
    }
  }
  function conseil(){
    const texte=limite==="min"?t("Gardez au moins deux trous. Ajoutez-en un avant d’en retirer un autre.",
      "Keep at least two holes. Add one before removing another."):
      limite==="max"?t("Quatre trous au maximum. Retirez un trou avant d’en ajouter un.",
        "Four holes at most. Remove one before adding another."):
      t("Trous ","Holes ")+liste(h)+t(". Sous le premier trou, le pas de départ. Une croix signale un silence sous un trou.",
        ". The first hole marks the starting step. A cross means a rest under a hole.");
    if($("conseil").textContent!==texte)$("conseil").textContent=texte;
  }
  function ligne(){
    const cases=R.cases(duo[0],h,d);
    const etat=[];
    for(const j of [0,1]){
      const mot=duo[j],l=lettres[j],cible=$("portee"+l);
      const silence=cases.filter(i=>mot[i]==="0");
      const phrase=l+(silence.length?t(" manque "," misses ")+liste(silence):t(" passe"," matches"));
      etat.push(phrase);
      cible.innerHTML=R.indices(n).map(i=>{
        const pas=(i+d)%n,hit=mot[pas]==="1",test=h.includes(i);
        const label=t("Pas ","Step ")+pas+(hit?t(" · frappe"," · hit"):t(" · silence"," · rest"));
        return '<span title="'+label+'" class="'+(hit?"coup ":"")+(test?"sonde "+(hit?"":"rate"):"")+'"></span>';
      }).join("");
      cible.setAttribute("aria-label",t("Boucle ","Loop ")+l+t(". Depuis le pas ",". Starting at step ")+d+", "+phrase+".");
      for(const b of $("liste"+l).querySelectorAll("button"))b.setAttribute("aria-pressed",String(Number(b.textContent)===d));
    }
    $("position").textContent=t("Départ ","Start ")+d;
    commandes();
    $("lecture").textContent=t("Pas ","Steps ")+liste(cases)+". "+etat.join(" · ")+".";
    $("depart").setAttribute("aria-valuetext",$("position").textContent+". "+$("lecture").textContent);
    marquer();
  }
  function annoncer(type){
    dernierMessage=type;
    let message="";
    if(type==="pret")message=t("Paire 01. Prêt à recommencer.","Pair 01. Ready to start again.");
    if(type==="position")message=$("position").textContent+". "+$("lecture").textContent;
    if(type==="compte"){
      message=nom(numero)+t(". Trous ",". Holes ")+liste(h)+". A, "+decompte(ancrages[0].length)+
        ". B, "+decompte(ancrages[1].length)+". "+($("pari").hidden?"":$("pari").textContent+". ")+$("constat").textContent;
    }
    if($("annonce").textContent!==message)$("annonce").textContent=message;
  }
  function placer(x,annoncerPosition=true){
    d=(x+n)%n;
    ligne();
    // The slider already speaks the complete value, including both loops.
    annoncer(annoncerPosition?"position":"");
  }
  function remplirListes(){
    for(const j of [0,1]){
      const cible=$("liste"+lettres[j]);
      cible.replaceChildren();
      for(const i of ancrages[j]){
        const b=document.createElement("button");
        b.textContent=i;
        b.setAttribute("aria-label",t("Examiner le départ ","Inspect start ")+i+t(" de "," in ")+lettres[j]);
        b.addEventListener("click",()=>placer(i));
        cible.append(b);
      }
      if(!ancrages[j].length)cible.textContent=t("Aucun","None");
    }
  }
  function resultats(){
    compter();remplirListes();
    for(const [i,b] of Array.from($("trous").children).entries()){
      b.setAttribute("aria-pressed",String(h.includes(i)));
      b.setAttribute("aria-label",i===0?t("Trou fixe à zéro","Fixed hole at 0"):t("Trou au décalage ","Hole at offset ")+i);
    }
    for(const b of $("modeles").children)b.setAttribute("aria-pressed",String(b.dataset.forme===h.join()));
    conseil();
    $("couverture").textContent=t("Le pochoir en cours distingue ","The current stencil distinguishes ")+total+
      t(" des 24 paires numérotées. Les témoins sont à part."," of the 24 numbered pairs. Controls are excluded.");
  }
  function changerTrous(valeurs,chercher=true,prediction=""){
    h=valeurs.slice();choix=prediction;limite="";
    ancrages=R.comparer(...duo,h);
    total=Paires.filter(([a,b])=>diff(a,b,h)).length;
    if(chercher)d=ancrages[0].find(i=>!ancrages[1].includes(i))??ancrages[1].find(i=>!ancrages[0].includes(i))??ancrages[0][0]??0;
    pochoir();resultats();ligne();
    annoncer("compte");
  }
  function calculerStats(){
    statistiques={
      bilan:R.bilan(...duo),
      maxi:R.recouvrement(...duo).nombre,
      frappes:R.departs(duo[0],[0]).length,
      meme:est(R.intervalles(duo[0]),R.intervalles(duo[1])),
      longueur:R.ecartLocal(...duo)
    };
    synthese();
  }
  function synthese(){
    const {bilan,maxi,frappes,meme,longueur}=statistiques;
    $("stats-intro").textContent=t(
      "En essayant les "+2*n+" rotations et reflets de B, on superpose au mieux "+maxi+" frappes sur "+frappes+". ",
      "Among the "+2*n+" rotations and reflections of B, the best alignment matches "+maxi+" of "+frappes+" hits. "
    )+(meme?t("Les durées entre frappes successives sont les mêmes une fois triées.","The sorted gaps between hits are identical."):
        t("Les durées entre frappes successives diffèrent même après tri.","The gaps between hits differ even after sorting."));
    $("stats").replaceChildren();
    for(const {k,total,differents,premier} of bilan){
      const z=document.createElement("div");
      z.className="compte";
      z.innerHTML="<strong>"+fmt(differents)+" / "+fmt(total)+"</strong><span>"+
        t("pochoirs à "+k+" trous qui séparent A et B",k+"-hole stencils that distinguish A from B")+"</span>";
      if(premier){
        const b=document.createElement("button");
        b.textContent=t("Essayer ","Try ")+liste(premier);
        b.addEventListener("click",()=>{changerTrous(premier);remonter();});
        z.append(b);
      }
      $("stats").append(z);
    }
    $("stats-fin").textContent=(longueur?t(
      "En comptant aussi les silences, le premier écart entre les inventaires de fragments consécutifs apparaît à "+longueur+" cases.",
      "If rests also count, the shortest consecutive patterns with unequal counts span "+longueur+" steps."
    ):t("Les deux inventaires de fragments sont identiques pour toutes les longueurs.","The two loops have the same consecutive patterns and counts at every length."))+
      t(" Les pochoirs ont tous un trou à 0. Certains sont des décalages d’une même forme.",
        " Every stencil has a hole at 0. Some are shifted versions of the same shape.");
  }
  function remonter(){
    $("machine").scrollIntoView({block:"start"});
    $("modifier").focus({preventScroll:true});
  }
  function changerGroupe(i,motif){
    arreter();
    numero=i;duo=groupes[i];n=duo[0].length;d=0;
    entete();
    $("trous").parentElement.parentElement.classList.toggle("douze",n===12);
    for(const j of [0,1])dessiner(j);
    creerTrous();
    changerTrous(motif||(h[h.length-1]<n?h:trois));
    calculerStats();
  }
  function reveler(prediction){
    $("question").hidden=true;$("reponse").hidden=false;
    $("avant").hidden=true;$("verification").hidden=false;
    creerTrous();
    changerTrous(trois,true,prediction);
    calculerStats();
    $("modifier").focus({preventScroll:true});
  }
  function debut(){
    arreter();
    choix="";numero=0;duo=groupes[0];n=24;d=0;h=trois.slice();
    finie=false;limite="";ancrages=[];statistiques=null;
    $("question").hidden=false;$("reponse").hidden=true;
    $("avant").hidden=false;$("verification").hidden=true;
    $("principe").open=false;$("deux-bandes").open=false;
    for(const b of $("modeles").children)b.removeAttribute("aria-pressed");
    document.querySelector(".plans").classList.remove("douze");
    for(const id of ["totaux","constat","pari","modifier","listeA","listeB","conseil","stats","stats-intro","stats-fin","couverture","trous"])$(id).replaceChildren();
    $("pari").hidden=true;
    for(const j of [0,1])dessiner(j);
    entete();pochoir();ligne();affichageSon();
  }
  function options(){
    for(const [i,o] of Array.from($("paire").options).entries())o.text=nom(i);
  }
  // Language changes must never call debut(), changerTrous(), jouer() or arreter().
  function traduire(anglaisVoulu){
    if(en===anglaisVoulu)return;
    en=anglaisVoulu;
    page();options();entete();affichageSon();pochoir();
    if($("question").hidden){resultats();synthese();}
    ligne();
    annoncer(dernierMessage);
  }
  function adresse(verification){
    try{
      const url=new URL(location.href);
      url.hash=verification?t("#verification","#en-verification"):t("","#en");
      history.replaceState(null,"",url.href);
    }catch{ /* The interface also works when the file address is read-only. */ }
  }
  function allerAuDetail(){
    if($("verification").hidden||$("regle").open)return;
    $("verification").focus({preventScroll:true});
    $("verification").scrollIntoView({block:"start",behavior:"instant"});
  }
  for(const b of langues)b.addEventListener("click",()=>{
    const v=detail()&&!$("verification").hidden;
    traduire(!en);
    adresse(v);
  });
  window.addEventListener("hashchange",()=>{
    traduire(anglais());
    if(detail())allerAuDetail();
  });
  $("lien-detail").addEventListener("click",e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&$("lien-detail").hash===location.hash){
      e.preventDefault();allerAuDetail();
    }
  });
  $("aide").addEventListener("click",()=>{arreter();$("regle").showModal();});
  for(const id of ["compris","fermer"])$(id).addEventListener("click",()=>$("regle").close());
  // Un pointeur immobile peut encore survoler la réponse du tour précédent.
  for(const b of document.querySelectorAll(".choix button")){
    const quitter=()=>b.classList.remove("vise");
    b.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")b.classList.add("vise");});
    b.addEventListener("pointerleave",quitter);
    $("question").addEventListener("focusin",quitter);
  }
  for(const id of ["oui","non","passer"])$(id).addEventListener("click",()=>reveler(id==="passer"?"":id));
  $("essayer").addEventListener("click",()=>{
    reveler("");
    $("verification").scrollIntoView();$("trous").children[1].focus({preventScroll:true});
  });
  $("modifier").addEventListener("click",()=>changerTrous(est(h,trois)?quatre:trois));
  $("reprendre").addEventListener("click",()=>{debut();adresse(false);annoncer("pret");$("demande").focus();});
  $("moins").addEventListener("click",()=>placer(d-1));
  $("plus").addEventListener("click",()=>placer(d+1));
  $("gauche").addEventListener("click",()=>placer(d-1));
  $("droite").addEventListener("click",()=>placer(d+1));
  $("depart").addEventListener("input",()=>placer(Number($("depart").value),false));
  for(const b of $("modeles").children)b.addEventListener("click",()=>changerTrous(b.dataset.forme.split(",").map(Number)));
  groupes.forEach((_,i)=>$("paire").add(new Option(nom(i),String(i))));
  $("paire").addEventListener("change",()=>changerGroupe(Number($("paire").value)));
  $("temoin").addEventListener("click",()=>{changerGroupe(24,[0,1,3]);remonter();});
  debut();
})();
