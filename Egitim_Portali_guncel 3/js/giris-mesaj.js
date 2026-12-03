/* çağrı · giriş sayfalarında ?neden=... parametresine göre bilgi mesajı gösterir */
(function(){var M={zaman:'Uzun süre işlem yapılmadığı için oturumunuz kapatıldı. Lütfen yeniden giriş yapın.',sonlandirildi:'Oturumunuz yönetici tarafından sonlandırıldı.',
    askida:'Hesabınız yönetim tarafından askıya alındı; giriş yapamazsınız.',pasif:'Hesabınız pasif durumda; giriş yapamazsınız.',yok:'Hesap bulunamadı. Lütfen yeniden giriş yapın.',yetki:'Bu sayfa için yetkiniz yok.',bakim:'Site bakımda.'};
    var n=new URLSearchParams(location.search).get('neden');if(!n||!M[n])return;
    document.addEventListener('DOMContentLoaded',function(){var e=document.getElementById('giris-mesaj');if(e){e.textContent=M[n];e.setAttribute('role','alert')}})})();
   
   /* Kurtarma bağlantısı: eski sürümden kalan veriler yüzünden giriş çalışmazsa tek tıkla temizler (yalnızca bu sitenin "cagri_" verileri) */
   (function(){document.addEventListener('DOMContentLoaded',function(){
    var f=document.getElementById('giris-formu');if(!f)return;
    var p=document.createElement('p');p.className='alt-link';p.style.fontSize='.8rem';p.style.opacity='.8';
    var a=document.createElement('a');a.href='#';a.textContent='Giriş sorunu mu yaşıyorsunuz? Verileri sıfırla';
    a.addEventListener('click',function(e){e.preventDefault();
     if(!confirm('Bu tarayıcıdaki tüm örnek veriler (kayıtlar, oturum vb.) silinip demo verileri yeniden yüklenecek. Devam edilsin mi?'))return;
     try{Object.keys(localStorage).filter(function(k){return k.indexOf('cagri_')===0&&k!=='cagri_tema'&&k!=='cagri_dil'}).forEach(function(k){localStorage.removeItem(k)})}catch(x){}
     location.href=location.pathname});
    p.appendChild(a);f.appendChild(p)})})();