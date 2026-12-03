çağrı · Uzaktan Eğitim Merkezi  (sadece front-end + YÖNETİM PANELİ)
===================================================================

ÇALIŞTIRMA
  index.html dosyasına çift tıklayın. Derleme aracı / sunucu gerekmez (saf HTML + CSS + vanilla JS).
  İlk açılışta gerçekçi örnek veri otomatik yüklenir (14 öğrenci, 5 eğitmen, 12 ders, ödemeler, duyurular, destek talepleri…).

!!! GÜVENLİK NOTU (önemli) !!!
  Bu proje yalnızca front-end'dir. localStorage tabanlı kimlik doğrulama ve yetki kontrolü GERÇEK güvenlik sağlamaz:
  tarayıcı konsolundan veri değiştirilebilir. Şifreler düz metin değil, tuzlu SHA-256 ile saklanır (Web Crypto; yoksa saf JS yedeği),
  ancak bu yalnızca DEMO içindir. Canlı kullanımdan önce aşağıdaki "Backend yol haritası" uygulanmalıdır.

HESAPLAR (örnek veri)
  Yönetici (süper)      yonetici / Admin123!        (ilk girişte şifre değişimi zorunlu)  → yonetim-giris.html
  Öğrenci işleri        ogrenciisleri2 / Ogrisleri1
  İçerik editörü        icerikeditoru / Icerik123
  Mali işler            mali / Mali12345
  Destek                destek / Destek123
  Eğitmen (deneme)      egitmen / 123456            (Dr. Öğr. Üyesi Ayşe Demir; doğrudan girilir, şifre değişimi istenmez)
  Diğer eğitmenler      mehmet.kaya / Egitmen2027, can.ozturk / Egitmen2028, selin.celik / Egitmen2029, hatice.polat / Egitmen2030
  Öğrenci (deneme)      ogrenci / 123456   (ya da okul no 20250001)
  Diğer öğrenciler      okul no (20250002…) / Ogrenci101, Ogrenci102 …
  Not: Sıfırlama için Yönetim → Güvenlik ve sistem → Yedekleme → "Demo verilerini sıfırla".

KLASÖR YAPISI
  index.html, giris.html, ogrenci-giris.html, ogrenci-kayit.html, egitmen-giris.html   herkese açık sayfalar
  egitmen-kayit.html     artık KAYIT FORMU DEĞİL: "eğitmen hesapları yalnızca yönetimce oluşturulur" bilgi sayfası
  ogrenci.html, egitmen.html            öğrenci / eğitmen panelleri (js/panel.js, css/panel.css)
  sifre-degistir.html    zorunlu ilk giriş şifre değişimi (tüm roller)
  yonetim-giris.html     yalnızca yönetici girişi (ana menüde YOK; index.html footer'ında küçük "Yönetim" bağlantısı)
  yonetim.html           tek sayfa yönetim paneli (sol menü + üst çubuk + hash tabanlı modüller: #panel, #egitmenler, #ogrenciler/basvurular …)
  css/style.css          ana site stilleri (renkler en üstte)      css/panel.css  öğrenci/eğitmen paneli
  css/yonetim.css        yönetim paneli (lacivert + turuncu vurgu; eğitmen mor, öğrenci turkuaz)
  js/yonetim-data.js     VERİ KATMANI: şemalar, CRUD (YD.DB), hash, RBAC, oturum, denetim, tohum veri  ← backend'e geçişte değişen tek yer
  js/yonetim.js          panel mantığı (tablo/form/modal motoru + tüm modüller)
  js/guard.js            sayfa başı oturum + rol kontrolü (RBAC), zaman aşımı, askıya alma anında çıkış
  js/site.js             CMS içeriğini herkese açık sayfalara yansıtır (hero, iletişim, menü, SSS, dersler, tema, bakım modu, kayıt kapalı)
  js/app.js, js/data.js, js/panel.js, js/tema.js, js/giris-mesaj.js

ÖZEL ÇÖZÜM: EĞİTMEN HESAPLARI
  - Herkese açık eğitmen kaydı yoktur; "eğitmen olarak kayıt ol" bağlantıları kaldırıldı.
  - Eğitmen girişi yalnızca yönetimde oluşturulmuş ve durumu "aktif" hesaplarla çalışır. Askıda/pasif hesap nedenini gösteren mesaj alır.
  - Yönetici eğitmen oluşturur → sistem kullanıcı adı (ad.soyad) + geçici şifre üretir (elle de girilebilir) → tek seferlik "kimlik bilgileri kartı" (kopyala / yazdır).
  - Eğitmen hesapları (demo, yönetimde tanımlı ve yeni eklenen) kimlik bilgileriyle doğrudan eğitmen paneline girer; zorunlu ilk giriş şifre değişimi eğitmenlere uygulanmaz (şifre politikası: min. 8 karakter, harf + rakam).
  - Eğitmen panelinde yayımlanan slayt/materyal ve ödevler, paylaşım tarih-saatiyle Yönetim > İçerik denetimi listesine "Bekliyor" olarak düşer (Görüntüle / Onayla).
  - Eğitmen yalnızca kendisine atanmış, yayındaki dersleri görür/yönetir (ödev ve materyaller dahil). Ders OLUŞTURAMAZ: "Ders talebi gönder"
    yönetim panelinde İletişim → Destek talepleri'ne düşer; yönetici dersi açıp eğitmene atar.
  - Her korumalı sayfanın başında js/guard.js çalışır: oturum yok / rol uyuşmuyor / hesap askıda / süre dolmuş → giriş sayfası.

YÖNETİM MODÜLLERİ (kısa)
  Gösterge paneli   özet kartlar, SVG grafikler (aylık kayıt, ders katılımı, başarı, devamsızlık), son işlemler, bekleyen işler, hızlı eylemler
  Eğitmenler        oluştur/düzenle/sil/askıya al, şifre sıfırla, ders atama (çoklu), yük özeti, detay, filtre/sıralama/sayfalama/toplu işlem/CSV
  Öğrenci işleri    liste (T.C. maskeli), başvuru onay/ret(gerekçe), ders kaydı (kontenjan + canlı ders çakışma uyarısı), notlar (vize/ödev/final/büt,
                    harf notu), transkript yazdırma, devamsızlık + sınır uyarısı, belge talepleri, şifre sıfırla/kilit aç, CSV içe/dışa aktarma, detay kartı
  Ders ve müfredat  ders CRUD + yayından kaldır, haftalık plan editörü, canlı ders (çakışma kontrolü), aylık takvim, dönemler, sınav + soru bankası
  İçerik denetimi   materyal/ödev/sınav/duyuru tek listede: onayla/gizle/sil; ödev-teslim özeti
  İletişim          duyurular (hedef kitle, önem, tarih, sabitleme), destek talepleri (yanıt/durum), mesajlar + toplu bildirim, SSS, şablonlar
  Finans            ücret planları, ödemeler, taksit planı oluşturma, makbuz, gelir kartları + aylık grafik, borçlu listesi, CSV
  Site yönetimi     ana sayfa içeriği, menü/footer/sosyal, tema renkleri, bakım modu, kayıt alımı aç/kapat, sayfa/blog/haber
  Raporlar          7 hazır rapor, tarih + ders filtresi, tablo + grafik, CSV, yazdırılabilir PDF (tarayıcı yazdır → PDF)
  Kullanıcılar      yönetici hesapları, 5 rol, modül bazlı yetki matrisi (görüntüle/ekle/düzenle/sil); menü ve işlemler yetkiye göre gizlenir/engellenir
  Güvenlik          denetim kaydı (silinemez, yalnızca süper yönetici arşivler), oturumlar (sonlandır), JSON yedek içe/dışa, demo sıfırlama,
                    sistem ayarları (şifre politikası, devamsızlık sınırı, not ölçeği, zaman aşımı, kilit), çöp kutusu (30 gün geri alma)
  Giriş güvenliği: 5 hatalı denemede 15 dk kilit, 30 dk hareketsizlikte oturum kapanır (ikisi de ayarlanabilir).

VERİ MODELİ (localStorage, "cagri_" önekli)
  yoneticiler, egitmenler, ogrenciler, dersler, kayitlar, notlar, devamsizlik, odevler, teslimler, materyaller, sinavlar, duyurular, mesajlar,
  destek, odemeler, ucretPlanlari, belgeTalepleri, donemler, canliDersler, sss, sayfalar, ayarlar, site, denetimKaydi, denetimArsiv, cop, oturumlar.
  Her kayıtta id, olusturma, guncelleme, durum bulunur. Alan şemaları js/yonetim-data.js dosyasının başında belgelenmiştir.

TEST SENARYOLARI (hepsi otomatik tarayıcı testiyle doğrulandı)
  1) Eğitmen akışı: yonetici ile gir (şifreyi değiştir) → Eğitmenler → "Eğitmen oluştur" → kimlik kartındaki bilgileri not al
     → Eğitmenler listesinde "Dersler" ile ders ata → çıkış → egitmen-giris.html'den o bilgilerle gir → geçici şifre değişimi ekranı gelir
     → yeni şifre belirle → egitmen.html'de yalnızca atanan dersler görünür → yönetici "Askıya al" der → eğitmen en geç 15 sn içinde çıkarılır,
     yeniden girişte "askıya alınmıştır" mesajını görür.
  2) URL ile erişim: oturumsuz (veya başka rol) egitmen.html / ogrenci.html / yonetim.html açılınca ilgili giriş sayfasına yönlenir.
  3) Öğrenci başvurusu: ogrenci-kayit.html → başvuru "beklemede" → onaysız girişte uyarı → Yönetim → Öğrenci işleri → Başvurular → Onayla → giriş yapılır.
  4) Hesap kilidi: aynı hesaba 5 hatalı şifre → 15 dk kilit (Denetim kaydında "basarisiz_giris", "hesap_kilit").
  5) Yetki: Destek rolüyle girince Finans menüde görünmez; #finans adresi "Erişim yetkiniz yok" gösterir. Yetkiler Kullanıcılar → Rol yetkileri'nden değişir.
  6) Bakım modu: Site yönetimi → Görünüm → bakım modu aç → ziyaretçi "Bakımdayız" görür; yönetici oturumu açıkken site normal görünür.
  7) Yedek: Güvenlik → Yedekleme → JSON indir / yükle / demo sıfırla ("SIFIRLA" yazarak onay).

BACKEND YOL HARİTASI (gerçek güvenlik için)
  1. Node.js + Express + veritabanı (PostgreSQL/MongoDB). js/yonetim-data.js içindeki YD.DB (oku/yaz/liste/bul/ekle/guncelle/sil) ve YD.girisDene/
     sifreDegistir/Oturum fonksiyonlarını fetch() ile REST uç noktalarına çevirin (arayüz kodu aynı kalır; çağrılar async olmalıdır).
  2. Şifreleri sunucuda bcrypt (veya argon2) ile hashleyin; istemcideki SHA-256 + tuz kodunu kaldırın.
  3. Oturum: httpOnly + Secure + SameSite çerezi (veya kısa ömürlü JWT + refresh token); zaman aşımı ve oturum listesi sunucuda tutulsun.
  4. RBAC'ı sunucuda her istekte uygulayın (YD.can mantığı = ara katman). Eğitmen yalnızca kendi derslerinin verisini alabilsin.
  5. Hesap kilidi, denetim kaydı, yumuşak silme ve yedekleme sunucu tarafına taşınsın; denetim kaydı yalnızca-ekleme (append-only) olsun.
  6. Giriş formlarına hız sınırı + CAPTCHA, tüm girdilere sunucu doğrulaması, HTTPS ve CSP başlıkları ekleyin. T.C. kimlik no gibi kişisel veriyi şifreleyip KVKK'ya uygun saklayın.
  7. E-posta bildirimlerini (şifre sıfırlama, onay) gerçek bir SMTP/servis ile gönderin; kimlik kartı yerine tek kullanımlık şifre belirleme bağlantısı kullanın.

SINIRLAMALAR / İLERİDE YAPILABİLECEKLER
  - Eğitmen/öğrenci panelleri (js/panel.js) kendi örnek içerik durumunu (canlı ders, sunum, ödev teslimleri, duyuru) hâlâ "cagri_panel_*" anahtarlarında tutar;
    yönetim verisiyle bağlı olanlar: dersler, eğitmen atamaları, öğrenci ders kayıtları, kontenjan bilgisi, ödev/materyal filtresi, öğrenci listesi, ders talebi.
    Eğitmenin panelde eklediği ödev/materyal/quiz yönetim "İçerik denetimi"ne ve notlar yönetim "Notlar" tablosuna henüz otomatik yazılmaz (ortak köprü eklenebilir).
  - Öğrenci panelindeki duyurular/notlar tam olarak yönetim verisinden beslenmez (ana sayfa duyuruları ve ders listesi beslenir).
  - Gider kalemleri izlenmez (Gelir-gider raporunda gider sütunu boştur). E-posta gönderimi yoktur (ayarlar yalnızca saklanır).
  - Aylık takvimde tekrarlayan dersler haftalık gün eşlemesiyle gösterilir; istisna/iptal tarihi yoktur.
  - Ana sitedeki çok dilli (EN) metinler CMS düzenlemelerinde TR ile aynı gösterilir.
