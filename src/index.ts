import { createApp } from './app';
import { ConfigManager } from './services/config';
import { Logger } from './services/logger';
import { LLMService } from './services/llm';

async function startServer(): Promise<void> {
  try {
    Logger.info('Starting Automated Project Evaluator API server...', {
      nodeEnv: ConfigManager.server.nodeEnv,
      port: ConfigManager.server.port,
    });

    Logger.info('Testing LLM connectivity...');
    const llmService = LLMService.getInstance();
    const llmHealthy = await llmService.testConnection();
    
    if (!llmHealthy) {
      Logger.warn('LLM connection test failed - service will start but may have limited functionality');
    }

    const app = createApp();

    const server = app.listen(ConfigManager.server.port, () => {
      Logger.info('Server started successfully', {
        port: ConfigManager.server.port,
        environment: ConfigManager.server.nodeEnv,
        llmStatus: llmHealthy ? 'connected' : 'disconnected',
        apiDocs: `http://localhost:${ConfigManager.server.port}/api-docs`,
        health: `http://localhost:${ConfigManager.server.port}/api/health`,
      });
    });

    process.on('SIGTERM', () => {
      Logger.info('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        Logger.info('Server closed successfully');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      Logger.info('SIGINT received, shutting down gracefully...');
      server.close(() => {
        Logger.info('Server closed successfully');
        process.exit(0);
      });
    });

    process.on('uncaughtException', (error: Error) => {
      Logger.error('Uncaught exception, shutting down...', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason: unknown, promise: Promise<any>) => {
      Logger.error('Unhandled rejection, shutting down...', reason, { promise });
      process.exit(1);
    });

  } catch (error) {
    Logger.error('Failed to start server', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Fatal error during startup:', error);
    process.exit(1);
  });
}

export { createApp };