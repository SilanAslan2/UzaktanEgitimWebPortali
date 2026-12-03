/* ============================================================================
   çağrı · YÖNETİM VERİ KATMANI  (js/yonetim-data.js)
   ----------------------------------------------------------------------------
   Bu dosya TÜM okuma/yazma işlemlerinin geçtiği tek veri katmanıdır (YD.DB).
   Gerçek bir backend'e geçerken yalnızca YD.DB içindeki gövdeleri fetch()/API
   çağrılarıyla değiştirmeniz yeterlidir; arayüz kodu aynı kalır.

   !!! GÜVENLİK UYARISI !!!
   Proje yalnızca front-end'dir. localStorage tabanlı kimlik doğrulama GERÇEK
   güvenlik sağlamaz: kullanıcı konsoldan veriyi değiştirebilir. Şifreler tuzlu
   SHA-256 ile saklanır (düz metin değil) ama bu yalnızca demo içindir.
   Canlı kullanım için sunucu tarafı doğrulama (bcrypt + JWT/oturum çerezi +
   sunucuda yetki kontrolü) şarttır. Bkz. README.txt "Backend yol haritası".

   ----------------------------------------------------------------------------
   VERİ MODELİ  (localStorage anahtarı = "cagri_" + ad). Her kayıtta:
     id (benzersiz), olusturma (ISO), guncelleme (ISO), durum (string)
   ----------------------------------------------------------------------------
   yoneticiler   {kullanici, ad, soyad, eposta, rol(superyonetici|ogrenciisleri|icerik|mali|destek),
                  sifre:{tuz,hash}, sifreDegistir, durum(aktif|askida), sonGiris}
   egitmenler    {unvan, ad, soyad, sicil, kurum, bolum, eposta, telefon, uzmanlik,
                  kullanici, sifre:{tuz,hash}, sifreDegistir, durum(aktif|askida|pasif), sonGiris}
   ogrenciler    {no, ad, soyad, tc, dogum, eposta, telefon, program(bp|wt|ib), sinif, kayitTarihi,
                  kullanici, sifre, sifreDegistir, kilitli, durum(beklemede|aktif|dondurulmus|mezun|iliskisi_kesik|reddedildi),
                  redGerekce, yorumlar:[{tarih,yazar,metin}]}
   dersler       {kod, ad, seviye, sure(hafta), akts, kredi, kontenjan, aciklama, donem, program, sinif(1-4; her sınıfta 6 ders),
                  egitmenler:[egitmenId], plan:[hafta başlıkları], durum(taslak|yayinda|kapali)}
   kayitlar      {ogrenciId, dersId, tarih, durum(aktif|birakti)}                 (öğrenci-ders)
   notlar        {ogrenciId, dersId, vize, odev, final, butunleme}                (0-100 veya null)
   devamsizlik   {ogrenciId, dersId, tarih, tur(devamsiz|mazeretli)}
   odevler       {dersId, baslik, aciklama, sonTarih, ekleyen, durum(onayli|gizli|bekliyor)}
   teslimler     {odevId, ogrenciId, tarih, not}
   materyaller   {dersId, baslik, tur, boyut, ekleyen, durum(onayli|gizli|bekliyor)}
   sinavlar      {dersId, baslik, tur(vize|final|butunleme|quiz), tarih, saat, sureDk, sorular:[{q,secenekler,dogru}], durum(taslak|onayli)}
   duyurular     {baslik, metin, hedef(herkes|ogrenciler|egitmenler|ders|sinif), hedefDeger, onem(bilgi|onemli|acil),
                  yayin, bitis, sabit, durum(yayinda|taslak|gizli)}
   mesajlar      {tur(bildirim|iletisim), gonderen, alici, konu, metin, okundu, durum}
   destek        {talepEden, rol, konu, metin, oncelik(dusuk|normal|yuksek), yanitlar:[{tarih,yazar,metin}], durum(acik|islemde|kapali)}
   belgeTalepleri{ogrenciId, tur(ogrenci_belgesi|transkript), not, durum(bekliyor|onaylandi|reddedildi)}
   donemler      {ad, baslangic, bitis, kayitBaslangic, kayitBitis, vize, final, durum(acik|kapali|planli)}
   canliDersler  {dersId, gun(0=Pzt..6), saat, sureDk, baglanti, tekrar(haftalik|tek), tarih, durum}
   sss           {soru, cevap, sira, durum(yayinda|gizli)}
   sayfalar      {baslik, tur(sayfa|blog|haber), icerik, durum(yayinda|taslak)}
   ayarlar       (tek nesne) kurum, eposta bildirimi, sifrePolitikasi, devamsizlikSiniri, notOlcegi,
                  agirlik, oturumDk, kilitDeneme, kilitDk, dil, tarihBicimi, rolYetkileri
   site          (tek nesne) hero, istatistik, oneCikan, iletisim, menu, footer, sosyal, tema, baslik,
                  bakimModu, bakimMesaji, kayitAcik
   denetimKaydi  {tarih, kullanici, rol, islem, tablo, kayitId, ayrinti, basarili}   (silinemez; yalnızca arşivlenir)
   cop           {tablo, kayit, silinme, silen}                                      (30 gün geri alınabilir)
   oturumlar     {kullanici, rol, giris, sonAktivite, cihaz}
   ============================================================================ */
/* SEKME BAŞINA OTURUM: "cagri_oturum" artık localStorage'da (tüm sekmeler için ortak) değil, sessionStorage'da (yalnızca bu sekme) tutulur.
   Böylece yönetici / eğitmen / öğrenci farklı sekmelerde aynı anda açık kalır; birine giriş yapmak diğerlerini kapatmaz.
   Veriler (cagri_ogrenciler vb.) localStorage'da kalmaya devam eder, sekmeler arası canlı güncelleme aynen çalışır. */
   (function(){try{var SP=Storage.prototype;if(SP.__cagriOturum||!window.sessionStorage)return;var K='cagri_oturum',g=SP.getItem,s=SP.setItem,r=SP.removeItem,L=window.localStorage,S=window.sessionStorage;
    var h=function(o,k){return(k===K&&o===L)?S:o};
    SP.getItem=function(k){return g.call(h(this,k),k)};SP.setItem=function(k,v){return s.call(h(this,k),k,v)};SP.removeItem=function(k){return r.call(h(this,k),k)};
    SP.__cagriOturum=true;try{r.call(L,K)}catch(e){}}catch(e){}})();
     (function(){
      'use strict';
      var ON='cagri_';
      var YD=window.YD={};
      
      /* ---------- Yardımcılar ---------- */
      var bugun=function(){return new Date().toISOString()};
      YD.simdi=bugun;
      YD.tarihGun=function(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
      YD.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
      YD.uid=function(p){var a=new Uint32Array(2);crypto.getRandomValues(a);return (p||'k')+'_'+a[0].toString(36)+a[1].toString(36).slice(0,3)};
      YD.tr=function(s){return String(s||'').replace(/ı/g,'i').replace(/İ/g,'I').replace(/ş/g,'s').replace(/Ş/g,'S').replace(/ğ/g,'g').replace(/Ğ/g,'G').replace(/ü/g,'u').replace(/Ü/g,'U').replace(/ö/g,'o').replace(/Ö/g,'O').replace(/ç/g,'c').replace(/Ç/g,'C')};
      YD.trLower=function(s){return YD.tr(String(s).toLowerCase())};
      
      /* ---------- SHA-256 (Web Crypto; file:// gibi bağlamlarda yoksa saf JS yedeği) ---------- */
      /* DOĞRU SHA-256 (saf JS yedeği). Eski yedek uygulama, mesaj dizisindeki boş (tanımsız) kelimeler yüzünden yanlış özet üretiyordu;
         bu yüzden Web Crypto olan ve olmayan ortamlar aynı şifre için farklı hash çıkarıyor, giriş "şifre hatalı" diyordu. */
      function sha256js(m){
        var K=[],H=[],p=2,i,j;
        var fr=function(x){return((x-Math.floor(x))*4294967296)|0};
        for(;K.length<64;p++){for(j=2;j*j<=p;j++)if(p%j===0)break;if(j*j>p){K.push(fr(Math.cbrt(p)));if(H.length<8)H.push(fr(Math.sqrt(p)))}}
        var b=unescape(encodeURIComponent(m)),l=b.length,w=[],r=function(x,n){return(x>>>n)|(x<<(32-n))};
        var n=(((l+8)>>6)+1)<<4;for(i=0;i<n;i++)w[i]=0;
        for(i=0;i<l;i++)w[i>>2]|=b.charCodeAt(i)<<(24-(i%4)*8);
        w[l>>2]|=0x80<<(24-(l%4)*8);w[n-1]=l*8;
        for(var o=0;o<w.length;o+=16){var x=w.slice(o,o+16),a=H.slice(),t;
          for(i=0;i<64;i++){if(i>=16){var s0=r(x[i-15],7)^r(x[i-15],18)^(x[i-15]>>>3),s1=r(x[i-2],17)^r(x[i-2],19)^(x[i-2]>>>10);x[i]=(x[i-16]+s0+x[i-7]+s1)|0}
            var S1=r(a[4],6)^r(a[4],11)^r(a[4],25),ch=(a[4]&a[5])^(~a[4]&a[6]),t1=(a[7]+S1+ch+K[i]+x[i])|0,
                S0=r(a[0],2)^r(a[0],13)^r(a[0],22),mj=(a[0]&a[1])^(a[0]&a[2])^(a[1]&a[2]),t2=(S0+mj)|0;
            a=[(t1+t2)|0,a[0],a[1],a[2],(a[3]+t1)|0,a[4],a[5],a[6]]}
          for(i=0;i<8;i++)H[i]=(H[i]+a[i])|0}
        return H.map(function(h){return('00000000'+(h>>>0).toString(16)).slice(-8)}).join('')}
      /* Eski (hatalı) yedekle üretilmiş kayıtlı şifreler de çalışsın diye: yalnızca DOĞRULAMADA kullanılır, yeni hash'ler hep doğru üretilir. */
      function sha256eski(m){ // eski hatalı yedek (yalnızca uyumluluk için)
        var K=[],H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],p=2,i,j;
        var fr=function(x){return((x-Math.floor(x))*4294967296)|0};
        for(i=0;K.length<64;p++){for(j=2;j*j<=p;j++)if(p%j===0)break;if(j*j>p)K.push(fr(Math.cbrt(p)))}
        H=[];p=2;for(i=0;H.length<8;p++){for(j=2;j*j<=p;j++)if(p%j===0)break;if(j*j>p)H.push(fr(Math.sqrt(p)))}
        var b=unescape(encodeURIComponent(m)),l=b.length,w=[],r=function(x,n){return(x>>>n)|(x<<(32-n))};
        for(i=0;i<l;i++)w[i>>2]|=b.charCodeAt(i)<<(24-(i%4)*8);
        w[l>>2]|=0x80<<(24-(l%4)*8);w[(((l+64)>>6)<<4)+15]=l*8;
        for(var o=0;o<w.length;o+=16){var x=w.slice(o,o+16),a=H.slice(),t;
          for(i=0;i<64;i++){if(i>=16){var s0=r(x[i-15],7)^r(x[i-15],18)^(x[i-15]>>>3),s1=r(x[i-2],17)^r(x[i-2],19)^(x[i-2]>>>10);x[i]=(x[i-16]+s0+x[i-7]+s1)|0}
            var S1=r(a[4],6)^r(a[4],11)^r(a[4],25),ch=(a[4]&a[5])^(~a[4]&a[6]),t1=(a[7]+S1+ch+K[i]+x[i])|0,
                S0=r(a[0],2)^r(a[0],13)^r(a[0],22),mj=(a[0]&a[1])^(a[0]&a[2])^(a[1]&a[2]),t2=(S0+mj)|0;
            a=[(t1+t2)|0,a[0],a[1],a[2],(a[3]+t1)|0,a[4],a[5],a[6]]}
          for(i=0;i<8;i++)H[i]=(H[i]+a[i])|0}
        return H.map(function(h){return('00000000'+(h>>>0).toString(16)).slice(-8)}).join('')}
      YD.sha256=function(m){
        if(window.crypto&&crypto.subtle&&window.TextEncoder)
          return crypto.subtle.digest('SHA-256',new TextEncoder().encode(m)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('')}).catch(function(){return sha256js(m)});
        return Promise.resolve(sha256js(m))};
      /* Şifreyi tuzla ve hashle → {tuz, hash} */
      YD.sifreHash=function(sifre,tuz){tuz=tuz||YD.uid('t');return YD.sha256(tuz+':'+sifre).then(function(h){return{tuz:tuz,hash:h}})};
      YD.sifreDogru=function(sifre,rec){if(!rec||!rec.tuz)return Promise.resolve(false);return YD.sha256(rec.tuz+':'+sifre).then(function(h){return h===rec.hash||sha256eski(rec.tuz+':'+sifre)===rec.hash})};
      
      /* ---------- Doğrulama yardımcıları ---------- */
      YD.tcGecerli=function(t){t=String(t||'');if(!/^[1-9]\d{10}$/.test(t))return false;var d=t.split('').map(Number),
        o=((d[0]+d[2]+d[4]+d[6]+d[8])*7-(d[1]+d[3]+d[5]+d[7]))%10;if(o<0)o+=10;
        return o===d[9]&&d.slice(0,10).reduce(function(a,b){return a+b},0)%10===d[10]};
      YD.tcMask=function(t){t=String(t||'');return t.length===11?t.slice(0,3)+'******'+t.slice(-2):t};
      YD.tcUret=function(n){var d=[1+(n*7)%9],i;for(i=1;i<9;i++)d.push((n*13+i*i*5+i*3)%10);
        var a=((d[0]+d[2]+d[4]+d[6]+d[8])*7-(d[1]+d[3]+d[5]+d[7]))%10;if(a<0)a+=10;d.push(a);d.push(d.reduce(function(x,y){return x+y},0)%10);return d.join('')};
      YD.epostaGecerli=function(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e||'')};
      YD.telGecerli=function(t){return /^(\+90|0)?[1-9]\d{9}$/.test(String(t||'').replace(/[\s()\-]/g,''))};
      /* Şifre politikası: ayarlardaki min uzunluk + harf + rakam. Hata metni ya da '' döner */
      YD.sifreKontrol=function(s){var p=(YD.DB.tek('ayarlar',{}).sifrePolitikasi)||{min:8},m=p.min||8;
        if(!s||s.length<m)return'Şifre en az '+m+' karakter olmalı.';if(!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(s)||!/\d/.test(s))return'Şifre hem harf hem rakam içermeli.';return''};
      /* Rastgele geçici şifre (karışabilen karakterler çıkarıldı; harf+rakam garanti) */
      YD.gecicisifre=function(){var H='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz',R='23456789',a=new Uint32Array(10),s='',i;crypto.getRandomValues(a);
        for(i=0;i<8;i++)s+=(H+R).charAt(a[i]%(H+R).length);return s+H.charAt(a[8]%H.length)+R.charAt(a[9]%R.length)};
      /* "ad.soyad" biçiminde benzersiz kullanıcı adı üretir */
      YD.kullaniciUret=function(ad,soyad){var b=YD.trLower(ad+'.'+soyad).replace(/[^a-z0-9.]/g,''),k=b,n=1;
        while(YD.kullaniciVarMi(k)){n++;k=b+n}return k};
      YD.kullaniciVarMi=function(k,haricId){k=String(k).toLowerCase();return['yoneticiler','egitmenler','ogrenciler'].some(function(t){return YD.DB.liste(t).some(function(x){return x.id!==haricId&&String(x.kullanici||'').toLowerCase()===k})})};
      
      /* ============================================================================
         VERİ KATMANI (CRUD). Backend'e geçişte yalnızca bu nesne değişir.
         ============================================================================ */
      var DB=YD.DB={};
      DB.oku=function(k){try{return JSON.parse(localStorage.getItem(ON+k))}catch(e){return null}};
      DB.yaz=function(k,v){try{localStorage.setItem(ON+k,JSON.stringify(v));return true}catch(e){return false}};
      DB.liste=function(t){var l=DB.oku(t);return Array.isArray(l)?l:[]};
      DB.bul=function(t,id){return DB.liste(t).filter(function(x){return x.id===id})[0]||null};
      DB.tek=function(k,v){var o=DB.oku(k);return(o&&!Array.isArray(o))?o:(v||{})};
      DB.tekYaz=function(k,o,ayrinti){DB.yaz(k,o);YD.denetim('duzenleme',k,'',ayrinti||'Ayar güncellendi');return o};
      var ONEKLER={yoneticiler:'yon',egitmenler:'egt',ogrenciler:'ogr',dersler:'drs',kayitlar:'kyt',notlar:'not',devamsizlik:'dvm',odevler:'odv',teslimler:'tsl',materyaller:'mat',sinavlar:'snv',duyurular:'duy',mesajlar:'msg',destek:'dst',belgeTalepleri:'blg',donemler:'dnm',canliDersler:'cnl',sss:'sss',sayfalar:'syf'};
      DB.ekle=function(t,o,sessiz){var l=DB.liste(t),n=bugun();o=Object.assign({durum:'aktif'},o);o.id=o.id||YD.uid(ONEKLER[t]||'k');o.olusturma=o.olusturma||n;o.guncelleme=n;l.push(o);DB.yaz(t,l);
        if(!sessiz)YD.denetim('olusturma',t,o.id,YD.ozet(o));return o};
      DB.guncelle=function(t,id,yama,sessiz){var l=DB.liste(t),i=l.findIndex(function(x){return x.id===id});if(i<0)return null;
        yama.guncelleme=bugun();l[i]=Object.assign({},l[i],yama);DB.yaz(t,l);if(!sessiz)YD.denetim('duzenleme',t,id,YD.ozet(yama));return l[i]};
      /* Yumuşak silme: kayıt "cop" tablosuna taşınır (30 gün geri alınabilir) */
      DB.sil=function(t,id){var l=DB.liste(t),k=l.filter(function(x){return x.id===id})[0];if(!k)return false;
        DB.yaz(t,l.filter(function(x){return x.id!==id}));var c=DB.liste('cop');
        c.push({id:YD.uid('cop'),tablo:t,kayit:k,silinme:bugun(),silen:(YD.Oturum.al()||{}).kullanici||'sistem'});DB.yaz('cop',c);
        YD.denetim('silme',t,id,YD.ozet(k));return true};
      DB.geriAl=function(copId){var c=DB.liste('cop'),k=c.filter(function(x){return x.id===copId})[0];if(!k)return false;
        var l=DB.liste(k.tablo);l.push(k.kayit);DB.yaz(k.tablo,l);DB.yaz('cop',c.filter(function(x){return x.id!==copId}));YD.denetim('geri_alma',k.tablo,k.kayit.id,'Çöp kutusundan geri alındı');return true};
      DB.copTemizle=function(){var s=Date.now()-30*864e5;DB.yaz('cop',DB.liste('cop').filter(function(x){return new Date(x.silinme).getTime()>s}))};
      YD.ozet=function(o){var a=[];Object.keys(o||{}).forEach(function(k){if(/^(sifre|id|olusturma|guncelleme|tc)/.test(k)||typeof o[k]==='object')return;a.push(k+'='+o[k])});return a.slice(0,6).join(', ').slice(0,200)};
      
      /* ---------- Denetim kaydı (silinemez, yalnızca arşivlenir) ---------- */
      YD.denetim=function(islem,tablo,kayitId,ayrinti,basarili,kim){
        var o=YD.Oturum.al()||{},l=DB.oku('denetimKaydi');if(!Array.isArray(l))l=[];
        l.push({id:YD.uid('log'),tarih:bugun(),kullanici:kim||o.kullanici||'ziyaretçi',rol:o.rol||'-',islem:islem,tablo:tablo||'',kayitId:kayitId||'',ayrinti:ayrinti||'',basarili:basarili!==false});
        if(l.length>3000)l=l.slice(-3000);DB.yaz('denetimKaydi',l)};
      
      /* ---------- Oturum ---------- */
      YD.Oturum={
        al:function(){return DB.oku('oturum')},
        yaz:function(o){DB.yaz('oturum',o)},
        /* oturum aç: kişi kaydından oturum nesnesi üretir (rol + yetkiler + son aktivite) */
        ac:function(rol,k,onceki){var sid=YD.uid('ses'),ay=DB.tek('ayarlar',{}),yet=null;
          if(rol==='yonetici')yet=(ay.rolYetkileri||{})[k.rol]||{};
          var o={sid:sid,kullanici:k.kullanici,kisiId:k.id,ad:k.ad,soyad:k.soyad,unvan:k.unvan||'',rol:rol,yonetimRolu:rol==='yonetici'?k.rol:undefined,yetkiler:yet,
            okul:k.kurum||'Örnek Üniversitesi',bolum:k.bolum||(k.program?YD.PROG[k.program]:''),no:k.sicil||k.no||'',sinif:k.sinif||'',eposta:k.eposta||'',
            sifreDegistir:!!k.sifreDegistir,egitmenId:rol==='egitmen'?k.id:undefined,ogrenciId:rol==='ogrenci'?k.id:undefined,onceki:onceki||null,giris:bugun(),sonAktivite:Date.now()};
          YD.Oturum.yaz(o);var l=DB.liste('oturumlar').filter(function(x){return Date.now()-x.sonAktivite<864e5});
          l.push({sid:sid,kullanici:k.kullanici,rol:rol,giris:bugun(),sonAktivite:Date.now(),cihaz:(navigator.userAgent||'').replace(/\(.*?\)/g,'').slice(0,60)});DB.yaz('oturumlar',l);return o},
        kapat:function(){var o=YD.Oturum.al();if(o){DB.yaz('oturumlar',DB.liste('oturumlar').filter(function(x){return x.sid!==o.sid}));YD.denetim('cikis','oturum','',o.kullanici,true,o.kullanici)}try{localStorage.removeItem(ON+'oturum')}catch(e){}},
        dokun:function(){var o=YD.Oturum.al();if(!o)return;o.sonAktivite=Date.now();YD.Oturum.yaz(o);
          var l=DB.liste('oturumlar');l.forEach(function(x){if(x.sid===o.sid)x.sonAktivite=o.sonAktivite});DB.yaz('oturumlar',l)},
        /* zaman aşımı (dk) */
        doldu:function(){var o=YD.Oturum.al(),dk=(DB.tek('ayarlar',{}).oturumDk)||30;return !o||(Date.now()-o.sonAktivite>dk*60000)}
      };
      
      /* ---------- Yetki (RBAC): can('ogrenciler','e') ---------- */
      YD.MODULLER={panel:'Gösterge paneli',egitmenler:'Eğitmenler',ogrenciler:'Öğrenci işleri',dersler:'Ders ve müfredat',icerik:'İçerik denetimi',iletisim:'İletişim ve duyurular',site:'Site yönetimi',raporlar:'Raporlar',yoneticiler:'Kullanıcılar ve roller',guvenlik:'Güvenlik ve sistem'};
      YD.ROLAD={superyonetici:'Süper yönetici',ogrenciisleri:'Öğrenci işleri görevlisi',icerik:'İçerik editörü',mali:'Mali işler',destek:'Destek'};
      YD.PROG={bp:'Bilgisayar Programcılığı',wt:'Web Tasarımı ve Kodlama',ib:'İşletme'};
      YD.can=function(modul,islem){var o=YD.Oturum.al();if(!o||o.rol!=='yonetici')return false;
        var kayit=DB.bul('yoneticiler',o.kisiId);if(!kayit||kayit.durum!=='aktif')return false;
        var y=(DB.tek('ayarlar',{}).rolYetkileri||{})[kayit.rol]||{};return (y[modul]||'').indexOf(islem||'g')>=0};
      function tam(m){var s='geds',o={};Object.keys(YD.MODULLER).forEach(function(k){o[k]=s});return o}
      YD.VARSAYILAN_YETKI=function(){var T=tam(),p=function(m){var o={};Object.keys(YD.MODULLER).forEach(function(k){o[k]=''});Object.keys(m).forEach(function(k){o[k]=m[k]});return o};
        return{superyonetici:T,
          ogrenciisleri:p({panel:'g',ogrenciler:'geds',dersler:'g',egitmenler:'g',iletisim:'ge',raporlar:'g'}),
          icerik:p({panel:'g',icerik:'geds',site:'geds',iletisim:'geds',dersler:'g'}),
          mali:p({panel:'g',raporlar:'g',ogrenciler:'g'}),
          destek:p({panel:'g',iletisim:'geds',ogrenciler:'g',egitmenler:'g'})}};
      
      /* ============================================================================
         GİRİŞ (ortak): yönetici / eğitmen / öğrenci. Kilit, durum ve zorunlu şifre kontrolleri burada.
         Döner: Promise<{ok, hata, kisi, oturum}>
         ============================================================================ */
      YD.girisDene=function(rol,giris,sifre){
        var tablo={yonetici:'yoneticiler',egitmen:'egitmenler',ogrenci:'ogrenciler'}[rol],q=String(giris||'').trim().toLowerCase(),ay=DB.tek('ayarlar',{});
        /* Türkçe karakter toleransı: "yönetici" yazılsa da "yonetici" hesabı bulunur (ö/ö, ı/i, ş/s…) */
        var qn=YD.trLower(q),eslesme=function(v){v=String(v==null?'':v);return v.toLowerCase()===q||YD.trLower(v)===qn};
        var hesap=DB.liste(tablo).filter(function(x){return eslesme(x.kullanici)||(rol==='egitmen'&&eslesme(x.sicil))||(rol==='ogrenci'&&String(x.no)===q)})[0];
        var hata=function(m,gercek){YD.denetim('basarisiz_giris',tablo,hesap?hesap.id:'',(gercek||m)+' ['+rol+'] '+q,false,q);return{ok:false,hata:m}};
        if(!hesap)return Promise.resolve(hata('Kullanıcı adı veya şifre hatalı.','Hesap yok'));
        var simdi=Date.now();
        /* Giriş sayfasında ekranda yazan demo eğitmen hesabı (egitmen / 123456) her zaman çalışır: şifre eskiden değiştirilmiş ya da hesap kilitlenmişse otomatik onarılır */
        var demoKimlik=(rol==='egitmen'&&String(hesap.kullanici).toLowerCase()==='egitmen'&&sifre==='123456');
        if(demoKimlik&&(hesap.kilitBitis||hesap.kilitli||hesap.hataSayisi)){DB.guncelle(tablo,hesap.id,{kilitBitis:0,kilitli:false,hataSayisi:0},true);hesap.kilitBitis=0;hesap.kilitli=false;hesap.hataSayisi=0}
        if(hesap.kilitBitis&&hesap.kilitBitis>simdi)return Promise.resolve(hata('Hesap çok sayıda hatalı deneme nedeniyle geçici olarak kilitlendi. '+Math.ceil((hesap.kilitBitis-simdi)/60000)+' dk sonra tekrar deneyin.'));
        if(hesap.kilitli)return Promise.resolve(hata('Hesabınız kilitli. Lütfen yönetimle iletişime geçin.'));
        return YD.sifreDogru(sifre,hesap.sifre).then(function(dogru){
          if(!dogru&&demoKimlik)return YD.sifreHash('123456').then(function(h){DB.guncelle(tablo,hesap.id,{sifre:h},true);hesap.sifre=h;return true});
          return dogru}).then(function(dogru){
          if(!dogru){var n=(hesap.hataSayisi||0)+1,y={hataSayisi:n};
            if(n>=(ay.kilitDeneme||5)){y.kilitBitis=simdi+(ay.kilitDk||15)*60000;y.hataSayisi=0;YD.denetim('hesap_kilit',tablo,hesap.id,'Hatalı deneme sınırı aşıldı',false,q)}
            DB.guncelle(tablo,hesap.id,y,true);return hata(y.kilitBitis?'Çok sayıda hatalı deneme: hesap geçici olarak kilitlendi.':'Kullanıcı adı veya şifre hatalı. (Kalan deneme: '+((ay.kilitDeneme||5)-n)+')','Şifre yanlış')}
          /* durum denetimi: pasif/askıya alınmış hesap giremez, nedeni gösterilir */
          var D={askida:'Hesabınız yönetim tarafından askıya alınmıştır. Ayrıntı için kurum yönetimiyle iletişime geçin.',pasif:'Hesabınız pasif durumdadır. Yönetimle iletişime geçin.',
            beklemede:'Başvurunuz henüz onaylanmadı. Onaylandığında giriş yapabilirsiniz.',reddedildi:'Başvurunuz reddedildi'+(hesap.redGerekce?': '+hesap.redGerekce:'.'),
            dondurulmus:'Kaydınız dondurulmuş durumda; giriş yapılamaz.',mezun:'Mezun hesabıyla giriş yapılamaz.',iliskisi_kesik:'İlişiğiniz kesildiği için giriş yapılamaz.'};
          if(hesap.durum!=='aktif')return hata(D[hesap.durum]||'Hesabınız aktif değil.','Durum: '+hesap.durum);
          var gy={hataSayisi:0,kilitBitis:0,sonGiris:bugun()};
          /* eğitmen hesapları (demo, yönetimde tanımlı ve yeni eklenen) tanımlı kimlik bilgileriyle doğrudan eğitmen paneline girer */
          if(rol==='egitmen'&&hesap.sifreDegistir){gy.sifreDegistir=false;hesap.sifreDegistir=false}
          DB.guncelle(tablo,hesap.id,gy,true);
          var o=YD.Oturum.ac(rol,hesap,hesap.sonGiris);YD.denetim('giris',tablo,hesap.id,'Giriş başarılı',true,hesap.kullanici);
          return{ok:true,kisi:hesap,oturum:o}})};
      
      /* Şifre değiştir (zorunlu değişim ve profil için): politikaya uyar, bayrağı kaldırır */
      YD.sifreDegistir=function(rol,id,eski,yeni){var tablo={yonetici:'yoneticiler',egitmen:'egitmenler',ogrenci:'ogrenciler'}[rol],k=DB.bul(tablo,id);
        if(!k)return Promise.resolve('Hesap bulunamadı.');var h=YD.sifreKontrol(yeni);if(h)return Promise.resolve(h);
        return YD.sifreDogru(eski,k.sifre).then(function(d){if(!d)return'Mevcut (geçici) şifre hatalı.';if(eski===yeni)return'Yeni şifre eskisiyle aynı olamaz.';
          return YD.sifreHash(yeni).then(function(s){DB.guncelle(tablo,id,{sifre:s,sifreDegistir:false},true);YD.denetim('sifre_degistirme',tablo,id,'Kullanıcı şifresini değiştirdi');
            var o=YD.Oturum.al();if(o){o.sifreDegistir=false;YD.Oturum.yaz(o)}return''})})};
      YD.sifreAta=function(tablo,id,sifre,zorunlu){return YD.sifreHash(sifre).then(function(s){return DB.guncelle(tablo,id,{sifre:s,sifreDegistir:zorunlu!==false,hataSayisi:0,kilitBitis:0,kilitli:false})})};
      
      /* ============================================================================
         İLK KURULUM / TOHUM VERİ  (YD.hazir: Promise). Veri yoksa gerçekçi örnek veri yüklenir.
         ============================================================================ */
      YD.VARSAYILAN_AYAR=function(){return{kurum:'çağrı · Uzaktan Eğitim Merkezi',eposta:{aktif:true,gonderen:'bilgi@cagri.edu.tr',onayMail:true,sifreMail:true},
        sifrePolitikasi:{min:8,harfRakam:true},devamsizlikSiniri:30,oturumDk:30,kilitDeneme:5,kilitDk:15,dil:'tr',tarihBicimi:'gg.aa.yyyy',agirlik:{vize:30,odev:10,final:60},
        notOlcegi:[{min:90,harf:'AA',puan:4},{min:85,harf:'BA',puan:3.5},{min:80,harf:'BB',puan:3},{min:75,harf:'CB',puan:2.5},{min:65,harf:'CC',puan:2},{min:58,harf:'DC',puan:1.5},{min:50,harf:'DD',puan:1},{min:40,harf:'FD',puan:.5},{min:0,harf:'FF',puan:0}],
        rolYetkileri:YD.VARSAYILAN_YETKI(),sablonlar:[{ad:'Kayıt onayı',metin:'Sayın {ad}, kaydınız onaylanmıştır. Okul numaranız: {no}.'},{ad:'Şifre sıfırlama',metin:'Sayın {ad}, geçici şifreniz oluşturuldu. İlk girişte değiştirmeniz gerekir.'},{ad:'Ödev hatırlatma',metin:'Sayın {ad}, teslim tarihi yaklaşan ödevleriniz var. Lütfen panelinizi kontrol edin.'}]}};
      YD.VARSAYILAN_SITE=function(){return{baslik:'çağrı',logoMetin:'çağrı',hero:{baslik:'',alt:''},istatistik:[{deger:'1.200+',etiket:'Öğrenci'},{deger:'12',etiket:'Ders'},{deger:'5',etiket:'Eğitmen'}],oneCikan:[],
        iletisim:{eposta:'iletisim@cagri.edu.tr',telefon:'0 (312) 000 00 00',adres:'Ankara, Türkiye'},menu:[],footer:[],sosyal:{twitter:'',instagram:'',youtube:'',linkedin:''},tema:{birincil:'',vurgu:''},bakimModu:false,bakimMesaji:'Sitemiz kısa süreliğine bakımdadır. Lütfen daha sonra tekrar deneyin.',kayitAcik:true}};
      
      /* ============================================================================
         SINIF → DERS EŞLEŞMESİ: her sınıf için tam 6 farklı ders tanımlıdır (1–4. sınıf = 24 ders).
         Öğrenci kaydedilirken seçilen sınıfın dersleri otomatik olarak öğrencinin ders kaydına (kayitlar) eklenir.
         ============================================================================ */
      YD.SINIF_HARITA={itt:'1',alg:'1',vt:'1',ag:'1',tdil:'1',ing:'1',html:'2',js:'2',ui:'2',isl:'2',muh:'2',mat:'2'};
      YD.ACIKLAMA={itt:'İstemci-sunucu mimarisi, HTTP, HTML5, CSS3 ve temel JavaScript ile web sayfası geliştirme.',alg:'Akış diyagramları, koşullar, döngüler, diziler ve fonksiyonlarla problem çözme.',
        vt:'İlişkisel model, ER diyagramı, SQL sorguları ve normalizasyon.',ag:'OSI ve TCP/IP katmanları, IP adresleme, yönlendirme ve ağ güvenliğine giriş.',
        tdil:'Yazım ve noktalama kuralları, anlatım bozuklukları, akademik yazı.',ing:'Temel dil bilgisi, günlük ve mesleki iletişim becerileri.',
        html:'Anlamsal HTML, CSS seçicileri, kutu modeli, Flexbox ve Grid düzenleri.',js:'Değişkenler, fonksiyonlar, DOM ve olaylarla etkileşimli sayfalar.',
        ui:'Renk, tipografi, erişilebilirlik ve duyarlı arayüz tasarım ilkeleri.',isl:'İşletme türleri, yönetim işlevleri, pazarlama ve finansa genel bakış.',
        muh:'Hesap planı, yevmiye kaydı, bilanço ve gelir tablosu.',mat:'Fonksiyonlar, limit, türev ve uygulamaları.'};
      /* 3. ve 4. sınıf dersleri: [id, kod, ad, seviye, akts, kredi, programlar, eğitmen, sınıf, açıklama, 6 konu başlığı] */
      YD.YENI_DERSLER=function(){var d=YD.tarihGun(),n=bugun();
        var L=[
         ['wp','BİL201','Web Programlama','Ön lisans',6,4,['bp','wt'],'e1','3','Sunucu tarafı programlama, form işleme, oturum yönetimi ve veri tabanı bağlantısı.',['Sunucu tarafı programlamaya giriş','Form verisi ve doğrulama','Oturum ve çerez yönetimi','Veri tabanı bağlantısı','CRUD uygulaması','Güvenlik ve dağıtım']],
         ['nyp','BİL203','Nesne Yönelimli Programlama','Ön lisans',6,4,['bp','wt'],'e2','3','Sınıf, nesne, kalıtım, çok biçimlilik ve arayüzlerle yazılım tasarımı.',['Sınıf ve nesne kavramı','Kapsülleme','Kalıtım','Çok biçimlilik','Arayüzler ve soyut sınıflar','Tasarım örüntülerine giriş']],
         ['isy','BİL205','İşletim Sistemleri','Ön lisans',5,3,['bp'],'e3','3','Süreç yönetimi, bellek yönetimi, dosya sistemleri ve temel komut satırı kullanımı.',['İşletim sistemine giriş','Süreç ve iş parçacığı','CPU zamanlama','Bellek yönetimi','Dosya sistemleri','Komut satırı ve kabuk']],
         ['vtp','BİL207','Veri Tabanı Programlama','Ön lisans',5,3,['bp'],'e1','3','Saklı yordamlar, tetikleyiciler, işlemler ve uygulama içinden veri tabanı kullanımı.',['İleri SQL sorguları','Saklı yordamlar','Tetikleyiciler','İşlem (transaction) yönetimi','Uygulamadan veri tabanı erişimi','Performans ve indeksleme']],
         ['ist','MAT201','İstatistik','Ön lisans',4,3,['bp','wt','ib'],'e2','3','Betimsel istatistik, olasılık, dağılımlar ve hipotez testlerine giriş.',['Veri türleri ve betimsel ölçüler','Olasılık','Rastgele değişkenler','Normal dağılım','Örnekleme','Hipotez testleri']],
         ['ing3','YDL201','İngilizce III','Ön lisans',2,2,['bp','wt','ib'],'e5','3','Orta düzey dil bilgisi, mesleki yazışma ve sunum becerileri.',['Past tenses','Future forms','Conditionals','Business emails','Reading for work','Short presentations']],
         ['mob','BİL301','Mobil Uygulama Geliştirme','Ön lisans',6,4,['bp','wt'],'e4','4','Mobil arayüz bileşenleri, gezinme, yerel depolama ve API kullanımı.',['Mobil platformlara giriş','Arayüz bileşenleri','Gezinme ve yönlendirme','Yerel veri saklama','API ile veri alma','Yayınlama süreci']],
         ['yz','BİL303','Yapay Zekâya Giriş','Ön lisans',5,3,['bp','wt'],'e2','4','Makine öğrenmesi temelleri, veri hazırlama ve basit modellerin kullanımı.',['Yapay zekâ nedir','Veri hazırlama','Denetimli öğrenme','Denetimsiz öğrenme','Model değerlendirme','Etik ve sorumlu yapay zekâ']],
         ['bgu','BİL305','Bilgi Güvenliği','Ön lisans',5,3,['bp','ib'],'e3','4','Temel güvenlik kavramları, şifreleme, kimlik doğrulama ve risk yönetimi.',['Güvenlik temelleri','Şifreleme','Kimlik doğrulama','Ağ ve uygulama güvenliği','Risk yönetimi','Olay müdahalesi']],
         ['yaz','BİL307','Yazılım Mühendisliği','Ön lisans',5,3,['bp','wt'],'e1','4','Yazılım yaşam döngüsü, gereksinim analizi, sürüm kontrolü ve test süreçleri.',['Yazılım yaşam döngüsü','Gereksinim analizi','Tasarım ve modelleme','Sürüm kontrolü','Test yöntemleri','Çevik yöntemler']],
         ['bit','BİL399','Bitirme Projesi','Ön lisans',8,4,['bp','wt','ib'],'e1','4','Danışman eşliğinde bir proje geliştirme, raporlama ve sunum.',['Konu seçimi ve planlama','Gereksinimler','Tasarım','Geliştirme','Test ve rapor','Proje sunumu']],
         ['kar','KRR301','Kariyer Planlama ve İş Etiği','Ön lisans',2,2,['bp','wt','ib'],'e5','4','Kariyer hedefi belirleme, özgeçmiş hazırlama, mülakat ve meslek etiği.',['Kariyer hedefleri','Özgeçmiş hazırlama','Mülakat teknikleri','İş yaşamında iletişim','Meslek etiği','Girişimcilik']]];
        return L.map(function(r){var pl=r[10].slice(0,6).concat(['Ara Sınav','Genel Tekrar']);
          return{id:r[0],kod:r[1],ad:r[2],seviye:r[3],sure:8,akts:r[4],kredi:r[5],kontenjan:40,aciklama:r[9],donem:'2026-2027 Güz',program:r[6],egitmenler:[r[7]],sinif:r[8],plan:pl,
            haftalar:pl.map(function(b,i){return{b:b,k:b+'|Konu özeti ve uygulama',y:i<6}}),durum:'yayinda',olusturma:n,guncelleme:n}})};
      /* Bir sınıfın (yayındaki) dersleri */
      YD.sinifDersleri=function(sinif){return DB.liste('dersler').filter(function(x){return String(x.sinif)===String(sinif)&&x.durum==='yayinda'})};
      /* Öğrenciye, sınıfındaki dersleri ders kaydı olarak ekler. Tekrar çağrılabilir (aynı ders ikinci kez eklenmez; öğrencinin bıraktığı ders yeniden eklenmez).
         kaldir=true: sınıf değişmişse, önceki sınıftan OTOMATİK eklenmiş kayıtlar kaldırılır (yönetimin elle eklediği kayıtlara dokunulmaz). */
      YD.sinifDersleriAta=function(o,kaldir){
        if(!o||o.durum!=='aktif'||!o.sinif)return 0;
        var hedef=YD.sinifDersleri(o.sinif).map(function(x){return x.id}),ky=DB.liste('kayitlar'),degisti=false,n=0;
        if(!hedef.length)return 0;
        if(kaldir){var kalan=ky.filter(function(k){var otom=k.otomatik||/^k\d+$/.test(String(k.id));return !(k.ogrenciId===o.id&&otom&&hedef.indexOf(k.dersId)<0)});if(kalan.length!==ky.length){ky=kalan;degisti=true}}
        hedef.forEach(function(did){if(!ky.some(function(k){return k.ogrenciId===o.id&&k.dersId===did})){ky.push({id:YD.uid('kyt'),ogrenciId:o.id,dersId:did,tarih:YD.tarihGun(),durum:'aktif',otomatik:true,olusturma:bugun(),guncelleme:bugun()});n++;degisti=true}});
        if(degisti)DB.yaz('kayitlar',ky);return n};
      /* Tüm aktif öğrencilerin sınıf derslerini günceller (ders sınıfa eklendi/yayınlandı gibi durumlarda) */
      YD.sinifSenk=function(){DB.liste('ogrenciler').forEach(function(o){YD.sinifDersleriAta(o,true)})};
      /* Eski sürümden geçiş: derslere sınıf + kısa açıklama eklenir, 3. ve 4. sınıf dersleri tanımlanır, kayıtlar sınıfa göre yeniden kurulur */
      YD.sinifGocu=function(){
        var D=DB.liste('dersler'),ids={},ch=false,once=DB.liste('kayitlar').filter(function(k){return k.durum==='aktif'}).map(function(k){return k.ogrenciId+'|'+k.dersId});
        D.forEach(function(d){ids[d.id]=1;var s=YD.SINIF_HARITA[d.id];if(s&&!d.sinif){d.sinif=s;ch=true}
          if(YD.ACIKLAMA[d.id]&&(!d.aciklama||/dersinin genel tanıtımı ve kazanımları\.$/.test(d.aciklama))){d.aciklama=YD.ACIKLAMA[d.id];ch=true}});
        YD.YENI_DERSLER().forEach(function(n){if(!ids[n.id]){D.push(n);ch=true}});
        if(ch)DB.yaz('dersler',D);
        YD.sinifSenk();
        var sonra=DB.liste('kayitlar').filter(function(k){return k.durum==='aktif'}).map(function(k){return k.ogrenciId+'|'+k.dersId}),kalkan={};
        once.forEach(function(p){if(sonra.indexOf(p)<0)kalkan[p]=1});
        if(Object.keys(kalkan).length){
          DB.yaz('notlar',DB.liste('notlar').filter(function(n){return !(/^n\d+$/.test(String(n.id))&&kalkan[n.ogrenciId+'|'+n.dersId])}));
          DB.yaz('devamsizlik',DB.liste('devamsizlik').filter(function(x){return !(/^d\d+$/.test(String(x.id))&&kalkan[x.ogrenciId+'|'+x.dersId])}))}};
  
      YD.SURUM=3;
      /* Veri sağlığı: eski sürümden kalan / bozuk / düz metin şifreli kayıtlar varsa kurulum yeniden yapılır (giriş ve panel bu yüzden çalışmıyordu) */
      YD.veriSaglikli=function(){
        var k=DB.oku('kurulum');if(!k||typeof k!=='object')return false;
        var hesapOk=function(t,min){var l=DB.oku(t);if(!Array.isArray(l)||l.length<min)return false;
          return l.every(function(x){return x&&x.id&&x.kullanici&&x.sifre&&typeof x.sifre==='object'&&x.sifre.tuz&&x.sifre.hash})};
        if(!hesapOk('yoneticiler',1)||!hesapOk('egitmenler',0)||!hesapOk('ogrenciler',0))return false;
        if(!DB.liste('yoneticiler').some(function(x){return x.durum==='aktif'}))return false;
        var ay=DB.oku('ayarlar');if(!ay||Array.isArray(ay)||typeof ay!=='object')return false;
        return true};
      YD.kur=function(){
        if(YD.veriSaglikli()){DB.copTemizle();if((DB.oku('kurulum')||{}).surum!==YD.SURUM){YD.sinifGocu();DB.yaz('kurulum',{tarih:(DB.oku('kurulum')||{}).tarih||bugun(),surum:YD.SURUM})}return Promise.resolve(false)}
        /* sağlıksız / eksik veri: eski kalıntıları temizle, örnek veriyi yeniden yükle */
        YD.TABLOLAR.forEach(function(t){try{localStorage.removeItem(ON+t)}catch(e){}});try{localStorage.removeItem('cagri_oturum')}catch(e){}
        var hs=function(s){return YD.sifreHash(s)},d=function(n){var x=new Date();x.setDate(x.getDate()+n);return YD.tarihGun(x)},R=0,rnd=function(a,b){R=(R*9301+49297)%233280;return a+Math.floor(R/233280*(b-a+1))};R=7;
        var AY=YD.VARSAYILAN_AYAR(),ST=YD.VARSAYILAN_SITE();DB.yaz('ayarlar',AY);DB.yaz('site',ST);
        /* DERSLER (panel.js içindeki 12 ders ile aynı kimlikler → eğitmen/öğrenci panelleriyle uyumlu) */
        var DR=[['itt','BİL101','İnternet Tabanlı Teknolojiler I','Ön lisans',14,5,3,40,['bp','wt'],'e1'],['alg','BİL103','Algoritma ve Programlama','Lisans',16,6,4,40,['bp','wt'],'e2'],['vt','BİL105','Veri Tabanı Yönetimi','Ön lisans',14,5,3,35,['bp'],'e1'],['ag','BİL107','Bilgisayar Ağları','Ön lisans',14,4,3,30,['bp'],'e3'],
          ['html','WEB101','HTML ve CSS Temelleri','Sertifika',8,5,3,30,['wt'],'e4'],['js','WEB103',"JavaScript'e Giriş",'Sertifika',8,5,3,30,['wt'],'e4'],['ui','WEB105','Kullanıcı Arayüzü Tasarımı','Sertifika',6,4,2,25,['wt'],'e4'],['tdil','TDL101','Türk Dili I','Ön lisans',14,2,2,60,['bp','wt','ib'],'e5'],
          ['ing','YDL101','İngilizce I','Ön lisans',14,2,2,60,['bp','wt','ib'],'e5'],['isl','İŞL101','Genel İşletme','Lisans',14,5,3,40,['ib'],'e3'],['muh','İŞL103','Muhasebe İlkeleri','Lisans',14,5,3,40,['ib'],'e3'],['mat','MAT101','Matematik I','Ön lisans',14,4,3,50,['ib','bp'],'e2']];
        var HAF=['Giriş ve genel bakış','Temel kavramlar','Uygulama 1','Uygulama 2','Pekiştirme','Ara değerlendirme','Vize haftası','İleri konular 1','İleri konular 2','Proje çalışması','Tekrar','Final haftası'];
        var EG=[['e1','Dr. Öğr. Üyesi','Ayşe','Demir','P1001','Bilgisayar Teknolojileri','Web ve veri tabanı','egitmen'],['e2','Öğr. Gör.','Mehmet','Kaya','P1002','Bilgisayar Teknolojileri','Algoritma, matematik'],['e3','Dr. Öğr. Üyesi','Can','Öztürk','P1003','Ağ ve İşletme','Ağ güvenliği, işletme'],['e4','Öğr. Gör.','Selin','Çelik','P1004','Web Tasarımı','Arayüz ve front-end'],['e5','Öğr. Gör.','Hatice','Polat','P1005','Ortak Dersler','Dil ve iletişim']];
        var OG=[['o1','Ayşe','Yılmaz','bp','1','ogrenci'],['o2','Burak','Şahin','bp','1'],['o3','Cansu','Aydın','wt','1'],['o4','Deniz','Korkmaz','wt','2'],['o5','Emre','Arslan','ib','1'],['o6','Fatma','Çetin','bp','2'],['o7','Gökhan','Doğan','ib','2'],['o8','Hülya','Kurt','wt','1'],['o9','İbrahim','Özdemir','bp','3'],['o10','Jale','Yıldız','ib','3'],['o11','Kaan','Aksoy','bp','4'],['o12','Leyla','Erdem','wt','4'],['o13','Murat','Tan','bp','1','beklemede'],['o14','Nehir','Bulut','ib','1','beklemede']];
        var YO=[['y1','Sistem','Yöneticisi','yonetici','superyonetici','Admin123!'],['y2','Seda','Öğrenci İşleri','ogrenciisleri2','ogrenciisleri','Ogrisleri1'],['y3','Emin','İçerik','icerikeditoru','icerik','Icerik123'],['y4','Mine','Mali','mali','mali','Mali12345'],['y5','Destek','Görevlisi','destek','destek','Destek123']];
        var tum=[],kayit=function(t,l){DB.yaz(t,l)};
        var yon=[],egt=[],ogr=[];
        var isler=[];
        YO.forEach(function(y){isler.push(hs(y[5]).then(function(s){yon.push({id:y[0],kullanici:y[3],ad:y[1],soyad:y[2],eposta:y[3]+'@cagri.edu.tr',rol:y[4],sifre:s,sifreDegistir:false,durum:'aktif',olusturma:bugun(),guncelleme:bugun()})}))});
        EG.forEach(function(e,i){isler.push(hs(e[7]?'123456':'Egitmen'+(2026+i)).then(function(s){egt.push({id:e[0],unvan:e[1],ad:e[2],soyad:e[3],sicil:e[4],kurum:'Örnek Üniversitesi',bolum:e[5],eposta:YD.trLower(e[2]+'.'+e[3])+'@ornek.edu.tr',telefon:'05'+(30+i)+'1234'+(100+i*11),uzmanlik:e[6],
          kullanici:e[7]||YD.trLower(e[2]+'.'+e[3]),sifre:s,sifreDegistir:false,durum:'aktif',olusturma:bugun(),guncelleme:bugun(),sonGiris:null})}))});
        OG.forEach(function(o,i){isler.push(hs(o[5]?'123456':'Ogrenci'+(100+i)).then(function(s){var no=String(20250001+i);
          ogr.push({id:o[0],no:no,ad:o[1],soyad:o[2],tc:YD.tcUret(i+3),dogum:(1998+i%6)+'-0'+(1+i%9)+'-1'+(i%9),eposta:YD.trLower(o[1]+'.'+o[2])+'@ogr.ornek.edu.tr',telefon:'053'+(i%10)+'55'+(10000+i*731),program:o[3],sinif:o[4],kayitTarihi:'2026-09-0'+(1+i%7),
            kullanici:o[5]||no,sifre:s,sifreDegistir:false,kilitli:false,durum:o[5]==='beklemede'?'beklemede':'aktif',yorumlar:[],olusturma:bugun(),guncelleme:bugun()})}))});
        return Promise.all(isler).then(function(){
          var srt=function(a,k){return a.slice().sort(function(x,y){return x.id.localeCompare(y.id,'tr',{numeric:true})})};
          DB.yaz('yoneticiler',srt(yon));DB.yaz('egitmenler',srt(egt));DB.yaz('ogrenciler',srt(ogr));
          var dl=DR.map(function(r){return{id:r[0],kod:r[1],ad:r[2],seviye:r[3],sure:r[4],akts:r[5],kredi:r[6],kontenjan:r[7],aciklama:YD.ACIKLAMA[r[0]]||(r[2]+' dersinin genel tanıtımı ve kazanımları.'),donem:'2026-2027 Güz',program:r[8],egitmenler:[r[9]],sinif:YD.SINIF_HARITA[r[0]],plan:HAF.slice(0,r[4]>12?12:r[4]),durum:'yayinda',olusturma:bugun(),guncelleme:bugun()}}).concat(YD.YENI_DERSLER());
          DB.yaz('dersler',dl);
          var ky=[],nt=[],dv=[],od=[];
          ogr.filter(function(o){return o.durum==='aktif'}).forEach(function(o,i){dl.filter(function(c){return String(c.sinif)===String(o.sinif)&&c.durum==='yayinda'}).forEach(function(c,j){
            ky.push({id:'k'+ky.length,ogrenciId:o.id,dersId:c.id,tarih:'2026-09-1'+(i%9),durum:'aktif',otomatik:true,olusturma:bugun(),guncelleme:bugun()});
            nt.push({id:'n'+nt.length,ogrenciId:o.id,dersId:c.id,vize:rnd(35,98),odev:rnd(50,100),final:(i+j)%5===0?null:rnd(30,98),butunleme:null,durum:'aktif',olusturma:bugun(),guncelleme:bugun()});
            for(var z=rnd(0,3);z>0;z--)dv.push({id:'d'+dv.length,ogrenciId:o.id,dersId:c.id,tarih:d(-rnd(3,60)),tur:rnd(0,3)?'devamsiz':'mazeretli',durum:'aktif',olusturma:bugun(),guncelleme:bugun()})})});
          DB.yaz('kayitlar',ky);DB.yaz('notlar',nt);DB.yaz('devamsizlik',dv);
          DB.yaz('odevler',[['itt','HTML sayfası',d(5)],['itt','CSS düzeni',d(-2)],['alg','Akış diyagramı',d(9)],['vt','ER diyagramı',d(3)],['html','Kişisel sayfa',d(12)]].map(function(x,i){return{id:'od'+i,dersId:x[0],baslik:x[1],aciklama:'',sonTarih:x[2],ekleyen:'e1',durum:i===4?'bekliyor':'onayli',olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('teslimler',[]);
          DB.yaz('materyaller',[]);
          DB.yaz('sinavlar',[['itt','Vize sınavı','vize',d(25)],['alg','Vize sınavı','vize',d(26)],['itt','Quiz 1','quiz',d(7)]].map(function(x,i){return{id:'sn'+i,dersId:x[0],baslik:x[1],tur:x[2],tarih:x[3],saat:'10:00',sureDk:60,sorular:[],durum:i===2?'taslak':'onayli',olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('duyurular',[['Güz dönemi vize tarihleri açıklandı','herkes','onemli',1],['Kayıt yenileme duyurusu','ogrenciler','bilgi',0],['Eğitmenler toplantısı','egitmenler','bilgi',0]].map(function(x,i){return{id:'dy'+i,baslik:x[0],metin:x[0]+'. Ayrıntılar için panelinizi takip edin.',hedef:x[1],hedefDeger:'',onem:x[2],yayin:d(-i),bitis:d(30),sabit:!!x[3],durum:'yayinda',olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('destek',[['o2','ogrenci','Derse erişemiyorum','Algoritma dersine girişte hata alıyorum.','yuksek','acik'],['o3','ogrenci','Şifre sıfırlama','Şifremi unuttum.','normal','islemde'],['e2','egitmen','Materyal yükleme','Video yüklenmiyor.','dusuk','acik'],['o6','ogrenci','Transkript sorusu','Transkriptte not görünmüyor.','normal','kapali']].map(function(x,i){return{id:'ds'+i,talepEden:x[0],rol:x[1],konu:x[2],metin:x[3],oncelik:x[4],yanitlar:[],durum:x[5],olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('belgeTalepleri',[['o2','ogrenci_belgesi','bekliyor'],['o4','transkript','bekliyor'],['o6','transkript','onaylandi']].map(function(x,i){return{id:'bt'+i,ogrenciId:x[0],tur:x[1],not:'',durum:x[2],olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('donemler',[{id:'dn1',ad:'2026-2027 Güz',baslangic:'2026-09-21',bitis:'2027-01-29',kayitBaslangic:'2026-09-01',kayitBitis:'2026-09-18',vize:'2026-11-09',final:'2027-01-04',durum:'acik'},{id:'dn2',ad:'2026-2027 Bahar',baslangic:'2027-02-15',bitis:'2027-06-11',kayitBaslangic:'2027-02-08',kayitBitis:'2027-02-12',vize:'2027-04-05',final:'2027-06-01',durum:'planli'}].map(function(x){x.olusturma=bugun();x.guncelleme=bugun();return x}));
          DB.yaz('canliDersler',[['itt',3,'19:00'],['vt',5,'11:00'],['alg',1,'20:00'],['html',2,'18:00']].map(function(x,i){return{id:'cd'+i,dersId:x[0],gun:x[1],saat:x[2],sureDk:60,baglanti:'https://meet.example.com/'+x[0],tekrar:'haftalik',tarih:'',durum:'aktif',olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('sss',[['Giriş için ne gerekir?','Öğrenciler okul numarasıyla başvurur; eğitmen hesapları yönetim tarafından açılır.'],['Canlı derslere nasıl katılırım?','Panelinizdeki canlı ders takviminden katılabilirsiniz.']].map(function(x,i){return{id:'ss'+i,soru:x[0],cevap:x[1],sira:i+1,durum:'yayinda',olusturma:bugun(),guncelleme:bugun()}}));
          DB.yaz('mesajlar',[{id:'ms1',tur:'iletisim',gonderen:'Ziyaretçi · ali@ornek.com',alici:'yonetim',konu:'Program bilgisi',metin:'Web Tasarımı programı hakkında bilgi almak istiyorum.',okundu:false,durum:'aktif',olusturma:bugun(),guncelleme:bugun()}]);
          DB.yaz('sayfalar',[{id:'sy1',baslik:'Yeni dönem kayıtları başladı',tur:'haber',icerik:'Güz dönemi kayıtları açıldı.',durum:'yayinda',olusturma:bugun(),guncelleme:bugun()}]);
          DB.yaz('teslimler',[]);DB.yaz('cop',[]);DB.yaz('oturumlar',[]);DB.yaz('denetimKaydi',[]);
          DB.yaz('kurulum',{tarih:bugun(),surum:YD.SURUM});YD.denetim('sistem','kurulum','','Örnek veriler yüklendi',true,'sistem');return true})};
      /* Tüm "cagri_" yönetim verilerini siler (demo sıfırlama için). Tema/dil tercihlerine dokunmaz. */
      YD.TABLOLAR=['yoneticiler','egitmenler','ogrenciler','dersler','kayitlar','notlar','devamsizlik','odevler','teslimler','materyaller','sinavlar','duyurular','mesajlar','destek','belgeTalepleri','donemler','canliDersler','sss','sayfalar','ayarlar','site','denetimKaydi','denetimArsiv','cop','oturumlar','kurulum'];
      YD.sifirla=function(){YD.TABLOLAR.forEach(function(t){try{localStorage.removeItem(ON+t)}catch(e){}});return YD.kur()};
      YD.hazir=Promise.resolve().then(function(){return YD.kur()}).catch(function(e){try{console.error('Kurulum hatası:',e)}catch(_){}return false});
      })();