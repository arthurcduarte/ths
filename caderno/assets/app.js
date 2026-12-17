/* Caderno de Campo, 1933 — comportamento do site. */
(function () {
  // Fichário: só uma etiqueta aberta por vez (reforço para navegadores sem <details name>).
  document.querySelectorAll('.gaveta').forEach(function (g) {
    var itens = g.querySelectorAll('details.etiqueta');
    itens.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        itens.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });

  // Galeria em tela cheia.
  var botoes = Array.prototype.slice.call(document.querySelectorAll('.galeria button'));
  if (!botoes.length) return;
  var fontes = botoes.map(function (b) { return { src: b.getAttribute('data-grande'), alt: b.getAttribute('aria-label') || '' }; });
  var atual = 0, lupa = null, img = null, cont = null, toqueX = null;

  function mostrar(i) {
    atual = (i + fontes.length) % fontes.length;
    img.src = fontes[atual].src; img.alt = fontes[atual].alt;
    cont.textContent = (atual + 1) + ' / ' + fontes.length;
    lupa.querySelector('.ant').hidden = lupa.querySelector('.prox').hidden = fontes.length < 2;
  }
  function fechar() { if (lupa) { lupa.remove(); lupa = null; document.removeEventListener('keydown', teclas); } }
  function teclas(e) {
    if (e.key === 'Escape') fechar();
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  }
  function abrir(i) {
    lupa = document.createElement('div');
    lupa.className = 'lupa'; lupa.setAttribute('role', 'dialog'); lupa.setAttribute('aria-modal', 'true');
    lupa.innerHTML = '<img alt=""><button class="x" type="button">Fechar ✕</button>' +
      '<button class="ant" type="button">← Anterior</button><button class="prox" type="button">Próxima →</button><span class="cont"></span>';
    img = lupa.querySelector('img'); cont = lupa.querySelector('.cont');
    lupa.querySelector('.x').onclick = fechar;
    lupa.querySelector('.ant').onclick = function () { mostrar(atual - 1); };
    lupa.querySelector('.prox').onclick = function () { mostrar(atual + 1); };
    lupa.addEventListener('click', function (e) { if (e.target === lupa) fechar(); });
    lupa.addEventListener('touchstart', function (e) { toqueX = e.touches[0].clientX; }, { passive: true });
    lupa.addEventListener('touchend', function (e) {
      if (toqueX === null) return;
      var dx = e.changedTouches[0].clientX - toqueX; toqueX = null;
      if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
    });
    document.body.appendChild(lupa);
    document.addEventListener('keydown', teclas);
    mostrar(i);
    lupa.querySelector('.x').focus();
  }
  botoes.forEach(function (b, i) { b.addEventListener('click', function () { abrir(i); }); });
})();

(function(){
  /* Barra de voltar ao portal dos jogadores: só no site publicado, fora de iframe (o Portal do Mestre tem a dele). */
  if(window.top!==window||!/\.github\.io$/.test(location.hostname))return;
  var p=location.pathname,i=p.indexOf('/caderno/'),m=document.querySelector('.mesa');
  if(i<0||!m)return;
  var a=document.createElement('nav');a.className='ths-topo';
  a.innerHTML='<a href="'+p.slice(0,i+1)+'"><i><svg viewBox="0 0 8 6"><path d="M8 3H.6M3 .5.6 3 3 5.5"/></svg></i><b>Portal</b></a><span>Caderno de Campo</span>';
  m.insertBefore(a,m.firstChild);
})();

(function(){
  /* Documento com papel: gavetas (uma aberta por vez) e zoom em tela cheia (dois dedos, arrastar, dois toques). */
  var doc=document.querySelector('.doc'); if(!doc)return;
  var abas=doc.querySelectorAll('.doc-abas button');
  abas.forEach(function(b){b.addEventListener('click',function(){
    var abre=b.getAttribute('aria-expanded')!=='true';
    abas.forEach(function(o){var on=o===b&&abre;o.setAttribute('aria-expanded',on);document.getElementById(o.getAttribute('aria-controls')).hidden=!on;});
  });});
  var papel=doc.querySelector('.doc-papel'); if(!papel)return;
  papel.addEventListener('click',function(){
    var Z=document.createElement('div'),s=1,x=0,y=0,dedos=new Map(),pinca=null,ultimo=0;
    Z.className='zoom';Z.setAttribute('role','dialog');Z.setAttribute('aria-modal','true');
    Z.innerHTML='<button type="button" class="fechar" aria-label="Fechar"><b>Fechar ×</b></button><img alt=""><p class="dica">Dois dedos para ampliar</p>';
    var I=Z.querySelector('img');I.src=papel.getAttribute('data-grande');
    function aplica(){I.style.transform='translate('+x+'px,'+y+'px) scale('+s+')';}
    function limita(){s=Math.min(6,Math.max(1,s));if(s===1){x=y=0;return;}var mx=Z.clientWidth*(s-1)/2,my=Z.clientHeight*(s-1)/2;x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));}
    function em(n,cx,cy){n=Math.min(6,Math.max(1,n));var px=cx-Z.clientWidth/2,py=cy-Z.clientHeight/2;x=px-(px-x)*n/s;y=py-(py-y)*n/s;s=n;limita();aplica();}
    function fecha(){Z.remove();document.body.style.overflow='';document.removeEventListener('keydown',tecla);papel.focus({preventScroll:true});}
    function tecla(e){if(e.key==='Escape')fecha();}
    Z.querySelector('.fechar').addEventListener('click',fecha);
    Z.addEventListener('pointerdown',function(e){if(e.target.closest('.fechar'))return;Z.setPointerCapture(e.pointerId);dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(dedos.size===2){var d=Array.from(dedos.values());pinca={d:Math.hypot(d[0].x-d[1].x,d[0].y-d[1].y),s:s};}});
    Z.addEventListener('pointermove',function(e){var p=dedos.get(e.pointerId);if(!p)return;var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
      if(dedos.size===2&&pinca){var d=Array.from(dedos.values());em(pinca.s*Math.hypot(d[0].x-d[1].x,d[0].y-d[1].y)/pinca.d,(d[0].x+d[1].x)/2,(d[0].y+d[1].y)/2);}
      else if(dedos.size===1&&s>1){x+=dx;y+=dy;limita();aplica();}});
    function solta(e){if(!dedos.has(e.pointerId))return;dedos.delete(e.pointerId);if(dedos.size<2)pinca=null;
      if(e.type==='pointerup'&&dedos.size===0){var t=Date.now();if(t-ultimo<300){em(s>1?1:2.5,e.clientX,e.clientY);ultimo=0;}else ultimo=t;}}
    Z.addEventListener('pointerup',solta);Z.addEventListener('pointercancel',solta);
    Z.addEventListener('wheel',function(e){e.preventDefault();em(s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY);},{passive:false});
    document.addEventListener('keydown',tecla);document.body.style.overflow='hidden';document.body.appendChild(Z);Z.querySelector('.fechar').focus();
  });
})();
