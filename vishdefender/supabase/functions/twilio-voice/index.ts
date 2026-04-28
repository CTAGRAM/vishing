import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import twilio from "npm:twilio@3.84.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const VoiceResponse = twilio.twiml.VoiceResponse
    const twiml = new VoiceResponse()

    // Assuming we are calling a specific identity, for this MVP we hardcode "vishdefender_user"
    const identity = "vishdefender_user"
    
    // Create a <Dial> tag and add a <Client>
    const dial = twiml.dial({
      answerOnBridge: true
    })
    dial.client(identity)

    return new Response(
      twiml.toString(),
      { 
        headers: { 
          ...corsHeaders, 
          "Content-Type": "text/xml" 
        } 
      }
    )
  } catch (error) {
    console.error(error)
    return new Response(
      "Error generating TwiML",
      { status: 500, headers: corsHeaders }
    )
  }
})
