import { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import PropTypes from 'prop-types';
import {
  faAngleLeft,
  faAngleRight,
  faXmark,
  faCalendarDays,
  faClock,
} from '@fortawesome/free-solid-svg-icons';

/**
 * 轉成指定format格式字串，locale = tw 轉成民國年
 * @param {String} format 格式
 * @param {String} locale 語言環境
 * @returns format格式字串
 */
Date.prototype.format = function (format, locale) {
  let date = this;
  let day = date.getDate();
  let month = date.getMonth() + 1;
  let year = date.getFullYear();
  format = format.replace('dd', day < 10 ? '0' + day : day);
  format = format.replace('mm', month < 10 ? '0' + month : month);
  format = format.replace('yyyy', locale === 'tw' ? year - 1911 : year);
  return format;
};

/**
 * Calendar常數
 */
const calendarSetting = Object.freeze({
  type: {
    //function判斷檢查哪種格式用
    value: '1',
    display: '2',
  },
  valueFormat: 'yyyy-mm-dd', //value格式
  displayFormat: 'yyyy/mm/dd', //顯示格式
  valueFormatSplitText: '-', //value格式 分割符號
  displayFormatSplitText: '/', //顯示格式 分割符號
  regexValue: /^\d{4}-\d{2}-\d{2}$/, // value格式 regex檢查format
  regexValueTW: /^\d{1,3}-\d{2}-\d{2}$/, // value格式 regex檢查format 民國年
  regexDisplay: /^\d{4}\/\d{2}\/\d{2}$/, // 顯示格式 regex檢查format
  regexDisplayTW: /^\d{1,3}\/\d{2}\/\d{2}$/, // 顯示格式 regex檢查format 民國年
  localeTW: 'tw', //民國年prop
  selectYearsRange: 20, //年份下拉一次顯示多少年份
  dateRangeSplitText: ' ~ ', // DateRange 顯示字串 分割符號
});

/**
 *
 * @param {String} dateString 日期字串 (locale = tw 要傳入民國年日期字串)
 * @param {String} type      1 => -符號隔開  2 => /格開
 * @param {String} locale  語言環境
 * @returns 錯誤日期回傳false 正確回傳Date物件(西元)
 */
const calendarIsValidDate = (dateString, type, locale) => {
  if (!dateString) {
    return false;
  }
  //#region regex格式檢查
  let regEx;
  switch (type) {
    case calendarSetting.type.value:
      regEx =
        locale === calendarSetting.localeTW
          ? calendarSetting.regexValueTW
          : calendarSetting.regexValue;
      break;
    case calendarSetting.type.display:
      regEx =
        locale === calendarSetting.localeTW
          ? calendarSetting.regexDisplayTW
          : calendarSetting.regexDisplay;
      break;
    default:
      regEx =
        locale === calendarSetting.localeTW
          ? calendarSetting.regexValueTW
          : calendarSetting.regexValue;
      break;
  }
  if (!dateString.match(regEx)) {
    return false;
  }
  //#endregion

  //#region 年份轉換

  if (locale === calendarSetting.localeTW) {
    let formatChar = type === calendarSetting.type.value ? '-' : '/';
    let dateArray = dateString.includes('-') ? dateString.split('-') : dateString.split('/');
    dateString = `${parseInt(dateArray[0]) + 1911}${formatChar}${dateArray[1]}${formatChar}${dateArray[2]}`;
  }

  //#endregion

  dateString = dateString.replaceAll(
    calendarSetting.displayFormatSplitText,
    calendarSetting.valueFormatSplitText,
  );
  let d = new Date(
    dateString.replaceAll(
      calendarSetting.displayFormatSplitText,
      calendarSetting.valueFormatSplitText,
    ),
  );
  let dNum = d.getTime();
  if (!dNum && dNum !== 0) {
    return false;
  }

  if (d.toISOString().slice(0, 10) !== dateString) {
    return false;
  }
  return d;
};

/**
 * 檢查是否在限制大小日期內
 * @param {String} _min  最小日期 (locale = tw 傳入民國年日期字串)
 * @param {String} _max  最大日期 (locale = tw 傳入民國年日期字串)
 * @param {String} _dateString 需比較之日期 (locale = tw 傳入民國年日期字串)
 * @param {String} locale  語言環境
 * @returns
 */
const calendarisEnableDate = (_min, _max, _dateString, locale) => {
  let minD = calendarIsValidDate(_min, calendarSetting.type.value, locale);
  let maxD = calendarIsValidDate(_max, calendarSetting.type.value, locale);

  return !(minD && _dateString < _min) && !(maxD && _dateString > _max);
};

/**
 *
 * @param {*} value state
 * @param {*} setValue setstate
 * @param {*} min 最小值
 * @param {*} max 最大值
 * @param {*} placeholder
 * @param {*} onChange onChange事件
 * @param {*} locale  語言環境
 * @param {*} readonly 是否唯獨
 * @param {*} disabled 是否禁用
 * @returns
 */
const DatePicker = ({
  value,
  setValue,
  min,
  max,
  placeholder,
  onChange,
  locale = '',
  readonly = false,
  disabled = false,
}) => {
  const [hiddenValue, setHiddenValue] = useState(value);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState('bottom-full');
  const [calendarPositionL, setCalendarPositionL] = useState('left');
  const inputRef = useRef(null);
  const calendarRef = useRef(null);
  const days = ['一', '二', '三', '四', '五', '六', '日'];
  const months = [
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ];

  //目前月曆時間Date type value, 固定存一號(避免閏年),切換行事曆年月用
  const [CalendarDate, setCalendarDate] = useState();
  //該月第一天 星期幾
  const [firstDayOfMonth, setFirstDayOfMonth] = useState();
  //該月有幾日
  const [daysInMonth, setDaysInMonth] = useState();

  /**
   * 觸發onChange 事件
   * @param {*} data 要丟出資料
   */
  const calendarTriggerOnChange = (data) => {
    if (onChange) {
      onChange(data);
    }
  };

  /**
   *  設置目前日期選單年月
   * @param {Date} DateObject
   */
  const setCalendar = (DateObject) => {
    setCalendarDate(new Date(DateObject.getFullYear(), DateObject.getMonth(), 1));
    setFirstDayOfMonth(getFirstDayOfMonth(DateObject));
    setDaysInMonth(getDaysInMonth(DateObject));
  };

  /**
   *
   * @returns 如果元件有傳入min prop ，回傳min日期+1 ，無則目前日期
   */
  const getMinDate = () => {
    let minDate = calendarIsValidDate(min, calendarSetting.type.value, locale);
    if (minDate) {
      minDate.setDate(minDate.getDate() + 1);
      minDate.setDate(1);
      return minDate;
    } else {
      return new Date();
    }
  };

  /**
   * 行事曆切換月份
   * @param {Number} shift +1 or -1
   */
  const handleMonthOnChange = (shift) => {
    CalendarDate.setMonth(CalendarDate.getMonth() + shift);
    setFirstDayOfMonth(getFirstDayOfMonth(CalendarDate));
    setDaysInMonth(getDaysInMonth(CalendarDate));
    setCalendarDate(new Date(CalendarDate));
  };

  /**
   * 處理年分下拉選單選擇後 調整目前日曆選單
   * @param {Number} value 年份(西元)
   */
  const handleYearOnChange = (value) => {
    CalendarDate.setFullYear(value);
    setFirstDayOfMonth(getFirstDayOfMonth(CalendarDate));
    setDaysInMonth(getDaysInMonth(CalendarDate));
    setCalendarDate(new Date(CalendarDate));
  };

  /**
   * 日曆點擊日期後setValue
   * @param {Date} date
   */
  const handleDateOnChange = (date) => {
    setShowCalendar(false);
    if (value !== date.format(calendarSetting.valueFormat)) {
      let v = date.format(calendarSetting.valueFormat, locale);
      setValue(v);
      if (hiddenValue !== v) {
        calendarTriggerOnChange(v);
      }
      setHiddenValue(v);
    }
  };

  /**
   * 依照目前locale 取得年份
   * @param {Date} date
   * @returns Number
   */
  const handleLocaleYear = (date) => {
    return locale === calendarSetting.localeTW ? date.getFullYear() - 1911 : date.getFullYear();
  };

  /**
   * 依照傳入Date取得該月份的第一天星期幾
   * @param {Date} date
   * @returns
   */
  const getFirstDayOfMonth = (date) => {
    let firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  /**
   * 依照傳入Date取得該月份的天數
   * @param {Date} date
   * @returns
   */
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  /**
   * focus 時 調整彈出位置 &  設定日曆選單顯示年月
   */
  const handleFocus = () => {
    const rect = inputRef.current.getBoundingClientRect();
    const distanceFromTop = rect.top;
    const distanceFromBottom = window.innerHeight - rect.bottom;

    const distanceFromLeft = rect.left;
    const distanceFromRight = window.innerWidth - rect.right;

    // 如果輸入框距離畫面底部的距離小於距離畫面頂部的距離，則日曆朝上彈出
    // if (distanceFromBottom < distanceFromTop) {
    //     setCalendarPosition('bottom-full');
    // } else {
    setCalendarPosition('top-full'); // 由於向下會自動產生卷軸，所以改成一律向下彈出
    // }

    if (distanceFromLeft > distanceFromRight) {
      setCalendarPositionL('right');
    } else {
      setCalendarPositionL('left');
    }

    let nowValue = calendarIsValidDate(value, calendarSetting.type.value, locale);
    const nowdate = nowValue ? nowValue : getMinDate();
    setCalendar(nowdate);
    setShowCalendar(true);
  };

  /**
   * 輸入框Change事件，若目前輸入的值是正確日期， 調整日曆顯示年月
   * @param {Event} e Event
   */
  const handleOnChange = (e) => {
    setValue(e.target.value);
    let inputDate = calendarIsValidDate(e.target.value, calendarSetting.type.display, locale);

    if (
      inputDate &&
      calendarisEnableDate(min, max, inputDate.format(calendarSetting.valueFormat, locale), locale)
    ) {
      if (
        inputDate.getFullYear() !== CalendarDate.getFullYear() ||
        inputDate.getMonth() !== CalendarDate.getMonth()
      ) {
        setCalendar(inputDate);
      }
    }
  };

  /**
   * 失去焦點事件，檢查是否日期正確，setValue & OnChange事件觸發
   */
  const handleOnBlur = () => {
    if (!value) {
      if (hiddenValue) {
        calendarTriggerOnChange('');
      }
      setHiddenValue('');
      return;
    }
    let inputDate = calendarIsValidDate(
      value.replaceAll(
        calendarSetting.displayFormatSplitText,
        calendarSetting.valueFormatSplitText,
      ),
      calendarSetting.type.value,
      locale,
    );

    if (
      !inputDate ||
      !calendarisEnableDate(min, max, inputDate.format(calendarSetting.valueFormat, locale), locale)
    ) {
      setValue('');
      if (hiddenValue) {
        calendarTriggerOnChange('');
      }
      setHiddenValue('');
    } else {
      let v = inputDate.format(calendarSetting.valueFormat, locale);
      setValue(v);
      if (hiddenValue !== v) {
        calendarTriggerOnChange(v);
      }

      setHiddenValue(v);
    }
  };

  /**
   * 輸入框display 回傳display格式
   * @param {String} value 目前輸入框值
   * @returns  display格式
   */
  const inputDisPlayFormat = (value) => {
    if (!value) {
      return '';
    }

    let tempDate = calendarIsValidDate(
      value.replaceAll(
        calendarSetting.displayFormatSplitText,
        calendarSetting.valueFormatSplitText,
      ),
      calendarSetting.type.value,
      locale,
    );
    if (tempDate) {
      return tempDate.format(calendarSetting.displayFormat, locale);
    } else {
      return value;
    }
  };

  /**
   * 關閉事件
   * @param {Event} event
   */
  const handleClickOutside = (event) => {
    if (
      calendarRef.current &&
      !calendarRef.current.contains(event.target) &&
      inputRef.current &&
      !inputRef.current.contains(event.target)
    ) {
      setShowCalendar(false);
    }
  };

  /**
   * render 年份下拉選項
   * @returns 年份選項
   */
  const renderSelectYears = () => {
    return Array(calendarSetting.selectYearsRange)
      .fill(null)
      .map((_, index) => {
        if (index < Math.floor(calendarSetting.selectYearsRange / 2)) {
          let year =
            CalendarDate.getFullYear() - (Math.floor(calendarSetting.selectYearsRange / 2) - index);
          let twYear =
            handleLocaleYear(CalendarDate) -
            (Math.floor(calendarSetting.selectYearsRange / 2) - index);
          return (
            <option
              key={index}
              value={year}
            >{`${locale === calendarSetting.localeTW ? '民國' : ''}${twYear}年`}</option>
          );
        } else {
          let year =
            CalendarDate.getFullYear() + (index - Math.floor(calendarSetting.selectYearsRange / 2));
          let twYear =
            handleLocaleYear(CalendarDate) +
            (index - Math.floor(calendarSetting.selectYearsRange / 2));
          return (
            <option
              key={index}
              value={year}
            >{`${locale === calendarSetting.localeTW ? '民國' : ''}${twYear}年`}</option>
          );
        }
      });
  };

  const isTodayCss = 'border-sky-300 border-[2px] border-solid';
  const isValueCss = 'bg-gray-400';
  /**
   * render 日曆日期dom
   * @returns
   */
  const renderDate = () => {
    let emptyDateDom = Array(firstDayOfMonth)
      .fill(null)
      .map((_, index) => (
        <div
          key={index}
          className="w-[calc(100%/7)] aspect-square p-[1px] flex justify-center items-center rounded-[50%] "
        ></div>
      ));

    let validDateDom = Array(daysInMonth)
      .fill(null)
      .map((_, index) => {
        let _date = new Date(CalendarDate);
        _date.setDate(index + 1);
        let isValue =
          _date.format(calendarSetting.valueFormat, locale) ===
          value?.replaceAll(
            calendarSetting.displayFormatSplitText,
            calendarSetting.valueFormatSplitText,
          );
        let isToday =
          _date.format(calendarSetting.valueFormat) ===
          new Date().format(calendarSetting.valueFormat);
        let isEnable = calendarisEnableDate(
          min,
          max,
          _date.format(calendarSetting.valueFormat, locale),
          locale,
        );

        if (isEnable) {
          return (
            <div
              key={firstDayOfMonth + index}
              className={`w-[calc(100%/7)] aspect-square p-[1px] text-gray-700  flex justify-center items-center rounded-[50%] cursor-pointer 
                    hover:bg-gray-200 
                    ${isValue ? isValueCss : ''}   ${isToday ? isTodayCss : ''} `}
              onClick={() => {
                handleDateOnChange(_date);
              }}
            >
              {index + 1}
            </div>
          );
        } else {
          return (
            <div
              key={firstDayOfMonth + index}
              className={`w-[calc(100%/7)] aspect-square p-[1px] flex justify-center items-center rounded-[50%] text-gray-300 pointer-events-none 
                    ${isValue ? isValueCss : ''}  ${isToday ? isTodayCss : ''}  `}
            >
              {index + 1}
            </div>
          );
        }
      });

    return emptyDateDom.concat(validDateDom);
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`relative  inline-block w-full`} onClick={(e) => e.preventDefault()}>
      <div className={`relative inline-block w-full `}>
        <input
          type="text"
          ref={inputRef}
          onFocus={handleFocus}
          value={inputDisPlayFormat(value)}
          onChange={handleOnChange}
          onBlur={handleOnBlur}
          placeholder={placeholder}
          maxLength={10}
          readOnly={readonly}
          disabled={disabled}
          className={`w-full text-black bg-none bg-white px-2  ${disabled ? 'cursor-not-allowed' : ''}
                    rounded border-solid border-[1px] focus:border-[2px] border-[#999] focus:border-[#5d8ee5] focus:outline-none focus:bg-white focus:shadow-input-focus
                    block h-[36px] leading-[1.42857143]  shadow-input`}
        />
        {(!value || disabled) && (
          <FontAwesomeIcon
            className={`text-gray-300 absolute right-2 top-1/2 transform -translate-y-1/2  ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            icon={faCalendarDays}
            onClick={() => {
              if (!showCalendar && !disabled) {
                inputRef.current.focus();
              }
            }}
          ></FontAwesomeIcon>
        )}
        {value && !disabled && (
          <FontAwesomeIcon
            className="text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 cursor-pointer scale-75"
            icon={faXmark}
            onClick={() => {
              setValue('');
              if (hiddenValue) {
                calendarTriggerOnChange('');
              }
              setHiddenValue('');
            }}
          ></FontAwesomeIcon>
        )}
      </div>

      {showCalendar && !disabled && (
        <div
          ref={calendarRef}
          className={` z-50 before: p-2 flex flex-col absolute ${calendarPosition} ${calendarPositionL}-0  bg-white  
                rounded shadow-md  border-solid border-[1px] border-[#ebebeb]  aspect-square w-[300px] `}
        >
          <div className=" flex grow-[1] justify-between items-center  pb-2 border-b-[1px] border-solid border-gray-300">
            <button
              className="w-[2rem] h-[2rem] rounded-[50%] hover:bg-slate-200"
              onClick={() => {
                handleMonthOnChange(-1);
              }}
            >
              <FontAwesomeIcon icon={faAngleLeft}></FontAwesomeIcon>
            </button>
            <div className="font-bold text-lg flex flex-nowrap gap-2">
              <select
                value={CalendarDate.getFullYear()}
                onChange={(e) => {
                  handleYearOnChange(e.target.value);
                }}
                className="bg-transparent"
              >
                {renderSelectYears()}
              </select>
              {months[CalendarDate.getMonth()]}
            </div>
            <button
              className="w-[2rem] h-[2rem] rounded-[50%] hover:bg-slate-200"
              onClick={() => {
                handleMonthOnChange(1);
              }}
            >
              <FontAwesomeIcon icon={faAngleRight}></FontAwesomeIcon>
            </button>
          </div>
          <div className="flex grow-[1] font-bold my-2 ">
            {days.map((day, index) => (
              <div
                key={index}
                className="w-[calc(100%/7)] flex justify-center items-center text-lg text-gray-800"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap  grow-[5] ">{renderDate()}</div>
        </div>
      )}
    </div>
  );
};

/**
 *
 * @param {*} value state
 * @param {*} setValue setstate
 * @param {*} placeholder
 * @param {*} onChange onChange事件
 * @param {*} readonly 是否唯獨
 * @param {*} disabled 是否禁用
 * @returns
 */
const TimePicker = ({
  value,
  setValue,
  placeholder,
  onChange,
  readonly = false,
  disabled = false,
}) => {
  /**
   * 檢查是否為時間正確格式 hh:mm:ss
   * @param {String} value
   * @returns 正確傳回物件 否則false
   */
  const isValidTime = (v) => {
    let regex = /^(?:[01]\d|2[0-3]):(?:[0-5]\d):(?:[0-5]\d)$/;
    if (!regex.test(v)) {
      return false;
    }
    return {
      hour: v.split(':')[0],
      minute: v.split(':')[1],
      second: v.split(':')[2],
    };
  };

  /**
   * 組成時間格式
   * @param {*} hour 時
   * @param {*} minute 分
   * @param {*} second 秒
   * @returns
   */
  const getTime = (hour, minute, second) => {
    return `${hour}:${minute}:${second}`;
  };

  const [hiddenValue, setHiddenValue] = useState(value);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState('bottom-full');
  const [calendarPositionL, setCalendarPositionL] = useState('left');
  const [hour, setHour] = useState(isValidTime(value) ? isValidTime(value).hour : '00');
  const [minute, setMinute] = useState(isValidTime(value) ? isValidTime(value).minute : '00');
  const [second, setSecond] = useState(isValidTime(value) ? isValidTime(value).second : '00');
  const inputRef = useRef(null);
  const calendarRef = useRef(null);

  /**
   * 觸發onChange 事件
   * @param {*} data 要丟出資料
   */
  const calendarTriggerOnChange = (data) => {
    if (onChange) {
      onChange(data);
    }
  };

  /**
   * 設置Time選單
   * @param {String} v  hh:mm:ss
   * @returns
   */
  const setCalendar = (v) => {
    let obj = isValidTime(v);
    if (obj) {
      setValue(getTime(obj.hour, obj.minute, obj.second));
      setHour(obj.hour);
      setMinute(obj.minute);
      setSecond(obj.second);
      return;
    }
  };

  /**
   * focus 時 調整彈出位置 &  設定選單顯示
   */
  const handleFocus = () => {
    const rect = inputRef.current.getBoundingClientRect();
    const distanceFromTop = rect.top;
    const distanceFromBottom = window.innerHeight - rect.bottom;

    const distanceFromLeft = rect.left;
    const distanceFromRight = window.innerWidth - rect.right;

    if (distanceFromBottom < distanceFromTop) {
      setCalendarPosition('bottom-full');
    } else {
      setCalendarPosition('top-full');
    }

    if (distanceFromLeft > distanceFromRight) {
      setCalendarPositionL('right');
    } else {
      setCalendarPositionL('left');
    }

    setCalendar(value);
    setShowCalendar(true);
  };

  /**
   * 輸入框onChange 時間正確就設定選單
   * @param {Event} e
   * @returns
   */
  const handleOnChange = (e) => {
    if (e.target.value && !/^[0-9:]+$/.test(e.target.value)) {
      return;
    }
    setValue(e.target.value);
    setCalendar(e.target.value);
  };

  /**
   * 失去焦點 檢查時間格式 & onChange事件
   */
  const handleOnBlur = () => {
    let obj = isValidTime(value);

    if (obj) {
      setValue(getTime(obj.hour, obj.minute, obj.second));
      if (hiddenValue !== value) {
        calendarTriggerOnChange(getTime(obj.hour, obj.minute, obj.second));
      }
      setHiddenValue(getTime(obj.hour, obj.minute, obj.second));
    }
    if (!obj) {
      setValue('');
      if (hiddenValue) {
        calendarTriggerOnChange('');
      }
      setHiddenValue('');
    }
  };

  /**
   * 點擊元件外關閉彈出視窗
   * @param {Event} event
   */
  const handleClickOutside = (event) => {
    if (
      calendarRef.current &&
      !calendarRef.current.contains(event.target) &&
      inputRef.current &&
      !inputRef.current.contains(event.target)
    ) {
      setShowCalendar(false);
    }
  };

  /**
   * 輸入長度render select option dom
   * @param {number} length
   * @returns
   */
  const renderOption = (length) => {
    return Array(length)
      .fill(null)
      .map((_, index) => {
        return (
          <option key={index} value={index.toString().padStart(2, '0')}>
            {index.toString().padStart(2, '0')}
          </option>
        );
      });
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative  inline-block w-full" onClick={(e) => e.preventDefault()}>
      <div className="relative inline-block w-full">
        <input
          type="text"
          ref={inputRef}
          onFocus={handleFocus}
          value={value}
          onChange={handleOnChange}
          onBlur={handleOnBlur}
          placeholder={placeholder}
          maxLength={8}
          readOnly={readonly}
          disabled={disabled}
          className={`w-full text-black bg-none bg-white  ${disabled ? 'cursor-not-allowed' : ''}
                    rounded border-solid border-[1px] focus:border-[2px] border-[#999] focus:border-[#5d8ee5] focus:outline-none focus:bg-white focus:shadow-input-focus
                    block h-[36px] leading-[1.42857143] pl-[4px] shadow-input`}
        />
        {(!value || disabled) && (
          <FontAwesomeIcon
            className={`text-gray-300 absolute right-2 top-1/2 transform -translate-y-1/2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            icon={faClock}
            onClick={() => {
              if (!showCalendar && !disabled) {
                inputRef.current.focus();
              }
            }}
          ></FontAwesomeIcon>
        )}
        {value && !disabled && (
          <FontAwesomeIcon
            className="text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 cursor-pointer scale-75"
            icon={faXmark}
            onClick={() => {
              if (value) {
                setValue('');
                if (hiddenValue) {
                  calendarTriggerOnChange('');
                }
                setHiddenValue('');
              }
            }}
          ></FontAwesomeIcon>
        )}
      </div>
      {showCalendar && (
        <div
          ref={calendarRef}
          className={` z-50 pt-3 px-2 flex flex-row flex-wrap  absolute ${calendarPosition} ${calendarPositionL}-0  bg-white  
                rounded  shadow-md  border-solid border-[1px] border-[#ebebeb]  aspect-square w-[220px] h-[180px] `}
        >
          <div className="w-[calc(100%/3)] h-[calc(100%/3)] text-center font-bold text-xl pr-1">
            時
          </div>
          <div className="w-[calc(100%/3)] h-[calc(100%/3)] text-center font-bold text-xl pr-1">
            分
          </div>
          <div className="w-[calc(100%/3)] h-[calc(100%/3)] text-center font-bold text-xl pr-1">
            秒
          </div>
          <div className="w-[calc(100%/3)] h-[calc(100%/4)]  text-center">
            <select
              className="bg-transparent"
              value={hour}
              onChange={(e) => {
                setHour(e.target.value);
              }}
            >
              {renderOption(24)}
            </select>
          </div>

          <div className="w-[calc(100%/3)] h-[calc(100%/4)]  text-center">
            <select
              className="bg-transparent"
              value={minute}
              onChange={(e) => {
                setMinute(e.target.value);
              }}
            >
              {renderOption(60)}
            </select>
          </div>

          <div className="w-[calc(100%/3)] h-[calc(100%/4)]  text-center">
            <select
              className="bg-transparent"
              value={second}
              onChange={(e) => {
                setSecond(e.target.value);
              }}
            >
              {renderOption(60)}
            </select>
          </div>

          <div className="pt-2 pb-1 w-full h-[calc(100%/4)]   flex justify-between border-t-[1px] border-solid border-gray-300">
            <button
              className={` bg-transparent border-[1px] border-solid border-gray-300 rounded  p-[5px] text-sm  text-black`}
              onClick={() => {
                let now = new Date();
                setHour(now.getHours().toString().padStart(2, '0'));
                setMinute(now.getMinutes().toString().padStart(2, '0'));
                setSecond(now.getSeconds().toString().padStart(2, '0'));
              }}
            >
              現在時間
            </button>

            <button
              className={` bg-blue-400 rounded text-sm text-white px-3  `}
              onClick={() => {
                if (value !== getTime(hour, minute, second)) {
                  setValue(getTime(hour, minute, second));
                  calendarTriggerOnChange(getTime(hour, minute, second));
                  setHiddenValue(getTime(hour, minute, second));
                }
                setShowCalendar(false);
              }}
            >
              確定
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 *
 * @param {*} value state
 * @param {*} setValue setstate
 * @param {*} min 最小值
 * @param {*} max 最大值
 * @param {*} placeholder
 * @param {*} onChange onChange事件
 * @param {*} locale  語言環境
 * @param {*} readonly 是否唯獨
 * @param {*} disabled 是否禁用
 * @returns
 */
const DateRangePicker = ({
  value,
  setValue,
  placeholder,
  min,
  max,
  onChange,
  locale = '',
  readonly = false,
  disabled = false,
}) => {
  /**
   * 處理DateRange 顯示字串
   * @param {string[2]} dateArray 長度2陣列
   * @returns 顯示字串
   */
  const formatDateRangeString = (dateArray) => {
    if (!dateArray[0] && !dateArray[1]) {
      return '';
    }
    let stDate = calendarIsValidDate(dateArray[0], calendarSetting.type.value, locale);
    let edDate = calendarIsValidDate(dateArray[1], calendarSetting.type.value, locale);

    return `${stDate ? stDate.format(calendarSetting.displayFormat, locale) : ''}${calendarSetting.dateRangeSplitText}${edDate ? edDate.format(calendarSetting.displayFormat, locale) : ''}`;
  };
  const [innerValue, setInnerValue] = useState(formatDateRangeString(value));
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState('bottom-full');
  const [calendarPositionL, setCalendarPositionL] = useState('left');
  const inputRef = useRef(null);
  const calendarRef = useRef(null);
  const hiddenValueRef = useRef([...value]); //儲存有效值，判斷是否觸發OnChange
  const days = ['一', '二', '三', '四', '五', '六', '日'];
  const months = [
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ];

  //目前月曆時間Date type value, 固定存一號(避免閏年),切換行事曆年月用
  const [CalendarDate, setCalendarDate] = useState();
  //該月第一天 星期幾
  const [firstDayOfMonth, setFirstDayOfMonth] = useState();
  //該月有幾日
  const [daysInMonth, setDaysInMonth] = useState();

  /**
   * 觸發onChange 事件
   * @param {*} data 要丟出資料
   */
  const calendarTriggerOnChange = (data) => {
    if (onChange) {
      onChange(data);
    }
  };

  /**
   * 設置日曆選單年月
   * @param {Date} DateObject
   */
  const setCalendar = (DateObject) => {
    setCalendarDate(new Date(DateObject.getFullYear(), DateObject.getMonth(), 1));
    setFirstDayOfMonth(getFirstDayOfMonth(DateObject));
    setDaysInMonth(getDaysInMonth(DateObject));
  };

  /**
   * 取得該月份第一天星期幾
   * @param {Date} date
   * @returns
   */
  const getFirstDayOfMonth = (date) => {
    let firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  /**
   * 取得該月份有幾日
   * @param {Date} date
   * @returns
   */
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  /**
   * 如果元件有傳入min prop ，回傳min日期+1 ，無則目前日期
   * @returns  Date Type
   */
  const getMinDate = () => {
    let minDate = calendarIsValidDate(min, calendarSetting.type.value, locale);
    if (minDate) {
      minDate.setDate(minDate.getDate() + 1);
      minDate.setDate(1);
      return minDate;
    } else {
      return new Date();
    }
  };

  /**
   * 日期array sort用 比較method
   * @param {String} dateStr1
   * @param {String} dateStr2
   * @returns
   */
  const compareDates = (dateStr1, dateStr2) => {
    return dateStr1 < dateStr2 ? -1 : 0;
  };

  /**
   * 行事曆切換月份
   * @param {number} shift  +1 or -1
   */
  const handleMonthOnChange = (shift) => {
    CalendarDate.setMonth(CalendarDate.getMonth() + shift);
    setFirstDayOfMonth(getFirstDayOfMonth(CalendarDate));
    setDaysInMonth(getDaysInMonth(CalendarDate));
    setCalendarDate(new Date(CalendarDate));
  };

  /**
   * 日曆選單set年份
   * @param {number} value 年份
   */
  const handleYearOnChange = (value) => {
    CalendarDate.setFullYear(value);
    setFirstDayOfMonth(getFirstDayOfMonth(CalendarDate));
    setDaysInMonth(getDaysInMonth(CalendarDate));
    setCalendarDate(new Date(CalendarDate));
  };

  /**
   * 選單點擊日期 setValue & onChange事件
   * 點選兩個日期形成一個Range 才會觸發onChange
   * @param {Date} date
   */
  const handleDateOnChange = (date) => {
    let tempInnerDateRangeArray = value;
    if (!Array.isArray(tempInnerDateRangeArray)) {
      tempInnerDateRangeArray = new Array(2);
    }

    if (tempInnerDateRangeArray[0] && tempInnerDateRangeArray[1]) {
      tempInnerDateRangeArray[0] = date.format(calendarSetting.valueFormat, locale);
      tempInnerDateRangeArray[1] = '';
      setValue([...tempInnerDateRangeArray]);
      setInnerValue(formatDateRangeString([...tempInnerDateRangeArray]));
    } else if (tempInnerDateRangeArray[0] && !tempInnerDateRangeArray[1]) {
      tempInnerDateRangeArray[1] = date.format(calendarSetting.valueFormat, locale);
      tempInnerDateRangeArray.sort(compareDates);
      setValue([...tempInnerDateRangeArray]);
      setInnerValue(formatDateRangeString([...tempInnerDateRangeArray]));

      let isEqual =
        tempInnerDateRangeArray.length === hiddenValueRef.current.length &&
        tempInnerDateRangeArray.every((value, index) => value === hiddenValueRef.current[index]);
      if (!isEqual) {
        calendarTriggerOnChange(tempInnerDateRangeArray);
      }
      hiddenValueRef.current = tempInnerDateRangeArray;
    } else {
      tempInnerDateRangeArray[0] = date.format(calendarSetting.valueFormat, locale);
      setValue([...tempInnerDateRangeArray]);
      setInnerValue(formatDateRangeString([...tempInnerDateRangeArray]));
    }
  };

  /**
   * 依據傳入Date 回傳年份 民國年年份
   * @param {Date} date
   * @returns
   */
  const handleLocaleYear = (date) => {
    return locale === calendarSetting.localeTW ? date.getFullYear() - 1911 : date.getFullYear();
  };

  /**
   * focus 時 調整彈出位置 & 設定日曆選單顯示年月
   */
  const handleFocus = () => {
    const rect = inputRef.current.getBoundingClientRect();
    const distanceFromTop = rect.top;
    const distanceFromBottom = window.innerHeight - rect.bottom;

    const distanceFromLeft = rect.left;
    const distanceFromRight = window.innerWidth - rect.right;

    // 如果輸入框距離畫面底部的距離小於距離畫面頂部的距離，則日曆朝上彈出
    if (distanceFromBottom < distanceFromTop) {
      setCalendarPosition('bottom-full');
    } else {
      setCalendarPosition('top-full');
    }

    if (distanceFromLeft > distanceFromRight) {
      setCalendarPositionL('right');
    } else {
      setCalendarPositionL('left');
    }

    let startDate = new Date();
    if (Array.isArray(value) && value.length > 0) {
      let sD = calendarIsValidDate(value[0], calendarSetting.type.value, locale);
      if (sD) {
        startDate = sD;
      } else if (min) {
        startDate = getMinDate();
      }
    }
    setCalendar(startDate);
    setShowCalendar(true);
  };

  /**
   * 輸入框onChage & 設定日曆年月
   * @param {Event} e
   */
  const handleOnChange = (e) => {
    let v = e.target.value;
    setInnerValue(v);

    if (v && v.split(calendarSetting.dateRangeSplitText).length === 2) {
      let inputDate = v.split(calendarSetting.dateRangeSplitText);
      let sDate = calendarIsValidDate(inputDate[0], calendarSetting.type.display, locale);
      let eDate = calendarIsValidDate(inputDate[1], calendarSetting.type.display, locale);
      if (sDate && eDate) {
        if (
          value[0] !== sDate.format(calendarSetting.valueFormat, locale) ||
          value[1] !== eDate.format(calendarSetting.valueFormat, locale)
        ) {
          if (
            eDate >= sDate &&
            calendarisEnableDate(
              min,
              max,
              sDate.format(calendarSetting.valueFormat, locale),
              locale,
            ) &&
            calendarisEnableDate(
              min,
              max,
              eDate.format(calendarSetting.valueFormat, locale),
              locale,
            )
          ) {
            setValue([
              sDate.format(calendarSetting.valueFormat, locale),
              eDate.format(calendarSetting.valueFormat, locale),
            ]);
            if (
              sDate.getFullYear() !== CalendarDate.getFullYear() ||
              sDate.getMonth() !== CalendarDate.getMonth()
            ) {
              setCalendar(sDate);
            }
          }
        }
      }
    }
  };

  /**
   * 失去焦點事件 setValue & onChange事件
   * @param {Event} e
   */
  const handleOnBlur = () => {
    let isValid = true;

    const dateArray = innerValue ? innerValue.split(calendarSetting.dateRangeSplitText) : null;

    if (!dateArray) {
      isValid = false;
    } else if (dateArray.length !== 2) {
      isValid = false;
    } else {
      let sD = calendarIsValidDate(dateArray[0], calendarSetting.type.display, locale);
      let eD = calendarIsValidDate(dateArray[1], calendarSetting.type.display, locale);
      if (!sD || !eD || !(eD >= sD)) {
        isValid = false;
      } else if (
        !calendarisEnableDate(min, max, sD.format(calendarSetting.valueFormat, locale), locale) ||
        !calendarisEnableDate(min, max, eD.format(calendarSetting.valueFormat, locale), locale)
      ) {
        isValid = false;
      }
    }

    if (!isValid) {
      if (hiddenValueRef.current[0] || hiddenValueRef.current[1]) {
        calendarTriggerOnChange(new Array(2));
      }
      setInnerValue('');
      setValue(new Array(2));
      hiddenValueRef.current = new Array(2);
    } else {
      let isEqual =
        value.length === hiddenValueRef.current.length &&
        value.every((value, index) => value === hiddenValueRef.current[index]);
      if (!isEqual) {
        calendarTriggerOnChange(value);
      }
      hiddenValueRef.current = value;
    }
  };

  /**
   * 點擊元件外關閉彈出視窗
   * @param {Event} event
   */
  const handleClickOutside = (event) => {
    if (
      calendarRef.current &&
      !calendarRef.current.contains(event.target) &&
      inputRef.current &&
      !inputRef.current.contains(event.target)
    ) {
      setShowCalendar(false);
      //只點選一個日期 關閉時清除掉
      if (inputRef.current.value) {
        let dateArray = inputRef.current.value.split(calendarSetting.dateRangeSplitText);
        if (
          dateArray.length < 2 ||
          !calendarIsValidDate(dateArray[1], calendarSetting.type.display, locale)
        ) {
          setInnerValue('');
          setValue(new Array(2));
          if (hiddenValueRef.current[0] || hiddenValueRef.current[1]) {
            calendarTriggerOnChange(new Array(2));
          }
          hiddenValueRef.current = new Array(2);
        }
      }
    }
  };

  /**
   * render 日曆日期dom
   * @returns
   */
  const renderDate = () => {
    let emptyDateDom = Array(firstDayOfMonth)
      .fill(null)
      .map((_, index) => (
        <div
          key={index}
          className="w-[calc(100%/7)] aspect-square p-[1px] flex justify-center items-center rounded-[50%] "
        ></div>
      ));

    let validDate = Array(daysInMonth)
      .fill(null)
      .map((_, index) => {
        let _date = new Date(CalendarDate);
        _date.setDate(index + 1);
        let _dateString = _date.format(calendarSetting.valueFormat, locale);
        let isToday = _dateString === new Date().format(calendarSetting.valueFormat, locale);
        let isInRange =
          calendarIsValidDate(value[0], calendarSetting.type.value, locale) &&
          calendarIsValidDate(value[1], calendarSetting.type.value, locale) &&
          _dateString > value[0] &&
          _dateString < value[1];
        let isStart = value[0] === _dateString;
        let isEnd = value[1] === _dateString;
        let isValidDate = calendarisEnableDate(min, max, _dateString, locale);
        return (
          <div
            key={index + firstDayOfMonth}
            className={`w-[calc(100%/7)] aspect-square p-[1px]   flex justify-center items-center  cursor-pointer 
                ${(isStart || isEnd || isInRange) && !isValidDate && '!text-red-600 !cursor-not-allowed'}
                ${isStart && 'rounded-l-md'}  ${isEnd && 'rounded-r-md'} ${!isInRange && !isStart && !isEnd && 'rounded-[10%] hover:bg-gray-200 '}
                ${value.includes(_dateString) ? 'bg-primary text-white' : isInRange ? 'bg-gray-100 !rounded-[0px]' : !isValidDate ? '!cursor-default !bg-transparent text-gray-200' : 'text-gray-700'}  
                 ${isToday ? 'border-sky-300 border-[2px] border-solid ' : ''} `}
            {...(isValidDate ? { onClick: () => handleDateOnChange(_date) } : {})}
          >
            {index + 1}
          </div>
        );
      });

    return emptyDateDom.concat(validDate);
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [locale]);

  return (
    <div className={`relative  inline-block w-full`} onClick={(e) => e.preventDefault()}>
      <div className={`relative inline-block w-full `}>
        <input
          type="text"
          ref={inputRef}
          onFocus={handleFocus}
          value={innerValue}
          onChange={handleOnChange}
          onBlur={handleOnBlur}
          placeholder={placeholder}
          maxLength={locale === calendarSetting.localeTW ? 21 : 23}
          readOnly={readonly}
          disabled={disabled}
          className={`w-full text-black bg-none bg-white   ${disabled ? 'cursor-not-allowed' : ''}
                    rounded border-solid border-[1px] focus:border-[2px] border-[#999] focus:border-[#5d8ee5] focus:outline-none focus:bg-white focus:shadow-input-focus
                    block h-[36px] leading-[1.42857143] pl-[4px] shadow-input`}
        />
        {(!innerValue || disabled) && (
          <FontAwesomeIcon
            className={`text-gray-300 absolute right-2 top-1/2 transform -translate-y-1/2  ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            icon={faCalendarDays}
            onClick={() => {
              if (!showCalendar && !disabled) {
                inputRef.current.focus();
              }
            }}
          ></FontAwesomeIcon>
        )}
        {innerValue && !disabled && (
          <FontAwesomeIcon
            className="text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 cursor-pointer scale-75"
            icon={faXmark}
            onClick={() => {
              setValue(new Array(2));
              setInnerValue('');
              if (hiddenValueRef.current[0] || hiddenValueRef.current[1]) {
                calendarTriggerOnChange(new Array(2));
              }
              hiddenValueRef.current = new Array(2);
            }}
          ></FontAwesomeIcon>
        )}
      </div>

      {showCalendar && !disabled && (
        <div
          ref={calendarRef}
          className={` z-50 p-2 flex flex-col absolute ${calendarPosition} ${calendarPositionL}-0  bg-white  
                rounded shadow-md  border-solid border-[1px] border-[#ebebeb]  aspect-square w-[300px] `}
        >
          <div className=" flex grow-[1] justify-between items-center  pb-2 border-b-[1px] border-solid border-gray-300">
            <button
              className="w-[2rem] h-[2rem] rounded-[50%] hover:bg-slate-200"
              onClick={() => {
                handleMonthOnChange(-1);
              }}
            >
              <FontAwesomeIcon icon={faAngleLeft}></FontAwesomeIcon>
            </button>
            <div className="font-bold text-lg flex flex-nowrap gap-2">
              <select
                value={CalendarDate.getFullYear()}
                onChange={(e) => {
                  handleYearOnChange(e.target.value);
                }}
                className="bg-transparent"
              >
                {Array(calendarSetting.selectYearsRange)
                  .fill(null)
                  .map((_, index) => {
                    if (index < Math.floor(calendarSetting.selectYearsRange / 2)) {
                      let year =
                        CalendarDate.getFullYear() -
                        (Math.floor(calendarSetting.selectYearsRange / 2) - index);
                      let twYear =
                        handleLocaleYear(CalendarDate) -
                        (Math.floor(calendarSetting.selectYearsRange / 2) - index);
                      return (
                        <option
                          key={index}
                          value={year}
                        >{`${locale === calendarSetting.localeTW ? '民國' : ''}${twYear}年`}</option>
                      );
                    } else {
                      let year =
                        CalendarDate.getFullYear() +
                        (index - Math.floor(calendarSetting.selectYearsRange / 2));
                      let twYear =
                        handleLocaleYear(CalendarDate) +
                        (index - Math.floor(calendarSetting.selectYearsRange / 2));
                      return (
                        <option
                          key={index}
                          value={year}
                        >{`${locale === calendarSetting.localeTW ? '民國' : ''}${twYear}年`}</option>
                      );
                    }
                  })}
              </select>
              {months[CalendarDate.getMonth()]}
            </div>
            <button
              className="w-[2rem] h-[2rem] rounded-[50%] hover:bg-slate-200"
              onClick={() => {
                handleMonthOnChange(1);
              }}
            >
              <FontAwesomeIcon icon={faAngleRight}></FontAwesomeIcon>
            </button>
          </div>
          <div className="flex grow-[1] font-bold my-2 ">
            {days.map((day, index) => (
              <div
                key={index}
                className="w-[calc(100%/7)] flex justify-center items-center text-lg text-gray-800"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap  grow-[5] ">{renderDate()}</div>
        </div>
      )}
    </div>
  );
};

DatePicker.propTypes = {
  value: PropTypes.string.isRequired,
  setValue: PropTypes.func.isRequired,
  onChange: PropTypes.func,
  min: PropTypes.string,
  max: PropTypes.string,
  placeholder: PropTypes.string,
  locale: PropTypes.oneOf(['tw']),
  readonly: PropTypes.bool,
  disabled: PropTypes.bool,
};
DateRangePicker.propTypes = {
  value: PropTypes.arrayOf(PropTypes.string),
  setValue: PropTypes.func.isRequired,
  onChange: PropTypes.func,
  min: PropTypes.string,
  max: PropTypes.string,
  placeholder: PropTypes.string,
  locale: PropTypes.oneOf(['tw']),
  readonly: PropTypes.bool,
  disabled: PropTypes.bool,
};
TimePicker.propTypes = {
  value: PropTypes.string,
  setValue: PropTypes.func.isRequired,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  readonly: PropTypes.bool,
  disabled: PropTypes.bool,
};
export { DatePicker, TimePicker, DateRangePicker };
