import React from 'react';
import { MessageSquare, X } from 'lucide-react';

const ChatbotLauncher = ({ isOpen, onToggle, assistantName, hasUnread }) => {
  return (
    <button
      type="button"
      className={`ttz-bot-launcher ${isOpen ? 'ttz-bot-launcher--open' : ''}`}
      onClick={onToggle}
      aria-label={isOpen ? `Close ${assistantName}` : `Open ${assistantName}`}
      aria-expanded={isOpen}
      aria-controls="ttz-chatbot-dialog"
    >
      <span className="ttz-bot-launcher__icon" aria-hidden="true">
        {isOpen ? <X size={21} /> : <MessageSquare size={21} />}
      </span>
      {!isOpen && hasUnread && (
        <span className="ttz-bot-launcher__badge" aria-hidden="true" />
      )}
    </button>
  );
};

export default ChatbotLauncher;

