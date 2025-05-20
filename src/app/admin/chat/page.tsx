
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessagesSquare, Send, UserCircle, Search } from "lucide-react";
import type { ChatMessage, ChatConversation } from '@/types';
import { format, parseISO } from 'date-fns';

// Mock data for conversations
const MOCK_CONVERSATIONS: ChatConversation[] = [
  { id: 'conv1', customerId: 'CUST001', customerName: 'Alice Wonderland', lastMessageSnippet: 'Okay, thank you for the help!', lastMessageTimestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), unreadMessages: 0, avatarUrl: 'https://placehold.co/40x40.png?text=AW' },
  { id: 'conv2', customerId: 'CUST002', customerName: 'Bob The Builder', lastMessageSnippet: 'Can I get a refill for my prescription?', lastMessageTimestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), unreadMessages: 2, avatarUrl: 'https://placehold.co/40x40.png?text=BB' },
  { id: 'conv3', customerId: 'CUST003', customerName: 'Charlie Brown', lastMessageSnippet: 'What are the side effects of...', lastMessageTimestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), unreadMessages: 0 },
];

// Mock data for messages in a selected conversation
const MOCK_MESSAGES_CONV1: ChatMessage[] = [
  { id: 'msg1', sender: 'user', text: 'Hello, I have a question about my order.', timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(), userName: 'Alice Wonderland' },
  { id: 'msg2', sender: 'owner', text: 'Hi Alice, I can help with that. What is your order ID?', timestamp: new Date(Date.now() - 9 * 60 * 1000).toISOString(), userName: 'PharmaLink Support' },
  { id: 'msg3', sender: 'user', text: 'It is ORD001.', timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(), userName: 'Alice Wonderland' },
  { id: 'msg4', sender: 'owner', text: 'Thank you. I see your order. What is your question?', timestamp: new Date(Date.now() - 7 * 60 * 1000).toISOString(), userName: 'PharmaLink Support' },
  { id: 'msg5', sender: 'user', text: 'I wanted to confirm the shipping address.', timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString(), userName: 'Alice Wonderland' },
  { id: 'msg6', sender: 'owner', text: 'Sure, the address we have is 123 Rabbit Hole Lane. Is that correct?', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), userName: 'PharmaLink Support' },
  { id: 'msg7', sender: 'user', text: 'Yes, that\'s correct. Okay, thank you for the help!', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), userName: 'Alice Wonderland' },
];

const MOCK_MESSAGES_CONV2: ChatMessage[] = [
  { id: 'msgA', sender: 'user', text: 'Can I get a refill for my prescription?', timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), userName: 'Bob The Builder' },
];


export default function AdminChatPage() {
  const [conversations, setConversations] = useState<ChatConversation[]>(MOCK_CONVERSATIONS);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(conversations[0] || null);
  const [messages, setMessages] = useState<ChatMessage[]>(selectedConversation?.id === 'conv1' ? MOCK_MESSAGES_CONV1 : selectedConversation?.id === 'conv2' ? MOCK_MESSAGES_CONV2 : []);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSelectConversation = (conversation: ChatConversation) => {
    setSelectedConversation(conversation);
    // In a real app, fetch messages for this conversation
    if (conversation.id === 'conv1') setMessages(MOCK_MESSAGES_CONV1);
    else if (conversation.id === 'conv2') setMessages(MOCK_MESSAGES_CONV2);
    else setMessages([]); // Clear messages for other convos for now
    
    // Mark messages as read (mock)
    setConversations(prev => prev.map(c => c.id === conversation.id ? {...c, unreadMessages: 0} : c));
  };

  const handleAdminSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !selectedConversation) return;

    const adminMessage: ChatMessage = {
      id: String(Date.now()),
      sender: 'owner',
      text: newMessage,
      timestamp: new Date().toISOString(),
      userName: 'PharmaLink Support',
    };
    setMessages(prev => [...prev, adminMessage]);
    setNewMessage('');
    
    // Update last message snippet in conversation list (mock)
    setConversations(prev => prev.map(c => c.id === selectedConversation.id ? {...c, lastMessageSnippet: newMessage, lastMessageTimestamp: adminMessage.timestamp } : c));

  };
  
  const filteredConversations = conversations.filter(conv => 
    conv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.lastMessageSnippet.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <MessagesSquare className="mr-3 h-8 w-8" /> Customer Chat
        </h1>
        <p className="text-muted-foreground">View and respond to customer inquiries.</p>
      </header>

      <div className="flex-grow grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 overflow-hidden">
        {/* Conversations List */}
        <Card className="md:col-span-1 lg:col-span-1 shadow-lg flex flex-col h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Conversations</CardTitle>
             <div className="relative mt-2">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                type="search"
                placeholder="Search chats..."
                className="pl-8 w-full h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          </CardHeader>
          <ScrollArea className="flex-grow p-2">
            {filteredConversations.length === 0 && <p className="p-4 text-center text-muted-foreground">No conversations found.</p>}
            {filteredConversations.map((conv) => (
              <Button
                key={conv.id}
                variant={selectedConversation?.id === conv.id ? 'secondary' : 'ghost'}
                className="w-full justify-start h-auto p-3 mb-1.5 text-left"
                onClick={() => handleSelectConversation(conv)}
              >
                <Avatar className="h-9 w-9 mr-3">
                  <AvatarImage src={conv.avatarUrl} alt={conv.customerName} data-ai-hint="person face"/>
                  <AvatarFallback>{conv.customerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-grow overflow-hidden">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm truncate">{conv.customerName}</span>
                    {conv.unreadMessages > 0 && (
                        <span className="ml-2 bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {conv.unreadMessages}
                        </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{conv.lastMessageSnippet}</p>
                  <p className="text-xs text-muted-foreground/80">{format(parseISO(conv.lastMessageTimestamp), 'p')}</p>
                </div>
              </Button>
            ))}
          </ScrollArea>
        </Card>

        {/* Chat Area */}
        <Card className="md:col-span-2 lg:col-span-3 shadow-lg flex flex-col h-full">
          {selectedConversation ? (
            <>
              <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={selectedConversation.avatarUrl} alt={selectedConversation.customerName} data-ai-hint="person face"/>
                        <AvatarFallback>{selectedConversation.customerName.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                        <CardTitle className="text-lg">{selectedConversation.customerName}</CardTitle>
                        <CardDescription>Customer ID: {selectedConversation.customerId}</CardDescription>
                    </div>
                </div>
              </CardHeader>
              <ScrollArea className="flex-grow p-4 space-y-4 bg-muted/20">
                 {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'owner' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[70%] p-2.5 rounded-lg shadow-sm text-sm ${
                        msg.sender === 'owner'
                          ? 'bg-primary text-primary-foreground rounded-br-none'
                          : 'bg-card text-card-foreground rounded-bl-none border'
                      }`}
                    >
                       <p className="font-semibold text-xs mb-0.5">{msg.sender === 'owner' ? 'You (Support)' : msg.userName}</p>
                       <p>{msg.text}</p>
                    </div>
                    <span className="text-xs text-muted-foreground mt-1 px-1">
                      {format(parseISO(msg.timestamp), 'PP p')}
                    </span>
                  </div>
                ))}
              </ScrollArea>
              <CardContent className="p-4 border-t">
                <form onSubmit={handleAdminSendMessage} className="flex w-full gap-2 items-center">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your reply..."
                    className="flex-grow h-10"
                    autoComplete="off"
                  />
                  <Button type="submit" size="icon" aria-label="Send reply">
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <UserCircle className="h-16 w-16 mb-4" />
              <p className="text-lg">Select a conversation to start chatting.</p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
