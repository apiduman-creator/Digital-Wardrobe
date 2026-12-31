# Yapılacaklar — Canlı Backlog

> Bu dosya **her session sonunda güncellenmeli**. Projenin tek doğru durum kaynağı burasıdır.
> Son güncelleme: 30 Aralık 2026

---

## 📍 Kaldığımız Yer (30 Aralık 2026) — "Neredeyiz?" sorusunun cevabı

**Durum özeti:** Build 31 TestFlight'ta, AI analizi telefonda çalışıyor, canlı backend `0cc588b`. Kod tarafında iş kalmadı; kalan her şey doğrulama + mağaza hazırlığı.

### ⏸️ SIRADAKİ ADIM: Render Auto-Deploy düzeltmesi (yarıda kaldı)

**Sorun:** Render'da Auto-Deploy "On Commit" görünüyor ama hiç tetiklenmiyor. Events'teki tüm deploy'lar (11–30 Aralık) "Manually triggered". `0eb64fc` 9 Aralık'ta push edildi ama ancak 11 Aralık'ta elle deploy edildi. 25 Ekim sonrası haftalarca canlıda eski kodun çalışmasının sebebi de büyük ihtimalle bu.

**Elenen sebep:** Servis "Public Git Repository" değil. Settings → Build → Source'ta `apiduman-creator / Digital-Wardrobe` GitHub ikonuyla bağlı, Git Credentials `apiduman@gmail.com`.

**Kalan şüphe:** Render GitHub App'in repoya erişimi yok ya da askıda (elle deploy kimlik bilgileriyle çalışıyor, ama push bildirimi GitHub App üzerinden geliyor).

**Yapılacak (GitHub tarafı, ~2 dk):**
1. GitHub → profil → Settings → Applications → **Installed GitHub Apps**
2. Render yoksa: `github.com/apps/render/installations/new` → hesabı seç → `Digital-Wardrobe`'u ekle → Install
3. Render varsa: Configure → Repository access'te `Digital-Wardrobe` seçili mi? Değilse ekle + Save. "Updated permissions" uyarısı varsa onayla.

**Test:** Claude Code'un hazırladığı docs commit'ini (repo `docs/05-YAPILACAKLAR.md`) onayla + push ettir → elle hiçbir şey yapmadan Render Events'e bak. "Manually triggered" yazmayan bir "Deploy started" kaydı = düzeldi.
- Not: Repodaki `docs/05` bu dosyanın eski kopyası. Claude Code'un diff'i onay bekliyordu. En temizi: repodaki dosyayı bu Project sürümüyle değiştirtmek.
- Sonuca göre `04-CALISMA-KILAVUZU.md` (Render deploy bilgisi) ve `06-DERSLER-VE-KONTROL-LISTESI.md` (yeni dersler) güncellenecek.
- **Blocker değil:** Düzelmezse süreç "her backend push'undan sonra Render → Manual Deploy → Events'te live commit'i doğrula" olarak belgelenir.

### Sonra (App Store'a kadar sırayla)
1. **Regresyon testi (build 31, telefonda ~15 dk):** onboarding'de hesap adımı yok · Ayarlar → Gizlilik linki açılıyor · ekle/sil/düzenle · kartela · kombin üretirken mevsim seçimi · uygulamayı kapatıp açınca mevsimler korunuyor. (AI analizi ✅ zaten doğrulandı.)
2. **Ekran görüntüleri** (Mac, Xcode simülatörü) — iki set, aşağıdaki maddeye bak
3. **App Store Connect metadata** — metin taslaklarını claude.ai hazırlayacak
4. **İncelemeye gönder**

---

## 🔴 App Store'a Çıkmak İçin Zorunlu

- [x] **Privacy policy** — `docs/index.html` olarak yazıldı, GitHub Pages'te yayında: `https://apiduman-creator.github.io/Digital-Wardrobe/`. Apple 5.1.1, KVKK Aydınlatma unsurları ve Anthropic/Claude API açıklaması dahil.
- [x] **iOS kamera/galeri izin metinleri** — `app.json` → `ios.infoPlist` içine `NSCameraUsageDescription` / `NSPhotoLibraryUsageDescription` eklendi (jenerik değil, özellik bazlı metin).
- [x] **AI açık rıza ekranı (KVKK + Apple 5.1.1 uyumu)** — Onboarding'e yeni "ai_consent" adımı eklendi (checkbox + "Devam Et"); `add-item.tsx`'e de aynı `ai_consent_given` AsyncStorage bayrağını kontrol eden bir güvenlik-ağı Alert'i eklendi (onboarding'den önce kurulu kullanıcılar için). Test edildi, çalışıyor.
- [x] **iOS production build** — build 16→31 zinciri sorunsuz. Build 31 (`0eb64fc`'den, 9 Aralık) güncel v1.0 adayı.
- [x] **TestFlight'a yükleme** — `eas submit --platform ios --latest --non-interactive` (ascAppId eklendi, tamamen non-interaktif). Build 31 submit edildi (submission `7eab396f`). İlk denemede "required Apple agreement is missing" hatası → Account Holder sözleşmeyi kabul etti → ikinci deneme başarılı.
- [x] **v1.0 kapsam kararı (25 Ekim):** Hesap özelliği v1.0'da KAPALI — `constants/features.ts` → `ACCOUNTS_ENABLED = false`. Sebep: veri backend'e taşınmıyor (hesabın faydası yok), Render diski kalıcı değil, Apple 5.1.1(v) uygulama içi hesap silme şartı. Kod silinmedi, bayrakla gizlendi; v1.1'de geri gelecek.
- [x] **Ayarlar → "Hakkında"**: Gizlilik Politikası linki (Apple 5.1.1(i) — uygulama içinden erişilebilir olmalı) + sürüm.
- [x] **`/analyze-clothing` ham hata sızıntısı** — backend artık detayı sadece loga yazıyor, kullanıcıya sade Türkçe mesaj; mobilde ağ/parse hataları da sade mesaja çevrildi. (Canlıya ancak Aralık'taki elle deploy ile girdi — bkz. Render maddesi.)
- [x] **Mevsim bug'ı (eski "17 TS hatası")** — gerçek bir bug'dı: her açılışta çoklu mevsim bilgisi siliniyor, detayda "—" görünüyor, düzenle'de Kaydet kilitleniyor, kombin üretirken mevsim seçilince çöküyordu. Tek biçim `seasons: Season[]` yapıldı.
- [x] **Kombinler sadece cihazda** — kimlik doğrulamasız `POST /outfits` çağrısı kaldırıldı. Canlıda `/closet/items` ve `/outfits` artık 404 (30 Aralık doğrulandı).
- [x] **Gizlilik politikası v1.0'a göre güncellendi** — hesap/sunucu saklama ifadeleri kaldırıldı, "tüm veriler cihazda" olarak düzeltildi.
- [x] `app.json`: `supportsTablet: false`, `ITSAppUsesNonExemptEncryption: false` — zaten doğru.
- [x] **Anthropic Console'da aylık harcama limiti** — 9 Aralık'ta konuldu (paywall v1.0'da yok — tek maliyet sigortası).
- [x] **AI model emekliliği düzeltmesi** — `claude-sonnet-4-5-20250929` 30 Kasım 2026'da Claude API'de emekliye ayrıldı → `claude-sonnet-5-5` (`0eb64fc`). Sonnet 5.5 cevap biçimi uyumu: metin bloğunu tipe göre seçme + düşünmeyi kapatma (`e1a99b6`). Boş yanıt teşhis logu (`094bda6`). Telefonda doğrulandı.
- [x] **İstemci IP düzeltmesi** — Render proxy'si `X-Forwarded-For`'u temizlemiyor (sadece sona ekliyor) → strike sistemi sahte IP ile atlatılabiliyordu. Önce `trust proxy` (`15dd811`), sonra `clientIp()` = `CF-Connecting-IP`, yoksa `req.ip` (`0cc588b`). Yerelde + canlıda ölçüldü (30 Aralık): sahte XFF sayacı etkilemiyor, farklı cihazlar ayrı sayaçta.
- [ ] **Regresyon testi (build 31)** — onboarding'de hesap adımı yok, Ayarlar → Gizlilik linki açılıyor, ekle/sil/düzenle, kartela, kombin üretirken mevsim seçimi, uygulamayı kapatıp açınca mevsimler korunuyor mu. (AI analizi ✅)
- [ ] **Ekran görüntüleri — KURAL DEĞİŞTİ:** Apple artık **"Dynamic Island'lı iPhone (orta ekran)"** setini zorunlu tutuyor (iPhone 17 Pro, **1206×2622**). Büyük set de çekilecek (iPhone 17 Pro Max, **1320×2868**). İkisi de Mac'te Xcode simülatörüyle: `npx expo start --no-dev --minify --clear` → Shift+i ile cihaz seç → fotoğrafları simülatöre sürükle-bırak → `xcrun simctl status_bar booted override --time "9:41" --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3` → Cmd+S. Mac'te `artifacts/mobile/.env` yoksa `EXPO_PUBLIC_API_URL=https://gardirop-api.onrender.com` ile oluştur. iPhone 13 mini görüntüleri uymaz.
- [ ] **App Store Connect metadata** — isim, alt başlık, açıklama, anahtar kelimeler, destek URL'i (GitHub Pages'e `destek.html` eklenebilir), kategori (Yaşam Tarzı), yaş derecelendirmesi (yeni genişletilmiş anket), App Privacy formu (Fotoğraflar → Uygulama İşlevselliği → kullanıcıya bağlı değil → izleme yok), inceleme notu (Render uykusu/UptimeRobot), ülke seçimi (sadece TR mi? → AB DSA "trader" beyanından kaçınır).
- [ ] **İncelemeye gönder**

## 🟠 Monetizasyon (kullanıcının yeni önceliği)

- [ ] **RevenueCat entegrasyonu** — `react-native-purchases`, iOS IAP. ~2-3 sa. (App Store Connect → Business'ta **Paid Apps** sözleşmesi + banka/vergi bilgisi gerekecek.)
- [ ] **Freemium sınırı** — ilk 5 AI tarama ücretsiz, sayaç tutulmalı. ~1 sa
- [ ] **Paywall ekranı** — Atelier Couture diline uygun tasarım. ~1-2 sa
- [ ] Fiyat modeli kesinleştir — abonelik mi, paket mi, ikisi mi? (bkz. `03-URUN-STRATEJISI.md`)
- [ ] Analiz modeli maliyeti — Sonnet 5.5 yerine daha ucuz model (Haiku) değerlendirilebilir (yayından sonra)

## 🟡 Yeni Özellik: AI Kombin Önerisi

- [ ] **Backend endpoint** — gardıroptaki kıyafetleri alıp renk uyumu + mevsim + stil (Minimalist / Streetwear / Business Casual) baz alarak kombin önerisi döndürür. ~1 sa
  - Maliyet: öneri başına ~500-800 token ≈ **$0.002**
- [ ] **Mobile öneri ekranı** — ~2-3 sa
- [ ] Premium'a bağla

## 🟡 Yarım Kalan Altyapı

- [ ] **Backend auth + veri taşıma — v1.1** (ikisi birlikte yapılmalı, tek başına auth'un faydası yok). Sıra: Turso hesabı → backend bağlantısı Turso'ya → migrate-once (anonim kullanıcı local kalır) → `authFetch` → **uygulama içi hesap silme** (Apple 5.1.1(v) — zorunlu) → `ACCOUNTS_ENABLED = true` → gizlilik politikası + App Privacy formu güncellemesi
  - [x] Backend auth uçları (`/register`, `/login`) doğrulandı — Render production'da JWT dönüyor
  - [x] Mobile'da token kalıcılığı + merkezi auth context (`AuthContext.tsx`, `authFetch()` helper'ı hazır)
  - [x] Kalıcı kayıt/giriş ekranı (`app/auth.tsx`) + Ayarlar entegrasyonu — Build 27'de test edildi, sorunsuz (commit d309d64, 70e2e02)
  - [x] Onboarding'e atlanabilir hesap daveti (commit cad8e68) — v1.0'da bayrakla gizli
  - [ ] Hesap silme (backend ucu + Ayarlar'da buton + onay)
  - [ ] Şifremi unuttum — Resend (email servisi) + doğrulanmış özel domain kurulana kadar ertelendi; kurulunca kod-tabanlı (deep link değil) sıfırlama eklenecek
  - [ ] `/closet` ve `/outfits` isteklerinde ham `fetch` yerine `authFetch` kullanımına geçiş
  - [ ] Tek seferlik migration — mevcut AsyncStorage verisi ilk login'de backend'e taşınacak
  - [ ] `routes/index.ts` içinde `/closet` ve `/outfits` üzerine `authMiddleware` **geri eklenecek**
- [ ] **Ayarlar → Hesap bölümü çok yalın** — giriş yapınca sadece "Giriş yapıldı" + "Çıkış Yap" görünüyor, gerçek kullanıcı bilgisi yok. `AuthContext` email'i hiç tutmuyor. Onboarding'de kullanıcı bilgisi toplanmaya başlayınca zenginleştirilecek. App Store yayınından SONRA, cilalama sprintinde.
- [ ] **Kombinler sayfası görsel iyileştirme** — kartlar hâlâ sade, görsel yok. ~1 sa
- [ ] **Takvim güçlendirmesi** — giyilen kıyafetin rengi/fotoğrafı takvimde görünsün. ~1-2 sa

## 🟢 Sonraya / MVP Sonrası

- [ ] Seed data (demo kıyafetler)
- [ ] Push notification — "Bugün ne giyeceksin?"
- [ ] Maskot animasyonları (cilalama sprintinde)
- [ ] Affiliate modeli — marka tanınınca alışveriş butonu
- [ ] Görsel içerik moderasyonu (uygunsuz fotoğraf kontrolü)
- [ ] Android build + Play Store
- [ ] `outfits.item_ids` → ayrı `outfit_items` junction tablosu (teknik borç)
- [ ] `item/[id].tsx` ve `add-item.tsx` hâlâ eski `Colors.light` paletini kullanıyor — Atelier Couture'a (P.bg, Playfair, özel header) taşınacak (cilalama sprinti)
- [ ] Fits analizinden onaylananlar: temel parça kütüphanesi (cold start), fotoğraf çekim rehberi (ilk kullanımda), cost-per-wear (fiyat alanı), "Sana nasıl seslenelim?"
- [ ] Squircle köşeler (`borderCurve: 'continuous'`)
- [ ] Güvenlik: `helmet`, CORS kontrolü, `pnpm audit`
- [ ] `ColorSelector` component'indeki `defaultSizing` artık hiçbir yerden çağrılmıyor (her iki ekran da `size="compact"` kullanıyor) — ileride ya kaldırılıp `size` prop'u sadeleştirilmeli, ya da üçüncü bir kullanım yeri çıkarsa saklanmalı.
- [ ] `*.tsbuildinfo` dosyalarını `.gitignore`'a ekle + `git rm --cached` (şu an `lib/db/tsconfig.tsbuildinfo` git'te takip ediliyor, typecheck her çalıştığında değişiyor)
- [ ] `eas-cli` güncellemesi (20.1.0 → güncel) — App Store gönderiminden SONRA (build pipeline'ına gönderim öncesi dokunulmaz)
- [ ] Hız sınırı IPv6: bir IPv6 kullanıcısı kendi adres bloğunda adres değiştirip yeni sayaç alabilir (express-rate-limit `ipKeyGenerator` ile /56 maskeleme). Düşük öncelik — harcama limiti zararı sınırlıyor.
- [ ] Render diski deploy'da sıfırlanıyor → strike kayıtları da siliniyor (v1.0 için kabul edildi)

---

## ✅ Tamamlananlar (arşiv)

### 9–30 Aralık 2026 session'ları
- [x] Anthropic harcama limiti (9 Aralık)
- [x] Model emekliliği tespit edildi ve düzeltildi (`0eb64fc`, `e1a99b6`, `094bda6`)
- [x] Build 31 alındı (EAS sayacı 30'du; 28–30 sırasıyla `7a239b7`, `cdce4e7`, `fe637d5`'ten alınmıştı), Apple sözleşmesi kabul edildi, TestFlight'a submit edildi
- [x] Canlı sunucunun 25 Ekim öncesi kodu çalıştırdığı tespit edildi → elle deploy ile güncellendi
- [x] İstemci IP / strike sahteciliği düzeltmesi (`15dd811`, `0cc588b`), canlıda ölçülerek doğrulandı
- [x] Claude Code ↔ claude.ai senkron kontrolü yapıldı (30 Aralık) — ayrışmalar giderildi

### 09 Eylül 2026 session'ı
- [x] **Renk seçici kartela redesign — TAMAMEN BİTTİ (3 adım):**
  1. Dil tutarlılığı: preset renkler artık sabit Türkçe isim (`constants/colors.ts`'teki `nameTr` alanı), custom renkler `hexToColorName` ile Türkçe; kaydedilen `colorLabel` de artık Türkçe.
  2. Kod birleştirme: `add-item.tsx` + `item/[id].tsx`'teki tekrarlanan renk seçici mantığı (grid + wheel picker + custom renk CRUD + long-press menü) ortak `components/ColorSelector.tsx` component'ine taşındı (`size` prop'uyla default/compact iki boyut destekleniyor, AI foto analizi sonrası key-remount ile renk otomatik senkron oluyor). Eski ölü `components/ColorPicker.tsx` silindi.
  3. Bottom sheet UX'i: form üzerinde artık sadece tıklanabilir bir önizleme satırı (dot + renk adı) var; dokununca ızgara + özel renk ekleme bir "kartela" (bottom sheet modal) içinde açılıyor, "Tamam" butonuyla kapatılıyor, çoklu renk seçimi (2 renk + rainbow) destekleniyor. Wheel picker ve long-press action sheet modalları, iOS'un iç içe modal davranışına uygun şekilde kartela modalının içine nested olarak taşındı.
- [x] Kıyafet silme: yetim fotoğraf dosyası artık `FileSystem.deleteAsync` ile temizleniyor (`ClosetContext.deleteItem`).
- [x] Fotoğraf ekleme akışı düzeltildi: `manipulateAsync`'teki width+height birlikte verilme hatası (oran bozan sıkıştırma) giderildi, `allowsEditing` + `aspect:[25,22]` (Gardırop ana ekranındaki carousel kartının gerçek oranı) ile native kırpma ekranı (ızgaralı) eklendi.
- [x] Build 20→24, hepsi TestFlight'ta test edildi ve doğrulandı.
- [x] **App Store Connect ekran görüntüleri artık blocker'sız** — kartela bittiği için ekran görüntüsü almaya başlanabilir.

### Kod tabanı temizliği
- [x] PostgreSQL şeması → SQLite (`pgTable` → `sqliteTable`)
- [x] `better-sqlite3` → `@libsql/client` (Windows native build sorunu)
- [x] `closet.ts` içindeki bozuk import sırası düzeltildi
- [x] `cross-env` ile Windows-only `set NODE_ENV` script'i düzeltildi
- [x] `seasons` (dizi) / `season` (string) tip uyumsuzluğu hizalandı
- [x] Drizzle migrate ↔ `initializeTable()` çakışması çözüldü

### Güvenlik sprinti
- [x] API key backend'e taşındı
- [x] Strike sistemi (server-side, 3 strike → 24 saat blok)
- [x] Rate limiting (global 100/dk, analyze 10/dk)
- [x] Fotoğraf boyutu limiti (5MB)
- [x] Input validation (name 100 / brand 50 / notes 500)
- [x] Analiz öncesi onay dialogu
- [x] `express.json` limiti 10mb'a çıkarıldı

### Özellikler
- [x] AI ile fotoğraf tanıma (Claude Vision)
- [x] Fotoğraf optimizasyonu (800x800, q0.4 → 5x token tasarrufu)
- [x] Fotoğrafların cihazda saklanması (expo-file-system)
- [x] Kıyafet durum etiketleri
- [x] Cover Flow carousel ana sayfa
- [x] Onboarding akışı
- [x] Türkçeleştirme

### Tasarım
- [x] Renk picker feedback loop bug'ı (siyah daire sorunu)
- [x] Hex → Türkçe renk isimleri (HSL algoritması)
- [x] Custom renklere long press menüsü
- [x] Maskot karakter tasarımı + 14 görsel
- [x] Atelier Couture yeniden tasarımı
- [x] Header standardizasyonu (3 sekme identik)
- [x] Kombinler butonları alt bara taşındı
- [x] App ikonu + splash screen

### Deployment
- [x] Render'a deploy (⚠️ Auto-Deploy tetiklenmiyor — bkz. "Kaldığımız Yer")
- [x] UptimeRobot monitörü
- [x] EAS Build yapılandırması
- [x] Apple Developer hesabı + enrollment
