import React from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faXmark } from '@fortawesome/free-solid-svg-icons';

/**
 *
 * @param {*} show 控制顯示的state
 * @param {*} setShow setState
 * @param {*} title BModal Title
 * @param {*} submit 確定 function
 * @param {*} cancel 取消 function
 * @param {*} children Modal顯示內容
 */
const BModal = ({ show, setShow, title, submit, cancel, children, footer, className, zIndex }) => {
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

  return (
    <div
      className={`${show ? 'opacity-100 visible' : 'opacity-0 invisible'} bg-[#0000008f] transition-all duration-300 
            fixed inset-y-0 inset-x-0 flex overflow-auto ${zIndex ? zIndex : 'z-[99]'} `}
    >
      <div
        className={`${show ? 'translate-y-[0px]' : 'translate-y-[-1000px]'} w-auto min-w-96 m-auto max-h-[100vh] overflow-auto
            xl:max-w-[80%] 2xl:xl:max-w-[75%] p-4 rounded-lg shadow-lg transition-all duration-[400ms] bg-white ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="relative border-b-2 border-solid border-gray-300 pb-3">
          <h2 className="text-center text-lg font-semibold">{title}</h2>
          <button
            className="modal-svg-delete-background absolute top-0 right-0 box-content w-4 h-4 p-1 text-black opacity-50 bg-transparent border-0 rounded-sm"
            onClick={() => setShow(false)}
            style={{
              background: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23000'%3e%3cpath d='M.293.293a1 1 0 011.414 0L8 6.586 14.293.293a1 1 0 111.414 1.414L9.414 8l6.293 6.293a1 1 0 01-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 01-1.414-1.414L6.586 8 .293 1.707a1 1 0 010-1.414z'/%3e%3c/svg%3e")`,
              backgroundPosition: 'center',
              backgroundSize: '1em auto',
              backgroundRepeat: 'no-repeat',
            }}
          ></button>
        </header>

        <main className="border-b-2 border-gray-300 py-5 ">{clonedChildren}</main>

        <footer className={`py-4 pb-0 flex justify-center ${footer ? 'hidden' : ''} `}>
          <button
            className="bg-blue-500 text-white font-bold py-2 px-4 rounded mr-2 float-right"
            onClick={handleOnConfirmClick}
          >
            <FontAwesomeIcon icon={faCheck} /> 確定
          </button>
          <button
            className="bg-gray-500 text-white font-bold py-2 px-4 rounded mr-2 float-right"
            onClick={handleOnCancelClick}
          >
            <FontAwesomeIcon icon={faXmark} /> 取消
          </button>
        </footer>
      </div>
    </div>
  );
};

BModal.propTypes = {
  title: PropTypes.any,
  show: PropTypes.bool.isRequired,
  setShow: PropTypes.any.isRequired,
  submit: PropTypes.func,
  cancel: PropTypes.func,
};
export default BModal;
