import { forwardRef, useState, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

/**
 * Input component
 * @param {string} id - The id of the input
 * @param {string} type - The type of the input
 * @param {string} value - The value of the input
 * @param {function} setValue - useState的setValue，目前已經沒有使用了
 * @param {string} placeholder - The placeholder of the input
 * @param {string} className - The class name of the input
 * @param {boolean} isShowThousandsComma - 是否顯示千分位
 * @param {function} handleKeyDown - 處理key down 的 event
 * @param {boolean} clearButton - 是否顯示input的X按鈕，預設為true
 * @param {boolean} isAutoFocus - 需要連續focus input的時候使用，預設為false
 * @param {object} field - React Hook Form 的資料
 */

const Input = forwardRef(
  (
    {
      id,
      type,
      value,
      setValue,
      placeholder,
      className,
      isShowThousandsComma,
      handleKeyDown,
      handleKeyUp,
      clearButton = true,
      isAutoFocus = false,
      field,
      disabled=false,
      maxLength,
    },
    ref,
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef(null);

    // 遮罩功能function
    function maskString(value, start = 0, end = value.length - 1) {
      let maskedValue = '';
      for (let i = 0; i < value.length; i++) {
        if (i >= start && i <= end) {
          maskedValue += '*'; // 在指定範圍內的字元替換成星號
        } else {
          maskedValue += value[i]; // 其他字元保持原樣
        }
      }
      return maskedValue;
    }

    //输入值变化時處裡千分位
    const handleMoneyChange = (e) => {
      const inputValue = e.target.value;
      const rawValue = inputValue.replace(/,/g, ''); // 移除千分位的逗号
      const isValidNumber = !isNaN(rawValue) || rawValue === '' || rawValue.endsWith('.'); // 验证输入是否为数字或以小数点结尾

      if (isValidNumber) {
        // 更新未格式化的值
        field.onChange(rawValue);

        // 仅在失焦时格式化显示值
        e.target.value = rawValue;
      }
    };

    const handleMoneyBlur = (e) => {
      setIsFocused(false);
      const rawValue = e.target.value.replace(/,/g, '');
      const formattedValue = isShowThousandsComma ? format(rawValue) : rawValue;
      field.onBlur(formattedValue);
      e.target.value = formattedValue;
    };

    // 格式化千分位
    function format(value) {
      if (!value) return '';

      // 移除所有非数字和非小数点的字符
      value = value.replace(/[^\d.]/g, '');

      // 如果只有小数点，显示 "0."
      if (value === '.') {
        return '0.';
      }

      // 保留小数点结尾的情况
      if (value.endsWith('.')) {
        return (
          new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          }).format(value.slice(0, -1)) + '.' // 去掉最后一个点
        );
      }

      // 保留小数点后面部分输入的零
      const [integerPart, decimalPart] = value.split('.');

      if (decimalPart !== undefined) {
        return (
          new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          }).format(integerPart) +
          '.' +
          decimalPart.slice(0, 5)
        );
      }

      // 转换为浮点数并格式化
      const floatValue = parseFloat(value);

      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 5,
      }).format(floatValue);
    }

    // 點擊欄位，自动全选内容
    const handleMoneyClick = (e) => {
      e.target.select();
    };

    // 清除輸入框內容
    const clearInput = (e) => {
      e.preventDefault();
      e.stopPropagation();
      field.onChange('');
      inputRef.current?.focus(); //自動聚焦
    };

    //合併內外部ref
    function mergeRefs(...refs) {
      return (node) => {
        refs.forEach((ref) => {
          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        });
      };
    }

    // Input元件組
    const InputGroup = () => {
      let tempValue = value;
      // if (maskParams?.mask) {
      //   tempValue = maskString(value, maskParams?.start, maskParams?.end);
      // } else {
      //   tempValue = value;
      // }

      const defaultClassName = `border-2 px-2 py-1 rounded outline-none focus:border-blue-400 focus:shadow-[0_0px_5px_2px_rgba(0,0,0,0.1)] w-full ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${className}`;

      const defaultInput = (
        <div className="relative w-full">
          <input
            {...field}
            className={`${className} ${defaultClassName}`}
            id={id}
            type={type}
            value={field?.value == 0 ? (field?.value) : (field?.value || '')}
            // onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            ref={mergeRefs(inputRef, ref)}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            autoFocus={isAutoFocus}
            disabled={disabled}
            maxLength={maxLength}
            
          />
          {clearButton && field && (
            <button
              onClick={clearInput}
              className="absolute right-2 top-1/2 -translate-y-1/2 scale-90 opacity-50"
            >
              {!disabled && <FontAwesomeIcon icon={faXmark} />}
            </button>
          )}
        </div>
      );

      switch (type) {
        case 'text':
        case 'password':
        case 'email':
        case 'number':
        case 'tel':
          return defaultInput;

        case 'money':
          return (
            <input
              {...field}
              className={`${className} ${defaultClassName} text-right`}
              id={id}
              type="text"
              value={isFocused ? field?.value : format(field?.value)}
              onFocus={() => setIsFocused(true)} // 输入时不格式化
              onChange={handleMoneyChange}
              onBlur={handleMoneyBlur}
              onClick={handleMoneyClick}
              placeholder={placeholder}
              ref={mergeRefs(inputRef, ref)}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              disabled={disabled}
              maxLength={maxLength}
              defaultValue=""

            />
          );

        case 'date':
          return (
            <input
              {...field}
              className={`${className} ${defaultClassName}`}
              id={id}
              type="date"
              // value={field?.value}
              // onChange={(e) => setValue(e.target.value)}
              placeholder={placeholder}
              ref={mergeRefs(inputRef, ref)}
              disabled={disabled}
              maxLength={maxLength}
            />
          );

        case 'checkbox':
          return (
            <input
              {...field}
              className={`${className} w-4 h-4`}
              type="checkbox"
              checked={field?.value}
              onChange={(e) => field?.onChange(e.target.checked)}
              disabled={disabled}
            />
          );

        case 'file':
          return (
            <input
              className={`${className} ${defaultClassName}`}
              id={id}
              type={type}
              value={tempValue}
              onChange={(e) => setValue(e.target)}
              placeholder={placeholder}
            />
          );

        default:
          defaultInput;
      }
    };

    return InputGroup();
  },
);

Input.displayName = Input;
export default Input;
