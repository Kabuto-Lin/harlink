// YMA002Q 使用 按鈕元件
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Button = ({
  label,
  onClick,
  className = '',
  leftIcon,
  rightIcon,
  disabled = false,
  type = 'button',
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-150 ${className}`}
    >
      {leftIcon && <FontAwesomeIcon icon={leftIcon} className="mr-2" />}
      {label}
      {rightIcon && <FontAwesomeIcon icon={rightIcon} className="ml-2" />}
    </button>
  );
};

export default Button;
