/* =====================================================
   COGNYTH SUPER AI — FRONTEND CORE (FINAL)
===================================================== */

const VERCEL_API = "https://YOUR-PROJECT.vercel.app";

/* ===============================
   DOM
================================ */
const chatBox = document.getElementById("chat-box");
const chatInner = document.querySelector(".chat-content-inner");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const chatList = document.getElementById("chat-list");
const newChatBtn = document.getElementById("new-chat-btn");
const leftMenu = document.querySelector(".left-menu");
const themeBtn = document.getElementById("theme-toggle");

/* ===============================
   STATE
================================ */
let chats = [];
let activeChatId = null;
let isTyping = false;
let stopTyping = false;

/* ===============================
   HELPERS
================================ */
const uuid = () => crypto.randomUUID();

function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}

function stripHTML(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.textContent || "";
}

/* ===============================
   MESSAGE
================================ */
function createMessage(html, role) {
  const msg = document.createElement("div");
  msg.className = `message ${role}-msg`;
  msg.innerHTML = `<p></p>`;
  chatInner.appendChild(msg);
  scrollToBottom();

  const chat = chats.find(c => c.id === activeChatId);
  chat?.messages.push({ role, html });

  return msg.querySelector("p");
}

/* ===============================
   TYPING STATE
================================ */
function setTyping(active) {
  isTyping = active;
  stopTyping = false;
  sendBtn.textContent = active ? "■" : "⬆";
  sendBtn.classList.toggle("loading", active);
}

/* ===============================
   SEND
================================ */
sendBtn.onclick = () => {
  if (isTyping) {
    stopTyping = true;
    setTyping(false);
    return;
  }
  sendMessage();
};

function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  userInput.value = "";
  createMessage(text, "user").textContent = text;
  routeAI(text);
}

/* ===============================
   MEMORY
================================ */
function getContext(limit = 8) {
  const chat = chats.find(c => c.id === activeChatId);
  if (!chat) return "";
  return chat.messages
    .slice(-limit)
    .map(m => `${m.role.toUpperCase()}: ${stripHTML(m.html)}`)
    .join("\n");
}

/* ===============================
   AI ROUTER (VERCEL)
================================ */
async function routeAI(input) {
  setTyping(true);
  const aiMsg = createMessage("", "ai");

  const res = await fetch(`${VERCEL_API}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: input,
      context: getContext()
    })
  });

  const data = await res.json();
  const text = String(data?.content || "");

  if (!text) {
    aiMsg.textContent = "⚠️ No response from AI.";
    setTyping(false);
    return;
  }

  let i = 0;
  const interval = setInterval(() => {
    if (stopTyping || i >= text.length) {
      aiMsg.textContent = text;
      clearInterval(interval);
      setTyping(false);
      return;
    }
    aiMsg.textContent += text[i++];
  }, 15);
}

/* ===============================
   VOICE MODE (USES VERCEL)
================================ */
async function startVoiceMode(transcript) {
  const res = await fetch(`${VERCEL_API}/api/voice`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      transcript,
      context: getContext()
    })
  });

  const data = await res.json();
  speak(data.reply);
}

/* ===============================
   VOICE OUTPUT
================================ */
function speak(text) {
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

/* ===============================
   INIT
================================ */
addConversation();

function addConversation(title = "New Chat") {
  const id = uuid();
  chats.push({ id, title, messages: [] });
  activeChatId = id;
}
