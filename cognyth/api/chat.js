export default async function handler(req, res) {
    if (req.method !== "POST") {
      return res.status(405).json({ success: false, content: "Method not allowed" });
    }
  
    const { message, context } = req.body;
  
    if (!message) {
      return res.status(400).json({ success: false, content: "No message provided" });
    }
  
    try {
      // 🔒 Example: OpenAI (you can swap later)
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are Cognyth SuperAI." },
            { role: "user", content: context + "\n\n" + message }
          ]
        })
      });
  
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response";
  
      res.status(200).json({
        success: true,
        content: reply
      });
  
    } catch (err) {
      res.status(500).json({
        success: false,
        content: "Server error",
        error: String(err)
      });
    }
  }
  