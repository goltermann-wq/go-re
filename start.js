/* Startseite: Video als Startbild, Vogelstimmen auf Wunsch (Ton startet nie von selbst) */
(function(){
  var v=document.querySelector(".hero video"), b=document.querySelector(".ton");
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
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!b||!AC) return;
  b.hidden=false;
  var ctx,gain,buf,src,on=false,busy=false,t0=parseFloat(b.getAttribute("data-start"))||0,P=parseFloat(b.getAttribute("data-periode"))||0;
  function label(){b.textContent=on?"Ton aus":"Ton an";b.setAttribute("aria-pressed",on?"true":"false")}
  function aus(){
    if(!on) return; on=false; label();
    gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(0,ctx.currentTime,.12);
    var s=src; src=null; setTimeout(function(){try{s.stop()}catch(e){}},600);
  }
  function an(){
    src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    if(P){src.loopStart=t0;src.loopEnd=t0+P}                /* die Datei ist periodisch: dieses Fenster wiederholt sich ohne Naht */
    src.connect(gain); src.start(0,t0);
    gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(.7,ctx.currentTime,.5);
    on=true; label();
    if(v&&v.paused&&!rm){var p=v.play(); if(p&&p.catch) p.catch(function(){})}
  }
  b.addEventListener("click",function(){
    if(busy) return;
    if(on){aus();return}
    try{
      if(!ctx){ctx=new AC();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)}
      if(ctx.state==="suspended") ctx.resume();
    }catch(e){b.hidden=true;return}
    if(buf){an();return}
    busy=true; b.textContent="Ton lädt";
    fetch(b.getAttribute("data-ton")).then(function(r){if(!r.ok) throw 0;return r.arrayBuffer()})
      .then(function(a){return new Promise(function(ok,no){var p=ctx.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no)})})
      .then(function(x){buf=x;busy=false;an()})
      .catch(function(){busy=false;b.textContent="Ton nicht verfügbar"});
  });
  document.addEventListener("visibilitychange",function(){ if(!ctx) return; if(document.hidden) ctx.suspend(); else if(on) ctx.resume() });
  addEventListener("hashchange",function(){ if(on&&b.offsetParent===null) aus() });
  addEventListener("pagehide",aus);
})();
