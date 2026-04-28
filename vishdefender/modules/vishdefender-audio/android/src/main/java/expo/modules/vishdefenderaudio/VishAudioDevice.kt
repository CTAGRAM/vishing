package expo.modules.vishdefenderaudio

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import android.os.Build
import android.util.Log
import com.twilio.voice.AudioDevice
import com.twilio.voice.AudioDeviceContext
import kotlinx.coroutines.*
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.atomic.AtomicBoolean

/**
 * VishAudioDevice — Custom AudioDevice for VishDefender.
 *
 * Replaces Twilio's default audio engine. Owns the single AudioRecord
 * instance, feeds audio to Twilio's WebRTC pipeline, AND simultaneously
 * taps PCM buffers for real-time on-device AI analysis.
 *
 * Also intercepts the render path (remote party audio) for two-sided analysis.
 */
class VishAudioDevice(
    private val onMicPcm: (ShortArray) -> Unit,
    private val onRemotePcm: (ShortArray) -> Unit
) : AudioDevice {

    companion object {
        private const val TAG = "VishAudioDevice"
        const val SAMPLE_RATE = 16000        // 16kHz — Whisper's native rate
        const val BUFFER_MS = 20             // 20ms chunks for low latency
        const val PCM_FORMAT = AudioFormat.ENCODING_PCM_16BIT
        const val CHANNEL_IN = AudioFormat.CHANNEL_IN_MONO
        const val CHANNEL_OUT = AudioFormat.CHANNEL_OUT_MONO
        const val ASR_CHUNK_MS = 250         // Accumulate 250ms before ASR
    }

    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())
    private val isCapturing = AtomicBoolean(false)
    private val isRendering = AtomicBoolean(false)

    private var captureContext: AudioDeviceContext? = null
    private var renderContext: AudioDeviceContext? = null
    private var audioRecord: AudioRecord? = null
    private var audioTrack: AudioTrack? = null

    // Accumulation buffers — collect 250ms before dispatching to ASR
    private val micAccumulator = mutableListOf<Short>()
    private val remoteAccumulator = mutableListOf<Short>()
    private val ASR_CHUNK_SAMPLES = SAMPLE_RATE * ASR_CHUNK_MS / 1000 // 4000 samples

    // ─── Capture Path (Microphone → WebRTC + ASR) ───────────────────────

    override fun onCapturingStarted(context: AudioDeviceContext): Boolean {
        Log.d(TAG, "onCapturingStarted")
        captureContext = context

        val minBufSize = AudioRecord.getMinBufferSize(SAMPLE_RATE, CHANNEL_IN, PCM_FORMAT)
        val bufferSize = maxOf(minBufSize, (SAMPLE_RATE * BUFFER_MS / 1000) * 2)

        val record = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                AudioRecord.Builder()
                    .setAudioSource(MediaRecorder.AudioSource.VOICE_COMMUNICATION)
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setSampleRate(SAMPLE_RATE)
                            .setEncoding(PCM_FORMAT)
                            .setChannelMask(CHANNEL_IN)
                            .build()
                    )
                    .setBufferSizeInBytes(bufferSize * 4)
                    .build()
            } else {
                AudioRecord(
                    MediaRecorder.AudioSource.VOICE_COMMUNICATION,
                    SAMPLE_RATE, CHANNEL_IN, PCM_FORMAT, bufferSize * 4
                )
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to create AudioRecord", e)
            return false
        }

        if (record.state != AudioRecord.STATE_INITIALIZED) {
            Log.e(TAG, "AudioRecord failed to initialize")
            record.release()
            return false
        }

        audioRecord = record
        record.startRecording()
        isCapturing.set(true)

        scope.launch { captureLoop(record, context, bufferSize) }
        Log.d(TAG, "Capture started successfully")
        return true
    }

    private suspend fun captureLoop(
        record: AudioRecord,
        context: AudioDeviceContext,
        bufferSize: Int
    ) = withContext(Dispatchers.IO) {
        val pcm16 = ShortArray(bufferSize / 2)

        while (isCapturing.get() && record.recordingState == AudioRecord.RECORDSTATE_RECORDING) {
            val read = record.read(pcm16, 0, pcm16.size, AudioRecord.READ_BLOCKING)

            if (read > 0) {
                // 1. Feed to Twilio's WebRTC pipeline
                val byteBuffer = ByteBuffer.allocateDirect(read * 2)
                byteBuffer.order(ByteOrder.LITTLE_ENDIAN)
                for (i in 0 until read) byteBuffer.putShort(pcm16[i])
                byteBuffer.rewind()
                context.writeData(byteBuffer, read * 2)

                // 2. Accumulate for ASR engine (250ms chunks)
                synchronized(micAccumulator) {
                    for (i in 0 until read) micAccumulator.add(pcm16[i])
                    while (micAccumulator.size >= ASR_CHUNK_SAMPLES) {
                        val chunk = ShortArray(ASR_CHUNK_SAMPLES)
                        for (i in 0 until ASR_CHUNK_SAMPLES) chunk[i] = micAccumulator[i]
                        micAccumulator.subList(0, ASR_CHUNK_SAMPLES).clear()
                        onMicPcm(chunk)
                    }
                }
            }
        }
    }

    override fun onCapturingStopped() {
        Log.d(TAG, "onCapturingStopped")
        isCapturing.set(false)
        audioRecord?.apply {
            try { stop() } catch (_: Exception) {}
            release()
        }
        audioRecord = null
        captureContext = null
        synchronized(micAccumulator) { micAccumulator.clear() }
    }

    // ─── Render Path (Remote party audio → Speaker + ASR) ───────────────

    override fun onRenderingStarted(context: AudioDeviceContext): Boolean {
        Log.d(TAG, "onRenderingStarted")
        renderContext = context

        val minBufSize = AudioTrack.getMinBufferSize(SAMPLE_RATE, CHANNEL_OUT, PCM_FORMAT)
        val bufferSize = maxOf(minBufSize, (SAMPLE_RATE * BUFFER_MS / 1000) * 2)

        val track = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build()
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setSampleRate(SAMPLE_RATE)
                            .setEncoding(PCM_FORMAT)
                            .setChannelMask(CHANNEL_OUT)
                            .build()
                    )
                    .setBufferSizeInBytes(bufferSize * 4)
                    .setTransferMode(AudioTrack.MODE_STREAM)
                    .build()
            } else {
                @Suppress("DEPRECATION")
                AudioTrack(
                    AudioManager.STREAM_VOICE_CALL,
                    SAMPLE_RATE, CHANNEL_OUT, PCM_FORMAT,
                    bufferSize * 4, AudioTrack.MODE_STREAM
                )
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to create AudioTrack", e)
            return false
        }

        if (track.state != AudioTrack.STATE_INITIALIZED) {
            Log.e(TAG, "AudioTrack failed to initialize")
            track.release()
            return false
        }

        audioTrack = track
        track.play()
        isRendering.set(true)

        scope.launch { renderLoop(track, context, bufferSize) }
        Log.d(TAG, "Render started successfully")
        return true
    }

    private suspend fun renderLoop(
        track: AudioTrack,
        context: AudioDeviceContext,
        bufferSize: Int
    ) = withContext(Dispatchers.IO) {
        val byteBuffer = ByteBuffer.allocateDirect(bufferSize * 2)
        byteBuffer.order(ByteOrder.LITTLE_ENDIAN)

        while (isRendering.get() && track.playState == AudioTrack.PLAYSTATE_PLAYING) {
            byteBuffer.clear()
            val read = context.readData(byteBuffer, bufferSize * 2)

            if (read > 0) {
                // 1. Play to speaker
                track.write(byteBuffer, read, AudioTrack.WRITE_BLOCKING)

                // 2. Tap remote audio for ASR (caller's voice)
                byteBuffer.rewind()
                val pcm16 = ShortArray(read / 2)
                byteBuffer.asShortBuffer().get(pcm16)

                synchronized(remoteAccumulator) {
                    for (s in pcm16) remoteAccumulator.add(s)
                    while (remoteAccumulator.size >= ASR_CHUNK_SAMPLES) {
                        val chunk = ShortArray(ASR_CHUNK_SAMPLES)
                        for (i in 0 until ASR_CHUNK_SAMPLES) chunk[i] = remoteAccumulator[i]
                        remoteAccumulator.subList(0, ASR_CHUNK_SAMPLES).clear()
                        onRemotePcm(chunk)
                    }
                }
            }
        }
    }

    override fun onRenderingStopped() {
        Log.d(TAG, "onRenderingStopped")
        isRendering.set(false)
        audioTrack?.apply {
            try { stop() } catch (_: Exception) {}
            release()
        }
        audioTrack = null
        renderContext = null
        synchronized(remoteAccumulator) { remoteAccumulator.clear() }
    }

    fun destroy() {
        Log.d(TAG, "destroy()")
        onCapturingStopped()
        onRenderingStopped()
        scope.cancel()
    }
}
