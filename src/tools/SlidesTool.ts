import { Tool } from '@langchain/core/tools';
import { z } from 'zod';
import { LLMService } from '../services/llm';
import { Logger } from '../services/logger';
import { ProductSpecification, TechnicalSpecification, EffortEstimation, PresentationSlides, ToolResult } from '../types';

const SlidesInputSchema = z.object({
  projectName: z.string(),
  productSpec: z.object({
    productVision: z.string(),
    features: z.array(z.object({
      name: z.string(),
      description: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
    })),
  }),
  technicalSpec: z.object({
    architecture: z.string(),
    technologyStack: z.object({
      frontend: z.array(z.string()),
      backend: z.array(z.string()),
    }),
  }),
  estimation: z.object({
    totalEstimate: z.object({
      realistic: z.number(),
      unit: z.string(),
    }),
    costBreakdown: z.object({
      total: z.number(),
      currency: z.string(),
    }),
  }),
  audienceType: z.enum(['technical', 'business', 'mixed']).optional(),
});

export class SlidesTool extends Tool {
  name = 'presentation_generator';
  description = 'Generates client-ready presentation slides with business-focused content and speaker notes';
  schema = SlidesInputSchema;

  private llmService: LLMService;

  constructor() {
    super();
    this.llmService = LLMService.getInstance();
  }

  async _call(input: z.infer<typeof SlidesInputSchema>): Promise<string> {
    try {
      Logger.info('SlidesTool: Starting presentation slides generation', {
        projectName: input.projectName,
        audienceType: input.audienceType,
      });

      const result = await this.generatePresentationSlides(
        input.projectName,
        input.productSpec,
        input.technicalSpec,
        input.estimation,
        input.audienceType
      );
      
      if (!result.success) {
        throw new Error(result.error ?? 'Failed to generate presentation slides');
      }

      Logger.info('SlidesTool: Presentation slides generated successfully');
      return JSON.stringify(result.data);
    } catch (error) {
      Logger.error('SlidesTool: Error generating presentation slides', error);
      throw error;
    }
  }

  private async generatePresentationSlides(
    projectName: string,
    productSpec: Partial<ProductSpecification>,
    technicalSpec: Partial<TechnicalSpecification>,
    estimation: Partial<EffortEstimation>,
    audienceType?: 'technical' | 'business' | 'mixed'
  ): Promise<ToolResult<PresentationSlides>> {
    try {
      const llm = this.llmService.getLLM();
      
      const prompt = this.createSlidesPrompt(projectName, productSpec, technicalSpec, estimation, audienceType);
      
      const response = await llm.invoke(prompt);
      const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
      
      const slides = this.parseSlidesResponse(content);
      
      return {
        success: true,
        data: slides,
        metadata: {
          model: 'presentation-generator',
          projectName,
          audienceType: audienceType ?? 'mixed',
          slidesCount: slides.slides.length,
          outputLength: content.length,
        },
      };
    } catch (error) {
      Logger.error('SlidesTool: Error in generatePresentationSlides', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private createSlidesPrompt(
    projectName: string,
    productSpec: Partial<ProductSpecification>,
    technicalSpec: Partial<TechnicalSpecification>,
    estimation: Partial<EffortEstimation>,
    audienceType?: 'technical' | 'business' | 'mixed'
  ): string {
    const featuresText = productSpec.features?.map(f => 
      `- ${f.name}: ${f.description} (${f.priority} priority)`
    ).join('\n') ?? '';

    const techStackText = [
      `Frontend: ${technicalSpec.technologyStack?.frontend?.join(', ') ?? 'TBD'}`,
      `Backend: ${technicalSpec.technologyStack?.backend?.join(', ') ?? 'TBD'}`,
    ].join(', ');

    return `
You are a business presentation expert. Create a compelling client presentation for the following project proposal.

PROJECT DETAILS:
Project Name: ${projectName}
Product Vision: ${productSpec.productVision ?? 'Modern web application'}
Audience Type: ${audienceType ?? 'mixed'} (adjust technical depth accordingly)

FEATURES:
${featuresText}

TECHNICAL OVERVIEW:
Architecture: ${technicalSpec.architecture ?? 'Modern web application architecture'}
Technology Stack: ${techStackText}

ESTIMATION:
Timeline: ${estimation.totalEstimate?.realistic} ${estimation.totalEstimate?.unit ?? 'hours'}
Total Cost: ${estimation.costBreakdown?.total} ${estimation.costBreakdown?.currency ?? 'USD'}

Please create a professional presentation in the following JSON format:

{
  "title": "${projectName} - Project Proposal",
  "slides": [
    {
      "id": "slide_1",
      "title": "Project Overview",
      "content": [
        {
          "type": "text",
          "content": "Main heading or introduction text"
        },
        {
          "type": "bullet",
          "content": "Key bullet point"
        }
      ],
      "layout": "title|content|two-column|image|chart"
    }
  ],
  "speakerNotes": [
    {
      "slideId": "slide_1",
      "notes": "Detailed speaking notes for the presenter"
    }
  ]
}

Create slides for:
1. Title slide with project name and overview
2. Problem statement and opportunity
3. Product vision and key benefits  
4. Feature overview (business value focused)
5. Technical approach (${audienceType === 'business' ? 'high-level, business-focused' : 'detailed technical details'})
6. Timeline and milestones
7. Investment and ROI
8. Risk management
9. Next steps and engagement proposal

Guidelines:
- Focus on business value and ROI
- Use clear, compelling language
- Include specific metrics and timelines
- Address potential concerns proactively
- ${audienceType === 'technical' ? 'Include technical details and architecture diagrams' : 'Keep technical details high-level'}
- Make it persuasive and professional

Respond with only the JSON object, no additional text.
`;
  }

  private parseSlidesResponse(response: string): PresentationSlides {
    try {
      const cleanResponse = response.replace(/```json\n?/, '').replace(/```\n?$/, '').trim();
      const parsed = JSON.parse(cleanResponse);
      
      return {
        title: parsed.title || 'Project Presentation',
        slides: Array.isArray(parsed.slides) ? parsed.slides.map((slide: unknown, index: number) => ({
          id: typeof slide === 'object' && slide !== null && 'id' in slide ? String(slide.id) : `slide_${index + 1}`,
          title: typeof slide === 'object' && slide !== null && 'title' in slide ? String(slide.title) : `Slide ${index + 1}`,
          content: typeof slide === 'object' && slide !== null && 'content' in slide && Array.isArray(slide.content) ? 
            slide.content.map((item: unknown) => ({
              type: typeof item === 'object' && item !== null && 'type' in item && 
                    ['text', 'bullet', 'image', 'chart', 'table'].includes(String(item.type)) ? 
                    String(item.type) : 'text',
              content: typeof item === 'object' && item !== null && 'content' in item ? String(item.content) : '',
              formatting: typeof item === 'object' && item !== null && 'formatting' in item && 
                         typeof item.formatting === 'object' ? item.formatting as Record<string, unknown> : undefined,
            })) : [],
          layout: typeof slide === 'object' && slide !== null && 'layout' in slide && 
                  ['title', 'content', 'two-column', 'image', 'chart'].includes(String(slide.layout)) ? 
                  String(slide.layout) as 'title' | 'content' | 'two-column' | 'image' | 'chart' : 'content',
        })) : [],
        speakerNotes: Array.isArray(parsed.speakerNotes) ? parsed.speakerNotes.map((note: unknown) => ({
          slideId: typeof note === 'object' && note !== null && 'slideId' in note ? String(note.slideId) : '',
          notes: typeof note === 'object' && note !== null && 'notes' in note ? String(note.notes) : '',
        })) : [],
      };
    } catch (error) {
      Logger.error('SlidesTool: Error parsing response', error, { response });
      throw new Error('Failed to parse presentation slides response');
    }
  }
}