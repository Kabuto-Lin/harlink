import React, { useState, createContext } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';

export const QuModalContext = createContext();

const _doQuModal = (
  sender = '',
  quModalingEvent,
  quModalInitedEvent,
  showQuModal = () => {},
) => {
  let thenable = {
    then: async () => {
      if (l_arg.cancel) {
        if (l_arg.message) {
          await Swal.fire({
            title: l_arg.message,
            icon: 'warning',
          });
        }
        return;
      }
      showQuModal(l_arg);
      if (quModalInitedEvent) {
        quModalInitedEvent(l_arg);
      }
    },
  };
  let l_arg = {
    oldRow: {},
    sender,
    message: '',
    cancel: false,
    async: false,
    defer: thenable,
  };

  if (quModalingEvent) {
    quModalingEvent(l_arg);
  }

  if (l_arg.async === false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * @param {*} show 控制顯示的state
 * @param {*} setShow setState
 * @param {*} title Modal Title
 * @param {*} submit 確定 function
 * @param {*} cancel 取消 function
 * @param {*} onClose 關閉事件
 * @param {*} children Modal顯示內容
 */
const QuModal = ({ show, setShow, onClose = () => {}, children }) => {
  /**
   * 關閉Modal
   */
  const closeModal = () => {
    if (onClose) {
      onClose();
    }
    setShow(false);
  };

  return createPortal(
    <div
      className={`${
        show ? 'opacity-100 visible' : 'opacity-0 invisible'
      } bg-[#1b1b1b8f] transition-all duration-300 z-[99]
            fixed inset-y-0 inset-x-0 flex mt-20`}
      onClick={() => closeModal()}
    >
      <div
        className={`${
          show ? 'translate-y-0' : 'translate-y-[-1000px]'
        } w-[90%] sm:w-[85%] md:w-[80%] lg:w-[75%] xl:w-[70%]  m-auto
            p-4 rounded-lg shadow-lg transition-all duration-[400ms]  bg-white`}
        onClick={(e) => e.stopPropagation()}
      >
        <main className="overflow-auto max-h-[calc(100vh-130px)]">
          {children !== null && React.cloneElement(children)}
        </main>
      </div>
    </div>,
    document.getElementById('root'),
  );
};

const QuBtn = ({
  sender = '',
  quModalingEvent,
  quModalCallbackedEvent,
  isMultiSelect = false,
  btnElement = null,
  children,
  optionalControls = {},
}) => {
  const [show, setShow] = useState(false);
  const [initialValue, setInitialValue] = useState(null);
  const [quModalInitedEvent, setQuModalInitedEvent] = useState(() => {});
  const [quModalingEventObject, setQuModalingEventObject] = useState(null);
  const onClick = () => {
    const args = { sender };
    if (quModalingEvent) {
      quModalingEvent(args);
    }
    setInitialValue(args.initialValue);
    _doQuModal(
      sender,
      quModalingEvent,
      quModalInitedEvent,
      (quModalingEventObject) => {
        setQuModalingEventObject(quModalingEventObject);
        setShow(true);
      },
    );
  };
  return (
    <>
      <QuModalContext.Provider
        value={{
          initialValue,
          show,
          setShow,
          sender,
          quModalCallbackedEvent,
          isMultiSelect,
          setQuModalInitedEvent,
          quModalingEventObject,
          optionalControls,
        }}
      >
        {btnElement ? (
          React.cloneElement(btnElement, { onClick })
        ) : (
          <button
            type="button"
            className="bg-primary h-[36px] px-3 rounded-md border rounded-l-[3px] ml-[-2px]"
            onClick={onClick}
          >
            <FontAwesomeIcon
              icon={faCaretDown}
              className="text-white"
            ></FontAwesomeIcon>
          </button>
        )}

        <QuModal
          show={show}
          setShow={setShow}
          sender={sender}
          onClose={() => {}}
        >
          {show ? children : null}
        </QuModal>
      </QuModalContext.Provider>
    </>
  );
};

QuModal.propTypes = {
  show: PropTypes.bool.isRequired,
  setShow: PropTypes.any.isRequired,
  sender: PropTypes.string.isRequired,
  onClose: PropTypes.func,
  children: PropTypes.any,
};

QuBtn.propTypes = {
  sender: PropTypes.string.isRequired,
  quModalingEvent: PropTypes.func,
  quModalCallbackedEvent: PropTypes.func,
  isMultiSelect: PropTypes.bool,
  btnElement: PropTypes.node,
  children: PropTypes.node,
  optionalControls: PropTypes.object,
};

export default QuModal;
export { QuBtn };
