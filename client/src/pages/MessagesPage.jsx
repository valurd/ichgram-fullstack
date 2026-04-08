import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { API_URL, api } from '../services/api';
import { buildRoomId, formatDateTime } from '../utils/formatters';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL;

export default function MessagesPage() {
  const { user, token } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');

  const socketRef = useRef(null);
  const roomRef = useRef('');
  const selectedUserRef = useRef(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  useEffect(() => {
    const loadContacts = async () => {
      setLoadingContacts(true);
      try {
        const data = await api.get(`/api/follows/following/${user._id}`);
        setContacts(data.map((item) => item.following).filter(Boolean));
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoadingContacts(false);
      }
    };

    loadContacts();
  }, [user._id]);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    socket.emit('joinUser', user._id);

    socket.on('receiveMessage', (incomingMessage) => {
      const target = selectedUserRef.current;
      if (!target) return;

      const belongsToOpenDialog =
        (incomingMessage.sender?._id === user._id &&
          incomingMessage.receiver?._id === target._id) ||
        (incomingMessage.sender?._id === target._id &&
          incomingMessage.receiver?._id === user._id);

      if (!belongsToOpenDialog) return;

      setMessages((current) => {
        if (current.some((item) => item._id === incomingMessage._id)) {
          return current;
        }
        return [...current, incomingMessage];
      });
    });

    return () => {
      if (roomRef.current) {
        socket.emit('leaveRoom', roomRef.current);
      }
      socket.disconnect();
    };
  }, [user._id]);

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      try {
        const data = await api.get(
          `/api/search/users?q=${encodeURIComponent(query)}`,
        );
        setSearchResults(data.filter((item) => item._id !== user._id));
      } catch (requestError) {
        setError(requestError.message);
      }
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [query, user._id]);

  useEffect(() => {
    if (!selectedUser) return;

    const loadMessages = async () => {
      setLoadingMessages(true);
      setError('');
      try {
        const roomId = buildRoomId(user._id, selectedUser._id);
        if (roomRef.current && roomRef.current !== roomId) {
          socketRef.current?.emit('leaveRoom', roomRef.current);
        }
        roomRef.current = roomId;
        socketRef.current?.emit('joinRoom', roomId);

        const data = await api.get(`/api/messages/${selectedUser._id}`, {
          token,
        });
        setMessages(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();
  }, [selectedUser, token, user._id]);

  const mergedContacts = useMemo(() => {
    const map = new Map();
    [...searchResults, ...contacts].forEach((item) => {
      if (item?._id && item._id !== user._id) {
        map.set(item._id, item);
      }
    });
    if (selectedUser?._id) {
      map.set(selectedUser._id, selectedUser);
    }
    return Array.from(map.values());
  }, [contacts, searchResults, selectedUser, user._id]);

  const handleSendMessage = async (event) => {
    event.preventDefault();
    if (!selectedUser || !messageText.trim()) return;

    setError('');
    try {
      await api.post(
        `/api/messages/${selectedUser._id}`,
        { text: messageText },
        { token },
      );
      setMessageText('');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="page-section messages-layout">
      <div className="messages-sidebar card">
        <div className="page-header compact-header no-margin">
          <h1>Messages</h1>
        </div>

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск собеседника"
        />

        {loadingContacts ? <Loader label="Контакты..." /> : null}

        <div className="contact-list">
          {mergedContacts.map((contact) => (
            <button
              key={contact._id}
              className={`contact-item ${selectedUser?._id === contact._id ? 'active' : ''}`}
              onClick={() => setSelectedUser(contact)}
            >
              <Avatar user={contact} size="sm" />
              <div>
                <strong>@{contact.username}</strong>
                <p>{contact.fullName}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="chat-panel card">
        {selectedUser ? (
          <>
            <div className="chat-header">
              <div className="inline-user">
                <Avatar user={selectedUser} size="sm" />
                <div>
                  <strong>@{selectedUser.username}</strong>
                  <div className="muted small-text">
                    {selectedUser.fullName}
                  </div>
                </div>
              </div>
            </div>

            {error ? <p className="form-error">{error}</p> : null}

            <div className="message-list">
              {loadingMessages ? (
                <Loader label="История сообщений..." />
              ) : messages.length ? (
                messages.map((message) => {
                  const mine = message.sender?._id === user._id;
                  return (
                    <div
                      key={message._id}
                      className={`message-bubble ${mine ? 'mine' : ''}`}
                    >
                      <p>{message.text}</p>
                      <span>{formatDateTime(message.createdAt)}</span>
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  title="Сообщений пока нет"
                  description="Напишите первое сообщение в этот чат"
                />
              )}
            </div>

            <form className="chat-form" onSubmit={handleSendMessage}>
              <input
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Введите сообщение"
              />
              <button
                className="button button-primary"
                disabled={!messageText.trim()}
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <EmptyState
            title="Выберите чат"
            description="Откройте диалог с пользователем из списка слева"
          />
        )}
      </div>
    </section>
  );
}
