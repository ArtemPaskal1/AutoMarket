//@ts-nocheck

import { useContext, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams, useNavigate, NavLink } from 'react-router-dom';
import { ArrowDown, ArrowLeft, CarFront, MessageCircle, Send, X } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import './MessagesPage.scss';

function mergeMessages(previous, incoming) {
    const messagesById = new Map(previous.map((message) => [message.id, message]));
    incoming.forEach((message) => messagesById.set(message.id, message));
    return [...messagesById.values()].sort((first, second) => first.sequence - second.sequence);
}

function MessagesPage({ setUnread }) {
    const { user, isLoading: isAuthLoading } = useContext(AuthContext);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [isMessagesLoading, setIsMessagesLoading] = useState(false);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messagesError, setMessagesError] = useState('');
    const [recipient, setRecipient] = useState(null);
    const [attachedListing, setAttachedListing] = useState(null);
    const [isContextLoading, setIsContextLoading] = useState(false);
    const [contextError, setContextError] = useState('');
    const [formData, setFormData] = useState({ text: '' });
    const [sendError, setSendError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [notice, setNotice] = useState('');
    const [sessionExpired, setSessionExpired] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [refreshCount, setRefreshCount] = useState(0);
    const [historyRetry, setHistoryRetry] = useState(0);
    const [contextRetry, setContextRetry] = useState(0);
    const [hasOlderMessages, setHasOlderMessages] = useState(false);
    const [beforeSequence, setBeforeSequence] = useState(null);
    const [isOlderLoading, setIsOlderLoading] = useState(false);
    const [showNewMessages, setShowNewMessages] = useState(false);
    const [failedPhotos, setFailedPhotos] = useState([]);

    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const listingId = searchParams.get('listing');
    const navigate = useNavigate();
    const userId = user?.id;
    const historyRef = useRef(null);
    const scrollAction = useRef(null);
    const pendingMessage = useRef(null);
    const currentScreen = useRef('');
    const isMounted = useRef(true);
    const sendRetryAfter = useRef(0);
    const screenKey = `${userId || ''}:${id || ''}:${listingId || ''}`;
    const chatUser = id ? selectedConversation?.otherUser : recipient;
    currentScreen.current = screenKey;

    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);

    useEffect(() => {
        setFormData({ text: '' });
        setSendError('');
        setIsOlderLoading(false);
    }, [id, listingId, userId]);

    useEffect(() => {
        setPage(1);
        setSessionExpired(false);
        pendingMessage.current = null;
        sendRetryAfter.current = 0;
    }, [userId]);

    useEffect(() => {
        let isCurrentRequest = true;
        let isFetching = false;
        let retryAfter = 0;

        if (isAuthLoading || !userId || sessionExpired) {
            setConversations([]);
            setIsLoading(false);
            return;
        }

        async function fetchConversations(silent = false) {
            if (isFetching || Date.now() < retryAfter || document.hidden) return;
            isFetching = true;
            if (!silent) {
                setError('');
                setIsLoading(true);
            }

            try {
                const response = await fetch(`/api/conversations?page=${page}`, {
                    credentials: 'include'
                });
                const data = await response.json();
                if (!isCurrentRequest) return;
                if (!response.ok) {
                    if (response.status === 401) setSessionExpired(true);
                    if (response.status === 429) {
                        retryAfter = Date.now() + (Number(response.headers.get('Retry-After')) || 60) * 1000;
                    }
                    setError(data.message || 'Failed to load conversations. Please try again later.');
                    return;
                }
                setConversations(data.conversations);
                setTotalPages(data.totalPages);
                setError('');
            } catch (error) {
                if (isCurrentRequest) setError('Failed to connect with the server. Please try again later.');
            } finally {
                isFetching = false;
                if (isCurrentRequest) setIsLoading(false);
            }
        }

        fetchConversations();
        const interval = setInterval(() => fetchConversations(true), 5000);
        function handleVisibility() {
            if (!document.hidden) fetchConversations(true);
        }
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            isCurrentRequest = false;
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [userId, isAuthLoading, sessionExpired, page, refreshCount]);

    useEffect(() => {
        let isCurrentRequest = true;
        setContextError('');
        setRecipient(null);
        setAttachedListing(null);

        if (!listingId || isAuthLoading || !userId || sessionExpired) {
            setIsContextLoading(false);
            return;
        }

        async function fetchConversationContext() {
            setIsContextLoading(true);
            try {
                const response = await fetch(`/api/conversations/for-listing/${encodeURIComponent(listingId)}`, {
                    credentials: 'include'
                });
                const data = await response.json();
                if (!isCurrentRequest) return;
                if (!response.ok) {
                    if (response.status === 401) setSessionExpired(true);
                    setContextError(data.message || 'Failed to open this conversation. Please try again.');
                    return;
                }
                setRecipient(data.recipient);
                setAttachedListing(data.listing);
                if (data.conversationId) {
                    navigate(`/messages/${data.conversationId}?listing=${encodeURIComponent(listingId)}`, {
                        replace: true
                    });
                }
            } catch (error) {
                if (isCurrentRequest) setContextError('Failed to connect with the server. Please try again later.');
            } finally {
                if (isCurrentRequest) setIsContextLoading(false);
            }
        }

        fetchConversationContext();
        return () => {
            isCurrentRequest = false;
        };
    }, [listingId, userId, isAuthLoading, sessionExpired, contextRetry, navigate]);

    useEffect(() => {
        let isCurrentRequest = true;
        let isFetching = false;
        let afterSequence = null;
        let throughMessageId = null;
        let lastReadMessageId = null;
        let retryAfter = 0;

        setMessagesError('');
        setNotice('');
        setMessages([]);
        setSelectedConversation(null);
        setHasOlderMessages(false);
        setBeforeSequence(null);
        setIsOlderLoading(false);
        setShowNewMessages(false);

        if (!id || isAuthLoading || !userId || sessionExpired) {
            setIsMessagesLoading(false);
            return;
        }

        async function fetchMessages() {
            if (isFetching || Date.now() < retryAfter || document.hidden) return;
            isFetching = true;
            const firstLoad = afterSequence === null;
            if (firstLoad) setIsMessagesLoading(true);

            try {
                let hasMoreNewMessages;
                do {
                    const isFirstPage = afterSequence === null;
                    const query = isFirstPage ? '' : `?after=${afterSequence}`;
                    const response = await fetch(`/api/conversations/${id}/messages${query}`, {
                        credentials: 'include'
                    });
                    const data = await response.json();
                    if (!isCurrentRequest) return;
                    if (!response.ok) {
                        if (response.status === 401) setSessionExpired(true);
                        if (response.status === 429) {
                            retryAfter = Date.now() + (Number(response.headers.get('Retry-After')) || 60) * 1000;
                        }
                        if (firstLoad) setMessagesError(data.message || 'Failed to load this conversation.');
                        else setNotice(data.message || 'Could not refresh messages. Trying again shortly.');
                        return;
                    }

                    const history = historyRef.current;
                    const nearBottom = !history || history.scrollHeight - history.scrollTop - history.clientHeight < 80;
                    if (isFirstPage || (data.messages.length > 0 && nearBottom)) {
                        scrollAction.current = { type: 'bottom' };
                    } else if (data.messages.some((message) => message.senderId !== userId)) {
                        setShowNewMessages(true);
                    }
                    if (isFirstPage) {
                        setHasOlderMessages(data.hasMore);
                        setBeforeSequence(data.nextBefore);
                    }
                    setMessages((previous) => mergeMessages(previous, data.messages));
                    setSelectedConversation(data.conversation);
                    setMessagesError('');
                    afterSequence = data.nextAfter;
                    throughMessageId = data.messages[data.messages.length - 1]?.id || throughMessageId;
                    hasMoreNewMessages = !isFirstPage && data.hasMore;
                } while (hasMoreNewMessages && isCurrentRequest && !document.hidden);

                if (throughMessageId && throughMessageId !== lastReadMessageId && !document.hidden) {
                    const response = await fetch(`/api/conversations/${id}/read`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ throughMessageId })
                    });
                    const data = await response.json();
                    if (!isCurrentRequest) return;
                    if (!response.ok) {
                        if (response.status === 401) setSessionExpired(true);
                        if (response.status === 429) {
                            retryAfter = Date.now() + (Number(response.headers.get('Retry-After')) || 60) * 1000;
                        }
                        setNotice(data.message || 'Could not update unread messages. Trying again shortly.');
                        return;
                    }
                    lastReadMessageId = throughMessageId;
                    setUnread({ count: data.totalUnreadCount, readAt: Date.now() });
                    setSelectedConversation((previous) =>
                        previous ? { ...previous, unreadCount: data.unreadCount } : previous
                    );
                    setConversations((previous) =>
                        previous.map((conversation) =>
                            conversation.id === id ? { ...conversation, unreadCount: data.unreadCount } : conversation
                        )
                    );
                }
                setNotice('');
            } catch (error) {
                if (isCurrentRequest) {
                    if (firstLoad) setMessagesError('Failed to connect with the server. Please try again later.');
                    else setNotice('Connection lost. Your messages are still here. Trying again shortly.');
                }
            } finally {
                isFetching = false;
                if (isCurrentRequest) setIsMessagesLoading(false);
            }
        }

        fetchMessages();
        const interval = setInterval(fetchMessages, 5000);
        function handleVisibility() {
            if (!document.hidden) fetchMessages();
        }
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            isCurrentRequest = false;
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [id, userId, isAuthLoading, sessionExpired, historyRetry, setUnread]);

    useEffect(() => {
        const history = historyRef.current;
        if (!history || !scrollAction.current) return;
        if (scrollAction.current.type === 'preserve') {
            history.scrollTop = scrollAction.current.top + history.scrollHeight - scrollAction.current.height;
        } else {
            history.scrollTop = history.scrollHeight;
        }
        scrollAction.current = null;
    }, [messages, isMessagesLoading, isContextLoading]);

    function handleChange(event) {
        setFormData({ text: event.target.value });
        setSendError('');
    }

    function handlePhotoError(event) {
        const url = event.currentTarget.getAttribute('src');
        setFailedPhotos((previous) => (previous.includes(url) ? previous : [...previous, url]));
    }

    function handleRemoveAttachment() {
        setAttachedListing(null);
        setSendError('');
    }

    function handleKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form.requestSubmit();
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (isSubmitting || !userId || sessionExpired || !chatUser || chatUser.isDeleted) return;
        setSendError('');
        const text = formData.text.trim();
        if (Date.now() < sendRetryAfter.current) {
            setSendError('You are sending messages too quickly. Please wait a moment and try again.');
            return;
        }
        if (!text) {
            setSendError('Enter a message.');
            return;
        }
        if (text.length > 2000) {
            setSendError('Your message is too long. Maximum 2,000 characters.');
            return;
        }

        const payload = { text, listingId: attachedListing?.id || null };
        if (!id) payload.recipientId = recipient.id;
        const fingerprint = JSON.stringify({ userId, conversationId: id || null, ...payload });
        if (pendingMessage.current?.fingerprint !== fingerprint) {
            pendingMessage.current = { fingerprint, clientMessageId: crypto.randomUUID() };
        }
        payload.clientMessageId = pendingMessage.current.clientMessageId;
        const submittedScreen = screenKey;
        const url = id ? `/api/conversations/${id}/messages` : '/api/conversations';

        try {
            setIsSubmitting(true);
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (!isMounted.current || currentScreen.current !== submittedScreen) return;
            if (!response.ok) {
                if (response.status === 401) setSessionExpired(true);
                if (response.status === 429) {
                    sendRetryAfter.current = Date.now() + (Number(response.headers.get('Retry-After')) || 60) * 1000;
                }
                setSendError(data.message || 'Failed to send your message. Please try again.');
                return;
            }
            scrollAction.current = { type: 'bottom' };
            setMessages((previous) => mergeMessages(previous, [data.message]));
            setFormData({ text: '' });
            setAttachedListing(null);
            setShowNewMessages(false);
            pendingMessage.current = null;
            setPage(1);
            setRefreshCount((previous) => previous + 1);
            if (!id || listingId) navigate(`/messages/${data.conversationId}`, { replace: true });
        } catch (error) {
            if (isMounted.current && currentScreen.current === submittedScreen) {
                setSendError(
                    'Could not confirm delivery. Try again without changing the message to avoid a duplicate.'
                );
            }
        } finally {
            if (isMounted.current) setIsSubmitting(false);
        }
    }

    async function handleLoadOlder() {
        if (!id || !beforeSequence || isOlderLoading) return;
        const requestedScreen = screenKey;
        setIsOlderLoading(true);
        setNotice('');
        try {
            const response = await fetch(`/api/conversations/${id}/messages?before=${beforeSequence}`, {
                credentials: 'include'
            });
            const data = await response.json();
            if (!isMounted.current || currentScreen.current !== requestedScreen) return;
            if (!response.ok) {
                if (response.status === 401) setSessionExpired(true);
                setNotice(data.message || 'Could not load older messages. Please try again.');
                return;
            }
            const history = historyRef.current;
            if (history)
                scrollAction.current = { type: 'preserve', height: history.scrollHeight, top: history.scrollTop };
            setMessages((previous) => mergeMessages(previous, data.messages));
            setBeforeSequence(data.nextBefore);
            setHasOlderMessages(data.hasMore);
        } catch (error) {
            if (isMounted.current && currentScreen.current === requestedScreen) {
                setNotice('Could not load older messages. Please try again.');
            }
        } finally {
            if (isMounted.current && currentScreen.current === requestedScreen) setIsOlderLoading(false);
        }
    }

    function handleScrollToBottom() {
        if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
        setShowNewMessages(false);
    }

    return (
        <main className="messages">
            <div className="messages__inner">
                <h1 className="messages__title">Messages</h1>
                {isAuthLoading ? (
                    <div className="messages__state" role="status">
                        <p className="messages__state-text">Loading your account...</p>
                    </div>
                ) : !user || sessionExpired ? (
                    <div className="messages__state">
                        <MessageCircle size={40} aria-hidden="true" />
                        <h2 className="messages__state-title">Sign in to continue</h2>
                        <p className="messages__state-text">Please sign in to view and send messages.</p>
                        <NavLink to="/login" className="messages__browse-link">
                            Sign in
                        </NavLink>
                    </div>
                ) : (
                    <div className={`messages__layout ${id || listingId ? 'messages__layout--chat-open' : ''}`}>
                        <aside className="messages__sidebar" aria-labelledby="messages-sidebar-title">
                            <div className="messages__sidebar-header">
                                <h2 className="messages__sidebar-title" id="messages-sidebar-title">
                                    Conversations
                                </h2>
                            </div>
                            {error && conversations.length > 0 ? (
                                <p className="messages__notice" role="alert">
                                    {error}
                                </p>
                            ) : null}
                            {isLoading ? (
                                <div className="messages__state" role="status">
                                    <p className="messages__state-text">Loading conversations...</p>
                                </div>
                            ) : error && conversations.length === 0 ? (
                                <div className="messages__state" role="alert">
                                    <p className="messages__state-text">{error}</p>
                                    <button
                                        className="messages__retry"
                                        type="button"
                                        onClick={() => setRefreshCount((previous) => previous + 1)}>
                                        Try again
                                    </button>
                                </div>
                            ) : conversations.length > 0 ? (
                                <ul className="messages__conversation-list">
                                    {conversations.map((conversation) => (
                                        <li className="messages__conversation-item" key={conversation.id}>
                                            <NavLink
                                                to={`/messages/${conversation.id}`}
                                                className={`messages__conversation ${conversation.id === id ? 'messages__conversation--active' : ''}`}>
                                                <span className="messages__avatar" aria-hidden="true">
                                                    {conversation.otherUser.displayName.slice(0, 1).toUpperCase()}
                                                </span>
                                                <div className="messages__conversation-content">
                                                    <div className="messages__conversation-top">
                                                        <span className="messages__conversation-name">
                                                            {conversation.otherUser.displayName}
                                                        </span>
                                                        {conversation.lastMessage ? (
                                                            <time
                                                                className="messages__conversation-time"
                                                                dateTime={conversation.lastMessage.createdAt}>
                                                                {new Date(
                                                                    conversation.lastMessage.createdAt
                                                                ).toLocaleDateString('en-GB', {
                                                                    day: 'numeric',
                                                                    month: 'short'
                                                                })}
                                                            </time>
                                                        ) : null}
                                                    </div>
                                                    <div className="messages__conversation-bottom">
                                                        <p className="messages__conversation-preview">
                                                            {conversation.lastMessage?.text || 'No messages yet'}
                                                        </p>
                                                        {conversation.unreadCount > 0 ? (
                                                            <span
                                                                className="messages__unread-count"
                                                                aria-label={`${conversation.unreadCount} unread messages`}>
                                                                {conversation.unreadCount}
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </NavLink>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="messages__state">
                                    <MessageCircle size={36} aria-hidden="true" />
                                    <h3 className="messages__state-title">No conversations yet</h3>
                                    <p className="messages__state-text">Find a car you like and contact the seller.</p>
                                    <NavLink to="/catalog" className="messages__browse-link">
                                        Browse cars
                                    </NavLink>
                                </div>
                            )}
                            {totalPages > 1 || page > 1 ? (
                                <div className="messages__pagination">
                                    <button
                                        className="messages__page-button"
                                        type="button"
                                        disabled={page === 1 || isLoading}
                                        onClick={() => setPage((previous) => previous - 1)}>
                                        Previous
                                    </button>
                                    <span>
                                        {page} / {Math.max(page, totalPages)}
                                    </span>
                                    <button
                                        className="messages__page-button"
                                        type="button"
                                        disabled={page >= totalPages || isLoading}
                                        onClick={() => setPage((previous) => previous + 1)}>
                                        Next
                                    </button>
                                </div>
                            ) : null}
                        </aside>

                        <section className="messages__chat" aria-label="Conversation">
                            {id || listingId ? (
                                <NavLink to="/messages" className="messages__back">
                                    <ArrowLeft size={18} aria-hidden="true" />
                                    <span>Back to conversations</span>
                                </NavLink>
                            ) : null}
                            {isContextLoading || isMessagesLoading ? (
                                <div className="messages__state" role="status">
                                    <p className="messages__state-text">Loading conversation...</p>
                                </div>
                            ) : contextError || messagesError ? (
                                <div className="messages__state" role="alert">
                                    <h2 className="messages__state-title">Could not load conversation</h2>
                                    <p className="messages__state-text">{contextError || messagesError}</p>
                                    <button
                                        className="messages__retry"
                                        type="button"
                                        onClick={() =>
                                            contextError
                                                ? setContextRetry((previous) => previous + 1)
                                                : setHistoryRetry((previous) => previous + 1)
                                        }>
                                        Try again
                                    </button>
                                </div>
                            ) : !id && !recipient ? (
                                <div className="messages__state">
                                    <MessageCircle size={44} aria-hidden="true" />
                                    <h2 className="messages__state-title">Select a conversation</h2>
                                    <p className="messages__state-text">
                                        Choose a conversation or contact a seller from a car listing.
                                    </p>
                                </div>
                            ) : chatUser ? (
                                <>
                                    <header className="messages__chat-header">
                                        <span className="messages__avatar" aria-hidden="true">
                                            {chatUser.displayName.slice(0, 1).toUpperCase()}
                                        </span>
                                        <div className="messages__recipient">
                                            <h2 className="messages__recipient-name">{chatUser.displayName}</h2>
                                            <p className="messages__recipient-type">
                                                {chatUser.isDeleted
                                                    ? 'Account unavailable'
                                                    : chatUser.accountType === 'business'
                                                      ? 'Dealer / Business'
                                                      : 'Private seller'}
                                            </p>
                                        </div>
                                    </header>
                                    {notice ? (
                                        <p className="messages__notice" role="status">
                                            {notice}
                                        </p>
                                    ) : null}
                                    <div className="messages__history" ref={historyRef}>
                                        {hasOlderMessages ? (
                                            <button
                                                className="messages__load-older"
                                                type="button"
                                                disabled={isOlderLoading}
                                                onClick={handleLoadOlder}>
                                                {isOlderLoading ? 'Loading...' : 'Load older messages'}
                                            </button>
                                        ) : null}
                                        {messages.length > 0 ? (
                                            <ol className="messages__message-list">
                                                {messages.map((message) => (
                                                    <li
                                                        className={`messages__message ${message.senderId === userId ? 'messages__message--own' : ''}`}
                                                        key={message.id}>
                                                        <div className="messages__bubble">
                                                            {message.listing ? (
                                                                <div
                                                                    className={`messages__listing ${!message.listing.isAvailable ? 'messages__listing--unavailable' : ''}`}>
                                                                    {message.listing.photoUrl &&
                                                                    !failedPhotos.includes(message.listing.photoUrl) ? (
                                                                        <img
                                                                            className="messages__listing-image"
                                                                            src={message.listing.photoUrl}
                                                                            alt={`${message.listing.brand} ${message.listing.model}`}
                                                                            loading="lazy"
                                                                            onError={handlePhotoError}
                                                                        />
                                                                    ) : (
                                                                        <CarFront
                                                                            className="messages__listing-placeholder"
                                                                            size={40}
                                                                            aria-hidden="true"
                                                                        />
                                                                    )}
                                                                    <div className="messages__listing-content">
                                                                        {message.listing.isAvailable &&
                                                                        message.listing.url ? (
                                                                            <NavLink
                                                                                className="messages__listing-title"
                                                                                to={message.listing.url}>
                                                                                {message.listing.brand}{' '}
                                                                                {message.listing.model}{' '}
                                                                                {message.listing.year}
                                                                            </NavLink>
                                                                        ) : (
                                                                            <p className="messages__listing-title">
                                                                                {message.listing.brand}{' '}
                                                                                {message.listing.model}{' '}
                                                                                {message.listing.year}
                                                                            </p>
                                                                        )}
                                                                        <p className="messages__listing-price">
                                                                            {new Intl.NumberFormat('en-IE', {
                                                                                style: 'currency',
                                                                                currency: message.listing.currency,
                                                                                maximumFractionDigits: 0
                                                                            }).format(message.listing.price)}
                                                                        </p>
                                                                        {!message.listing.isAvailable ? (
                                                                            <span className="messages__listing-status">
                                                                                Listing unavailable
                                                                            </span>
                                                                        ) : null}
                                                                    </div>
                                                                </div>
                                                            ) : null}
                                                            <p className="messages__message-text">{message.text}</p>
                                                            <time
                                                                className="messages__message-time"
                                                                dateTime={message.createdAt}
                                                                title={new Date(message.createdAt).toLocaleString(
                                                                    'en-GB'
                                                                )}>
                                                                {new Date(message.createdAt).toLocaleTimeString(
                                                                    'en-GB',
                                                                    { hour: '2-digit', minute: '2-digit' }
                                                                )}
                                                            </time>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ol>
                                        ) : (
                                            <div className="messages__state">
                                                <h3 className="messages__state-title">Start the conversation</h3>
                                                <p className="messages__state-text">
                                                    Send a message to discuss the car with the seller.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    {showNewMessages ? (
                                        <button
                                            className="messages__new-messages"
                                            type="button"
                                            onClick={handleScrollToBottom}>
                                            <ArrowDown size={16} aria-hidden="true" />
                                            New messages
                                        </button>
                                    ) : null}
                                    {chatUser.isDeleted || selectedConversation?.canSend === false ? (
                                        <p className="messages__unavailable">This user is no longer available.</p>
                                    ) : (
                                        <form className="messages__composer" onSubmit={handleSubmit} noValidate>
                                            {attachedListing ? (
                                                <div className="messages__attachment">
                                                    {attachedListing.photoUrl &&
                                                    !failedPhotos.includes(attachedListing.photoUrl) ? (
                                                        <img
                                                            className="messages__attachment-image"
                                                            src={attachedListing.photoUrl}
                                                            alt={`${attachedListing.brand} ${attachedListing.model}`}
                                                            onError={handlePhotoError}
                                                        />
                                                    ) : (
                                                        <CarFront size={32} aria-hidden="true" />
                                                    )}
                                                    <div className="messages__attachment-content">
                                                        <span className="messages__attachment-label">
                                                            Regarding this car
                                                        </span>
                                                        <p className="messages__attachment-title">
                                                            {attachedListing.brand} {attachedListing.model}{' '}
                                                            {attachedListing.year}
                                                        </p>
                                                        <p className="messages__attachment-price">
                                                            {new Intl.NumberFormat('en-IE', {
                                                                style: 'currency',
                                                                currency: attachedListing.currency,
                                                                maximumFractionDigits: 0
                                                            }).format(attachedListing.price)}
                                                        </p>
                                                    </div>
                                                    <button
                                                        className="messages__attachment-remove"
                                                        type="button"
                                                        aria-label="Remove attached car"
                                                        disabled={isSubmitting}
                                                        onClick={handleRemoveAttachment}>
                                                        <X size={18} aria-hidden="true" />
                                                    </button>
                                                </div>
                                            ) : null}
                                            <label className="messages__input-label" htmlFor="messages-text">
                                                Message
                                            </label>
                                            <div className="messages__composer-row">
                                                <textarea
                                                    className="messages__input"
                                                    id="messages-text"
                                                    name="text"
                                                    value={formData.text}
                                                    onChange={handleChange}
                                                    onKeyDown={handleKeyDown}
                                                    placeholder="Write a message..."
                                                    rows={2}
                                                    maxLength={2000}
                                                    disabled={isSubmitting}
                                                    required
                                                />
                                                <button
                                                    className="messages__send"
                                                    type="submit"
                                                    disabled={isSubmitting || !formData.text.trim()}>
                                                    <Send size={18} aria-hidden="true" />
                                                    <span>{isSubmitting ? 'Sending...' : 'Send'}</span>
                                                </button>
                                            </div>
                                            <div className="messages__composer-footer">
                                                <span className="messages__composer-hint">
                                                    Enter to send · Shift + Enter for a new line
                                                </span>
                                                <span className="messages__character-count">
                                                    {formData.text.length} / 2000
                                                </span>
                                            </div>
                                            {sendError ? (
                                                <div className="messages__error" role="alert">
                                                    <p>{sendError}</p>
                                                </div>
                                            ) : null}
                                        </form>
                                    )}
                                </>
                            ) : null}
                        </section>
                    </div>
                )}
            </div>
        </main>
    );
}

export default MessagesPage;
