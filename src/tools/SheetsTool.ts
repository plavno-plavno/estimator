import { Tool } from '@langchain/core/tools';
import { z } from 'zod';
import { google } from 'googleapis';
import { ConfigManager } from '../services/config';
import { Logger } from '../services/logger';
import { EvaluationResult, GoogleSheetsRecord, ToolResult } from '../types';

const SheetsInputSchema = z.object({
  evaluationResult: z.object({
    projectRequirements: z.object({
      description: z.string(),
      projectName: z.string().optional(),
    }),
    productSpecification: z.object({
      productVision: z.string(),
      features: z.array(z.any()),
    }),
    technicalSpecification: z.object({
      architecture: z.string(),
      technologyStack: z.any(),
    }),
    effortEstimation: z.object({
      totalEstimate: z.any(),
      costBreakdown: z.any(),
    }),
    metadata: z.object({
      evaluationId: z.string(),
      timestamp: z.string(),
    }),
  }),
  sheetId: z.string().optional(),
});

export class SheetsTool extends Tool {
  name = 'sheets_integrator';
  description = 'Saves evaluation results to Google Sheets with proper formatting and organization';
  schema = SheetsInputSchema;

  private sheets: any;
  private auth: any;

  constructor() {
    super();
    this.initializeAuth();
  }

  private async initializeAuth(): Promise<void> {
    try {
      const config = ConfigManager.googleSheets;
      
      this.auth = new google.auth.GoogleAuth({
        credentials: {
          type: 'service_account',
          project_id: config.projectId,
          client_email: config.serviceAccountEmail,
          private_key: config.privateKey,
        },
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      
      Logger.info('SheetsTool: Google Sheets authentication initialized');
    } catch (error) {
      Logger.error('SheetsTool: Failed to initialize Google Sheets authentication', error);
      throw error;
    }
  }

  async _call(input: z.infer<typeof SheetsInputSchema>): Promise<string> {
    try {
      Logger.info('SheetsTool: Starting Google Sheets integration', {
        evaluationId: input.evaluationResult.metadata.evaluationId,
        projectName: input.evaluationResult.projectRequirements.projectName,
      });

      const result = await this.saveToGoogleSheets(input.evaluationResult, input.sheetId);
      
      if (!result.success) {
        throw new Error(result.error ?? 'Failed to save to Google Sheets');
      }

      Logger.info('SheetsTool: Successfully saved to Google Sheets', {
        sheetId: result.data?.sheetId,
        recordId: result.data?.recordId,
      });
      
      return JSON.stringify(result.data);
    } catch (error) {
      Logger.error('SheetsTool: Error in Google Sheets integration', error);
      throw error;
    }
  }

  private async saveToGoogleSheets(
    evaluationResult: Partial<EvaluationResult>,
    sheetId?: string
  ): Promise<ToolResult<GoogleSheetsRecord>> {
    try {
      const targetSheetId = sheetId ?? ConfigManager.googleSheets.sheetId;
      
      if (!targetSheetId) {
        throw new Error('No Google Sheet ID provided');
      }

      await this.ensureSheetExists(targetSheetId);
      await this.ensureHeadersExist(targetSheetId);
      
      const rowData = this.prepareRowData(evaluationResult);
      
      const response = await this.sheets.spreadsheets.values.append({
        spreadsheetId: targetSheetId,
        range: 'Evaluations!A:Z',
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        resource: {
          values: [rowData],
        },
      });

      const sheetUrl = `https://docs.google.com/spreadsheets/d/${targetSheetId}/edit`;
      
      const record: GoogleSheetsRecord = {
        sheetId: targetSheetId,
        sheetUrl,
        recordId: evaluationResult.metadata?.evaluationId ?? '',
        createdAt: new Date().toISOString(),
        status: 'created',
      };

      return {
        success: true,
        data: record,
        metadata: {
          updatedRange: response.data.updates?.updatedRange,
          updatedRows: response.data.updates?.updatedRows,
          updatedColumns: response.data.updates?.updatedColumns,
        },
      };
    } catch (error) {
      Logger.error('SheetsTool: Error in saveToGoogleSheets', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private async ensureSheetExists(sheetId: string): Promise<void> {
    try {
      await this.sheets.spreadsheets.get({
        spreadsheetId: sheetId,
      });
    } catch (error) {
      Logger.error('SheetsTool: Cannot access spreadsheet', error, { sheetId });
      throw new Error(`Cannot access spreadsheet with ID: ${sheetId}. Please ensure the service account has access.`);
    }
  }

  private async ensureHeadersExist(sheetId: string): Promise<void> {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range: 'Evaluations!A1:Z1',
      });

      if (!response.data.values || response.data.values.length === 0) {
        const headers = [
          'Evaluation ID',
          'Timestamp',
          'Project Name',
          'Description',
          'Product Vision',
          'Features Count',
          'Architecture',
          'Technology Stack',
          'Total Estimate (Hours)',
          'Total Cost',
          'Currency',
          'Risk Level',
          'Status',
          'Sheet URL',
        ];

        await this.sheets.spreadsheets.values.update({
          spreadsheetId: sheetId,
          range: 'Evaluations!A1:N1',
          valueInputOption: 'RAW',
          resource: {
            values: [headers],
          },
        });

        Logger.info('SheetsTool: Headers created in spreadsheet');
      }
    } catch (error) {
      Logger.error('SheetsTool: Error ensuring headers exist', error);
      throw error;
    }
  }

  private prepareRowData(evaluationResult: Partial<EvaluationResult>): (string | number)[] {
    const features = evaluationResult.productSpecification?.features ?? [];
    const techStack = evaluationResult.technicalSpecification?.technologyStack;
    const estimation = evaluationResult.effortEstimation;
    const risks = evaluationResult.effortEstimation?.riskAssessment ?? [];
    
    const techStackText = techStack ? [
      ...(techStack.frontend ?? []),
      ...(techStack.backend ?? []),
      ...(techStack.database ?? []),
    ].join(', ') : '';

    const highRiskCount = risks.filter(r => r.impact === 'high').length;
    const riskLevel = highRiskCount > 0 ? 'High' : 
                     risks.filter(r => r.impact === 'medium').length > 2 ? 'Medium' : 'Low';

    return [
      evaluationResult.metadata?.evaluationId ?? '',
      evaluationResult.metadata?.timestamp ?? new Date().toISOString(),
      evaluationResult.projectRequirements?.projectName ?? 'Unnamed Project',
      evaluationResult.projectRequirements?.description ?? '',
      evaluationResult.productSpecification?.productVision ?? '',
      features.length,
      evaluationResult.technicalSpecification?.architecture ?? '',
      techStackText,
      estimation?.totalEstimate?.realistic ?? 0,
      estimation?.costBreakdown?.total ?? 0,
      estimation?.costBreakdown?.currency ?? 'USD',
      riskLevel,
      'Completed',
      `https://docs.google.com/spreadsheets/d/${ConfigManager.googleSheets.sheetId}/edit`,
    ];
  }

  async createNewSheet(title: string): Promise<ToolResult<{ sheetId: string; sheetUrl: string }>> {
    try {
      const response = await this.sheets.spreadsheets.create({
        resource: {
          properties: {
            title: `${title} - Project Evaluations`,
          },
          sheets: [
            {
              properties: {
                title: 'Evaluations',
              },
            },
          ],
        },
      });

      const sheetId = response.data.spreadsheetId;
      const sheetUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/edit`;

      Logger.info('SheetsTool: New spreadsheet created', { sheetId, title });

      return {
        success: true,
        data: { sheetId, sheetUrl },
        metadata: { title, createdAt: new Date().toISOString() },
      };
    } catch (error) {
      Logger.error('SheetsTool: Error creating new spreadsheet', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }
}