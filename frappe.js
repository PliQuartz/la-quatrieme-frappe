/* Un timbre bref synthétisé ici. Le même échantillon sert à toutes les frappes. */
"use strict";
(function(racine){
  function rendre(mots,duree,frequence){
    const pas=Math.round(duree*frequence);
    const frappe=new Float32Array(Math.round(frequence*.094));
    if(pas<frappe.length)throw new Error("Pas trop bref");
    for(let i=0;i<frappe.length;i++){
      const t=i/frequence;
      const env=(1-Math.exp(-2100*t))*Math.exp(-43*t)*Math.min(1,(frappe.length-i-1)/(frequence*.007));
      const phase=2*Math.PI*(215*t+1.5*(1-Math.exp(-110*t)));
      frappe[i]=env*(.52*Math.sin(phase)+.21*Math.sin(2.37*phase)+
        .09*Math.sin(3.61*phase)+.14*Math.sin(2*Math.PI*1410*t)*Math.exp(-240*t));
    }
    const suite=mots.join("");
    const valeurs=new Float32Array(suite.length*pas);
    for(let i=0;i<suite.length;i++)if(suite[i]==="1")valeurs.set(frappe,i*pas);
    return {valeurs,pas};
  }
  function lecteur(suivre,fin,erreur){
    let contexte=null,source=null,animation=0,demande=0;
    function couper(){
      demande++;
      cancelAnimationFrame(animation);
      if(source){
        source.onended=null;
        source.stop();
        source.disconnect();
        source=null;
      }
      suivre(-1,-1);
    }
    async function lancer(mots,duree){
      couper();
      const numero=demande;
      try{
        contexte=contexte||new AudioContext();
        if(contexte.state!=="running")await contexte.resume();
        if(numero!==demande)return;
        const {valeurs,pas}=rendre(mots,duree,contexte.sampleRate);
        const buffer=contexte.createBuffer(1,valeurs.length,contexte.sampleRate);
        buffer.copyToChannel(valeurs,0);
        source=contexte.createBufferSource();
        source.buffer=buffer;
        source.connect(contexte.destination);
        const t0=contexte.currentTime+.045;
        let dernier=-1;
        const image=()=>{
          if(numero!==demande)return;
          const j=Math.floor((contexte.currentTime-t0)*contexte.sampleRate/pas);
          if(j!==dernier&&j>=0&&j<mots.length*mots[0].length){
            suivre(Math.floor(j/mots[0].length),j%mots[0].length);
            dernier=j;
          }
          animation=requestAnimationFrame(image);
        };
        source.onended=()=>{
          if(numero!==demande)return;
          cancelAnimationFrame(animation);
          source.disconnect();
          source=null;
          suivre(-1,-1);
          fin();
        };
        source.start(t0);
        image();
      }catch{
        if(numero===demande){ couper(); erreur(); }
      }
    }
    return {lancer,couper};
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={rendre};
  else racine.Frappe={lecteur};
})(globalThis);
