"use strict";
/* Certificat de complétion (M6-S1) : nom + foyer, persistance localStorage, téléchargement via window.print() (hors-ligne). */

(function(){
  const certNom = document.getElementById("certNom");
  const certFoyer = document.getElementById("certFoyer");
  const certDate = document.getElementById("certDate");
  const btnCertPdf = document.getElementById("btnCertPdf");
  const btnCertSave = document.getElementById("btnCertSave");

  function loadCert(){
    try {
      if (certNom && localStorage.getItem("ath_nom")) certNom.value = localStorage.getItem("ath_nom") || "";
      if (certFoyer && localStorage.getItem("ath_foyer")) certFoyer.value = localStorage.getItem("ath_foyer") || "";
    } catch(e){}
    try {
      if (certDate){
        const d = new Date();
        const pad = function(n){ return n < 10 ? "0" + n : "" + n; };
        certDate.textContent = pad(d.getDate()) + "/" + pad(d.getMonth()+1) + "/" + d.getFullYear();
      }
    } catch(e){}
  }

  function saveCert(){
    try {
      if (certNom) localStorage.setItem("ath_nom", certNom.value || "");
      if (certFoyer) localStorage.setItem("ath_foyer", certFoyer.value || "");
      if (typeof save === "function") save();
    } catch(e){}
  }

  if (certNom){
    certNom.addEventListener("input", saveCert);
    certNom.addEventListener("change", saveCert);
  }
  if (certFoyer){
    certFoyer.addEventListener("input", saveCert);
    certFoyer.addEventListener("change", saveCert);
  }
  if (btnCertSave){
    btnCertSave.addEventListener("click", function(){
      saveCert();
      try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("click"); } catch(e){}
    });
  }
  if (btnCertPdf){
    btnCertPdf.addEventListener("click", function(){
      saveCert();
      try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("click"); } catch(e){}
      try { window.print(); } catch(e){}
    });
  }

  if (document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", loadCert);
  } else {
    loadCert();
  }
})();
