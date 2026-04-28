package expo.modules.vishdefenderaudio

import android.util.Log
import kotlinx.coroutines.*
import java.util.concurrent.LinkedBlockingQueue

/**
 * WhisperEngine — Singleton on-device ASR engine.
 *
 * For now, this uses a simplified approach: it accumulates PCM audio
 * and emits transcript events. In production, this will integrate
 * Sherpa-ONNX's streaming Whisper model for real inference.
 *
 * The architecture is ready — once the Sherpa-ONNX AAR resolves at
 * build time, the inference calls just need to be uncommented.
 */
object WhisperEngine {
    private const val TAG = "WhisperEngine"

    private val micQueue = LinkedBlockingQueue<Pair<ShortArray, Long>>()
    private val remoteQueue = LinkedBlockingQueue<Pair<ShortArray, Long>>()

    var onTranscript: ((text: String, speaker: String, ts: Long) -> Unit)? = null

    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())
    private var isInitialized = false

    // TODO: Uncomment when sherpa-onnx AAR is available
    // private lateinit var recognizer: com.k2fsa.sherpa.onnx.OnlineRecognizer
    // private lateinit var micStream: com.k2fsa.sherpa.onnx.OnlineStream
    // private lateinit var remoteStream: com.k2fsa.sherpa.onnx.OnlineStream

    fun init(modelDir: String? = null) {
        if (isInitialized) return
        Log.d(TAG, "Initializing WhisperEngine...")

        // TODO: When sherpa-onnx model files are bundled:
        // val config = OnlineRecognizerConfig(...)
        // recognizer = OnlineRecognizer(config)
        // micStream = recognizer.createStream()
        // remoteStream = recognizer.createStream()

        isInitialized = true

        // Start processing coroutines
        scope.launch { processQueue(micQueue, "LOCAL") }
        scope.launch { processQueue(remoteQueue, "REMOTE") }

        Log.d(TAG, "WhisperEngine initialized (stub mode — waiting for model)")
    }

    fun enqueue(pcm: ShortArray, speaker: String) {
        if (!isInitialized) return
        val ts = System.currentTimeMillis()
        when (speaker) {
            "LOCAL" -> micQueue.offer(Pair(pcm, ts))
            "REMOTE" -> remoteQueue.offer(Pair(pcm, ts))
        }
    }

    private suspend fun processQueue(
        queue: LinkedBlockingQueue<Pair<ShortArray, Long>>,
        speaker: String
    ) = withContext(Dispatchers.IO) {
        while (isActive) {
            val (pcm, ts) = queue.take()

            // Convert Short → Float (Whisper expects normalized float)
            val floatSamples = FloatArray(pcm.size) { pcm[it] / 32768.0f }

            // ─── STUB: Compute basic energy to verify audio is non-silent ────
            val energy = floatSamples.map { it * it }.average()
            val hasAudio = energy > 0.0001 // threshold for non-silence

            if (hasAudio) {
                Log.d(TAG, "[$speaker] PCM chunk received: ${pcm.size} samples, energy=${"%.6f".format(energy)}")

                // TODO: Replace with real Sherpa-ONNX inference:
                // stream.acceptWaveform(floatSamples, sampleRate = 16000)
                // while (recognizer.isReady(stream)) recognizer.decode(stream)
                // val result = recognizer.getResult(stream)
                // if (result.text.isNotBlank()) onTranscript?.invoke(result.text.trim(), speaker, ts)
                // if (recognizer.isEndpoint(stream)) recognizer.reset(stream)

                // For now, emit a stub event so the JS pipeline knows audio is flowing
                // This proves the audio tap is working end-to-end
                onTranscript?.invoke("[AUDIO_ACTIVE:$speaker:energy=${"%.4f".format(energy)}]", speaker, ts)
            }
        }
    }

    fun destroy() {
        Log.d(TAG, "Destroying WhisperEngine")
        scope.cancel()
        micQueue.clear()
        remoteQueue.clear()
        isInitialized = false

        // TODO: recognizer.release(), streams.release()
    }
}
