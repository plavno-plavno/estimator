import winston from 'winston';
import { ConfigManager } from './config';

const createLogger = (): winston.Logger => {
  const formats = [
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
  ];

  if (ConfigManager.isDevelopment) {
    formats.push(
      winston.format.colorize(),
      winston.format.simple()
    );
  } else {
    formats.push(winston.format.json());
  }

  return winston.createLogger({
    level: ConfigManager.isDevelopment ? 'debug' : 'info',
    format: winston.format.combine(...formats),
    defaultMeta: {
      service: 'automated-project-evaluator',
      environment: ConfigManager.server.nodeEnv,
    },
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
      }),
      new winston.transports.File({
        filename: 'logs/combined.log',
      }),
    ],
    exceptionHandlers: [
      new winston.transports.File({ filename: 'logs/exceptions.log' }),
    ],
    rejectionHandlers: [
      new winston.transports.File({ filename: 'logs/rejections.log' }),
    ],
  });
};

export const logger = createLogger();

export class Logger {
  static info(message: string, meta?: Record<string, unknown>): void {
    logger.info(message, meta);
  }

  static error(message: string, error?: Error | unknown, meta?: Record<string, unknown>): void {
    const errorMeta = error instanceof Error ? { error: error.message, stack: error.stack } : { error };
    logger.error(message, { ...errorMeta, ...meta });
  }

  static warn(message: string, meta?: Record<string, unknown>): void {
    logger.warn(message, meta);
  }

  static debug(message: string, meta?: Record<string, unknown>): void {
    logger.debug(message, meta);
  }

  static child(defaultMeta: Record<string, unknown>): winston.Logger {
    return logger.child(defaultMeta);
  }
}