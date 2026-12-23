const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";
const API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY), model: MODEL });
});

app.post("/api/speech", rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: "draft-8", legacyHeaders: false }), async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "O servidor ainda não tem a chave Gemini configurada." });

  const { text, voice = "Kore", style = "natural, clear and conversational", language = "Portuguese (Portugal)" } = req.body || {};
  if (typeof text !== "string" || !text.trim()) return res.status(400).json({ error: "Escreve o texto que queres transformar em voz." });
  if (text.length > 8000) return res.status(400).json({ error: "O texto deve ter no máximo 8.000 caracteres por geração." });

  const allowedVoices = new Set(["Zephyr","Puck","Charon","Kore","Fenrir","Leda","Orus","Aoede","Callirrhoe","Autonoe","Enceladus","Iapetus","Umbriel","Algieba","Despina","Erinome","Algenib","Rasalgethi","Laomedeia","Achernar","Alnilam","Schedar","Gacrux","Pulcherrima","Achird","Zubenelgenubi","Vindemiatrix","Sadachbia","Sadaltager","Sulafat"]);
  if (!allowedVoices.has(voice)) return res.status(400).json({ error: "Voz não reconhecida." });

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        model: MODEL,
        input: [{
          type: "user_input",
          content: [{
            type: "text",
            text: text.trim(),
            annotations: [{
              type: "speech_metadata",
              style: `${style}. Speak naturally in ${language}.`
            }]
          }]
        }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice }] }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "O Google Gemini não conseguiu gerar o áudio.";
      return res.status(response.status).json({ error: message });
    }

    const audio = (data?.steps || [])
      .filter(step => step.type === "model_output")
      .flatMap(step => step.content || [])
      .find(part => part.type === "audio" && part.data);

    if (!audio?.data) return res.status(502).json({ error: "A resposta do Gemini não continha áudio. Tenta novamente com um texto mais curto." });

    res.json({ audioBase64: audio.data, mimeType: audio.mime_type || "audio/wav", model: MODEL });
  } catch (error) {
    console.error("TTS request failed:", error.message);
    res.status(500).json({ error: "Não foi possível contactar o serviço de voz. Tenta novamente." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`Google AI Voice Generator running on port ${PORT}`));
