import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { transcript } = await req.json();

    if (!transcript || !Array.isArray(transcript)) {
      throw new Error("Missing or invalid transcript array");
    }

    const conversationText = transcript
      .map((t: any) => `${t.speaker === 'caller' ? 'Caller' : 'User'}: ${t.text}`)
      .join('\n');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o', // The latest and most capable GPT-4 model
        response_format: { type: "json_object" },
        messages: [
          {
            role: 'system',
            content: `You are an expert cybersecurity AI for VishDefender. Analyze the following conversation transcript to detect voice phishing (vishing).
            IMPORTANT: The conversation may contain Code-Switching between multiple languages (e.g., Marathi, Hindi, and English) interchangeably. You must natively understand and translate these languages on the fly, accurately capturing the malicious intent even if the scammer speaks Marathi and the user replies in Hindi or English.
            
            Output a JSON object with these EXACT keys:
            - "riskScore": A float between 0.0 (safe) and 1.0 (dangerous).
            - "riskLevel": One of "SAFE", "CAUTION", "SUSPICIOUS", "HIGH_RISK", "DANGEROUS".
            - "reasoning": A brief 1-2 sentence explanation of why this risk score was given (Write this in English).
            - "attackClassification": One of "BANKING_KYC", "LAW_ENFORCEMENT", "TECH_SUPPORT", "LOTTERY", "INVESTMENT", "FAMILY_EMERGENCY", "INSURANCE", "OTHER", "NONE".
            - "camState": The current Conversation Arc Model state, one of "IDLE", "RAPPORT", "AUTHORITY", "URGENCY", "REQUEST", "EXECUTION".`
          },
          {
            role: 'user',
            content: conversationText
          }
        ],
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }

    const aiResult = JSON.parse(data.choices[0].message.content);

    return new Response(JSON.stringify(aiResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
