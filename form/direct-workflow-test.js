// Direct workflow execution test
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔧 Testing Direct Workflow Execution...\n');

// Import the workflow directly
async function testDirectWorkflow() {
  try {
    // Try to import the built mastra instance
    console.log('📦 Attempting to import Mastra instance...');
    
    const mastraPath = path.join(__dirname, '.mastra', 'output', 'mastra.mjs');
    console.log('Import path:', mastraPath);
    
    // Import and use the workflow
    const { ft: mastra } = await import(mastraPath);
    
    console.log('✅ Mastra imported successfully');
    console.log('Available methods:', Object.getOwnPropertyNames(mastra));
    
    // Try to access workflows
    if (mastra.workflows) {
      console.log('Available workflows:', Object.keys(mastra.workflows));
    }
    
    // Try to run workflow
    if (typeof mastra.runWorkflow === 'function') {
      console.log('\n🚀 Running chatWorkflow...');
      const result = await mastra.runWorkflow('chatWorkflow', {
        username: 'directtest'
      });
      console.log('✅ Workflow result:', JSON.stringify(result, null, 2));
    } else {
      console.log('❌ runWorkflow method not available');
      console.log('Available methods:', Object.getOwnPropertyNames(mastra).filter(name => typeof mastra[name] === 'function'));
    }
    
  } catch (error) {
    console.error('❌ Direct workflow test failed:', error.message);
    console.log('\n💡 Alternative: Use the web interface at http://localhost:4111/');
    console.log('💡 Or implement a simple HTTP server to wrap the workflow');
  }
}

testDirectWorkflow();