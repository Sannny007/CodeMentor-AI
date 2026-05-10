const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const sendBtn = document.getElementById("sendBtn");
const promptInput = document.getElementById("prompt");
const chatBox = document.getElementById("chatBox");

// WARNING: Do not store real API keys in client-side files for public repos.
// Use a backend proxy, environment variable, or secret manager instead.
const API_KEY = "";

menuToggle.addEventListener("click", () => {
  sidebar.classList.toggle("active");
  overlay.classList.toggle("active");
});

overlay.addEventListener("click", () => {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
  }
});

function addMessage(text, className) {
  const message = document.createElement("div");
  message.classList.add("message", className);
  message.innerText = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

function formatErrorMessage(error) {
  if (!error || !error.message) return "No response received.";
  if (error.message.toLowerCase().includes("quota")) {
    return "Daily Gemini API limit exceeded. Try again later or create a new API key.";
  }
  return error.message;
}

async function sendMessage() {
  const userMessage = promptInput.value.trim();
  if (!userMessage) return;

  if (!API_KEY) {
    addMessage(
      "API key not configured. Please add your Gemini API key to script.js.",
      "ai-message"
    );
    return;
  }

  addMessage(userMessage, "user-message");
  promptInput.value = "";
  const loadingMessage = addMessage("Thinking...", "ai-message");

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: userMessage,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    console.log(data);
    loadingMessage.remove();

    if (data?.candidates?.length > 0) {
      const aiResponse = data.candidates[0].content.parts[0].text;
      addMessage(aiResponse, "ai-message");
      return;
    }

    addMessage(formatErrorMessage(data.error), "ai-message");
  } catch (error) {
    loadingMessage.remove();
    addMessage("Error connecting to Gemini API.", "ai-message");
    console.error(error);
  }
}

if (sendBtn) {
  sendBtn.addEventListener("click", sendMessage);
}

if (promptInput) {
  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });
}

