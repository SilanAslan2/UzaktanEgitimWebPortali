/* çağrı · SAYFA KORUMASI (js/guard.js)
   Her korumalı sayfanın <head> bölümünde, içerik görünmeden ÖNCE çalışır:
     <script src="js/guard.js" data-rol="egitmen"></script>
   Kontroller: oturum var mı, rol uyuyor mu, hesap hâlâ aktif mi, zaman aşımı, oturum sonlandırılmış mı,
   geçici şifre değiştirildi mi. Yetkisiz kişi giriş sayfasına yönlendirilir.
   NOT: Bu kontrol yalnızca arayüz düzeyindedir (bkz. yonetim-data.js güvenlik uyarısı); gerçek yetki denetimi sunucuda yapılmalıdır. */
/* SEKME BAŞINA OTURUM: "cagri_oturum" artık localStorage'da (tüm sekmeler için ortak) değil, sessionStorage'da (yalnızca bu sekme) tutulur.
   Böylece yönetici / eğitmen / öğrenci farklı sekmelerde aynı anda açık kalır; birine giriş yapmak diğerlerini kapatmaz.
   Veriler (cagri_ogrenciler vb.) localStorage'da kalmaya devam eder, sekmeler arası canlı güncelleme aynen çalışır. */
(function(){try{var SP=Storage.prototype;if(SP.__cagriOturum||!window.sessionStorage)return;var K='cagri_oturum',g=SP.getItem,s=SP.setItem,r=SP.removeItem,L=window.localStorage,S=window.sessionStorage;
  var h=function(o,k){return(k===K&&o===L)?S:o};
  SP.getItem=function(k){return g.call(h(this,k),k)};SP.setItem=function(k,v){return s.call(h(this,k),k,v)};SP.removeItem=function(k){return r.call(h(this,k),k)};
  SP.__cagriOturum=true;try{r.call(L,K)}catch(e){}}catch(e){}})();
(function(){
  var rol=document.currentScript.getAttribute('data-rol');
  var HEDEF={yonetici:'yonetim-giris.html',egitmen:'egitmen-giris.html',ogrenci:'ogrenci-giris.html'};
  var TABLO={yonetici:'yoneticiler',egitmen:'egitmenler',ogrenci:'ogrenciler'};
  var oku=function(k){try{return JSON.parse(localStorage.getItem('cagri_'+k))}catch(e){return null}};
  function git(neden,temizle){if(temizle){try{localStorage.removeItem('cagri_oturum')}catch(e){}}
    location.replace(HEDEF[rol]+(neden?'?neden='+neden:''));throw new Error('yetkisiz')}
  function kontrol(ilk){
    var o=oku('oturum');
    if(!o||o.rol!==rol)git('');
    var ay=oku('ayarlar')||{},dk=ay.oturumDk||30;
    if(Date.now()-(o.sonAktivite||0)>dk*60000)git('zaman',true);
    var ses=oku('oturumlar');if(Array.isArray(ses)&&o.sid&&!ses.some(function(s){return s.sid===o.sid}))git('sonlandirildi',true);
    var k=(oku(TABLO[rol])||[]).filter(function(x){return x.id===o.kisiId})[0];
    if(!k)git('yok',true);
    if(k.durum!=='aktif')git(k.durum==='askida'?'askida':'pasif',true);
    if(ilk&&(k.sifreDegistir||o.sifreDegistir)&&!/sifre-degistir/.test(location.pathname))location.replace('sifre-degistir.html');
  }
  try{kontrol(true)}catch(e){if(e.message!=='yetkisiz')throw e;window.__YETKISIZ=true;document.documentElement.style.visibility='hidden';return} // yönlendirme başladı: içerik gösterilmez, panel betiği çalışmaz
  /* hareketsizlik izleme: etkinlik oturum zamanını yeniler, süre dolunca çıkış yapılır */
  var son=0;function dokun(){var n=Date.now();if(n-son<15000)return;son=n;var c=oku('oturum');if(!c)return;c.sonAktivite=n;
    try{localStorage.setItem('cagri_oturum',JSON.stringify(c));var l=oku('oturumlar');if(Array.isArray(l)){l.forEach(function(x){if(x.sid===c.sid)x.sonAktivite=n});localStorage.setItem('cagri_oturumlar',JSON.stringify(l))}}catch(e){}}
  ['click','keydown','mousemove','touchstart','scroll'].forEach(function(e){addEventListener(e,dokun,{passive:true})});
  setInterval(function(){try{kontrol(false)}catch(e){if(e.message!=='yetkisiz')throw e}},15000);
})();