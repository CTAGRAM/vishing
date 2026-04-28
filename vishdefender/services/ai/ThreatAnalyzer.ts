import { supabase } from '../supabase/client';
import { TranscriptSegment } from '../../types/engine.types';

export interface AIAnalysisResult {
  riskScore: number;
  riskLevel: 'SAFE' | 'CAUTION' | 'SUSPICIOUS' | 'HIGH_RISK' | 'DANGEROUS';
  reasoning: string;
  attackClassification: string;
  camState: string;
}

export class ThreatAnalyzer {
  public async analyzeTranscript(transcript: TranscriptSegment[]): Promise<AIAnalysisResult | null> {
    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: { transcript }
      });

      if (error) {
        console.error('Edge Function Error:', error);
        return null;
      }

      return data as AIAnalysisResult;
    } catch (e) {
      console.error('Failed to invoke AI analyzer:', e);
      return null;
    }
  }
}

export const aiThreatAnalyzer = new ThreatAnalyzer();
