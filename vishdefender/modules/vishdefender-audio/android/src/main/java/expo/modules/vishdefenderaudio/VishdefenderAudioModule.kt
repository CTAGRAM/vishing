package expo.modules.vishdefenderaudio

import android.util.Log
import com.twilio.voice.Voice
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class VishdefenderAudioModule : Module() {
    private var audioDevice: VishAudioDevice? = null

    companion object {
        private const val TAG = "VishdefenderAudioModule"
    }

    override fun definition() = ModuleDefinition {
        Name("VishdefenderAudio")

        // Events emitted to JS layer
        Events(
            "onMicTranscript",
            "onRemoteTranscript",
            "onAudioDeviceStatus"
        )

        AsyncFunction("initAudioDevice") { sendRawPcm: Boolean ->
            Log.d(TAG, "initAudioDevice called, sendRawPcm=$sendRawPcm")

            // Destroy previous instance if exists
            audioDevice?.destroy()
            WhisperEngine.destroy()

            // Initialize WhisperEngine
            WhisperEngine.init()

            // Wire WhisperEngine transcript output to JS events
            WhisperEngine.onTranscript = { text, speaker, ts ->
                val eventName: String? = when (speaker) {
                    "LOCAL" -> "onMicTranscript"
                    "REMOTE" -> "onRemoteTranscript"
                    else -> null
                }
                if (eventName != null) {
                    try {
                        sendEvent(eventName, mapOf(
                            "text" to text,
                            "speaker" to speaker,
                            "ts" to ts
                        ))
                    } catch (e: Exception) {
                        Log.e(TAG, "Failed to send event $eventName", e)
                    }
                }
            }

            // Create custom AudioDevice
            val device = VishAudioDevice(
                onMicPcm = { pcm ->
                    WhisperEngine.enqueue(pcm, "LOCAL")
                },
                onRemotePcm = { pcm ->
                    WhisperEngine.enqueue(pcm, "REMOTE")
                }
            )

            // CRITICAL: Register BEFORE any Twilio Voice call is made
            Voice.setAudioDevice(device)
            audioDevice = device

            Log.d(TAG, "Custom AudioDevice registered with Twilio Voice SDK")

            sendEvent("onAudioDeviceStatus", mapOf(
                "status" to "initialized",
                "sampleRate" to VishAudioDevice.SAMPLE_RATE,
                "chunkMs" to VishAudioDevice.ASR_CHUNK_MS
            ))

            return@AsyncFunction mapOf("status" to "initialized")
        }

        AsyncFunction("destroyAudioDevice") {
            Log.d(TAG, "destroyAudioDevice called")
            audioDevice?.destroy()
            audioDevice = null
            WhisperEngine.destroy()

            sendEvent("onAudioDeviceStatus", mapOf(
                "status" to "destroyed"
            ))

            return@AsyncFunction mapOf("status" to "destroyed")
        }

        Function("isInitialized") {
            return@Function audioDevice != null
        }
    }
}
