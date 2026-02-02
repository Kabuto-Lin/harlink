import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

/**
 *
 * @param {*} label 按鈕文字
 * @param {*} icon Menu icon
 * @param {*} value 選項陣列
 * @param {*} position 開啟位置  left or right
 */
const Menu = ({ label, icon, value, position, iconPos = 'left', children }) => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  /**
   * 選項點擊事件
   * @param {object} option 選項物件
   */
  const handleOnClick = (option) => {
    setOpen(false);
    if (option.type === 'func' && option.function) {
      option.function();
    } else if (option.type === 'url' && option.url) {
      navigate(option.url);
    }
  };

  /**
   * 點擊元件外區域關閉選單
   * @param {Event} event
   */
  const handleClickOutside = (event) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target)
    ) {
      setOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={buttonRef}
        className="flex items-center bg-transparent text-[#43341B] text-xl font-bold py-2 rounded-lg gap-2 cursor-pointer"
        onClick={() => {
          setOpen(!open);
        }}
      >
        {iconPos === 'left' && icon}
        <span className="text-sm">{label}</span>
        {iconPos === 'right' && icon}
      </div>
      <div
        ref={dropdownRef}
        className={`absolute bg-white z-50 border-none shadow-md rounded 
        ${position === 'right' ? 'right-0' : 'left-0'} transition-all duration-[20ms] origin-top transform ${open ? 'scale-y-100' : 'scale-y-0'}`}
        style={{ minWidth: buttonRef.current?.offsetWidth }}
      >
        <ul className="whitespace-nowrap list-none p-0 m-0 ">
          {value.map((option, index) => (
            <li
              key={index}
              className={`py-3 px-3 hover:bg-gray-200 cursor-pointer `}
              onClick={() => {
                handleOnClick(option);
              }}
            >
              {option.icon}
              {option.label && <span className="ml-1">{option.label}</span>}
            </li>
          ))}
        </ul>
        {children}
      </div>
    </div>
  );
};

Menu.propTypes = {
  label: PropTypes.any,
  icon: PropTypes.element,
  position: PropTypes.oneOf(['left', 'right']),
  iconPos: PropTypes.oneOf(['left', 'right']),
  value: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.element,
      url: PropTypes.object,
      function: PropTypes.func,
      type: PropTypes.oneOf(['url', 'func']).isRequired,
    }),
  ).isRequired,
};

export default Menu;
