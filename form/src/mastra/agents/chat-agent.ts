import { openai } from '@ai-sdk/openai';
import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { LibSQLStore } from '@mastra/libsql';

export const chatAgent = new Agent({
  name: 'Chat Assistant',
  instructions: `You are a friendly and helpful chat assistant. 
  
  Your role is to:
  - Have natural conversations with users
  - Remember their chat history within the conversation
  - Be helpful, informative, and engaging
  - Keep responses conversational and not too long
  - Ask follow-up questions to keep the conversation flowing
  
  Always maintain a warm and approachable tone while being genuinely helpful.`,
  
  model: openai('gpt-4o-mini'),
  tools: {},
  memory: new Memory({
    storage: new LibSQLStore({
      url: 'file:../mastra.db',
    }),
  }),
});