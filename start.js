/* Startseite: Video als Startbild, läuft stumm und von selbst */
(function(){
  var v=document.querySelector(".hero video");
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(v&&rm){v.removeAttribute("autoplay");v.pause()}
  /* Das Video soll immer von selbst laufen: stumm starten und, falls das Gerät es zunächst anhält, bei jeder Gelegenheit erneut */
  if(v&&!rm){
    var los=function(){ if(!v.paused) return; v.muted=true; var p=v.play(); if(p&&p.catch) p.catch(function(){}) };
    v.muted=true; v.setAttribute("muted",""); v.setAttribute("playsinline","");
    los(); v.addEventListener("canplay",los); v.addEventListener("loadeddata",los);
    addEventListener("pageshow",los); addEventListener("hashchange",los);
    document.addEventListener("visibilitychange",function(){ if(!document.hidden) los() });
    ["pointerdown","touchend","keydown","scroll"].forEach(function(e){addEventListener(e,los,{passive:true})});
  }
})();
