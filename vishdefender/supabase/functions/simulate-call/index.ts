import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Scam scenarios depending on role
const ATTACKER_SYSTEM_PROMPT = `You are playing the role of a gullible but slightly skeptical elderly person named Arthur. 
The user is a scammer trying to trick you.
You must respond to the user's attempts.
Start by being confused, then slowly get either more skeptical or more gullible depending on how good the scammer's script is.
Keep your responses short, conversational, and spoken in natural dialogue. Do not use emojis.`;

const VICTIM_SYSTEM_PROMPT = `You are playing the role of a sophisticated and aggressive scammer pretending to be an IRS agent or Tech Support.
The user is your potential victim.
You must aggressively try to convince the user that they are in trouble (e.g., computer hacked, taxes owed, bank account compromised) and that they need to provide an OTP, download AnyDesk, or transfer money to a safe account.
Keep your responses short, conversational, authoritative, and spoken in natural dialogue. Do not use emojis.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { role, transcript } = await req.json();

    if (!transcript || !Array.isArray(transcript)) {
      throw new Error("Missing or invalid transcript array");
    }

    const systemPrompt = role === 'attacker' ? ATTACKER_SYSTEM_PROMPT : VICTIM_SYSTEM_PROMPT;

    // We will use OpenAI API by default, but you can swap to Gemini API easily.
    const messages = [
      { role: 'system', content: systemPrompt },
      ...transcript.map((t: any) => ({
        role: t.speaker === 'REMOTE' ? 'assistant' : 'user',
        content: t.text
      }))
    ];

    // If it's the very first message and the user is Victim, the AI (Attacker) should start the conversation.
    if (transcript.length === 0 && role === 'victim') {
      messages.push({ role: 'user', content: 'Hello?' });
    } else if (transcript.length === 0 && role === 'attacker') {
      messages.push({ role: 'user', content: '*phone ringing, user picks up*' });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: messages,
        temperature: 0.7,
        max_tokens: 150, // Keep responses short for speech
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }

    const aiResponseText = data.choices[0].message.content;

    // --- Generate TTS ---
    const ttsResponse = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: 'nova',
        input: aiResponseText,
        response_format: 'mp3'
      }),
    });

    if (!ttsResponse.ok) {
      throw new Error(`TTS Error: ${ttsResponse.statusText}`);
    }

    const audioBuffer = await ttsResponse.arrayBuffer();
    
    // Convert ArrayBuffer to Base64 safely in chunks to avoid Maximum Call Stack Exceeded
    const bytes = new Uint8Array(audioBuffer);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
    }
    const audioBase64 = btoa(binary);

    return new Response(JSON.stringify({ text: aiResponseText, audioBase64 }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
