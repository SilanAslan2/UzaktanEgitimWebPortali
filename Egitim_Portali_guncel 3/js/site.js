/* çağrı · SİTE (CMS) UYGULAYICI (js/site.js)
   Yönetim panelinde "Site yönetimi"nden girilen içerik (localStorage: cagri_site, cagri_dersler, cagri_sss) herkese açık sayfalara yansıtılır.
   Veri yoksa sayfanın varsayılan metinleri korunur. Yükleme sırası: data.js → tema.js → yonetim-data.js → app.js → site.js */
(function(){
  'use strict';
  var oku=function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  var $=function(s,r){return(r||document).querySelector(s)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var S=oku('cagri_site');if(!S)return;
  var ses=oku('cagri_oturum'),yonetici=ses&&ses.rol==='yonetici';

  /* --- Bakım modu: ziyaretçi "bakımdayız" görür, yönetici oturumu açıksa site normal görünür --- */
  if(S.bakimModu&&!yonetici){
    window.__BAKIM=true; // app.js bu bayrağı görürse çalışmaz
    document.body.innerHTML='<div class="bakim-ekran"><div><div style="font-size:54px" aria-hidden="true">🛠</div><h1>Bakımdayız</h1><p>'+esc(S.bakimMesaji||'Sitemiz kısa süreliğine bakımdadır.')+'</p></div></div>';
    document.title='Bakımdayız · '+(S.baslik||'çağrı');return;
  }
  /* --- Kayıt alımı kapalıysa kayıt formu yerine bilgi gösterilir (app.js da ayrıca reddeder) --- */
  var kf=$('#kayit-formu');
  if(kf&&S.kayitAcik===false){kf.outerHTML='<div class="card auth auth-one"><h1>Kayıt alımı kapalı</h1><p>Öğrenci kaydı şu anda alınmamaktadır. Lütfen daha sonra tekrar deneyin.</p><p><a href="index.html">← Ana sayfa</a></p></div>'}

  function uygula(){
    /* tema renkleri */
    if(S.tema&&S.tema.ozel){var r=document.documentElement.style;if(S.tema.birincil){r.setProperty('--pr',S.tema.birincil);r.setProperty('--pr-dark',S.tema.birincil)}if(S.tema.vurgu)r.setProperty('--ac',S.tema.vurgu)}
    if(S.baslik&&document.body.dataset.sayfa==='ana')document.title=S.baslik+' · Uzaktan Eğitim Merkezi';
    var lg=$('.logo span');if(lg&&S.logoMetin)lg.textContent=S.logoMetin;
    if(document.body.dataset.sayfa!=='ana')return;
    var h=S.hero||{};
    if(h.baslik){var e=$('.hero-box h1');if(e)e.textContent=h.baslik}
    if(h.alt){var l=$('.hero-box .lead');if(l)l.textContent=h.alt}
    var ist=$('#cms-istatistik');if(ist&&(S.istatistik||[]).length){ist.hidden=false;ist.innerHTML=S.istatistik.map(function(x){return'<div><b>'+esc(x.deger)+'</b><span>'+esc(x.etiket)+'</span></div>'}).join('')}
    /* iletişim + footer + sosyal */
    var c=S.iletisim||{},fp=$('#iletisim .foot-in > div p');if(fp&&(c.eposta||c.telefon||c.adres))fp.innerHTML=[c.eposta,c.telefon,c.adres].filter(Boolean).map(esc).join('<br>');
    var ft=$('#iletisim .foot-in > div:nth-child(2) p');
    if(ft&&(S.footer||[]).length&&!ft.dataset.cms){ft.dataset.cms='1';ft.insertAdjacentHTML('beforeend',S.footer.map(function(x){return'<br><a href="'+esc(/^(https?:|#|[\w\-]+\.html)/.test(x.href)?x.href:'#')+'">'+esc(x.ad)+'</a>'}).join(''))}
    var nav=$('.nav'),bl=nav&&$('.btn-login',nav);
    if(nav&&bl&&(S.menu||[]).length&&!nav.dataset.cms){nav.dataset.cms='1';S.menu.forEach(function(x){var a=document.createElement('a');a.textContent=x.ad;a.href=/^(https?:|#|[\w\-]+\.html)/.test(x.href)?x.href:'#';nav.insertBefore(a,bl)})}
    var so=S.sosyal||{},sl=Object.keys(so).filter(function(k){return so[k]});
    if(sl.length&&!$('.cms-sosyal')){var fi=$('#iletisim .foot-in');if(fi)fi.insertAdjacentHTML('afterbegin','<div class="cms-sosyal"><h2>Bizi takip edin</h2><p>'+sl.map(function(k){return'<a href="'+esc(so[k])+'" target="_blank" rel="noopener noreferrer">'+esc(k)+'</a>'}).join('')+'</p></div>')}
    /* SSS (yönetim panelinden) */
    var faq=$('.faq'),Q=(oku('cagri_sss')||[]).filter(function(x){return x.durum==='yayinda'}).sort(function(a,b){return a.sira-b.sira});
    if(faq&&Q.length)faq.innerHTML=Q.map(function(x){return'<details><summary>'+esc(x.soru)+'</summary><p class="muted">'+esc(x.cevap)+'</p></details>'}).join('');
  }
  /* öne çıkan / yayındaki dersler: data.js > ICERIKLER dizisi yönetim verisiyle değiştirilir (app.js kartları buradan üretir) */
  function dersler(){
    var D=(oku('cagri_dersler')||[]).filter(function(d){return d.durum==='yayinda'});if(!D.length||typeof ICERIKLER==='undefined')return;
    var E=oku('cagri_egitmenler')||[],on=S.oneCikan||[],IK={bp:'💻',wt:'🎨',ib:'📊'};
    D.sort(function(a,b){return(on.indexOf(b.id)>=0)-(on.indexOf(a.id)>=0)});
    ICERIKLER.length=0;
    D.slice(0,12).forEach(function(d,i){var e=E.filter(function(x){return(d.egitmenler||[]).indexOf(x.id)>=0})[0],hoca=e?((e.unvan?e.unvan+' ':'')+e.ad+' '+e.soyad):'—',kon=(d.plan||[]).slice(0,3);if(!kon.length)kon=['Ders içeriği yakında'];
      var tr={ad:d.ad,seviye:d.seviye,sure:d.sure+' hafta',detay:d.aciklama||d.ad,konular:kon};
      ICERIKLER.push({id:d.id,ikon:IK[(d.program||[])[0]]||'📘',hoca:hoca,tr:tr,en:{ad:d.ad,seviye:d.seviye,sure:d.sure+' weeks',detay:d.aciklama||d.ad,konular:kon}})})}
  dersler();uygula();
  document.addEventListener('cagri:dil',uygula); // dil değişince tema.js metinleri sıfırlar; CMS metni yeniden uygulanır
})();
