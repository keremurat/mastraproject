// Simple HTTP server that wraps our chatbot workflow
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Chatbot logic (extracted from our workflow)
class OnboardingChatbot {
  constructor() {
    this.usersDir = path.join(__dirname, 'users');
    this.ensureUsersDir();
  }

  ensureUsersDir() {
    if (!fs.existsSync(this.usersDir)) {
      fs.mkdirSync(this.usersDir, { recursive: true });
    }
  }

  getUserFile(username) {
    return path.join(this.usersDir, `${username}.json`);
  }

  loadOrCreateUser(username) {
    const userFile = this.getUserFile(username);
    
    if (fs.existsSync(userFile)) {
      // Load existing user
      const userData = JSON.parse(fs.readFileSync(userFile, 'utf-8'));
      console.log(`User ${username} loaded`);
      return userData;
    } else {
      // Create new user
      const userData = {
        username,
        fullName: undefined,
        email: undefined,
        onboardingComplete: false,
        onboardingStep: 'name',
        timestamp: new Date().toISOString(),
        chatHistory: [{
          message: 'Merhaba! Sisteme hoş geldiniz. Size birkaç soru sormam gerekiyor. İlk olarak, adınızı söyleyebilir misiniz?',
          timestamp: new Date().toISOString(),
          type: 'system'
        }]
      };
      
      this.saveUser(userData);
      console.log(`New user ${username} created`);
      return userData;
    }
  }

  saveUser(userData) {
    const userFile = this.getUserFile(userData.username);
    fs.writeFileSync(userFile, JSON.stringify(userData, null, 2));
  }

  processMessage(username, message) {
    const userData = this.loadOrCreateUser(username);
    
    // Add user message to history
    userData.chatHistory.push({
      message,
      timestamp: new Date().toISOString(),
      type: 'user'
    });

    let responseText = '';

    // Handle onboarding
    if (!userData.onboardingComplete) {
      if (userData.onboardingStep === 'name') {
        // Save name and ask for email
        userData.fullName = message.trim();
        userData.onboardingStep = 'email';
        responseText = `Teşekkürler ${userData.fullName}! Şimdi de email adresinizi alabilir miyim?`;
      } else if (userData.onboardingStep === 'email') {
        // Save email and complete onboarding
        userData.email = message.trim();
        userData.onboardingStep = 'complete';
        userData.onboardingComplete = true;
        responseText = `Mükemmel! Bilgilerinizi kaydettim:\n- Ad: ${userData.fullName}\n- Email: ${userData.email}\n\nOnboarding tamamlandı! Artık benimle sohbet edebilirsiniz. Size nasıl yardımcı olabilirim?`;
      }
    } else {
      // Normal chat mode - simple responses for now
      const responses = [
        `Merhaba ${userData.fullName}! Size nasıl yardımcı olabilirim?`,
        `Anladım ${userData.fullName}. Bu konuda size yardımcı olmaya çalışayım.`,
        `Tabii ${userData.fullName}, başka bir sorunuz var mı?`,
        `İyi bir soru ${userData.fullName}. Bu konuyu değerlendirelim.`,
        `${userData.fullName}, size daha fazla bilgi verebilirim.`
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    }

    // Add bot response to history
    userData.chatHistory.push({
      message: responseText,
      timestamp: new Date().toISOString(),
      type: 'system'
    });

    // Save updated user data
    this.saveUser(userData);

    return userData;
  }

  getUsers() {
    try {
      const files = fs.readdirSync(this.usersDir).filter(file => file.endsWith('.json'));
      return files.map(file => {
        const userData = JSON.parse(fs.readFileSync(path.join(this.usersDir, file), 'utf-8'));
        return {
          username: userData.username,
          fullName: userData.fullName,
          email: userData.email,
          onboardingComplete: userData.onboardingComplete,
          messageCount: userData.chatHistory.length
        };
      });
    } catch (error) {
      return [];
    }
  }
}

const chatbot = new OnboardingChatbot();

// Routes
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Onboarding Chatbot</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .container { max-width: 800px; margin: 0 auto; }
          .chat-form { margin: 20px 0; }
          input, textarea { padding: 10px; margin: 5px; border: 1px solid #ccc; border-radius: 4px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
          .response { background: #f8f9fa; padding: 15px; margin: 10px 0; border-radius: 4px; }
          .user-list { background: #e9ecef; padding: 15px; margin: 20px 0; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🤖 Onboarding Chatbot</h1>
          <p>Bu sistem kullanıcıları kaydetmek ve onları onboarding sürecinden geçirmek için tasarlanmıştır.</p>
          
          <div class="chat-form">
            <h3>Chat Testi</h3>
            <input type="text" id="username" placeholder="Kullanıcı adı" style="width: 200px;">
            <br>
            <textarea id="message" placeholder="Mesajınız..." style="width: 400px; height: 60px;"></textarea>
            <br>
            <button onclick="sendMessage()">Gönder</button>
          </div>
          
          <div id="response" class="response" style="display: none;">
            <h4>Bot Yanıtı:</h4>
            <p id="botMessage"></p>
            <h4>Kullanıcı Bilgileri:</h4>
            <pre id="userInfo"></pre>
          </div>
          
          <div class="user-list">
            <h3>Kayıtlı Kullanıcılar</h3>
            <button onclick="loadUsers()">Kullanıcıları Yükle</button>
            <div id="usersList"></div>
          </div>
        </div>

        <script>
          async function sendMessage() {
            const username = document.getElementById('username').value;
            const message = document.getElementById('message').value;
            
            if (!username) {
              alert('Lütfen kullanıcı adı girin');
              return;
            }

            try {
              const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, message })
              });
              
              const result = await response.json();
              
              document.getElementById('response').style.display = 'block';
              document.getElementById('botMessage').textContent = result.lastMessage;
              document.getElementById('userInfo').textContent = JSON.stringify(result.user, null, 2);
              
              // Clear message input
              document.getElementById('message').value = '';
              
            } catch (error) {
              alert('Hata: ' + error.message);
            }
          }

          async function loadUsers() {
            try {
              const response = await fetch('/api/users');
              const users = await response.json();
              
              const usersDiv = document.getElementById('usersList');
              usersDiv.innerHTML = '<h4>Kullanıcı Listesi:</h4>';
              
              if (users.length === 0) {
                usersDiv.innerHTML += '<p>Henüz kayıtlı kullanıcı yok.</p>';
              } else {
                users.forEach(user => {
                  usersDiv.innerHTML += \`
                    <div style="border: 1px solid #ddd; padding: 10px; margin: 5px 0; border-radius: 4px;">
                      <strong>\` + user.username + \`</strong> - 
                      \` + (user.fullName || 'Ad verilmemiş') + \` - 
                      \` + (user.email || 'Email verilmemiş') + \`<br>
                      Onboarding: \` + (user.onboardingComplete ? '✅ Tamamlandı' : '❌ Tamamlanmadı') + \` - 
                      Mesaj sayısı: \` + user.messageCount + \`
                    </div>
                  \`;
                });
              }
            } catch (error) {
              alert('Kullanıcılar yüklenirken hata: ' + error.message);
            }
          }

          // Enter tuşu ile mesaj gönderme
          document.getElementById('message').addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          });
        </script>
      </body>
    </html>
  `);
});

// API Routes
app.post('/api/chat', (req, res) => {
  try {
    const { username, message } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    let userData;
    if (message) {
      // Process message
      userData = chatbot.processMessage(username, message);
    } else {
      // Just load/create user
      userData = chatbot.loadOrCreateUser(username);
    }

    const lastMessage = userData.chatHistory[userData.chatHistory.length - 1].message;
    
    res.json({
      success: true,
      lastMessage,
      user: userData
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users', (req, res) => {
  try {
    const users = chatbot.getUsers();
    res.json(users);
  } catch (error) {
    console.error('Users error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Onboarding Chatbot Server running at http://localhost:${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} in your browser to test`);
  console.log(`📋 API endpoint: POST http://localhost:${PORT}/api/chat`);
  console.log(`👥 Users endpoint: GET http://localhost:${PORT}/api/users`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Server shutting down...');
  process.exit(0);
});