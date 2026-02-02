import { useEffect, useMemo, useRef, useState, useContext } from 'react';
import { TabContext } from '../components/Tab';
import { setNewRowId, sortValues } from '../CustomHook/func';
import Input from './Input';
import Dropdown from './Dropdown';
import Pagination from './Pagination';
import { Controller, useWatch } from 'react-hook-form';
import Button from './Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCode,
  faPlus,
  faMinus,
  faCircleDown,
  faTimes,
  faCopy,
  faDownload,
  faEye,
} from '@fortawesome/free-solid-svg-icons';

/**
 * Table組件 參數說明 *
 * @param {String} tableName Table名稱，用於辨識哪個Table
 * @param {Array} columns Table欄位
 * @param {Array} data Table資料
 * @param {Array} dropDownValue 下拉選項資料
 * @param {Array} fields React Hook Form 的表格資料
 * @param {Function} methods React Hook Form 的 methods
 * @param {Function} useFieldArrayMethods React Hook Form 的 useFieldArray函數
 * @param {Boolean} showPagination 是否顯示分頁器
 * @param {Boolean} transformMode 是否為變形模式
 * @param {Number} currentPage 目前頁數，設為0時不分頁
 * @param {Function} setCurrentPage 設定目前頁數
 * @param {Number} selectedRowId 選擇的Row ID
 * @param {Function} setSelectedRowId 更新選擇的Row ID
 * @param {Boolean} isShowButtonPanel 是否顯示按鈕控制列
 * @param {Number} defaultNumberOfRowsPerPage 分頁時，預設每頁顯示的資料數量
 * @param {Function} handlePageChange 分頁器變更事件
 * @param {Number} itemsPerPage 分頁時，每頁顯示的資料數量
 * @param {Array} customActions 自定義功能
 * @param {Array} customButtons 自定義按鈕列
 * @param {Function} handleDelete 刪除事件
 * @param {Function} handleClick 單擊事件
 * @param {Function} handleDoubleClick 雙點擊事件
 * @param {Function} handleAddDetail 新增明細事件
 */

/** Columns Object 參數
 *@param {String} header <th>名稱
 *@param {String} field <td>內容值
 *@param {String} template <td>內部元件：input | actions 特定功能 | checkbox
 *@param {String} width <td>寬度：最小寬度 min-w-[寬度] | 最大寬度 max-w-[寬度] | 寬度 w-[寬度]
 *@param {Boolean} filter column filter
 */

const Table = ({
  tableName,
  columns,
  data,
  dropDownValue,
  methods,
  useFieldArrayMethods,
  showPagination = true,
  transformMode,
  currentPage,
  setCurrentPage,
  selectedRowId,
  setSelectedRowId,
  isShowButtonPanel = true,
  handlePageChange,
  itemsPerPage,
  customActions,
  customButtons,
  handleDelete = () => { },
  handleClick = () => { },
  handleDoubleClick = () => { },
  handleAddDetail = () => { },
  tableHeight,
}) => {
  const [sortConfig, setSortConfig] = useState({
    field: null,
    direction: 'asc',
  });
  const inputRefs = useRef([]); // 這些refs將會指向每個input元素
  const [currentItems, setCurrentItems] = useState([]); // 本頁應顯示的表格內容
  const [startIndex, setStartIndex] = useState(0); // 切分頁面的起始索引
  const isActive = useContext(TabContext); // 有Tab時，用於判斷用戶正在操作哪個Table

  const { control, setValue, watch, getValues, handleSubmit, reset } = methods || {}; // RHF 的 methods
  const { append, remove, fields } = useFieldArrayMethods || {};
  const watchDetailData = methods?.watch('detailData');

  // const tableDataRaw =
  //   useWatch({
  //     control,
  //     name: tableName,
  //   }) || [];

  // const tableData = useMemo(() => tableDataRaw, [tableDataRaw]);
  const tableData = watch(`${tableName}`) || [];

  // console.log('useFieldArrayMethods', useFieldArrayMethods);

  // 將每個input元素的ref儲存在inputRefs.current陣列中
  function setInputRef(element, rowIndex, colIndex) {
    if (!inputRefs.current[rowIndex]) {
      inputRefs.current[rowIndex] = [];
    }
    inputRefs.current[rowIndex][colIndex] = element;
  }

  /**分頁邏輯*/
  useEffect(() => {
    // console.log('useEffect 頁面資料數量變化')
    if (fields && watchDetailData?.length <= itemsPerPage && currentPage > 1) {
      setCurrentPage?.(currentPage - 1);
    }
  }, [itemsPerPage, watchDetailData, currentPage, setCurrentPage, fields]);

  // 當按下Enter鍵時，切換到下一個input元素
  const handleInputKeyDown = (event, rowIndex, colIndex) => {
    if (event.key === 'Enter') {
      event.preventDefault();

      const numRows = data.length;
      const numCols = columns.length;
      let nextRowIndex = rowIndex;
      let nextColIndex = colIndex + 1;

      if (nextColIndex >= numCols) {
        // 如果已經是本列的最後一欄(格)，需要跳至下一列第一欄
        nextColIndex = 0;
        nextRowIndex += 1;

        // 最後一列的最後一格
        nextRowIndex == numRows ? alert('恭喜完成表格啦~~下班~~') : '';
      }

      //focus Next Input
      while (nextRowIndex < inputRefs.current.length) {
        //循環檢查每列
        while (nextColIndex < numCols) {
          //循環檢查每列的欄位
          const nextElement = inputRefs.current[nextRowIndex][nextColIndex];
          if (
            nextElement &&
            (nextElement instanceof HTMLInputElement || nextElement instanceof HTMLButtonElement)
          ) {
            nextElement.focus();
            return;
          }
          nextColIndex += 1;
        }
        nextColIndex = 0;
        nextRowIndex += 1;
      }
    }
  };

  /* 修改值 */
  const handleInputChange = (value, rowId, colField) => {
    // console.log('handleInputChange',value, rowId, colField)
    const newValue = JSON.parse(JSON.stringify(data));
    let rowIndex = newValue.findIndex((row) => row.ROWSEQ_O === rowId);

    if (rowIndex === -1) {
      //表示為新row
      rowIndex = rowId;
    }

    methods.setValue(`[${tableName}][${rowIndex}][${colField}]`, value);
  };

  const isAllChecked = useMemo(() => {
    return tableData?.length > 0 && tableData.every((item) => item?.isChecked);
  }, [tableData]);

  const handleSelectAll = (isChecked) => {
    // 使用 isChecked 的值直接更新所有行
    const allData = methods.getValues()[tableName] || [];
    const updatedData = allData.map((item) => ({
      ...item,
      isChecked: isChecked,
    }));
    methods.setValue(tableName, updatedData); // 直接根據表頭 checkbox 的值設定狀態
  };

  /**M檔表格 單選或複選處理 */
  const handleRowCheck = (id, isChecked) => {
    const allData = methods.getValues()[tableName] || [];
    const updatedData = allData.map((row) => (row.ROWSEQ_O === id ? { ...row, isChecked } : row));
    methods.setValue(tableName, updatedData);
  };

  /* MD變形版，點擊Row顯示對應資料*/
  const handleRowClick = async (event, row) => {
    event.preventDefault, event.stopPropagation();

    // console.log("已選取該行", row);

    if (transformMode) {
      const rowId = row.ROWSEQ_O;
      setSelectedRowId(rowId);
    }

    handleClick(row);
  };

  /* 排序data */
  const sortedData = useMemo(() => {
    const dataToSort = fields?.length ? [...fields] : [...data] || [...tableData];
    if (!sortConfig.field) return dataToSort;

    return dataToSort.sort((a, b) => {
      const aValue = a[sortConfig.field];
      const bValue = b[sortConfig.field];
      const direction = sortConfig.direction === 'asc' ? 1 : -1;
      return aValue < bValue ? -direction : aValue > bValue ? direction : 0;
    });
  }, [fields, data, tableData, sortConfig.field, sortConfig.direction]);

  /* 取消focus */
  useEffect(() => {
    // console.log('useEffect 取消focus')

    const handleClickOutside = (event) => {
      // if (!event.target.closest('td')) {
      //   let tempData = data.map(item => {return {...item, isChecked:false}})
      //   setData(tempData)
      // }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    const getCurrentData = () => {
      // console.log('data ', data )
      // console.log('tableData ', tableData )
      if (fields) {
        return fields; // 當前Table為 MD
      }

      if (isActive === undefined || !fields) {
        // 當前 Table 為 masterData
        return Array.isArray(tableData) && tableData.length > 0
          ? tableData
          : Array.isArray(data)
            ? data
            : [];
      }

      if (transformMode) {
        // 當前 Table 為 變形MD
        return Array.isArray(tableData) ? tableData.slice(0, fields.length) : [];
      }
    };

    const currentData = getCurrentData();
    const newCurrentItems =
      currentPage === 0 || !showPagination
        ? currentData //當currentPage為0時，表示不分頁
        : currentData?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    // const startIndex = (currentPage - 1) * itemsPerPage;
    // const endIndex = startIndex + itemsPerPage;

    setCurrentItems(newCurrentItems || []);
    setStartIndex((currentPage - 1) * itemsPerPage);
  }, [
    tableData,
    sortedData,
    currentPage,
    itemsPerPage,
    tableName,
    isActive,
    transformMode,
    fields,
  ]);

  /* 新增new detail data 的function 改成直接從父層帶入*/

  // 單行刪除
  const onDelete = (row) => {
    // 優先使用 fields，否則使用 watch 獲取的表單數據
    const currentData = (fields ?? watch?.(tableName)) || [];

    // 查找目標行的索引
    const index = currentData.findIndex((item) => item.ROWSEQ_O === row.ROWSEQ_O);

    if (index !== -1) {
      if (fields && remove) {
        // 如果 fields 存在，使用 remove 刪除
        remove(index);
      } else if (setValue) {
        // 否則直接過濾 currentData 來更新表單
        const newData = currentData.filter((_, i) => i !== index);
        setValue(tableName, newData, {
          shouldValidate: true, //要求驗證欄位
          shouldDirty: true, //將該欄位標記為“已變更”
        });
      }
      // 取最新的表單數據更新狀態
      const updatedData = methods.getValues(tableName);
      setCurrentItems(updatedData);
    }
  };

  // 批量刪除 // FIXME: 新的FUNCTION 在MDS中刪除異常，MD中正常
  const onDeleteMultiDetail = () => {
    const tableData = getValues?.(tableName) || [];

    const indexesToRemove = tableData
      .map((item, index) => (item.isChecked ? index : -1))
      .filter((index) => index !== -1)
      .sort((a, b) => b - a);

    // indexesToRemove.forEach(index => {
    //   if (remove) {
    //     remove(index);
    //   }
    // });

    const updatedData = tableData.filter((_, i) => !indexesToRemove.includes(i));
    console.log('updatedData', updatedData);

    // methods.setValue(tableName, updatedData, {
    //   shouldValidate: true,
    //   shouldDirty: true
    // });

    setCurrentItems(updatedData);
    setValue(`${tableName}`, updatedData);
  };

  /* 批量刪除 */ // ? old FUNCTION
  // const onDeleteMultiDetail = (data) => {
  //   console.log('data', data[tableName])

  //   const tableData = methods.getValues()[tableName];
  //   const updatedData = tableData.filter(item => !item.isChecked);
  //   methods.setValue(`${tableName}`, updatedData);

  // // TODO: 嘗試用remove刪除多行，但是會壞掉
  //   // const checkedIndexes = tableData
  //   //   .map((item, index) => (item.isChecked ? index : null)) // 找出已勾選的索引
  //   //   .filter(index => index !== null) // 去除未選中的 null 值

  //   // // 倒序刪除，避免索引錯位
  //   // checkedIndexes.reverse().forEach(index => remove(index));

  // 確認 tableData 已更新
  //   console.log("getValues", methods.getValues()[tableName]);
  // };

  /* detail測試按鈕 */
  const detailTest = (data) => {
    console.log(data[tableName]);
    // console.log('data', data)
    // console.log(methods)
    // console.log('dirtyFields', methods.formState.dirtyFields.detailData)
  };

  const renderActionButtons = (row, actionKeys) => {
    return actionKeys.map((actionKey, index) => {
      let icon,
        isCustom = false,
        label,
        className,
        isDisabled = false;

      // Define default actions
      const defaultActions = {
        onDelete: (row) => {
          // Default 刪除功能
          onDelete(row);
          console.log(`Deleting row: ${row.id}`);
          // 自訂義功能
          customActions[actionKey]?.handler(row);
        },
        onCopy: (row) => {
          //Default 複製功能
          const newRow = structuredClone(row);
          append
            ? append({
              ...newRow,
              ROWSEQ_O: watchDetailData.length,
              ROWSEQ: watchDetailData.length,
            })
            : console.error('append is null, 複製失敗喔');
          console.log(`Copying row:`, row);
          // 自訂義功能
          customActions[actionKey]?.handler(row);
        },
        onExport: (row) => {
          //Default 將選取資料存到localstorage
          localStorage.setItem('checkedRow', JSON.stringify(row));
          console.log(`Export row:`, row);
          // 自訂義功能
          customActions[actionKey]?.handler(row);
        },
        onDownload: (row) => {
          // 這個需要打API拿網址，所以先寫在外面
          console.log(`Downloading row: `, row);
          customActions[actionKey]?.handler(row);
        },
        onView: (row) => {
          // 這個需要打API拿網址，所以先寫在外面
          console.log(`Viewing row: `, row);
          customActions[actionKey]?.handler(row);
        },
      };

      switch (actionKey) {
        case 'onDelete':
          icon = faTimes;
          className = 'bg-red-500';
          break;
        case 'onCopy':
          icon = faCopy;
          className = 'bg-blue-500';
          break;
        case 'onDownload':
          icon = faDownload;
          className = 'bg-green-500';
          break;
        case 'onView':
          icon = faEye;
          className = 'bg-yellow-500';
          break;
        case 'onExport':
          icon = faCircleDown;
          className = 'bg-blue-500';
          break;
        case 'onCustom':
          isCustom = true;
          className = `bg-[#3db0d6] font-semibold ${customActions[actionKey]?.className}`;
          isDisabled =
            typeof customActions[actionKey]?.disabled === 'function'
              ? customActions[actionKey].disabled(row)
              : false;
          label = customActions[actionKey]?.label;
          break;
        default:
          return null;
      }
      return (
        <button
          key={index}
          className={`flex justify-center items-center ${label ? `w-auto h-auto rounded-md px-2 py-1` : `w-6 h-6 rounded-full`} ${isDisabled ? 'cursor-not-allowed text-gray-500 bg-gray-400 opacity-70' : 'cursor-pointer text-white'} ${className}`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (isCustom) {
              customActions[actionKey]?.handler(row);
            } else if (defaultActions[actionKey]) {
              defaultActions[actionKey](row);
            }
          }}
          disabled={isDisabled}
          label={label}
        >
          {isCustom ? label : <FontAwesomeIcon icon={icon} className="text-xs" />}
        </button>
      );
    });
  };

  return (
    <>
      {isShowButtonPanel && (
        <div className="flex gap-2 my-3" id="tableButtonPanel">
          <Button
            leftIcon={faPlus}
            label="新增"
            className=""
            onClick={() => handleAddDetail(fields, append)}
          />
          <Button
            leftIcon={faMinus}
            label="刪除"
            className=""
            onClick={handleSubmit((data) => onDeleteMultiDetail(data))}
          />
        </div>
      )}

      {/* 自定義按鈕 */}
      {customButtons && (
        <div className="flex gap-2 my-3" id="customTableButtonsPanel">
          {customButtons.map((btnConfig, index) => (
            <Button
              key={index}
              leftIcon={btnConfig.icon}
              label={btnConfig.label}
              className={btnConfig.className}
              onClick={btnConfig.onClick}
              disabled={btnConfig.disabled}
            />
          ))}
        </div>
      )}
      <table className="w-full select-none table-fixed">
        <thead>
          <tr className="h-12 bg-[#1E88A8] text-white">
            {columns?.map((col, index) => {
              if (col.header === 'checkbox') {
                return (
                  <th key={index} className="text-center px-2">
                    <label className="flex items-center justify-center gap-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        className="w-4 h-4"
                        checked={isAllChecked}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                      />
                      <span>全選</span>
                    </label>
                  </th>
                );
              } else {
                return (
                  <th key={index} className={`text-center ${col.width || col.css}`}>
                    <div className="relative">
                      <span className="mr-2">{col.header || col.displayName}</span>
                      {/* {SortIcon({field:col.field})} */}
                      {col.field && (
                        <div className=" absolute top-1/2 right-2 -translate-y-1/2 flex gap-2"></div>
                      )}
                    </div>
                  </th>
                );
              }
            })}
          </tr>
        </thead>
      </table>
      <div
        className={`w-full overflow-y-auto ${tableHeight ? tableHeight : 'h-[350px]'}`}
        style={{ maxHeight: tableHeight ? undefined : '350px' }}
      >
        <table className="w-full table-fixed">
          <tbody>
            {currentItems.length <= 0 && (
              <tr>
                <td colSpan={columns?.length} className="text-center bg-gray-200 py-2">
                  查無資料
                </td>
              </tr>
            )}
            {/* M檔 BODY*/}
            {(!fields || transformMode) &&
              currentItems?.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`h-12
                ${row?.isChecked || selectedRowId === row?.ROWSEQ_O
                      ? 'bg-[#A5DEE4] text-black'
                      : rowIndex % 2 === 0
                        ? 'bg-white'
                        : 'bg-gray-200'
                    }
              `}
                  onDoubleClick={(event) => handleDoubleClick(row, rowIndex, event)}
                  onClick={(event) => handleRowClick(event, row)}
                >
                  {columns?.map((col, colIndex) => {
                    const key = String(rowIndex) + String(colIndex);
                    if (col.template === 'checkbox') {
                      return (
                        <td key={key} className={`text-center px-2 ${col.width || col.css}`}>
                          <input
                            type="checkbox"
                            checked={row?.isChecked}
                            className="w-4 h-4"
                            onChange={(e) => handleRowCheck(row.ROWSEQ_O, e.target.checked)}
                          />
                        </td>
                      );
                    } else if (col.template === 'actions') {
                      return (
                        <td key={key}>
                          <div className="flex justify-center items-center gap-2">
                            {renderActionButtons(row, col.actions)}
                          </div>
                        </td>
                      );
                    } else if (col.template === 'custom' && col.customRender) {
                      // 自定義渲染邏輯
                      return <td key={colIndex}>{col.customRender(row)}</td>;
                    } else {
                      let isleft = col.field === 'CE_PLANTNAME' 
                        || col.field === 'CE_BODY'
                        || col.field === 'BPAM_NOTICEMSG';
                      return (
                        <td key={key} className={(isleft ? "text-left" : "text-center") + ` px-2 ${col.width || col.css}`}>
                          {row?.[col.field]}
                        </td>
                      );
                    }
                  })}
                </tr>
              ))}
            {/* MD檔 BODY*/}
            {fields &&
              !transformMode &&
              currentItems?.map((field, rowIndex) => {
                // 條件選擇不分頁或分頁時的rowIndex
                const rowIndexByPage = currentPage === 0 ? rowIndex : startIndex + rowIndex;
                return (
                  <tr key={field.id}>
                    {columns.map((col, colIndex) => {
                      const key = String(field.ROWSEQ_O) + String(colIndex);
                      if (col.template === 'checkbox') {
                        return (
                          <td key={key} className="text-center px-2">
                            <Controller
                              name={`[${tableName}][${rowIndexByPage}].isChecked`}
                              control={control}
                              render={({ field }) => (
                                <input
                                  type="checkbox"
                                  className="w-4 h-4"
                                  checked={field.value}
                                  onChange={(e) => field.onChange(e.target.checked)}
                                />
                              )}
                            />
                          </td>
                        );
                      } else if (col.template === 'actions') {
                        return (
                          <td key={key}>
                            <div className="flex justify-center items-center gap-2">
                              {renderActionButtons(field, col.actions)}
                            </div>
                          </td>
                        );
                      } else if (col.template === 'input') {
                        //col.disabled欄位判斷disabled，可從欄位中帶入單一條件
                        //要加上其他條件，如:不可編輯欄位判斷
                        //範例{ header: '期作代碼', field: 'PERIOD_ID',template:"input", width:'min-w-[80px]',maxLength:10,disabled:isEdit ,condition:'noEditButInsertField',required:true},//isEdit
                        let IS_DISABLE_CONDITION = false;
                        if (col.condition === 'noEditButInsertField') {
                          IS_DISABLE_CONDITION = 'crt_no' in field; //帶入disable條件:編輯後不能修改(抓有沒有oldrow的INSERTER)
                        } else if (col.condition === '') {
                          //自定義其他條件 可自行新增
                        }
                        return (
                          <td key={key}>
                            <Controller
                              name={`[${tableName}][${rowIndex}][${col.field}]`}
                              control={control}
                              render={({ field }) => (
                                <Input
                                  className="w-full border-slate-400 bg-transparent  px-0 py-0 bg-white"
                                  type="text"
                                  field={field}
                                  value={field.value}
                                  ref={(element) => setInputRef(element, rowIndex, colIndex)}
                                  handleKeyDown={(event) =>
                                    handleInputKeyDown(event, rowIndex, colIndex)
                                  }
                                  placeholder={col.field}
                                  onBlur={field.onBlur}
                                  onFocus={field.onFocus}
                                  maxLength={col.maxLength}
                                  required={col.required}
                                  disabled={
                                    col.condition === 'noEditButInsertField'
                                      ? IS_DISABLE_CONDITION === true && col.disabled === true
                                      : col.disabled === true
                                  }
                                />
                              )}
                            />
                          </td>
                        );
                      } else if (col.template === 'radio') {
                        //可由前端的radio_VALUE來帶入對應的值(radio_VALUE[KEY,DESC])
                        return (
                          <td key={key}>
                            <Controller
                              name={`[${tableName}][${rowIndex}][${col.field}]`}
                              control={control}
                              render={({ field }) => (
                                <div className="flex justify-start space-x-4 bg-white">
                                  {(col.radio_VALUE && col.radio_VALUE.length > 0
                                    ? col.radio_VALUE
                                    : [
                                      { KEY: 'Y', DESC: '是' }, // 預設值
                                      { KEY: 'N', DESC: '否' },
                                    ]
                                  ).map((option, index) => (
                                    <label key={index}>
                                      <input
                                        type="radio"
                                        value={option.KEY} // 使用對應的 radio KEY
                                        checked={field.value === option.KEY} // 根據值來判斷是否選中
                                        onChange={(e) => field.onChange(e.target.value)}
                                        className="mr-2"
                                      />
                                      {option.DESC} {/* 顯示對應的 radio 描述 */}
                                    </label>
                                  ))}
                                </div>
                              )}
                            />
                          </td>
                        );
                      } else if (col.template === 'checkbox_YN') {
                        return (
                          <td key={key}>
                            <Controller
                              name={`[${tableName}][${rowIndex}][${col.field}]`}
                              control={control}
                              render={({ field }) => (
                                <div className="flex items-center">
                                  <input
                                    type="checkbox"
                                    checked={field.value === 'Y'} // 如果值為 "Y"，則勾選
                                    onChange={(e) => field.onChange(e.target.checked ? 'Y' : 'N')} // 勾選時設為 "Y"，不勾選時設為 "N"
                                    className="w-4 h-4 border-slate-400 bg-transparent"
                                  />
                                  <span className="ml-2">顯示否</span>
                                </div>
                              )}
                            />
                          </td>
                        );
                      } else if (col.template === 'money') {
                        return (
                          <td key={key} className="text-center px-2">
                            <Controller
                              name={`[${tableName}][${rowIndexByPage}][${col.field}]`}
                              control={control}
                              render={({ field }) => (
                                <Input
                                  field={field}
                                  className="w-full outline-none border-2 border-slate-400 bg-transparent rounded focus:border-blue-400 focus:shadow-[0_0px_5px_2px_rgba(96,165,250,0.5)]"
                                  type="money"
                                  isShowThousandsComma={true}
                                  placeholder="僅限輸入數字"
                                  ref={(element) => setInputRef(element, rowIndex, colIndex)}
                                  handleKeyDown={(event) =>
                                    handleInputKeyDown(event, rowIndex, colIndex)
                                  }
                                // value=""
                                />
                              )}
                            />
                          </td>
                        );
                      } else if (col.template === 'dropDown') {
                        return (
                          <td key={key}>
                            <Controller
                              name={`[${tableName}][${rowIndexByPage}][${col.field}]`}
                              control={control}
                              render={({ field }) => (
                                <Dropdown
                                  title="請選擇"
                                  data={dropDownValue}
                                  field={field}
                                  selectedId={field.value}
                                  position="bottom-left"
                                  onSelect={(value) => handleInputChange(value, rowIndex, col.field)}
                                  className="leading-3"
                                  ref={(element) => setInputRef(element, rowIndex, colIndex)}
                                  handleKeyDown={(event) =>
                                    handleInputKeyDown(event, rowIndex, colIndex)
                                  }
                                  setValue={methods.setValue}
                                />
                              )}
                            />
                          </td>
                        );
                      } else if (col.template === 'custom' && col.customRender) {
                        // 自定義渲染邏輯
                        return (
                          <td key={colIndex}>
                            <Controller
                              name={`[${tableName}][${rowIndexByPage}][${col.field}]`}
                              control={control}
                              rules={col.rules} // 傳遞驗證規則
                              render={({ field, fieldState }) => {
                                return col.customRender(
                                  {
                                    ...field, // 傳遞 RHF 的 field 属性
                                    error: fieldState.error?.message, // 傳遞驗證錯誤訊息
                                  },
                                  rowIndex,
                                );
                              }}
                            />
                          </td>
                        );
                      } else {
                        return (
                          <td key={colIndex} className="text-center px-2">
                            {field[col.field]}
                          </td>
                        );
                      }
                    })}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {showPagination && sortedData.length > 0 && (
        <Pagination
          totalItems={sortedData.length}
          itemsPerPageOptions={[10, 50, 100, 150]}
          onPageChange={handlePageChange}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
        />
      )}
    </>
  );
};

export default Table;
