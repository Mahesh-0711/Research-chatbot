import React, { useState, useEffect, useRef } from "react";

const BACKEND_URL = "http://127.0.0.1:5000";

function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isTyping]);

  useEffect(() => {
    if (chatOpen && chatHistory.length === 0) {
      setChatHistory([
        {
          sender: "bot",
          text: "👋 Hello! I’m your Research Assistant. How can I assist you with journals, patents, or academic papers today?",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    }
  }, [chatOpen]);

  const fetchChatHistory = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/history`);
      const data = await res.json();
      if (data.history) {
        setHistoryData(data.history.reverse()); // latest first
        setShowHistory(true);
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMsg = {
      sender: "user",
      text: message,
      time: new Date().toLocaleTimeString(),
    };
    setChatHistory((prev) => [...prev, userMsg]);
    setMessage("");
    setIsTyping(true);

    try {
      const response = await fetch(`${BACKEND_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: message }),
      });

      const data = await response.json();
      setIsTyping(false);

      if (response.ok && data.response) {
        const summarized =
          data.response.length > 250
            ? data.response.split(". ").slice(0, 3).join(". ") + "..."
            : data.response;

        const botMsg = {
          sender: "bot",
          text: summarized,
          time: new Date().toLocaleTimeString(),
        };
        setChatHistory((prev) => [...prev, botMsg]);
      } else {
        setChatHistory((prev) => [
          ...prev,
          {
            sender: "bot",
            text:
              data.error ||
              "⚠️ I can only discuss topics related to research papers, journals, or patents.",
            time: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } catch (error) {
      setIsTyping(false);
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "❌ Cannot reach server. Please ensure the backend is running.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    }
  };

  const handleHistoryClick = (item) => {
    // Load selected chat into chat window
    setChatOpen(true);
    setShowHistory(false);
    setChatHistory([
      { sender: "user", text: item.user, time: item.time },
      { sender: "bot", text: item.bot, time: item.time },
    ]);
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        background: "linear-gradient(135deg, #1a202c, #2d3748)",
        color: "#fff",
        fontFamily: "Poppins, sans-serif",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {!chatOpen && (
        <div style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "2.8rem", fontWeight: "700", marginBottom: "10px" }}>
            🧠 HELLO! HOW CAN I ASSIST YOU TODAY?
          </h1>
          <p style={{ fontSize: "1.2rem", color: "#A0AEC0" }}>
            Your AI Research Assistant for journals, patents, and publications.
          </p>
        </div>
      )}

      {!chatOpen && (
        <div
          style={{
            position: "absolute",
            bottom: "40px",
            right: "40px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <button
            onClick={() => setChatOpen(true)}
            style={{
              backgroundColor: "#4FD1C5",
              color: "#1A202C",
              borderRadius: "50px",
              padding: "14px 25px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              cursor: "pointer",
              fontWeight: "600",
              border: "none",
            }}
          >
            💬 Chat with Research Bot
          </button>

          <button
            onClick={fetchChatHistory}
            style={{
              backgroundColor: "#63B3ED",
              color: "#1A202C",
              borderRadius: "50px",
              padding: "12px 20px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              cursor: "pointer",
              fontWeight: "600",
              border: "none",
            }}
          >
            🕘 Chat History
          </button>
        </div>
      )}

      {showHistory && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "550px",
            height: "600px",
            backgroundColor: "#2D3748",
            borderRadius: "20px",
            boxShadow: "0 6px 25px rgba(0,0,0,0.5)",
            padding: "20px",
            overflowY: "auto",
          }}
        >
          <h2 style={{ color: "#4FD1C5", textAlign: "center" }}>🕘 Chat History</h2>
          <button
            onClick={() => setShowHistory(false)}
            style={{
              background: "none",
              border: "none",
              color: "#E53E3E",
              fontSize: "0.9rem",
              cursor: "pointer",
              position: "absolute",
              top: "20px",
              right: "25px",
            }}
          >
            ❌ Close
          </button>

          {historyData.length === 0 ? (
            <p style={{ textAlign: "center", color: "#A0AEC0", marginTop: "20px" }}>
              No previous chats found.
            </p>
          ) : (
            historyData.map((item, index) => (
              <div
                key={index}
                onClick={() => handleHistoryClick(item)}
                style={{
                  background: "#1A202C",
                  padding: "12px",
                  borderRadius: "10px",
                  marginBottom: "10px",
                  cursor: "pointer",
                  transition: "0.3s",
                }}
              >
                <p style={{ margin: 0, color: "#63B3ED" }}>
                  <strong>{item.user}</strong>
                </p>
                <p style={{ margin: "5px 0", color: "#A0AEC0", fontSize: "0.85rem" }}>
                  {item.time}
                </p>
                <p style={{ margin: 0, color: "#68D391", fontSize: "0.9rem" }}>
                  {item.bot.slice(0, 80)}...
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Chat Window */}
      {chatOpen && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "500px",
            height: "600px",
            backgroundColor: "#2D3748",
            borderRadius: "20px",
            boxShadow: "0 6px 25px rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              backgroundColor: "#4FD1C5",
              color: "#1a202c",
              padding: "12px",
              textAlign: "center",
              fontWeight: "700",
              fontSize: "1.2rem",
            }}
          >
            🤖 Research Bot
          </div>

          <div
            style={{
              flex: 1,
              padding: "15px",
              overflowY: "auto",
              backgroundColor: "#1A202C",
            }}
          >
            {chatHistory.map((msg, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent:
                    msg.sender === "user" ? "flex-end" : "flex-start",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    backgroundColor:
                      msg.sender === "user" ? "#63B3ED" : "#2C5282",
                    color: msg.sender === "user" ? "#1A202C" : "#E2E8F0",
                    padding: "10px 14px",
                    borderRadius: "15px",
                    maxWidth: "80%",
                    wordWrap: "break-word",
                  }}
                >
                  {msg.text}
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#CBD5E0",
                      textAlign: "right",
                      marginTop: "4px",
                    }}
                  >
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div style={{ color: "#A0AEC0", fontStyle: "italic" }}>
                Research Bot is typing...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px",
              background: "#2D3748",
              borderTop: "1px solid #4A5568",
            }}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about journals or patents..."
              style={{
                flex: 1,
                border: "none",
                borderRadius: "10px",
                padding: "10px",
                outline: "none",
                fontSize: "1rem",
                color: "#000",
                backgroundColor: "#E2E8F0",
              }}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={sendMessage}
              style={{
                backgroundColor: "#63B3ED",
                border: "none",
                borderRadius: "10px",
                padding: "10px 14px",
                marginLeft: "8px",
                cursor: "pointer",
                color: "#1A202C",
                fontWeight: "600",
              }}
            >
              ➤
            </button>
          </div>

          <button
            onClick={() => setChatOpen(false)}
            style={{
              background: "none",
              border: "none",
              color: "#A0AEC0",
              fontSize: "0.9rem",
              margin: "8px",
              cursor: "pointer",
            }}
          >
            ❌ Close
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
