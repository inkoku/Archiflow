import type { LLMConfig } from '@/types';

/**
 * LLM service for OpenAI-compatible APIs (DeepSeek, etc.)
 */

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMChoice {
  index: number;
  message: LLMMessage;
  finish_reason: string;
}

export interface LLMUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface LLMResponse {
  choices: LLMChoice[];
  usage: LLMUsage;
}

export interface LLMStreamChunk {
  content: string;
  done: boolean;
}

const DEFAULT_CONFIG: LLMConfig = {
  apiBaseUrl: 'https://api.deepseek.com/v1',
  apiKey: '',
  model: 'deepseek-chat',
  temperature: 0.7,
  maxTokens: 4096,
};

/**
 * Get current LLM config from localStorage or use defaults
 */
export function getLLMConfig(): LLMConfig {
  try {
    const stored = localStorage.getItem('memaid-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      const llmConfig = parsed?.state?.project?.settings?.llmConfig;
      if (llmConfig) return llmConfig;
    }
  } catch {}
  return DEFAULT_CONFIG;
}

/**
 * Send a chat completion request to the LLM API
 */
export async function chatComplete(
  messages: LLMMessage[],
  config?: Partial<LLMConfig>
): Promise<LLMResponse> {
  const cfg = { ...getLLMConfig(), ...config };

  if (!cfg.apiKey) {
    throw new Error('请先配置 API Key');
  }

  const baseUrl = cfg.apiBaseUrl.replace(/\/$/, '');
  const url = `${baseUrl}/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature: cfg.temperature,
      max_tokens: cfg.maxTokens,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown error');
    throw new Error(`LLM API 错误 (${response.status}): ${errText}`);
  }

  return response.json();
}

/**
 * Send a streaming chat completion request
 * Calls onChunk for each content chunk
 */
export async function chatCompleteStream(
  messages: LLMMessage[],
  onChunk: (chunk: LLMStreamChunk) => void,
  config?: Partial<LLMConfig>
): Promise<void> {
  const cfg = { ...getLLMConfig(), ...config };

  if (!cfg.apiKey) {
    throw new Error('请先配置 API Key');
  }

  const baseUrl = cfg.apiBaseUrl.replace(/\/$/, '');
  const url = `${baseUrl}/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature: cfg.temperature,
      max_tokens: cfg.maxTokens,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown error');
    throw new Error(`LLM API 错误 (${response.status}): ${errText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('无法读取响应流');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      onChunk({ content: '', done: true });
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') {
        onChunk({ content: '', done: true });
        return;
      }
      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content || '';
        if (content) {
          onChunk({ content, done: false });
        }
      } catch {}
    }
  }
}

/**
 * Intent analysis prompt template
 */
export function buildIntentPrompt(userInput: string): LLMMessage[] {
  return [
    {
      role: 'system',
      content: `你是一个架构图分析师。分析用户的需求，判断需要生成哪些类型的图表。
返回 JSON 数组格式：
[
  { "type": "flowchart", "order": 1, "reason": "描述业务流程" },
  { "type": "sequence", "order": 2, "reason": "描述交互时序" }
]

支持的图表类型: flowchart, sequence, er, class, state, c4-context, c4-container, c4-component

只返回 JSON，不要其他文字。`,
    },
    {
      role: 'user',
      content: userInput,
    },
  ];
}

/**
 * Diagram generation prompt
 */
export function buildGeneratePrompt(
  diagramType: string,
  userInput: string,
  previousContext?: string
): LLMMessage[] {
  const typeInstructions: Record<string, string> = {
    flowchart: '生成 Mermaid 流程图代码 (graph TD 或 graph LR 格式)',
    sequence: '生成 Mermaid 时序图代码 (sequenceDiagram 格式)',
    er: '生成 Mermaid ER 图代码 (erDiagram 格式)',
    class: '生成 Mermaid 类图代码 (classDiagram 格式)',
    state: '生成 Mermaid 状态图代码 (stateDiagram-v2 格式)',
    'c4-context': `生成 C4 系统上下文图的 JSON 数据。
格式: { "nodes": [{ "id": "user", "type": "c4-person", "label": "用户", "style": {...} }, ...], "edges": [...] }
节点类型: c4-person, c4-system
边: source/target 引用节点 id`,
    'c4-container': `生成 C4 容器图的 JSON 数据。
节点类型: c4-system, c4-container, database
格式同上`,
    'c4-component': `生成 C4 组件图的 JSON 数据。
节点类型: c4-container, c4-component, database
格式同上`,
  };

  const instruction = typeInstructions[diagramType] || '生成 Mermaid 流程图代码';

  const messages: LLMMessage[] = [
    {
      role: 'system',
      content: `你是一个专业的架构图生成助手。
根据用户需求生成对应的图表代码。
${instruction}
只返回代码，不要解释。代码用 \`\`\` 围起来。`,
    },
  ];

  if (previousContext) {
    messages.push({
      role: 'assistant',
      content: `此前已生成的图表上下文:\n${previousContext}`,
    });
  }

  messages.push({
    role: 'user',
    content: userInput,
  });

  return messages;
}

/**
 * Parse mermaid code from LLM response
 */
export function extractCodeFromResponse(text: string): string {
  // Try fenced code block
  const blockMatch = text.match(/```(?:mermaid|json)?\s*\n([\s\S]*?)```/);
  if (blockMatch) return blockMatch[1].trim();

  // Try JSON array
  const jsonMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
  if (jsonMatch) return jsonMatch[0];

  return text.trim();
}
