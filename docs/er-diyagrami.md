# Test Arenası — Veritabanı ER Diyagramı

Veritabanı PostgreSQL (Neon) üzerinde Prisma ORM ile yönetilir ve 6 ilişkili tablodan oluşur: `User`, `Game`, `BugReport`, `XpLog`, `Badge` ve `UserBadge`.

## Tasarım Kararları

- **Toplam XP saklanmaz:** Kullanıcının toplam ve haftalık XP değeri her zaman `XpLog` kayıtlarının toplamından hesaplanır. Böylece puan bakiyesi ile işlem geçmişi hiçbir zaman çelişmez.
- **Çift puan koruması:** `XpLog` tablosundaki `(userId, reason, sourceId)` benzersizlik kısıtı aynı eylemin iki kez XP üretmesini veritabanı düzeyinde engeller.
- **Atomik onay işlemi:** Bir rapor onaylandığında rapor durumu, XP kayıtları ve kazanılan rozetler tek bir veritabanı transaction’ı içinde işlenir.
- **Dinamik rozet sistemi:** `Badge` tablosu `metric` ve `target` alanları taşır; yönetici yeni bir rozet eklediğinde sunucu bu rozeti kod değişikliği olmadan otomatik değerlendirir.

## ER Diyagramı

```mermaid
erDiagram
    User {
        String id PK
        String name
        String email UK
        String passwordHash
        Role role
        DateTime createdAt
        DateTime updatedAt
    }

    Game {
        String id PK
        String title
        String genre
        String description
        String playUrl
        Boolean isPublished
        String authorId FK
        DateTime createdAt
        DateTime updatedAt
    }

    BugReport {
        String id PK
        String title
        String steps
        Severity suggestedSeverity
        Severity finalSeverity
        ReportStatus status
        String rejectionReason
        DateTime reviewedAt
        String gameId FK
        String reporterId FK
        String reviewerId FK
        DateTime createdAt
        DateTime updatedAt
    }

    XpLog {
        String id PK
        Int amount
        XpReason reason
        String sourceId
        Boolean seen
        String userId FK
        DateTime createdAt
    }

    Badge {
        String id PK
        String name UK
        String description
        String icon
        BadgeMetric metric
        Int target
        DateTime createdAt
        DateTime updatedAt
    }

    UserBadge {
        String id PK
        String userId FK
        String badgeId FK
        DateTime earnedAt
        Boolean seen
    }

    User ||--o{ Game : "paylasir"
    User ||--o{ BugReport : "raporlar"
    User ||--o{ BugReport : "inceler"
    Game ||--o{ BugReport : "raporlanir"
    User ||--o{ XpLog : "kazanir"
    User ||--o{ UserBadge : "sahiptir"
    Badge ||--o{ UserBadge : "kazanilir"
```
