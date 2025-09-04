# 🤖 Onboarding Chatbot Sistemi

Bu proje, kullanıcıları otomatik olarak kayıt eden ve onboarding sürecinden geçiren bir chatbot sistemidir.

## 🎯 Özellikler

- ✅ **Otomatik Kullanıcı Kaydı**: Yeni kullanıcılar otomatik olarak sisteme kaydedilir
- ✅ **Akıllı Onboarding**: İlk ad, sonra email sorar
- ✅ **JSON Veri Saklama**: Her kullanıcı için ayrı JSON dosyası
- ✅ **Chat Geçmişi**: Tüm konuşmalar kaydedilir
- ✅ **Web Arayüzü**: Browser üzerinden test edilebilir
- ✅ **REST API**: Entegrasyon için hazır API

## 🚀 Kurulum ve Çalıştırma

### 1. Gereksinimler
- Node.js 20.9.0 veya üstü
- npm

### 2. Bağımlılıkları Yükle
\`\`\`bash
npm install
\`\`\`

### 3. Chatbot Server'ı Başlat
\`\`\`bash
node chatbot-server.js
\`\`\`

### 4. Web Arayüzünü Aç
Browser'da: http://localhost:3000

## 📱 Kullanım

### Web Arayüzü Üzerinden
1. http://localhost:3000 adresine git
2. Kullanıcı adı gir
3. Mesaj gönder
4. Onboarding sürecini takip et

### API Üzerinden
\`\`\`bash
# Yeni kullanıcı oluştur
curl -X POST -H "Content-Type: application/json" \\
  -d '{"username":"yenikullanici"}' \\
  http://localhost:3000/api/chat

# Mesaj gönder
curl -X POST -H "Content-Type: application/json" \\
  -d '{"username":"yenikullanici","message":"Ahmet Yılmaz"}' \\
  http://localhost:3000/api/chat

# Kullanıcıları listele
curl http://localhost:3000/api/users
\`\`\`

## 🔄 Onboarding Süreci

1. **İlk Giriş**: "Adınız nedir?" sorusu
2. **Ad Verme**: Kullanıcı adını yazar
3. **Email İsteme**: "Email adresiniz?" sorusu
4. **Email Verme**: Email adresini yazar
5. **Tamamlama**: Onboarding biter, normal chat başlar

## 📁 Dosya Yapısı

\`\`\`
├── chatbot-server.js      # Ana server dosyası
├── users/                 # Kullanıcı JSON dosyaları
│   └── kullanici.json    # Her kullanıcının verileri
├── src/mastra/           # Mastra workflow dosyaları (opsiyonel)
└── README.md             # Bu dosya
\`\`\`

## 📊 JSON Veri Yapısı

Her kullanıcı için şu veriler saklanır:
\`\`\`json
{
  "username": "kullanici123",
  "fullName": "Ahmet Yılmaz",
  "email": "ahmet@example.com",
  "onboardingComplete": true,
  "onboardingStep": "complete",
  "timestamp": "2025-09-04T12:45:05.996Z",
  "chatHistory": [
    {
      "message": "Merhaba! Adınız nedir?",
      "timestamp": "2025-09-04T12:45:05.996Z",
      "type": "system"
    }
  ]
}
\`\`\`

## 🛠 API Endpoints

### POST /api/chat
Chatbot ile konuşma

**Request:**
\`\`\`json
{
  "username": "kullanici123",
  "message": "Merhaba"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "lastMessage": "Bot yanıtı",
  "user": { /* kullanıcı verisi */ }
}
\`\`\`

### GET /api/users
Tüm kullanıcıları listele

**Response:**
\`\`\`json
[
  {
    "username": "kullanici123",
    "fullName": "Ahmet Yılmaz",
    "email": "ahmet@example.com",
    "onboardingComplete": true,
    "messageCount": 5
  }
]
\`\`\`

## 🔧 Özelleştirme

### Chat Yanıtlarını Değiştirme
\`chatbot-server.js\` dosyasındaki \`responses\` dizisini düzenleyin.

### Onboarding Adımları Ekleme
\`OnboardingChatbot\` sınıfındaki \`processMessage\` metodunu genişletin.

### Veri Alanları Ekleme
JSON schema'sına yeni alanlar ekleyin ve işleme mantığını güncelleyin.

## 🚀 Production'a Alma

### 1. PM2 ile Çalıştırma
\`\`\`bash
npm install -g pm2
pm2 start chatbot-server.js --name "onboarding-chatbot"
pm2 startup
pm2 save
\`\`\`

### 2. Nginx Reverse Proxy
\`\`\`nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
\`\`\`

### 3. Environment Variables
\`\`\`bash
export PORT=3000
export NODE_ENV=production
\`\`\`

## 🔒 Güvenlik

- ✅ Input validation eklendi
- ✅ Error handling mevcut
- ✅ JSON dosyaları güvenli dizinde
- ⚠️ Rate limiting eklenebilir
- ⚠️ Authentication eklenebilir

## 📈 İzleme ve Log

- Server logları console'da görünür
- Kullanıcı etkileşimleri JSON'larda saklanır
- PM2 ile log yönetimi yapılabilir

## 🤝 Entegrasyon

### React Entegrasyonu
\`\`\`javascript
const sendMessage = async (username, message) => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, message })
  });
  return response.json();
};
\`\`\`

### Vue.js Entegrasyonu
\`\`\`javascript
export default {
  methods: {
    async sendMessage(username, message) {
      const response = await this.$http.post('/api/chat', {
        username,
        message
      });
      return response.data;
    }
  }
}
\`\`\`

## 📞 Destek

Herhangi bir sorun için:
1. Server loglarını kontrol edin
2. JSON dosyalarının yazılabilir olduğundan emin olun  
3. Port 3000'in açık olduğunu kontrol edin

---

**🎉 Sistem tamamen çalışır durumda!**

- Web arayüzü: http://localhost:3000
- API: http://localhost:3000/api/chat
- Kullanıcı dosyaları: \`./users/\` dizini