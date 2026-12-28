/* Logo im Kopf: Klick verlängert den Strich, die Zielseite zieht ihn beim Laden wieder kurz */
(function(){
  var b=document.querySelector(".brand"); if(!b) return;
  addEventListener("pageshow",function(){b.classList.remove("on")});
  b.addEventListener("click",function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button) return;
    e.preventDefault(); b.classList.add("on");
    var home=location.pathname==="/"||location.pathname==="/index.html";
    setTimeout(function(){ if(home) b.classList.remove("on"); else location.href=b.href; }, home?460:230);
  });
})();
