import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, MessageCircle, Phone } from 'lucide-react';

const ChatMessage = ({ message, onTriggerLead, onWhatsAppClick }) => {
  const navigate = useNavigate();
  const isUser = message.sender === 'user';

  const handleAction = (action) => {
    if (action.type === 'route') {
      navigate(action.path);
    } else if (action.type === 'lead_trigger') {
      onTriggerLead?.();
    }
  };

  return (
    <div className={`ttz-bot-msg ${isUser ? 'ttz-bot-msg--user' : 'ttz-bot-msg--bot'}`}>
      <div className="ttz-bot-msg__bubble">
        <div className="ttz-bot-msg__text">{message.text}</div>

        {!isUser && Array.isArray(message.actions) && message.actions.length > 0 && (
          <div className="ttz-bot-msg__actions">
            {message.actions.map((act, idx) => {
              if (act.type === 'whatsapp') {
                return (
                  <a
                    key={idx}
                    href={act.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ttz-bot-action ttz-bot-action--whatsapp"
                    onClick={() => onWhatsAppClick?.()}
                  >
                    <MessageCircle size={13} aria-hidden="true" />
                    <span>{act.label}</span>
                  </a>
                );
              }
              if (act.type === 'tel') {
                return (
                  <a key={idx} href={act.url} className="ttz-bot-action">
                    <Phone size={13} aria-hidden="true" />
                    <span>{act.label}</span>
                  </a>
                );
              }
              if (act.type === 'link') {
                return (
                  <a
                    key={idx}
                    href={act.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ttz-bot-action"
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                    <span>{act.label}</span>
                  </a>
                );
              }
              return (
                <button
                  key={idx}
                  type="button"
                  className="ttz-bot-action"
                  onClick={() => handleAction(act)}
                >
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;

