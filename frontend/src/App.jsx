
import { useState, useEffect, useRef } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/v1/assistant/chat";
const STORAGE_KEY = "qwen-ai-chats";

function createChat() {
  return {
    id: Date.now().toString(),
    title: "New Chat",
    messages: [
      {
        role: "assistant",
        content: "Hello! 👋 I'm your AI assistant. What would you like to explore today?"
      }
    ]
  };
}

function loadSavedChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.chats?.length) return saved;
  } catch (error) {
    console.error("Could not load saved chats:", error);
  }

  const chat = createChat();

  return {
    chats: [chat],
    activeChatId: chat.id
  };
}

function App() {
  const [chatState, setChatState] = useState(loadSavedChats);
  const [input, setInput] = useState("");
  const [loadingChatId, setLoadingChatId] = useState(null);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  const { chats, activeChatId } = chatState;

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  const isLoading = loadingChatId === activeChatId;

  // Save chats automatically in browser
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chatState));
  }, [chatState]);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [activeChat?.messages, isLoading]);

  // Create new conversation
  const handleNewChat = () => {
    const newChat = createChat();

    setChatState((previous) => ({
      chats: [newChat, ...previous.chats],
      activeChatId: newChat.id
    }));

    setInput("");
    setError("");
  };

  // Switch conversation
  const handleSelectChat = (chatId) => {
    setChatState((previous) => ({
      ...previous,
      activeChatId: chatId
    }));

    setInput("");
    setError("");
  };

  // Delete conversation
  const handleDeleteChat = (chatId) => {
    const remainingChats = chats.filter(
      (chat) => chat.id !== chatId
    );

    if (remainingChats.length === 0) {
      const newChat = createChat();

      setChatState({
        chats: [newChat],
        activeChatId: newChat.id
      });

      return;
    }

    setChatState({
      chats: remainingChats,
      activeChatId:
        activeChatId === chatId
          ? remainingChats[0].id
          : activeChatId
    });
  };

  // Send message to FastAPI
  const handleSend = async (event) => {
    event.preventDefault();

    const userMessage = input.trim();

    if (!userMessage || isLoading || !activeChat) return;

    const chatId = activeChat.id;

    setChatState((previous) => ({
      ...previous,
      chats: previous.chats.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title:
                chat.title === "New Chat"
                  ? userMessage.slice(0, 32)
                  : chat.title,
              messages: [
                ...chat.messages,
                {
                  role: "user",
                  content: userMessage
                }
              ]
            }
          : chat
      )
    }));

    setInput("");
    setError("");
    setLoadingChatId(chatId);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate response."
        );
      }

      const aiResponse = data.response;

      if (typeof aiResponse !== "string") {
        throw new Error("Unexpected response from AI service.");
      }

      setChatState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [
                  ...chat.messages,
                  {
                    role: "assistant",
                    content: aiResponse
                  }
                ]
              }
            : chat
        )
      }));

    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingChatId(null);
    }
  };

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>Qwen AI</h2>
            <span>Personal AI Assistant</span>
          </div>
        </div>

        <button
          className="new-chat-btn"
          onClick={handleNewChat}
        >
          <span>＋</span> New Chat
        </button>

        <div className="history-section">
          <p className="section-title">YOUR CONVERSATIONS</p>

          <div className="history-list">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`history-item ${
                  activeChatId === chat.id ? "active" : ""
                }`}
              >
                <button
                  className="history-title"
                  onClick={() => handleSelectChat(chat.id)}
                >
                  <span>◷</span>
                  <span>{chat.title}</span>
                </button>

                <button
                  className="delete-btn"
                  title="Delete chat"
                  onClick={() => handleDeleteChat(chat.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="online-dot"></div>
          <div>
            <strong>Qwen3 1.7B</strong>
            <small>Local AI Model</small>
          </div>
        </div>

      </aside>

      {/* Main Chat */}
      <main className="chat-area">

        <header className="chat-header">
          <div>
            <h3>AI Assistant</h3>
            <span>Ask anything. Learn everything.</span>
          </div>

          <div className="model-badge">
            <span className="online-dot"></span>
            Qwen3
          </div>
        </header>

        {/* Messages */}
        <section className="messages-container">

          <div className="messages-list">

            {activeChat?.messages.map((message, index) => (
              <div
                key={index}
                className={`message-row ${message.role}`}
              >
                <div className={`message-avatar ${message.role}`}>
                  {message.role === "user" ? "U" : "✦"}
                </div>

                <div className="message-content">
                  <strong>
                    {message.role === "user"
                      ? "You"
                      : "Qwen AI"}
                  </strong>

                  <p>{message.content}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="message-row assistant">
                <div className="message-avatar assistant">✦</div>

                <div className="message-content">
                  <strong>Qwen AI</strong>
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

        </section>

        {error && (
          <div className="error-message">
            ⚠ {error}
          </div>
        )}

        {/* Message Input */}
        <div className="input-section">

          <form
            className="input-container"
            onSubmit={handleSend}
          >
            <textarea
              placeholder="Message Qwen AI..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  handleSend(event);
                }
              }}
              disabled={isLoading}
              rows={1}
            />

            <button
              type="submit"
              className="send-btn"
              disabled={!input.trim() || isLoading}
            >
              ↑
            </button>
          </form>

          <p className="input-note">
            Qwen AI can make mistakes. Verify important information.
          </p>

        </div>

      </main>
    </div>
  );
}

export default App;
