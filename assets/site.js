(function(){
  // 散步（隨機）｜系列（hash 仍叫 index）— hash 控制，不依賴 history/localStorage（預覽環境為 opaque origin）
  var walk=document.getElementById('walk'), idx=document.getElementById('index');
  if(walk&&idx){
    // 散步＝隨機：每次進來把所有作品洗牌成一列（沒有 JS 時照年代排）
    var items=[].slice.call(walk.querySelectorAll('.walk-item'));
    if(items.length>1){
      for(var i=items.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=items[i];items[i]=items[j];items[j]=t;}
      var box=document.createElement('div');box.className='walk-random';
      items.forEach(function(it){box.appendChild(it)});
      walk.querySelectorAll('.series').forEach(function(s){s.hidden=true});
      walk.appendChild(box);
    }
    var btns=document.querySelectorAll('[data-view]');
    var fbtns=document.querySelectorAll('[data-filter]');
    var cells=idx.querySelectorAll('.cell');
    var empty=document.getElementById('empty');
    function setFilter(f){
      var n=0;
      cells.forEach(function(c){
        var ok=f==='all'||c.dataset.kind===f||(f==='inq'&&c.dataset.inq==='1')||(f==='sold'&&c.dataset.sold==='1');
        c.hidden=!ok; if(ok)n++;
      });
      // 系列：整組都被篩掉就把標題一起藏起來
      idx.querySelectorAll('.g-series').forEach(function(g){g.hidden=!g.querySelector('.cell:not([hidden])')});
      fbtns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.filter===f?'true':'false')});
      if(empty)empty.hidden=n>0;
    }
    function show(v,f){
      var isIdx=v==='index';
      walk.hidden=isIdx; idx.hidden=!isIdx;
      btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.view===v?'true':'false')});
      if(isIdx)setFilter(f||'all');
    }
    function fromHash(){
      var h=(location.hash||'').replace('#','');
      if(h.indexOf('index')===0){show('index',h.split('/')[1]||'all');}
      else{show('walk');}
    }
    btns.forEach(function(b){b.addEventListener('click',function(){
      show(b.dataset.view);
      try{location.hash=b.dataset.view==='index'?'index':'walk'}catch(e){}
    })});
    fbtns.forEach(function(b){b.addEventListener('click',function(){
      setFilter(b.dataset.filter);
      try{location.hash='index/'+b.dataset.filter}catch(e){}
    })});
    function goTo(el){var stop=false,ro=null;var fn=function(){if(!stop)el.scrollIntoView()};var end=function(){stop=true;if(ro)ro.disconnect();['wheel','touchstart','keydown','mousedown'].forEach(function(e){window.removeEventListener(e,end)})};fn();if(window.ResizeObserver){ro=new ResizeObserver(fn);ro.observe(document.body)}['wheel','touchstart','keydown','mousedown'].forEach(function(e){window.addEventListener(e,end,{passive:true})});setTimeout(end,20000)}
    window.addEventListener('hashchange',function(){
      var h=location.hash.replace('#','');
      if(h==='index'||h.indexOf('index/')===0||h==='walk'||h==='')fromHash();
      else if(h.indexOf('s-')===0){show('index');var el=document.getElementById(h);if(el)goTo(el);}
    });
    fromHash();
    var h0=location.hash.replace('#','');
    if(h0.indexOf('s-')===0){show('index');var el0=document.getElementById(h0);if(el0)setTimeout(function(){goTo(el0)},30);}
  }

  // 只看畫：介面在 1.5 秒內淡出，移動或觸碰後再出現
  var openBtn=document.querySelector('[data-alone]'), box=document.getElementById('alone');
  if(openBtn&&box){
    var t=null, closeBtn=box.querySelector('[data-close]');
    function wake(){box.classList.remove('idle');clearTimeout(t);t=setTimeout(function(){box.classList.add('idle')},1500);}
    function open(){box.classList.add('on');document.body.style.overflow='hidden';wake();closeBtn.focus({preventScroll:true});}
    function close(){box.classList.remove('on','idle');document.body.style.overflow='';clearTimeout(t);openBtn.focus();}
    openBtn.addEventListener('click',open);
    closeBtn.addEventListener('click',close);
    ['mousemove','touchstart','keydown'].forEach(function(e){box.addEventListener(e,wake,{passive:true})});
    document.addEventListener('keydown',function(e){
      if(!box.classList.contains('on'))return;
      if(e.key==='Escape'){close();return;}
      /* 2026-11-26 Tab 只在「只看畫」層裡循環，不會跑到被蓋住的頁面 */
      if(e.key==='Tab'){
        var f=[].filter.call(box.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])'),function(el){return el.offsetParent!==null||el===closeBtn;});
        if(!f.length){e.preventDefault();return;}
        var first=f[0],last=f[f.length-1],a=document.activeElement;
        if(!box.contains(a)){e.preventDefault();first.focus();}
        else if(e.shiftKey&&a===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&a===last){e.preventDefault();first.focus();}
      }
    });
    box.addEventListener('click',function(e){if(e.target===box||e.target.classList.contains('inner'))close();});
  }
})();

/* 2026-11-18 不留殘字：作品名的「-1」不跟前面拆開；每段結尾幾個字綁在一起，手機窄欄不會最後一行只剩一兩個字 */
(function(){
  var CJK=/[぀-ヿ㐀-鿿]/, PUNCT=/[\s」』）》〉】。，、！？：；…—．.,!?:;)\]"'”’]/;
  document.querySelectorAll('.t,.cap b,.work-info h1,.fields dd,title').forEach(function(el){
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n;
    while((n=w.nextNode())){if(/-\d/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/-(?=\d)/g,'-⁠');}
  });
  document.querySelectorAll('p,li,h1,h2,h3,blockquote,figcaption,dd,.q,.by,.sm,.h').forEach(function(el){
    if(el.querySelector('p,li,ul,ol,dl,table,img,figure,blockquote,div,.nb'))return;
    if(el.classList.contains('label'))return; // 2026-12-06 單元小標不綁字：英法小標被綁成一整塊，窄欄會撐破
    if((el.textContent||'').trim().length<8)return;
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n,last=null;
    while((n=w.nextNode())){if(n.nodeValue.trim())last=n;}
    if(!last)return;
    var s=last.nodeValue.replace(/\s+$/,'');
    if(CJK.test(s.slice(-8))||CJK.test((el.textContent||'').trim().slice(-8))){
      // 兩端對齊的段落只綁最後 2 字：綁 3 字會讓前一行少字、被 justify 拉出明顯字距（2026-12-06 實測 390 寬 3.0→約 1px）
      var i=s.length,c=0,K=getComputedStyle(el).textAlign==='justify'?2:3;
      while(i>0&&c<K){i--;if(!PUNCT.test(s.charAt(i)))c++;}
      var sp=document.createElement('span');sp.className='nb';
      var prev=last.previousSibling;
      if(c<3&&i===0&&prev&&prev.nodeType===1&&last.parentNode===el&&(prev.textContent||'').length<=8){
        el.insertBefore(sp,prev);sp.appendChild(prev);sp.appendChild(last);return;
      }
      if(s.length-i<2)return;
      sp.textContent=s.slice(i);
      last.nodeValue=s.slice(0,i);last.parentNode.insertBefore(sp,last.nextSibling);
    }else{
      // 2026-12-07 Safari 實測：只有兩個字的短句（德法收藏欄「Privatsammlung (Modebranche)」、德文小標）綁起來就整串斷不開、撐出手機畫面。
      // 改成：前面至少還有一個字、而且綁起來那塊 ≤18 字元才綁
      var j=s.lastIndexOf(' '),k=j>0?s.lastIndexOf(' ',j-1):-1;
      if(j>0&&k>0&&s.length-j<=14&&s.length-k-1<=18)last.nodeValue=s.slice(0,j)+' '+s.slice(j+1);
    }
  });
})();

/* 2026-11-18 手機：語言收成一顆，點了才展開——2026-12-06 業主反應切英文不順，拿掉；語言改直接顯示「繁中｜EN」（樣式在 a11y-fix.css 尾段） */

// 2026-11-25 橘哥：表格每筆「主資訊＋括號補充」拆開——手機補充換到下一行變小字，電腦照舊同一行
(function(){
  var re=/^([\s\S]*?\S)\s*[（(]([^（）()]+)[）)]\s*$/;
  document.querySelectorAll('.table td').forEach(function(td){
    if(td.children.length) return;          // 有連結或其他標籤的格子不動
    var m=(td.textContent||'').match(re);
    if(!m) return;
    td.textContent='';
    var a=document.createElement('span');a.className='main';a.textContent=m[1];
    var b=document.createElement('span');b.className='sub';b.textContent=m[2];
    td.appendChild(a);td.appendChild(b);
  });
})();

/* 2026-11-25 聯絡頁「複製信箱」：先用 Clipboard API，再退回 execCommand；兩者都失敗就顯示「請長按信箱複製」並選取信箱，不樂觀顯示成功（做網站憲法 §2.8 第 9 條） */
(function(){
  document.querySelectorAll('.copy-mail').forEach(function(btn){
    btn.addEventListener('click',function(){
      var box=btn.parentNode, ok=box.querySelector('.copy-ok'), ng=box.querySelector('.copy-ng'), v=btn.getAttribute('data-copy'), t;
      function show(el){ if(ok)ok.hidden=true; if(ng)ng.hidden=true; if(el)el.hidden=false; clearTimeout(btn._t); if(el===ok){btn._t=setTimeout(function(){ok.hidden=true;},2000);} }
      function fail(){ show(ng); try{var a=document.querySelector('.mail-addr'); if(a){var r=document.createRange(); r.selectNodeContents(a); var s=window.getSelection(); s.removeAllRanges(); s.addRange(r);}}catch(e){} }
      function legacy(){
        try{
          var ta=document.createElement('textarea'); ta.value=v; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.top='0'; ta.style.opacity='0';
          document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0,v.length);
          var done=document.execCommand && document.execCommand('copy'); document.body.removeChild(ta);
          if(done) show(ok); else fail();
        }catch(e){ fail(); }
      }
      try{
        if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(v).then(function(){show(ok);},function(){legacy();}); }
        else legacy();
      }catch(e){ legacy(); }
    });
  });
})();

/* 2026-11-26 首頁輪播：橫向捲動裡的圖瀏覽器常常等太晚才載，滑動或頁面載完後就先載好
   2026-12-10 改成一張接一張載（原本一次全部載，慢網路時會跟眼前那張搶頻寬） */
(function(){
  var r=document.querySelector('.reel'); if(!r)return;
  var done=false;
  function next(){
    var i=r.querySelector('img[loading="lazy"]'); if(!i)return;
    var gone=false; function go(){if(gone)return;gone=true;next();}
    i.addEventListener('load',go); i.addEventListener('error',go);
    i.loading='eager';
    if(i.complete)go();
  }
  function start(){if(done)return;done=true;next();}
  r.addEventListener('scroll',start,{passive:true});
  r.addEventListener('pointerdown',start,{passive:true});
  r.addEventListener('focus',start);
  if(document.readyState==='complete')setTimeout(start,1200);else window.addEventListener('load',function(){setTimeout(start,1200);});
})();
