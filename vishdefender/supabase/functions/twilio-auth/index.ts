import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import twilio from "npm:twilio@3.84.1"

const TWILIO_ACCOUNT_SID = Deno.env.get('TWILIO_ACCOUNT_SID')
const TWILIO_API_KEY = Deno.env.get('TWILIO_API_KEY')
const TWILIO_API_SECRET = Deno.env.get('TWILIO_API_SECRET')
const TWILIO_TWIML_APP_SID = Deno.env.get('TWILIO_TWIML_APP_SID')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { identity } = await req.json()

    if (!identity) {
      return new Response(
        JSON.stringify({ error: "identity is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    if (!TWILIO_ACCOUNT_SID || !TWILIO_API_KEY || !TWILIO_API_SECRET || !TWILIO_TWIML_APP_SID) {
      throw new Error("Missing Twilio credentials in environment variables")
    }

    const AccessToken = twilio.jwt.AccessToken
    const VoiceGrant = AccessToken.VoiceGrant

    const token = new AccessToken(
      TWILIO_ACCOUNT_SID,
      TWILIO_API_KEY,
      TWILIO_API_SECRET,
      { identity }
    )

    const voiceGrant = new VoiceGrant({
      outgoingApplicationSid: TWILIO_TWIML_APP_SID,
      incomingAllow: true,
    })

    token.addGrant(voiceGrant)

    return new Response(
      JSON.stringify({ token: token.toJwt() }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  }
})
