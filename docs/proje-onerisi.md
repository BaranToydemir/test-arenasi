# Test Arenası — Proje Önerisi ve Oyunlaştırma Tasarımı

**Ekip Üyeleri:** İbrahim Baran Toydemir, Hasan Kaan Arslan  
**Proje Adı:** Test Arenası  

## 1. Amaç ve Hedef Kullanıcı

**Hedef kullanıcı:** Geliştirdiği oyunu denetmek isteyen ve arkadaşlarının oyunlarını test ederek geri bildirim veren oyun tasarımı öğrencileridir.

**Oyunlaştırılan etkinlik:** Öğrencilerin birbirlerinin oyun prototiplerini oynayıp tekrar edilebilir hata raporları yazması ve oyun sahiplerinin bu raporları inceleyip doğrulamasıdır. Genellikle sıkıcı veya ihmal edilen oyun testi süreci, puan, seviye, rozet, günlük seri ve liderlik tablosuyla motive edici bir deneyime dönüştürülür.

## 2. Seçilen Oyunlaştırma Ögeleri

### Zorunlu Ögeler
- **Puan (XP):** Oyun paylaşma, hata raporu gönderme, raporun onaylanması ve gelen raporları inceleme eylemlerinden sunucu tarafında hesaplanan XP kazanılır.
- **Seviye Sistemi (5 Seviye):** Toplam XP arttıkça kullanıcı *Çaylak* seviyesinden *Arena Ustası* seviyesine kadar yükselir.
- **Rozetler (7 Başlangıç Rozeti + Dinamik Yönetim):** Belirli ölçüt ve hedef sayılara ulaşıldığında otomatik açılan rozetler bulunur. Yöneticiler hazır ölçütlerden yeni rozetler tanımlayabilir.
- **Liderlik Tablosu:** Haftalık (Pazartesi 00.00 Türkiye saatinden itibaren) ve Tüm Zamanlar olmak üzere iki sekmeden oluşur.

### Seçmeli Ögeler
- **İlerleme Çubuğu:** Profil sayfasında mevcut seviye, bir sonraki seviyeye kalan XP ve ilerleme yüzdesi görsel olarak gösterilir.
- **Anlık Bildirimler:** Kazanılan yeni XP, açılan rozet ve seviye atlama bildirimleri kullanıcı sayfayı açtığında görünür şekilde sunulur.
- **Günlük Seri (Streak):** Art arda hata raporu gönderilen gün sayısı takip edilir; bir gün boş geçildiğinde seri sıfırlanır.

## 3. İlk Puan, Seviye ve Rozet Kuralları

Tüm puan, sınır, seviye ve rozet hesaplamaları yalnızca sunucuda yapılır.

### Puan Tablosu

| Eylem | XP | Günlük Sınır |
| --- | --- | --- |
| Oyun paylaşmak | 20 | 1 oyun |
| Hata raporu göndermek | 10 | 5 rapor (aynı oyuna en fazla 2) |
| Günün ilk raporu | +5 | 1 kez |
| Raporu onaylandı: küçük hata | 20 | Rapor sınırına bağlı |
| Raporu onaylandı: orta hata | 40 | Rapor sınırına bağlı |
| Raporu onaylandı: kritik hata | 80 | Rapor sınırına bağlı |
| Gelen raporu incelemek | 5 | 5 inceleme (sınır sonrası inceleme sürer, XP vermez) |

### Seviye Eşikleri

| Seviye | Ad | Gereken Toplam XP |
| --- | --- | --- |
| 1 | Çaylak | 0 |
| 2 | Testçi | 75 |
| 3 | Hata Avcısı | 250 |
| 4 | Kıdemli Avcı | 600 |
| 5 | Arena Ustası | 1200 |

### Başlangıç Rozetleri

| Rozet | Ölçüt | Hedef |
| --- | --- | --- |
| İlk Av | Rapor göndermek | 1 |
| Arena Kurucusu | Oyun paylaşmak | 1 |
| Kritik Vuruş | Kritik raporu onaylanmak | 1 |
| Keskin Göz | Raporu onaylanmak | 5 |
| Kâşif | Farklı oyunlara rapor yazmak | 5 |
| Ateşli Seri | Art arda rapor gönderilen gün | 3 |
| Adil Hakem | Rapor incelemek | 10 |

## 4. Kapsam Sınırları

Uygulama; kayıt/giriş, oyun paylaşma (harici bağlantı ile), hata raporu gönderme/inceleme, profil, liderlik tablosu, koyu tema, mobil uyum ve yönetici paneli (rozet ve oyun yönetimi) özelliklerini kapsar. Dosya yükleme, yorum/mesajlaşma, görev sistemi, sanal mağaza, takım yapısı ve harici OAuth girişleri kapsam dışındadır.
