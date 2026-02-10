import Anthropic from '@anthropic-ai/sdk';

let clientInstance: Anthropic | null = null;
let currentKey = '';

export function getClaudeClient(apiKey: string): Anthropic {
  if (clientInstance && currentKey === apiKey) return clientInstance;
  currentKey = apiKey;
  clientInstance = new Anthropic({
    apiKey,
    dangerouslyAllowBrowser: true,
  });
  return clientInstance;
}

export async function sendMessage(
  apiKey: string,
  systemPrompt: string,
  userMessage: string,
): Promise<string> {
  const client = getClaudeClient(apiKey);

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 300,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const block = response.content[0];
  if (block && block.type === 'text') {
    return block.text;
  }
  return '';
}
