import { forwardRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';

const InputWithModel = forwardRef((props, ref) => {
  const {
    id,
    type,
    placeholder,
    className,
    handleKeyDown,
    isAutoFocus = false,
    field,
    handleClick = () => {},
    disabled,
    icon,
  } = props;
  const defaultClassName =
    'w-full border-2 px-2 py-1 rounded outline-none focus:border-blue-400 focus:shadow-[0_0px_5px_2px_rgba(0,0,0,0.1)]';

  return (
    <div className={`${className} relative`}>
      <input
        {...field}
        className={`${defaultClassName}`}
        id={id}
        type={type}
        placeholder={placeholder}
        ref={ref}
        onKeyDown={handleKeyDown}
        autoFocus={isAutoFocus}
        disabled={disabled}
      />
      <button onClick={handleClick}>
        <FontAwesomeIcon
          className="text-white bg-primary w-5 py-2.5 p-2 rounded-r-md absolute right-[0px] top-0"
          icon={icon || faCaretDown}
        />
      </button>
    </div>
  );
});
InputWithModel.displayName = InputWithModel;
export default InputWithModel;
