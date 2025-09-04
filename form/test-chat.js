async function testChatWorkflow() {
  console.log('🚀 Testing Chat Workflow with API calls...\n');
  
  try {
    // Test 1: Register a new user
    console.log('📝 Test 1: Registering new user "ahmet"...');
    
    const response1 = await fetch('http://localhost:4111/api/workflows/chatWorkflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'ahmet'
      })
    });
    
    if (!response1.ok) {
      throw new Error(`HTTP error! status: ${response1.status}`);
    }
    
    const result1 = await response1.json();
    console.log('✅ User registered successfully!');
    console.log('User data:', JSON.stringify(result1, null, 2));
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 2: Send a message
    console.log('💬 Test 2: Sending a message...');
    
    const response2 = await fetch('http://localhost:4111/api/workflows/chatWorkflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'ahmet',
        userMessage: 'Merhaba! Nasılsın?'
      })
    });
    
    const result2 = await response2.json();
    console.log('✅ Message sent and response received!');
    console.log('Updated user data:', JSON.stringify(result2, null, 2));
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 3: Load existing user and send another message
    console.log('🔄 Test 3: Loading existing user and sending another message...');
    
    const response3 = await fetch('http://localhost:4111/api/workflows/chatWorkflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'ahmet',
        userMessage: 'Bugün hava nasıl?'
      })
    });
    
    const result3 = await response3.json();
    console.log('✅ Existing user loaded and new message processed!');
    console.log('Final user data:', JSON.stringify(result3, null, 2));
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 4: Register another user
    console.log('👤 Test 4: Registering another user "mehmet"...');
    
    const response4 = await fetch('http://localhost:4111/api/workflows/chatWorkflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'mehmet'
      })
    });
    
    const result4 = await response4.json();
    console.log('✅ Second user registered successfully!');
    console.log('User data:', JSON.stringify(result4, null, 2));

  } catch (error) {
    console.error('❌ Error during testing:', error.message);
    console.log('\n💡 Make sure the Mastra server is running with:');
    console.log('npm run dev');
  }
}

// Run the test
testChatWorkflow();