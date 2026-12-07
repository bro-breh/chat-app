import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const user_list = ["Alan", "Bob", "Carol", "Dean", "Elin"];

const emojis = [
  "😀", "😂", "😍", "😊",
  "😭", "🔥", "👍", "❤️",
  "🎉", "🚀", "👏", "😎",
  "🥳", "🤔", "🙏", "💯"
];

const colors = [
  "#E58B98",
  "#C7DB65",
  "#85B8E8",
  "#B49ADB",
  "#E5B46E"
];
const socket = io("http://localhost:3001");

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMentionList, setShowMentionList] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");

  
  const handleMessageChange = (value) => {
    setMessage(value);

    
    const lastAtIndex = value.lastIndexOf("@");

    if (lastAtIndex !== -1) {
      const textAfterAt = value.slice(lastAtIndex + 1);

     
      if (!textAfterAt.includes(" ")) {
        setMentionQuery(textAfterAt);
        setShowMentionList(true);
        return;
      }
    }

    setShowMentionList(false);
  };

  
  const selectMention = (username) => {
    const lastAtIndex = message.lastIndexOf("@");

    const updatedMessage =
      message.slice(0, lastAtIndex) + "@" + username + " ";

    setMessage(updatedMessage);
    setShowMentionList(false);
  };

  
  const openMentions = () => {
    setMessage((previous) => {
      const updatedMessage = previous + "@";
      setMentionQuery("");
      return updatedMessage;
    });

    setShowMentionList(true);
    setShowEmojiPicker(false);
  };

  
  const sendMessage = () => {
    if (message.trim() === "") return;

    const randomIndex = Math.floor(Math.random() * user_list.length);
    const randomUser = user_list[randomIndex];

    const newMessage = {
      id: Date.now(),
      username: randomUser,
      text: message,
      likes: 0,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    socket.emit("send_message", newMessage);

    setMessage("");
    setShowEmojiPicker(false);
    setShowMentionList(false);
  };

  
  const likeMessage = (id) => {
    setMessages((previousMessages) =>
      previousMessages.map((msg) =>
        msg.id === id
          ? { ...msg, likes: msg.likes + 1 }
          : msg
      )
    );
  };

  
  const addEmoji = (emoji) => {
    setMessage((previous) => previous + emoji);
    setShowEmojiPicker(false);
  };

  
  const getAvatarColor = (username) => {
    const index = user_list.indexOf(username);
    return colors[index >= 0 ? index : 0];
  };

  
  const getInitials = (username) => {
    return username[0].toUpperCase();
  };

  
  const filteredUsers = user_list.filter((username) =>
    username.toLowerCase().startsWith(mentionQuery.toLowerCase())
  );

  useEffect(() => {

  socket.on("receive_message", (data) => {

    setMessages((previousMessages) => [
      ...previousMessages,
      data
    ]);

  });

  return () => {
    socket.off("receive_message");
  };

}, []);

  return (
    <div className="chat-app">
      <div className="chat-container">

        {/* HEADER */}
        <header className="chat-header">
          <h1>Team Chat</h1>
          <p>Connect and chat with your team</p>
        </header>

        {/* MESSAGES */}
        <section className="messages-area">
          {messages.length === 0 ? (
            <div className="empty-chat">
              <h3>No messages yet.</h3>
              <p>Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div className="message-row" key={msg.id}>
                <div
                  className="message-avatar"
                  style={{
                    backgroundColor: getAvatarColor(msg.username)
                  }}
                >
                  {getInitials(msg.username)}
                </div>

                <div className="message-content">
                  <div className="message-meta">
                    <h4>{msg.username}</h4>
                    <span>{msg.time}</span>
                  </div>

                  <div className="message-bubble">
                    {msg.text}
                  </div>

                  <button
                    className="like-button"
                    onClick={() => likeMessage(msg.id)}
                  >
                    👍 {msg.likes}
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* MESSAGE INPUT */}
        <footer className="chat-input-area">
          <div className="input-wrapper">

            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => handleMessageChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (showMentionList && filteredUsers.length > 0) {
                    e.preventDefault();
                    selectMention(filteredUsers[0]);
                  } else {
                    sendMessage();
                  }
                }

                if (e.key === "Escape") {
                  setShowMentionList(false);
                  setShowEmojiPicker(false);
                }
              }}
            />

            {/* MENTION BUTTON */}
            <button
              className="mention-button"
              onClick={openMentions}
              title="Mention a user"
            >
              @
            </button>

            {/* EMOJI BUTTON */}
            <button
              className="emoji-button"
              onClick={() => {
                setShowEmojiPicker(!showEmojiPicker);
                setShowMentionList(false);
              }}
              title="Add emoji"
            >
              ☺
            </button>

            {/* MENTION SUGGESTIONS */}
            {showMentionList && (
              <div className="mention-picker">
                <p className="picker-heading">Mention someone</p>

                {filteredUsers.length > 0 ? (
                  filteredUsers.map((username) => (
                    <button
                      key={username}
                      className="mention-option"
                      onClick={() => selectMention(username)}
                    >
                      <span
                        className="mention-avatar"
                        style={{
                          backgroundColor: getAvatarColor(username)
                        }}
                      >
                        {getInitials(username)}
                      </span>

                      <span>{username}</span>
                    </button>
                  ))
                ) : (
                  <p className="no-users">No users found</p>
                )}
              </div>
            )}

            {/* EMOJI PICKER */}
            {showEmojiPicker && (
              <div className="emoji-picker">
                {emojis.map((emoji, index) => (
                  <button
                    key={index}
                    onClick={() => addEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

          </div>

          <button
            className="send-button"
            onClick={sendMessage}
          >
            Send
          </button>
        </footer>

      </div>
    </div>
  );
}

export default App;
