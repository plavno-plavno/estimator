# Automated Project Evaluation System

**Node.js + TypeScript + LangChain.js Agents + Google Sheets**

## Overview

This system accepts technical requirements or product ideas and returns:

- Detailed product description
- Technical specification
- Effort estimation
- Text generation for client presentation slides
- Results saved to Google Sheets

## Features

- **Automated Analysis**: Processes technical requirements and product ideas
- **Multi-format Output**: Generates product specs, technical docs, estimates, and presentations
- **Cloud Integration**: Automatic saving to Google Sheets
- **Modular Architecture**: Built with LangChain.js agents and tools
- **AI-Powered**: Uses LLM for intelligent content generation

## Architecture Requirements

### System Flow
User/API → Express API → LangChain.js Agent → Tools Array

### Mandatory Modular Architecture
The system must use LangChain.js implementing agents and tools pattern with clear separation of concerns.

#### Core Agent Requirements
The main agent must manage interaction with LLM and coordinate these auxiliary modules:
- Product specification generation
- Technical specification generation
- Effort estimation calculation
- Text slide generation
- Google Sheets integration

#### Required Tools Structure
- **ProductSpecTool**: Handles product specification generation
- **TechnicalSpecTool**: Manages technical documentation creation
- **EstimateTool**: Calculates effort estimation and timelines
- **SlidesTool**: Generates presentation slide content in structured format
- **SheetsTool**: Handles Google Sheets integration and data persistence

## Module Specifications

### Core Agent Module

#### ProjectEvaluationAgent
**Purpose**: Central orchestration agent that coordinates all tools and manages the evaluation workflow.

**Responsibilities**:
- Receives and validates user requirements input
- Determines optimal tool execution sequence
- Manages inter-tool data flow and dependencies
- Aggregates results from all tools into final response
- Handles error recovery and fallback strategies
- Maintains conversation context throughout evaluation process

**Input Requirements**:
- Raw project requirements or product ideas (string)
- Optional project metadata (name, type, constraints)
- User preferences and evaluation parameters

**Output Specifications**:
- Coordinated results from all evaluation tools
- Execution summary and process metadata
- Error reports and recommendation status
- Performance metrics and processing time

**Integration Points**:
- LangChain.js agent framework integration
- OpenRouter LLM communication management
- Tool invocation and result aggregation
- Error handling and retry logic coordination

---

### Analysis and Generation Tools

#### ProductSpecTool
**Purpose**: Transforms user requirements into comprehensive product specifications with market analysis.

**Core Responsibilities**:
- Parse and analyze user requirements for product intent
- Generate detailed product vision and objectives
- Define target audience and market positioning
- Create feature specifications with prioritization
- Develop user personas and journey mapping
- Establish success metrics and KPIs
- Conduct competitive analysis insights

**Input Requirements**:
- Raw project requirements or product concept
- Market context and target audience hints
- Feature preferences and constraints
- Business objectives and goals

**Output Specifications**:
- Structured product specification document
- Feature breakdown with descriptions and priorities
- Target audience profiles and personas
- Market positioning and competitive analysis
- Success metrics and measurement criteria
- Product roadmap recommendations

**LLM Integration**:
- Market research and analysis prompts
- Feature extraction and prioritization logic
- Competitive positioning analysis
- User persona generation workflows

#### TechnicalSpecTool
**Purpose**: Converts product requirements into detailed technical architecture and implementation specifications.

**Core Responsibilities**:
- Analyze product requirements for technical complexity
- Design system architecture and component structure
- Select appropriate technology stack and frameworks
- Define database schema and data flow architecture
- Specify API design and integration requirements
- Establish security and performance requirements
- Create deployment and infrastructure specifications

**Input Requirements**:
- Product specification from ProductSpecTool
- Technical constraints and preferences
- Scalability and performance requirements
- Security and compliance needs

**Output Specifications**:
- Complete technical architecture document
- Technology stack recommendations with justifications
- Database design and data modeling specifications
- API specification and integration architecture
- Security implementation requirements
- Infrastructure and deployment strategy
- Development environment setup requirements

**Technical Analysis Capabilities**:
- Technology stack evaluation and selection
- Scalability assessment and recommendations
- Security requirement analysis
- Performance optimization strategies
- Integration complexity evaluation

#### EstimateTool
**Purpose**: Calculates comprehensive effort estimation including time, resources, and cost analysis.

**Core Responsibilities**:
- Analyze technical complexity for effort calculation
- Break down project into measurable work packages
- Estimate development time by feature and component
- Calculate resource requirements and team composition
- Assess project risks and uncertainty factors
- Generate timeline with milestones and dependencies
- Provide cost estimation with different scenarios

**Input Requirements**:
- Product specification with feature breakdown
- Technical specification with complexity metrics
- Team composition and skill level parameters
- Project constraints and deadline requirements

**Output Specifications**:
- Detailed effort estimation by component and feature
- Resource allocation and team structure recommendations
- Project timeline with phases and milestones
- Risk assessment with mitigation strategies
- Cost breakdown with multiple scenarios (optimistic, realistic, pessimistic)
- Dependencies and critical path analysis

**Estimation Methodologies**:
- Feature-based estimation algorithms
- Complexity scoring and weighting systems
- Historical data comparison and calibration
- Risk factor analysis and contingency planning
- Resource optimization recommendations

#### SlidesTool
**Purpose**: Generates client-ready presentation content in structured format for business proposals.

**Core Responsibilities**:
- Transform technical specifications into business language
- Create compelling narrative structure for client presentations
- Generate slide content with clear value propositions
- Develop executive summary and key messaging
- Create visual content descriptions and layout suggestions
- Prepare speaker notes and presentation guidance
- Adapt content for different audience types

**Input Requirements**:
- Complete product and technical specifications
- Effort estimation and timeline data
- Target audience information (technical vs business)
- Presentation preferences and company branding guidelines

**Output Specifications**:
- Structured JSON presentation with slide definitions
- Executive summary with key value propositions
- Technical overview adapted for business audiences
- Timeline and milestone presentations
- Budget and resource requirement slides
- Risk assessment and mitigation strategy slides
- Next steps and engagement proposals

**Content Generation Features**:
- Business value translation from technical specs
- Audience-appropriate language adaptation
- Visual content and layout recommendations
- Speaker notes and presentation flow guidance
- Customizable templates and branding integration

---

### Integration and Persistence Tools

#### SheetsTool
**Purpose**: Manages Google Sheets integration for data persistence, reporting, and collaborative access.

**Core Responsibilities**:
- Authenticate with Google Sheets API using service accounts
- Create and manage evaluation result spreadsheets
- Format and structure data for readability and analysis
- Implement data validation and error handling
- Provide collaborative access and sharing capabilities
- Generate summary reports and analytics
- Maintain data history and version tracking

**Input Requirements**:
- Complete evaluation results from all tools
- Project metadata and identification information
- User preferences for data organization
- Access permissions and sharing requirements

**Output Specifications**:
- Formatted Google Sheets with evaluation data
- Unique sheet identifiers and access links
- Data validation and integrity confirmation
- Sharing permissions and collaborative access setup
- Export capabilities for different formats

**Data Management Features**:
- Automatic sheet creation and formatting
- Data validation and error handling
- Version control and history tracking
- Template management and customization
- Bulk data operations and batch processing
- Analytics and reporting capabilities

---

### Supporting Infrastructure Modules

#### ConfigurationManager
**Purpose**: Manages system configuration, environment variables, and service integrations.

**Responsibilities**:
- Environment variable validation and management
- API key and credential security handling
- Service endpoint configuration
- Feature flags and system parameters
- Logging and monitoring configuration

#### ErrorHandler
**Purpose**: Centralized error handling and logging for all system components.

**Responsibilities**:
- Error classification and severity assessment
- Retry logic and fallback strategy implementation
- Error logging and monitoring integration
- User-friendly error message generation
- Performance metrics and error analytics

#### ValidationService
**Purpose**: Input validation and data sanitization across all modules.

**Responsibilities**:
- Request parameter validation
- Data type and format verification
- Business rule validation
- Security input sanitization
- Schema validation for inter-module communication

#### CacheManager
**Purpose**: Performance optimization through intelligent caching strategies.

**Responsibilities**:
- LLM response caching for similar requests
- Google Sheets data caching
- Configuration and metadata caching
- Cache invalidation and refresh strategies
- Performance monitoring and optimization

## Implementation Principles

### Modular Design Requirements
- Each tool must solve one specific task
- Tools must call LLM or APIs according to their designated purpose
- Agent must coordinate tool calls and aggregate results
- Clear interfaces between components

### LLM Integration Requirements
- All LLM interactions must go through OpenRouter
- Must be wrapped in LangChain.js ChatOpenAI client
- Consistent API interface across all tools
- Proper error handling and retry logic

### External Integration Requirements
- **Google Sheets**: Separate module using service account authentication
- **Slide Generation**: Dedicated module creating structured JSON slides with speaker notes
- Proper API rate limiting and error handling

## Technology Stack Requirements

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript with strict typing
- **AI Framework**: LangChain.js for agent orchestration
- **LLM Provider**: OpenRouter API integration
- **API Framework**: Express.js with middleware
- **API Documentation**: Swagger/OpenAPI 3.0 (mandatory)
- **Testing**: Jest with end-to-end test coverage
- **Storage**: Google Sheets API with service account

## API Documentation Requirements (Mandatory)

### Swagger/OpenAPI Integration
**Critical requirement**: Complete Swagger documentation for all endpoints with:

#### Documentation Standards
- Interactive documentation accessible at `/api-docs`
- JSON schema export at `/api-docs.json`
- Complete request/response schemas with validation
- Comprehensive error response documentation
- Real-world usage examples for all endpoints
- Authentication schemes if applicable
- Rate limiting information
- API versioning strategy

#### Required Dependencies
- swagger-jsdoc for documentation generation
- swagger-ui-express for interactive interface
- Proper TypeScript definitions

#### Endpoint Documentation Requirements
All API endpoints must include:
- Complete JSDoc/Swagger annotations
- Detailed request/response schema definitions
- All possible error scenarios with status codes
- Usage examples with sample data
- Parameter validation rules
- Response format specifications

#### Mandatory Documentation Elements
- Complete API coverage for all endpoints
- Detailed data models and schemas
- Error handling documentation
- Security schemes documentation
- Rate limiting constraints
- Version management strategy
- Export capabilities for external tools

## Testing Requirements

### End-to-End Testing (Mandatory)

#### Testing Framework Requirements
- **Primary Framework**: Jest for test execution
- **API Testing**: Supertest for HTTP endpoint testing
- **Mock Services**: Proper mocking for external APIs (OpenRouter, Google Sheets)
- **Test Coverage**: Minimum 80% coverage for all modules

#### Required Test Categories

##### Integration Tests
- Complete workflow testing from API request to Google Sheets storage
- LangChain.js agent orchestration verification
- Tool interaction and data flow validation
- Error handling and recovery scenarios

##### API Endpoint Tests
- All REST endpoints with various input scenarios
- Request validation and error responses
- Authentication and authorization flows
- Rate limiting behavior verification
- Response format and schema validation

##### Agent and Tool Tests
- Individual tool functionality verification
- Agent coordination and workflow testing
- LLM integration and response handling
- External API integration testing with mocks

##### Error Scenario Tests
- Network failure handling
- API rate limit responses
- Invalid input data processing
- Service unavailability scenarios
- Data validation failures

#### Test Data Management
- Comprehensive test fixtures and mock data
- Environment-specific test configurations
- Isolated test environments
- Automated test data cleanup

#### Continuous Integration Requirements
- Automated test execution on code changes
- Test coverage reporting and enforcement
- Integration with CI/CD pipeline
- Automated documentation validation

## Prerequisites and Setup

### Required Dependencies
- Node.js version 18 or higher
- TypeScript with proper configuration
- Google Cloud Service Account with Sheets API access
- OpenRouter API key with appropriate permissions
- Swagger documentation generation tools
- Testing framework setup with coverage tools

### Installation Requirements
Core dependencies installation including LangChain.js, Express.js, Google Sheets API client, Swagger tools, and testing frameworks.

### Configuration Requirements
Environment variables setup for API keys, service account credentials, sheet IDs, and testing configurations.

## API Endpoints Structure

### Primary Evaluation Endpoint
POST endpoint for project evaluation accepting requirements and optional project name, returning comprehensive evaluation results.

### Documentation Endpoints
- Interactive Swagger UI endpoint
- OpenAPI JSON schema endpoint
- Service health check endpoint

### Response Format Requirements
Structured JSON responses including product specifications, technical details, effort estimates, presentation slides, and Google Sheets record references.

## Development Workflow

### Build and Development Scripts
- Development server with auto-reload capabilities
- Production build compilation
- Documentation generation and validation
- Test execution with coverage reporting
- Code linting and formatting

### Quality Assurance Requirements
- TypeScript strict mode compilation
- ESLint configuration with appropriate rules
- Prettier code formatting
- Pre-commit hooks for quality checks

## Contributing Guidelines

### Development Process Requirements
- Feature branch development workflow
- Comprehensive testing for all changes
- **Mandatory Swagger documentation** updates for API changes
- Code review process with documentation verification
- Integration test validation before merge

### Documentation Standards
All new features must include:
- Complete API documentation with Swagger annotations
- End-to-end test coverage
- Integration test scenarios
- Error handling documentation
- Usage examples and integration guides

### Code Review Checklist
- Functionality verification and testing
- Complete and accurate Swagger documentation
- End-to-end test coverage verification
- API documentation accessibility validation
- Error scenario documentation completeness
- Integration test execution success

## Project Benefits

### System Advantages
- **Flexibility**: Easy extension with new tools and capabilities
- **Scalability**: Distributed task processing and workflow control
- **Maintainability**: Clear separation of responsibilities and modular design
- **Reliability**: Comprehensive testing and error handling
- **Documentation**: Complete API documentation and integration guides

### Quality Assurance
- Comprehensive end-to-end testing ensures system reliability
- Complete API documentation facilitates integration and maintenance
- Modular architecture enables independent component testing and updates
- Automated quality checks maintain code standards and functionality