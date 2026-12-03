/* ÖRNEK VERİLER: kendi içeriğinizi buradan değiştirin */
const DERSLER=[
   {ad:'Internet Tabanlı Teknolojiler I',hoca:'Dr. A. Yılmaz',sure:'14 hafta',seviye:'Ön lisans'},
   {ad:'Veri Tabanı Yönetimi',hoca:'Öğr. Gör. S. Demir',sure:'14 hafta',seviye:'Ön lisans'},
   {ad:'Algoritma ve Programlama',hoca:'Doç. Dr. M. Kaya',sure:'16 hafta',seviye:'Lisans'},
   {ad:'Dijital Okuryazarlık',hoca:'Öğr. Gör. B. Çelik',sure:'6 hafta',seviye:'Sertifika'},
   {ad:'İngilizce A2',hoca:'Okt. L. Arslan',sure:'12 hafta',seviye:'Sertifika'},
   {ad:'Temel İş Hukuku',hoca:'Av. E. Aydın',sure:'8 hafta',seviye:'Sertifika'}
  ];
  const HAFTALAR=['HTML temelleri','CSS ve yerleşim','Form ve tablolar','JavaScript giriş','DOM işlemleri','Olaylar','Vize haftası','Duyarlı tasarım','localStorage','Dizi ve nesneler','Modal ve galeri','Doğrulama','Proje çalışması','Final haftası'];
  const SIMDIKI_HAFTA=3; // 0'dan başlar: 3 = Hafta 4
  const MATERYALLER=[];
  const CANLI=[['Perşembe 19.00','Internet Tabanlı Teknolojiler I'],['Cumartesi 11.00','Veri Tabanı Yönetimi'],['Salı 20.00','Algoritma ve Programlama']];
  const ODEVLER=[['Ödev 1 · HTML sayfası','Teslim edildi · 90/100',true],['Ödev 2 · CSS düzeni','Teslim edildi',true],['Ödev 3 · Form tasarımı','Son tarih: 17 Ekim',false]];
  const DUYURULAR=[
   ['Güz dönemi ara sınav (vize) tarihleri açıklandı','9–20 Kasım 2026','Sınav','Fall midterm exam dates announced','November 9–20, 2026','Exam'],
   ['Güz dönemi final sınav tarihleri','4–15 Ocak 2027','Sınav','Fall final exam dates','January 4–15, 2027','Exam'],
   ['Bütünleme sınavı tarihleri','25–29 Ocak 2027','Sınav','Make-up exam dates','January 25–29, 2027','Exam'],
   ['Bahar dönemi kayıt yenileme tarihleri','8–12 Şubat 2027','Kayıt','Spring semester registration renewal','February 8–12, 2027','Registration'],
   ['Akademik takvim: yarıyıl tatili ve bahar dönemi başlangıcı','Tatil 1–14 Şubat · Dersler 15 Şubat 2027','Takvim','Academic calendar: mid-year break and spring start','Break Feb 1–14 · Classes begin Feb 15, 2027','Calendar']
  ];
  const BASARI=[['Quiz 1',85],['Quiz 2',78],['Ödev 1',90],['Ödev 2',82]];
  const TAKVIM={15:'Canlı ders',17:'Ödev teslimi',22:'Quiz',29:'Vize'}; // Ekim 2026
  const QUIZ=[];
  const HAFTALIK=[70,75,80,78,85,88]; // haftalık quiz puanları (grafik)

/* İÇERİKLERİMİZ KARTLARI (ana sayfadaki kartlar ve açılan detay penceresi buradan üretilir) */
const ICERIKLER=[
 {id:'t1',ikon:'🌐',hoca:'Dr. A. Yılmaz',
  tr:{ad:'Internet Tabanlı Teknolojiler I',seviye:'Ön lisans',sure:'14 hafta',detay:'HTML, CSS ve JavaScript ile web sayfası geliştirmenin temellerini; istemci-sunucu mantığını ve duyarlı tasarımı uygulamalı öğrenirsin. Dönem sonunda kendi web sitenizi yayına hazır hâle getirirsin.',konular:['HTML5 ve CSS3 temelleri','Flexbox ile duyarlı tasarım','JavaScript ve DOM işlemleri']},
  en:{ad:'Internet-Based Technologies I',seviye:'Associate',sure:'14 weeks',detay:'Learn the foundations of web development with HTML, CSS and JavaScript, plus client-server logic and responsive design. By the end you will have a site ready to publish.',konular:['HTML5 and CSS3 basics','Responsive design with Flexbox','JavaScript and the DOM']}},
 {id:'t2',ikon:'🗄️',hoca:'Öğr. Gör. S. Demir',
  tr:{ad:'Veri Tabanı Yönetimi',seviye:'Ön lisans',sure:'14 hafta',detay:'İlişkisel veri tabanı tasarımını, tablolar arası ilişkileri ve SQL ile veri sorgulamayı örneklerle öğrenirsin.',konular:['ER diyagramı ve normalizasyon','SELECT, JOIN ve filtreleme','INSERT, UPDATE, DELETE']},
  en:{ad:'Database Management',seviye:'Associate',sure:'14 weeks',detay:'Learn relational database design, relationships between tables and querying data with SQL through hands-on examples.',konular:['ER diagrams and normalization','SELECT, JOIN and filtering','INSERT, UPDATE, DELETE']}},
 {id:'t3',ikon:'🧩',hoca:'Doç. Dr. M. Kaya',
  tr:{ad:'Algoritma ve Programlama',seviye:'Lisans',sure:'16 hafta',detay:'Problemi parçalara ayırma, akış diyagramı çizme ve temel programlama yapılarıyla çözüm üretme becerisi kazanırsın.',konular:['Akış diyagramları','Koşullar ve döngüler','Dizi ve fonksiyonlar']},
  en:{ad:'Algorithms and Programming',seviye:'Bachelor',sure:'16 weeks',detay:'Build the skill of breaking problems into parts, drawing flowcharts and solving them with core programming structures.',konular:['Flowcharts','Conditions and loops','Arrays and functions']}},
 {id:'t4',ikon:'💡',hoca:'Öğr. Gör. B. Çelik',
  tr:{ad:'Dijital Okuryazarlık',seviye:'Sertifika',sure:'6 hafta',detay:'Güvenli ve bilinçli internet kullanımı, dijital araçlarla verimli çalışma ve kişisel verilerini koruma konularını kısa sürede öğrenirsin.',konular:['Güvenli internet kullanımı','Dijital araçlar ve bulut','Kişisel veri ve gizlilik']},
  en:{ad:'Digital Literacy',seviye:'Certificate',sure:'6 weeks',detay:'Quickly learn safe and conscious internet use, working efficiently with digital tools and protecting your personal data.',konular:['Safe internet use','Digital tools and the cloud','Personal data and privacy']}},
 {id:'t5',ikon:'🗣️',hoca:'Okt. L. Arslan',
  tr:{ad:'İngilizce A2',seviye:'Sertifika',sure:'12 hafta',detay:'Günlük konuşma kalıpları ve temel dil bilgisi, canlı derslerdeki konuşma pratiğiyle pekiştirilir.',konular:['Günlük konuşma kalıpları','Present Simple / Continuous','Kısa yazma çalışmaları']},
  en:{ad:'English A2',seviye:'Certificate',sure:'12 weeks',detay:'Everyday speaking patterns and core grammar, reinforced with speaking practice in live classes.',konular:['Everyday speaking patterns','Present Simple / Continuous','Short writing tasks']}},
 {id:'t6',ikon:'⚖️',hoca:'Av. E. Aydın',
  tr:{ad:'Temel İş Hukuku',seviye:'Sertifika',sure:'8 hafta',detay:'İş sözleşmeleri, çalışan hakları ve temel mevzuatı gerçek hayattan örneklerle öğrenirsin.',konular:['İş sözleşmesi türleri','Çalışan hak ve yükümlülükleri','Temel mevzuat']},
  en:{ad:'Basic Labor Law',seviye:'Certificate',sure:'8 weeks',detay:'Learn employment contracts, employee rights and core legislation through real-life examples.',konular:['Types of employment contracts','Employee rights and duties','Core legislation']}}
];

/* DİL SÖZLÜĞÜ (TR/EN): yeni metin eklemek için iki dile de aynı anahtarı yazın.
  HTML'de  data-i18n="anahtar" (metin), data-i18n-html (biçimli metin), data-i18n-ph (placeholder),
  data-i18n-aria (aria-label) özniteliklerinden biri yeterlidir; çeviriyi js/tema.js uygular. */
const I18N={
tr:{
 'doc.index':'çağrı · Uzaktan Eğitim Merkezi','doc.giris':'Giriş / Kayıt · çağrı','doc.ogrgiris':'Öğrenci girişi · çağrı','doc.egtgiris':'Öğretim elemanı girişi · çağrı',
 'ayar.dil':'Dil','ayar.koyuGec':'Koyu temaya geç','ayar.acikGec':'Açık temaya geç',
 'nav.ana2':'Ana sayfa','nav.anasayfa':'Anasayfa','nav.nasil':'Nasıl çalışır','nav.hakkimizda':'Hakkımızda','nav.icerik':'İçeriklerimiz','nav.iletisim':'İletişim',
 'nav.giris':'Giriş / Kayıt','nav.panelim':'Panelim',
 
 'panel.cikis':'Çıkış yap',
 'hero.eyebrow':'Uzaktan eğitim merkezi','hero.baslik':'Derse bir <em>çağrı</em> kadar yakınsın.',
 'hero.lead':'Giriş yap, haftalık içeriklere ulaş, canlı derse katıl, sınavlarını ve başarını tek yerden takip et.','hero.giris':'Giriş yap','hero.tani':'Merkezi tanı',
 'nasil.baslik':'Nasıl çalışır?',
 'nasil.1b':'Hesabına giriş yap','nasil.1m':'Öğrenciler okul numarasıyla kayıt olur; öğretim elemanları kurum tarafından tanımlanan hesapla giriş yapar.',
 'nasil.2b':'Derslerine katıl','nasil.2m':'Haftalık içerikler, materyaller ve canlı ders takvimi tek panelde.',
 'nasil.3b':'Ödev, quiz, başarı','nasil.3m':'Ödevini yükle, quiz çöz, notlarını ve ilerlemeni anlık takip et.',
 'rol.ogr.b':'🎓 Öğrenciyim','rol.ogr.m':'Derslerime, ödevlerime ve sınavlarıma ulaşmak istiyorum.','rol.ogr.kayit':'Öğrenci olarak kayıt ol','rol.giris':'Giriş yap',
 'rol.egt.b':'👩‍🏫 Öğretim elemanıyım','rol.egt.m':'Ders içeriği, ödev, duyuru ve canlı ders yönetmek istiyorum.','rol.egt.giris':'Eğitmen giriş yap',
 'sss.baslik':'Sık sorulan sorular',
 'sss.1q':'Giriş için ne gerekir?','sss.1a':'Öğrenciler okul numarası ve e-posta ile kayıt olur; öğretim elemanları kurum tarafından tanımlanan hesapla giriş yapar. Girişte kullanıcı adı ya da numara kullanılır.',
 'sss.2q':'Canlı derslere nasıl katılırım?','sss.2a':'Giriş yaptıktan sonra panelindeki canlı ders takviminden ya da bu sayfadaki "Derse katıl" düğmesinden katılabilirsin.',
 'sss.3q':'Ödevleri nasıl teslim ederim?','sss.3a':'Öğrenci panelindeki Ödevler bölümünden dosyanı yüklersin; öğretim elemanı notu girince panelinde görürsün.',
 
 'hak.baslik':'Hakkımızda','hak.c1':'Canlı derslerle sınıf evinde','hak.c2':'Eğitmenlerle birebir iletişim','hak.c3':'Başarını adım adım takip et',
 'hak.p1':'çağrı, öğrenciyle eğitmeni mesafeden bağımsız buluşturan uzaktan eğitim merkezidir. Kayıttan sertifikaya kadar tüm adımları tek portalda sunar.',
 'hak.p2':'Canlı ders, haftalık içerik, ödev, sınav ve başarı takibi aynı panelde. Amacımız, öğrencinin her yerden derse "bir çağrı kadar" yakın olması.',
 'hak.s1':'Öğrenci','hak.s2':'Ders','hak.s3':'Eğitmen',
 'ic.baslik':'İçeriklerimiz','ic.ipucu':'Her karta tıklayınca dersle ilgili detaylı bilgi penceresi açılır.',
 
 'modal.konular':'Bu derste neler var?','modal.kapat':'Kapat',
 'duy.baslik':'Duyurular','duyuru.etiket':'Duyuru',
 'live.eyebrow':'Bir sonraki canlı ders','live.katil':'Derse katıl','live.giris':'Giriş yap ve katıl',
 'ft.iletisim':'İletişim','ft.baglanti':'Bağlantılar','ft.copy':'© 2026 çağrı · Ders projesi örnek tasarımıdır',
 'gs.baslik':'Hoş geldiniz','gs.alt':'Lütfen hesap türünüzü seçin.','gs.ogr':'Öğrenci','gs.ogrm':'Derslerine, ödevlerine, sınavlarına ve başarı durumuna ulaş.',
 'gs.egt':'Öğretim elemanı','gs.egtm':'Ders içeriği yükle, ödev değerlendir, canlı ders ve duyuru yönet.','gs.giris':'Giriş Yap','gs.kayit':'Kayıt Ol',
 'gi.ogr':'Öğrenci girişi','gi.egt':'Öğretim elemanı girişi','gi.rolO':'Öğrenci','gi.rolE':'Öğretim elemanı',
 'gi.kullO':'Kullanıcı adı veya okul numarası','gi.kullE':'Kullanıcı adı veya sicil numarası','gi.sifre':'Şifre','gi.btn':'Giriş Yap',
 'gi.hesapyok':'Hesabın yok mu?','gi.egtnot':'Öğretim elemanı hesapları kurum tarafından tanımlanır.','gi.geri':'← Hesap türünü değiştir',
 'gi.unuttum':'Şifremi unuttum','doc.sifremi':'Şifremi unuttum · çağrı','fp.baslik':'Şifremi unuttum','fp.alt':'Hesabını doğrulayabilmemiz için bilgilerini gir. Talebin yönetime iletilir.','fp.eposta':'Kayıtlı e-posta adresi','fp.not':'Açıklama (isteğe bağlı)','fp.btn':'Talebi gönder','fp.zorunlu':'Kullanıcı adı ve e-posta alanları zorunludur.','fp.gecersiz':'Geçerli bir e-posta adresi girin.','fp.tamam':'Talebin alındı. Bilgilerin kayıtlarla eşleşiyorsa yönetim geçici bir şifre oluşturup seninle iletişime geçecek. İlk girişte şifreni değiştirmen gerekir.','fp.geri':'← Girişe dön','fp.yBaslik':'Yönetici şifresi','fp.yMetin':'Güvenlik gereği yönetici şifreleri bu sayfadan sıfırlanamaz. Başka bir süper yönetici, Kullanıcılar ve roller bölümünden şifreni sıfırlayabilir.'
},
en:{
 'doc.index':'çağrı · Distance Learning Center','doc.giris':'Log in / Sign up · çağrı','doc.ogrgiris':'Student login · çağrı','doc.egtgiris':'Instructor login · çağrı',
 'ayar.dil':'Language','ayar.koyuGec':'Switch to dark theme','ayar.acikGec':'Switch to light theme',
 'nav.ana2':'Home','nav.anasayfa':'Home','nav.nasil':'How it works','nav.hakkimizda':'About','nav.icerik':'Our content','nav.iletisim':'Contact',
 'nav.giris':'Log in / Sign up','nav.panelim':'My panel',
 
 'panel.cikis':'Log out',
 'hero.eyebrow':'Distance learning center','hero.baslik':'You are just one <em>call</em> away from class.',
 'hero.lead':'Log in, reach weekly content, join live classes and track your exams and progress in one place.','hero.giris':'Log in','hero.tani':'Discover the center',
 'nasil.baslik':'How does it work?',
 'nasil.1b':'Log in to your account','nasil.1m':'Students register with their school number; instructors log in with an account defined by the institution.',
 'nasil.2b':'Join your courses','nasil.2m':'Weekly content, materials and the live class calendar in a single panel.',
 'nasil.3b':'Assignments, quizzes, progress','nasil.3m':'Upload assignments, take quizzes and follow your grades and progress instantly.',
 'rol.ogr.b':'🎓 I am a student','rol.ogr.m':'I want to reach my courses, assignments and exams.','rol.ogr.kayit':'Sign up as a student','rol.giris':'Log in',
 'rol.egt.b':'👩‍🏫 I am an instructor','rol.egt.m':'I want to manage course content, assignments, announcements and live classes.','rol.egt.giris':'Instructor log in',
 'sss.baslik':'Frequently asked questions',
 'sss.1q':'What do I need to log in?','sss.1a':'Students register with their school number and e-mail; instructors log in with an account defined by the institution. Use your username or number to log in.',
 'sss.2q':'How do I join live classes?','sss.2a':'After logging in, join from the live class calendar in your panel or with the "Join class" button on this page.',
 'sss.3q':'How do I submit assignments?','sss.3a':'Upload your file in the Assignments section of the student panel; you will see your grade there once the instructor enters it.',
 
 'hak.baslik':'About us','hak.c1':'Your classroom at home with live classes','hak.c2':'One-to-one contact with instructors','hak.c3':'Track your progress step by step',
 'hak.p1':'çağrı is a distance learning center that brings students and instructors together regardless of distance. It offers every step, from registration to certificate, in one portal.',
 'hak.p2':'Live classes, weekly content, assignments, exams and progress tracking in the same panel. Our goal is to keep students "one call away" from class, wherever they are.',
 'hak.s1':'Students','hak.s2':'Courses','hak.s3':'Instructors',
 'ic.baslik':'Our content','ic.ipucu':'Click any card to open a detailed information window about the course.',
 
 'modal.konular':'What is in this course?','modal.kapat':'Close',
 'duy.baslik':'Announcements','duyuru.etiket':'Notice',
 'live.eyebrow':'Next live class','live.katil':'Join class','live.giris':'Log in and join',
 'ft.iletisim':'Contact','ft.baglanti':'Links','ft.copy':'© 2026 çağrı · Sample design for a course project',
 'gs.baslik':'Welcome','gs.alt':'Please choose your account type.','gs.ogr':'Student','gs.ogrm':'Reach your courses, assignments, exams and progress.',
 'gs.egt':'Instructor','gs.egtm':'Upload content, grade assignments, manage live classes and announcements.','gs.giris':'Log in','gs.kayit':'Sign up',
 'gi.ogr':'Student login','gi.egt':'Instructor login','gi.rolO':'Student','gi.rolE':'Instructor',
 'gi.kullO':'Username or school number','gi.kullE':'Username or staff number','gi.sifre':'Password','gi.btn':'Log in',
 'gi.hesapyok':'No account yet?','gi.egtnot':'Instructor accounts are created by the institution.','gi.geri':'← Change account type',
 'gi.unuttum':'Forgot my password','doc.sifremi':'Forgot password · çağrı','fp.baslik':'Forgot my password','fp.alt':'Enter your details so we can verify your account. Your request is sent to the administration.','fp.eposta':'Registered e-mail address','fp.not':'Note (optional)','fp.btn':'Send request','fp.zorunlu':'Username and e-mail are required.','fp.gecersiz':'Enter a valid e-mail address.','fp.tamam':'Your request has been received. If your details match our records, the administration will create a temporary password and contact you. You must change it at your first login.','fp.geri':'← Back to login','fp.yBaslik':'Administrator password','fp.yMetin':'For security, administrator passwords cannot be reset from this page. Another super administrator can reset yours in the Users and roles section.'
}
};