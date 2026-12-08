import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ChatsPage() {
  const { currentUser, chats } = useApp();

  if (!currentUser) {
    return (
      <div className="card auth-card stack">
        <h2 className="h2">Sign in required</h2>
        <p className="muted">Please sign in to view your chats.</p>
        <div>
          <Link to="/signin" className="btn primary">
            Go to Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ maxWidth: '820px', margin: '0 auto' }}>
      <h2 className="h2">My Chats</h2>
      <p className="muted" style={{ margin: '-0.5rem 0 0.5rem' }}>
        Continue approved conversations with professionals and study buddies.
      </p>

      {chats.length === 0 ? (
        <div className="card muted">No conversations yet. Approve a request or send a message to get started.</div>
      ) : (
        <div className="stack">
          {chats.map((chat) => {
            const lastMessage = chat.messages[chat.messages.length - 1];
            return (
              <Link key={chat.id} to={`/chat/${chat.id}`} className="card chat-card">
                <div className="cluster">
                  <img src={chat.avatarUrl} alt={chat.peerName} className="avatar-md" />
                  <div className="stack-sm">
                    <div className="h3">{chat.peerName}</div>
                    <div className="muted" style={{ fontSize: '0.86rem' }}>
                      {chat.peerSubtitle}
                    </div>
                    {lastMessage && (
                      <div className="muted" style={{ fontSize: '0.88rem' }}>
                        {lastMessage.sender === 'me' ? 'You: ' : ''}
                        {lastMessage.text}
                      </div>
                    )}
                  </div>
                </div>
                <span className="chip">{chat.messages.length} msgs</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
