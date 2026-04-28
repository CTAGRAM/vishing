package expo.modules.vishdefendertelecom

import android.telecom.Call
import android.telecom.InCallService
import android.util.Log

class InCallServiceImpl : InCallService() {

    override fun onCallAdded(call: Call) {
        super.onCallAdded(call)
        Log.d("VishDefender", "InCallServiceImpl: onCallAdded")
        CallManager.setCall(call)
        call.registerCallback(callCallback)
        
        // Emit to JS
        CallManager.emitEvent("onCallAdded", mapOf(
            "state" to call.state,
            "phoneNumber" to getPhoneNumber(call)
        ))
    }

    override fun onCallRemoved(call: Call) {
        super.onCallRemoved(call)
        Log.d("VishDefender", "InCallServiceImpl: onCallRemoved")
        call.unregisterCallback(callCallback)
        if (CallManager.currentCall == call) {
            CallManager.setCall(null)
        }
        
        CallManager.emitEvent("onCallRemoved", mapOf(
            "state" to call.state
        ))
    }

    private val callCallback = object : Call.Callback() {
        override fun onStateChanged(call: Call, state: Int) {
            super.onStateChanged(call, state)
            Log.d("VishDefender", "InCallServiceImpl: onStateChanged: \$state")
            CallManager.emitEvent("onCallStateChanged", mapOf(
                "state" to state
            ))
        }
    }

    private fun getPhoneNumber(call: Call): String {
        return call.details?.handle?.schemeSpecificPart ?: "Unknown"
    }
}
