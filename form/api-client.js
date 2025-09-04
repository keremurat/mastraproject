// API Client to interact with Mastra workflows
console.log('🔧 Creating API Client for Mastra Workflows...\n');

class MastraClient {
  constructor(baseUrl = 'http://localhost:4111/api') {
    this.baseUrl = baseUrl;
  }

  async checkConnection() {
    try {
      const response = await fetch(`${this.baseUrl}`);
      const text = await response.text();
      console.log('✅ API Connection:', text);
      return true;
    } catch (error) {
      console.log('❌ API Connection failed:', error.message);
      return false;
    }
  }

  async listWorkflows() {
    try {
      const response = await fetch(`${this.baseUrl}/workflows`);
      const data = await response.json();
      console.log('📋 Available Workflows:');
      Object.keys(data).forEach(key => {
        console.log(`  - ${key} (${data[key].name})`);
      });
      return data;
    } catch (error) {
      console.log('❌ Failed to list workflows:', error.message);
      return null;
    }
  }

  async getWorkflowInfo(workflowId) {
    try {
      const response = await fetch(`${this.baseUrl}/workflows/${workflowId}`);
      const data = await response.json();
      console.log(`📖 Workflow Info for "${workflowId}":`, {
        name: data.name,
        inputSchema: JSON.parse(data.inputSchema).json,
        outputSchema: JSON.parse(data.outputSchema).json
      });
      return data;
    } catch (error) {
      console.log('❌ Failed to get workflow info:', error.message);
      return null;
    }
  }

  // Try different endpoint patterns to find the correct one
  async tryRunWorkflow(workflowId, input) {
    const endpoints = [
      `/workflows/${workflowId}/run`,
      `/workflows/${workflowId}/execute`,
      `/workflows/${workflowId}/trigger`,
      `/workflows/${workflowId}`,
      `/legacy-workflows/${workflowId}/run`,
      `/v1/workflows/${workflowId}/runs`,
    ];

    for (const endpoint of endpoints) {
      try {
        console.log(`🔍 Trying: POST ${this.baseUrl}${endpoint}`);
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input)
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ Success with endpoint: ${endpoint}`);
          return { endpoint, data };
        } else {
          console.log(`  ❌ ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        console.log(`  ❌ Error: ${error.message}`);
      }
    }
    
    return null;
  }
}

// Test the API client
async function testApiClient() {
  const client = new MastraClient();
  
  console.log('Step 1: Check connection...');
  await client.checkConnection();
  
  console.log('\nStep 2: List workflows...');
  await client.listWorkflows();
  
  console.log('\nStep 3: Get chatWorkflow info...');
  await client.getWorkflowInfo('chatWorkflow');
  
  console.log('\nStep 4: Try to run workflow...');
  const result = await client.tryRunWorkflow('chatWorkflow', { username: 'testuser123' });
  
  if (result) {
    console.log('\n🎉 Found working endpoint!');
    console.log('Endpoint:', result.endpoint);
    console.log('Response:', JSON.stringify(result.data, null, 2));
  } else {
    console.log('\n💡 No working endpoint found. The workflow might need to be triggered differently.');
    console.log('You can try the Mastra web interface at: http://localhost:4111/');
  }
}

testApiClient();