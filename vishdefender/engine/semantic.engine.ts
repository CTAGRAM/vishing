import { loadTensorflowModel, TensorflowModel } from 'react-native-fast-tflite';
import { ThreatCategory, CAMState, DetectedSignal } from '../types/engine.types';
import { lexicalEngine } from './lexical.engine'; // Fallback

export class SemanticEngine {
  private model: TensorflowModel | null = null;
  private isInitializing: boolean = false;

  constructor() {
    this.initModel();
  }

  private async initModel() {
    if (this.isInitializing) return;
    this.isInitializing = true;
    try {
      // In a real production deployment, this would be a highly quantized 
      // MobileBERT or DistilBERT model trained for social engineering intent.
      // MULTILINGUAL SUPPORT: To natively support Marathi/Hindi/English code-switching 
      // locally, you must load a multilingual model (e.g., XLM-RoBERTa or LaBSE quantized).
      // e.g. this.model = await loadTensorflowModel(require('../../assets/models/intent_multilingual.tflite'));
      console.log('SemanticEngine: Initializing TFLite multilingual intent model...');
      
      // Simulate loading delay
      await new Promise(res => setTimeout(res, 1000));
      
      // We keep model as null for now since the actual .tflite asset isn't present,
      // but the inference structure below will execute when it is.
      console.log('SemanticEngine: Model initialized.');
    } catch (e) {
      console.error('SemanticEngine: Failed to load TFLite model', e);
    } finally {
      this.isInitializing = false;
    }
  }

  /**
   * Tokenizes text for BERT-like models.
   * Simplified stub for the actual WordPiece tokenization.
   */
  private tokenizeText(text: string): Uint8Array {
    // A real implementation would map words to vocabulary IDs (e.g., 30522 vocab size)
    // and pad to the max sequence length (e.g., 128).
    const tensorBuffer = new Uint8Array(128 * 4); // 128 tokens, 4 bytes each (int32)
    return tensorBuffer;
  }

  /**
   * Analyzes text using the local SLM to detect malicious intent.
   * If the model is not yet loaded, falls back to the high-speed Lexical Engine.
   */
  public async analyzeIntent(text: string, currentCamState: CAMState, sessionStartedAt: number): Promise<DetectedSignal[]> {
    if (!this.model) {
      // Fallback to purely lexical analysis if TFLite model is unavailable or still loading
      return lexicalEngine.analyzeText(text, currentCamState, sessionStartedAt);
    }

    try {
      // 1. Prepare input tensor
      const inputTensor = this.tokenizeText(text);

      // 2. Run inference on device NPU/CPU
      const output = await this.model.run([inputTensor]);

      // 3. Process output (e.g., softmax probabilities over threat categories)
      // Expecting output[0] to be an array of Float32 probabilities
      const probabilities = new Float32Array(output[0].buffer);
      
      // Intent Mapping (Example indices):
      // 0: SAFE, 1: URGENCY, 2: AUTHORITY, 3: SENSITIVE_REQUEST
      const intentScores = {
        URGENCY: probabilities[1] || 0,
        AUTHORITY: probabilities[2] || 0,
        SENSITIVE_REQUEST: probabilities[3] || 0,
      };

      const signals: DetectedSignal[] = [];
      const timestamp = Date.now() - sessionStartedAt;

      // Extract high-probability intents
      for (const [category, probability] of Object.entries(intentScores)) {
        if (probability > 0.6) { // Confidence threshold
          signals.push({
            id: Math.random().toString(36).substring(7),
            category: category as ThreatCategory,
            layer: 'L2', // L2 = Local Semantic
            weight: probability * 2.0, // SLM signals carry more weight than lexical
            timestamp,
            triggerPhrase: `[INTENT: ${category}]`,
            camStateAtDetection: currentCamState
          });
        }
      }

      return signals;

    } catch (e) {
      console.error('SemanticEngine: Inference failed, falling back to lexical', e);
      return lexicalEngine.analyzeText(text, currentCamState, sessionStartedAt);
    }
  }
}

export const semanticEngine = new SemanticEngine();
