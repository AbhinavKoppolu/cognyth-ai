export default async function handler(req, res) {
    if (req.method !== "POST") {
      return res.status(405).json({ reply: "Method not allowed" });
    }
  
    try {
      const { transcript, context = "" } = req.body;
  
      if (!transcript) {
        return res.status(400).json({ reply: "No transcript provided" });
      }
  
      const r = await fetch(`${req.headers.origin}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: transcript,
          context,
          mode: "auto"
        })
      });
  
      const data = await r.json();
  
      return res.json({
        reply: data?.content || "I couldn’t respond."
      });
  
    } catch (err) {
      console.error("VOICE API ERROR:", err);
      return res.status(500).json({
        reply: "Voice system failed."
      });
    }
  }
  