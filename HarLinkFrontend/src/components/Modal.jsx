// YMA002Q 使用 彈窗元件
import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faXmark, faTimes } from '@fortawesome/free-solid-svg-icons';

/**
 *
 * @param {*} show 控制顯示的state
 * @param {*} setShow setState
 * @param {*} title Modal Title
 * @param {*} submit 確定 function
 * @param {*} cancel 取消 function
 * @param {*} children Modal顯示內容
 */
const Modal = ({ show, setShow, title, submit, cancel, children, footer, className, zIndex }) => {
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  /**
   * 取消點擊
   */
  const handleOnCancelClick = () => {
    if (cancel && cancel()) {
      setShow(false);
    }
    setShow(false);
  };

  /**
   * 確定點擊
   */
  const handleOnConfirmClick = () => {
    if (submit && submit()) {
      setShow(false);
    }
  };

  // Clone children and pass setShow as prop
  const clonedChildren = React.Children.map(children, (child) => {
    // 只将 setShow 传递给自定义组件
    if (typeof child.type === 'function' || typeof child.type === 'object') {
      return React.cloneElement(child, { setShow });
    }
    // 对于原生元素（如 <div> 等），保持原样
    return child;
  });

  if (!show) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 ${zIndex ? zIndex : 'z-[99]'} `}
      onClick={() => setShow(false)}
    >
      <div
        className={`bg-white rounded-lg shadow-xl max-h-[90vh] flex flex-col ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <button
            onClick={() => setShow(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FontAwesomeIcon icon={faTimes} className="text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">{clonedChildren}</div>

        {/* Footer */}
        {footer && (
          <div className="flex justify-end gap-3 p-6 border-t">
            <button
              onClick={() => setShow(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              關閉
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

Modal.propTypes = {
  title: PropTypes.any,
  show: PropTypes.bool.isRequired,
  setShow: PropTypes.any.isRequired,
  submit: PropTypes.func,
  cancel: PropTypes.func,
};
export default Modal;
