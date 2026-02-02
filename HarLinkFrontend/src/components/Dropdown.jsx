import { useEffect, useRef, useState, forwardRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faTimes } from '@fortawesome/free-solid-svg-icons';
import { createPortal } from 'react-dom';

// 偵測元素之外的點擊
const useOutsideClick = (ref, handler) => {
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        handler();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [ref, handler]);
};

const Input = ({
  type,
  value,
  clearButton,
  setValue,
  placeholder,
  className,
  isAutoFocus,
  disabled,
}) => {
  const defaultClassName =
    'border-2 px-2 py-1 rounded outline-none focus:border-blue-400 focus:shadow-[0_0px_5px_2px_rgba(0,0,0,0.1)]';

  const clearInput = () => {
    setValue('');
  };

  return (
    <div className="relative w-full">
      <input
        className={`${className} ${defaultClassName}`}
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        autoFocus={isAutoFocus}
        disabled={disabled}
      />
      {clearButton && value && !disabled && (
        <button onClick={clearInput} className="absolute right-2 top-[0.35rem] opacity-50">
          <FontAwesomeIcon icon={faTimes} />
        </button>
      )}
    </div>
  );
};

const mockDropDownData = [
  {
    KEY: '',
    DESC: '--請選擇--',
  },
];

const Dropdown = forwardRef(
  (
    {
      id,
      title = 'Select',
      data = [],
      position = 'bottom-left',
      selectedId,
      onSelect,
      className,
      addInputWithFilter,
      handleKeyDown,
      handleParentChange,
      field,
      // control,
      disabled,
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [showInput, setShowInput] = useState(false);
    const [showData, setShowData] = useState([]);
    const [selectedItem, setSelectedItem] = useState(() =>
      selectedId ? showData.find((item) => item.KEY === selectedId) : '',
    );
    const [inputValue, setInputValue] = useState('');
    const dropdownRef = useRef(null);
    const listItemRefs = useRef({}); // 儲存每個 li 元素的 ref

    useEffect(() => {}, [showData]);

    useEffect(() => {
      if (data.length === 1) {
        if (data[0].KEY !== '') {
          handleChange1(data[0]);
        }
      } else if (data.length === 2) {
        if (data[0].KEY === '' && data[1].KEY !== '') {
          handleChange1(data[1]);
        }
      }
      setShowData(data.length > 0 ? data : mockDropDownData);
    }, [data]);

    useEffect(() => {
      if (isOpen && selectedItem?.KEY && listItemRefs.current[selectedItem.KEY]) {
        // 滾動特效-滑到選中的項目
        //   listItemRefs.current[selectedItem.KEY].scrollIntoView({
        //     behavior: 'smooth',
        //     block: 'start',
        //   });
        listItemRefs.current[selectedItem.KEY].focus(); // 自動聚焦選中的項目
      }
    }, [isOpen, selectedItem]); // 監聽 isOpen 和 selectedItem 變化

    useOutsideClick(dropdownRef, () => {
      setIsOpen(false), setShowInput(false);
    });

    useEffect(() => {
      // console.log(field)
      if (field?.value) {
        const newSelectedItem = showData.find(
          (item) => (item.KEY ?? '').toString() === (field.value ?? '').toString(),
        );
        const _newSelectedItem = showData.find((item) => item.KEY === field.value);
        setSelectedItem(
          newSelectedItem ? newSelectedItem : _newSelectedItem ? _newSelectedItem : '',
        );
      } else {
        setSelectedItem('');
      }
    }, [field?.value, showData]);

    const handleChange1 = (item) => {
      setShowInput(false);
      setSelectedItem(item);
      onSelect?.(item.KEY);
      // 安全檢查 field 是否存在
      if (field?.onChange) {
        field.onChange(item.KEY);
      }
      setIsOpen(false);
    };

    const handleChange = (item) => {
      setShowInput(false);
      setSelectedItem(item);
      onSelect?.(item.KEY);
      // 安全檢查 field 是否存在  
      if (field?.onChange) {
        field.onChange(item.KEY);
      }
      setIsOpen(false);
      handleParentChange?.(item);
    };

    //根據需求設定下拉清單的位置
    const getPositionClassName = (position) => {
      const positionClasses = {
        'top-right': 'bottom-full right-0 mb-1',
        'top-left': 'bottom-full left-0 mb-1',
        'bottom-right': 'top-full right-0 mt-1',
        'bottom-left': 'top-full left-0 mt-1',
      };
      return positionClasses[position] || positionClasses['bottom-left'];
    };

    const handleOnClick = () => {
      if (disabled) return;
      setShowInput(true); //切換成input
      setIsOpen((prev) => !prev);
    };

    const filterDropDownData = (data, filterWord) => {
      if (!filterWord) return data;

      return data.filter((item) => item.DESC.toLowerCase().includes(filterWord.toLowerCase()));
    };

    const searchInputOnChange = (value) => {
      setInputValue(value);
      const filterData = filterDropDownData(data, value);
      setShowData(filterData);
    };

    const internalHandleKeyDown = (event) => {
      // 處理內部的onKeyDown事件，按enter打開選單
      if (event.key === 'Enter') {
        setIsOpen(true);
        setShowInput(true);
      }
    };

    const DropdownButton = (
      <button
        {...field}
        id={id}
        aria-label="Toggle dropdown"
        aria-haspopup="true"
        aria-expanded={isOpen}
        type="button"
        onClick={handleOnClick}
        className={`flex justify-between items-center gap-5 rounded w-full py-2 px-4 border-2 ${
          disabled
            ? 'text-gray-500 border-gray-300 bg-gray-100 cursor-not-allowed'
            : 'text-black border-gray-400'
        }`}
        ref={ref}
        onKeyDown={(event) => {
          // internalHandleKeyDown(event); //註解就可以按enter一直跳下一格
          handleKeyDown?.(event); // 调用父组件传递的handleKeyDown函数
        }}
        disabled={disabled}
      >
        <span className="flex items-center leading-snug md:leading-none">
          {selectedItem?.DESC || title}
          <FontAwesomeIcon
            className={`absolute right-0 px-2 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            icon={faChevronDown}
          />
        </span>
      </button>
    );

    return (
      <div ref={dropdownRef} className={`relative ${className}`}>
        {addInputWithFilter ? (
          showInput ? (
            <Input
              type="text"
              value={inputValue}
              clearButton
              setValue={(value) => {
                searchInputOnChange(value);
              }}
              placeholder="請輸入篩選條件"
              className="w-full outline-none border-2 border-slate-400 bg-transparent rounded focus:shadow-[0_0px_5px_2px_rgba(96,165,250,0.5)]"
              isAutoFocus={true}
              disabled={disabled}
            />
          ) : (
            DropdownButton
          )
        ) : (
          DropdownButton
        )}

        {/* Open 展開下拉內容*/}
        {isOpen &&
          createPortal(
            <div
              aria-label="Dropdown menu"
              style={{
                top: dropdownRef.current?.getBoundingClientRect().bottom + window.scrollY,
                left: dropdownRef.current?.getBoundingClientRect().left + window.scrollX,
                width: dropdownRef.current?.offsetWidth,
                zIndex: 99,
              }}
              className={`absolute bg-gray-100 w-full max-h-52 overflow-y-auto py-3 rounded shadow-md z-10 transition-transform ${getPositionClassName(
                position,
              )}`}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <ul role="select" className="leading-8 md:leading-10 ">
                {showData.map((item) => (
                  <li
                    key={item.KEY}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChange(item);
                    }}
                    className={`flex items-center cursor-pointer hover:bg-gray-200 px-3 ${
                      selectedItem?.KEY === item.KEY ? 'bg-gray-300' : ''
                    }`}
                    ref={(el) => {
                      listItemRefs.current[item.KEY] = el;
                    }} // 為每個項目設置 ref
                    tabIndex={0} // 讓 li 元素可以被 focus
                  >
                    <span>{item.DESC}</span>
                  </li>
                ))}
              </ul>
            </div>,
            document.body,
          )}
      </div>
    );
  },
);

Dropdown.displayName = Dropdown;
export default Dropdown;
