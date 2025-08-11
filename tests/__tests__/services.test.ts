import { ConfigManager } from '../../src/services/config';
import { Logger } from '../../src/services/logger';
import { LLMService } from '../../src/services/llm';

jest.mock('@langchain/openai');

describe('Services', () => {
  describe('ConfigManager', () => {
    it('should provide OpenRouter configuration', () => {
      const config = ConfigManager.openRouter;
      
      expect(config).toMatchObject({
        apiKey: expect.any(String),
        baseUrl: expect.any(String),
        defaultModel: expect.any(String),
        maxTokens: expect.any(Number),
        temperature: expect.any(Number),
      });
    });

    it('should provide Google Sheets configuration', () => {
      const config = ConfigManager.googleSheets;
      
      expect(config).toMatchObject({
        serviceAccountEmail: expect.any(String),
        privateKey: expect.any(String),
        projectId: expect.any(String),
      });
    });

    it('should provide server configuration', () => {
      const config = ConfigManager.server;
      
      expect(config).toMatchObject({
        port: expect.any(Number),
        nodeEnv: expect.any(String),
      });
    });

    it('should correctly identify test environment', () => {
      expect(ConfigManager.isTest).toBe(true);
      expect(ConfigManager.isDevelopment).toBe(false);
      expect(ConfigManager.isProduction).toBe(false);
    });
  });

  describe('Logger', () => {
    let consoleSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleSpy.mockRestore();
    });

    it('should log info messages', () => {
      Logger.info('Test info message', { key: 'value' });
      // In test environment, we just ensure the method doesn't throw
      expect(() => Logger.info('Test')).not.toThrow();
    });

    it('should log error messages', () => {
      const error = new Error('Test error');
      Logger.error('Test error message', error, { context: 'test' });
      expect(() => Logger.error('Test', error)).not.toThrow();
    });

    it('should log warn messages', () => {
      Logger.warn('Test warning message', { key: 'value' });
      expect(() => Logger.warn('Test')).not.toThrow();
    });

    it('should log debug messages', () => {
      Logger.debug('Test debug message', { key: 'value' });
      expect(() => Logger.debug('Test')).not.toThrow();
    });

    it('should create child logger', () => {
      const childLogger = Logger.child({ service: 'test' });
      expect(childLogger).toBeDefined();
    });
  });

  describe('LLMService', () => {
    let mockChatOpenAI: jest.MockedClass<any>;

    beforeEach(() => {
      const { ChatOpenAI } = require('@langchain/openai');
      mockChatOpenAI = ChatOpenAI as jest.MockedClass<typeof ChatOpenAI>;
      mockChatOpenAI.mockImplementation(() => ({
        modelName: 'test-model',
        invoke: jest.fn().mockResolvedValue({ content: 'Test response' }),
      }));
    });

    it('should create singleton instance', () => {
      const instance1 = LLMService.getInstance();
      const instance2 = LLMService.getInstance();
      
      expect(instance1).toBe(instance2);
    });

    it('should initialize with default configuration', () => {
      const service = LLMService.getInstance();
      const llm = service.getLLM();
      
      expect(llm).toBeDefined();
      expect(mockChatOpenAI).toHaveBeenCalledWith(
        expect.objectContaining({
          openAIApiKey: expect.any(String),
          configuration: expect.objectContaining({
            baseURL: expect.any(String),
          }),
          modelName: expect.any(String),
          maxTokens: expect.any(Number),
          temperature: expect.any(Number),
          timeout: expect.any(Number),
          maxRetries: expect.any(Number),
        })
      );
    });

    it('should test connection successfully', async () => {
      const service = LLMService.getInstance();
      const result = await service.testConnection();
      
      expect(result).toBe(true);
    });

    it('should handle connection test failures', async () => {
      const service = LLMService.getInstance();
      const llm = service.getLLM();
      llm.invoke = jest.fn().mockRejectedValue(new Error('Connection failed'));
      
      const result = await service.testConnection();
      
      expect(result).toBe(false);
    });

    it('should create new instance with custom config', () => {
      const service = LLMService.getInstance();
      const customLLM = service.createNewInstance({
        llmModel: 'custom-model',
        maxTokens: 2000,
        temperature: 0.7,
      });
      
      expect(customLLM).toBeDefined();
      expect(mockChatOpenAI).toHaveBeenCalledWith(
        expect.objectContaining({
          modelName: 'custom-model',
          maxTokens: 2000,
          temperature: 0.7,
        })
      );
    });
  });
});