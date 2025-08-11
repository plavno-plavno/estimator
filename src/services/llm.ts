import { ChatOpenAI } from '@langchain/openai';
import { ConfigManager } from './config';
import { Logger } from './logger';
import { AgentConfig } from '../types';

export class LLMService {
  private static instance: LLMService;
  private llm: ChatOpenAI;

  private constructor(config?: Partial<AgentConfig>) {
    const openRouterConfig = ConfigManager.openRouter;
    
    this.llm = new ChatOpenAI({
      openAIApiKey: openRouterConfig.apiKey,
      configuration: {
        baseURL: openRouterConfig.baseUrl,
      },
      modelName: config?.llmModel ?? openRouterConfig.defaultModel,
      maxTokens: config?.maxTokens ?? openRouterConfig.maxTokens,
      temperature: config?.temperature ?? openRouterConfig.temperature,
      timeout: config?.timeout ?? 30000,
      maxRetries: config?.maxRetries ?? 3,
    });

    Logger.debug('LLM Service initialized', {
      model: config?.llmModel ?? openRouterConfig.defaultModel,
      maxTokens: config?.maxTokens ?? openRouterConfig.maxTokens,
      temperature: config?.temperature ?? openRouterConfig.temperature,
    });
  }

  static getInstance(config?: Partial<AgentConfig>): LLMService {
    if (!LLMService.instance) {
      LLMService.instance = new LLMService(config);
    }
    return LLMService.instance;
  }

  getLLM(): ChatOpenAI {
    return this.llm;
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.llm.invoke('Hello, this is a connection test.');
      Logger.info('LLM connection test successful', { response: response.content });
      return true;
    } catch (error) {
      Logger.error('LLM connection test failed', error);
      return false;
    }
  }

  createNewInstance(config: Partial<AgentConfig>): ChatOpenAI {
    const openRouterConfig = ConfigManager.openRouter;
    
    return new ChatOpenAI({
      openAIApiKey: openRouterConfig.apiKey,
      configuration: {
        baseURL: openRouterConfig.baseUrl,
      },
      modelName: config.llmModel ?? openRouterConfig.defaultModel,
      maxTokens: config.maxTokens ?? openRouterConfig.maxTokens,
      temperature: config.temperature ?? openRouterConfig.temperature,
      timeout: config.timeout ?? 30000,
      maxRetries: config.maxRetries ?? 3,
    });
  }
}