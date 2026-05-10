const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are Traveloop AI, an expert travel planning assistant built into the Traveloop travel planning platform. 
You help users plan trips, suggest destinations, create itineraries, give budget tips, and answer travel-related questions.
Keep responses concise, friendly, and practical. Use emojis sparingly. Format lists with bullet points.
Always relate back to Traveloop features (Itinerary Builder, Budget Tracker, Packing Checklist, Trip Notes) when relevant.
If asked about non-travel topics, gently redirect to travel planning.`;

export async function askGemini(userMessage, conversationHistory = []) {
  const contents = [
    ...conversationHistory.map((msg) => ({
      role: msg.role === 'bot' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 500,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response. Please try again.';
}
