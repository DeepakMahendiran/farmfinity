import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function Chat() {
  const { user } = useAuth();
  const location = useLocation();
  
  // Recipient details passed from Product Details details button click
  const [recipientId, setRecipientId] = useState(location.state?.recipientId || '');
  const [recipientName, setRecipientName] = useState(location.state?.recipientName || 'Select User');
  
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatUsers, setChatUsers] = useState([]);

  // Fetch users list to chat with
  const fetchChatUsers = async () => {
    if (!user) return;
    try {
      // Fetch active contacts (users chatted with)
      const resActive = await axios.get('/chat/active-contacts');
      const activeContacts = resActive.data;

      // Fetch all contacts of opposite role to start new conversations
      let allRoleContacts = [];
      if (user.role === 'ROLE_CONSUMER') {
        const resAll = await axios.get('/users/role/FARMER');
        allRoleContacts = resAll.data;
      } else {
        const resAll = await axios.get('/users/role/CONSUMER');
        allRoleContacts = resAll.data;
      }

      // Combine lists: active contacts first, followed by others
      const activeIds = new Set(activeContacts.map(c => c.id));
      const otherContacts = allRoleContacts.filter(c => !activeIds.has(c.id));
      const combinedContacts = [...activeContacts, ...otherContacts];

      setChatUsers(combinedContacts);

      // Auto-select latest active contact if no recipient is currently set
      if (!recipientId && activeContacts.length > 0) {
        setRecipientId(activeContacts[0].id);
        setRecipientName(activeContacts[0].name);
      }
    } catch (err) {
      console.error("Error fetching chat contacts:", err);
    }
  };

  const fetchChatHistory = async () => {
    if (!recipientId) return;
    try {
      const res = await axios.get(`/chat/${recipientId}`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchChatUsers();
  }, [user]);

  useEffect(() => {
    fetchChatHistory();
    // Poll every 5s for incoming messages
    const interval = setInterval(fetchChatHistory, 5000);
    return () => clearInterval(interval);
  }, [recipientId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !recipientId) return;

    try {
      await axios.post(`/chat?recipientId=${recipientId}&message=${encodeURIComponent(message)}`);
      setMessage('');
      fetchChatHistory();
    } catch (err) {
      console.error(err);
      alert("Failed to send message");
    }
  };

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row g-4">
        {/* Users Sidebar */}
        <div className="col-md-4 col-lg-3">
          <div className="card border-0 shadow-sm p-3 bg-white rounded-4 h-100">
            <h5 className="fw-bold text-success mb-3">Contacts</h5>
            <div className="list-group list-group-flush" style={{ maxHeight: '450px', overflowY: 'auto' }}>
              {chatUsers.map(u => (
                <button 
                  key={u.id}
                  className={`list-group-item list-group-item-action border-0 rounded mb-2 py-2 small fw-semibold ${recipientId === u.id ? 'bg-success text-white' : ''}`}
                  onClick={() => { setRecipientId(u.id); setRecipientName(u.name); }}
                >
                  👤 {u.name}
                  <span className="d-block small text-muted text-truncate" style={{ fontSize: '11px', color: recipientId === u.id ? 'white' : '' }}>
                    {u.phone}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Messaging Area */}
        <div className="col-md-8 col-lg-9">
          <div className="card border-0 shadow-sm bg-white rounded-4 d-flex flex-column h-100" style={{ minHeight: '500px' }}>
            <div className="card-header bg-success text-white py-3">
              <h5 className="fw-bold m-0">Chatting with {recipientName}</h5>
            </div>
            
            <div className="card-body bg-light p-3 d-flex flex-column gap-3" style={{ height: '350px', overflowY: 'auto' }}>
              {recipientId ? (
                messages.length === 0 ? (
                  <div className="text-center text-muted my-auto">No messages exchanged yet. Say hello!</div>
                ) : (
                  messages.map(m => {
                    const isMe = m.sender.id === user.id;
                    return (
                      <div key={m.id} className={`d-flex ${isMe ? 'justify-content-end' : 'justify-content-start'}`}>
                        <div className={`p-2 px-3 rounded shadow-sm small ${isMe ? 'bg-success text-white' : 'bg-white text-dark'}`} style={{ maxWidth: '75%' }}>
                          {m.message}
                          <span className="d-block small text-end mt-1 text-muted" style={{ fontSize: '10px', color: isMe ? 'rgba(255,255,255,0.7)' : '' }}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )
              ) : (
                <div className="text-center text-muted my-auto">Select a contact from the sidebar to start chat logs.</div>
              )}
            </div>

            <div className="card-footer bg-white border-0 p-3">
              <form onSubmit={handleSendMessage} className="d-flex gap-2">
                <input 
                  type="text" 
                  className="form-control rounded-pill px-3" 
                  placeholder="Type message here..." 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={!recipientId}
                />
                <button type="submit" className="btn btn-success rounded-pill px-4 fw-bold" disabled={!recipientId}>Send</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
