import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import './Messages.css';

interface Person {
  _id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
}

interface Message {
  _id: string;
  senderId: Person;
  receiverId: Person;
  propertyId?: { _id: string; title: string };
  content: string;
  read: boolean;
  createdAt: string;
}

interface Conversation {
  partner: Person;
  messages: Message[];
  lastMessage: Message;
}

export default function Messages() {
  const user = useAuthStore((state) => state.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const { data } = await api.get('/messages');
      setMessages(data);
    } catch (error) {
      console.error('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  const conversations = useMemo<Conversation[]>(() => {
    const byPartner = new Map<string, Conversation>();
    for (const msg of messages) {
      if (!msg.senderId || !msg.receiverId) continue;
      const partner = msg.senderId._id === user?.id ? msg.receiverId : msg.senderId;
      const existing = byPartner.get(partner._id);
      if (existing) {
        existing.messages.push(msg);
      } else {
        byPartner.set(partner._id, { partner, messages: [msg], lastMessage: msg });
      }
    }
    const list = Array.from(byPartner.values());
    for (const convo of list) {
      // API returns newest first; threads read oldest → newest
      convo.messages.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      convo.lastMessage = convo.messages[convo.messages.length - 1];
    }
    list.sort(
      (a, b) =>
        new Date(b.lastMessage.createdAt).getTime() -
        new Date(a.lastMessage.createdAt).getTime()
    );
    return list;
  }, [messages, user?.id]);

  const selected = conversations.find((c) => c.partner._id === selectedId) || null;

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !selected) return;

    setSending(true);
    try {
      await api.post('/messages', {
        receiverId: selected.partner._id,
        content: reply.trim()
      });
      setReply('');
      await fetchMessages();
    } catch (error) {
      console.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="messages-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-page">
      <div className="messages-header">
        <h1>Messages</h1>
        <p>Your conversations with {user?.userType === 'landlord' ? 'renters' : 'landlords'}</p>
      </div>

      {conversations.length === 0 ? (
        <div className="empty-state">
          <h3>No messages yet</h3>
          <p>
            {user?.userType === 'landlord'
              ? 'Browse renter profiles and reach out to someone who fits your property.'
              : 'Find a property you love and message the landlord to get started.'}
          </p>
          <Link
            to={user?.userType === 'landlord' ? '/renters' : '/properties'}
            className="btn-primary"
          >
            {user?.userType === 'landlord' ? 'Browse renters' : 'Browse properties'}
          </Link>
        </div>
      ) : (
        <div className="messages-layout">
          <aside className="conversation-list">
            {conversations.map((convo) => (
              <button
                key={convo.partner._id}
                className={`conversation-item ${
                  selectedId === convo.partner._id ? 'selected' : ''
                }`}
                onClick={() => setSelectedId(convo.partner._id)}
              >
                <div className="conversation-avatar">
                  {convo.partner.avatar ? (
                    <img src={convo.partner.avatar} alt="" />
                  ) : (
                    <span>
                      {convo.partner.firstName[0]}
                      {convo.partner.lastName[0]}
                    </span>
                  )}
                </div>
                <div className="conversation-meta">
                  <div className="conversation-top">
                    <span className="conversation-name">
                      {convo.partner.firstName} {convo.partner.lastName}
                    </span>
                    <span className="conversation-date">
                      {new Date(convo.lastMessage.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="conversation-snippet">
                    {convo.lastMessage.senderId._id === user?.id ? 'You: ' : ''}
                    {convo.lastMessage.content}
                  </p>
                </div>
              </button>
            ))}
          </aside>

          <section className="thread-panel">
            {selected ? (
              <>
                <div className="thread-header">
                  <h2>
                    {selected.partner.firstName} {selected.partner.lastName}
                  </h2>
                </div>
                <div className="thread-messages">
                  {selected.messages.map((msg) => {
                    const mine = msg.senderId._id === user?.id;
                    return (
                      <div key={msg._id} className={`bubble-row ${mine ? 'mine' : ''}`}>
                        <div className="bubble">
                          {msg.propertyId && (
                            <Link
                              to={`/properties/${msg.propertyId._id}`}
                              className="bubble-property"
                            >
                              {msg.propertyId.title}
                            </Link>
                          )}
                          <p>{msg.content}</p>
                          <span className="bubble-time">
                            {new Date(msg.createdAt).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <form className="reply-form" onSubmit={sendReply}>
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder={`Reply to ${selected.partner.firstName}…`}
                    rows={2}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={sending || !reply.trim()}
                  >
                    {sending ? 'Sending…' : 'Send'}
                  </button>
                </form>
              </>
            ) : (
              <div className="thread-placeholder">
                <p>Select a conversation to read and reply</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
