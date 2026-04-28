package expo.modules.vishdefendertelecom

import android.app.Activity
import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.telecom.TelecomManager
import androidx.annotation.RequiresApi
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class VishdefenderTelecomModule : Module() {

  override fun definition() = ModuleDefinition {
    Name("VishdefenderTelecom")

    Events("onCallAdded", "onCallRemoved", "onCallStateChanged", "onScreenCall")

    OnCreate {
      CallManager.module = this@VishdefenderTelecomModule
    }

    OnDestroy {
      CallManager.module = null
    }

    AsyncFunction("requestDialerRole") { promise: expo.modules.kotlin.Promise ->
      val context = appContext.reactContext ?: return@AsyncFunction promise.reject("ERR_CONTEXT", "Context not found", null)
      val activity = appContext.currentActivity ?: return@AsyncFunction promise.reject("ERR_ACTIVITY", "Activity not found", null)

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val roleManager = context.getSystemService(Context.ROLE_SERVICE) as RoleManager
        if (roleManager.isRoleAvailable(RoleManager.ROLE_DIALER) && !roleManager.isRoleHeld(RoleManager.ROLE_DIALER)) {
          val intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_DIALER)
          activity.startActivityForResult(intent, 1)
          promise.resolve(true)
        } else {
          promise.resolve(roleManager.isRoleHeld(RoleManager.ROLE_DIALER))
        }
      } else {
        val telecomManager = context.getSystemService(Context.TELECOM_SERVICE) as TelecomManager
        if (telecomManager.defaultDialerPackage != context.packageName) {
          val intent = Intent(TelecomManager.ACTION_CHANGE_DEFAULT_DIALER).apply {
            putExtra(TelecomManager.EXTRA_CHANGE_DEFAULT_DIALER_PACKAGE_NAME, context.packageName)
          }
          activity.startActivityForResult(intent, 1)
          promise.resolve(true)
        } else {
          promise.resolve(true)
        }
      }
    }

    Function("holdCall") {
      CallManager.holdCall()
    }

    Function("answerCall") {
      CallManager.answerCall()
    }

    Function("disconnectCall") {
      CallManager.disconnectCall()
    }
  }

  fun sendCallEvent(eventName: String, data: Map<String, Any?>) {
    this@VishdefenderTelecomModule.sendEvent(eventName, data)
  }
}
