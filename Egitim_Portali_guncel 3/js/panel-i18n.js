/* çağrı · Panel çeviri motoru (öğrenci + eğitmen paneli)
   ------------------------------------------------------------------
   NEDEN GEREKLİ: js/panel.js tüm ekranları Türkçe şablon metinleriyle (innerHTML) çiziyor ve
   dil değişimini (tema.js → 'cagri:dil' olayı) hiç dinlemiyor. Bu yüzden EN seçilince yalnızca
   data-i18n'li 2-3 öğe (Çıkış yap) değişiyor.

   NASIL ÇALIŞIR: sayfadaki HER metin düğümünü (ve placeholder / aria-label / title / alt / buton
   değerini) bulur; aşağıdaki EN sözlüğünde karşılığı varsa İngilizce'ye çevirir. Özgün Türkçe metin
   saklanır, TR'ye dönünce aynen geri konur. MutationObserver sayesinde panel.js'in sonradan çizdiği
   her ekran, modal, toast ve bildirim de otomatik çevrilir (panel.js'e dokunmadan).

   EKSİK METİN BULMA: EN seçiliyken konsolda  CAGRI_I18N.missing()  yaz → çevirisi olmayan,
   ekranda görünen Türkçe metinlerin listesi gelir. Panelde her sayfayı/sekmeyi gez, listeyi
   EN sözlüğüne ekle; liste boşalana kadar tekrarla (= "istisnasız her metin").

   YÜKLEME SIRASI (ogrenci.html ve egitmen.html, </body> öncesi):
     <script src="js/data.js" defer></script>
     <script src="js/tema.js" defer></script>
     <script src="js/panel-i18n.js" defer></script>   ← YENİ (tema.js'ten SONRA)
*/
(function(){
  'use strict';

  /* ---------- 1) SÖZLÜK: Türkçe (tam metin düğümü) → İngilizce ----------
     Anahtar, ekranda görünen metin düğümüyle birebir aynı olmalı (baştaki/sondaki boşluk önemsiz). */
  var EN={
    /* panel çatısı */
    'Uzaktan Eğitim Merkezi · Öğrenci paneli':'Distance Education Center · Student panel',
    'Uzaktan Eğitim Merkezi · Eğitmen paneli':'Distance Education Center · Instructor panel',
    'Bu sayfadaki dersler, öğrenciler ve notlar örnek veridir.':'The courses, students and grades on this page are sample data.',
    'Bu panel JavaScript gerektirir.':'This panel requires JavaScript.',
    'Panel modülleri':'Panel modules','çağrı ana sayfa':'çağrı home page',
    'Eğitmen':'Instructor','Öğrenci':'Student','Öğrenciler':'Students','Eğitmen paneli':'Instructor panel','Öğrenci paneli':'Student panel',
    /* menü başlıkları (NAV) */
    'Çıkış yap':'Log out',
    'Program ve ders kataloğu':'Program and course catalog','Haftalık ders içerikleri':'Weekly course content',
    'Ders materyalleri':'Course materials','Canlı ders takvimi':'Live class calendar','Ödevler':'Assignments',
    'Sınav ve quiz':'Exams and quizzes','Duyurular':'Announcements','Başarı durumum':'My academic performance',
    'Çalışma takvimi':'Study calendar','Dijital ajanda':'Digital planner','Ön kayıtlar':'Pre-registrations',
    /* ortak düğmeler */
    'Vazgeç':'Cancel','Kaydet':'Save','Kapat':'Close','Önceki':'Previous','Sonraki':'Next','Tamam':'OK','Başla':'Start',
    'Yayınla':'Publish','Yayından kaldır':'Unpublish','Yeniden çöz':'Retake','Quiz listesi':'Quiz list','Quizi bitir':'Finish quiz',
    'Slayt paylaş':'Share slides','Slaytı görüntüle':'View slides','Öğrencilerle paylaş':'Share with students',
    'Dosya yükle':'Upload file','Ödev yükle':'Upload assignment','Ödevi yayınla':'Publish assignment','Duyuru yayınla':'Publish announcement',
    'Yeni ders aç':'Open new course','Dersi aç':'Open course','Dersi iptal et':'Cancel class','İptali geri al':'Undo cancellation',
    'Hatırlat':'Remind me','Plana ekle':'Add to plan','＋ Hafta ekle':'＋ Add week','Haftayı sil':'Delete week',
    'Kaydet ve yayınla':'Save and publish','Canlı ders ekle':'Add live class','Ders materyallerine git':'Go to course materials','Duyurulara git':'Go to announcements',
    /* filtre / durum */
    'Tümü':'All','Tüm dersler':'All courses','Bekleyen':'Pending','Tamamlanan':'Completed','Geciken':'Overdue','Bugün son gün':'Due today',
    'Ders':'Course','Ara':'Search','Ders ara':'Search courses','Ders adı, kod veya öğretim elemanı':'Course name, code or instructor',
    'Aramanla eşleşen ders yok. Başka bir sözcük dene.':'No course matches your search. Try another word.',
    'Bu süzgece uyan slayt yok.':'No slides match this filter.','Bu süzgece uyan ödev yok.':'No assignments match this filter.',
    'Yayında':'Published','Taslak (öğrencilere kapalı)':'Draft (hidden from students)','Henüz yayınlanmadı':'Not published yet',
    'Tamamlandı':'Completed','Devam ediyor':'In progress','Paylaşıldı':'Shared','Slayt yok':'No slides','İptal edildi':'Cancelled',
    'Teslim edildi':'Submitted','Gecikti':'Overdue','Yeni':'New','Yeni eklendi':'Newly added',
    'Bugün':'Today','Yarın':'Tomorrow','Dün':'Yesterday','Az önce':'Just now',
    'Zorunlu':'Required','Seçmeli':'Elective','Ortak':'Common',
    /* katalog */
    'Sınıfımıza Atanan Dersler':'Courses Assigned to Our Class','Hafta Hafta İşlenecek Konular':'Topics to Be Covered Week by Week','Kısa Bilgisi':'Short Description',
    'kredi':'credits','AKTS':'ECTS',
    /* başarı durumu */
    'Şimdilik quiz ve ödev notların ortalamaya dahil.':'For now, your quiz and assignment grades are included in the average.',
    'Ders notların':'Your course grades','Quiz ort.':'Quiz avg.','Ödev':'Assignment','Vize':'Midterm','Final':'Final','Ortalama':'Average',
    'Quiz başarı oranların':'Your quiz success rates','Sen':'You','Sınıf ortalaması':'Class average',
    'Ders ortalaman ve sınıf ortalaması':'Your course average vs. class average',
    'Haftalık çalışma süren (saat)':'Your weekly study time (hours)','Öğrenme analitiği önerileri':'Learning analytics tips',
    'Canlı ders katılımı':'Live class attendance','Teslim edilen ödev':'Submitted assignments',
    'Yeni bir quiz çözdüğünde burada görünür.':'Appears here when you take a new quiz.',
    /* ders materyalleri */
    'Bu haftanın derslerine slayt paylaş':'Share slides for this week’s classes',
    'Slayt':'Slide','Hafta':'Week','Paylaşan':'Shared by','Paylaşım tarihi':'Share date','Sunum başlığı':'Presentation title','Slayt dosyası':'Slide file',
    /* genel */
    'Özet':'Summary','Süre':'Duration','Başlık':'Title','Açıklama':'Description','Sınıf':'Class','Gün':'Day','Boş':'Empty'
  };

  /* ---------- 2) DESENLER: değişken (sayı, ders adı…) içeren metinler ----------
     [regex, 'EN şablonu']  ($1,$2… yakalanan gruplar). Yeni desenleri buraya ekle. */
  var RULES=[
    [/^(\d+)\. hafta$/,'Week $1'],
    [/^(\d+)\. hf$/,'Wk $1'],
    [/^(\d+)\. konu$/,'Topic $1'],
    [/^(\d+) gün kaldı$/,'$1 days left'],
    [/^Notlandı: (\d+)$/,'Graded: $1'],
    [/^(\d+) \/ (\d+) hafta yayında$/,'$1 / $2 weeks published'],
    [/^(\d+) dk$/,'$1 min'],
    [/^Güz dönemi, (\d+)\. hafta\. Bugün için öne çıkanlar aşağıda\.$/,'Fall term, week $1. Today’s highlights are below.'],
    [/^Merhaba (.+)$/,'Hello $1'],
    [/^(.+) · Eğitmen$/,'$1 · Instructor'],
    [/^(.+) · Öğrenci$/,'$1 · Student'],
    [/^(\d+) soru · (\d+) dakika$/,'$1 questions · $2 minutes'],
    [/^Slayt (\d+) \/ (\d+)$/,'Slide $1 / $2']
  ];

  /* ---------- 3) Tarih sözcükleri (Intl 'tr-TR' çıktısı) ---------- */
  var GUN={'Pazartesi':'Monday','Salı':'Tuesday','Çarşamba':'Wednesday','Perşembe':'Thursday','Cuma':'Friday','Cumartesi':'Saturday','Pazar':'Sunday'};
  var AY={'Ocak':'January','Şubat':'February','Mart':'March','Nisan':'April','Mayıs':'May','Haziran':'June','Temmuz':'July','Ağustos':'August','Eylül':'September','Ekim':'October','Kasım':'November','Aralık':'December',
          'Oca':'Jan','Şub':'Feb','Mar':'Mar','Nis':'Apr','May':'May','Haz':'Jun','Tem':'Jul','Ağu':'Aug','Eyl':'Sep','Eki':'Oct','Kas':'Nov','Ara':'Dec'};
  var AYRE=new RegExp('\\b(\\d{1,2}) ('+Object.keys(AY).join('|')+')(?![A-Za-zÇĞİÖŞÜçğıöşü])','g');
  var GUNRE=new RegExp('(^|[^A-Za-zÇĞİÖŞÜçğıöşü])('+Object.keys(GUN).join('|')+')(?![A-Za-zÇĞİÖŞÜçğıöşü])','g');

  var TR_HARF=/[çğıöşüÇĞİÖŞÜ]/;
  var MISSING={};

  function tek(s){ /* tek parça çevir; çeviri yoksa null */
    var k=s.trim(); if(!k)return null;
    if(Object.prototype.hasOwnProperty.call(EN,k))return EN[k];
    for(var i=0;i<RULES.length;i++){var m=k.match(RULES[i][0]);if(m)return typeof RULES[i][1]==='function'?RULES[i][1](m):k.replace(RULES[i][0],RULES[i][1])}
    /* baştaki/sondaki ayraç ("· bugün", "Hatırlatıcı açık ·"): ayraç korunur, kalan metin çevrilir */
    var sp=k.match(/^(·\s*)?([\s\S]*?)(\s*·)?$/);
    if(sp&&(sp[1]||sp[3])&&sp[2]){var r=tek(sp[2]);if(r!=null)return (sp[1]||'')+r+(sp[3]||'')}
    return null;
  }
  function tr(x){var c=cevir(x);return c==null?x:c.trim()}
  function cevir(s){
    var lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],core=s.trim(),out;
    if(!core)return null;
    out=tek(core);
    if(out==null&&core.indexOf(' · ')>0){ /* "Ders · 3. hafta · dosya.pptx" gibi birleşik metinler */
      var parts=core.split(' · '),ch=false;
      parts=parts.map(function(p){var t=tek(p);if(t!=null){ch=true;return t}return p});
      if(ch)out=parts.join(' · ');
    }
    var d=(out==null?core:out).replace(/%(\d+)/g,'$1%').replace(AYRE,function(_,g,a){return AY[a]+' '+g}).replace(GUNRE,function(_,b,g){return b+GUN[g]});
    if(out==null&&d===core)return null;
    return lead+d+trail;
  }

  /* ---------- 4) Düğüm gezgini ---------- */
  var ATLA={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,CODE:0};
  var ORIG=new WeakMap(),LAST=new WeakMap(),AORIG=new WeakMap();
  var ATTR=['placeholder','aria-label','title','alt'];
  var dil=function(){return (window.CAGRI&&CAGRI.dil)?CAGRI.dil():'tr'};

  function metinDugumu(n){
    var cur=n.nodeValue,son=LAST.get(n),orig;
    if(son!==undefined&&son===cur)orig=ORIG.get(n);else{orig=cur;ORIG.set(n,orig);LAST.delete(n)}
    var hedef=orig;
    if(dil()==='en'){
      var c=cevir(orig);
      if(c!=null)hedef=c;
      else if(/[A-Za-zÇĞİÖŞÜçğıöşü]{2,}/.test(orig)&&(TR_HARF.test(orig)||/\s/.test(orig.trim())))MISSING[orig.trim()]=1;
    }
    if(hedef!==cur)n.nodeValue=hedef;
    if(hedef!==orig)LAST.set(n,hedef);else LAST.delete(n);
  }
  function oznitelik(el,a){
    var cur=el.getAttribute(a);if(cur==null)return;
    var rec=AORIG.get(el);if(!rec){rec={};AORIG.set(el,rec)}
    var r=rec[a],orig;
    if(r&&r.last===cur)orig=r.orig;else{orig=cur;r=rec[a]={orig:orig,last:null}}
    var hedef=orig;
    if(dil()==='en'){var c=cevir(orig);if(c!=null)hedef=c;else if(TR_HARF.test(orig)||/\s/.test(orig.trim()))MISSING[orig.trim()]=1}
    if(hedef!==cur)el.setAttribute(a,hedef);
    r.last=hedef;
  }
  function dugum(n){
    if(n.nodeType===3){var p=n.parentNode;if(p&&ATLA[p.nodeName])return;if(p&&p.closest&&p.closest('[data-no-i18n]'))return;metinDugumu(n);return}
    if(n.nodeType!==1||ATLA[n.nodeName])return;
    if(n.closest&&n.closest('[data-no-i18n]'))return;
    ATTR.forEach(function(a){if(n.hasAttribute(a))oznitelik(n,a)});
    if(n.nodeName==='INPUT'&&/^(button|submit|reset)$/.test(n.type)&&n.hasAttribute('value'))oznitelik(n,'value');
    for(var c=n.firstChild;c;c=c.nextSibling)dugum(c);
  }

  /* ---------- 5) Gözlemci ---------- */
  var obs=new MutationObserver(function(list){
    obs.disconnect();
    list.forEach(function(m){
      if(m.type==='childList')m.addedNodes.forEach(dugum);
      else if(m.type==='characterData')dugum(m.target);
      else if(m.type==='attributes')dugum(m.target);
    });
    baslat();
  });
  function baslat(){obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR.concat(['value'])})}
  function hepsi(){obs.disconnect();dugum(document.documentElement);baslat()}

  document.addEventListener('cagri:dil',hepsi);
  hepsi();

  window.CAGRI_I18N={
    /* EN modunda ekranda görünen ama sözlükte olmayan Türkçe metinler */
    missing:function(){var l=Object.keys(MISSING).sort();console.log(l.length+' çevrilmemiş metin:');console.table(l);return l},
    add:function(o){Object.keys(o).forEach(function(k){EN[k]=o[k]});hepsi()},
    addRules:function(l){l.forEach(function(r){RULES.push(r)});hepsi()},
    tr:tr,
    refresh:hepsi
  };
})();