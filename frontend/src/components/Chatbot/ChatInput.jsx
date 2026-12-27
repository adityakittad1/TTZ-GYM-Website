import React, { useState } from 'react';
import { Send } from 'lucide-react';

const ChatInput = ({ onSend, inputRef }) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <form className="ttz-bot-input" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        type="text"
        className="ttz-bot-input__field"
        placeholder="Ask about plans, timings, ladies' floor..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Type your message"
        maxLength={300}
      />
      <button
        type="submit"
        className="ttz-bot-input__send"
        disabled={!value.trim()}
        aria-label="Send message"
      >
        <Send size={16} aria-hidden="true" />
      </button>
    </form>
  );
};

export default ChatInput;

