// Main.js
import React, { useState, useRef, useEffect } from "react";
import "./Main.css";
import { assets } from "../../assets/assets";

const Main = ({ conversation, updateConversation }) => {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const chatContainerRef = useRef(null);
  const API_KEY = "AIzaSyApmj53zC5pXW-rVPo2zNioHR--rgKONic";

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const handleSend = async () => {
    if (!prompt.trim() && !image) return;

    const userParts = [];
    if (prompt.trim()) userParts.push({ text: prompt });
    if (image)
      userParts.push({
        inline_data: { mime_type: image.type, data: image.data },
      });

    const newUserMessage = { role: "user", parts: userParts };
    const newConversation = [...conversation, newUserMessage];

    updateConversation(
      newConversation,
      conversation.length === 0
        ? prompt.slice(0, 30) + (prompt.length > 30 ? "..." : "")
        : null
    );

    setPrompt("");
    setImage(null);

    // Add placeholder for model response
    const placeholderConversation = [
      ...newConversation,
      { role: "model", parts: [{ text: "" }] },
    ];
    updateConversation(placeholderConversation);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?alt=sse&key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: newConversation.map((msg) => ({
              role: msg.role,
              parts: msg.parts.map((p) =>
                p.text ? { text: p.text } : { inline_data: p.inline_data }
              ),
            })),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      const processChunk = async () => {
        const { done, value } = await reader.read();
        if (done) {
          if (aiText.trim() === "") {
            const updatedConversation = [
              ...newConversation,
              { role: "model", parts: [{ text: "No response received." }] },
            ];
            updateConversation(updatedConversation);
          }
          return;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((line) => line.trim() !== "");
        for (let line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.substring(6));
              const partText =
                data.candidates?.[0]?.content?.parts?.[0]?.text || "";
              if (partText) {
                aiText += partText;
                const updatedConversation = [
                  ...newConversation,
                  { role: "model", parts: [{ text: aiText }] },
                ];
                updateConversation(updatedConversation);
                scrollToBottom();
              }
            } catch (e) {
              console.error("Parse error:", e);
            }
          }
        }

        processChunk();
      };

      processChunk();
    } catch (error) {
      console.error("Error:", error);
      const updatedConversation = [
        ...newConversation,
        {
          role: "model",
          parts: [{ text: "Error fetching response: " + error.message }],
        },
      ];
      updateConversation(updatedConversation);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage({
          type: file.type,
          data: reader.result.split(",")[1],
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVoice = () => {
    if (isListening) return;
    const recognition = new (window.SpeechRecognition ||
      window.webkitSpeechRecognition)();
    recognition.lang = "en-US";
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) =>
      setPrompt((prev) => prev + e.results[0][0].transcript);
    recognition.start();
  };

  return (
    <div className="main">
      <div className="nav">
        <p>Gemini</p>
        <img src={assets.user_icon} alt="User" />
      </div>
      <div className="main-container">
        {conversation.length === 0 ? (
          <>
            <div className="greet">
              <p>
                <span>Hello, Engr Hammad.</span>
              </p>
              <p>How can I help you today?</p>
            </div>
            <div className="cards">
              <div className="card">
                <p>Suggest beautiful places to see on an upcoming road trip</p>
                <img src={assets.compass_icon} alt="" />
              </div>
              <div className="card">
                <p>Briefly summarize this concept: urban planning</p>
                <img src={assets.bulb_icon} alt="" />
              </div>
              <div className="card">
                <p>Brainstorm team bonding activities for our work retreat</p>
                <img src={assets.message_icon} alt="" />
              </div>
              <div className="card">
                <p>Improve the readability of the following code</p>
                <img src={assets.code_icon} alt="" />
              </div>
            </div>
          </>
        ) : (
          <div className="result-container" ref={chatContainerRef}>
            <div className="chat-container">
              {conversation.map((msg, index) => (
                <div
                  key={index}
                  className={msg.role === "user" ? "user-msg" : "gemini-msg"}
                >
                  <strong>{msg.role === "user" ? "You" : "Gemini"}:</strong>
                  {msg.parts.map((part, pIndex) => (
                    <div key={pIndex}>
                      {part.text && <p>{part.text}</p>}
                      {part.inline_data && (
                        <img
                          src={`data:${part.inline_data.mime_type};base64,${part.inline_data.data}`}
                          alt="Uploaded image"
                          style={{ maxWidth: "100%", marginTop: "10px" }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="main-bottom">
          <div className="search-box">
            <input
              type="text"
              placeholder="Enter a prompt here"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <div>
              <label htmlFor="image-upload">
                <img
                  src={assets.gallery_icon}
                  alt="Gallery"
                  style={{ cursor: "pointer" }}
                />
              </label>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageUpload}
              />
              <img
                src={assets.mic_icon}
                alt="Mic"
                onClick={handleVoice}
                style={{ cursor: "pointer", opacity: isListening ? 0.5 : 1 }}
              />
              {(prompt || image) && (
                <img
                  src={assets.send_icon}
                  alt="Send"
                  onClick={handleSend}
                  style={{ cursor: "pointer" }}
                />
              )}
            </div>
          </div>
          <p className="bottom-info">
            Gemini may display inaccurate info, including about people, so
            double-check its responses. Your privacy and Gemini Apps
          </p>
        </div>
      </div>
    </div>
  );
};

export default Main;
