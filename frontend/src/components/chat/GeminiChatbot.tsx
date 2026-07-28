"use client";
import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { usePathname } from 'next/navigation';
import styles from './GeminiChatbot.module.css';

interface Message {
  id: number;
  text: string;
  sender: 'bot' | 'user';
}

export const GeminiChatbot = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: '¡Hola! Soy tu asistente de belleza impulsado por IA. ¿Buscas hidratación profunda, anti-edad, o tienes alguna duda sobre nuestros ingredientes?', sender: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState('');

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const toggleChat = () => setIsOpen(!isOpen);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const newUserMsg: Message = { id: Date.now(), text: inputValue, sender: 'user' };
    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue('');

    // Simulate bot thinking and responding (To be connected to Gemini later)
    setTimeout(() => {
      const botResponse: Message = { 
        id: Date.now() + 1, 
        text: '¡Entendido! En la próxima fase me conectaré con Gemini para darte la recomendación perfecta basándome en tus necesidades exactas.', 
        sender: 'bot' 
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 1000);
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        className={`${styles.floatingBtn} ${isOpen ? styles.hidden : ''}`} 
        onClick={toggleChat}
      >
        <span className={styles.btnText}>¿Te oriento en elegir tu rutina skincare?</span>
        <div className={styles.iconCircle}>
          <MessageCircle size={24} />
        </div>
      </button>

      {/* Chat Window */}
      <div className={`${styles.chatWindow} ${isOpen ? styles.open : ''}`}>
        <div className={styles.chatHeader}>
          <div>
            <h3>K-Beauty AI Advisor</h3>
            <span className={styles.status}>En línea</span>
          </div>
          <button className={styles.closeBtn} onClick={toggleChat}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.chatBody}>
          {messages.map((msg) => (
            <div key={msg.id} className={`${styles.messageWrapper} ${msg.sender === 'user' ? styles.msgRight : styles.msgLeft}`}>
              <div className={styles.messageBubble}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <form className={styles.chatFooter} onSubmit={handleSend}>
          <input 
            type="text" 
            placeholder="Escribe tu duda aquí..." 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className={styles.chatInput}
          />
          <button type="submit" className={styles.sendBtn} disabled={!inputValue.trim()}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </>
  );
};
