package expo.modules.vishdefendertelecom

import android.telecom.Call
import android.telecom.CallScreeningService
import android.util.Log

class CallScreeningServiceImpl : CallScreeningService() {

    override fun onScreenCall(callDetails: Call.Details) {
        Log.d("VishDefender", "CallScreeningServiceImpl: onScreenCall")
        
        val phoneNumber = callDetails.handle?.schemeSpecificPart ?: "Unknown"
        Log.d("VishDefender", "Incoming call from: \$phoneNumber")

        // In a real implementation, we could query a database synchronously here.
        // For VishDefender, we allow the call to connect and pass control to InCallService
        // where the AI engine evaluates the audio stream.
        
        val response = CallResponse.Builder()
            .setDisallowCall(false)
            .setRejectCall(false)
            .setSkipCallLog(false)
            .setSkipNotification(false)
            .build()
            
        respondToCall(callDetails, response)
        
        CallManager.emitEvent("onScreenCall", mapOf(
            "phoneNumber" to phoneNumber
        ))
    }
}
