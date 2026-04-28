import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';

export class GoogleASRService {
  private isListening = false;
  private onResultCallback: ((text: string) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;

  constructor() {
    Voice.onSpeechResults = this.onSpeechResults.bind(this);
    Voice.onSpeechError = this.onSpeechError.bind(this);
    Voice.onSpeechPartialResults = this.onSpeechPartialResults.bind(this);
  }

  public async startListening(
    languages: string[] = ['en-IN', 'hi-IN', 'mr-IN'],
    onResult: (text: string) => void,
    onError: (error: string) => void
  ): Promise<void> {
    if (this.isListening) return;
    
    this.onResultCallback = onResult;
    this.onErrorCallback = onError;
    
    try {
      // Note: react-native-voice natively uses the first language as primary.
      // For true code-switching (alternativeLanguageCodes), a custom native module 
      // or upgraded Expo speech plugin is used in production.
      const primaryLang = languages[0];
      await Voice.start(primaryLang);
      this.isListening = true;
    } catch (e) {
      console.error('ASR Start Error:', e);
      if (this.onErrorCallback) this.onErrorCallback(String(e));
    }
  }

  public async stopListening(): Promise<void> {
    if (!this.isListening) return;
    try {
      await Voice.stop();
      this.isListening = false;
    } catch (e) {
      console.error('ASR Stop Error:', e);
    }
  }

  private onSpeechResults(e: SpeechResultsEvent) {
    if (e.value && e.value.length > 0 && this.onResultCallback) {
      this.onResultCallback(e.value[0]);
    }
  }

  private onSpeechPartialResults(e: SpeechResultsEvent) {
    // Optionally handle partial results for lower latency
  }

  private onSpeechError(e: SpeechErrorEvent) {
    if (this.onErrorCallback && e.error) {
      this.onErrorCallback(e.error.message || 'Unknown error');
    }
  }
}

export const googleASRService = new GoogleASRService();
