// Sidebar.js
import React from "react";
import "./Sidebar.css";
import { assets } from "../../assets/assets";

const Sidebar = ({
  extended,
  setExtended,
  chats,
  currentChatId,
  setCurrentChatId,
  handleNewChat,
}) => {
  return (
    <div className={`sidebar ${extended ? "extended" : ""}`}>
      <div className="top">
        <img
          className="menu"
          onClick={() => setExtended(!extended)}
          src={assets.menu_icon}
          alt="Menu"
        />
        <div className="new-chat" onClick={handleNewChat}>
          <img src={assets.plus_icon} alt="Plus" />
          {extended && <p>New Chat</p>}
        </div>
        {extended && (
          <div className="recent">
            <p className="recent-title">Recent</p>
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`recent-entry ${
                  chat.id === currentChatId ? "active" : ""
                }`}
                onClick={() => setCurrentChatId(chat.id)}
              >
                <img src={assets.message_icon} alt="Message" />
                <p>{chat.title}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="bottom">
        <div className="bottom-item recent-entry">
          <img src={assets.question_icon} alt="Question" />
          {extended && <p>Help</p>}
        </div>
        <div className="bottom-item recent-entry">
          <img src={assets.history_icon} alt="History" />
          {extended && <p>Activity</p>}
        </div>
        <div className="bottom-item recent-entry">
          <img src={assets.setting_icon} alt="Settings" />
          {extended && <p>Settings</p>}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
