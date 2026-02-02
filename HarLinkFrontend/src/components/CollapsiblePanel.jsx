// YMA002Q 使用 可摺疊面板元件
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';

const CollapsiblePanel = ({
  title,
  children,
  color = 'blue',
  defaultOpen = false,
  contentClassName = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const colorClasses = {
    red: {
      border: 'border-red-300',
      bg: 'bg-red-50',
      hover: 'hover:bg-red-100',
      text: 'text-red-700',
    },
    blue: {
      border: 'border-blue-300',
      bg: 'bg-blue-50',
      hover: 'hover:bg-blue-100',
      text: 'text-blue-700',
    },
    green: {
      border: 'border-green-300',
      bg: 'bg-green-50',
      hover: 'hover:bg-green-100',
      text: 'text-green-700',
    },
  };

  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <div className={`border ${colors.border} rounded-lg overflow-hidden mb-2`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full ${colors.bg} ${colors.hover} p-4 flex justify-between items-center transition-colors duration-150`}
      >
        <div className="flex-1 text-left">{title}</div>
        <FontAwesomeIcon
          icon={isOpen ? faChevronUp : faChevronDown}
          className={`${colors.text} ml-2`}
        />
      </button>
      {isOpen && <div className={`border-t ${colors.border} ${contentClassName}`}>{children}</div>}
    </div>
  );
};

export default CollapsiblePanel;
