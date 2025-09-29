"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Phone, Video, Paperclip, MoreVertical, Clock, Check, CheckCheck } from 'lucide-react';

interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  sender_name: string;
  sender_type: 'trader' | 'customer';
  message: string;
  timestamp: string;
  message_type: 'text' | 'image' | 'file' | 'system';
  attachments?: any[];
  read_by: string[];
}

interface ChatRoom {
  room_id: string;
  lead_id: string;
  other_party_name: string;
  other_party_type: 'customer' | 'trader';
  last_message?: Message;
  unread_count: number;
  last_activity: string;
  status: 'active' | 'closed' | 'archived';
}

interface ChatInterfaceProps {
  currentUserId: string;
  currentUserType: 'trader' | 'customer';
  leadId?: string;
}

export default function ChatInterface({ currentUserId, currentUserType, leadId }: ChatInterfaceProps) {
  // State
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Refs
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helpers
  const formatTime = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, []);

  const formatDate = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  }, []);

  const getMessageStatus = useCallback((message: Message) => {
    const isMyMessage = message.sender_id === currentUserId;
    if (!isMyMessage) return null;
    const isRead = message.read_by.length > 1;
    const isSent = !!message.id;
    if (isRead) return <CheckCheck className="w-4 h-4 text-blue-500" />;
    if (isSent) return <Check className="w-4 h-4 text-gray-400" />;
    return <Clock className="w-4 h-4 text-gray-400" />;
  }, [currentUserId]);

  // Memoized callbacks
  const updateRoomLastMessage = useCallback((roomId: string, message: Message) => {
    setRooms(prev => prev.map(room => room.room_id === roomId ? {
      ...room,
      last_message: message,
      last_activity: message.timestamp,
      unread_count: room.room_id === selectedRoom ? 0 : room.unread_count + 1
    } : room));
  }, [selectedRoom]);

  const handleTypingIndicator = useCallback((data: any) => {
    setTypingUsers(prev => {
      if (data.is_typing) {
        return [...prev.filter(u => u !== data.user_name), data.user_name];
      }
      return prev.filter(u => u !== data.user_name);
    });
  }, []);

  const fetchMessages = useCallback(async (roomId: string) => {
    try {
      const response = await fetch(`/api/chat/rooms/${roomId}/messages`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  }, []);

  const markAsRead = useCallback(async (roomId: string) => {
    try {
      await fetch(`/api/chat/rooms/${roomId}/mark-read`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setRooms(prev => prev.map(room => room.room_id === roomId ? { ...room, unread_count: 0 } : room));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  }, []);

  const connectToRoom = useCallback((roomId: string) => {
    if (wsRef.current) wsRef.current.close();
    const wsUrl = `ws://localhost:8000/api/chat/ws/${roomId}/${currentUserId}`;
    wsRef.current = new WebSocket(wsUrl);
    wsRef.current.onopen = () => setIsConnected(true);
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      switch (data.type) {
        case 'new_message':
          setMessages(prev => [...prev, data.message]);
          updateRoomLastMessage(roomId, data.message);
          break;
        case 'message_history':
          setMessages(prev => [...prev, data.message]);
          break;
        case 'typing_indicator':
          handleTypingIndicator(data);
          break;
        case 'message_sent':
        default:
          break;
      }
    };
    wsRef.current.onclose = () => setIsConnected(false);
    wsRef.current.onerror = () => setIsConnected(false);
  }, [currentUserId, handleTypingIndicator, updateRoomLastMessage]);

  const fetchChatRooms = useCallback(async () => {
    try {
      const response = await fetch('/api/chat/rooms', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const roomsData = await response.json();
        setRooms(roomsData);
        if (leadId) {
          const targetRoom = roomsData.find((r: ChatRoom) => r.lead_id === leadId);
          if (targetRoom) setSelectedRoom(targetRoom.room_id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    }
  }, [leadId]);

  const fetchSuggestions = useCallback(async (context: string = 'general') => {
    if (!selectedRoom) return;
    try {
      const resp = await fetch(`/api/chat/suggestions/${selectedRoom}?context=${context}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (resp.ok) {
        const data = await resp.json();
        setSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    }
  }, [selectedRoom]);

  const sendTypingIndicator = useCallback(async (typing: boolean) => {
    if (!selectedRoom) return;
    try {
      await fetch(`/api/chat/rooms/${selectedRoom}/typing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ is_typing: typing })
      });
    } catch (err) {
      console.error('Failed to send typing indicator:', err);
    }
  }, [selectedRoom]);

  const stopTyping = useCallback(() => {
    setIsTyping(prev => {
      if (prev) sendTypingIndicator(false);
      return false;
    });
  }, [sendTypingIndicator]);

  const handleTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      sendTypingIndicator(true);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 2000);
  }, [isTyping, sendTypingIndicator, stopTyping]);

  const sendMessage = useCallback(() => {
    if (!newMessage.trim() || !wsRef.current || !selectedRoom) return;
    wsRef.current.send(JSON.stringify({ message: newMessage.trim(), type: 'text' }));
    setNewMessage('');
    stopTyping();
  }, [newMessage, selectedRoom, stopTyping]);

  // Effects
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { fetchChatRooms(); }, [fetchChatRooms]);
  useEffect(() => {
    if (selectedRoom) {
      connectToRoom(selectedRoom);
      fetchMessages(selectedRoom);
      markAsRead(selectedRoom);
    }
    return () => { if (wsRef.current) wsRef.current.close(); };
  }, [selectedRoom, connectToRoom, fetchMessages, markAsRead]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Rooms Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Messages</h2>
          <p className="text-sm text-gray-500 mt-1">
            {rooms.length} active conversation{rooms.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {rooms.map((room) => (
            <div
              key={room.room_id}
              onClick={() => setSelectedRoom(room.room_id)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                selectedRoom === room.room_id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                    {room.other_party_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{room.other_party_name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{room.other_party_type}</p>
                  </div>
                </div>
                {room.unread_count > 0 && (
                  <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                    {room.unread_count}
                  </span>
                )}
              </div>
              
              {room.last_message && (
                <div className="mt-2 text-sm text-gray-600">
                  <p className="truncate">
                    {room.last_message.sender_type === currentUserType ? 'You: ' : ''}
                    {room.last_message.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatTime(room.last_message.timestamp)}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                  {rooms.find(r => r.room_id === selectedRoom)?.other_party_name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">
                    {rooms.find(r => r.room_id === selectedRoom)?.other_party_name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {isConnected ? (
                      typingUsers.length > 0 ? (
                        <span className="text-blue-500">
                          {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                        </span>
                      ) : (
                        'Online'
                      )
                    ) : (
                      'Connecting...'
                    )}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Video className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => {
                const isMyMessage = message.sender_id === currentUserId;
                const showDate = index === 0 || 
                  formatDate(messages[index - 1].timestamp) !== formatDate(message.timestamp);
                
                return (
                  <div key={message.id}>
                    {showDate && (
                      <div className="text-center text-xs text-gray-500 my-4">
                        {formatDate(message.timestamp)}
                      </div>
                    )}
                    
                    <div className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md ${
                        isMyMessage 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-white text-gray-900 border border-gray-200'
                      } rounded-lg px-4 py-2 shadow-sm`}>
                        {message.message_type === 'system' && (
                          <div className="text-center text-sm text-gray-500 italic">
                            {message.message}
                          </div>
                        )}
                        
                        {message.message_type === 'text' && (
                          <>
                            <p className="text-sm">{message.message}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs opacity-75">
                                {formatTime(message.timestamp)}
                              </span>
                              {getMessageStatus(message)}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t border-gray-200 p-4">
              {/* Quick Suggestions */}
              {suggestions.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {suggestions.slice(0, 3).map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setNewMessage(suggestion)}
                      className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                  <button
                    onClick={() => fetchSuggestions()}
                    className="text-sm text-blue-500 hover:text-blue-600"
                  >
                    More suggestions
                  </button>
                </div>
              )}
              
              <div className="flex items-end space-x-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Paperclip className="w-5 h-5" />
                </button>
                
                <div className="flex-1 border border-gray-300 rounded-lg">
                  <textarea
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      handleTyping();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Type a message..."
                    className="w-full p-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent rounded-lg"
                    rows={1}
                    style={{ maxHeight: '120px', minHeight: '44px' }}
                  />
                </div>
                
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim() || !isConnected}
                  className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
              <p className="text-gray-500">Choose a customer to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}