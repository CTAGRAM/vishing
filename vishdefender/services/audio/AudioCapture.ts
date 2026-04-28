import { Audio } from 'expo-av';

export const SILENCE_THRESHOLD = -50; // dB
export const BUFFER_DURATION_MS = 5000; // 5 seconds

export class AudioCaptureService {
  private recording: Audio.Recording | null = null;
  public isCapturing = false;
  
  async start(onBufferReady: (buffer: Float32Array) => void): Promise<void> {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        console.warn('Microphone permission denied');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      
      this.recording = new Audio.Recording();
      await this.recording.prepareToRecordAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        android: { 
          extension: '.pcm', 
          outputFormat: Audio.AndroidOutputFormat.DEFAULT, 
          audioEncoder: Audio.AndroidAudioEncoder.DEFAULT, 
          sampleRate: 16000, 
          numberOfChannels: 1, 
          bitRate: 128000 
        },
        ios: { 
          extension: '.pcm', 
          audioQuality: Audio.IOSAudioQuality.HIGH, 
          sampleRate: 16000, 
          numberOfChannels: 1, 
          bitRate: 128000, 
          linearPCMBitDepth: 16, 
          linearPCMIsBigEndian: false, 
          linearPCMIsFloat: false 
        },
      });
      
      this.recording.setOnRecordingStatusUpdate(this.handleStatusUpdate(onBufferReady));
      await this.recording.startAsync();
      this.isCapturing = true;
    } catch (err) {
      console.error('Failed to start audio recording', err);
    }
  }
  
  async stop(): Promise<void> {
    if (this.recording) {
      try {
        await this.recording.stopAndUnloadAsync();
      } catch (err) {
        console.error('Failed to stop recording', err);
      }
      this.recording = null;
      this.isCapturing = false;
    }
  }
  
  private handleStatusUpdate = (onBufferReady: (buffer: Float32Array) => void) =>
    async (status: Audio.RecordingStatus) => {
      if (!status.isRecording) return;
      
      // In a real implementation, we would extract the PCM buffer here.
      // expo-av doesn't directly expose Float32Array PCM buffers in realtime easily,
      // it writes to a file. For real-time STT, react-native-voice handles its own audio capture.
      // We will provide a stub here for architecture completeness as per PRD.
      
      if (status.durationMillis % BUFFER_DURATION_MS === 0) {
        // Mock buffer logic
        const mockBuffer = new Float32Array(16000 * 5); 
        onBufferReady(mockBuffer);
      }
    };
}

export const audioCaptureService = new AudioCaptureService();
