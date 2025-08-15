// App.js
import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar/Sidebar";
import Main from "./components/Main/Main";
import "./App.css";

const App = () => {
  const [chats, setChats] = useState([]); // [{id, title, conversation: []}]
  const [currentChatId, setCurrentChatId] = useState(null);
  const [extended, setExtended] = useState(true);

  useEffect(() => {
    if (chats.length === 0) {
      handleNewChat();
    }
  }, []);

  const handleNewChat = () => {
    const newId = Date.now();
    setChats((prev) => [
      ...prev,
      { id: newId, title: "New Chat", conversation: [] },
    ]);
    setCurrentChatId(newId);
  };

  const updateChat = (id, newConversation, newTitle = null) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === id
          ? {
              ...chat,
              conversation: newConversation,
              title: newTitle || chat.title,
            }
          : chat
      )
    );
  };

  const currentConversation =
    chats.find((c) => c.id === currentChatId)?.conversation || [];

  return (
    <div className="app">
      <Sidebar
        extended={extended}
        setExtended={setExtended}
        chats={chats}
        currentChatId={currentChatId}
        setCurrentChatId={setCurrentChatId}
        handleNewChat={handleNewChat}
      />
      <Main
        conversation={currentConversation}
        updateConversation={(newConv, newTitle) =>
          updateChat(currentChatId, newConv, newTitle)
        }
      />
    </div>
  );
};

export default App;
