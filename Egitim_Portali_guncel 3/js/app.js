/* çağrı · tüm sayfaların davranışları */
(function(){
  if(window.__BAKIM)return; // bakım modunda sayfa davranışları çalışmaz (js/site.js)
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const LS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const liste=(k,d)=>[...(LS(k)||[]).filter(Array.isArray),...d]; // eğitmenin eklediği + örnek veriler
  const T=k=>(window.CAGRI&&CAGRI.t)?CAGRI.t(k):k;            // çeviri (js/tema.js)
  const dilKodu=()=>(window.CAGRI&&CAGRI.dil)?CAGRI.dil():'tr';
  function toast(t){const e=$('#toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2500)}
  /* Kullanıcı listesi artık yönetim veri katmanından (cagri_ogrenciler / cagri_egitmenler) türetilir. Şifre alanı ASLA taşınmaz. */
  try{localStorage.removeItem('cagri_kullanicilar')}catch(e){} // eski düz metin şifreli hesaplar temizlenir
  function users(){const m=(k,rol)=>(LS(k)||[]).map(x=>({ad:x.ad,soyad:x.soyad,unvan:x.unvan,kullanici:x.kullanici,rol,okul:x.kurum||'Örnek Üniversitesi',no:x.sicil||x.no,sinif:x.sinif,eposta:x.eposta,bolum:x.bolum||((window.YD&&YD.PROG[x.program])||'')}));
   return[...m('cagri_ogrenciler','ogrenci'),...m('cagri_egitmenler','egitmen')]}
  function oturum(rol){const o=LS('cagri_oturum'),r=o&&(o.rol||(o.kullanici==='egitmen'?'egitmen':'ogrenci'));
   if(!o||r!==rol){location.href=rol+'-giris.html';return null}return o}
  function cikis(){const b=$('#cikis');if(!b)return;const o=LS('cagri_oturum');
   b.onclick=()=>{localStorage.removeItem('cagri_oturum');location.href='index.html'}}
  function profilHTML(m){const S=[['Ad soyad',(m.unvan?m.unvan+' ':'')+m.ad+' '+(m.soyad||'')],['Okul / kurum',m.okul],['Bölüm',m.bolum],[m.rol==='egitmen'?'Sicil numarası':'Okul numarası',m.no],...(m.sinif?[['Sınıf',m.sinif]]:[]),['E-posta',m.eposta],['Kullanıcı adı',m.kullanici]];
   return`<h2>Profilim</h2><div class="card pad">${S.map(r=>`<div class="row"><b>${r[0]}</b><span>${esc(r[1]||'-')}</span></div>`).join('')}</div>`}
  /* ---------- KİŞİYE ÖZEL KİMLİK KATMANI (her sayfada: kim giriş yapmış belli olur) ---------- */
  const ROL={ogrenci:'Öğrenci',egitmen:'Öğretim elemanı',yonetici:'Yönetici'},SAYFA={ogrenci:'ogrenci.html',egitmen:'egitmen.html',yonetici:'yonetim.html'};
  const renk=t=>{let h=0;for(const c of String(t))h=(h*31+c.charCodeAt(0))%360;return h};
  const selam=()=>{const h=new Date().getHours();return h<6?'İyi geceler':h<12?'Günaydın':h<18?'İyi günler':'İyi akşamlar'};
  const kisi=()=>{const o=LS('cagri_oturum');if(!o)return null;
   const rol=o.rol||(o.kullanici==='egitmen'?'egitmen':'ogrenci'),m=users().find(x=>x.kullanici===o.kullanici)||o;
   return{o,m,rol,tam:(rol==='egitmen'&&m.unvan?m.unvan+' ':'')+m.ad+' '+(m.soyad||''),
    av:`<i style="background:hsl(${renk(o.kullanici||o.ad)} 70% 78%)">${esc((m.ad||'?').charAt(0)+(m.soyad||'').charAt(0))}</i>`}};
  function kimlik(){
   const k=kisi();if(!k)return;const{o,m,rol,tam,av}=k;
   if(document.body.dataset.sayfa!=='ana'){document.body.dataset.mod=rol;document.title=m.ad+' · '+document.title}
   const chip=`<a class="chip" href="${SAYFA[rol]}" title="Panelime git">${av}<span><b>${esc(tam)}</b><small>${ROL[rol]}</small></span></a>`;
   const c=$('#cikis'),nav=$('.nav'),bl=nav&&$('.btn-login',nav);
   if(c)c.insertAdjacentHTML('beforebegin',chip);else if(bl)bl.insertAdjacentHTML('beforebegin',chip);else if(nav)nav.insertAdjacentHTML('beforeend',chip);
   const y=$('#yan-menu');
   if(y)y.insertAdjacentHTML('afterbegin',`<div class="kimlik-kart">${av}<div><b>${esc(tam)}</b><small>${ROL[rol]}${m.bolum?' · '+esc(m.bolum):''}<br>${esc(m.okul||'')}<br>Son giriş: ${o.onceki?new Date(o.onceki).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'}):'ilk giriş 🎉'}</small></div></div>`);
   if(/secim|giris|kayit/.test(document.body.dataset.sayfa)){const w=$('main .container');
    if(w){w.insertAdjacentHTML('afterbegin',`<div class="card pad oturum-bant"><span>${av}<b>${esc(tam)}</b> olarak giriş yaptınız.</span><div class="actions"><a class="btn btn-primary" href="${SAYFA[rol]}">Panelime git</a><button class="btn btn-ghost" id="cikis-b" type="button">Çıkış yap</button></div></div>`);
     $('#cikis-b').onclick=()=>{window.YD?YD.Oturum.kapat():localStorage.removeItem('cagri_oturum');location.reload()}}}
  }
  /* ana sayfa: ESKİ (standart) biçim. Giriş yapmış olsun olmasın herkes aynı sayfayı görür:
     karşılama → nasıl çalışır → hakkımızda → içeriklerimiz → duyurular. Kişiye özel pano / "Bugün senin için" bölümü yoktur.
     Giriş yapan kişi yalnızca menüdeki kimlik rozetini ve "Panelim" düğmesini görür. */
  function moduUygula(){
   const k=kisi();document.body.dataset.mod='ziyaretci';
   $$('[data-for]').forEach(e=>e.hidden=!e.dataset.for.split(' ').includes('ziyaretci'));
   const nav=$('.nav'),bl=$('.btn-login',nav);
   const M=[['#anasayfa','nav.anasayfa'],['#nasil','nav.nasil'],['#hakkimizda','nav.hakkimizda'],['#iceriklerimiz','nav.icerik'],['#iletisim','nav.iletisim']];
   $$('a:not(.btn-login)',nav).forEach(a=>a.remove());
   bl.insertAdjacentHTML('beforebegin',M.map(x=>`<a href="${x[0]}" data-i18n="${x[1]}">${T(x[1])}</a>`).join(''));
   const cl=$('.live[aria-label]'),c=liste('cagri_canli',CANLI)[0],hc=(DERSLER.find(d=>d.ad===c[1])||{}).hoca,ogr=k&&k.rol==='ogrenci',ak=ogr?'live.katil':'live.giris';
   cl.innerHTML=`<p class="eyebrow" data-i18n="live.eyebrow">${T('live.eyebrow')}</p><h3>${esc(c[1])}</h3><p>${esc(c[0])}${hc?' · '+esc(hc):''}</p><a class="btn btn-primary" href="${ogr?'ogrenci.html#cd':'giris.html'}" data-i18n="${ak}">${T(ak)}</a>`;
   const yaz=(e,key)=>{if(e){e.dataset.i18n=key;e.textContent=T(key)}};
   if(k){bl.href=SAYFA[k.rol];yaz($('[data-i18n]',bl),'nav.panelim')}}

  /* ---------- ANA SAYFA ---------- */
  /* yönetimden yayınlanan duyurular → ana sayfa biçimine ([başlık, tarih, etiket]) çevrilir */
  function yonDuyuru(){const b=new Date().toISOString().slice(0,10),E={bilgi:'Duyuru',onemli:'Önemli',acil:'Acil'};
   return(LS('cagri_duyurular')||[]).filter(d=>!Array.isArray(d)&&d.durum==='yayinda'&&d.hedef==='herkes'&&d.yayin<=b&&(!d.bitis||d.bitis>=b)).sort((x,y)=>(y.sabit?1:0)-(x.sabit?1:0)||y.yayin.localeCompare(x.yayin))
    .map(d=>[d.baslik,new Date(d.yayin).toLocaleDateString('tr-TR'),(d.sabit?'📌 ':'')+E[d.onem]])}
  function anasayfa(){
   moduUygula();
   /* --- Duyurular: akademik takvim odaklı (data.js > DUYURULAR), dil değişince yenilenir --- */
   const duyuruCiz=()=>{const l=$('#duyuru-listesi');if(!l)return;const en=dilKodu()==='en';
    l.innerHTML=[...yonDuyuru(),...DUYURULAR].slice(0,5).map(d=>{
     const b=en&&d[3]?d[3]:d[0],t=en&&d[4]?d[4]:d[1],g=en&&d[5]?d[5]:(d[2]||T('duyuru.etiket'));
     return`<li><div><b>${esc(b)}</b><span>${esc(t)}</span></div><mark class="tag soft">${esc(g)}</mark></li>`}).join('')};
   duyuruCiz();
   $$('.nav a').forEach(a=>a.addEventListener('click',()=>{const t=$('#menu-toggle');if(t)t.checked=false}));
   const g=$('#galeri');
   if(g){const sl=$$('.slide',g),dt=$$('.dots i',g);let i=0,dur=false,tm;g.classList.add('js');
    const git=n=>{i=(n+sl.length)%sl.length;sl.forEach((s,k)=>s.classList.toggle('on',k===i));dt.forEach((d,k)=>d.classList.toggle('on',k===i))};
    const oyna=()=>{clearInterval(tm);tm=setInterval(()=>git(i+1),5000)};
    git(0);oyna();
    g.addEventListener('click',e=>{const b=e.target.closest('[data-galeri]');if(!b)return;const a=b.dataset.galeri;
     if(a==='durdur'){dur=!dur;if(dur){clearInterval(tm);b.textContent='▶';b.setAttribute('aria-label','Galeriyi başlat')}else{oyna();b.textContent='❚❚';b.setAttribute('aria-label','Galeriyi durdur')}return}
     git(a==='ileri'?i+1:i-1);if(!dur)oyna()})}
   /* --- İçeriklerimiz kartları (data.js > ICERIKLER) --- */
   const tr=$('#icerik-seridi');
   const icerikCiz=()=>{const L=dilKodu();
    tr.innerHTML=ICERIKLER.map(c=>`<button class="tile ${c.id}" type="button" data-icerik="${c.id}"><span class="ic" aria-hidden="true">${c.ikon}</span><strong>${esc(c[L].ad)}</strong><em>${esc(c[L].seviye)}</em></button>`).join('')};
   icerikCiz();
   const onc=$('.strip-btn.prev'),son=$('.strip-btn.next');
   const durum=()=>{onc.disabled=tr.scrollLeft<=2;son.disabled=tr.scrollLeft>=tr.scrollWidth-tr.clientWidth-2};
   $$('[data-kaydir]').forEach(b=>b.addEventListener('click',()=>tr.scrollBy({left:236*b.dataset.kaydir,behavior:'smooth'})));
   tr.addEventListener('scroll',durum);addEventListener('resize',durum);durum();
   /* fareyle sürükleyerek yatay kaydırma (dokunmatikte zaten kendiliğinden kayar) */
   let bas=0,sol=0,basti=false,surukledi=false;
   tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;basti=true;surukledi=false;bas=e.clientX;sol=tr.scrollLeft});
   addEventListener('pointermove',e=>{if(!basti)return;const d=e.clientX-bas;if(Math.abs(d)>5){surukledi=true;tr.classList.add('drag')}if(surukledi)tr.scrollLeft=sol-d});
   addEventListener('pointerup',()=>{if(!basti)return;basti=false;tr.classList.remove('drag')});
   tr.addEventListener('click',e=>{if(surukledi){e.stopPropagation();e.preventDefault();surukledi=false}},true);
   /* --- Karta tıklayınca detay penceresi (modal) --- */
   const dl=$('#ders-penceresi');let aktif=null;
   const modalDoldur=()=>{const c=ICERIKLER.find(x=>x.id===aktif);if(!c)return;const k=c[dilKodu()];
    const ik=$('#modal-ikon');ik.textContent=c.ikon;ik.className='modal-img '+c.id;
    $('#modal-baslik').textContent=k.ad;$('#modal-hoca').textContent=c.hoca;$('#modal-sure').textContent=k.sure;
    $('#modal-aciklama').textContent=k.detay;$('#modal-konular').innerHTML=k.konular.map(x=>`<li>${esc(x)}</li>`).join('')};
   tr.addEventListener('click',e=>{const t=e.target.closest('[data-icerik]');if(!t)return;aktif=t.dataset.icerik;modalDoldur();dl.showModal()});
   dl.addEventListener('click',e=>{ // X / Kapat düğmesi ya da pencerenin dışına (arka plana) tıklama kapatır
    const r=dl.getBoundingClientRect(),disinda=e.detail!==0&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
    if(disinda||e.target.closest('[data-kapat]'))dl.close()});
   /* dil değişince dinamik içerik yenilenir */
   document.addEventListener('cagri:dil',()=>{duyuruCiz();icerikCiz();durum();if(dl.open)modalDoldur()});
  }
  
  /* ---------- GİRİŞ / KAYIT (öğrenci ve öğretim elemanı için ayrı sayfalar) ---------- */
  function giris(){
   const rol=document.body.dataset.rol,AD={ogrenci:'öğrenci',egitmen:'öğretim elemanı'};
   if(rol==='egitmen'&&$('#kayit-formu')){location.replace('egitmen-kayit.html');return} // eğitmen kaydı yok: hesaplar yalnızca yönetimce açılır
   users();
   $$('.pw button').forEach(b=>b.addEventListener('click',()=>{const i=b.previousElementSibling,g=i.type==='password';
    i.type=g?'text':'password';b.textContent=g?'🙈':'👁';b.setAttribute('aria-label',g?'Şifreyi gizle':'Şifreyi göster')}));
   const gf=$('#giris-formu');
   /* Giriş artık YD.girisDene ile yapılır: tuzlu SHA-256 doğrulama, 5 hatada kilit, pasif/askıya alınmış hesap engeli, denetim kaydı */
   if(gf)gf.addEventListener('submit',e=>{e.preventDefault();const f=e.target,m=$('#giris-mesaj'),b=f.querySelector('button[type=submit]');
    if(!f.kullanici.value.trim()||!f.sifre.value)return m.textContent='Kullanıcı adı ve şifre zorunludur.';
    if(!window.YD)return m.textContent='Yönetim veri katmanı yüklenemedi.';
    b.disabled=true;m.textContent='Denetleniyor…';
    YD.hazir.then(()=>YD.girisDene(rol,f.kullanici.value,f.sifre.value)).then(r=>{b.disabled=false;
     if(!r.ok)return m.textContent=r.hata;
     location.href=r.oturum.sifreDegistir?'sifre-degistir.html':rol+'.html'}).catch(err=>{b.disabled=false;m.textContent='Giriş sırasında beklenmeyen bir hata oluştu. Aşağıdaki "Verileri sıfırla" bağlantısını deneyin.';console.error(err)})});
   const kf=$('#kayit-formu');
   if(kf)kf.addEventListener('submit',e=>{e.preventDefault();const f=e.target,m=$('#kayit-mesaj'),v=k=>f[k].value.trim();
    const hata=(k,t)=>{m.textContent=t;if(f[k]&&f[k].focus)f[k].focus();return};
    const ZORUNLU=rol==='ogrenci'?['isim','soyisim','okul','bolum','no','sinif','eposta','kullanici']:['isim','soyisim','unvan','okul','bolum','no','eposta','kullanici'];
    for(const k of ZORUNLU)if(!v(k))return hata(k,'Lütfen tüm zorunlu (*) alanları doldurun.');
    const noRe=rol==='ogrenci'?/^\d{4,12}$/:/^[A-Za-z0-9]{3,15}$/;
    if(!noRe.test(v('no')))return hata('no',rol==='ogrenci'?'Okul numarası 4-12 haneli rakam olmalı.':'Sicil numarası 3-15 harf veya rakamdan oluşmalı.');
    if(!/^\S+@\S+\.\S+$/.test(v('eposta')))return hata('eposta','Geçerli bir e-posta adresi girin.');
    if(v('kullanici').length<3)return hata('kullanici','Kullanıcı adı en az 3 karakter olmalı.');
    if(!f.sifre.value)return hata('sifre','Şifre zorunludur.');
    if(f.sifre.value!==f.sifre2.value)return hata('sifre2','Şifreler eşleşmiyor.');
    if(!f.kabul.checked)return hata('kabul','Devam etmek için koşulları kabul etmelisiniz.');
    /* Başvuru, yönetim panelindeki "Başvurular" listesine DÜŞER (durum: beklemede); onaylanmadan giriş yapılamaz. */
    const st=LS('cagri_site')||{};if(st.kayitAcik===false)return hata('kullanici','Kayıt alımı şu anda kapalıdır.');
    if(!window.YD)return hata('kullanici','Sistem hazır değil, sayfayı yenileyin.');
    const ok=YD.DB.liste('ogrenciler'),ay=YD.sifreKontrol(f.sifre.value);if(ay)return hata('sifre',ay);
    if(YD.kullaniciVarMi(v('kullanici')))return hata('kullanici','Bu kullanıcı adı alınmış.');
    if(ok.some(x=>x.no===v('no')))return hata('no','Bu numara ile zaten bir kayıt var.');
    const prog=Object.keys(YD.PROG).find(k=>YD.PROG[k].toLowerCase()===v('bolum').toLowerCase())||'bp';
    YD.hazir.then(()=>YD.sifreHash(f.sifre.value)).then(h=>{YD.DB.ekle('ogrenciler',{no:v('no'),ad:v('isim'),soyad:v('soyisim'),tc:'',dogum:'',eposta:v('eposta'),telefon:'',program:prog,sinif:v('sinif'),kayitTarihi:new Date().toISOString().slice(0,10),kullanici:v('kullanici'),sifre:h,sifreDegistir:false,durum:'beklemede',yorumlar:[],okulBeyan:v('okul'),bolumBeyan:v('bolum')});
    m.textContent='Başvurunuz alındı. Yönetim onayından sonra giriş yapabilirsiniz. Yönlendiriliyorsunuz…';setTimeout(()=>location.href=rol+'-giris.html',2200)}).catch(err=>{m.textContent='Kayıt sırasında bir hata oluştu. Sayfayı yenileyip tekrar deneyin.';console.error(err)});return;
    });
  }
  
  /* ---------- ÖĞRENCİ ve ÖĞRETİM ELEMANI PANELLERİ ---------- */
  /* Panel içerikleri js/panel.js dosyasındadır; burada yalnızca oturum bilgisi hazırlanıp panele verilir. */
  function panelAc(rol){
   const o=oturum(rol);if(!o||!window.CAGRI_PANEL)return;cikis();
   const m=users().find(x=>x.kullanici===o.kullanici)||o;
   const hoca=users().find(x=>x.rol==='egitmen');
   const tam=u=>(u.unvan?u.unvan+' ':'')+u.ad+' '+(u.soyad||'');
   window.CAGRI_PANEL({rol,user:m,tam:tam(m),egitmenAdi:hoca?tam(hoca):null,LS,SV,users,profilHTML:()=>profilHTML(m)});
  }
  const ogrenci=()=>panelAc('ogrenci'),egitmen=()=>panelAc('egitmen');
  
  ({ana:anasayfa,giris:giris,ogrenci:ogrenci,egitmen:egitmen})[document.body.dataset.sayfa]?.();
  kimlik();
  })();