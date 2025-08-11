# Automated Project Evaluation System

A comprehensive Node.js + TypeScript system that uses LangChain.js agents to automatically evaluate technical projects and generate detailed specifications, effort estimations, and client presentations.

## 🚀 Features

- **AI-Powered Analysis**: Uses LangChain.js agents with OpenRouter LLM integration
- **Comprehensive Evaluation**: Product specs, technical architecture, effort estimation, and presentation slides
- **Google Sheets Integration**: Automatic result storage and reporting
- **RESTful API**: Complete Swagger/OpenAPI documentation
- **Modular Architecture**: Tool-based design for easy extension
- **Production Ready**: Full TypeScript, testing, error handling, and logging

## 📋 System Requirements

- Node.js 18+
- TypeScript 5+
- OpenRouter API access
- Google Cloud Service Account (for Sheets API)

## 🛠️ Installation

1. **Clone and Install**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```

3. **Configure Environment Variables**
   ```env
   # OpenRouter Configuration
   OPENROUTER_API_KEY=your_openrouter_api_key
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   
   # Google Sheets Configuration
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your_service_account@project.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\nyour_private_key\\n-----END PRIVATE KEY-----"
   GOOGLE_PROJECT_ID=your_google_project_id
   GOOGLE_SHEET_ID=your_sheet_id_optional
   
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # LLM Configuration
   DEFAULT_MODEL=anthropic/claude-3-sonnet
   MAX_TOKENS=4000
   TEMPERATURE=0.3
   ```

4. **Build and Start**
   ```bash
   npm run build
   npm start
   
   # For development
   npm run dev
   ```

## 📚 API Documentation

Access interactive documentation at `http://localhost:3000/api-docs`

### Main Endpoint

**POST `/api/evaluate`**

Evaluates a project and generates comprehensive analysis.

```json
{
  "requirements": {
    "description": "Build a modern e-commerce platform with user authentication, product catalog, shopping cart, and payment integration",
    "projectName": "E-commerce Platform",
    "projectType": "Web Application",
    "constraints": ["Budget under $100k", "Timeline: 6 months"],
    "targetAudience": "Online shoppers and business owners",
    "businessObjectives": ["Increase online sales", "Improve user experience"]
  },
  "options": {
    "audienceType": "mixed",
    "teamSize": 5,
    "timelineConstraints": "Must launch before holiday season"
  }
}
```

## 🏗️ Architecture

### Core Components

- **ProjectEvaluationAgent**: Orchestrates the entire evaluation workflow
- **ProductSpecTool**: Generates product specifications and market analysis
- **TechnicalSpecTool**: Creates technical architecture and implementation details
- **EstimateTool**: Calculates effort estimation with risk assessment
- **SlidesTool**: Generates client-ready presentation slides
- **SheetsTool**: Integrates with Google Sheets for data persistence

### Tool Flow

```
User Requirements → ProjectEvaluationAgent → [Tools in Parallel/Sequence] → Comprehensive Evaluation
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
# All tests
npm test

# With coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

**Test Coverage**: 80%+ across all modules including:
- Unit tests for all tools and services
- Integration tests for complete workflows
- API endpoint testing
- Error handling scenarios

## 🔧 Development

### Code Quality

```bash
# Lint code
npm run lint
npm run lint:fix

# Format code
npm run format

# Type checking
npx tsc --noEmit
```

### Project Structure

```
src/
├── agents/           # LangChain agents
├── tools/            # Individual evaluation tools
├── services/         # Core services (LLM, config, logging)
├── controllers/      # API controllers
├── routes/           # Express routes
├── middleware/       # Request validation and error handling
├── types/            # TypeScript definitions
└── utils/            # Utility functions

tests/
├── __tests__/        # Test files
└── setup.ts          # Test configuration
```

## 🚀 Deployment

### Environment Setup

1. **Production Environment Variables**
   - Ensure all required environment variables are set
   - Use strong API keys and secure service account credentials
   - Configure appropriate logging levels

2. **Google Cloud Setup**
   - Create service account with Sheets API access
   - Generate and securely store private key
   - Share target spreadsheets with service account email

3. **OpenRouter Setup**
   - Sign up for OpenRouter account
   - Generate API key with sufficient quota
   - Configure appropriate model access

### Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

## 📊 Monitoring and Logging

- **Structured Logging**: Winston with JSON format in production
- **Error Tracking**: Comprehensive error handling with context
- **Performance Metrics**: Request duration and processing time tracking
- **Health Checks**: `/api/health` endpoint for service monitoring

## 🔒 Security Features

- **Input Validation**: Zod schema validation for all inputs
- **Rate Limiting**: Built-in protection against abuse
- **HTTPS Enforcement**: Security headers with Helmet
- **Credential Security**: Environment-based secret management
- **Error Sanitization**: No sensitive data in error responses

## 🤝 Contributing

1. **Development Setup**
   ```bash
   npm install
   cp .env.example .env
   # Configure environment variables
   npm run dev
   ```

2. **Code Standards**
   - TypeScript strict mode
   - ESLint + Prettier configuration
   - Comprehensive test coverage
   - Swagger documentation for API changes

3. **Pull Request Process**
   - Run full test suite
   - Update documentation
   - Ensure type safety
   - Follow existing code patterns

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Documentation**: `/api-docs` endpoint
- **Health Check**: `/api/health` endpoint
- **Logs**: Check `logs/` directory for detailed error information

---

**Built with**: Node.js, TypeScript, LangChain.js, Express.js, Google Sheets API, OpenRouter