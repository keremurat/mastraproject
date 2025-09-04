import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';

const userSchema = z.object({
  username: z.string(),
  fullName: z.string().optional(),
  email: z.string().optional(),
  onboardingComplete: z.boolean().default(false),
  onboardingStep: z.enum(['name', 'email', 'complete']).default('name'),
  timestamp: z.string(),
  chatHistory: z.array(z.object({
    message: z.string(),
    timestamp: z.string(),
    type: z.enum(['user', 'system'])
  })).default([])
});

const registerUser = createStep({
  id: 'register-user',
  description: 'Registers a new user or loads existing user data',
  inputSchema: z.object({
    username: z.string().describe('The username to register'),
  }),
  outputSchema: userSchema,
  execute: async ({ inputData }) => {
    if (!inputData) {
      throw new Error('Input data not found');
    }

    const usersDir = path.join(process.cwd(), 'users');
    const userFile = path.join(usersDir, `${inputData.username}.json`);

    // Create users directory if it doesn't exist
    if (!fs.existsSync(usersDir)) {
      fs.mkdirSync(usersDir, { recursive: true });
    }

    let userData;

    // Check if user already exists
    if (fs.existsSync(userFile)) {
      // Load existing user
      const fileContent = fs.readFileSync(userFile, 'utf-8');
      userData = JSON.parse(fileContent);
      console.log(`User ${inputData.username} loaded successfully!`);
    } else {
      // Create new user - start onboarding
      userData = {
        username: inputData.username,
        fullName: undefined,
        email: undefined,
        onboardingComplete: false,
        onboardingStep: 'name' as const,
        timestamp: new Date().toISOString(),
        chatHistory: [{
          message: `Merhaba! Sisteme hoş geldiniz. Size birkaç soru sormam gerekiyor. İlk olarak, adınızı söyleyebilir misiniz?`,
          timestamp: new Date().toISOString(),
          type: 'system' as const
        }]
      };
      
      fs.writeFileSync(userFile, JSON.stringify(userData, null, 2));
      console.log(`User ${inputData.username} registered and onboarding started!`);
    }

    return userData;
  },
});

const chatWithUser = createStep({
  id: 'chat-with-user',
  description: 'Handles onboarding and chat conversation with the user',
  inputSchema: userSchema.extend({
    userMessage: z.string().describe('The message from the user'),
  }),
  outputSchema: userSchema,
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Input data not found');
    }

    // Add user message to chat history
    const newUserMessage = {
      message: inputData.userMessage,
      timestamp: new Date().toISOString(),
      type: 'user' as const
    };

    inputData.chatHistory.push(newUserMessage);

    let responseText = '';

    // Handle onboarding process
    if (!inputData.onboardingComplete) {
      if (inputData.onboardingStep === 'name') {
        // Save the name and ask for email
        inputData.fullName = inputData.userMessage.trim();
        inputData.onboardingStep = 'email';
        responseText = `Teşekkürler ${inputData.fullName}! Şimdi de email adresinizi alabilir miyim?`;
      } else if (inputData.onboardingStep === 'email') {
        // Save email and complete onboarding
        inputData.email = inputData.userMessage.trim();
        inputData.onboardingStep = 'complete';
        inputData.onboardingComplete = true;
        responseText = `Mükemmel! Bilgilerinizi kaydettim:\n- Ad: ${inputData.fullName}\n- Email: ${inputData.email}\n\nOnboarding tamamlandı! Artık benimle sohbet edebilirsiniz. Size nasıl yardımcı olabilirim?`;
      }
    } else {
      // Normal chat mode - use the agent
      const agent = mastra?.getAgent('chatAgent');
      if (!agent) {
        throw new Error('Chat agent not found');
      }

      const prompt = `You are a helpful assistant chatting with ${inputData.fullName || inputData.username}. 
      User info:
      - Name: ${inputData.fullName}
      - Email: ${inputData.email}
      
      Here's the recent chat history:
      ${inputData.chatHistory.slice(-5).map(msg => `[${msg.type.toUpperCase()}]: ${msg.message}`).join('\n')}
      
      Please respond to the user's latest message naturally and helpfully in Turkish.`;

      const response = await agent.stream([
        {
          role: 'user',
          content: prompt,
        },
      ]);

      for await (const chunk of response.textStream) {
        process.stdout.write(chunk);
        responseText += chunk;
      }
    }

    // Add system response to chat history
    const systemResponse = {
      message: responseText,
      timestamp: new Date().toISOString(),
      type: 'system' as const
    };

    inputData.chatHistory.push(systemResponse);

    // Save updated user data
    const usersDir = path.join(process.cwd(), 'users');
    const userFile = path.join(usersDir, `${inputData.username}.json`);
    fs.writeFileSync(userFile, JSON.stringify(inputData, null, 2));

    return inputData;
  },
});

const chatWorkflow = createWorkflow({
  id: 'chat-workflow',
  inputSchema: z.object({
    username: z.string().describe('The username'),
    userMessage: z.string().optional().describe('Optional message from user'),
  }),
  outputSchema: userSchema,
})
  .then(registerUser)
  .then((data) => {
    // If no user message provided, just return the user data
    if (!data.inputData?.userMessage) {
      return data;
    }
    
    // Otherwise, continue to chat step
    return {
      ...data.inputData,
      ...data.outputData,
      userMessage: data.inputData.userMessage
    };
  })
  .then(chatWithUser);

chatWorkflow.commit();

export { chatWorkflow };