import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTrashCan,
  faGear,
  faBackwardStep,
  faChevronLeft,
  faChevronRight,
  faForwardStep,
  faFloppyDisk,
  faRotateLeft,
  faPenToSquare,
  faCircleArrowLeft,
} from '@fortawesome/free-solid-svg-icons';
import Button from '../components/Button';

// 按钮配置
const toolbarButtonConfig = [
  {
    condition: 'isEdit',
    true: { icon: faPenToSquare, label: '修改', action: 'onEdit' },
    false: { icon: faFloppyDisk, label: '儲存', action: 'onSave' },
  },
  {
    icon: faRotateLeft,
    label: '還原',
    action: 'onReset',
  },
  {
    icon: faTrashCan,
    label: '刪除',
    action: 'delete',
  },
  {
    icon: faCircleArrowLeft,
    label: '返回',
    action: 'goBack',
  },
  {
    icon: faBackwardStep,
    label: '',
    action: () => 'first',
    condition: 'isFirst',
    disabled: true,
  },
  {
    icon: faChevronLeft,
    label: '',
    action: () => 'back',
    condition: 'isFirst',
    disabled: true,
  },
  {
    icon: faChevronRight,
    label: '',
    action: () => 'next',
    condition: 'isLast',
    disabled: true,
  },
  {
    icon: faForwardStep,
    label: '',
    action: () => 'last',
    condition: 'isLast',
    disabled: true,
  },
];

// 动态生成按钮的函数
const renderToolbarButtons = ({
  isNotSave,
  isEdit,
  isFirst,
  isLast,
  goBack,
  goFunction,
  handleSubmit,
  notification,
  onReset,
  onSave,
  onEdit,
}) => {
  // 定义 actions，用于按钮点击时调用的函数
  const actions = { onEdit, onSave, onReset, goBack, goFunction };

  return toolbarButtonConfig.map((config, index) => {
    const { condition, icon, label, action, disabled } = config;

    // 根据 condition 确定是否禁用或者切换图标/标签
    let isConditionMet = false;
    if (condition === 'isEdit') {
      isConditionMet = isEdit;
    } else if (condition === 'isFirst') {
      isConditionMet = isFirst;
    } else if (condition === 'isLast') {
      isConditionMet = isLast;
    }

    // 如果 config 中存在 true/false 对象，使用匹配的配置
    const buttonConfig = config[isConditionMet ? 'true' : 'false'] || config;

    // 渲染按钮
    return (
      <Button
        key={index}
        leftIcon={buttonConfig.icon || icon}
        label={buttonConfig.label || label}
        className={`w-[104px] ${
          disabled && isConditionMet ? 'bg-gray-400 cursor-not-allowed' : ''
        }`}
        notification={notification}
        disabled={disabled && isConditionMet} // 根据 disabled 和条件动态禁用按钮
        onClick={
          handleSubmit
            ? handleSubmit((data) => actions[buttonConfig.action](data)) // 点击事件绑定到正确的函数
            : () => actions[buttonConfig.action]()
        }
      />
    );
  });
};

export const renderToolbar = ({
  title,
  isNotSave,
  isEdit,
  isDelete,
  isFirst,
  isLast,
  goBack,
  goFunction,
  notification,
  handleSubmit,
  onReset,
  onSave,
  onEdit,
  onDelete,
  children,
  customButtons,
  isAddMData,
  isBack = true,
  isUpload = false,
  onUpload = null
}) => {
  return (
    <>
      {title ? (
        <div className="mb-4 text-2xl">
          <FontAwesomeIcon icon={faGear} className="mr-2" />
          {title}
        </div>
      ) : null}
      <div className="flex justify-between w-full">
        <div className="h-full my-auto flex gap-2">
          {!isNotSave && (
            <>
              {isEdit ? (
                <Button
                  leftIcon={faPenToSquare}
                  label="修改"
                  className="w-[104px]"
                  notification={notification}
                  onClick={handleSubmit((data) => onEdit(data))}
                />
              ) : (
                <Button
                  leftIcon={faFloppyDisk}
                  label="儲存"
                  className="w-[104px]"
                  notification={notification}
                  onClick={handleSubmit((data) => onSave(data))}
                />
              )}
              <Button leftIcon={faRotateLeft} label="還原" className="w-[104px]" onClick={onReset} />
            </>
          )}
          
          {isUpload && (
            <Button
              leftIcon={faUpload}
              label="上傳"
              className="w-[104px]"
              onClick={handleSubmit((data) => onUpload(data))}
            />
          )}
          
          {isDelete && (
            <Button
              leftIcon={faTrashCan}
              label="刪除"
              className="w-[104px]"
              onClick={handleSubmit((data) => onDelete(data))}
            />
          )}

          {/* 自定義按鈕 */}
          {customButtons &&
            customButtons.map((btnConfig, index) => (
              <Button
                key={index}
                leftIcon={btnConfig.icon}
                label={btnConfig.label}
                className={btnConfig.className || 'w-[104px]'}
                onClick={btnConfig.onClick}
                disabled={btnConfig.disabled}
              />
            ))}

          {children}
        </div>

        {/* <div className="h-full my-auto">
          {center}
        </div> */}

          
          {isBack && (
            <div className="h-full my-auto">
              <Button
                leftIcon={faCircleArrowLeft}
                label="返回"
                className=" w-[104px]"
                onClick={() => goBack()}
              />
            </div>
          )}
      </div>
      {/* 上下筆資料按鈕列，新增狀態不顯示 */}
      {!isAddMData && (
        <div className="flex justify-between w-full">
          <div className="h-full my-auto flex gap-2 mt-2">
            <Button
              leftIcon={faBackwardStep}
              className={`w-[104px] ${isFirst ? 'bg-gray-400 cursor-not-allowed' : ''}`}
              disabled={isFirst}
              onClick={() => {
                goFunction('first');
              }}
            />
            <Button
              leftIcon={faChevronLeft}
              className={`w-[104px] ${isFirst ? 'bg-gray-400 cursor-not-allowed' : ''}`}
              disabled={isFirst}
              onClick={() => {
                goFunction('back');
              }}
            />
          </div>
          <div className="h-full my-auto flex gap-2 mt-2">
            <Button
              leftIcon={faChevronRight}
              className={`w-[104px] ${isLast ? 'bg-gray-400 cursor-not-allowed' : ''}`}
              disabled={isLast}
              onClick={() => {
                goFunction('next');
              }}
            />
            <Button
              leftIcon={faForwardStep}
              className={`w-[104px] ${isLast ? 'bg-gray-400 cursor-not-allowed' : ''}`}
              disabled={isLast}
              onClick={() => {
                goFunction('last');
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};

// export default renderToolbarButtons;
