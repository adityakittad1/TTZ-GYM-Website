import React from 'react';

const QuickReplies = ({ items = [], onSelect }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="ttz-bot-quick" role="group" aria-label="Suggested questions">
      {items.map((label) => (
        <button
          key={label}
          type="button"
          className="ttz-bot-quick__chip"
          onClick={() => onSelect(label)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default QuickReplies;

