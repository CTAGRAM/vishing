package expo.modules.vishdefendertelecom

import android.telecom.Call
import android.util.Log

object CallManager {
    var currentCall: Call? = null
    var module: VishdefenderTelecomModule? = null

    fun setCall(call: Call?) {
        currentCall = call
        Log.d("VishDefender", "CallManager: currentCall set to $call")
    }

    fun emitEvent(eventName: String, data: Map<String, Any?>) {
        module?.sendCallEvent(eventName, data)
    }

    fun holdCall() {
        if (currentCall != null && currentCall?.state == Call.STATE_ACTIVE) {
            currentCall?.hold()
        }
    }

    fun answerCall() {
        if (currentCall != null && currentCall?.state == Call.STATE_RINGING) {
            currentCall?.answer(0)
        }
    }

    fun disconnectCall() {
        currentCall?.disconnect()
    }
}
