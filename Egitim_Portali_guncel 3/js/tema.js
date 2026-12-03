/* çağrı · Tema (açık/koyu) ve dil (TR/EN) altyapısı: tüm sayfalarda ortaktır.
   Yükleme sırası: data.js (I18N sözlüğü) → tema.js → app.js
   - Koyu tema: <body> üzerine .dark-theme sınıfı eklenir/çıkarılır, tercih localStorage'da saklanır.
   - Dil: [data-i18n] vb. öznitelikli öğeler I18N sözlüğünden doldurulur, tercih localStorage'da saklanır. */
   (function(){
    'use strict';
    var TEMA_ANAHTAR='cagri_tema', DIL_ANAHTAR='cagri_dil';
    var oku=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
    var yaz=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
    var SOZ=(typeof I18N!=='undefined')?I18N:{tr:{},en:{}};
    var $=function(s,r){return (r||document).querySelector(s)};
    var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  
    var dil=oku(DIL_ANAHTAR)==='en'?'en':'tr';
    var koyu=(function(){
      var t=oku(TEMA_ANAHTAR);
      if(t==='koyu')return true;
      if(t==='acik')return false;
      return !!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches); // kayıtlı tercih yoksa sistem ayarı
    })();
  
    function t(k){return (SOZ[dil]&&SOZ[dil][k])||(SOZ.tr&&SOZ.tr[k])||k}
  
    /* ---------- tema ---------- */
    function temaUygula(){
      document.body.classList.toggle('dark-theme',koyu);
      var b=$('#tema-btn');
      if(b){
        b.setAttribute('aria-checked',String(koyu));
        $('.tema-ic',b).textContent=koyu?'🌙':'☀️';
        $('#tema-ad').textContent=t(koyu?'ayar.acikGec':'ayar.koyuGec');
      }
    }
    function temaDegistir(){koyu=!koyu;yaz(TEMA_ANAHTAR,koyu?'koyu':'acik');temaUygula()}
  
    /* ---------- dil ---------- */
    function cevir(){
      document.documentElement.lang=dil;
      $$('[data-i18n]').forEach(function(e){e.textContent=t(e.getAttribute('data-i18n'))});
      $$('[data-i18n-html]').forEach(function(e){e.innerHTML=t(e.getAttribute('data-i18n-html'))});
      $$('[data-i18n-ph]').forEach(function(e){e.placeholder=t(e.getAttribute('data-i18n-ph'))});
      $$('[data-i18n-aria]').forEach(function(e){e.setAttribute('aria-label',t(e.getAttribute('data-i18n-aria')))});
      var s=$('#dil-sec');if(s)s.value=dil;
      temaUygula(); // anahtarın ekran okuyucu etiketi de dile uyar
    }
    function dilDegistir(d){
      dil=d==='en'?'en':'tr';yaz(DIL_ANAHTAR,dil);cevir();
      document.dispatchEvent(new CustomEvent('cagri:dil',{detail:dil})); // app.js dinamik içeriği yeniler
    }
  
    /* ---------- üst çubuğa (sağ üst köşe) denetimleri ekle ---------- */
    function kur(){
      if($('#ayar'))return;
      var kap=$('.who')||$('.header-in');if(!kap)return;
      var d=document.createElement('div');d.className='ayar';d.id='ayar';
      d.innerHTML='<button type="button" class="tema-btn" id="tema-btn" role="switch" aria-checked="false" aria-labelledby="tema-ad"><span class="tema-ic" aria-hidden="true"></span><span class="sr-only" id="tema-ad"></span></button>'+
        '<label class="sr-only" for="dil-sec" data-i18n="ayar.dil">Dil</label>'+
        '<select id="dil-sec" class="dil-sec"><option value="tr">TR</option><option value="en">EN</option></select>';
      if(kap.classList.contains('who'))kap.insertBefore(d,kap.firstChild);else kap.appendChild(d);
      $('#tema-btn').addEventListener('click',temaDegistir);
      $('#dil-sec').addEventListener('change',function(e){dilDegistir(e.target.value)});
    }
  
    kur();cevir();
  
    /* başka sekmede yapılan tercih değişikliği bu sekmeye de yansısın */
    window.addEventListener('storage',function(e){
      if(e.key===TEMA_ANAHTAR){koyu=oku(TEMA_ANAHTAR)==='koyu';temaUygula()}
      if(e.key===DIL_ANAHTAR)dilDegistir(oku(DIL_ANAHTAR));
    });
  
    window.CAGRI={t:t,dil:function(){return dil},koyu:function(){return koyu},dilDegistir:dilDegistir,temaDegistir:temaDegistir};
  })();