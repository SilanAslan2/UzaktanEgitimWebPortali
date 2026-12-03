/* çağrı · eğitmen ve öğrenci panelleri (ortak kod; hangi panelin açılacağı sayfadaki data-area ile belirlenir) */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var NOW=new Date();
  var TODAY=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate());
  var addDays=function(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)};
  var monday=function(d){return addDays(d,-((d.getDay()+6)%7))};
  var fDate=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long'});
  var fDay=new Intl.DateTimeFormat('tr-TR',{weekday:'long'});
  var fShort=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'short'});
  var DAYS=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var SEM_START=new Date(2026,8,21);
  var WEEK=Math.min(14,Math.max(1,Math.floor((TODAY-SEM_START)/(7*864e5))+1));
  /* Aktif hafta: hafta içi günlerde içinde bulunulan hafta; hafta sonu (Cmt/Paz) Pzt–Cum günleri zaten geçtiği için bir sonraki hafta.
     Canlı ders takvimi, canlı ders ekleme formu ve slaytların bağlandığı hafta bu hesaba göre çalışır (sabit/geçmiş hafta kullanılmaz). */
  var AMON=(function(){var m=monday(TODAY),wd=TODAY.getDay();return (wd===0||wd===6)?addDays(m,7):m})();
  var weekOf=function(d){return Math.min(14,Math.max(1,Math.floor(Math.round((monday(d)-SEM_START)/864e5)/7)+1))};
  var AWEEK=weekOf(AMON);
  var pdate=function(t){return new Date(+t.slice(0,4),+t.slice(5,7)-1,+t.slice(8,10))};
  var inWk=function(s){return !s.date||(s.date>=dstr(AMON)&&s.date<=dstr(addDays(AMON,6)))};
  var relDay=function(d){var n=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-TODAY)/864e5);
    if(n===0)return 'Bugün';if(n===1)return 'Yarın';if(n===-1)return 'Dün';return fDay.format(d)+', '+fShort.format(d)};
  var ROLE=null,PAGE=document.body.getAttribute('data-page'),AREA=document.body.getAttribute('data-area');
  /* çağrı oturumu ve ortak depolama (localStorage) */
  var LSK=function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  var SVK=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  var SES=LSK('cagri_oturum');
  var UID=SES&&SES.kullanici;
  var UKEY='cagri_panel_u_'+UID;
  var ME=((LSK('cagri_kullanicilar')||[]).filter(function(u){return u.kullanici===UID})[0])||SES||{};
  var MENAME=((ME.unvan?ME.unvan+' ':'')+(ME.ad||'')+' '+(ME.soyad||'')).trim()||UID||'';
  var SEED=null,hocaSet=false,HIDDEN=null; /* HIDDEN: eğitmenin göremediği (atanmamış derse ait) örnek ödev/materyaller; kayıtta korunur */
  var dstr=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
  /* eski çağrı ana sayfasındaki kısayol bağlantıları (ogrenci.html#qz gibi) yeni modüllere yönlenir */
  var ALIAS={s:{qz:'sinav',mt:'materyal',ct:'takvim',pf:'ogrenci',hf:'icerik',od:'odev',cd:'canli',bs:'basari',dy:'duyuru',gb:'ogrenci'},
             t:{ho:'hoca',dy:'duyuru',cd:'canli',od:'odev',qz:'sinav',mt:'materyal',gb:'hoca',hf:'icerik'}};
  var aliasOf=function(id){var m=ALIAS[ROLE==='t'?'t':'s'];return (id&&m[id])||id};
  
  /* ---------- DATA ---------- */
  var PROGS={bp:{n:'Bilgisayar Programcılığı',i:'Ön lisans · 4 yarıyıl'},wt:{n:'Web Tasarımı ve Kodlama',i:'Sertifika programı · 2 yarıyıl'},ib:{n:'İşletme',i:'Lisans tamamlama · 4 yarıyıl'}};
  var COURSES=[
  {id:'itt',code:'BİL101',name:'İnternet Tabanlı Teknolojiler I',p:['bp','wt'],kr:3,akts:5,hoca:'Dr. Öğr. Üyesi Ayşe Demir',tip:'Zorunlu',o:'İstemci-sunucu mimarisi, HTTP, HTML5, CSS3 ve temel JavaScript ile web sayfası geliştirme.'},
  {id:'alg',code:'BİL103',name:'Algoritma ve Programlama',p:['bp','wt'],kr:4,akts:6,hoca:'Öğr. Gör. Mehmet Kaya',tip:'Zorunlu',o:'Akış diyagramları, koşullar, döngüler, diziler ve fonksiyonlarla problem çözme.'},
  {id:'vt',code:'BİL105',name:'Veri Tabanı Yönetimi',p:['bp'],kr:3,akts:5,hoca:'Dr. Öğr. Üyesi Ayşe Demir',tip:'Zorunlu',o:'İlişkisel model, ER diyagramı, SQL sorguları ve normalizasyon.'},
  {id:'ag',code:'BİL107',name:'Bilgisayar Ağları',p:['bp'],kr:3,akts:4,hoca:'Dr. Öğr. Üyesi Can Öztürk',tip:'Zorunlu',o:'OSI ve TCP/IP katmanları, IP adresleme, yönlendirme ve ağ güvenliğine giriş.'},
  {id:'html',code:'WEB101',name:'HTML ve CSS Temelleri',p:['wt'],kr:3,akts:5,hoca:'Öğr. Gör. Selin Çelik',tip:'Zorunlu',o:'Anlamsal HTML, CSS seçicileri, kutu modeli, Flexbox ve Grid düzenleri.'},
  {id:'js',code:'WEB103',name:"JavaScript'e Giriş",p:['wt'],kr:3,akts:5,hoca:'Öğr. Gör. Selin Çelik',tip:'Zorunlu',o:'Değişkenler, fonksiyonlar, DOM ve olaylarla etkileşimli sayfalar.'},
  {id:'ui',code:'WEB105',name:'Kullanıcı Arayüzü Tasarımı',p:['wt'],kr:2,akts:4,hoca:'Öğr. Gör. Selin Çelik',tip:'Seçmeli',o:'Renk, tipografi, erişilebilirlik ve duyarlı arayüz tasarım ilkeleri.'},
  {id:'tdil',code:'TDL101',name:'Türk Dili I',p:['bp','wt','ib'],kr:2,akts:2,hoca:'Öğr. Gör. Hatice Polat',tip:'Ortak',o:'Yazım ve noktalama kuralları, anlatım bozuklukları, akademik yazı.'},
  {id:'ing',code:'YDL101',name:'İngilizce I',p:['bp','wt','ib'],kr:2,akts:2,hoca:'Öğr. Gör. Olivia Brandt',tip:'Ortak',o:'Temel dil bilgisi, günlük ve mesleki iletişim becerileri.'},
  {id:'isl',code:'İŞL101',name:'Genel İşletme',p:['ib'],kr:3,akts:5,hoca:'Dr. Öğr. Üyesi Murat Eren',tip:'Zorunlu',o:'İşletme türleri, yönetim işlevleri, pazarlama ve finansa genel bakış.'},
  {id:'muh',code:'İŞL103',name:'Muhasebe İlkeleri',p:['ib'],kr:3,akts:5,hoca:'Öğr. Gör. Pınar Güneş',tip:'Zorunlu',o:'Hesap planı, yevmiye kaydı, bilanço ve gelir tablosu.'},
  {id:'mat',code:'MAT101',name:'Matematik I',p:['ib','bp'],kr:3,akts:4,hoca:'Dr. Öğr. Üyesi Kerem Aksoy',tip:'Zorunlu',o:'Fonksiyonlar, limit, türev ve uygulamaları.'}];
  var C={};COURSES.forEach(function(c){C[c.id]=c});
  var MY=['itt','alg','vt','ag','tdil','ing'];
  var TCH=['itt','vt'];
  var PROG={itt:36,alg:44,vt:29,ag:22,tdil:50,ing:41};
  var COL={itt:0,alg:1,vt:2,ag:3,tdil:4,ing:5,html:1,js:2,ui:3,isl:4,muh:5,mat:0};
  var dot=function(id){return '<span class="dot" style="background:var(--c'+(COL[id]||0)+')"></span>'};
  var visCourses=function(){return ROLE==='t'?TCH:MY};
  
  var LIVE=[
  {d:0,t:'17:00',c:'alg',k:'Döngüler ve koşul yapıları'},
  {d:0,t:'18:30',c:'vt',k:'Varlık-ilişki modeli'},
  {d:0,t:'20:00',c:'itt',k:'Soru-cevap saati'},
  {d:1,t:'19:00',c:'ag',k:'OSI ve TCP/IP katmanları'},
  {d:1,t:'20:30',c:'ing',k:'Present Simple'},
  {d:2,t:'19:00',c:'itt',k:'CSS ile biçimlendirme'},
  {d:3,t:'19:00',c:'tdil',k:'Yazım kuralları'},
  {d:4,t:'18:00',c:'itt',k:'Uygulama saati: duyarlı menü'}];
  var liveList=function(){return ROLE==='t'?LIVE.filter(function(s){return TCH.indexOf(s.c)>=0}):LIVE.filter(function(s){return MY.indexOf(s.c)>=0})};
  var sessions=function(){var m=AMON,out=[];
    for(var w=0;w<2;w++)liveList().forEach(function(s){if((w===0&&s.cancel)||(w===1&&s.extra)||(w===0&&!inWk(s)))return;var d=addDays(m,s.d+7*w),p=s.t.split(':');d.setHours(+p[0],+p[1],0,0);out.push(Object.assign({at:d},s))});
    out.sort(function(a,b){return a.at-b.at});return out};
  
  var ODEV=[
  {id:1,c:'itt',t:'HTML ile kişisel tanıtım sayfası',d:-3,sub:true,puan:90,desc:'Kendini tanıtan tek sayfalık bir HTML belgesi hazırla. Başlık, liste ve görsel kullan.',att:'tanitim_sayfasi_yonerge.pdf',file:'tanitim.html'},
  {id:2,c:'itt',t:'CSS ile duyarlı menü tasarımı',d:2,sub:false,desc:'Telefon ve bilgisayar genişliğinde düzgün görünen yatay bir menü tasarla.',att:'menu_ornek.zip'},
  {id:3,c:'alg',t:'Akış diyagramı: not ortalaması hesabı',d:1,sub:false,desc:'Üç sınav notundan ortalama hesaplayan algoritmanın akış diyagramını çiz.',att:''},
  {id:4,c:'vt',t:'ER diyagramı çizimi (kütüphane sistemi)',d:5,sub:false,desc:'Üye, kitap ve ödünç alma varlıklarını içeren bir ER diyagramı hazırla.',att:'er_sablon.pdf'},
  {id:5,c:'ag',t:'OSI katmanları karşılaştırma tablosu',d:-1,sub:false,desc:'Yedi katmanı görev ve protokol örnekleriyle tabloda karşılaştır.',att:''},
  {id:6,c:'ing',t:'Writing: My Study Routine (150 words)',d:4,sub:false,desc:'Haftalık çalışma düzenini 150 sözcükle anlat.',att:''},
  {id:7,c:'tdil',t:'Kompozisyon: Uzaktan eğitim ve ben',d:-6,sub:true,puan:88,desc:'Uzaktan eğitim deneyimini bir sayfada anlat.',att:'',file:'kompozisyon.docx'}];
  
  var DUY=[
  {id:1,cat:'Sınav',t:'Ara sınav takvimi yayınlandı',d:-1,pin:true,read:false,b:'Güz dönemi ara sınavları 8. haftada çevrim içi yapılacak. Oturum günleri ve süreleri “Sınav ve quiz” bölümünde yer alıyor.'},
  {id:2,cat:'Ders',t:'İnternet Tabanlı Teknolojiler I canlı dersi 19:00’da',d:0,read:false,b:'Bu haftaki canlı ders 19:00’da başlayacak. Ders sunumu oturumdan sonra “Ders materyalleri” bölümüne eklenecek.'},
  {id:3,cat:'Teknik',t:'Cumartesi 02:00–04:00 arası planlı bakım',d:-2,read:false,b:'Bakım sırasında portal erişime kapalı olacak. Teslim tarihi bu saatlere denk gelen ödevler için ek süre tanımlanmıştır.'},
  {id:4,cat:'Ders',t:'Veri Tabanı Yönetimi: 4. hafta konuları yayında',d:-2,read:true,b:'Haftalık içerikler bölümünde SELECT sorgularına ait konu başlıkları açıldı.'},
  {id:5,cat:'Sınav',t:'İTT Quiz 2 açıldı',d:-1,read:true,b:'Quiz 3 sorudan oluşur ve 3 dakika sürer. Sonucunu bitirir bitirmez yüzde olarak görürsün.'},
  {id:6,cat:'Genel',t:'Bahar dönemi ön kayıtları ocak ayında başlıyor',d:-5,read:true,b:'Yeni öğrenciler için ön kayıt formu giriş sayfasında açık. Başvuru süresi 4–29 Ocak 2027 arasındadır.'},
  {id:7,cat:'Teknik',t:'Şifre yenileme adımları güncellendi',d:-8,read:true,b:'Şifreni kayıtlı e-posta adresine gelen bağlantıyla yenileyebilirsin.'}];
  
  var QUIZ_RES=[];
  var GR={itt:{o:90,k:93,clo:76},alg:{o:75,k:88,clo:71},vt:{o:80,k:90,clo:73},ag:{o:null,k:85,clo:68},tdil:{o:92,k:96,clo:80},ing:{o:85,k:92,clo:77}};
  /* ders ilerlemesi: haftalık içeriklerde işaretlenen konuların yüzdesi (Derslerim kutuları ve Genel ilerleme bu değeri kullanır) */
  var progOf=function(id){var tot=0,dn=0,sd=0;(TITLES[id]||[]).forEach(function(_,i){var w=i+1;((SUB[id]||[])[i]||'').split('|').filter(function(x){return x.trim()}).forEach(function(_,j){tot++;if(wDone[id+'-'+w+'-'+j])dn++;if(PUB[id+'-'+w]&&(w<WEEK||(w===WEEK&&j===0)))sd++})});
    if(!tot)return PROG[id]||0;var base=ORIG6.indexOf(id)>=0?PROG[id]:Math.round(sd/tot*100);return Math.max(0,Math.min(100,base+Math.round((dn-sd)/tot*100)))};
  var mean=function(a){a=a.filter(function(x){return x!=null});return a.length?Math.round(a.reduce(function(s,x){return s+x},0)/a.length):null};
  var quizOf=function(id){var q=QUIZ_RES.filter(function(r){return r.c===id});return {own:mean(q.map(function(r){return r.own})),cl:mean(q.map(function(r){return r.cl}))}};
  var courseAvg=function(id){var g=GR[id],q=quizOf(id);return {me:mean([q.own,g.o]),cl:mean([q.cl,g.clo])}};
  var STUDY=[4.5,6,7.5,5,8,3.5];
  
  var TITLES={
  itt:['İnternetin ve Web’in Tarihçesi','İstemci–Sunucu Mimarisi ve HTTP','HTML5 Temelleri','CSS ile Biçimlendirme','Duyarlı Tasarım ve Flexbox','Formlar ve Veri Girişi','Çoklu Ortam: Görsel, Ses, Video','Ara Sınav','JavaScript’e Giriş','DOM ile Sayfa Kontrolü','Olaylar ve Etkileşim','JSON ve Web Depolama','Web Güvenliği ve HTTPS','Dönem Projesi Sunumu'],
  alg:['Algoritma Kavramı ve Akış Diyagramı','Değişkenler ve Veri Türleri','Operatörler ve İfadeler','Koşul Yapıları','Döngüler','İç İçe Döngüler','Diziler','Ara Sınav','Fonksiyonlar','Metin İşleme','Arama Algoritmaları','Sıralama Algoritmaları','Dosya İşlemleri','Proje Sunumu'],
  vt:['Veri Tabanına Giriş','İlişkisel Model','Varlık–İlişki Diyagramı','SQL: SELECT','SQL: WHERE ve Sıralama','Birleştirme (JOIN)','Gruplama ve Toplama','Ara Sınav','Veri Ekleme, Güncelleme, Silme','Tablo Tasarımı','Normalizasyon','Görünümler ve İndeksler','Yedekleme ve Güvenlik','Proje Sunumu']};
  var EX='Ara sınav: 1–7. hafta konuları|Sınav süresi ve kuralları|Konu tekrarı',PJ='Proje sunum kuralları|Değerlendirme ölçütleri|Dönem değerlendirmesi';
  var SUB={
  itt:['İnternetin kısa tarihi|İnternet ile web arasındaki fark|Web’in bugünkü kullanım alanları','İstemci ve sunucu kavramları|HTTP istek ve yanıt döngüsü|URL ve alan adı yapısı','HTML belge yapısı|Başlık, paragraf ve liste etiketleri|Bağlantı ve görsel ekleme','CSS seçicileri|Renk, yazı tipi ve kutu modeli|Dış stil dosyası kullanımı','Duyarlı tasarım ilkeleri|Flexbox ile yerleşim|Medya sorguları','Form elemanları|Girdi doğrulama|Form verisinin sunucuya gönderilmesi','Görsel biçimleri ve optimizasyon|Ses ve video elemanları|Erişilebilirlik için alternatif metin',EX,'Değişkenler ve veri türleri|Koşullar ve döngüler|Fonksiyon tanımlama','DOM ağacı|Eleman seçme ve değiştirme|Dinamik içerik ekleme','Olay dinleyicileri|Tıklama ve klavye olayları|Form olaylarıyla çalışma','JSON veri biçimi|localStorage kullanımı|Basit bir liste uygulaması','HTTPS ve sertifikalar|Yaygın web güvenlik açıkları|Güvenli parola ve oturum yönetimi',PJ],
  alg:['Algoritma nedir|Akış diyagramı sembolleri|Basit bir algoritmanın çizimi','Değişken kavramı|Sayısal ve metinsel veri türleri|Atama ve giriş-çıkış','Aritmetik operatörler|Karşılaştırma ve mantıksal operatörler|İşlem önceliği','if ve else yapısı|İç içe koşullar|Çoklu seçim','for döngüsü|while döngüsü|Sayaç ve toplam hesabı','İç içe döngü mantığı|Desen çıktıları|Çarpım tablosu','Dizi tanımlama|Elemanlara erişim|Dizi üzerinde döngü',EX,'Fonksiyon tanımlama|Parametre ve dönüş değeri|Kapsam kavramı','Metin birleştirme ve bölme|Karakter işlemleri|Metin içinde arama','Doğrusal arama|İkili arama|Arama algoritmalarının karşılaştırılması','Kabarcık sıralaması|Seçmeli sıralama|Algoritma verimliliğine giriş','Dosya okuma ve yazma|Metin dosyalarıyla çalışma|Hata yönetimi',PJ],
  vt:['Veri ve veri tabanı kavramı|Dosya sistemi ile farkı|Veri tabanı yönetim sistemleri','Tablo, satır ve sütun|Birincil ve yabancı anahtar|İlişki türleri','Varlık ve nitelik|İlişki kardinalitesi|ER diyagramı çizimi','SELECT söz dizimi|Sütun seçimi ve takma adlar|DISTINCT kullanımı','WHERE ile filtreleme|ORDER BY ile sıralama|LIKE ve IN operatörleri','INNER JOIN|LEFT JOIN|Çoklu tablo sorguları','COUNT, SUM, AVG|GROUP BY|HAVING ile süzme',EX,'INSERT|UPDATE|DELETE','CREATE TABLE|Veri türleri ve kısıtlar|Tablo değiştirme','Birinci normal form|İkinci ve üçüncü normal form|Tasarım örneği','Görünüm (VIEW)|İndeks kavramı|Sorgu performansı','Yedekleme yöntemleri|Kullanıcı yetkileri|SQL enjeksiyonuna karşı önlemler',PJ]};
  /* ---------- Haftalık içerik verisi (katalog + haftalık içerikler + materyaller aynı kaynağı kullanır) ----------
     Her hafta: 'Hafta başlığı::konu 1|konu 2|konu 3'. Yönetim verisinde genel/boş kalmış dersler (tek konulu "n. hafta" gibi) bu içerikle doldurulur;
     eğitmen ya da yönetici elle düzenlemişse düzenlenen içeriğe dokunulmaz. */
  var EX2='Ara sınav: 1–6. hafta konuları|Sınav süresi ve kuralları|Konu tekrarı',GT='Genel tekrar|Örnek soru çözümü|Dönem değerlendirmesi';
  var CUR={
  ag:['Ağlara Giriş::Ağ nedir ve neden kullanılır|Ağ türleri (LAN, MAN, WAN)|Topolojiler ve ağ bileşenleri','Ağ Ortamları ve Cihazlar::Kablolu ve kablosuz ortamlar|Anahtar, yönlendirici ve erişim noktası|Kablolama ve bağlantı standartları','OSI Referans Modeli::Yedi katmanın görevleri|Veri kapsülleme|Katmanlar arası iletişim','TCP/IP Protokol Yığını::TCP/IP katmanları|OSI ile TCP/IP eşleştirmesi|TCP ve UDP farkı','IPv4 Adresleme::IPv4 adres yapısı ve sınıfları|Alt ağ maskesi|Özel ve genel adresler','Alt Ağ Hesabı::Ağı alt ağlara bölme|CIDR gösterimi|Alt ağ hesaplama alıştırmaları','IPv6, DHCP ve DNS::IPv6 adres yapısı|DHCP çalışma mantığı|Alan adı çözümleme (DNS)','Ara Sınav::'+EX,
   'Yönlendirme Temelleri::Yönlendirici mantığı|Yönlendirme tablosu|Statik yönlendirme','Dinamik Yönlendirme::RIP ve OSPF’ye giriş|En uygun yolun seçilmesi|Yönlendirme protokollerinin karşılaştırılması','Ethernet ve Anahtarlama::MAC adresi ve ARP|Anahtarlama mantığı|VLAN kavramı','Kablosuz Ağlar::Wi-Fi standartları|Kablosuz ağ güvenliği (WPA)|Erişim noktası kurulumu','Ağ Güvenliği::Güvenlik duvarı|Şifreleme ve VPN|Yaygın ağ saldırıları ve korunma','Proje Sunumu::'+PJ],
  tdil:['Dil ve Anlatım::Dilin özellikleri ve işlevleri|Dil ve kültür ilişkisi|Doğru ve etkili anlatımın ilkeleri','Yazım Kuralları::Büyük harflerin kullanımı|Birleşik sözcüklerin yazımı|Ek ve ekfiillerin yazımı','Noktalama İşaretleri::Nokta, virgül ve noktalı virgül|İki nokta, üç nokta ve tırnak işareti|Noktalama alıştırmaları','Ses Bilgisi::Ünlüler ve ünsüzler|Ses uyumları|Ses olayları','Sözcük Bilgisi::Kök ve ek ayrımı|Eş, zıt ve yakın anlam|Deyim ve atasözleri','Cümle Bilgisi::Cümlenin ögeleri|Cümle türleri|Cümlede anlam ve yapı','Anlatım Bozuklukları::Anlama dayalı bozukluklar|Yapıya dayalı bozukluklar|Bozuklukların düzeltilmesi','Ara Sınav::'+EX,
   'Paragraf Bilgisi::Ana düşünce ve yardımcı düşünceler|Paragrafın yapısı|Paragraf geliştirme yolları','Kompozisyon Yazma::Plan yapma|Giriş, gelişme ve sonuç|Anlatım biçimleri','Resmî Yazışmalar::Dilekçe yazımı|Rapor ve tutanak|E-posta yazışma kuralları','Akademik Yazı::Akademik dilin özellikleri|Kaynak gösterme|Özet ve rapor yazımı','Sözlü Anlatım::Etkili konuşma|Sunum yapma|Dinleme ve not tutma','Genel Tekrar::'+GT],
  ing:['Greetings and Introductions::Greeting people|Introducing yourself and others|The verb to be','Present Simple::Affirmative and negative sentences|Daily habits and facts|Adverbs of frequency','Present Continuous::Actions happening now|Present Simple vs. Continuous|Time expressions','Daily Routines::Telling the time|Routine vocabulary|Talking about your day','Questions and Answers::Wh- questions|Yes/no questions and short answers|Question words in conversation','Family, Home and Places::There is / there are|Prepositions of place|Describing your home','Food and Shopping::Countable and uncountable nouns|Some, any, much, many|Ordering food and shopping dialogues','Ara Sınav::'+EX,
   'Past Simple::Regular verbs|Irregular verbs|Talking about last weekend','Past Simple Questions::Did questions|Time expressions in the past|Short narratives','Future Plans::Going to|Will for predictions|Making plans and appointments','Workplace English::Job vocabulary|Phone and e-mail phrases|Making polite requests','Short Writing::Writing a short e-mail|Linking words|Editing your text','Genel Tekrar::'+GT],
  html:['HTML Belge Yapısı::Etiket, öznitelik ve belge iskeleti|Başlık, paragraf ve liste etiketleri|Bağlantı ve görsel ekleme','Anlamsal HTML ve Tablolar::header, main, section ve footer|Tablo oluşturma|Erişilebilir biçimlendirme','CSS Seçicileri::Etiket, sınıf ve kimlik seçicileri|Özgüllük ve öncelik|Renk ve yazı tipi özellikleri','Kutu Modeli::İç boşluk, kenarlık ve dış boşluk|Boyutlandırma (box-sizing)|Görüntüleme türleri','Flexbox ve Grid::Esnek kap ve ögeler|Izgara satır ve sütunları|Kart yerleşimi örneği','Duyarlı Tasarım::Medya sorguları|Esnek birimler (rem, %, vw)|Mobil öncelikli yaklaşım','Ara Sınav::'+EX2,'Proje Sunumu::'+PJ],
  js:['Değişkenler ve Veri Türleri::let ve const|Sayı, metin ve mantıksal türler|Tür dönüşümleri','Koşullar ve Döngüler::if – else ve switch|for ve while döngüleri|Karşılaştırma ve mantıksal operatörler','Fonksiyonlar::Fonksiyon tanımlama|Parametre ve dönüş değeri|Ok fonksiyonları','Diziler ve Nesneler::Dizi yöntemleri|Nesne ve özellikler|Dizi ve nesneyi birlikte kullanma','DOM Kontrolü::Eleman seçme|İçerik ve stil değiştirme|Yeni eleman oluşturma','Olaylar ve Mini Proje::Olay dinleyicileri|Tıklama, klavye ve form olayları|Yapılacaklar listesi uygulaması','Ara Sınav::'+EX2,'Proje Sunumu::'+PJ],
  ui:['Tasarım İlkeleri::Hizalama ve yakınlık|Tekrar ve karşıtlık|Görsel hiyerarşi','Renk Kullanımı::Renk çemberi ve palet seçimi|Kontrast kuralları|Renk ve anlam','Tipografi::Yazı tipi eşleştirme|Satır aralığı ve okunabilirlik|Başlık ve metin hiyerarşisi','Erişilebilirlik::Erişilebilirlik ilkeleri (WCAG)|Alternatif metin ve klavye kullanımı|Kontrast denetimi','Duyarlı Arayüz::Izgara sistemleri|Küçük ekrandan büyük ekrana tasarım|Dokunmatik hedef boyutları','Prototip ve Test::Kâğıt ve dijital taslak|Kullanılabilirlik testi|Geri bildirimle iyileştirme'],
  isl:['İşletme ve Ekonomi::İşletme kavramı ve amaçları|Ekonomik sistemler|İşletme ve çevre ilişkisi','İşletme Türleri::Şahıs işletmeleri|Ortaklıklar|Sermaye şirketleri','Yönetim İşlevleri::Planlama ve örgütleme|Yöneltme (yürütme)|Denetim','Örgüt Yapıları::Örgüt yapısı türleri|Organizasyon şemaları|Yetki ve sorumluluk','Üretim Yönetimi::Üretim süreci|Kalite kavramı|Stok yönetimi','Pazarlama Temelleri::Pazarlama karması (4P)|Hedef kitle ve pazar bölümleme|Ürün yaşam eğrisi','Satış ve Tutundurma::Fiyatlama|Dağıtım kanalları|Reklam ve satış geliştirme','Ara Sınav::'+EX,
   'Finansman::Kaynak türleri|Temel finansal göstergeler|Özkaynak ve borçlanma','İnsan Kaynakları::İşe alım ve seçme|Eğitim ve geliştirme|Performans değerlendirme','Muhasebeye Genel Bakış::Muhasebenin işletmedeki yeri|Bilanço ve gelir tablosu|Maliyet kavramı','Girişimcilik::Girişimci özellikleri|İş fikri ve iş planı|Küçük işletme kuruluşu','Güncel Konular::Dijital dönüşüm ve e-ticaret|Sürdürülebilirlik|Kurumsal sosyal sorumluluk','Proje Sunumu::'+PJ],
  muh:['Muhasebenin Temelleri::Muhasebenin tanımı ve amacı|Temel kavramlar ve ilkeler|Muhasebe dalları','Varlık, Borç ve Özkaynak::Varlık türleri|Kaynak türleri|Temel muhasebe denklemi','Hesap Planı::Hesap gruplarının numaralandırılması|Tek düzen hesap planı|Bilanço ve gelir tablosu hesapları','Borç–Alacak Mantığı::Hesapların borçlanması ve alacaklanması|T hesabı|İşlem analizi örnekleri','Yevmiye Kaydı::Yevmiye defteri|Kayıt kuralları|Basit işletme işlemleri','Defter-i Kebir::Yevmiyeden kebire aktarma|Hesap bakiyeleri|Mizan hazırlama','Mizan::Mizan türleri|Hataların bulunması|Düzeltme kayıtları','Ara Sınav::'+EX,
   'Kasa ve Banka İşlemleri::Kasa hesabı|Banka hesapları|Çek ve senet işlemleri','Ticari Mal İşlemleri::Alış ve satış kayıtları|İade ve iskontolar|Stok değerleme','Alacaklar ve Borçlar::Alıcılar ve satıcılar|Şüpheli alacaklar|Karşılıklar','Dönem Sonu İşlemleri::Envanter|Amortisman|Düzeltme kayıtları','Finansal Tablolar::Bilanço düzenleme|Gelir tablosu düzenleme|Tabloların yorumlanması','Genel Tekrar::'+GT],
  mat:['Sayılar ve Cebirsel İfadeler::Sayı kümeleri|Denklemler ve eşitsizlikler|Mutlak değer','Fonksiyon Kavramı::Tanım ve değer kümesi|Fonksiyon grafikleri|Bileşke ve ters fonksiyon','Temel Fonksiyon Türleri::Doğrusal ve ikinci derece fonksiyonlar|Üstel ve logaritmik fonksiyonlar|Trigonometrik fonksiyonlar','Limit Kavramı::Limitin tanımı|Soldan ve sağdan limit|Limit hesaplama kuralları','Limit Uygulamaları::Belirsizlikler|Sonsuzda limit|Limit alıştırmaları','Süreklilik::Sürekli fonksiyon tanımı|Süreksizlik türleri|Süreklilik uygulamaları','Türev Kavramı::Türev tanımı|Geometrik yorum|Türevlenebilirlik','Ara Sınav::'+EX,
   'Türev Kuralları::Toplam, çarpım ve bölüm kuralları|Zincir kuralı|Üstel ve logaritmik türevler','Türev Alma Teknikleri::Kapalı türev|Yüksek mertebeden türevler|Türev alma alıştırmaları','Türev Uygulamaları I::Artan ve azalan fonksiyonlar|Yerel ekstremum|Konkavlık','Türev Uygulamaları II::Maksimum–minimum problemleri|Eğri çizimi|L’Hôpital kuralı','Gerçek Hayat Problemleri::Değişim hızı problemleri|Maliyet ve kâr analizi|Optimizasyon örnekleri','Genel Tekrar::'+GT],
  wp:['Sunucu tarafı programlamaya giriş::İstemci–sunucu ve dinamik sayfa|Sunucu tarafı dil kurulumu|Basit bir dinamik sayfa','Form verisi ve doğrulama::GET ve POST istekleri|Sunucuda doğrulama|Hata mesajları ve güvenli işleme','Oturum ve çerez yönetimi::Oturum kavramı|Çerezler|Giriş–çıkış akışı','Veri tabanı bağlantısı::Veri tabanı sürücüsü ve bağlantı|Hazırlanmış sorgular|Sorgu sonuçlarını sayfaya basma','CRUD uygulaması::Kayıt ekleme ve listeleme|Güncelleme ve silme|Mini yönetim paneli','Güvenlik ve dağıtım::Yaygın açıklar (XSS, SQL enjeksiyonu)|Şifre saklama ve doğrulama|Sunucuya yayınlama','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  nyp:['Sınıf ve nesne kavramı::Nesne yönelimli düşünce|Sınıf tanımlama|Nesne oluşturma ve yapıcı metot','Kapsülleme::Erişim belirleyiciler|Getter ve setter|Veri gizleme örnekleri','Kalıtım::Alt sınıf ve üst sınıf|Metot ezme (override)|super kullanımı','Çok biçimlilik::Çok biçimlilik kavramı|Aşırı yükleme ve ezme|Dinamik bağlama','Arayüzler ve soyut sınıflar::Soyut sınıflar|Arayüz tanımlama|Arayüz ile soyut sınıf farkı','Tasarım örüntülerine giriş::Tasarım örüntüsü nedir|Singleton örüntüsü|Factory örüntüsü','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  isy:['İşletim sistemine giriş::İşletim sisteminin görevleri|İşletim sistemi türleri|Çekirdek ve sistem çağrıları','Süreç ve iş parçacığı::Süreç kavramı ve durumları|İş parçacığı (thread)|Süreçler arası iletişim','CPU zamanlama::FCFS ve SJF|Round Robin|Zamanlama ölçütleri','Bellek yönetimi::Sanal bellek|Sayfalama|Sayfa değiştirme algoritmaları','Dosya sistemleri::Dosya ve dizin yapısı|Erişim hakları|Disk yönetimi','Komut satırı ve kabuk::Temel kabuk komutları|Dosya işlemleri komutları|Basit kabuk betikleri','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  vtp:['İleri SQL sorguları::Alt sorgular|Birleşim ve küme işlemleri|Pencere işlevlerine giriş','Saklı yordamlar::Saklı yordam oluşturma|Parametre kullanımı|Yordam çağırma','Tetikleyiciler::Tetikleyici türleri|INSERT, UPDATE, DELETE tetikleyicileri|Denetim kaydı örneği','İşlem (transaction) yönetimi::COMMIT ve ROLLBACK|ACID özellikleri|Eşzamanlılık ve kilitler','Uygulamadan veri tabanı erişimi::Uygulama içinden bağlantı|Parametreli sorgular|Sonuç kümelerini işleme','Performans ve indeksleme::İndeks türleri|Sorgu planı okuma|Sorgu iyileştirme','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  ist:['Veri türleri ve betimsel ölçüler::Veri türleri ve ölçek düzeyleri|Ortalama, ortanca ve mod|Standart sapma ve varyans','Olasılık::Olasılık aksiyomları|Koşullu olasılık|Bayes teoremi','Rastgele değişkenler::Kesikli ve sürekli rastgele değişken|Beklenen değer|Binom dağılımı','Normal dağılım::Normal dağılımın özellikleri|Standart normal dağılım ve z puanı|Normal dağılım uygulamaları','Örnekleme::Örnekleme yöntemleri|Merkezi limit teoremi|Güven aralığı','Hipotez testleri::Hipotez kurma|t testi|p değeri yorumlama','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  ing3:['Past tenses::Past Simple and Past Continuous|Present Perfect|Narrating past events','Future forms::Will and going to|Present Continuous for plans|Making predictions','Conditionals::Zero and first conditional|Second conditional|If-clauses in real life','Business emails::Formal and informal tone|Useful phrases for e-mails|Writing a complete business e-mail','Reading for work::Skimming and scanning|Technical vocabulary|Summarizing a text','Short presentations::Structuring a presentation|Visual aids|Q&A practice','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  mob:['Mobil platformlara giriş::Mobil platformlar ve yaklaşımlar|Geliştirme ortamı kurulumu|İlk uygulama','Arayüz bileşenleri::Metin, düğme ve liste bileşenleri|Yerleşim düzenleri|Form girdileri','Gezinme ve yönlendirme::Ekranlar arası geçiş|Parametre aktarımı|Sekme ve menü gezinmesi','Yerel veri saklama::Yerel depolama seçenekleri|Anahtar–değer saklama|Basit yerel veri tabanı','API ile veri alma::REST API kavramı|Veri çekme ve JSON işleme|Yükleniyor ve hata durumları','Yayınlama süreci::Uygulama imzalama ve paketleme|Mağaza yayın adımları|Sürüm yönetimi','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  yz:['Yapay zekâ nedir::Yapay zekânın tarihi ve alanları|Makine öğrenmesi türleri|Günlük hayattan örnekler','Veri hazırlama::Veri toplama ve temizleme|Eksik veri ve aykırı değerler|Özellik seçimi ve ölçekleme','Denetimli öğrenme::Doğrusal regresyon|Sınıflandırma (kNN, karar ağacı)|Eğitim ve test kümesi','Denetimsiz öğrenme::Kümeleme (k-means)|Boyut indirgeme|Örüntü keşfi örnekleri','Model değerlendirme::Doğruluk, kesinlik ve duyarlılık|Karışıklık matrisi|Aşırı öğrenme','Etik ve sorumlu yapay zekâ::Önyargı ve adalet|Veri gizliliği|Sorumlu yapay zekâ ilkeleri','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  bgu:['Güvenlik temelleri::Gizlilik, bütünlük ve erişilebilirlik|Tehdit ve zafiyet kavramları|Saldırgan türleri','Şifreleme::Simetrik şifreleme|Asimetrik şifreleme|Özet (hash) fonksiyonları','Kimlik doğrulama::Parola güvenliği|Çok faktörlü kimlik doğrulama|Oturum yönetimi','Ağ ve uygulama güvenliği::Güvenlik duvarı ve saldırı tespiti|Yaygın web açıkları|Güvenli yazılım geliştirme','Risk yönetimi::Varlık ve risk analizi|Risk azaltma yöntemleri|Güvenlik politikaları','Olay müdahalesi::Olay tespiti|Müdahale adımları|Adli bilişime giriş','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  yaz:['Yazılım yaşam döngüsü::Yazılım süreç modelleri|Şelale ve artımlı model|Yaşam döngüsü aşamaları','Gereksinim analizi::İşlevsel ve işlevsel olmayan gereksinimler|Kullanıcı hikâyeleri|Gereksinim belgesi','Tasarım ve modelleme::UML’ye giriş|Kullanım durumu ve sınıf diyagramları|Mimari tasarım','Sürüm kontrolü::Git temel komutları|Dal (branch) ve birleştirme|İşbirliği ve çekme isteği','Test yöntemleri::Birim ve entegrasyon testi|Test senaryosu yazma|Test kapsamı','Çevik yöntemler::Scrum rolleri ve olayları|Ürün ve sprint listesi|Kanban','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  bit:['Konu seçimi ve planlama::Proje konusunun belirlenmesi|Kapsam ve hedefler|İş planı ve zaman çizelgesi','Gereksinimler::Kullanıcı ve sistem gereksinimleri|Kaynak taraması|Gereksinim belgesi hazırlama','Tasarım::Mimari ve veri modeli|Arayüz taslakları|Tasarım gözden geçirmesi','Geliştirme::Geliştirme sprintleri|Sürüm kontrolü kullanımı|İlerleme raporu','Test ve rapor::Test planı ve uygulama|Hata düzeltme|Proje raporu yazımı','Proje sunumu::Sunum hazırlama|Demo ve savunma|Değerlendirme ölçütleri','Ara Sınav::'+EX2,'Genel Tekrar::'+GT],
  kar:['Kariyer hedefleri::Güçlü yönler ve ilgi alanları|Kariyer yolları ve sektörler|Hedef belirleme ve eylem planı','Özgeçmiş hazırlama::Özgeçmiş yapısı|Etkili ön yazı|Profesyonel profil oluşturma','Mülakat teknikleri::Mülakat türleri|Sık sorulan sorular|Beden dili ve hazırlık','İş yaşamında iletişim::Yazılı ve sözlü iş iletişimi|Takım çalışması|Çatışma yönetimi','Meslek etiği::Etik ilkeler|Mesleki sorumluluk|Etik ikilem örnekleri','Girişimcilik::Girişimcilik kavramı|İş modeli|Kaynak ve destek programları','Ara Sınav::'+EX2,'Genel Tekrar::'+GT]};
  /* "Genel" sayılan hafta: boş, başlıkla aynı tek konu, "n. hafta" ya da eski örnek veri kalıbı */
  var GENW=function(t,s){s=(s||'').trim();return s===''||s===t||s===t+'|Konu özeti ve uygulama'||/^\d+\. hafta$/.test(s)};
  var GENT=/^(\d+\. hafta|Giriş ve genel bakış|Temel kavramlar|Uygulama [12]|Pekiştirme|Ara değerlendirme|Vize haftası|İleri konular [12]|Proje çalışması|Tekrar|Final haftası)$/;
  function icerikDuzelt(id){
    var cur=CUR[id];if(!cur)return;
    var T=TITLES[id]||[],S=SUB[id]||[],yeni=function(i,k){return cur[i].split('::')[k]};
    if(!T.length||T.every(function(t,i){return GENW(t,S[i])})){TITLES[id]=cur.map(function(_,i){return yeni(i,0)});SUB[id]=cur.map(function(_,i){return yeni(i,1)});return}
    /* kısmen düzenlenmiş ders: yalnızca hâlâ genel kalan haftalar doldurulur, düzenlenenler korunur */
    T.forEach(function(t,i){if(cur[i]&&GENW(t,S[i])){S[i]=yeni(i,1);if(GENT.test(t))T[i]=yeni(i,0)}});SUB[id]=S;TITLES[id]=T}
  
  var MAT=[];
  
  var QZ=[];
  
  var NAV={
  ogrenci:{t:'Öğrenci paneli',d:'Derslerin, ilerlemen ve yaklaşan işlerin.',i:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'},
  hoca:{t:'Eğitmen paneli',d:'Ödev, slayt ve duyuru paylaş; değerlendirme yap.',i:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>'},
  katalog:{t:'Program ve ders kataloğu',i:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8"/>'},
  icerik:{t:'Haftalık ders içerikleri',i:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'},
  materyal:{t:'Ders materyalleri',i:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>'},
  canli:{t:'Canlı ders takvimi',i:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>'},
  odev:{t:'Ödevler',i:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>'},
  sinav:{t:'Sınav ve quiz',i:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'},
  duyuru:{t:'Duyurular',i:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'},
  basari:{t:'Başarı durumum',i:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'},
  takvim:{t:'Çalışma takvimi',i:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'}};
  NAV.ajanda={t:'Dijital ajanda',i:'<rect x="6" y="3" width="14" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M10 8h6M10 12h6"/>'};
  NAV.og={t:'Öğrenciler',i:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.2.7 4 2.3 4 5.2"/>'};
  var NAV_S=['ogrenci','katalog','icerik','materyal','canli','odev','sinav','duyuru','basari','takvim','ajanda'];
  var NAV_T=['hoca','katalog','icerik','materyal','canli','odev','sinav','duyuru','og'];
  var ico=function(id){return '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+NAV[id].i+'</svg>'};
  
  /* ---------- helpers ---------- */
  var head=function(t,lead){return '<header><h1>'+t+'</h1>'+(lead?'<p class="lead">'+lead+'</p>':'')+'</header>'};
  var chips=function(list,cur,act){return list.map(function(x){return '<button class="chip" data-act="'+act+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>'}).join('')};
  var tt;var toast=function(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},3000)};
  var unread=function(){return DUY.filter(function(x){return !isRead(x)}).length};
  var updBadge=function(){var b=$('#bd-duyuru');if(b)b.textContent=ROLE==='s'&&unread()?unread():''};
  var ring=function(p){return '<svg viewBox="0 0 44 44" width="96" height="96" role="img" aria-label="Genel ilerleme yüzde '+p+'"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--surface-2)" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="var(--teal)" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(p/100*113.1).toFixed(1)+' 113.1" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)" font-family="var(--display)">%'+p+'</text></svg>'};
  var odevState=function(o){if(o.sub)return o.puan!=null?{p:'good',t:'Notlandı: '+o.puan}:{p:'info',t:'Teslim edildi'};
    if(o.d<0)return {p:'bad',t:'Gecikti'};return {p:'warn',t:o.d===0?'Bugün son gün':o.d+' gün kaldı'}};
  /* Ödevler tablosundaki durum etiketleri: tamamlandı = turuncu, devam ediyor = yeşil, geç kalındı = kırmızı */
  var odevLbl=function(o){if(o.sub)return {p:'orange',t:'tamamlandı'};if(o.d<0)return {p:'bad',t:'geç kalındı'};return {p:'good',t:'devam ediyor'}};
  var dueDate=function(o){return fShort.format(addDays(TODAY,o.d))};
  function vbars(data,max,ticks,unit){
    return '<div class="vbars" role="img" aria-label="Sütun grafik">'+ticks.map(function(t){return '<div class="ax" style="bottom:'+(t/max*100)+'%"><span>'+t+'</span></div>'}).join('')+
    data.map(function(d){return '<div class="col"><b>'+d.v+(unit||'')+'</b><i class="'+(d.cur?'cur':'')+'" style="height:'+(d.v/max*88)+'%"></i></div>'}).join('')+'</div>'+
    '<div class="vlab">'+data.map(function(d){return '<span>'+d.l+'</span>'}).join('')+'</div>';
  }
  
  /* ---------- yönlendirme ve durum (çok sayfalı) ---------- */
  var R={};
  var SKEY='cagri_panel_v1';
  function sharedObj(){return {COURSES:COURSES,TCH:TCH,TEACH:TEACH,COL:COL,TITLES:TITLES,SUB:SUB,LIVE:LIVE,ODEV:HIDDEN?ODEV.concat(HIDDEN.ODEV):ODEV,DUY:DUY,MAT:HIDDEN?MAT.concat(HIDDEN.MAT):MAT,QUEUE:QUEUE,PUB:PUB,PEND:PEND,hocaSet:hocaSet,seed:SEED}}
  function userObj(){return {wDone:wDone,REM:REM,QUIZ_RES:QUIZ_RES,DREAD:DREAD,PSEEN:PSEEN}}
  function saveState(){if(!UID)return;SVK(SKEY,sharedObj());SVK(UKEY,userObj())}
  function loadState(){
    var o=LSK(SKEY),u=LSK(UKEY),today=dstr(TODAY);
    if(o){
      if(o.COURSES){COURSES=o.COURSES;C={};COURSES.forEach(function(c){C[c.id]=c})}
      if(o.TCH)TCH=o.TCH; if(o.TEACH)TEACH=o.TEACH; if(o.COL)COL=o.COL;
      if(o.TITLES)TITLES=o.TITLES; if(o.SUB)SUB=o.SUB; if(o.LIVE)LIVE=o.LIVE;
      if(o.ODEV)ODEV=o.ODEV; if(o.DUY)DUY=o.DUY; if(o.MAT)MAT=o.MAT;
      if(o.QUEUE)QUEUE=o.QUEUE; if(o.PUB)PUB=o.PUB; if(o.SUBS)SUBS=o.SUBS;
      if(o.PEND)PEND=o.PEND; hocaSet=!!o.hocaSet; SEED=o.seed||today;
    }else SEED=today;
    /* teslimler (SUBS) ayrı anahtarda tutulur; eski kayıtlarda panel durumu içindeydi → bir kez taşınır */
    var sb=LSK(SUBK);if(sb&&typeof sb==='object')SUBS=sb;else if(o&&o.SUBS){SUBS=o.SUBS;SVK(SUBK,SUBS)}
    if(u){ if(u.wDone)wDone=u.wDone; if(u.REM)REM=u.REM; if(u.QUIZ_RES)QUIZ_RES=u.QUIZ_RES; if(u.DREAD)DREAD=u.DREAD; if(u.PSEEN)PSEEN=u.PSEEN }
    /* örnek verideki "3 gün kaldı / 2 gün önce" gibi göreli günler, gün geçtikçe kayar */
    var el=Math.round((TODAY-new Date(+SEED.slice(0,4),+SEED.slice(5,7)-1,+SEED.slice(8,10)))/864e5);
    if(el>0){ODEV.forEach(function(x){x.d-=el});DUY.forEach(function(x){x.d-=el});MAT.forEach(function(x){x.ago+=el})}
    SEED=today;
    liveMerge();slaytMerge();sinavMerge();
  }
  /* ---------- Eğitmen → öğrenci senkronizasyonu: canlı dersler ve paylaşılan slaytlar kendi depolama anahtarlarında tutulur ----------
     Yazma: oku-değiştir-yaz (başka sekmenin eklediği kayıt ezilmez). Okuma: loadState (açılış + storage olayı) kayıtları LIVE/MAT'a işler. */
  var EXTK='cagri_canli_ekstra',SLK='cagri_slaytlar';
  function extSave(s){if(!s||!s.ext)return;var cur=LSK(EXTK);if(!Array.isArray(cur))cur=[];
    var e={id:s.ext,c:s.c,d:s.d,t:s.t,k:s.k,date:s.date,cancel:!!s.cancel},f=false;
    cur=cur.map(function(x){if(x&&x.id===s.ext){f=true;return e}return x});if(!f)cur.push(e);SVK(EXTK,cur)}
  function liveMerge(){var arr=LSK(EXTK);if(!Array.isArray(arr))return;var lim=dstr(AMON),ids={};
    arr.forEach(function(x){if(!x||!x.id||!x.date||x.date<lim)return;ids[x.id]=1;
      var s=null;LIVE.forEach(function(l){if(l.ext===x.id)s=l});
      if(s){s.c=x.c;s.d=x.d;s.t=x.t;s.k=x.k;s.date=x.date;s.cancel=!!x.cancel}
      else LIVE.push({d:x.d,t:x.t,c:x.c,k:x.k,extra:true,ext:x.id,date:x.date,cancel:!!x.cancel})});
    for(var i=LIVE.length-1;i>=0;i--)if(LIVE[i].ext&&!ids[LIVE[i].ext])LIVE.splice(i,1)}
  function slaytSave(m){var cur=LSK(SLK);if(!Array.isArray(cur))cur=[];
    cur=cur.filter(function(x){return x&&x.sid!==m.sid});
    cur.push({sid:m.sid,t:m.t,c:m.c,w:m.w,f:m.f,n:m.n,by:m.by,key:m.key,ses:m.ses,date:dstr(TODAY)});SVK(SLK,cur)}
  function slaytMerge(){var arr=LSK(SLK);if(!Array.isArray(arr))return;
    arr.forEach(function(x){if(!x||!x.sid||!x.date)return;
      var ago=Math.max(0,Math.round((TODAY-pdate(x.date))/864e5)),m=null;
      MAT.forEach(function(y){if(y.sid===x.sid)m=y});
      if(m){m.ago=ago;m.t=x.t;m.c=x.c;m.w=x.w;m.f=x.f;m.key=x.key;m.ses=x.ses;if(x.by)m.by=x.by}
      else MAT.push({sid:x.sid,t:x.t,c:x.c,w:x.w,ago:ago,f:x.f,n:x.n,fresh:true,by:x.by,key:x.key,ses:x.ses})})}
  var SUBS={},DREAD={},PSEEN=[];
  /* ---------- ödev teslim dosyaları: üst veri (SUBS → localStorage), dosya içeriği (IndexedDB) ---------- */
  var SUBK='cagri_panel_subs',FDB='cagri_dosyalar',MAXF=25*1024*1024;
  /* Eşzamanlı sekmelerde bayat veri yazılmasın diye: önce depodan taze oku, değişikliği uygula, geri yaz */
  function subsMut(fn){var cur=LSK(SUBK);if(!cur||typeof cur!=='object')cur=SUBS||{};fn(cur);
    try{localStorage.setItem(SUBK,JSON.stringify(cur))}catch(e){return false}SUBS=cur;return true}
  function idbOpen(){return new Promise(function(res,rej){try{var r=indexedDB.open(FDB,1);r.onupgradeneeded=function(){r.result.createObjectStore('f')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}catch(e){rej(e)}})}
  function idbRun(mode,fn){return idbOpen().then(function(d){return new Promise(function(res,rej){var tx=d.transaction('f',mode),rq=fn(tx.objectStore('f'));
    tx.oncomplete=function(){d.close();res(rq&&rq.result)};tx.onerror=tx.onabort=function(){d.close();rej(tx.error)}})})}
  var fPut=function(id,v){return idbRun('readwrite',function(st){return st.put(v,id)})};
  var fGet=function(id){return idbRun('readonly',function(st){return st.get(id)})};
  var fDel=function(id){return idbRun('readwrite',function(st){return st.delete(id)}).catch(function(){})};
  var VIEWABLE=/^(application\/pdf|image\/(png|jpe?g|gif|webp|bmp)|text\/plain)$/;
  /* Dosya Aç: PDF / görsel / düz metin yeni sekmede açılır; diğer türler (HTML dahil — güvenlik için) indirilir */
  function openFile(fid,name,type){
    var view=VIEWABLE.test(type||''),w=null;
    if(view){try{w=window.open('','_blank')}catch(e){w=null}}
    fGet(fid).then(function(r){
      if(!r||!r.buf){if(w)w.close();toast('Dosya bulunamadı; öğrenci dosyayı yeniden yüklemeli');return}
      var url=URL.createObjectURL(new Blob([r.buf],{type:view?r.type:'application/octet-stream'}));
      if(view&&w){w.location.href=url}
      else{var a=document.createElement('a');a.href=url;a.download=name||r.name||'dosya';document.body.appendChild(a);a.click();a.remove();toast('Dosya indirildi: '+(name||r.name||''))}
      setTimeout(function(){URL.revokeObjectURL(url)},300000)
    }).catch(function(){if(w)w.close();toast('Dosya açılamadı')})}
  /* ---------- Eğitmen → Yönetim köprüsü ----------
     Eğitmen panelinde yayımlanan içerik (slayt/materyal, ödev) paylaşım anının tarih-saatiyle yönetim verisine (cagri_materyaller / cagri_odevler)
     "bekliyor" durumunda yazılır; Yönetici Paneli > İçerik yönetimi listesinde Görüntüle / Onayla ile görünür. Dosya içeriği IndexedDB'de (cagri_dosyalar) tutulur. */
  function dosyaTur(f){var m=/\.([A-Za-z0-9]{1,6})$/.exec(f.name||'');return m?m[1].toUpperCase():'Dosya'}
  function dosyaBoyut(n){return n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB'}
  function yonetimeGonder(tablo,rec,dosya){
    if(!window.YD||!YD.DB||!SES||!SES.egitmenId)return;
    var an=new Date().toISOString();
    var yaz=function(d){try{YD.DB.ekle(tablo,Object.assign({ekleyen:SES.egitmenId,durum:'bekliyor',kaynak:'egitmen-paneli',olusturma:an},rec,d?{dosya:d,tur:d.tur,boyut:d.boyut}:{}))}catch(e){}};
    if(!dosya){yaz(null);return}
    var meta={ad:dosya.name,tur:dosyaTur(dosya),mime:dosya.type||'',boyut:dosyaBoyut(dosya.size),fid:''};
    if(dosya.size>MAXF){yaz(meta);return}
    var fid='ic_'+Date.now()+'_'+Math.floor(Math.random()*1e5);
    dosya.arrayBuffer().then(function(buf){return fPut(fid,{buf:buf,type:dosya.type||'',name:dosya.name})}).then(function(){meta.fid=fid;yaz(meta)},function(){yaz(meta)})}
  function teslimEt(o,f){
    var nm=((ME.ad||'')+' '+(ME.soyad||'')).trim(),fid=UID+'_'+o.id+'_'+Date.now(),now=new Date();
    f.arrayBuffer().then(function(buf){return fPut(fid,{buf:buf,type:f.type||'',name:f.name})}).then(function(){
      var dup=false,ok=subsMut(function(S){S[UID]=S[UID]||{};if(S[UID][o.id]){dup=true;return}
        S[UID][o.id]={file:f.name,fid:fid,ft:f.type||'',fs:f.size,at:now.toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),ts:now.getTime(),puan:null,n:nm,t:o.t,c:o.c}});
      if(dup){fDel(fid);toast('Bu ödev zaten teslim edilmiş');return}
      if(!ok){fDel(fid);toast('Teslim kaydedilemedi: depolama alanı dolu');return}
      var tl=LSK('cagri_teslim')||[];tl.unshift({k:UID,ad:nm,odev:o.t,oid:o.id,dosya:f.name,fid:fid,tarih:now.toLocaleDateString('tr-TR'),not:null});SVK('cagri_teslim',tl);
      saveState();R.odev();toast('Ödevin teslim edildi')
    }).catch(function(){toast('Dosya kaydedilemedi; tekrar dene')})}
  var isRead=function(x){return x.id in DREAD?DREAD[x.id]:x.read};
  var odevOf=function(o){var s=(SUBS[UID]||{})[o.id];return s?Object.assign({},o,{sub:true,file:s.file,puan:s.puan}):o};
  var ODEVS=function(){var l=ODEV.map(odevOf);return ROLE==='s'?l.filter(function(o){return MY.indexOf(o.c)>=0}):l};
  var queueAll=function(){var out=QUEUE.map(function(q,i){return {n:q.n,t:q.t,at:q.at,src:'q',i:i}});
    Object.keys(SUBS).forEach(function(u){Object.keys(SUBS[u]).forEach(function(id){var s=SUBS[u][id];
      if(s.puan==null){var od=ODEV.filter(function(x){return String(x.id)===id})[0];out.unshift({n:s.n||u,t:od?od.t:(s.t||'Ödev'),at:s.at||'Az önce',src:'s',u:u,id:id,file:s.file,fid:s.fid,ft:s.ft})}})});
    return out};
  function showPend(){PEND.forEach(function(n){if(PSEEN.indexOf(n.id)<0){PSEEN.push(n.id);notify(n.title,n.body)}})}
  function buildNav(){var ids=ROLE==='t'?NAV_T:NAV_S;
    $('#nav').innerHTML=ids.map(function(id){return '<li><a href="#'+id+'" data-nav="'+id+'"'+(id===PAGE?' aria-current="page"':'')+'>'+ico(id)+'<span>'+NAV[id].t+'</span>'+(id==='duyuru'?'<span class="badge" id="bd-duyuru"></span>':'')+(id==='odev'&&ROLE==='t'?'<span class="badge" id="bd-odev">'+(queueAll().length||'')+'</span>':'')+'</a></li>'}).join('')}
  /* Tek sayfa içinde modül değiştirme (sayfa yenilenmez) */
  function show(id,noHash){
    id=aliasOf(id);
    var ids=ROLE==='t'?NAV_T:NAV_S;if(ids.indexOf(id)<0)id=ids[0];
    if(PAGE==='sinav'&&id!=='sinav'){clearInterval(Q.iv);Q.on=false}
    PAGE=id;
    $$('.view').forEach(function(v){if(v.id==='v-'+id){v.hidden=false}else{v.hidden=true;v.innerHTML=''}});
    buildNav();R[id]();updBadge();
    document.title=NAV[id].t+' \u00b7 çağrı';
    if(!noHash&&location.hash!=='#'+id)location.hash=id;
    try{window.scrollTo(0,0)}catch(e){}
    try{var cb=$('.nav [aria-current="page"]');if(cb&&window.innerWidth<=900)cb.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}
    saveState();
  }
  function go(id){show(id)}
  function leave(){clearInterval(Q.iv);Q.on=false;saveState();try{localStorage.removeItem('cagri_oturum')}catch(e){}location.href='index.html'}
  /* ---------- Katalog ---------- */
  var kProg='all',kQ='',kOpen=null,kInit=false;
  var TOP={
  ag:[['Ağlara giriş','Ağ türleri, topolojiler ve temel kavramlar.'],['OSI modeli','Yedi katmanın görevleri ve verinin katmanlar arasındaki yolu.'],['TCP/IP','Protokol yığını ve OSI ile eşleştirmesi.'],['IP adresleme','IPv4 adresleri, alt ağ maskesi ve alt ağ hesabı.'],['Yönlendirme','Yönlendirici mantığı ve en uygun yolun seçilmesi.'],['Ağ güvenliği','Güvenlik duvarı, şifreleme ve temel koruma yöntemleri.']],
  html:[['Anlamsal HTML','Başlık, bölüm ve liste etiketleriyle doğru yapı kurma.'],['CSS seçicileri','Etiket, sınıf ve kimlik seçicileri ile öncelik kuralları.'],['Kutu modeli','İç boşluk, kenarlık ve dış boşluğun hesabı.'],['Flexbox','Tek eksenli esnek yerleşim düzenleri.'],['CSS Grid','İki boyutlu ızgara yerleşimleri.'],['Duyarlı sayfa','Medya sorguları ile farklı ekranlara uyum.']],
  js:[['Değişkenler','let, const ve temel veri türleri.'],['Koşullar ve döngüler','if, switch, for ve while yapıları.'],['Fonksiyonlar','Tanımlama, parametre ve dönüş değeri.'],['DOM','Sayfadaki elemanları seçme ve değiştirme.'],['Olaylar','Tıklama ve klavye olaylarına tepki verme.'],['Mini proje','Yapılacaklar listesi uygulaması geliştirme.']],
  ui:[['Tasarım ilkeleri','Hizalama, yakınlık, tekrar ve karşıtlık.'],['Renk kullanımı','Palet seçimi ve kontrast kuralları.'],['Tipografi','Yazı tipi eşleştirme ve okunabilirlik.'],['Erişilebilirlik','Herkesin kullanabildiği arayüz için temel ölçütler.'],['Duyarlı arayüz','Küçük ekranlardan büyük ekranlara tasarım.'],['Prototip','Tasarımı kâğıt ve dijital taslakla sınama.']],
  tdil:[['Dil ve anlatım','Dilin özellikleri ve doğru anlatımın ilkeleri.'],['Yazım kuralları','Büyük harf, birleşik sözcükler ve ek yazımı.'],['Noktalama','Virgül, noktalı virgül ve tırnak işareti kullanımı.'],['Anlatım bozuklukları','Anlam ve yapı bakımından yaygın hatalar.'],['Paragraf yazımı','Ana düşünce, destekleyici cümleler ve geçiş.'],['Akademik yazı','Kaynak gösterme ve rapor düzeni.']],
  ing:[['Greetings','Selamlaşma ve kendini tanıtma kalıpları.'],['Present Simple','Düzenli eylemler ve genel doğrular.'],['Present Continuous','Şu anda olan eylemler.'],['Daily routines','Günlük işleri anlatma sözcükleri.'],['Questions','Soru kalıpları ve kısa cevaplar.'],['Short writing','Kısa metin ve e-posta yazma.']],
  isl:[['İşletme türleri','Şahıs, ortaklık ve sermaye şirketleri.'],['Yönetim işlevleri','Planlama, örgütleme, yürütme ve denetim.'],['Üretim','Üretim süreci ve kalite kavramı.'],['Pazarlama','Pazarlama karması ve hedef kitle.'],['Finansman','Kaynak türleri ve temel finansal göstergeler.'],['İnsan kaynakları','İşe alım, eğitim ve performans.']],
  muh:[['Muhasebenin temelleri','Tanım, amaç ve temel kavramlar.'],['Hesap planı','Hesap grupları ve numaralandırma.'],['Yevmiye kaydı','Borç-alacak mantığı ve kayıt örnekleri.'],['Defter-i kebir','Kayıtların hesaplara aktarılması.'],['Bilanço','Varlık ve kaynakların düzenlenmesi.'],['Gelir tablosu','Gelir ve gider kalemlerinin sunumu.']],
  mat:[['Fonksiyonlar','Tanım, grafik ve temel fonksiyon türleri.'],['Limit','Limit kavramı ve hesaplama kuralları.'],['Süreklilik','Sürekli fonksiyonlar ve özellikleri.'],['Türev','Türev tanımı ve temel kurallar.'],['Türev uygulamaları','Artan-azalan fonksiyonlar ve ekstremum.'],['Problemler','Gerçek hayat problemlerinde türev kullanımı.']]};
  var topicsOf=function(id){
    if(TITLES[id])return TITLES[id].map(function(t,i){return {h:(i+1)+'. hafta',t:t,d:SUB[id][i].split('|').join(' · ')}});
    return (TOP[id]||[]).map(function(x,i){return {h:(i+1)+'. konu',t:x[0],d:x[1]}});
  };
  var catCourses=function(){var ids=ROLE==='t'?TCH:MY;return COURSES.filter(function(c){return ids.indexOf(c.id)>=0})};
  var catProgs=function(){return Object.keys(PROGS).filter(function(k){return catCourses().some(function(c){return c.p.indexOf(k)>=0})})};
  R.katalog=function(){
    if(kProg!=='all'&&catProgs().indexOf(kProg)<0)kProg='all';
    if(kOpen&&!catCourses().some(function(c){return c.id===kOpen}))kOpen=null;
    if(!kInit&&!kOpen&&catCourses().length){kOpen=catCourses()[0].id;kInit=true}
    $('#v-katalog').innerHTML=head('Program ve ders kataloğu')+
    '<div class="field" style="max-width:420px;margin-bottom:16px"><label for="k-q">Ders ara</label><input id="k-q" type="search" placeholder="Ders adı, kod veya öğretim elemanı"></div>'+
    '<div id="k-det"></div><h2 style="margin:0 0 12px">Sınıfımıza Atanan Dersler</h2><div class="grid g3" id="k-res"></div>';
    $('#k-q').value=kQ;updKat();
  };
  function updKat(){
    var q=kQ.toLowerCase(),list=catCourses().filter(function(c){return !q||(c.name+' '+c.code+' '+c.hoca).toLowerCase().indexOf(q)>=0});
    $('#k-res').innerHTML=list.length?list.map(function(c){return '<button class="card kcard" data-act="kopen" data-v="'+c.id+'" aria-pressed="'+(kOpen===c.id)+'"><span class="row" style="justify-content:space-between;width:100%"><span class="muted" style="font-weight:600">'+c.code+'</span><span class="pill '+(c.tip==='Zorunlu'?'info':'mute')+'">'+c.tip+'</span></span><b class="kt">'+c.name+'</b><span class="muted" style="font-size:14.5px;flex:1">'+c.o+'</span><span class="row" style="font-size:14px"><span><b>'+c.kr+'</b> kredi</span><span><b>'+c.akts+'</b> AKTS</span></span><span class="muted" style="font-size:13.5px">'+c.hoca+'</span></button>'}).join(''):'<p class="muted">Aramanla eşleşen ders yok. Başka bir sözcük dene.</p>';
    var c=kOpen&&C[kOpen];
    $('#k-det').innerHTML=c?'<div class="kdet"><h3 style="margin-top:0">Hafta Hafta İşlenecek Konular</h3><ul class="kd-list">'+topicsOf(c.id).map(function(x){return '<li><div><b>'+esc(x.t)+'</b><span>'+esc(x.d)+'</span></div><em>'+x.h+'</em></li>'}).join('')+'</ul><h3>Kısa Bilgisi</h3><p class="muted" style="margin:6px 0 16px">'+esc(c.o)+'</p></div>':'';
  }
  
  /* ---------- Öğrenci paneli ---------- */
  R.ogrenci=function(){
    var avg=MY.length?Math.round(MY.reduce(function(s,c){return s+progOf(c)},0)/MY.length):0;
    var nx=sessions().filter(function(s){return s.at>=NOW})[0];
    var due=ODEVS().filter(function(o){return !o.sub}).sort(function(a,b){return a.d-b.d}).slice(0,4);
    var news=DUY.filter(function(a){return !isRead(a)}).slice(0,3);
    $('#v-ogrenci').innerHTML=head('Merhaba '+esc(ME.ad||''),'Güz dönemi, '+WEEK+'. hafta. Bugün için öne çıkanlar aşağıda.')+
    '<div class="grid g3"><div class="card" style="display:flex;gap:16px;align-items:center">'+ring(avg)+'<div><h3>Genel ilerleme</h3><p class="muted" style="font-size:14.5px">'+MY.length+' dersin ortalaması</p></div></div>'+
    '<div class="card"><p class="eyebrow">Sıradaki canlı ders</p>'+(nx?'<h3 style="margin:6px 0 2px">'+C[nx.c].name+'</h3><p class="muted">'+relDay(nx.at)+' · '+nx.t+'</p><p style="font-size:14.5px;margin-top:6px">'+nx.k+'</p>':'<h3 style="margin:6px 0 2px">Yaklaşan ders yok</h3>')+'</div>'+
    '<div class="card"><p class="eyebrow">Okunmamış duyuru</p><h3 style="margin:6px 0 2px">'+unread()+' yeni duyuru</h3><button class="btn ghost sm" style="margin-top:8px" data-go="duyuru">Duyurulara git</button></div></div>'+
    '<div class="sec"><h2>Derslerim</h2>'+(MY.length?'<div class="grid g3">'+MY.map(function(id){var c=C[id],pr=progOf(id);return '<button class="mod" data-go="icerik" data-course="'+id+'" style="gap:10px;width:100%"><span>'+dot(id)+'<b>'+c.name+'</b></span><span style="width:100%;display:block"><span class="bar" style="display:block"><i style="width:'+pr+'%;display:block"></i></span></span><span>İlerleme %'+pr+' · '+c.hoca+'</span></button>'}).join('')+'</div>':'<p class="muted">Sınıfına henüz ders atanmamış. Dersler, yönetim tarafından sınıfına göre otomatik atanır.</p>')+'</div>'+
    '<div class="sec grid g2"><div class="card"><h2>Yaklaşan teslimler</h2><ul class="list">'+due.map(function(o){var s=odevState(o);return '<li><span>'+dot(o.c)+esc(o.t)+(o.fresh?' <span class="pill acc">Yeni</span>':'')+'</span><span class="pill '+s.p+'">'+s.t+'</span></li>'}).join('')+'</ul><button class="btn ghost sm" style="margin-top:10px" data-go="odev">Tüm ödevler</button></div>'+
    '<div class="card"><h2>Yeni duyurular</h2>'+(news.length?'<ul class="list">'+news.map(function(a){return '<li><span><span class="pill info">'+a.cat+'</span> '+esc(a.t)+'</span></li>'}).join('')+'</ul>':'<p class="muted">Okunmamış duyurun yok.</p>')+'</div></div>';
  };
  
  /* ---------- Eğitmen paneli ---------- */
  var QUEUE=[
  {n:'Burak Şahin',t:'CSS ile duyarlı menü tasarımı',at:'2 saat önce'},
  {n:'Selin Çelik',t:'CSS ile duyarlı menü tasarımı',at:'5 saat önce'},
  {n:'Emre Aydın',t:'ER diyagramı çizimi (kütüphane sistemi)',at:'dün'},
  {n:'Deniz Koç',t:'HTML ile kişisel tanıtım sayfası',at:'dün'},
  {n:'Elif Yılmaz',t:'HTML ile kişisel tanıtım sayfası',at:'2 gün önce'}];
  var TEACH=[{c:'itt',n:128,fill:57,avg:74},{c:'vt',n:96,fill:43,avg:72}];
  var ATT=[82,79,88,85,90,84];
  var pad2=function(n){return String(n).padStart(2,'0')};
  var iso=function(d){return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
  /* ---------- Eğitmen: Ana sayfa (yalnızca özet; her iş kendi menüsünde yapılır) ---------- */
  R.hoca=function(){
    var ses=sessions().filter(function(s){return s.at>=NOW}).slice(0,3),qn=queueAll().length,
        openOd=ODEV.filter(function(o){return o.d>=0&&C[o.c]}).length;
    var qa=[
      ['odev','Ödevler',qn+' ödev değerlendirme bekliyor · '+openOd+' açık ödev','grade'],
      ['canli','Canlı ders takvimi',ses[0]?'Sıradaki: '+C[ses[0].c].name+' · '+relDay(ses[0].at)+' '+ses[0].t:'Yaklaşan canlı ders yok',''],
      ['duyuru','Duyurular','Öğrencilere duyuru yayınla',''],
      ['materyal','Ders materyalleri','Canlı dersin slaytını paylaş',''],
      ['icerik','Haftalık ders içerikleri','Haftaları yaz ve yayınla',''],
      ['sinav','Sınav ve quiz','Sınav takvimi ve quizler','']];
    $('#v-hoca').innerHTML=head('Eğitmen paneli',esc(MENAME)+' · derslerinin ve bekleyen işlerin özeti.')+
    '<div class="card"><div class="stats"><div><b>224</b><span>Aktif öğrenci</span></div><div><b>%'+Math.round(ATT.reduce(function(a,b){return a+b},0)/ATT.length)+'</b><span>Canlı ders katılımı</span></div><div><b id="q-n">'+qn+'</b><span>Değerlendirme bekleyen ödev</span></div><div><b>7</b><span>Yeni öğrenci mesajı</span></div></div></div>'+
    '<div class="sec"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">Derslerim</h2><button class="btn sm ghost" data-act="tadd">'+(tAdd?'Vazgeç':'Yeni ders aç')+'</button></div>'+(tAdd?courseForm():'')+'<div class="card tw"><table><thead><tr><th>Ders</th><th class="num">Öğrenci</th><th>Yayınlanan hafta</th><th class="num">Sınıf ort.</th></tr></thead><tbody>'+(TEACH.length?TEACH.map(function(t){return '<tr><td>'+dot(t.c)+'<b>'+C[t.c].name+'</b><br><span class="muted" style="font-size:13.5px">'+C[t.c].code+'</span></td><td class="num">'+t.n+'</td><td style="min-width:150px"><div class="bar"><i style="width:'+(pubCount(t.c)/wTot(t.c)*100)+'%"></i></div><span class="muted" style="font-size:13px">'+pubCount(t.c)+' / '+wTot(t.c)+' hafta yayında</span></td><td class="num">'+(t.n?t.avg:'—')+'</td></tr>'}).join(''):'<tr><td colspan="4" class="muted">Sana atanmış yayında ders yok.</td></tr>')+'</tbody></table></div></div>'+
    '<div class="sec"><h2>Hızlı erişim</h2><div class="grid g3">'+qa.map(function(x){return '<button class="mod" data-go="'+x[0]+'"'+(x[3]?' data-otab="'+x[3]+'"':'')+' style="width:100%"><span style="display:flex;align-items:center;gap:8px;color:var(--ink)">'+ico(x[0])+'<b>'+x[1]+'</b></span><span>'+esc(x[2])+'</span></button>'}).join('')+'</div></div>'+
    '<div class="sec card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Yaklaşan canlı dersler</h2><button class="btn ghost sm" data-go="canli">Canlı ders takvimi</button></div>'+
    (ses.length?'<ul class="list">'+ses.map(function(s){return '<li><span>'+dot(s.c)+'<b>'+C[s.c].name+'</b><br><span class="muted" style="font-size:14px">'+esc(s.k)+'</span></span><span class="pill info">'+relDay(s.at)+' · '+s.t+'</span></li>'}).join('')+'</ul>':'<p class="muted">Yaklaşan canlı ders yok.</p>')+'</div>';
    updQueue();
  };

  /* ---------- Eğitmen: Ödevler (yayınlanan ödevler · değerlendirme bekleyenler · ödev yükle) ---------- */
  var tTab='list',tC='all',tOpen=null,tqOpen=null;
  var teslimOf=function(o){var out=[];Object.keys(SUBS).forEach(function(u){var x=SUBS[u]&&SUBS[u][o.id];if(x)out.push({n:x.n||u,file:x.file,at:x.at,puan:x.puan})});return out};
  function odevForm(){
    if(!TCH.length)return '<div class="card"><h2>Ödev yükle</h2><p class="muted">Sana atanmış yayında ders yok; ödev yayınlamak için önce bir ders atanmalı.</p></div>';
    var opts=TCH.filter(function(c){return C[c]}).map(function(c){return '<option value="'+c+'">'+esc(C[c].name)+'</option>'}).join('');
    return '<div class="card" style="max-width:640px"><h2>Ödev yükle</h2><form id="of" class="grid" style="gap:12px" novalidate>'+
     '<div class="field"><label for="o-c">Ders</label><select id="o-c">'+opts+'</select></div>'+
     '<div class="field"><label for="o-t">Ödev başlığı</label><input id="o-t" placeholder="Örn. JavaScript ile hesap makinesi"></div>'+
     '<div class="field"><label for="o-d">Son teslim tarihi</label><input id="o-d" type="date" value="'+iso(addDays(TODAY,7))+'" min="'+iso(TODAY)+'"></div>'+
     '<div class="field"><label for="o-b">Açıklama</label><textarea id="o-b" placeholder="Öğrenciler ne yapacak?"></textarea></div>'+
     '<div class="err" id="o-e"></div><div><button class="btn" type="submit">Ödevi yayınla</button></div></form></div>';
  }
  function odevListe(){
    var cs=TCH.filter(function(c){return C[c]});
    if(tC!=='all'&&cs.indexOf(tC)<0)tC='all';
    var list=ODEV.filter(function(o){return C[o.c]&&(tC==='all'||o.c===tC)}).sort(function(a,b){return ((a.d<0)-(b.d<0))||(a.d<0?b.d-a.d:a.d-b.d)});
    return '<div class="field" style="max-width:380px;margin-bottom:12px"><label for="o-f">Ders</label><select id="o-f"><option value="all">Tüm derslerim</option>'+cs.map(function(c){return '<option value="'+c+'"'+(tC===c?' selected':'')+'>'+esc(C[c].name)+'</option>'}).join('')+'</select></div>'+
    '<div class="card flat tw" style="padding:0"><table><thead><tr><th>Ödev</th><th>Son tarih</th><th class="num">Teslim</th><th>Durum</th></tr></thead><tbody>'+
    (list.length?list.map(function(o){
      var ts=teslimOf(o),gr=ts.filter(function(x){return x.puan!=null}).length,open=tOpen===o.id,
          st=o.d<0?{p:'bad',t:'Süresi doldu'}:(o.d===0?{p:'warn',t:'Bugün son gün'}:{p:'good',t:'Açık'});
      return '<tr><td><button class="lnk" data-act="toopen" data-v="'+o.id+'" aria-expanded="'+open+'"><span aria-hidden="true">'+(open?'▾':'▸')+'</span> <b>'+esc(o.t)+'</b></button>'+(o.fresh?' <span class="pill acc">Yeni</span>':'')+'<br><span class="muted" style="font-size:13.5px">'+esc(C[o.c].name)+'</span></td><td>'+dueDate(o)+'</td><td class="num">'+ts.length+(ts.length?'<br><span class="muted" style="font-size:13px">'+gr+' notlandı</span>':'')+'</td><td><span class="pill '+st.p+'">'+st.t+'</span></td></tr>'+
      (open?'<tr class="det"><td colspan="4"><span class="lbl">Ödevin konusu</span><p style="max-width:70ch">'+(o.desc?esc(o.desc):'Konu açıklaması eklenmemiş.')+'</p>'+(o.att?'<span class="att">Ek: '+esc(o.att)+'</span>':'')+
        '<div style="margin-top:12px"><span class="lbl">Teslim edenler</span>'+(ts.length?'<ul class="list">'+ts.map(function(x){return '<li><span><b>'+esc(x.n)+'</b><br><span class="muted" style="font-size:13.5px">'+esc(x.file||'')+(x.at?' · '+esc(x.at):'')+'</span></span><span class="pill '+(x.puan!=null?'good':'info')+'">'+(x.puan!=null?'Not: '+x.puan:'Not bekliyor')+'</span></li>'}).join('')+'</ul>':'<p class="muted">Henüz teslim eden yok.</p>')+'</div></td></tr>':'')
    }).join(''):'<tr><td colspan="4" class="muted">Henüz ödev yok. “Ödev yükle” sekmesinden ilk ödevini yayınlayabilirsin.</td></tr>')+'</tbody></table></div>';
  }
  function hocaOdev(){
    var qn=queueAll().length,body;
    if(tTab==='new')body=odevForm();
    else if(tTab==='grade')body='<div class="card"><h2>Değerlendirme bekleyen ödevler</h2><ul class="list" id="queue"></ul></div>';
    else body=odevListe();
    var tabs='<div class="chips">'+[['list','Yayınlanan ödevler'],['grade','Değerlendirme bekleyenler (<span id="o-gn">'+qn+'</span>)'],['new','Ödev yükle']].map(function(x){return '<button class="chip" data-act="otab" data-v="'+x[0]+'" aria-pressed="'+(tTab===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
    $('#v-odev').innerHTML=head('Ödevler','Ödev yayınla, teslimleri incele ve not gir.')+tabs+body;
    if(tTab==='grade')updQueue();
  }
  function updQueue(){
    var Q2=queueAll(),ql=$('#queue');
    if(ql)ql.innerHTML=Q2.length?Q2.map(function(q,i){return '<li style="flex-wrap:wrap"><span style="flex:1;min-width:160px"><b>'+esc(q.n)+'</b><br><span class="muted" style="font-size:14px">'+esc(q.t)+' · '+esc(q.at)+'</span>'+(q.file?'<br><span class="muted" style="font-size:13.5px">Dosya: '+esc(q.file)+'</span>':'')+'</span><span class="row" style="gap:6px">'+(q.fid?'<button class="btn sm ghost" type="button" data-act="ofile" data-v="'+i+'" aria-label="'+esc(q.n)+' dosyasını aç">Dosya Aç</button>':'<button class="btn sm ghost" type="button" disabled title="Bu örnek kayıtta yüklenmiş dosya yok">Dosya Aç</button>')+'<input id="g-'+i+'" type="number" min="0" max="100" placeholder="Not" aria-label="'+esc(q.n)+' için not" style="width:76px"><button class="btn sm" data-act="grade" data-v="'+i+'">Kaydet</button></span></li>'}).join(''):'<li><span class="muted">Bekleyen ödev kalmadı.</span></li>';
    ['#q-n','#o-gn'].forEach(function(sel){var n=$(sel);if(n)n.textContent=Q2.length});
    var bd=$('#bd-odev');if(bd)bd.textContent=Q2.length||'';
  }

  /* ---------- Eğitmen: Sınav ve quiz (quizler · sınavlar · quiz hazırla/yükle · sınav oluştur/yükle · sonuçlar ve notlar) ----------
     Eğitmenin hazırladığı quiz ve sınavlar kendi anahtarında (SNVK) tutulur; sinavMerge bunları QUIZZES / EXAMS içine işler,
     böylece öğrenci paneli aynı kaydı görür. Öğrencinin quiz sonucu QRK'ya, eğitmenin girdiği sınav notu SNK'ya yazılır.
     Sınav dosyalarının içeriği IndexedDB'de (cagri_dosyalar) durur. */
  var SNVK='cagri_sinav_ekstra',QRK='cagri_quiz_sonuc',SNK='cagri_sinav_not';
  var sTab='q',sEdit=null,sResQ='',sResE='',qbN=0;
  function snvGet(){var o=LSK(SNVK);if(!o||typeof o!=='object')o={};if(!Array.isArray(o.q))o.q=[];if(!Array.isArray(o.e))o.e=[];return o}
  /* oku-değiştir-yaz: başka sekmenin eklediği kayıt ezilmez */
  function snvMut(fn){var o=snvGet(),ok=true;fn(o);try{localStorage.setItem(SNVK,JSON.stringify(o))}catch(x){ok=false}sinavMerge();return ok}
  function sinavMerge(){
    var o=snvGet(),i;
    for(i=QUIZZES.length-1;i>=0;i--)if(QUIZZES[i].custom)QUIZZES.splice(i,1);
    for(i=EXAMS.length-1;i>=0;i--)if(EXAMS[i].custom)EXAMS.splice(i,1);
    o.q.forEach(function(z){if(z&&z.id&&z.c&&C[z.c]&&Array.isArray(z.qs))QUIZZES.push(z)});
    o.e.forEach(function(x){if(!x||!x.id||!x.date||!C[x.c])return;
      EXAMS.push({id:x.id,c:x.c,d:Math.round((pdate(x.date)-TODAY)/864e5),s:x.min+' dk',min:x.min,custom:true,kind:x.kind,time:x.time,date:x.date,mode:x.mode,rules:x.rules,file:x.file})});
  }
  function qResAll(){var o=LSK(QRK);return (o&&typeof o==='object')?o:{}}
  function quizRes(id){var r=qResAll()[id]||{};return Object.keys(r).map(function(k){return {oid:k,n:r[k].n,p:r[k].p,at:r[k].at}})}
  /* sınıf ortalaması: eğitmenin hazırladığı quizlerde gerçek sonuçlardan, örnek quizlerde sabit değerden */
  function quizCl(z){if(!z.custom)return z.cl;var l=quizRes(z.id);return l.length?Math.round(l.reduce(function(s,x){return s+x.p},0)/l.length):null}
  function exFin(ex){return ex.map(function(e){return e.id?e:Object.assign({},e,{id:'b_'+e.c})}).sort(function(a,b){return ((a.d<0)-(b.d<0))||(a.d<0?b.d-a.d:a.d-b.d)})}
  function tExamList(){var ex=EXAMS.filter(function(e){return TCH.indexOf(e.c)>=0&&C[e.c]});
    TCH.forEach(function(id,i){if(C[id]&&!ex.some(function(e){return e.c===id}))ex.push({c:id,d:28+((i*2+3)%9),s:(C[id].akts<=2)?'30 dk':'45 dk'})});
    return exFin(ex)}
  function tQuizList(){var q=[];
    TCH.forEach(function(id,i){if(!C[id])return;var l=QUIZZES.filter(function(z){return z.c===id});if(l.length)q=q.concat(l);else{var a=autoQuiz(id,i);if(a)q.push(a)}});
    return q}
  function myCourses(){return TCH.filter(function(c){return C[c]})}
  /* sınav satırı: eğitmen ve öğrenci listelerinde ortak */
  function examRow(e,tch){
    var past=e.d<0,gr=null;
    if(!tch&&SES&&SES.ogrenciId){var g=(LSK(SNK)||{})[e.id];g=g&&g[SES.ogrenciId];if(g&&g.p!=null)gr=g.p}
    var meta=fDay.format(addDays(TODAY,e.d))+', '+fShort.format(addDays(TODAY,e.d))+(e.time?' · '+esc(e.time):'')+' · '+esc(e.s)+' · '+esc((e.mode||'Çevrim içi').toLowerCase());
    var pill=gr!=null?'<span class="pill good">Notun: '+gr+'</span>':(past?'<span class="pill mute">Yapıldı</span>':'<span class="pill warn">'+esc(e.kind||'Sınav')+'</span>');
    var fl=(e.file&&e.file.fid&&(tch||e.file.sh))?'<button class="btn sm ghost" type="button" data-act="sfile" data-v="'+esc(e.id)+'">'+(tch&&!e.file.sh?'Soru kâğıdı':'Dosyayı aç')+'</button>':'';
    var acts=tch&&e.custom?'<button class="btn sm ghost" type="button" data-act="sedit" data-v="e:'+esc(e.id)+'">Düzenle</button><button class="btn sm ghost" type="button" data-act="sdel" data-v="e:'+esc(e.id)+'">Sil</button>':'';
    return '<li style="flex-wrap:wrap"><span style="flex:1;min-width:180px"><b>'+esc(C[e.c].name)+'</b><br><span class="muted" style="font-size:14px">'+meta+'</span>'+(e.rules?'<br><span class="muted" style="font-size:13.5px">'+esc(e.rules)+'</span>':'')+'</span><span class="row" style="gap:6px">'+fl+acts+pill+'</span></li>';
  }
  function hocaSinav(){
    var tabs=[['q','Quizler'],['e','Sınavlar'],['qn',sEdit&&sEdit.k==='q'?'Quizi düzenle':'Quiz hazırla / yükle'],['en',sEdit&&sEdit.k==='e'?'Sınavı düzenle':'Sınav oluştur / yükle'],['res','Sonuçlar ve notlar']];
    var bar='<div class="chips">'+tabs.map(function(x){return '<button class="chip" type="button" data-act="stab" data-v="'+x[0]+'" aria-pressed="'+(sTab===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
    var body=sTab==='e'?sinavListe():sTab==='qn'?quizForm():sTab==='en'?examForm():sTab==='res'?sonucView():quizListe();
    $('#v-sinav').innerHTML=head('Sınav ve quiz','Quiz hazırla ya da dosyadan yükle, sınav planla, sonuçları ve notları gir.')+bar+body;
    if(sTab==='qn')qFormInit();
  }
  function quizListe(){
    var ql=tQuizList(),det=ql.filter(function(z){return z.id===tqOpen})[0];
    return '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Quizler</h2><button class="btn sm" type="button" data-act="stab" data-v="qn">+ Quiz hazırla / yükle</button></div>'+
    (ql.length?'<ul class="list">'+ql.map(function(z){var cl=quizCl(z),n=quizRes(z.id).length;
      return '<li style="flex-wrap:wrap"><span style="flex:1;min-width:180px"><b>'+esc(C[z.c].name)+' · '+esc(z.n)+'</b>'+(z.custom?' <span class="pill acc">Senin quizin</span>':'')+'<br><span class="muted" style="font-size:14px">'+z.qs.length+' soru · '+(z.min||3)+' dakika'+(cl!=null?' · sınıf ort. %'+cl:'')+(n?' · '+n+' öğrenci çözdü':'')+'</span></span>'+
      '<span class="row" style="gap:6px"><button class="btn sm'+(tqOpen===z.id?'':' ghost')+'" type="button" data-act="tqview" data-v="'+esc(z.id)+'">'+(tqOpen===z.id?'Kapat':'Soruları gör')+'</button>'+
      (z.custom?'<button class="btn sm ghost" type="button" data-act="sedit" data-v="q:'+esc(z.id)+'">Düzenle</button><button class="btn sm ghost" type="button" data-act="sdel" data-v="q:'+esc(z.id)+'">Sil</button>':'')+'</span></li>'}).join('')+'</ul>':'<p class="muted">Derslerin için quiz yok. “Quiz hazırla / yükle” ile ilkini ekleyebilirsin.</p>')+'</div>'+
    (det?'<div class="sec card"><h2>'+esc(C[det.c].name)+' · '+esc(det.n)+' soruları</h2>'+det.qs.map(function(q,i){return '<div style="margin-bottom:14px"><b>'+(i+1)+'. '+esc(q.q)+'</b><div class="opt correct" style="cursor:default"><b>✓</b><span>Doğru cevap: '+esc(q.o[q.a])+'</span></div>'+(q.e?'<p class="muted" style="font-size:14px;margin-top:6px">'+esc(q.e)+'</p>':'')+'</div>'}).join('')+'</div>':'');
  }
  function sinavListe(){
    var ex=tExamList();
    return '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Sınavlar</h2><button class="btn sm" type="button" data-act="stab" data-v="en">+ Sınav oluştur / yükle</button></div>'+
    (ex.length?'<ul class="list">'+ex.map(function(e){return examRow(e,true)}).join('')+'</ul>':'<p class="muted">Derslerin için planlı sınav yok. “Sınav oluştur / yükle” ile ekleyebilirsin.</p>')+'</div>';
  }
  /* ----- quiz hazırla / yükle ----- */
  function quizForm(){
    var cs=myCourses();
    if(!cs.length)return '<div class="card"><h2>Quiz hazırla</h2><p class="muted">Sana atanmış yayında ders yok; quiz hazırlamak için önce bir ders atanmalı.</p></div>';
    var ed=sEdit&&sEdit.k==='q'?QUIZZES.filter(function(z){return z.id===sEdit.id&&z.custom})[0]:null;
    var opts=cs.map(function(c){return '<option value="'+c+'"'+(ed&&ed.c===c?' selected':'')+'>'+esc(C[c].name)+'</option>'}).join('');
    return '<div class="card" style="max-width:760px"><h2>'+(ed?'Quizi düzenle':'Quiz hazırla / yükle')+'</h2><form id="qf" class="grid" style="gap:12px" novalidate data-edit="'+(ed?esc(ed.id):'')+'">'+
     '<div class="grid g2" style="gap:12px"><div class="field"><label for="q-c">Ders</label><select id="q-c">'+opts+'</select></div>'+
     '<div class="field"><label for="q-n">Quiz adı</label><input id="q-n" placeholder="Örn. Quiz 3: CSS ile biçimlendirme" value="'+(ed?esc(ed.n):'')+'"></div></div>'+
     '<div class="field" style="max-width:220px"><label for="q-m">Süre (dakika)</label><input id="q-m" type="number" min="1" max="180" value="'+(ed?(ed.min||3):5)+'"></div>'+
     '<div class="row" style="gap:10px;align-items:center"><label class="btn sm ghost file" style="margin:0"><input type="file" id="q-csv" accept=".csv,.txt,text/csv,text/plain">Dosyadan soru yükle (CSV)</label><button class="btn sm ghost" type="button" data-act="qtpl">Örnek şablonu indir</button></div>'+
     '<p class="muted" style="font-size:13.5px;margin:0">CSV sütunları: soru; A; B; C; D; doğru şık (A–D); açıklama (isteğe bağlı). Yüklenen sorular aşağıya eklenir, yayınlamadan önce düzenleyebilirsin.</p>'+
     '<div id="q-blocks" class="grid" style="gap:12px"></div>'+
     '<div><button class="btn sm ghost" type="button" data-act="qbadd">+ Soru ekle</button></div>'+
     '<div class="err" id="q-e"></div><div class="row"><button class="btn" type="submit">'+(ed?'Değişiklikleri kaydet':'Quizi yayınla')+'</button>'+(ed?'<button class="btn ghost" type="button" data-act="stab" data-v="q">Vazgeç</button>':'')+'</div></form></div>';
  }
  function qFormInit(){
    var ed=sEdit&&sEdit.k==='q'?QUIZZES.filter(function(z){return z.id===sEdit.id&&z.custom})[0]:null;
    if(ed)ed.qs.forEach(function(q){qbAdd(q)});else{qbAdd();qbAdd();qbAdd()}
  }
  function qbNum(){$$('#q-blocks [data-qb]').forEach(function(b,i){$('.qb-no',b).textContent=(i+1)+'. soru'})}
  function qbAdd(q){
    var box=$('#q-blocks');if(!box)return;
    qbN++;var id=qbN,L='ABCD',d=document.createElement('div');
    d.className='card flat';d.setAttribute('data-qb','1');d.style.padding='14px';
    d.innerHTML='<div class="row" style="justify-content:space-between;margin-bottom:6px"><b class="qb-no"></b><button class="btn sm ghost" type="button" data-act="qbdel">Soruyu sil</button></div>'+
     '<div class="field"><label>Soru metni</label><textarea class="qb-q" style="min-height:60px">'+esc(q?q.q:'')+'</textarea></div>'+
     [0,1,2,3].map(function(i){return '<div class="row" style="gap:8px;margin-top:8px;flex-wrap:nowrap"><input type="radio" name="qa'+id+'" value="'+i+'" style="width:auto;flex:none" aria-label="'+L[i]+' şıkkı doğru cevap"'+((q?q.a:-1)===i?' checked':'')+'><b>'+L[i]+'</b><input class="qb-o" placeholder="'+L[i]+' şıkkı" value="'+esc(q&&q.o[i]!=null?q.o[i]:'')+'"></div>'}).join('')+
     '<p class="muted" style="font-size:13px;margin:6px 0 0">Doğru cevabın solundaki yuvarlağı işaretle.</p>'+
     '<div class="field" style="margin-top:8px"><label>Açıklama (isteğe bağlı)</label><input class="qb-e" value="'+esc(q&&q.e?q.e:'')+'"></div>';
    box.appendChild(d);qbNum();
  }
  function qbDel(btn){var b=btn.closest('[data-qb]');if(b){b.remove();qbNum()}}
  /* CSV: ; , veya sekme ayracı otomatik; tırnaklı alanlar desteklenir */
  function csvParse(txt){
    var rows=[],row=[],f='',q=false,i,c;txt=txt.replace(/^\uFEFF/,'');
    var first=txt.split(/\r?\n/)[0]||'',del=first.indexOf(';')>=0?';':(first.indexOf('\t')>=0?'\t':',');
    var push=function(){row.push(f);f='';if(row.some(function(x){return x.trim()}))rows.push(row);row=[]};
    for(i=0;i<txt.length;i++){c=txt.charAt(i);
      if(q){if(c==='"'){if(txt.charAt(i+1)==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"')q=true;
      else if(c===del){row.push(f);f=''}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&txt.charAt(i+1)==='\n')i++;push()}
      else f+=c}
    if(f!==''||row.length)push();
    return rows}
  function csvQuestions(rows){
    var out=[],bad=0;
    rows.forEach(function(r,ix){var t=(r[0]||'').trim();
      if(ix===0&&/^(soru|question)/i.test(t)&&!/^[ABCD1-4]$/i.test((r[5]||'').trim()))return;
      var o=[r[1],r[2],r[3],r[4]].map(function(x){return (x||'').trim()}),k=(r[5]||'').trim().toUpperCase().charAt(0),a='ABCD'.indexOf(k);
      if(a<0&&/^[1-4]$/.test(k))a=+k-1;
      if(!t||o.filter(Boolean).length<2||a<0||!o[a]){bad++;return}
      out.push({q:t,o:o,a:a,e:(r[6]||'').trim()})});
    return {qs:out,bad:bad}}
  function qCsvLoad(f){
    var er=$('#q-e');if(f.size>1048576){er.textContent='Dosya en fazla 1 MB olabilir.';return}
    var rd=new FileReader();
    rd.onload=function(){var buf=rd.result,txt='';
      try{txt=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(x){try{txt=new TextDecoder('windows-1254').decode(buf)}catch(y){txt=''}}
      var r=csvQuestions(csvParse(txt));
      if(!r.qs.length){er.textContent='Dosyada geçerli soru bulunamadı. Örnek şablonun sütun düzenini kullan.';return}
      $$('#q-blocks [data-qb]').forEach(function(b){if(!$('.qb-q',b).value.trim()&&!$$('.qb-o',b).some(function(i){return i.value.trim()}))b.remove()});
      r.qs.forEach(function(q){qbAdd(q)});er.textContent='';
      toast(r.qs.length+' soru yüklendi'+(r.bad?' ('+r.bad+' satır atlandı)':'')+'; kontrol edip yayınla')};
    rd.onerror=function(){er.textContent='Dosya okunamadı.'};
    rd.readAsArrayBuffer(f)}
  function qTemplate(){
    var t='\uFEFFsoru;A;B;C;D;doğru;açıklama\r\n'+
      'Bir tabloda her satırı benzersiz tanımlayan sütuna ne denir?;Birincil anahtar;Yabancı anahtar;İndeks;Görünüm;A;Birincil anahtar her kaydı tek başına tanımlar.\r\n'+
      'Alan adını IP adresine çeviren sistem hangisidir?;DNS;NAT;VPN;SSH;A;DNS alan adlarını IP adreslerine çözümler.\r\n';
    var url=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
    a.href=url;a.download='quiz-sablon.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},60000);
    toast('Şablon indirildi: quiz-sablon.csv')}
  function qSubmit(form){
    var er=$('#q-e'),qc=$('#q-c').value,qn=$('#q-n').value.trim(),qm=Math.round(+$('#q-m').value),edId=form.getAttribute('data-edit')||'';
    if(!qc){er.textContent='Sana atanmış ders yok.';return}
    if(!qn){er.textContent='Quiz adını yaz.';return}
    if(!(qm>=1&&qm<=180)){er.textContent='Süre 1 ile 180 dakika arasında olmalı.';return}
    if(tQuizList().some(function(z){return z.c===qc&&z.n.toLowerCase()===qn.toLowerCase()&&z.id!==edId})){er.textContent='Bu derste aynı adlı bir quiz var; farklı bir ad ver.';return}
    var qs=[],err='';
    $$('#q-blocks [data-qb]').forEach(function(b,i){
      if(err)return;
      var tx=$('.qb-q',b).value.trim(),ops=$$('.qb-o',b).map(function(x){return x.value.trim()}),rad=$('input[type=radio]:checked',b),ci=rad?+rad.value:-1,ex=$('.qb-e',b).value.trim();
      if(!tx&&!ops.some(Boolean)&&ci<0&&!ex)return; /* tamamen boş soru kutusu atlanır */
      if(!tx){err=(i+1)+'. sorunun metni boş.';return}
      if(ops.filter(Boolean).length<2){err=(i+1)+'. soru için en az iki şık yaz.';return}
      if(ci<0||!ops[ci]){err=(i+1)+'. sorunun doğru cevabını işaretle (boş şık işaretlenemez).';return}
      var o=[],a=0;ops.forEach(function(x,j){if(x){if(j===ci)a=o.length;o.push(x)}});
      qs.push({q:tx,o:o,a:a,e:ex})});
    if(err){er.textContent=err;return}
    if(!qs.length){er.textContent='En az bir soru ekle.';return}
    var ok=snvMut(function(s){
      if(edId)s.q=s.q.map(function(z){return z.id===edId?Object.assign({},z,{c:qc,n:qn,min:qm,qs:qs}):z});
      else s.q.push({id:'cq_'+Date.now()+Math.floor(Math.random()*1e3),c:qc,n:qn,min:qm,qs:qs,custom:true,by:UID,date:dstr(TODAY)})});
    if(!ok){er.textContent='Kaydedilemedi: tarayıcı depolama alanı dolu.';return}
    if(!edId)DUY.unshift({id:Date.now(),cat:'Sınav',t:C[qc].name+' '+qn+' açıldı',d:0,read:false,b:'Quiz '+qs.length+' sorudan oluşur ve '+qm+' dakika sürer. Sonucunu bitirir bitirmez yüzde olarak görürsün.'});
    sTab='q';sEdit=null;R.sinav();toast(edId?'Quiz güncellendi':'Quiz yayınlandı; öğrenciler Sınav ve quiz ekranında görür');saveState()}
  /* ----- sınav oluştur / yükle ----- */
  function examForm(){
    var cs=myCourses();
    if(!cs.length)return '<div class="card"><h2>Sınav oluştur</h2><p class="muted">Sana atanmış yayında ders yok; sınav planlamak için önce bir ders atanmalı.</p></div>';
    var ed=sEdit&&sEdit.k==='e'?EXAMS.filter(function(x){return x.id===sEdit.id&&x.custom})[0]:null;
    var opts=cs.map(function(c){return '<option value="'+c+'"'+(ed&&ed.c===c?' selected':'')+'>'+esc(C[c].name)+'</option>'}).join('');
    var sel=function(arr,cur){return arr.map(function(x){return '<option'+(cur===x?' selected':'')+'>'+x+'</option>'}).join('')};
    return '<div class="card" style="max-width:700px"><h2>'+(ed?'Sınavı düzenle':'Sınav oluştur / yükle')+'</h2><form id="ef" class="grid" style="gap:12px" novalidate data-edit="'+(ed?esc(ed.id):'')+'">'+
     '<div class="grid g2" style="gap:12px"><div class="field"><label for="e-c">Ders</label><select id="e-c">'+opts+'</select></div><div class="field"><label for="e-k">Sınav türü</label><select id="e-k">'+sel(['Vize','Final','Bütünleme'],ed?ed.kind:'Vize')+'</select></div></div>'+
     '<div class="grid g2" style="gap:12px"><div class="field"><label for="e-d">Tarih</label><input id="e-d" type="date" value="'+(ed?esc(ed.date):iso(addDays(TODAY,14)))+'"'+(ed?'':' min="'+iso(TODAY)+'"')+'></div><div class="field"><label for="e-t">Saat</label><input id="e-t" type="time" value="'+(ed?esc(ed.time):'10:00')+'"></div></div>'+
     '<div class="grid g2" style="gap:12px"><div class="field"><label for="e-m">Süre (dakika)</label><input id="e-m" type="number" min="5" max="300" value="'+(ed?ed.min:45)+'"></div><div class="field"><label for="e-mode">Yapılış şekli</label><select id="e-mode">'+sel(['Çevrim içi','Yüz yüze'],ed?ed.mode:'Çevrim içi')+'</select></div></div>'+
     '<div class="field"><label for="e-r">Kurallar / açıklama (öğrenci görür)</label><textarea id="e-r" placeholder="Örn. Kapsam: 1–7. hafta. Kamera açık olmalı, kaynak kullanılamaz.">'+(ed?esc(ed.rules||''):'')+'</textarea></div>'+
     '<div class="field"><label for="e-f">Soru kâğıdı / ek dosya (PDF, DOCX…)</label><input id="e-f" type="file"></div>'+
     (ed&&ed.file?'<p class="muted" style="font-size:13.5px;margin:0">Mevcut dosya: <b>'+esc(ed.file.n)+'</b>. Yeni dosya seçersen bunun yerine geçer.</p><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="e-rm"> Mevcut dosyayı kaldır</label>':'')+
     '<label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="e-sh"'+(ed&&ed.file&&ed.file.sh?' checked':'')+'> Dosyayı öğrencilere de göster (ör. konu kapsamı, formül kâğıdı)</label>'+
     '<p class="muted" style="font-size:13px;margin:0">İşaretlemezsen dosya yalnızca sende kalır; soru kâğıdını öğrencilerle paylaşmak istemiyorsan böyle bırak.</p>'+
     '<div class="err" id="e-e"></div><div class="row"><button class="btn" type="submit">'+(ed?'Değişiklikleri kaydet':'Sınavı yayınla')+'</button>'+(ed?'<button class="btn ghost" type="button" data-act="stab" data-v="e">Vazgeç</button>':'')+'</div></form></div>';
  }
  function eSubmit(form){
    var er=$('#e-e'),ec=$('#e-c').value,ed=$('#e-d').value,et=$('#e-t').value,em=Math.round(+$('#e-m').value),eid=form.getAttribute('data-edit')||'',ef=$('#e-f').files[0],sh=$('#e-sh').checked;
    if(!ec){er.textContent='Sana atanmış ders yok.';return}
    if(!ed){er.textContent='Sınav tarihini seç.';return}
    if(!eid&&pdate(ed)<TODAY){er.textContent='Sınav tarihi bugünden önce olamaz.';return}
    if(!et){er.textContent='Sınav saatini seç.';return}
    if(!(em>=5&&em<=300)){er.textContent='Süre 5 ile 300 dakika arasında olmalı.';return}
    if(ef&&ef.size>MAXF){er.textContent='Dosya en fazla 25 MB olabilir.';return}
    var rec={c:ec,kind:$('#e-k').value,date:ed,time:et,min:em,mode:$('#e-mode').value,rules:$('#e-r').value.trim()};
    var old=eid?(snvGet().e.filter(function(x){return x.id===eid})[0]||{}).file||null:null;
    var carry=old?{n:old.n,fid:old.fid,t:old.t,sh:sh}:null,rm=$('#e-rm');if(rm&&rm.checked)carry=null;
    var fin=function(file){
      rec.file=file||null;
      var ok=snvMut(function(s){
        if(eid)s.e=s.e.map(function(x){return x.id===eid?Object.assign({},x,rec):x});
        else s.e.push(Object.assign({id:'ce_'+Date.now()+Math.floor(Math.random()*1e3),by:UID,custom:true},rec))});
      if(!ok){er.textContent='Kaydedilemedi: tarayıcı depolama alanı dolu.';if(file&&(!old||file.fid!==old.fid))fDel(file.fid);return}
      if(old&&old.fid&&(!file||file.fid!==old.fid))fDel(old.fid);
      if(!eid)DUY.unshift({id:Date.now(),cat:'Sınav',t:C[ec].name+' '+rec.kind.toLowerCase()+' sınavı planlandı',d:0,read:false,b:fDate.format(pdate(ed))+' · '+et+' · '+em+' dk · '+rec.mode.toLowerCase()+'. Ayrıntılar “Sınav ve quiz” bölümünde.'});
      sTab='e';sEdit=null;R.sinav();toast(eid?'Sınav güncellendi':'Sınav yayınlandı; öğrenciler Sınav ve quiz ekranında görür');saveState()};
    if(ef){var fid='sn_'+Date.now()+'_'+Math.floor(Math.random()*1e5);
      ef.arrayBuffer().then(function(buf){return fPut(fid,{buf:buf,type:ef.type||'',name:ef.name})}).then(function(){fin({n:ef.name,fid:fid,t:ef.type||'',sh:sh})},function(){er.textContent='Dosya kaydedilemedi; tekrar dene.'})}
    else fin(carry)}
  /* ----- düzenle / sil / dosya aç ----- */
  function snEdit(v){var p=v.split(':');sEdit={k:p[0],id:p.slice(1).join(':')};sTab=p[0]==='q'?'qn':'en';R.sinav()}
  function snDel(v){
    var p=v.split(':'),k=p[0],id=p.slice(1).join(':'),fid=null;
    if(!confirm(k==='q'?'Bu quiz silinsin mi? Öğrenciler artık göremez.':'Bu sınav silinsin mi? Girilen notlar da silinir.'))return;
    snvMut(function(s){if(k==='q')s.q=s.q.filter(function(z){return z.id!==id});else s.e=s.e.filter(function(x){if(x.id===id&&x.file)fid=x.file.fid;return x.id!==id})});
    var tbl=LSK(k==='q'?QRK:SNK);if(tbl&&tbl[id]){delete tbl[id];SVK(k==='q'?QRK:SNK,tbl)}
    if(fid)fDel(fid);if(tqOpen===id)tqOpen=null;
    R.sinav();toast(k==='q'?'Quiz silindi':'Sınav silindi')}
  function snFile(id){var e=EXAMS.filter(function(x){return x.id===id})[0];if(!e||!e.file||!e.file.fid){toast('Bu sınav için yüklenmiş dosya yok');return}openFile(e.file.fid,e.file.n,e.file.t)}
  /* ----- sonuçlar ve notlar ----- */
  function rosterOf(cid){
    var KY=LSK('cagri_kayitlar')||[],OG=LSK('cagri_ogrenciler')||[],ids={};
    KY.forEach(function(k){if(k.dersId===cid&&k.durum==='aktif')ids[k.ogrenciId]=1});
    return OG.filter(function(u){return ids[u.id]}).map(function(u){return {id:u.id,n:((u.ad||'')+' '+(u.soyad||'')).trim(),no:u.no||''}})}
  function sonucView(){
    var ql=tQuizList(),ex=tExamList();
    if(!ql.some(function(z){return z.id===sResQ}))sResQ=ql.length?ql[0].id:'';
    if(!ex.some(function(x){return x.id===sResE}))sResE=ex.length?ex[0].id:'';
    var zq=ql.filter(function(z){return z.id===sResQ})[0],ze=ex.filter(function(x){return x.id===sResE})[0];
    var rs=zq?quizRes(zq.id).sort(function(a,b){return (b.at||0)-(a.at||0)}):[],avg=rs.length?Math.round(rs.reduce(function(s,x){return s+x.p},0)/rs.length):null;
    var qc='<div class="card"><h2>Quiz sonuçları</h2>'+(ql.length?'<div class="field" style="max-width:460px;margin-bottom:12px"><label for="s-q">Quiz</label><select id="s-q">'+ql.map(function(z){return '<option value="'+esc(z.id)+'"'+(z.id===sResQ?' selected':'')+'>'+esc(C[z.c].name+' · '+z.n)+'</option>'}).join('')+'</select></div>'+
      (rs.length?'<p class="muted" style="margin-bottom:8px">'+rs.length+' öğrenci çözdü · ortalama %'+avg+'</p><div class="card flat tw" style="padding:0"><table><thead><tr><th>Öğrenci</th><th class="num">Başarı</th><th>Tarih</th></tr></thead><tbody>'+rs.map(function(r){return '<tr><td>'+esc(r.n||'—')+'</td><td class="num">%'+r.p+'</td><td>'+(r.at?new Date(r.at).toLocaleDateString('tr-TR'):'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted">Bu quizi henüz çözen öğrenci yok.</p>'):'<p class="muted">Henüz quiz yok.</p>')+'</div>';
    var ec='<div class="card"><h2>Sınav notları</h2>';
    if(!ex.length)ec+='<p class="muted">Henüz planlı sınav yok.</p>';
    else{
      var ros=rosterOf(ze.c),G=(LSK(SNK)||{})[ze.id]||{};
      ec+='<div class="field" style="max-width:460px;margin-bottom:12px"><label for="s-e">Sınav</label><select id="s-e">'+ex.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===sResE?' selected':'')+'>'+esc(C[x.c].name+' · '+(x.kind||'Sınav')+' · '+fShort.format(addDays(TODAY,x.d)))+'</option>'}).join('')+'</select></div>'+
      (ros.length?'<div class="card flat tw" style="padding:0"><table><thead><tr><th>Öğrenci</th><th>No</th><th class="num" style="width:120px">Not (0–100)</th></tr></thead><tbody>'+ros.map(function(u){return '<tr><td>'+esc(u.n)+'</td><td>'+esc(u.no)+'</td><td class="num"><input type="number" min="0" max="100" step="0.5" data-sg="'+esc(u.id)+'" value="'+(G[u.id]&&G[u.id].p!=null?G[u.id].p:'')+'" aria-label="'+esc(u.n)+' sınav notu" style="width:90px"></td></tr>'}).join('')+'</tbody></table></div><div style="margin-top:12px"><button class="btn" type="button" data-act="sngall" data-e="'+esc(ze.id)+'">Notları kaydet</button></div>':'<p class="muted">Bu derse kayıtlı öğrenci yok.</p>');
    }
    ec+='</div>';
    return '<div class="grid g2" style="align-items:start">'+qc+ec+'</div>';
  }
  function snGradeSave(eid){
    var all=LSK(SNK);if(!all||typeof all!=='object')all=Object.create(null);
    var cur=all[eid]||{},bad=false;
    $$('[data-sg]').forEach(function(inp){var oid=inp.dataset.sg,val=inp.value.trim();
      if(val===''){delete cur[oid];return}
      var n=+val;if(!(n>=0&&n<=100)){bad=true;return}
      cur[oid]={p:Math.round(n*10)/10,at:Date.now()}});
    if(bad){toast('Notlar 0 ile 100 arasında olmalı');return}
    all[eid]=cur;
    try{localStorage.setItem(SNK,JSON.stringify(all))}catch(x){toast('Kaydedilemedi: depolama alanı dolu');return}
    R.sinav();toast('Notlar kaydedildi; öğrenciler Sınav ve quiz ekranında görür')}


  /* Canlı ders çakışma kontrolü: dersi alan her öğrencinin (başka derslerdeki) canlı ders takvimiyle aynı gün/saat aralığı karşılaştırılır.
     Kaynaklar: panel canlı ders programı (LIVE) + yönetimdeki aktif canlı dersler. Süre: panel kayıtlarında 60 dk, yönetim kayıtlarında sureDk. */
  function liveCakisma(cid,gun,saat,skipIdx,skipAdm){
    var KY=LSK('cagri_kayitlar')||[],OG=LSK('cagri_ogrenciler')||[],AD=LSK('cagri_canliDersler')||[];
    var dk=function(t){var p=String(t||'0:0').split(':');return (+p[0])*60+(+p[1])};
    var b=dk(saat),bit=b+60,tarih=dstr(addDays(AMON,gun)),hit=[];
    var ders=function(id){return C[id]?C[id].name:id};
    var ids=[];KY.forEach(function(k){if(k.dersId===cid&&k.durum==='aktif'&&ids.indexOf(k.ogrenciId)<0)ids.push(k.ogrenciId)});
    ids.forEach(function(oid){
      var diger=KY.filter(function(k){return k.ogrenciId===oid&&k.durum==='aktif'&&k.dersId!==cid}).map(function(k){return k.dersId}),bul=null;
      LIVE.forEach(function(x,i){if(bul||i===skipIdx||x.cancel||x.d!==gun||diger.indexOf(x.c)<0||(x.date&&x.date!==tarih))return;var sb=dk(x.t);if(sb<bit&&b<sb+(x.dk||60))bul={c:x.c,t:x.t}});
      if(!bul)AD.forEach(function(a){if(bul||a.durum!=='aktif'||a.id===skipAdm||diger.indexOf(a.dersId)<0)return;
        var g=a.gun,tr=a.tekrar==='tek'&&a.tarih;if(tr){var dd=new Date(a.tarih);g=(dd.getDay()+6)%7;if(a.tarih!==tarih)return}
        if(g!==gun)return;var sb=dk(a.saat);if(sb<bit&&b<sb+(+a.sureDk||60))bul={c:a.dersId,t:a.saat}});
      if(bul){var o=OG.filter(function(x){return x.id===oid})[0];hit.push({ad:o?(o.ad+' '+o.soyad):'Bir öğrenci',c:bul.c,t:bul.t})}});
    if(!hit.length)return '';
    var h=hit[0],e=C[h.c]&&C[h.c].hoca?' ('+C[h.c].hoca+')':'';
    return 'Çakışma: '+h.ad+(hit.length>1?' ve '+(hit.length-1)+' öğrencinin daha':' adlı öğrencinin')+' '+DAYS[gun]+' '+h.t+' saatinde “'+ders(h.c)+'”'+e+' canlı dersi var. Canlı ders eklenmedi; lütfen farklı bir gün veya saat seçin.'}

  function liveForm(){
    /* günler aktif haftadan hesaplanır; içinde bulunulan haftada geçmiş günler seçilemez, varsayılan bugün (ya da ilk uygun gün) */
    var dflt=0,wkd=TODAY.getDay(),isCur=AMON.getTime()===monday(TODAY).getTime();
    if(isCur&&wkd>=1&&wkd<=5)dflt=wkd-1;
    var t=new Date(NOW.getTime()+7*60000),def=isCur?pad2(t.getHours())+':'+pad2(t.getMinutes()):'19:00';
    var opts=TCH.map(function(c){return '<option value="'+c+'">'+C[c].name+'</option>'}).join('');
    var days=DAYS.slice(0,5).map(function(d,i){var dd=addDays(AMON,i);return '<option value="'+i+'"'+(i===dflt?' selected':'')+(dd<TODAY?' disabled':'')+'>'+d+' · '+fShort.format(dd)+(dd<TODAY?' (geçti)':'')+'</option>'}).join('');
    return '<div class="sec card"><h2>Canlı ders ekle</h2><p class="muted" style="margin-bottom:12px;font-size:14.5px">Eklediğin ders öğrencilerin canlı ders takviminde görünür. Hatırlatıcıyı açan öğrenciler ders başlamadan 5 dakika önce bildirim alır. Denemek için saati şu andan birkaç dakika sonrasına ayarlayabilirsin.</p><form id="lvf" class="grid g4" style="gap:12px;align-items:end" novalidate>'+
    '<div class="field"><label for="l-c">Ders</label><select id="l-c">'+opts+'</select></div>'+
    '<div class="field"><label for="l-d">Gün</label><select id="l-d">'+days+'</select></div>'+
    '<div class="field"><label for="l-t">Saat</label><input id="l-t" type="time" value="'+def+'"></div>'+
    '<div class="field"><label for="l-k">Konu</label><input id="l-k" placeholder="Örn. Soru-cevap saati"></div>'+
    '<div class="row"><button class="btn" type="submit">Canlı ders ekle</button><span class="err" id="l-e"></span></div></form></div>';
  }
  /* ---------- Yeni ders aç: eğitmen dersi kendisi açar; haftaları sonra tek tek yayınlar ---------- */
  var tAdd=false;
  function courseForm(){
    return '<div class="card" style="margin-bottom:14px"><form id="cf" class="grid g4" style="gap:12px;align-items:end" novalidate>'+
    '<div class="field" style="grid-column:span 2"><label for="c-n">Ders adı</label><input id="c-n" placeholder="Örn. Web Programlama"></div>'+
    '<div class="field"><label for="c-k">Ders kodu</label><input id="c-k" placeholder="Örn. BİL201"></div>'+
    '<div class="field"><label for="c-p">Program</label><select id="c-p">'+Object.keys(PROGS).map(function(k){return '<option value="'+k+'">'+PROGS[k].n+'</option>'}).join('')+'</select></div>'+
    '<div class="field"><label for="c-kr">Kredi</label><input id="c-kr" type="number" min="1" max="8" value="3"></div>'+
    '<div class="field"><label for="c-ak">AKTS</label><input id="c-ak" type="number" min="1" max="12" value="5"></div>'+
    '<div class="field"><label for="c-hs">Hafta sayısı</label><input id="c-hs" type="number" min="1" max="20" value="14"></div>'+
    '<div class="field" style="grid-column:1/-1"><label for="c-a">Kısa açıklama (isteğe bağlı)</label><textarea id="c-a" rows="2" placeholder="Bu derste neler öğrenilecek?"></textarea></div>'+
    '<div class="field" style="grid-column:1/-1"><label for="c-w">Haftalık başlıklar (her satıra bir hafta, boş bırakabilirsin)</label><textarea id="c-w" placeholder="1. satır: 1. haftanın konusu&#10;2. satır: 2. haftanın konusu"></textarea></div>'+
    '<p class="muted" style="grid-column:1/-1;margin:0;font-size:14px">Ders açılır açılmaz listende görünür. Haftalar “Taslak” başlar; Haftalık ders içerikleri bölümünden hafta hafta yayınlarsın, yayınladığın hafta öğrencilerde açılır.</p>'+
    '<div class="row"><button class="btn" type="submit">Dersi aç</button><span class="err" id="c-e"></span></div></form></div>';
  }
  
  /* ---------- Haftalık ders içerikleri ---------- */
  var wC='itt',wOpen={},wDone={},PUB={};
  ['itt','alg','vt'].forEach(function(c){for(var w=1;w<=WEEK;w++){PUB[c+'-'+w]=true;SUB[c][w-1].split('|').forEach(function(_,i){if(w<WEEK||i===0)wDone[c+'-'+w+'-'+i]=true})}});
  var wTot=function(c){return (TITLES[c]||[]).length||14};
  var pubCount=function(c){var n=0;for(var w=1;w<=wTot(c);w++)if(PUB[c+'-'+w])n++;return n};
  /* Hafta değişikliklerini yönetim verisine (cagri_dersler > haftalar) yazar; yönetici de aynı haftaları görür/düzenler */
  function haftaKaydet(c){
    if(!window.YD||!YD.DB||!YD.DB.bul('dersler',c))return;
    YD.DB.guncelle('dersler',c,{plan:(TITLES[c]||[]).slice(),haftalar:(TITLES[c]||[]).map(function(b,i){return {b:b,k:(SUB[c][i]||''),y:!!PUB[c+'-'+(i+1)]}})},true)}
  /* Eğitmenin düzenleme alanındaki başlık/konu girdilerini hafta verisine alır */
  function haftaOku(i){var t=$('#we-t-'+i),k=$('#we-k-'+i);if(t){TITLES[wC][i]=t.value.trim()||((i+1)+'. hafta')}
    if(k){SUB[wC][i]=k.value.split('\n').map(function(x){return x.trim()}).filter(Boolean).join('|')}}
  R.icerik=function(){
    var list=ROLE==='t'?TCH:MY;if(list.indexOf(wC)<0)wC=list[0];
    $('#v-icerik').innerHTML=head('Haftalık ders içerikleri',ROLE==='t'?'Haftaları sırayla yayınla. Yayınladığın hafta öğrencilerde açılır.':'Konuyu bitirdikçe kutuyu işaretle. Bir haftanın tüm kutuları işaretlenince hafta tamamlandı olur. Kilitli haftaları eğitmenin yayınlayınca açılır.')+
    '<div class="field" style="max-width:380px;margin-bottom:12px"><label for="w-c">Ders</label><select id="w-c">'+list.map(function(c){return '<option value="'+c+'"'+(c===wC?' selected':'')+'>'+C[c].name+'</option>'}).join('')+'</select></div><p class="muted" id="w-p" style="margin-bottom:14px"></p><div id="w-list"></div>';
    updWeeks();
  };
  /* Öğretim elemanının paylaştığı slaytlar (MAT) ilgili dersin ilgili haftası altında öğrenciye gösterilir */
  function weekSlides(c,w){return MAT.map(function(m,i){return {m:m,i:i}}).filter(function(x){return x.m.c===c&&x.m.w===w}).sort(function(a,b){return a.m.ago-b.m.ago})}
  function slaytBlok(sl){if(!sl.length)return '';
    return '<span class="lbl">Paylaşılan slaytlar</span>'+sl.map(function(x){var m=x.m;
      return '<div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><span style="flex:1;min-width:180px"><b>'+esc(m.t)+'</b>'+(m.fresh?' <span class="pill acc">Yeni</span>':'')+'<br><span class="muted" style="font-size:13.5px">'+esc(m.f)+(m.n?' · '+m.n+' slayt':'')+(m.ses?' · Canlı ders: '+esc(m.ses):'')+' · '+(m.ago===0?'Bugün':fShort.format(addDays(TODAY,-m.ago)))+'</span></span><button class="btn sm ghost" data-act="wslide" data-v="'+x.i+'">Slaytı görüntüle</button></div>'}).join('')}
  function updWeeks(){
    var dn=0,tot=0,html='',stu=ROLE!=='t',n=(TITLES[wC]||[]).length;
    (TITLES[wC]||[]).forEach(function(title,i){
      var w=i+1,key=wC+'-'+w,subs=(SUB[wC][i]||'').split('|').map(function(x){return x.trim()}).filter(Boolean),yay=!!PUB[key];
      if(!stu){
        /* EĞİTMEN: her haftanın başlığını/konularını kendisi yazar, hafta hafta yayınlar veya geri çeker */
        html+='<div class="card wedit" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><b>'+w+'. hafta</b><span class="pill '+(yay?'good':'mute')+'">'+(yay?'Yayında':'Taslak (öğrencilere kapalı)')+'</span></div>'+
          '<div class="field"><label for="we-t-'+i+'">Hafta başlığı</label><input id="we-t-'+i+'" value="'+esc(title)+'"></div>'+
          '<div class="field" style="margin-top:8px"><label for="we-k-'+i+'">Konu başlıkları (her satıra bir konu)</label><textarea id="we-k-'+i+'" rows="3" placeholder="Örn. HTML belge yapısı">'+esc(subs.join('\n'))+'</textarea></div>'+
          '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm ghost" data-act="wsave" data-v="'+i+'">Kaydet</button>'+
          (yay?'<button class="btn sm ghost" data-act="wunpub" data-v="'+i+'">Yayından kaldır</button>':'<button class="btn sm" data-act="wpub" data-v="'+i+'">Kaydet ve yayınla</button>')+
          (i===n-1&&n>1&&!yay?'<button class="btn sm ghost" data-act="wdel" data-v="'+i+'">Haftayı sil</button>':'')+'</div></div>';
        return}
      var sl=stu?weekSlides(wC,w):[];
      if(!yay){html+='<div class="lock"><span class="wn">'+w+'. hafta</span><span class="wt">'+esc(title)+'</span><span>Henüz yayınlanmadı</span></div>'+(sl.length?'<div class="card flat" style="margin:-4px 0 8px;display:grid;gap:10px">'+slaytBlok(sl)+'</div>':'');return}
      var open=key in wOpen?wOpen[key]:w===WEEK;
      var d=subs.filter(function(_,j){return wDone[key+'-'+j]}).length;dn+=d;tot+=subs.length;
      var all=subs.length>0&&d===subs.length;
      html+='<details class="wk" data-k="'+key+'"'+(open?' open':'')+'><summary><span class="wn">'+w+'. hafta</span><span class="wt">'+esc(title)+'</span><span class="muted" style="font-size:13.5px">'+d+'/'+subs.length+'</span>'+(sl.length?'<span class="pill acc">'+sl.length+' slayt</span>':'')+'<span class="pill '+(all?'good':'warn')+'">'+(all?'Tamamlandı':'Devam ediyor')+'</span></summary><div class="wh"><span class="lbl">Konu başlıkları</span>'+
        (subs.length?subs.map(function(x,j){var id=key+'-'+j;return '<label><input type="checkbox" data-wi="'+id+'"'+(wDone[id]?' checked':'')+'> '+esc(x)+'</label>'}).join(''):'<p class="muted">Eğitmen bu hafta için henüz konu başlığı eklemedi.</p>')+slaytBlok(sl)+'</div></details>';
    });
    if(!stu)html+='<button class="btn ghost sm" data-act="wadd">＋ Hafta ekle</button>';
    if(!n)html='<p class="muted">Bu derste henüz hafta yok.</p>'+html;
    $('#w-list').innerHTML=html;
    $('#w-p').textContent=stu?'Yayınlanan haftalarda '+tot+' konudan '+dn+' tanesini tamamladın.':pubCount(wC)+' hafta yayında, '+(n-pubCount(wC))+' hafta taslak. Haftaları sırayla yazıp “Kaydet ve yayınla” ile öğrencilere aç.';
  }
  
  /* ---------- Ders materyalleri (hocaların canlı derste anlattığı slaytlar) ---------- */
  var mC='all',mQ='',mView=null,mShare=null;
  var sesKey=function(s){return s.c+s.d+s.t};
  /* oturumun ait olduğu hafta (tarihli ise tarihinden, değilse aktif haftadan); dersin hafta sayısını aşmaz */
  var sessW=function(s){var w=s.date?weekOf(pdate(s.date)):AWEEK;return Math.min(w,(TITLES[s.c]||[]).length||14)};
  var slidesOf=function(m){
    var subs=(SUB[m.c]&&SUB[m.c][m.w-1])?SUB[m.c][m.w-1].split('|'):['Ders konusu: '+m.t];
    var a=[{t:m.t,s:C[m.c].name+' · '+m.w+'. hafta',cover:true}];
    subs.forEach(function(s,i){a.push({t:s,s:'Canlı derste anlatılan konu '+(i+1)+' / '+subs.length})});
    a.push({t:'Özet',s:'Bu haftanın konuları kısaca tekrar edildi. Sorularını canlı ders sırasında ya da duyurular üzerinden iletebilirsin.'});
    return a;
  };
  R.materyal=function(){
    var cs=visCourses(),tch=ROLE==='t',share='';
    if(tch){
      var L=liveList().filter(inWk).slice().sort(function(a,b){return a.d-b.d||(a.t<b.t?-1:1)});
      share='<div class="card" style="margin-bottom:18px"><h2>Bu haftanın derslerine slayt paylaş</h2><p class="muted" style="margin-bottom:6px;font-size:14.5px">Ders adı, günü ve saati canlı ders programından gelir. Anlattığın dersi seç, slaytı yükle.</p><ul class="list">'+
      L.map(function(s){
        var li=LIVE.indexOf(s),date=addDays(AMON,s.d),n=MAT.filter(function(m){return m.key===sesKey(s)&&m.w===sessW(s)&&!!SES&&m.by===SES.egitmenId}).length;
        var row='<li style="flex-wrap:wrap"><span style="flex:1;min-width:200px"><b>'+C[s.c].name+'</b> · '+esc(s.k)+'<br><span class="muted" style="font-size:14px">'+DAYS[s.d]+', '+fShort.format(date)+' · '+s.t+' · '+sessW(s)+'. hafta</span></span><span class="row" style="gap:8px">'+
          (s.cancel?'<span class="pill bad">İptal edildi</span>':(n?'<span class="pill good">Paylaşıldı</span>':'<span class="pill mute">Slayt yok</span>')+'<button class="btn sm'+(mShare===li?'':' ghost')+'" data-act="mshare" data-v="'+li+'">'+(mShare===li?'Vazgeç':'Slayt paylaş')+'</button>')+'</span></li>';
        if(mShare===li&&!s.cancel)row+='<li style="display:block"><form class="msf grid g2" data-li="'+li+'" style="gap:12px;align-items:end" novalidate><div class="field"><label for="ms-t">Sunum başlığı</label><input id="ms-t" value="'+esc(s.k)+'"></div><div class="field"><label for="ms-f">Slayt dosyası</label><input id="ms-f" type="file" accept=".ppt,.pptx,.key,.odp,.pdf"></div><div class="row"><button class="btn" type="submit">Öğrencilerle paylaş</button><span class="err" id="ms-e"></span></div></form></li>';
        return row}).join('')+'</ul></div>';
    }
    $('#v-materyal').innerHTML=head('Ders materyalleri','Öğretim elemanları canlı derste anlattıkları konuların slaytlarını ders sonrasında burada paylaşır.')+
    share+'<div id="m-view"></div><div class="grid g2" style="max-width:760px;margin-bottom:16px"><div class="field"><label for="m-c">Ders</label><select id="m-c"><option value="all">Tüm dersler</option>'+cs.map(function(c){return '<option value="'+c+'">'+C[c].name+'</option>'}).join('')+'</select></div><div class="field"><label for="m-q">Ara</label><input id="m-q" type="search" placeholder="Sunum adı"></div></div>'+
    '<div class="card flat tw" style="padding:0"><table><thead><tr><th>Slayt</th><th>Ders</th><th class="num">Hafta</th><th>Paylaşan</th><th>Paylaşım tarihi</th><th></th></tr></thead><tbody id="m-res"></tbody></table></div>';
    if(mC!=='all'&&cs.indexOf(mC)<0)mC='all';
    $('#m-c').value=mC;$('#m-q').value=mQ;updMat();
  };
  function updMat(){
    var cs=visCourses(),q=mQ.toLowerCase(),mid=SES&&SES.egitmenId;
    var list=MAT.map(function(m,i){return Object.assign({i:i},m)}).filter(function(m){return cs.indexOf(m.c)>=0&&(ROLE!=='t'||(!!mid&&m.by===mid))&&(mC==='all'||m.c===mC)&&(!q||m.t.toLowerCase().indexOf(q)>=0)})
      .sort(function(a,b){return a.ago-b.ago||b.w-a.w});
    $('#m-res').innerHTML=list.length?list.map(function(m){return '<tr><td><b>'+esc(m.t)+'</b>'+(m.fresh?' <span class="pill acc">Yeni</span>':'')+'<br><span class="muted" style="font-size:13.5px">'+esc(m.f)+(m.n?' · '+m.n+' slayt':'')+(m.ses?' · Canlı ders: '+esc(m.ses):'')+'</span></td><td>'+dot(m.c)+C[m.c].name+'</td><td class="num">'+m.w+'</td><td>'+C[m.c].hoca+'</td><td>'+(m.ago===0?'Bugün':fShort.format(addDays(TODAY,-m.ago)))+'</td><td><button class="btn sm '+(mView&&mView.i===m.i?'':'ghost')+'" data-act="mview" data-v="'+m.i+'">Slaytı görüntüle</button></td></tr>'}).join(''):'<tr><td colspan="6" class="muted">Bu süzgece uyan slayt yok.</td></tr>';
    var box=$('#m-view');if(!box)return;
    if(!mView){box.innerHTML='';return}
    var m=MAT[mView.i],sl=slidesOf(m),s=sl[mView.s];
    box.innerHTML='<div class="card" style="margin-bottom:18px"><div class="row" style="justify-content:space-between"><span class="muted" style="font-size:14px">'+esc(m.f)+' · '+C[m.c].hoca+'</span><button class="btn ghost sm" data-act="mclose">Kapat</button></div>'+
      '<div class="slide'+(s.cover?' cover':'')+'"><small>'+(s.cover?'çağrı · Ders sunumu':C[m.c].name)+'</small><h3>'+esc(s.t)+'</h3><p>'+esc(s.s)+'</p></div>'+
      '<div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost sm" data-act="mprev"'+(mView.s===0?' disabled style="opacity:.5"':'')+'>Önceki</button><span class="muted" style="font-variant-numeric:tabular-nums">Slayt '+(mView.s+1)+' / '+sl.length+'</span><button class="btn sm" data-act="mnext"'+(mView.s===sl.length-1?' disabled style="opacity:.5"':'')+'>Sonraki</button></div></div>';
  }
  /* ---------- Canlı ders takvimi (Pazartesi–Cuma) ---------- */
  var REM={},REM_LEAD=5*60000,CPROMPT=null,PEND=[];
  function notify(title,body){
    var box=$('#notifs'),n=document.createElement('div');n.className='notif';n.setAttribute('role','alert');
    n.innerHTML='<b>'+esc(title)+'</b><span>'+esc(body)+'</span><button class="btn light sm" data-act="ndis">Tamam</button>';
    box.appendChild(n);setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n)},25000);
  }
  function checkRem(){
    var now=Date.now();
    Object.keys(REM).forEach(function(k){var r=REM[k];if(!r||r.done||ROLE!=='s')return;
      var s=LIVE[r.li];if(!s||s.cancel){delete REM[k];return}
      var diff=r.at-now;
      if(diff<=0){r.done=true;return}
      if(diff<=REM_LEAD){r.done=true;
        notify('5 dakika sonra ders başlıyor',C[r.c].name+' · saat '+r.t+' · '+r.k);
        if(PAGE==='canli')R.canli()}});
  }
  R.canli=function(){
    var m=AMON,nx=sessions().filter(function(s){return s.at>=NOW})[0],L=liveList().filter(inWk),tch=ROLE==='t';
    var cols=DAYS.slice(0,5).map(function(dn,i){
      var date=addDays(m,i),isT=date.getTime()===TODAY.getTime();
      var ses=L.filter(function(s){return s.d===i}).sort(function(a,b){return a.t<b.t?-1:1}).map(function(s){
        var p=s.t.split(':'),at=new Date(date);at.setHours(+p[0],+p[1],0,0);var past=at<NOW,li=LIVE.indexOf(s),key=s.c+i+s.t,r=REM[key],btn;
        var st='style="align-self:flex-start"';
        if(s.cancel)btn='<span class="pill bad" '+st+'>İptal edildi</span>'+(tch&&!past?'<button class="btn sm ghost" '+st+' data-act="cundo" data-v="'+li+'">İptali geri al</button>':'');
        else if(past)btn='<span class="pill mute" '+st+'>Tamamlandı</span>';
        else if(tch)btn='<button class="btn sm ghost" '+st+' data-act="cancel" data-v="'+li+'">Dersi iptal et</button>';
        else{var rt=new Date(at.getTime()-REM_LEAD);
          btn='<button class="btn sm '+(r?'on':'ghost')+'" '+st+' data-act="rem" data-v="'+key+'" data-at="'+at.getTime()+'" data-li="'+li+'" data-c="'+s.c+'" data-t="'+s.t+'" data-k="'+esc(s.k)+'" aria-pressed="'+!!r+'">'+(r?(r.done?'Bildirim gönderildi':'Hatırlatıcı açık · '+pad2(rt.getHours())+':'+pad2(rt.getMinutes())):'Hatırlat')+'</button>'}
        return '<div class="ses'+(s.cancel?' cx':'')+'"><span class="tm">'+s.t+'</span><span>'+dot(s.c)+'<b>'+C[s.c].name+'</b></span><span class="muted" style="font-size:14px">'+esc(s.k)+'</span>'+(s.extra?'<span class="pill acc" '+st+'>Yeni eklendi</span>':'')+btn+'</div>'});
      return '<div class="day'+(isT?' today':'')+'"><h3>'+dn+'<small>'+fDate.format(date)+(isT?' · bugün':'')+'</small></h3>'+(ses.join('')||'<span class="muted">Ders yok</span>')+'</div>'});
    var ps=tch&&CPROMPT!=null?LIVE[CPROMPT]:null;
    $('#v-canli').innerHTML=head('Canlı ders takvimi','Haftanın beş günü, bu haftanın oturumları'+(tch?'. Yeni canlı ders ekleyebilir, başlamamış bir dersi iptal edebilirsin.':'. Hatırlatıcıyı açtığın ders başlamadan 5 dakika önce sağ üstte bildirim olarak gelir.'))+
    (ps?'<div class="card prompt"><span><b>Ders iptal edildi:</b> '+C[ps.c].name+' · '+DAYS[ps.d]+' '+ps.t+'<br><span class="muted">Öğrencilere bilgi mesajı iletilsin mi?</span></span><span class="row"><button class="btn sm" data-act="cmsg">Bilgi mesajı ilet</button><button class="xbtn" data-act="cx" aria-label="Mesaj iletme, kapat" title="Mesaj iletme">×</button></span></div>':'')+
    (nx?'<div class="card" style="margin-bottom:16px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:space-between"><span><span class="eyebrow">Sıradaki oturum</span><br><b>'+C[nx.c].name+'</b> · '+relDay(nx.at)+' '+nx.t+'</span><span class="pill info">Oturuma 15 dk kala giriş bağlantısı açılır</span></div>':'')+'<div class="tw"><div class="cal">'+cols.join('')+'</div></div>'+(tch?liveForm()+'<div class="sec card"><h2>Son 6 canlı ders katılımı</h2>'+vbars(ATT.map(function(v,i){return {l:(i+1)+'. ders',v:v,cur:i===5}}),100,[0,50,100],'%')+'</div>':'');
  };
  
  /* ---------- Ödevler ---------- */
  var oFlt='all',oOpen=null;
  R.odev=function(){
    if(ROLE==='t')return hocaOdev();
    var list=ODEVS().filter(function(o){return oFlt==='all'||(oFlt==='sub'?o.sub:oFlt==='late'?(!o.sub&&o.d<0):oFlt==='today'?(!o.sub&&o.d===0):(!o.sub&&o.d>=0))}).sort(function(a,b){return a.d-b.d});
    $('#v-odev').innerHTML=head('Ödevler','Bir ödevin başlığına tıklayınca konusunu görür ve dosyanı yüklersin.')+
    '<div class="chips">'+chips([['all','Tümü'],['wait','Bekleyen'],['sub','Tamamlanan'],['late','Geciken'],['today','Bugün son gün']],oFlt,'oflt')+'</div>'+
    '<div class="card flat tw" style="padding:0"><table><thead><tr><th>Ödev</th><th>Son tarih</th><th>Durum</th></tr></thead><tbody>'+
    (list.length?list.map(function(o){var s=odevLbl(o),open=oOpen===o.id;
      var up=o.sub?'<p class="muted">Teslim ettiğin dosya: <b>'+esc(o.file||'—')+'</b>'+(o.puan!=null?' · Notun: <b>'+o.puan+'</b>':'')+'</p>':(o.d<0?'<p class="muted">Teslim süresi doldu; bu ödev için dosya yüklenemez.</p>':'<label class="btn sm file"><input type="file" data-odev="'+o.id+'">Dosya yükle</label><p class="muted" style="font-size:13.5px;margin-top:6px">Dosyanı seçtiğinde ödev teslim edilmiş olur.</p>');
      return '<tr><td><button class="lnk" data-act="oopen" data-v="'+o.id+'" aria-expanded="'+open+'"><span aria-hidden="true">'+(open?'▾':'▸')+'</span> <b>'+esc(o.t)+'</b></button>'+(o.fresh?' <span class="pill acc">Yeni</span>':'')+'<br><span class="muted" style="font-size:13.5px">'+C[o.c].name+' · '+C[o.c].hoca+'</span></td><td>'+dueDate(o)+'</td><td><span class="pill '+s.p+'">'+s.t+'</span></td></tr>'+
      (open?'<tr class="det"><td colspan="3"><span class="lbl">Ödevin konusu</span><p style="max-width:70ch">'+(o.desc?esc(o.desc):'Konu açıklaması eklenmemiş.')+'</p>'+(o.att?'<span class="att">Ek: '+esc(o.att)+'</span>':'')+'<div style="margin-top:12px">'+up+'</div></td></tr>':'')}).join(''):'<tr><td colspan="3" class="muted">Bu süzgece uyan ödev yok.</td></tr>')+'</tbody></table></div>';
  };
  
  /* ---------- Sınav ve quiz ---------- */
  var QUIZZES=[];
  var ORIG6=['itt','alg','vt','ag','tdil','ing'];
  var EXAMS=[
  {c:'itt',d:28,s:'45 dk'},{c:'alg',d:29,s:'45 dk'},{c:'vt',d:30,s:'45 dk'},{c:'ag',d:31,s:'45 dk'},{c:'tdil',d:33,s:'30 dk'},{c:'ing',d:34,s:'30 dk'}];
  /* sınav listesi ve quizler yalnızca öğrenciye atanan derslerin adlarıyla gösterilir */
  function examList(){var ex=EXAMS.filter(function(e){return MY.indexOf(e.c)>=0});
    MY.forEach(function(id,i){if(!ex.some(function(e){return e.c===id}))ex.push({c:id,d:28+((i*2+3)%9),s:(C[id]&&C[id].akts<=2)?'30 dk':'45 dk'})});
    return exFin(ex)}
  function autoQuiz(id,ix){return null}
  function quizList(){var q=QUIZZES.filter(function(z){return MY.indexOf(z.c)>=0});
    MY.forEach(function(id,i){if(ORIG6.indexOf(id)>=0||q.some(function(z){return z.c===id}))return;var a=autoQuiz(id,i);if(a)q.push(a)});return q}
  var QSEC=180;
  var Q={qz:null,i:0,ans:[],done:false,on:false,left:QSEC,iv:null};
  R.sinav=function(){
    if(ROLE==='t')return hocaSinav();
    $('#v-sinav').innerHTML=head('Sınav ve quiz','Açık quizleri çöz, yaklaşan sınavlarını gör.')+
    '<div class="grid g2" style="align-items:start"><div class="card" id="qz"></div><div class="card"><h2>Sınavlar</h2><ul class="list">'+examList().map(function(e){return examRow(e,false)}).join('')+'</ul></div></div>';
    drawQ();
  };
  function qEnd(){
    clearInterval(Q.iv);Q.done=true;var qz=Q.qz;
    var sc=qz.qs.filter(function(q,i){return Q.ans[i]===q.a}).length,pc=Math.round(sc/qz.qs.length*100);
    var ex=QUIZ_RES.filter(function(r){return r.c===qz.c&&r.n===qz.n})[0];
    /* sonuç eğitmenin "Sonuçlar ve notlar" ekranı için ortak depoya da yazılır */
    if(SES&&SES.ogrenciId){var qa=qResAll();(qa[qz.id]=qa[qz.id]||{})[SES.ogrenciId]={n:((ME.ad||'')+' '+(ME.soyad||'')).trim()||UID,p:pc,at:Date.now()};try{localStorage.setItem(QRK,JSON.stringify(qa))}catch(x){}}
    var cl0=qz.custom?(quizCl(qz)||pc):qz.cl;
    if(ex){ex.own=pc;if(qz.custom)ex.cl=cl0}else QUIZ_RES.push({c:qz.c,n:qz.n,own:pc,cl:cl0});
    drawQ();
  }
  function drawQ(){
    var b=$('#qz');if(!b)return;
    if(!Q.on){
      b.innerHTML='<h2>Açık quizler</h2><p class="muted" style="margin-bottom:6px;font-size:14.5px">Soru sayısı ve süre her quizin yanında yazar. Bitirdiğinde başarı yüzdeni görürsün.</p><ul class="list">'+
      quizList().map(function(z){var r=QUIZ_RES.filter(function(x){return x.c===z.c&&x.n===z.n})[0];
        return '<li><span><b>'+C[z.c].name+' · '+esc(z.n)+'</b><br><span class="muted" style="font-size:14px">'+z.qs.length+' soru · '+(z.min||3)+' dakika'+(r?' · son sonucun %'+r.own:'')+'</span></span><button class="btn sm'+(r?' ghost':'')+'" data-act="qstart" data-v="'+z.id+'">'+(r?'Yeniden çöz':'Başla')+'</button></li>'}).join('')+'</ul>';return}
    var qz=Q.qz;
    if(Q.done){
      var sc=qz.qs.filter(function(q,i){return Q.ans[i]===q.a}).length,pc=Math.round(sc/qz.qs.length*100);
      b.innerHTML='<p class="eyebrow">'+C[qz.c].name+' · '+esc(qz.n)+'</p><div class="pct">%'+pc+' <small>başarı</small></div><p class="muted" style="margin:6px 0 10px">'+qz.qs.length+' sorudan '+sc+' tanesini doğru yanıtladın. '+(quizCl(qz)!=null?'Sınıf ortalaması %'+quizCl(qz)+'.':'')+'</p><div class="bar" style="margin-bottom:18px"><i style="width:'+pc+'%;background:var(--primary)"></i></div>'+
      qz.qs.map(function(q,i){var ok=Q.ans[i]===q.a;return '<div style="margin-bottom:14px"><b>'+(i+1)+'. '+esc(q.q)+'</b><div class="opt '+(ok?'correct':'wrong')+'" style="cursor:default"><b>'+(ok?'✓':'✗')+'</b><span>Cevabın: '+(Q.ans[i]==null?'Boş':esc(q.o[Q.ans[i]]))+'</span></div>'+(ok?'':'<div class="opt correct" style="cursor:default"><b>✓</b><span>Doğru cevap: '+esc(q.o[q.a])+'</span></div>')+(q.e?'<p class="muted" style="font-size:14px;margin-top:6px">'+esc(q.e)+'</p>':'')+'</div>'}).join('')+
      '<div class="row"><button class="btn" data-act="qlist">Quiz listesi</button><button class="btn ghost" data-go="basari">Başarı durumum</button></div>';return}
    var q=qz.qs[Q.i],L='ABCD';
    b.innerHTML='<div class="row" style="justify-content:space-between"><span class="eyebrow">'+C[qz.c].name+' · '+esc(qz.n)+' · Soru '+(Q.i+1)+' / '+qz.qs.length+'</span><span class="qtimer" id="qt" aria-label="Kalan süre">'+fmtT(Q.left)+'</span></div>'+
    '<div class="dots">'+qz.qs.map(function(_,i){return '<i class="'+(i===Q.i?'c':Q.ans[i]!=null?'d':'')+'"></i>'}).join('')+'</div><h3 style="font-size:19px">'+esc(q.q)+'</h3>'+
    q.o.map(function(o,i){return '<button class="opt" data-act="qans" data-v="'+i+'" aria-pressed="'+(Q.ans[Q.i]===i)+'"><b>'+L[i]+'</b><span>'+esc(o)+'</span></button>'}).join('')+
    '<div class="row" style="margin-top:18px;justify-content:space-between"><button class="btn ghost" data-act="qprev"'+(Q.i===0?' disabled style="opacity:.5"':'')+'>Önceki</button>'+(Q.i<qz.qs.length-1?'<button class="btn" data-act="qnext">Sonraki</button>':'<button class="btn" data-act="qfin">Quizi bitir</button>')+'</div>';
  }
  function fmtT(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
  function qStart(id){clearInterval(Q.iv);
    var z=quizList().filter(function(x){return x.id===id})[0];if(!z)return;
    Q={qz:z,i:0,ans:[],done:false,on:true,left:(z.min||3)*60,iv:null};
    Q.iv=setInterval(function(){Q.left--;var t=$('#qt');if(t)t.textContent=fmtT(Q.left);if(Q.left<=0)qEnd()},1000);drawQ()}
  
  /* ---------- Duyurular ---------- */
  var dFlt='all';
  function annForm(){
    return '<div class="card" style="margin-bottom:22px"><h2>Duyuru yayınla</h2><form id="annf" class="grid g2" style="gap:14px" novalidate><div class="field"><label for="a-t">Başlık</label><input id="a-t"></div><div class="field"><label for="a-c">Kategori</label><select id="a-c"><option>Ders</option><option>Sınav</option><option>Genel</option><option>Teknik</option></select></div><div class="field" style="grid-column:1/-1"><label for="a-b">Metin</label><textarea id="a-b"></textarea></div><div class="err" id="a-e" style="grid-column:1/-1"></div><div><button class="btn" type="submit">Yayınla</button></div></form></div><h2 style="margin:0 0 12px">Yayınlanan duyurular</h2>';
  }
  R.duyuru=function(){
    var list=DUY.filter(function(a){return dFlt==='all'||a.cat===dFlt}).sort(function(a,b){return (b.pin?1:0)-(a.pin?1:0)||b.d-a.d});
    var stu=ROLE!=='t';
    $('#v-duyuru').innerHTML=head('Duyurular',stu?(unread()?unread()+' okunmamış duyurun var.':'Tüm duyuruları okudun.'):'Öğrencilere duyuru yayınla; yayınladığın duyurular aşağıda listelenir.')+
    (stu?'':annForm())+'<div class="chips">'+chips([['all','Tümü'],['Ders','Ders'],['Sınav','Sınav'],['Genel','Genel'],['Teknik','Teknik']],dFlt,'dflt')+'</div>'+
    '<div class="card flat" style="padding:0 0">'+(list.length?'<ul class="list">'+list.map(function(a){return '<li style="padding:14px 4px"><div style="flex:1;min-width:0"><button class="chip" data-act="dopen" data-v="'+a.id+'" style="border:0;background:none;padding:0;text-align:left;font:'+(isRead(a)||!stu?'500':'700')+' 16px var(--body)" aria-expanded="'+!!a.open+'">'+(isRead(a)||!stu?'':'<span class="pill warn">Yeni</span> ')+(a.pin?'<span class="pill bad">Sabit</span> ':'')+esc(a.t)+'</button>'+(a.open?'<p class="muted" style="margin-top:6px;max-width:70ch">'+esc(a.b)+'</p>':'')+'</div><span style="text-align:right"><span class="pill info">'+a.cat+'</span><br><span class="when">'+fShort.format(addDays(TODAY,a.d))+'</span></span></li>'}).join('')+'</ul>':'<p class="muted" style="padding:16px 0">Bu kategoride duyuru yok.</p>')+'</div>';
    updBadge();
  };
  /* ---------- Başarı durumum ---------- */
  R.basari=function(){
    if(!MY.length){$('#v-basari').innerHTML=head('Başarı durumum','Sınıfına henüz ders atanmadığı için gösterilecek başarı verisi yok.');return}
    var QR=QUIZ_RES.filter(function(r){return MY.indexOf(r.c)>=0}),MO=ODEVS();
    var rows=MY.map(function(id){return {id:id,q:quizOf(id),g:GR[id],a:courseAvg(id)}});
    var gen=mean(rows.map(function(r){return r.a.me})),genCl=mean(rows.map(function(r){return r.a.cl}));
    var qAll=mean(QR.map(function(r){return r.own})),qCl=mean(QR.map(function(r){return r.cl}));
    var kat=mean(rows.map(function(r){return r.g.k}));
    var low=rows.slice().sort(function(a,b){return a.a.me-b.a.me})[0];
    var below=QR.filter(function(r){return r.own<r.cl});
    var tips=['En düşük ortalaman '+C[low.id].name+' dersinde (%'+low.a.me+'). Bu hafta konu başlıklarını gözden geçir.'];
    below.slice(0,2).forEach(function(r){tips.push(C[r.c].name+' '+r.n+' sonucun (%'+r.own+') sınıf ortalamasının (%'+r.cl+') altında.')});
    ODEVS().filter(function(o){return !o.sub&&o.d<0}).forEach(function(o){tips.push(C[o.c].name+' dersinde teslim süresi geçen bir ödevin var: '+esc(o.t)+'.')});
    tips.push('Bu haftaki çalışma süren hedefin altında; çalışma takviminden iki oturum daha ekleyebilirsin.');
    var cmp=function(label,sub,me,cl){return '<div class="r"><span>'+label+(sub?'<br><span class="muted" style="font-size:13px">'+sub+'</span>':'')+'</span><div class="tr" role="img" aria-label="'+esc(label)+(sub?' '+sub:'')+': sen %'+me+', sınıf %'+cl+'"><i class="me" style="width:'+me+'%"></i><i class="cl" style="width:'+cl+'%"></i></div><span class="vals"><b>%'+me+'</b><br>sınıf %'+cl+'</span></div>'};
    var leg='<div class="legend"><span><i style="background:var(--primary)"></i>Sen</span><span><i style="background:var(--accent)"></i>Sınıf ortalaması</span></div>';
    $('#v-basari').innerHTML=head('Başarı durumum','Şimdilik quiz ve ödev notların ortalamaya dahil.')+
    '<div class="card"><div class="stats"><div><b>'+gen+'</b><span>Mevcut ortalama · sınıf '+genCl+'</span></div><div><b>%'+qAll+'</b><span>Quiz başarın · sınıf %'+qCl+'</span></div><div><b>%'+kat+'</b><span>Canlı ders katılımı</span></div><div><b>'+MO.filter(function(o){return o.sub}).length+' / '+MO.length+'</b><span>Teslim edilen ödev</span></div></div></div>'+
    '<div class="sec"><h2>Ders notların</h2><div class="card flat tw" style="padding:0"><table><thead><tr><th>Ders</th><th class="num">Quiz ort.</th><th class="num">Ödev</th><th class="num">Vize</th><th class="num">Final</th><th class="num">Ortalama</th></tr></thead><tbody>'+
    rows.map(function(r){return '<tr><td>'+dot(r.id)+'<b>'+C[r.id].name+'</b></td><td class="num">%'+r.q.own+'</td><td class="num">'+(r.g.o==null?'—':r.g.o)+'</td><td class="num">—</td><td class="num">—</td><td class="num"><b>'+r.a.me+'</b></td></tr>'}).join('')+'</tbody></table></div></div>'+
    '<div class="sec grid g2" style="align-items:start"><div class="card"><h2>Quiz başarı oranların</h2>'+leg+'<div class="cmp">'+
    QR.map(function(r){return cmp(dot(r.c)+C[r.c].name,r.n,r.own,r.cl)}).join('')+'</div><p class="muted" style="font-size:13px;margin-top:10px">Çizgiler 25 puan aralıklıdır (0–100). Yeni bir quiz çözdüğünde burada görünür.</p></div>'+
    '<div class="card"><h2>Ders ortalaman ve sınıf ortalaması</h2>'+leg+'<div class="cmp">'+
    rows.map(function(r){return cmp(dot(r.id)+C[r.id].name,'',r.a.me,r.a.cl)}).join('')+'</div></div></div>'+
    '<div class="sec grid g2" style="align-items:start"><div class="card"><h2>Haftalık çalışma süren (saat)</h2>'+vbars(STUDY.map(function(v,i){return {l:(WEEK-5+i>0?WEEK-5+i:i+1)+'. hf',v:v,cur:i===5}}),10,[0,5,10],'')+'<p class="muted" style="font-size:13px;margin-top:10px">Hedef: haftada 8 saat. Son sütun devam eden haftadır.</p></div>'+
    '<div class="card"><h2>Öğrenme analitiği önerileri</h2><ul class="list">'+tips.map(function(t){return '<li><span>'+t+'</span></li>'}).join('')+'</ul></div></div>';
  };
  
  /* ---------- Dijital ajanda (öğrenciye özel; ajanda/ klasöründeki bağımsız sayfa) ---------- */
  R.ajanda=function(){
    $('#v-ajanda').innerHTML=head('Dijital ajanda','Ajandaya tıkla, aç ve günlük görevlerini planla. Notların bu tarayıcıda hesabına özel saklanır.')+
    '<iframe class="ajanda-fr" src="ajanda/index.html?u='+encodeURIComponent(UID||'')+'" title="Dijital ajanda" loading="lazy" style="display:block;width:100%;height:calc(100vh - 230px);min-height:480px;border:1px solid var(--line);border-radius:14px;background:#174a5b"></iframe>';
  };
  /* ---------- Çalışma takvimi ---------- */
  var PLAN=[
  {id:1,day:0,start:'18:00',dur:60,c:'alg',topic:'Döngü alıştırmaları'},
  {id:2,day:1,start:'17:30',dur:90,c:'vt',topic:'ER diyagramı ödevi'},
  {id:3,day:2,start:'17:00',dur:60,c:'itt',topic:'CSS Grid tekrarı'},
  {id:4,day:3,start:'18:30',dur:45,c:'ag',topic:'OSI tablosu'},
  {id:5,day:5,start:'14:00',dur:120,c:'itt',topic:'Duyarlı menü ödevi'},
  {id:6,day:6,start:'10:00',dur:60,c:'ing',topic:'Writing taslağı'}];
  try{var sv=JSON.parse(localStorage.getItem(UKEY+'_plan')||'null');if(Array.isArray(sv))PLAN=sv}catch(e){}
  function savePlan(){try{localStorage.setItem(UKEY+'_plan',JSON.stringify(PLAN))}catch(e){}}
  R.takvim=function(){
    $('#v-takvim').innerHTML=head('Çalışma takvimi','Haftalık çalışma oturumlarını planla. Planın bu tarayıcıda saklanır.')+
    '<div class="card" style="margin-bottom:18px"><form id="pf" class="grid g4" style="gap:12px;align-items:end" novalidate>'+
    '<div class="field"><label for="p-d">Gün</label><select id="p-d">'+DAYS.map(function(d,i){return '<option value="'+i+'">'+d+'</option>'}).join('')+'</select></div>'+
    '<div class="field"><label for="p-s">Başlangıç</label><input id="p-s" type="time" value="18:00"></div>'+
    '<div class="field"><label for="p-u">Süre</label><select id="p-u"><option value="30">30 dk</option><option value="45">45 dk</option><option value="60" selected>60 dk</option><option value="90">90 dk</option><option value="120">120 dk</option></select></div>'+
    '<div class="field"><label for="p-c">Ders</label><select id="p-c">'+MY.map(function(c){return '<option value="'+c+'">'+C[c].name+'</option>'}).join('')+'</select></div>'+
    '<div class="field" style="grid-column:1/-1"><label for="p-t">Konu</label><input id="p-t" placeholder="Ne çalışacaksın?"></div>'+
    '<div class="row"><button class="btn" type="submit">Plana ekle</button><span class="err" id="p-e"></span></div></form></div><div id="pl"></div>';
    drawPlan();
  };
  function drawPlan(){
    var h=PLAN.reduce(function(s,p){return s+p.dur},0)/60,dn=PLAN.filter(function(p){return p.done}).reduce(function(s,p){return s+p.dur},0)/60,goal=8;
    var by={};PLAN.forEach(function(p){by[p.c]=(by[p.c]||0)+p.dur/60});
    var mx=Math.max.apply(null,Object.keys(by).map(function(k){return by[k]}).concat([1]));
    var f1=function(x){return x.toFixed(1).replace('.',',')};
    $('#pl').innerHTML='<div class="tw"><div class="plan">'+DAYS.map(function(d,i){var bl=PLAN.filter(function(p){return p.day===i}).sort(function(a,b){return a.start<b.start?-1:1});
      return '<div class="pday"><h3>'+d+'</h3>'+(bl.map(function(p){return '<div class="blk'+(p.done?' dn':'')+'"><b>'+p.start+' · '+p.dur+' dk</b><span>'+dot(p.c)+C[p.c].name+'</span><span class="muted">'+esc(p.topic||'')+'</span><label class="tick"><input type="checkbox" data-pdone="'+p.id+'"'+(p.done?' checked':'')+'> Tamamlandı</label><button data-act="pdel" data-v="'+p.id+'">Sil</button></div>'}).join('')||'<span class="none">Planlı çalışma yok</span>')+'</div>'}).join('')+'</div></div>'+
    '<div class="sec grid g2"><div class="card"><h2>Haftalık hedef</h2><p><b>'+f1(dn)+'</b> / '+goal+' saat tamamlandı · '+f1(h)+' saat planlandı</p><div class="bar" style="margin-top:8px"><i style="width:'+Math.min(100,dn/goal*100)+'%"></i></div></div>'+
    '<div class="card"><h2>Derse göre dağılım</h2><div class="cmp" style="gap:10px">'+(Object.keys(by).map(function(k){return '<div class="r" style="grid-template-columns:minmax(90px,170px) minmax(0,1fr) 44px"><span>'+dot(k)+C[k].name+'</span><div class="bar"><i style="width:'+(by[k]/mx*100)+'%;background:var(--primary)"></i></div><span style="font-variant-numeric:tabular-nums">'+f1(by[k])+' sa</span></div>'}).join('')||'<span class="muted">Henüz plan yok.</span>')+'</div></div></div>';
  }
  
  /* ---------- events ---------- */
  document.addEventListener('click',function(e){
    var nv=e.target.closest('a[data-nav]');if(nv){e.preventDefault();show(nv.dataset.nav);return}
    var g=e.target.closest('[data-go]');if(g){if(g.dataset.course&&C[g.dataset.course])wC=g.dataset.course;if(g.dataset.otab)tTab=g.dataset.otab;go(g.dataset.go);return}
    var a=e.target.closest('[data-act]');if(!a)return;
    var v=a.dataset.v;
    switch(a.dataset.act){
      case 'logout':leave();break;
      case 'kopen':kOpen=kOpen===v?null:v;updKat();if(kOpen){try{$('#k-det').scrollIntoView({behavior:'smooth',block:'nearest'})}catch(x){}}break;
      case 'kclose':kOpen=null;updKat();break;
      case 'mview':mView={i:+v,s:0};updMat();try{$('#m-view').scrollIntoView({behavior:'smooth',block:'nearest'})}catch(x){}break;
      case 'mclose':mView=null;updMat();break;
      case 'wslide':mC='all';mQ='';mView={i:+v,s:0};go('materyal');break;
      case 'mprev':if(mView.s>0)mView.s--;updMat();break;
      case 'mnext':if(mView.s<slidesOf(MAT[mView.i]).length-1)mView.s++;updMat();break;
      case 'rem':
        if(REM[v]){delete REM[v];R.canli();toast('Hatırlatıcı kapatıldı');break}
        var rat=+a.dataset.at;
        if(rat-Date.now()<=REM_LEAD){toast('Ders 5 dakikadan kısa süre içinde başlıyor; hatırlatıcı kurulamadı');break}
        REM[v]={at:rat,c:a.dataset.c,t:a.dataset.t,k:a.dataset.k,li:+a.dataset.li,done:false};
        R.canli();toast('Hatırlatıcı açıldı: ders başlamadan 5 dakika önce bildirim alacaksın');break;
      case 'ndis':if(a.parentNode&&a.parentNode.parentNode)a.parentNode.parentNode.removeChild(a.parentNode);break;
      case 'oflt':oFlt=v;R.odev();break;
      case 'otab':tTab=v;R.odev();break;
      case 'toopen':tOpen=tOpen===+v?null:+v;R.odev();break;
      case 'tqview':tqOpen=tqOpen===v?null:v;R.sinav();break;
      case 'stab':sTab=v;sEdit=null;R.sinav();break;
      case 'sedit':snEdit(v);break;
      case 'sdel':snDel(v);break;
      case 'sfile':snFile(v);break;
      case 'qbadd':qbAdd();break;
      case 'qbdel':qbDel(a);break;
      case 'qtpl':qTemplate();break;
      case 'sngall':snGradeSave(a.dataset.e);break;
      case 'oopen':oOpen=oOpen===+v?null:+v;R.odev();break;
      case 'dflt':dFlt=v;R.duyuru();break;
      case 'dopen':DUY.forEach(function(x){if(String(x.id)===v){x.open=!x.open;if(ROLE==='s')DREAD[x.id]=true}});R.duyuru();break;
      case 'grade':var inp=$('#g-'+v),n=parseInt(inp.value,10);
        if(isNaN(n)||n<0||n>100){toast('0 ile 100 arasında bir not gir');inp.focus();break}
        var it=queueAll()[+v];if(!it)break;toast(it.n+' için '+n+' notu kaydedildi');
        if(it.src==='q')QUEUE.splice(it.i,1);else{subsMut(function(S){if(S[it.u]&&S[it.u][it.id])S[it.u][it.id].puan=n});
          var tl2=LSK('cagri_teslim')||[];tl2.forEach(function(x){if(x.k===it.u&&x.not==null&&(x.oid!=null?String(x.oid)===String(it.id):x.odev===it.t))x.not=n});SVK('cagri_teslim',tl2)}
        updQueue();break;
      case 'ofile':var qf=queueAll()[+v];if(!qf||!qf.fid){toast('Bu kayıt için yüklenmiş dosya yok');break}openFile(qf.fid,qf.file,qf.ft);break;
      case 'qstart':qStart(v);break;
      case 'qlist':clearInterval(Q.iv);Q.on=false;drawQ();break;
      case 'qans':Q.ans[Q.i]=+v;drawQ();break;
      case 'qnext':Q.i++;drawQ();break;
      case 'qprev':if(Q.i>0)Q.i--;drawQ();break;
      case 'qfin':qEnd();break;
      case 'wpub':haftaOku(+v);PUB[wC+'-'+(+v+1)]=true;haftaKaydet(wC);saveState();updWeeks();toast((+v+1)+'. hafta yayınlandı; öğrencilerde açıldı');break;
      case 'wsave':haftaOku(+v);haftaKaydet(wC);saveState();updWeeks();toast((+v+1)+'. hafta kaydedildi');break;
      case 'wunpub':haftaOku(+v);delete PUB[wC+'-'+(+v+1)];haftaKaydet(wC);saveState();updWeeks();toast((+v+1)+'. hafta yayından kaldırıldı');break;
      case 'wadd':TITLES[wC].forEach(function(_,i){haftaOku(i)});TITLES[wC].push((TITLES[wC].length+1)+'. hafta');SUB[wC].push('');haftaKaydet(wC);saveState();updWeeks();break;
      case 'wdel':TITLES[wC].pop();SUB[wC].pop();delete PUB[wC+'-'+(+v+1)];haftaKaydet(wC);saveState();updWeeks();toast('Hafta silindi');break;
      case 'tadd':tAdd=!tAdd;R.hoca();break;
      case 'cancel':LIVE[+v].cancel=true;extSave(LIVE[+v]);Object.keys(REM).forEach(function(k){if(REM[k].li===+v)delete REM[k]});CPROMPT=+v;R.canli();break;
      case 'cundo':var ucm=liveCakisma(LIVE[+v].c,LIVE[+v].d,LIVE[+v].t,+v);if(ucm){toast(ucm);break}LIVE[+v].cancel=false;extSave(LIVE[+v]);if(CPROMPT===+v)CPROMPT=null;R.canli();toast('Ders iptali geri alındı');break;
      case 'cmsg':var ps=LIVE[CPROMPT],pl=DAYS[ps.d]+', '+fDate.format(addDays(AMON,ps.d))+' '+ps.t;
        DUY.unshift({id:Date.now(),cat:'Ders',t:'Ders iptal edilmiştir: '+C[ps.c].name,d:0,pin:true,open:true,read:false,b:pl+' tarihli '+C[ps.c].name+' canlı dersi öğretim elemanı tarafından iptal edilmiştir. Yeni ders tarihi duyurulacaktır.'});
        PEND.push({id:Date.now(),title:'Ders iptal edilmiştir',body:C[ps.c].name+' · '+pl+'. Ayrıntı Duyurular bölümünde.'});CPROMPT=null;R.canli();toast('Bilgi mesajı öğrencilere iletildi');break;
      case 'cx':CPROMPT=null;R.canli();break;
      case 'mshare':mShare=mShare===+v?null:+v;R.materyal();break;
      case 'pdel':PLAN=PLAN.filter(function(p){return String(p.id)!==v});savePlan();drawPlan();break;
    }
  });
  document.addEventListener('input',function(e){
    if(e.target.id==='k-q'){kQ=e.target.value;updKat()}
    if(e.target.id==='m-q'){mQ=e.target.value;updMat()}
  });
  document.addEventListener('change',function(e){
    var t=e.target;
    if(t.id==='w-c'){wC=t.value;updWeeks()}
    else if(t.id==='m-c'){mC=t.value;updMat()}
    else if(t.id==='o-f'){tC=t.value;R.odev()}
    else if(t.id==='s-q'){sResQ=t.value;R.sinav()}
    else if(t.id==='s-e'){sResE=t.value;R.sinav()}
    else if(t.id==='q-csv'&&t.files&&t.files[0]){qCsvLoad(t.files[0]);t.value=''}
    else if(t.dataset&&t.dataset.wi){wDone[t.dataset.wi]=t.checked;updWeeks()}
    else if(t.dataset&&t.dataset.pdone){PLAN.forEach(function(p){if(String(p.id)===t.dataset.pdone)p.done=t.checked});savePlan();drawPlan();if(t.checked)toast('Çalışma tamamlandı olarak işaretlendi')}
    else if(t.dataset&&t.dataset.odev&&t.files&&t.files[0]){var o=ODEV.filter(function(x){return String(x.id)===t.dataset.odev})[0],uf=t.files[0];
      if(!o)return;
      if(((LSK(SUBK)||SUBS||{})[UID]||{})[o.id]){toast('Bu ödev zaten teslim edilmiş');t.value='';return}
      if(uf.size>MAXF){toast('Dosya en fazla 25 MB olabilir');t.value='';return}
      t.value='';teslimEt(o,uf)}
  });
  document.addEventListener('toggle',function(e){var d=e.target;if(d.classList&&d.classList.contains('wk'))wOpen[d.dataset.k]=d.open},true);
  document.addEventListener('submit',function(e){
    e.preventDefault();var id=e.target.id;
    if(id==='annf'){var t=$('#a-t').value.trim(),b=$('#a-b').value.trim();
      if(!t||!b){$('#a-e').textContent='Başlık ve metin boş olamaz.';return}
      DUY.unshift({id:Date.now(),cat:$('#a-c').value,t:t,d:0,read:false,b:b});
      dFlt='all';R.duyuru();toast('Duyuru yayınlandı; öğrenciler Duyurular ekranında görür')}
    if(id==='of'){var ti=$('#o-t').value.trim(),dv=$('#o-d').value;
      if(!$('#o-c').value){$('#o-e').textContent='Sana atanmış ders yok.';return}
      if(!ti){$('#o-e').textContent='Ödev başlığını yaz.';return}
      if(!dv){$('#o-e').textContent='Son teslim tarihini seç.';return}
      var pp=dv.split('-'),dd=Math.round((new Date(+pp[0],+pp[1]-1,+pp[2])-TODAY)/864e5);
      if(dd<0){$('#o-e').textContent='Son tarih bugünden önce olamaz.';return}
      ODEV.push({id:Date.now(),c:$('#o-c').value,t:ti,d:dd,sub:false,desc:$('#o-b').value.trim(),att:'',fresh:true});
      yonetimeGonder('odevler',{dersId:$('#o-c').value,baslik:ti,aciklama:$('#o-b').value.trim(),sonTarih:dv},null);
      tTab='list';tC='all';R.odev();toast('Ödev yayınlandı; öğrenciler Ödevler ekranında görür')}
    if(id==='qf'){qSubmit(e.target);return}
    if(id==='ef'){eSubmit(e.target);return}
    if(id==='sf'){var st=$('#s-t').value.trim(),sf=$('#s-f').files[0];
      if(!st){$('#s-e').textContent='Sunum başlığını yaz.';return}
      if(!sf){$('#s-e').textContent='Slayt dosyasını seç.';return}
      var nm0={sid:'m'+Date.now()+Math.floor(Math.random()*1e4),t:st,c:$('#s-c').value,w:+$('#s-w').value,ago:0,f:sf.name,n:null,fresh:true,by:SES&&SES.egitmenId};
      MAT.unshift(nm0);slaytSave(nm0);
      yonetimeGonder('materyaller',{dersId:nm0.c,baslik:nm0.t,hafta:nm0.w},sf);
      R.hoca();R.materyal();toast('Slayt paylaşıldı; öğrenciler Ders materyalleri ve Haftalık ders içerikleri bölümünde görür')}
    if(id==='lvf'){var lk=$('#l-k').value.trim(),lt=$('#l-t').value,ld=+$('#l-d').value;
      if(!$('#l-c').value){$('#l-e').textContent='Sana atanmış ders yok.';return}
      if(!lk){$('#l-e').textContent='Dersin konusunu yaz.';return}
      if(!lt){$('#l-e').textContent='Ders saatini seç.';return}
      var lp=lt.split(':'),lat=addDays(AMON,ld);lat.setHours(+lp[0],+lp[1],0,0);
      if(lat<=NOW){$('#l-e').textContent='Bu saat geçti. Şu andan sonrası için bir saat seç.';return}
      var lcm=liveCakisma($('#l-c').value,ld,lt,-1);if(lcm){$('#l-e').textContent=lcm;toast(lcm);return}
      var lne={d:ld,t:lt,c:$('#l-c').value,k:lk,extra:true,date:dstr(addDays(AMON,ld)),ext:'x'+Date.now()+Math.floor(Math.random()*1e4)};
      LIVE.push(lne);extSave(lne);
      R.canli();toast('Canlı ders eklendi ('+DAYS[ld]+', '+fDate.format(addDays(AMON,ld))+' '+lt+'); öğrencilerin takviminde görünür')}
    if(id==='cf'){var nm=$('#c-n').value.trim(),cd=$('#c-k').value.trim(),kr=+$('#c-kr').value,ak=+$('#c-ak').value,hs=Math.round(+$('#c-hs').value);
      if(!nm||!cd){$('#c-e').textContent='Ders adını ve kodunu yaz.';return}
      if(!(kr>0)||!(ak>0)){$('#c-e').textContent='Kredi ve AKTS sayı olmalı.';return}
      if(!(hs>=1&&hs<=20)){$('#c-e').textContent='Hafta sayısı 1 ile 20 arasında olmalı.';return}
      if(!window.YD||!SES||!SES.egitmenId){$('#c-e').textContent='Oturum doğrulanamadı; çıkış yapıp yeniden gir.';return}
      if(YD.DB.liste('dersler').some(function(x){return String(x.kod).toLowerCase()===cd.toLowerCase()})){$('#c-e').textContent='Bu ders kodu zaten kullanılıyor.';return}
      var ln=$('#c-w').value.split('\n').map(function(x){return x.trim()}).filter(Boolean),hf=[];
      for(var q=0;q<Math.max(hs,ln.length);q++)hf.push({b:ln[q]||((q+1)+'. hafta'),k:'',y:false});
      /* Eğitmen dersi kendisi açar: kayıt yönetim verisine (cagri_dersler) yazılır, yönetici "Dersler" listesinde görür. Haftalar taslak başlar. */
      var rec=YD.DB.ekle('dersler',{kod:cd,ad:nm,seviye:'Ön lisans',sure:hf.length,akts:ak,kredi:kr,kontenjan:100,aciklama:$('#c-a').value.trim()||(nm+' dersi.'),donem:'2026-2027 Güz',program:[$('#c-p').value],egitmenler:[SES.egitmenId],plan:hf.map(function(h){return h.b}),haftalar:hf,durum:'yayinda',olusturan:'egitmen'});
      dersSenk(rec,LSK('cagri_egitmenler')||[],LSK('cagri_kayitlar')||[]);TCH.push(rec.id);wC=rec.id;saveState();
      tAdd=false;R.hoca();R.katalog();toast('Ders açıldı. Haftalık ders içerikleri bölümünden haftaları tek tek yayınlayabilirsin.')}
    if(e.target.classList&&e.target.classList.contains('msf')){var li=+e.target.dataset.li,ss=LIVE[li],mt=$('#ms-t').value.trim(),mf=$('#ms-f').files[0];
      if(!mt){$('#ms-e').textContent='Sunum başlığını yaz.';return}
      if(!mf){$('#ms-e').textContent='Slayt dosyasını seç.';return}
      var nm1={sid:'m'+Date.now()+Math.floor(Math.random()*1e4),t:mt,c:ss.c,w:sessW(ss),ago:0,f:mf.name,n:null,fresh:true,by:SES&&SES.egitmenId,key:sesKey(ss),ses:DAYS[ss.d]+' '+ss.t};
      MAT.unshift(nm1);slaytSave(nm1);
      yonetimeGonder('materyaller',{dersId:nm1.c,baslik:nm1.t,hafta:nm1.w,ses:nm1.ses},mf);
      mShare=null;R.materyal();toast('Slayt paylaşıldı; öğrenciler Ders materyalleri bölümünde görür')}
    if(id==='pf'){var tm=$('#p-s').value;if(!tm){$('#p-e').textContent='Başlangıç saatini seç.';return}
      PLAN.push({id:Date.now(),day:+$('#p-d').value,start:tm,dur:+$('#p-u').value,c:$('#p-c').value,topic:$('#p-t').value.trim(),done:false});
      $('#p-e').textContent='';$('#p-t').value='';savePlan();drawPlan();toast('Plana eklendi')}
  });
  
  /* ---------- Öğrenciler (çağrı kayıtlarından) ---------- */
  R.og=function(){
    var ids={};(LSK('cagri_kayitlar')||[]).forEach(function(k){if(k.durum==='aktif'&&TCH.indexOf(k.dersId)>=0)ids[k.ogrenciId]=1});var us=(LSK('cagri_ogrenciler')||[]).filter(function(u){return ids[u.id]}).map(function(u){return{ad:u.ad,soyad:u.soyad,okul:'Örnek Üniversitesi',bolum:PROGS[u.program]?PROGS[u.program].n:'',no:u.no,sinif:u.sinif}});
    $('#v-og').innerHTML=head('Öğrenciler','çağrı portalına kayıt olan öğrenciler.')+
    '<div class="card flat tw" style="padding:0"><table><thead><tr><th>Ad soyad</th><th>Okul</th><th>Bölüm</th><th>No</th><th>Sınıf</th></tr></thead><tbody>'+
    (us.length?us.map(function(u){return '<tr><td><b>'+esc(u.ad||'')+' '+esc(u.soyad||'')+'</b></td><td>'+esc(u.okul||'-')+'</td><td>'+esc(u.bolum||'-')+'</td><td>'+esc(u.no||'-')+'</td><td>'+esc(u.sinif||'-')+'</td></tr>'}).join(''):'<tr><td colspan="5" class="muted">Kayıtlı öğrenci yok.</td></tr>')+'</tbody></table></div>';
  };
  
  /* ---------- YÖNETİM PANELİ ENTEGRASYONU ----------
     Dersler, atamalar ve kayıtlar yonetim.html'in veri katmanından (cagri_dersler, cagri_kayitlar, cagri_egitmenler) gelir.
     Eğitmen yalnızca kendisine atanmış, yayındaki dersleri görür; öğrenci yalnızca kayıtlı olduğu dersleri. */
  /* Tek dersi panel durumuna işler (kurs kartı, kontenjan, hafta başlıkları, hafta yayın durumu) */
  function dersSenk(d,E,KY){
    var adE=function(d){var e=E.filter(function(x){return(d.egitmenler||[]).indexOf(x.id)>=0})[0];return e?((e.unvan?e.unvan+' ':'')+e.ad+' '+e.soyad):''};
    var n=KY.filter(function(k){return k.dersId===d.id&&k.durum==='aktif'}).length,dolu=n>=d.kontenjan,c=C[d.id];
    var pl=(d.plan||[]).slice();while(pl.length<14&&!(d.haftalar&&d.haftalar.length))pl.push((pl.length+1)+'. hafta');
    if(!c){c={id:d.id,code:d.kod,name:d.ad,p:(d.program&&d.program.length)?d.program:['bp'],kr:d.kredi||3,akts:d.akts||4,tip:'Zorunlu',o:''};COURSES.push(c);C[d.id]=c;COL[d.id]=Object.keys(COL).length%6;if(PROG[d.id]==null)PROG[d.id]=0}
    else{c.name=d.ad;c.code=d.kod;c.kr=d.kredi||c.kr;c.akts=d.akts||c.akts}
    if(d.haftalar&&d.haftalar.length){
      /* hafta hafta yönetim: başlık, konular ve yayın durumu yönetim verisinden gelir (eğitmen de yönetici de düzenleyebilir) */
      TITLES[d.id]=d.haftalar.map(function(h){return h.b||''});SUB[d.id]=d.haftalar.map(function(h){return h.k||''});
      for(var w=1;w<=Math.max(d.haftalar.length,20);w++){if(w<=d.haftalar.length&&d.haftalar[w-1].y)PUB[d.id+'-'+w]=true;else delete PUB[d.id+'-'+w]}
    }else{if(!TITLES[d.id])TITLES[d.id]=pl.slice();if(!SUB[d.id])SUB[d.id]=pl.slice()}
    icerikDuzelt(d.id);
    c.o=(d.aciklama||c.o||'')+(dolu?' · Kontenjan dolu ('+n+'/'+d.kontenjan+').':'');c.hoca=adE(d)||c.hoca||'';
    var t=TEACH.filter(function(x){return x.c===d.id})[0];if(!t){t={c:d.id,n:0,fill:0,avg:0};TEACH.push(t)}t.n=n;t.fill=Math.min(100,Math.round(n/(d.kontenjan||1)*100))}
  function yonetimUygula(){
    var D=LSK('cagri_dersler');if(!Array.isArray(D))return;
    /* öğrencinin sınıfındaki dersler ders kaydına düşmemişse (ör. yeni kayıt) burada tamamlanır; bırakılan dersler yeniden eklenmez */
    if(ROLE==='s'&&window.YD&&YD.DB&&SES&&SES.ogrenciId){var me0=YD.DB.bul('ogrenciler',SES.ogrenciId);if(me0)YD.sinifDersleriAta(me0)}
    var E=LSK('cagri_egitmenler')||[],KY=LSK('cagri_kayitlar')||[];
    var yay=D.filter(function(d){return d.durum==='yayinda'}),yid=yay.map(function(d){return d.id}),i;
    D.forEach(function(d){dersSenk(d,E,KY)});
    for(i=COURSES.length-1;i>=0;i--){var m=D.filter(function(x){return x.id===COURSES[i].id})[0];
      if((m&&m.durum!=='yayinda')||(!m&&/^x\d/.test(COURSES[i].id))){delete C[COURSES[i].id];COURSES.splice(i,1)}}
    otoVeri(D);yonetimCanliSenk();
    /* slayt sahipliği: sahibi kayıtlı olmayan (örnek/otomatik) slaytlar dersin ilk eğitmenine atanır; eğitmen yalnızca kendi slaytlarını listeler */
    MAT.forEach(function(m){if(!m.by){var dd=D.filter(function(x){return x.id===m.c})[0];if(dd&&dd.egitmenler&&dd.egitmenler.length)m.by=dd.egitmenler[0]}});
    if(ROLE==='t'){TCH=yay.filter(function(d){return(d.egitmenler||[]).indexOf(SES.egitmenId)>=0}).map(function(d){return d.id});
      TEACH=TEACH.filter(function(x){return TCH.indexOf(x.c)>=0});
      HIDDEN={ODEV:ODEV.filter(function(x){return TCH.indexOf(x.c)<0}),MAT:MAT.filter(function(x){return TCH.indexOf(x.c)<0})};
      ODEV=ODEV.filter(function(x){return TCH.indexOf(x.c)>=0});MAT=MAT.filter(function(x){return TCH.indexOf(x.c)>=0})}
    else{MY=KY.filter(function(k){return k.ogrenciId===SES.ogrenciId&&k.durum==='aktif'&&yid.indexOf(k.dersId)>=0}).map(function(k){return k.dersId});ogrOto()}
  }
  /* ---------- Atanan her ders için örnek içerik (yalnızca ilgili ders için hiç kayıt yoksa üretilir; mevcut veri ve eğitmen paylaşımları korunur) ---------- */
  var hs=function(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%1000;return h};
  function otoVeri(D){
    var hasHaf={};D.forEach(function(d){if(d.haftalar&&d.haftalar.length)hasHaf[d.id]=1});
    var AD=(LSK('cagri_canliDersler')||[]).filter(function(x){return x.durum==='aktif'&&x.tekrar!=='tek'&&x.gun<=4});
    var HR=['18:00','19:00','20:00','18:30','19:30'],DD=[3,-1,0,5,2,7];
    COURSES.forEach(function(c,ix){var id=c.id,n=(TITLES[id]||[]).length;if(!n)return;
      /* hafta yayını: yönetim haftaları yoksa, içinde bulunulan haftaya kadar yayında */
      var yay=false;for(var w=1;w<=20;w++)if(PUB[id+'-'+w]){yay=true;break}
      if(!yay&&!hasHaf[id])for(var w2=1;w2<=Math.min(WEEK,n);w2++)PUB[id+'-'+w2]=true;
      /* canlı ders */
      if(!LIVE.some(function(s){return s.c===id})){var mine=AD.filter(function(x){return x.dersId===id}),k=(TITLES[id]||[])[WEEK-1]||'Canlı ders';
        if(mine.length)mine.forEach(function(x){LIVE.push({d:x.gun,t:x.saat,c:id,k:k,auto:true})});else LIVE.push({d:ix%5,t:HR[ix%5],c:id,k:k,auto:true})}
      /* ödev */
      if(!ODEV.some(function(o){return o.c===id})&&!(HIDDEN&&HIDDEN.ODEV.some(function(o){return o.c===id}))){var mx=ODEV.reduce(function(m,o){return (+o.id||0)<9000?Math.max(m,+o.id||0):m},100),dn=ix%7===3;
        ODEV.push({id:mx+1,c:id,t:c.name+': '+WEEK+'. hafta uygulama ödevi',d:DD[ix%6],sub:dn,puan:dn?85:undefined,file:dn?'odev.pdf':undefined,desc:c.name+' dersinin bu haftaki konularıyla ilgili kısa bir uygulama hazırla ve dosyanı yükle.',att:'',auto:true})}
    })}
  /* Yönetimden eklenen/güncellenen canlı dersler (panelde:true) eğitmen ve öğrenci canlı ders takvimine yansır; değişim/iptal/silme de izlenir */
  function yonetimCanliSenk(){
    var AD=(LSK('cagri_canliDersler')||[]).filter(function(x){return x.panelde===true&&x.durum==='aktif'&&C[x.dersId]});
    var m=AMON,hb=dstr(m),hs=dstr(addDays(m,6)),want={};
    AD.forEach(function(x){var e=null,k=(TITLES[x.dersId]||[])[WEEK-1]||'Canlı ders';
      if(x.tekrar==='tek'){if(x.tarih>=hb&&x.tarih<=hs){var g=(new Date(x.tarih).getDay()+6)%7;if(g<=4)e={d:g,t:x.saat,c:x.dersId,k:k,extra:true,adm:x.id,dk:+x.sureDk||60}}}
      else if(x.gun<=4)e={d:x.gun,t:x.saat,c:x.dersId,k:k,adm:x.id,dk:+x.sureDk||60};
      if(e)want[x.id]=e});
    var sig=function(e){return [e.d,e.t,e.c,!!e.extra,e.dk].join('|')},have={};
    for(var i=LIVE.length-1;i>=0;i--){var s=LIVE[i];if(!s.adm)continue;
      if(!want[s.adm]||have[s.adm]||sig(want[s.adm])!==sig(s))LIVE.splice(i,1);else have[s.adm]=1}
    Object.keys(want).forEach(function(id){if(!have[id])LIVE.push(want[id])})}
  function ogrOto(){
    MY.forEach(function(id,ix){var h=hs(id);
      if(!GR[id])GR[id]={o:[75,80,85,90,92,88][(h>>1)%6],k:82+h%14,clo:64+(h>>2)%14};
      /* ilk açılışta geçmiş haftaların konuları işaretli gelir (itt/alg/vt ile aynı mantık) */
      /* (3 konulu yeni içerik için bir kez daha çalışır; öğrencinin elle kaldırdığı işaretlere dokunulmaz) */
      if(!wDone[id+'#3k']){wDone[id+'#3k']=true;
        (TITLES[id]||[]).forEach(function(_,i){var w=i+1;if(!PUB[id+'-'+w])return;((SUB[id]||[])[i]||'').split('|').filter(function(x){return x.trim()}).forEach(function(_,j){var k=id+'-'+w+'-'+j;if((w<WEEK||(w===WEEK&&j===0))&&!(k in wDone))wDone[k]=true})})}});
    /* çalışma takvimi: planda atanmamış bir ders varsa öğrencinin kendi derslerinden biriyle değiştirilir */
    if(MY.length)PLAN.forEach(function(p,i){if(MY.indexOf(p.c)<0)p.c=MY[i%MY.length]})
  }
  
  /* ---------- Ödev durumu örnekleri: her öğrencide en az 2 tamamlandı / 2 devam ediyor / 2 geç kalındı satırı bulunur ---------- */
  function odevOrnek(){
    if(!MY.length)return;
    var K=['late','done','ongoing'],P=['ongoing','late','done','ongoing','late','done'];
    var set=function(o,k){
      if(k==='done'){o.sub=true;if(o.puan==null)o.puan=85;if(!o.file)o.file='odev.pdf';if(o.d>-3)o.d=-3}
      else{o.sub=false;delete o.puan;delete o.file;o.d=(k==='late')?-2:3}};
    /* otomatik üretilen ders ödevleri, öğrencinin ders sırasına göre farklı durum alır */
    MY.forEach(function(id,p){ODEV.forEach(function(o){if(o.c===id&&o.auto===true)set(o,P[p%P.length])})});
    /* daha önce eklenen örnek satırlar her açılışta aynı durumda tutulur (günler geçse de "devam ediyor" satırı kalır) */
    ODEV.forEach(function(o){if(o.auto==='ornek')set(o,K[Math.floor((o.id-9100)/10)])});
    var cnt={done:0,late:0,ongoing:0};
    ODEVS().forEach(function(o){cnt[o.sub?'done':(o.d<0?'late':'ongoing')]++});
    K.forEach(function(k,ki){
      for(var n=0;n<2&&cnt[k]<2;n++){
        var id=9100+ki*10+n;if(ODEV.some(function(o){return o.id===id}))continue;
        var cid=MY[(ki*2+n+1)%MY.length],w=Math.max(1,WEEK-1-n),
            ad={late:'alıştırma seti',done:'uygulama çalışması',ongoing:'haftalık ödev'}[k];
        var o={id:id,c:cid,t:C[cid].name+': '+w+'. hafta '+ad,d:0,sub:false,desc:C[cid].name+' dersinin '+w+'. haftasındaki konularla ilgili kısa bir çalışma hazırla ve dosyanı yükle.',att:'',auto:'ornek'};
        set(o,k);ODEV.push(o);cnt[k]++}})}

  /* ---------- init ---------- */
  Object.keys(R).forEach(function(k){var f=R[k];R[k]=function(){if(k===PAGE)f()}});
  if(window.__YETKISIZ)return; /* js/guard.js yönlendirme başlattı */
  if(!SES){location.replace(AREA==='ogretmen'?'egitmen-giris.html':'ogrenci-giris.html');return}
  ROLE=(SES.rol||(SES.kullanici==='egitmen'?'egitmen':'ogrenci'))==='egitmen'?'t':'s';
  if((ROLE==='t')!==(AREA==='ogretmen')){location.replace(ROLE==='t'?'egitmen.html':'ogrenci.html');return}
  loadState();
  yonetimUygula();
  if(ROLE==='s')odevOrnek();
  if(ROLE==='t'&&!hocaSet){COURSES.forEach(function(c){if(TCH.indexOf(c.id)>=0)c.hoca=MENAME});hocaSet=true}
  saveState();
  $('#who-n').textContent=MENAME+' · '+(ROLE==='t'?'Eğitmen':'Öğrenci');
  $('#avatar').textContent=((ME.ad||'?').charAt(0)+(ME.soyad||'').charAt(0)).toUpperCase();
  show(aliasOf(location.hash.slice(1))||(ROLE==='t'?NAV_T[0]:NAV_S[0]),false);
  window.addEventListener('hashchange',function(){var h=aliasOf(location.hash.slice(1));if(h&&h!==PAGE)show(h,true)});
  if(ROLE==='s')showPend();
  setInterval(checkRem,5000);
  /* başka sekmede/pencerede (yönetici / eğitmen / öğrenci) yapılan değişiklikler sayfa yenilenmeden burada da görünür.
     Oturum (cagri_oturum) sekmeye özeldir; bu yüzden çoklu oturum açma etkilenmez, yalnızca veriler eşitlenir. */
  var SYNCK={cagri_panel_v1:1,cagri_dersler:1,cagri_egitmenler:1,cagri_ogrenciler:1,cagri_kayitlar:1,cagri_canliDersler:1,cagri_canli_ekstra:1,cagri_slaytlar:1,cagri_teslim:1,cagri_panel_subs:1,cagri_kullanicilar:1,cagri_ayarlar:1,cagri_sinav_ekstra:1,cagri_quiz_sonuc:1,cagri_sinav_not:1};
  var syncBekle=false,syncTimer=null;
  function syncYenile(){
    var a=document.activeElement;
    if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){syncBekle=true;return} /* kullanıcı yazarken ekran yenilenmez; odak bırakılınca yenilenir */
    if(PAGE==='sinav'&&Q.on){syncBekle=true;return}
    syncBekle=false;
    buildNav();R[PAGE]();updBadge();
  }
  document.addEventListener('focusout',function(){if(syncBekle)setTimeout(function(){if(syncBekle)syncYenile()},150)});
  window.addEventListener('storage',function(e){
    if(e.key!==null&&!SYNCK[e.key]&&e.key!==UKEY)return;
    /* veri anında yüklenir (bayat durumun üzerine yazılmasın); ekran kısa bir gecikmeyle bir kez çizilir */
    loadState();yonetimUygula();
    if(ROLE==='s'){odevOrnek();showPend()}
    clearTimeout(syncTimer);syncTimer=setTimeout(syncYenile,120);
  });
  ['click','change','submit'].forEach(function(ev){document.addEventListener(ev,function(){saveState()})});
  window.addEventListener('pagehide',saveState);
  })();