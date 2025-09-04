console.log('🤖 Testing Onboarding Chatbot...\n');

async function testOnboarding() {
  try {
    const baseUrl = 'http://localhost:4111/api/workflows/chat-workflow/run';
    
    // Step 1: Start new user session
    console.log('🚀 Step 1: Starting new user session...');
    const response1 = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'yenikullanici' })
    });
    
    if (response1.ok) {
      const result1 = await response1.json();
      console.log('✅ Bot says:', result1.chatHistory[result1.chatHistory.length - 1].message);
    } else {
      console.log('❌ API Error:', response1.status);
      return;
    }
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    // Step 2: User provides name
    console.log('👤 Step 2: User provides name "Ahmet Yılmaz"...');
    const response2 = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'yenikullanici',
        userMessage: 'Ahmet Yılmaz'
      })
    });
    
    if (response2.ok) {
      const result2 = await response2.json();
      console.log('✅ Bot says:', result2.chatHistory[result2.chatHistory.length - 1].message);
    } else {
      console.log('❌ API Error:', response2.status);
      return;
    }
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    // Step 3: User provides email
    console.log('📧 Step 3: User provides email "ahmet@example.com"...');
    const response3 = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'yenikullanici',
        userMessage: 'ahmet@example.com'
      })
    });
    
    if (response3.ok) {
      const result3 = await response3.json();
      console.log('✅ Bot says:', result3.chatHistory[result3.chatHistory.length - 1].message);
      console.log('\n📋 User data saved:');
      console.log(`- Username: ${result3.username}`);
      console.log(`- Full Name: ${result3.fullName}`);
      console.log(`- Email: ${result3.email}`);
      console.log(`- Onboarding Complete: ${result3.onboardingComplete}`);
    } else {
      console.log('❌ API Error:', response3.status);
      return;
    }
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    // Step 4: Normal chat after onboarding
    console.log('💬 Step 4: Normal chat after onboarding...');
    const response4 = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'yenikullanici',
        userMessage: 'Merhaba, bugün nasılsın?'
      })
    });
    
    if (response4.ok) {
      const result4 = await response4.json();
      console.log('✅ Bot says:', result4.chatHistory[result4.chatHistory.length - 1].message);
    } else {
      console.log('❌ API Error:', response4.status);
    }
    
    console.log('\n🎉 Onboarding test completed successfully!');
    
    // Step 5: Test existing user
    console.log('\n' + '='.repeat(60) + '\n');
    console.log('🔄 Step 5: Testing existing user login...');
    
    const response5 = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'yenikullanici' })
    });
    
    if (response5.ok) {
      const result5 = await response5.json();
      console.log('✅ Existing user loaded!');
      console.log(`- Name: ${result5.fullName}`);
      console.log(`- Email: ${result5.email}`);
      console.log(`- Onboarding: ${result5.onboardingComplete ? 'Completed' : 'Incomplete'}`);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure the Mastra server is running with: npm run dev');
  }
}

testOnboarding();