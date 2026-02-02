import React from 'react';
import PropTypes from 'prop-types';

/**
 *
 * @param {Array} items 選項資料，為array of object，text為顯示的文字，value為選的值，disabled為此選項是否要被禁止選取
 * @param {string} selectedValue 將選中的選項值帶入綁定的值
 * @param {Function} onSelectedValue 綁定的選中值
 * @param {boolean} disabled 此RadioGroup是否要全部被禁止選取
 */
const RadioGroup = ({
  //#region Checkbox的onChange事件
  /**
   * Checkbox的onChange事件
   * @param {Event} e DOM的event object
   */
  items = [],
  selectedValue = '',
  onSelectedValue = () => {},
  disabled = false,
  className = '',
  field = null,
}) => {
  const handleOnChange = (e) => {
    if (field) {
      field.onChange(e.target.value);
    } else if (onSelectedValue) {
      onSelectedValue(e.target.value);
    }
  };

  return (
    <div className={`flex gap-4 ${className}`}>
      {items.map((item, index) => (
        <Radio
          key={`${item.value}-${index}`}
          text={item.text}
          value={item.value}
          onChange={handleOnChange}
          disabled={disabled || item.disabled}
          checked={
            field ? field.value === item.value.toString() : selectedValue === item.value.toString()
          }
        />
      ))}
    </div>
  );
};
/**
 *
 * @param {string} text 要顯示的文字
 * @param {string} value 選的值
 * @param {Function} onChange 一般input radio的onChange
 * @param {boolean} disabled 此選項是否要被禁止選取
 * @param {boolean} checked 顯示是否要被勾選
 */

const Radio = React.memo(({ text, value, onChange, disabled = false, checked = false }) => {
  return (
    <label
      className={`flex gap-1 font-[400] items-center ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <input
        type="radio"
        value={value}
        onChange={onChange}
        checked={checked}
        disabled={disabled}
        className="cursor-pointer disabled:cursor-not-allowed h-4 w-4"
      />
      <span className="ml-2">{text}</span>
    </label>
  );
});

Radio.displayName = 'Radio';

RadioGroup.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      text: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      disabled: PropTypes.bool,
    }),
  ).isRequired,
  disabled: PropTypes.bool,
  onSelectedValue: (props, propName, componentName) => {
    if (!props.field && typeof props[propName] !== 'function') {
      return new Error(
        `The prop \`${propName}\` is marked as required in \`${componentName}\` when \`field\` is not provided.`,
      );
    }
  },
  selectedValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
  field: PropTypes.object,
};

Radio.propTypes = {
  text: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  checked: PropTypes.bool,
};

export default RadioGroup;
