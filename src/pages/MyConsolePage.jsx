import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function MyConsolePage() {
  const {
    currentUser,
    incomingRequests,
    sentRequests,
    approveIncomingRequest,
    rejectIncomingRequest
  } = useApp();

  if (!currentUser) {
    return (
      <div className="card auth-card stack">
        <h2 className="h2">Sign in required</h2>
        <p className="muted">Please sign in to manage incoming and sent requests in My Console.</p>
        <div>
          <Link to="/signin" className="btn primary">
            Go to Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: '1.5rem' }}>
      <div>
        <h1 className="h2">My Console</h1>
        <p className="muted" style={{ margin: '0.25rem 0 0' }}>
          Review incoming contact requests and track requests you have sent.
        </p>
      </div>

      {/* Incoming Requests Card - exact class 'card' and table class 'table' */}
      <div className="card">
        <div className="cluster" style={{ marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Incoming Requests</h2>
          <span className="chip">{incomingRequests.length}</span>
        </div>

        {incomingRequests.length === 0 ? (
          <div className="muted">No incoming requests yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Seeker</th>
                  <th>Purpose</th>
                  <th>Message</th>
                  <th>Status / Action</th>
                </tr>
              </thead>
              <tbody>
                {incomingRequests.map((req) => (
                  <tr key={req.id}>
                    <td>{req.date}</td>
                    <td>{req.seekerName}</td>
                    <td>{req.purpose}</td>
                    <td>{req.message}</td>
                    <td>
                      <div className="cluster" style={{ gap: '0.45rem' }}>
                        <span className={`chip ${req.status}`}>{req.status}</span>
                        {req.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn sm primary"
                              onClick={() => approveIncomingRequest(req.id)}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn sm danger"
                              onClick={() => rejectIncomingRequest(req.id)}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {req.status === 'approved' && req.chatId && (
                          <Link to={`/chat/${req.chatId}`} className="btn sm">
                            Chat
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sent Requests Card */}
      <div className="card">
        <div className="cluster" style={{ marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Sent Requests</h2>
          <span className="chip">{sentRequests.length}</span>
        </div>

        {sentRequests.length === 0 ? (
          <div className="muted">No sent requests yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Professional</th>
                  <th>Purpose</th>
                  <th>Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sentRequests.map((req) => (
                  <tr key={req.id}>
                    <td>{req.date}</td>
                    <td>{req.recipientName}</td>
                    <td>{req.purpose}</td>
                    <td>{req.message}</td>
                    <td>
                      <div className="cluster" style={{ gap: '0.45rem' }}>
                        <span className={`chip ${req.status}`}>{req.status}</span>
                        {req.status === 'approved' && req.chatId && (
                          <Link to={`/chat/${req.chatId}`} className="btn sm">
                            Chat
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
