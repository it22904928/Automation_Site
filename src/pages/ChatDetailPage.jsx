import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ChatDetailPage() {
  const { id } = useParams();
  const { currentUser, chats, sendChatMessage } = useApp();
  const [draft, setDraft] = useState('');

  if (!currentUser) {
    return (
      <div className="card auth-card stack">
        <h2 className="h2">Sign in required</h2>
        <p className="muted">Please sign in to open this conversation.</p>
        <div>
          <Link to="/signin" className="btn primary">
            Go to Sign in
          </Link>
        </div>
      </div>
    );
  }

  const chat = chats.find((c) => c.id === id);
  const peerNumber = chat?.peerUserId || id?.replace(/\D/g, '') || '1';

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !chat) return;
    sendChatMessage(chat.id, draft);
    setDraft('');
  };

  return (
    <div className="stack" style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="cluster-between">
        <Link to="/chats" className="btn sm">
          ← Back to My Chats
        </Link>
      </div>

      <div className="card stack">
        <div>
          <h2 className="h2">Chat with User #{peerNumber}</h2>
          {chat && (
            <div className="muted" style={{ marginTop: '0.2rem' }}>
              {chat.peerName} · {chat.peerSubtitle}
            </div>
          )}
        </div>

        <div className="chat-messages">
          {!chat || chat.messages.length === 0 ? (
            <div className="muted">No messages yet. Say hello!</div>
          ) : (
            chat.messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble ${msg.sender}`}>
                <div>{msg.text}</div>
                <div className="chat-time">{msg.timestamp}</div>
              </div>
            ))
          )}
        </div>

        <form className="cluster" onSubmit={handleSend}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message..."
            style={{
              flex: 1,
              padding: '0.62rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              fontFamily: 'inherit'
            }}
          />
          <button type="submit" className="btn primary" disabled={!chat || !draft.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
