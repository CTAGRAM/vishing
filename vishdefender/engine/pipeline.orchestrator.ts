import { semanticEngine } from './semantic.engine';
import { acousticEngine, AcousticAnalysisResult } from './acoustic.engine';
import { riskScorer } from './scorer';
import { engineDispatcher } from './dispatcher';
import { useSessionStore } from '../stores/session.store';
import { useRiskStore } from '../stores/risk.store';

export interface TranscriptChunk {
  text: string;
  speaker: 'LOCAL' | 'REMOTE';
  timestamp: number;
}

/**
 * PipelineOrchestrator — Unified detection pipeline.
 *
 * Receives transcript chunks from the native WhisperEngine
 * (via NativeEventEmitter) and runs them through L1-L5 engines.
 * Handles auto-intervention when threat score exceeds threshold.
 */
class PipelineOrchestrator {
  private conversationBuffer: TranscriptChunk[] = [];
  private scoreHistory: Array<{ score: number; ts: number }> = [];
  private isHolding = false;

  // Callback for auto-hold — wired by the UI layer
  public onAutoHold?: () => void;

  // Cached L4 Acoustic results
  private latestAcousticResult: AcousticAnalysisResult = { stressScore: 0.1, livenessScore: 0.99 };

  /**
   * Primary transcript ingestion point.
   * Called for both LOCAL (user) and REMOTE (caller) transcripts.
   */
  async ingest(chunk: TranscriptChunk): Promise<void> {
    // Parse acoustic features sent from the native layer (to avoid PCM bridge overhead)
    if (chunk.text.startsWith('[AUDIO_ACTIVE:')) {
      const match = chunk.text.match(/energy=([\d.]+)/);
      if (match && chunk.speaker === 'REMOTE') {
        const energy = parseFloat(match[1]);
        // Simple heuristic: higher energy = higher stress.
        // E.g., normal speech might be ~0.05. Shouting could be > 0.2
        const rawStress = Math.min(1.0, energy * 4.0);
        this.latestAcousticResult = { stressScore: rawStress, livenessScore: 0.99 };
      }
      return;
    }

    // Add to rolling conversation buffer (last 120 seconds)
    this.conversationBuffer.push(chunk);
    const cutoff = Date.now() - 120_000;
    this.conversationBuffer = this.conversationBuffer.filter(c => c.timestamp > cutoff);

    // Only analyze REMOTE speech for threat detection
    // (scammer's voice is the threat signal, not the user's)
    if (chunk.speaker !== 'REMOTE') return;

    const sessionStore = useSessionStore.getState();
    const session = sessionStore.activeSession;
    if (!session?.isActive) return;

    const text = chunk.text;

    // ─── L1+L2: Semantic Engine (falls back to Lexical if model not loaded) ───
    const signals = await semanticEngine.analyzeIntent(
      text,
      session.camStatesVisited[session.camStatesVisited.length - 1],
      session.startedAt
    );

    // ─── L4: Acoustic Engine (uses latest cached result) ───
    const acousticResult = this.latestAcousticResult;

    // ─── L5: Risk Scorer ───
    const allSignals = [...session.detectedSignals, ...signals];
    const score = riskScorer.calculateScore(
      allSignals,
      session.camStatesVisited[session.camStatesVisited.length - 1],
      Date.now(),
      acousticResult
    );

    this.scoreHistory.push({ score: score.value, ts: Date.now() });

    // Dispatch to UI
    engineDispatcher.dispatchScore(score);
    sessionStore.addDetectedSignals(signals);
    sessionStore.addTranscriptSegment({
      id: Math.random().toString(36).substring(7),
      text,
      timestamp: Date.now(),
      speaker: 'caller',
      detectedSignals: signals,
      confidence: 1.0,
    });

    // ─── Auto-intervention at DANGEROUS threshold ───
    if (score.value >= 0.85 && !this.isHolding) {
      console.log(`[Pipeline] 🚨 THREAT DETECTED! Score=${score.value.toFixed(3)} — Auto-holding call`);
      this.isHolding = true;
      if (this.onAutoHold) this.onAutoHold();
    }
  }

  /**
   * Get the full conversation context (for debugging/display).
   */
  getConversation(): TranscriptChunk[] {
    return [...this.conversationBuffer];
  }

  /**
   * Reset the pipeline for a new call session.
   */
  reset() {
    this.conversationBuffer = [];
    this.scoreHistory = [];
    this.isHolding = false;
  }
}

export const detectionPipeline = new PipelineOrchestrator();
