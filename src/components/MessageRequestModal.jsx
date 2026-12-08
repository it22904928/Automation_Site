import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function MessageRequestModal({ professional, onClose }) {
  const { sendMessageRequest } = useApp();
  const [purpose, setPurpose] = useState('service');
  const [message, setMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (professional) {
      setPurpose(professional.category === 'Friend' ? 'friendship' : 'service');
      setMessage('');
      setStatusMessage('');
      setError('');
    }
  }, [professional]);

  if (!professional) return null;

  const serviceLabel = `${professional.category} > ${professional.subCategory}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!message.trim()) {
      setError('Please enter a message before sending.');
      return;
    }
    sendMessageRequest({
      professional,
      purpose,
      service: serviceLabel,
      message: message.trim()
    });
    setStatusMessage('Sent for approval.');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-label="Request contact">
        <div className="cluster-between">
          <h3>Send message request to {professional.displayName}</h3>
          <button
            type="button"
            className="btn sm"
            aria-label="Close request contact modal"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Purpose</label>
            <select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
              <option value="service">Hire for service</option>
              <option value="friendship">Friendship / Connect</option>
              <option value="consultation">Consultation</option>
            </select>
          </div>

          <div className="field">
            <label>Service</label>
            <input type="text" value={serviceLabel} readOnly />
          </div>

          <div className="field">
            <label>Message</label>
            <textarea
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
              placeholder="Introduce yourself and describe what you need..."
            />
          </div>

          {error && <div className="error-text">{error}</div>}
          {statusMessage && (
            <div className="muted" style={{ color: '#15803d', fontWeight: 600 }}>
              {statusMessage}
            </div>
          )}

          <div className="cluster" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              Send message
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
