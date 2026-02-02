import { useEffect, useMemo, useRef, useState, useContext } from 'react';
import {TabContext} from '../components/Tab'
import { sortValues } from '../CustomHook/func';
import Input from './Input';
import Dropdown from './Dropdown';
import Pagination from './Pagination';
import { Controller } from 'react-hook-form';
import Button from './Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCode, faPlus, faMinus, faCircleDown, faTimes, faCopy, faDownload, faEye,} from '@fortawesome/free-solid-svg-icons'

/**
 * Table組件 參數說明 *
 * @param {String} tableName Table名稱，用於辨識哪個Table
 * @param {Array} columns Table欄位
 * @param {Array} data Table資料
 * @param {Function} setData  Table更新函數
 * @param {Array} dropDownValue 下拉選項資料
 * @param {Array} fields React Hook Form 的表格資料
 * @param {Function} methods React Hook Form 的 methods
 * @param {Function} useFieldArrayMethods React Hook Form 的 useFieldArray函數
 * @param {Boolean} showPagination 是否顯示分頁
 * @param {Boolean} transformMode 是否為變形模式
 * @param {Number} currentPage 目前頁數
 * @param {Function} setCurrentPage 設定目前頁數
 * @param {Number} selectedRowId 選擇的Row ID
 * @param {Function} setSelectedRowId 更新選擇的Row ID
 * @param {Boolean} isShowButtonPanel 是否顯示按鈕控制列
 * @param {Number} defaultNumberOfRowsPerPage 分頁時，預設每頁顯示的資料數量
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
  setData,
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
  defaultNumberOfRowsPerPage = 5,
  customActions,
  handleDelete = () => {},
  handleClick = () => {},
  handleDoubleClick = () => {},
  handleAddDetail = () => {},
}) => {
  const [sortConfig, setSortConfig] = useState({ field: null, direction: 'asc' });
  const inputRefs = useRef([]); // 這些refs將會指向每個input元素
  const [currentItems, setCurrentItems] = useState([]); // 本頁應顯示的表格內容
  const [startIndex, setStartIndex] = useState(0); // 切分頁面的起始索引
  const [itemsPerPage, setItemsPerPage] = useState(defaultNumberOfRowsPerPage); //預設每頁顯示的資料數量
  const isActive = useContext(TabContext); // 有Tab時，用於判斷用戶正在操作哪個Table

  const { control, setValue, watch, getValues, handleSubmit } = methods || {}; // RHF 的 methods
  const { append, remove, fields } = useFieldArrayMethods || {};
  // const watchDetailData = watch ? watch("detailData") : [];
  const watchDetailData = methods?.watch("detailData");

  const tableData = useMemo(() => {
    return watch ? watch(tableName) || [] : [];
  }, [watch, tableName]);

  const allSelected = useMemo(() => {
    return tableData.length > 0 && tableData.every(item => item?.isChecked);
  }, [tableData]);

   // 將每個input元素的ref儲存在inputRefs.current陣列中
  function setInputRef(element, rowIndex, colIndex) {
    if (!inputRefs.current[rowIndex]) {
      inputRefs.current[rowIndex] = [];
    }
    inputRefs.current[rowIndex][colIndex] = element;
  }

  const handlePageChange = (page, newItemsPerPage) => {
    setCurrentPage(page);
    setItemsPerPage(newItemsPerPage);
  };

  /**分頁邏輯*/
  useEffect(() => {
    // console.log('useEffect 頁面資料數量變化')
    if (fields && watchDetailData?.length <= itemsPerPage && currentPage > 1) {
      setCurrentPage?.(currentPage - 1);
    }
  }, [itemsPerPage, watchDetailData, currentPage, setCurrentPage, fields]);



  // 當按下Enter鍵時，切換到下一個input元素
  const handleInputKeyDown = (event, rowIndex, colIndex) => {

    if (event.key === "Enter") {
      event.preventDefault();

      const numRows = data.length;
      const numCols = columns.length;
      let nextRowIndex = rowIndex;
      let nextColIndex = colIndex + 1;

      if (nextColIndex >= numCols) { // 如果已經是本列的最後一欄(格)，需要跳至下一列第一欄
        nextColIndex = 0;
        nextRowIndex += 1;

        // 最後一列的最後一格
        nextRowIndex == numRows ? alert("恭喜完成表格啦~~下班~~") : ''
      }

      //focus Next Input
      while (nextRowIndex < inputRefs.current.length) { //循環檢查每列
        while (nextColIndex < numCols) { //循環檢查每列的欄位
          const nextElement = inputRefs.current[nextRowIndex][nextColIndex];
          if (nextElement && (nextElement instanceof HTMLInputElement || nextElement instanceof HTMLButtonElement)) {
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
    let rowIndex = newValue.findIndex(row => row.ROWSEQ_O === rowId);

    if (rowIndex === -1) { //表示為新row
      rowIndex = rowId
    }

    methods.setValue(`[${tableName}][${rowIndex}][${colField}]`, value);
  };

  // 全選checkbox控制邏輯
  const handleSelectAll = (checked) => {

    const newData = tableData.map(item => ({
      ...item,
      isChecked: checked
    }));

    methods.reset({
      ...methods.getValues(),
      [tableName]: newData
    });
  };

   /* MD變形版，點擊Row顯示對應資料*/
  const handleRowClick = async (event, row) => {
    event.preventDefault,
    event.stopPropagation();

    // console.log("已選取該行", row);

    if(transformMode){
      const rowId = row.ROWSEQ_O
      setSelectedRowId(rowId);
    }

    handleClick(row);
  };

  /* 排序按鈕 **會重複多次，待優化 */
  // const SortIcon = ({ field }) => {
  //   const [sequence, setSequence] = useState('');
  //   useEffect(() => {
  //     // console.log('useEffect 資料排序')

  //     if (sortConfig.field === field) {
  //       setSequence(sortConfig.direction);
  //     } else {
  //       setSequence('');
  //     }
  //   }, [field]);

  //   const handleSort = () => {
  //     let direction = 'asc';
  //     if (sortConfig.field === field && sortConfig.direction === 'asc') {
  //       direction = 'desc';
  //     }
  //     setSortConfig({ field, direction });
  //   };

  //   return (
  //     <button onClick={handleSort}>
  //       {sequence === 'asc' && (
  //         <i className="pi pi-sort-amount-down" style={{ fontSize: '14px' }}></i>
  //       )}
  //       {sequence === 'desc' && (
  //         <i className="pi pi-sort-amount-up" style={{ fontSize: '14px' }}></i>
  //       )}
  //       {sequence === '' && (
  //           <i className="pi pi-sort-alt" style={{ fontSize: '14px' }} ></i>
  //       )}
  //     </button>
  //   );
  // };


/* *//TODO: 先不要用 SortIcon ，會直接壞掉，後續再修改 */
  // const SortIcon = ({ field }) => {
  //   const [sequence, setSequence] = useState('');

  //   useEffect(() => {
  //     setSequence(sortConfig.field === field ? sortConfig.direction : '');
  //   }, [field]);

  //   return (
  //     <button onClick={() => {
  //       const direction = sortConfig.field === field && sortConfig.direction === 'asc' ? 'desc' : 'asc';
  //       setSortConfig({ field, direction });
  //     }}>
  //       <i className={`pi pi-sort-${sequence === 'asc' ? 'amount-down' :
  //                                   sequence === 'desc' ? 'amount-up' :
  //                                   'alt'}`}
  //          style={{ fontSize: '14px' }} />
  //     </button>
  //   );
  // };

  /* 排序data */
  const sortedData = useMemo(() => {
    const dataToSort = fields?.length ? [...fields] : [...data];
    if (!sortConfig.field) return dataToSort;

    return dataToSort.sort((a, b) => {
      const aValue = a[sortConfig.field];
      const bValue = b[sortConfig.field];
      const direction = sortConfig.direction === 'asc' ? 1 : -1;
      return aValue < bValue ? -direction : aValue > bValue ? direction : 0;
    });
  }, [fields, data, sortConfig.field, sortConfig.direction]);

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
      if (isActive === undefined || !fields ) {  // 當前Table為 masterData
        return data || watch?.(tableName) || [];
      }
      if (transformMode) { // 當前Table為 變形MD
        return watch?.(tableName)?.slice(0, fields.length) || [];
      }
      return fields || [];  // 當前Table為 MD
    };

    const currentData = getCurrentData();
    const newCurrentItems = currentPage === 0 ? currentData :   //當currentPage為0時，表示不分頁
      currentData?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    // const startIndex = (currentPage - 1) * itemsPerPage;
    // const endIndex = startIndex + itemsPerPage;

    setCurrentItems(newCurrentItems || []);
    setStartIndex((currentPage - 1) * itemsPerPage);
  }, [sortedData, currentPage, itemsPerPage, tableName, isActive, transformMode, fields, data, watch]);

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
        shouldDirty: true   //將該欄位標記為“已變更”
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
      .map((item, index) => item.isChecked ? index : -1)
      .filter(index => index !== -1)
      .sort((a, b) => b - a);

    // indexesToRemove.forEach(index => {
    //   if (remove) {
    //     remove(index);
    //   }
    // });

    const updatedData = tableData.filter((_, i) => !indexesToRemove.includes(i));
    console.log('updatedData', updatedData)

    // methods.setValue(tableName, updatedData, {
    //   shouldValidate: true,
    //   shouldDirty: true
    // });

    setCurrentItems(updatedData);
    setData(updatedData)

  };

    /* 批量刪除 */   // ? old FUNCTION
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
    console.log(data[tableName])
    // console.log('data', data)
    // console.log(methods)
    // console.log('dirtyFields', methods.formState.dirtyFields.detailData)
  }

  const renderActionButtons = (row, actionKeys) => {
    return actionKeys.map((actionKey, index) => {
      let icon,
        color,
        isCustom = false,
        label,
        className;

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
        const newRow = structuredClone(row)
        append ? append({...newRow, ROWSEQ_O: watchDetailData.length, ROWSEQ: watchDetailData.length}) : console.error('append is null, 複製失敗喔')
        console.log(`Copying row:`, row);
        // 自訂義功能
        customActions[actionKey]?.handler(row);
      },
      onExport: (row) => {
        //Default 將選取資料存到localstorage
        localStorage.setItem("checkedRow", JSON.stringify(row));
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
      }
    };

      switch (actionKey) {
        case "onDelete":
          icon = faTimes;
          className = "bg-red-500";
          break;
        case "onCopy":
          icon = faCopy;
          className = "bg-blue-500";
          break;
        case "onDownload":
          icon = faDownload;
          className = "bg-green-500";
          break;
        case "onView":
          icon = faEye;
          className = "bg-yellow-500";
          break;
        case "onExport":
          icon = faCircleDown;
          className = "bg-blue-500";
          break;
        case "onCustom":
          isCustom = true;
          className = `bg-[#3db0d6] font-semibold ${customActions[actionKey]?.className}`;
          label = customActions[actionKey]?.label;
          break;
        default:
          return null;
      }
      return (
        <button
          key={index}
          className={`flex justify-center items-center ${ label ? `w-auto h-auto rounded-md px-2 py-1` : `w-6 h-6 rounded-full`} text-white ${className}`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
             if (isCustom) {
              customActions[actionKey]?.handler(row);
            } else if (defaultActions[actionKey]) {
              defaultActions[actionKey](row);
            }
          }}
        >
          {isCustom ? label : (
            <FontAwesomeIcon icon={icon} style={{ fontSize: "12px" }} />
          )}
        </button>
      );
    });
  };

  return (
    <>
      {isShowButtonPanel &&
      <div className="flex gap-2 my-3">
        <Button leftIcon={faPlus} label="新增" className="" onClick={() => handleAddDetail(tableData , append)}/>
        <Button leftIcon={faMinus} label="刪除" className="" onClick={handleSubmit((data)=>onDeleteMultiDetail(data))}/>
        {/* <Button leftIcon={faCode} label="D測試" className="" onClick={handleSubmit((data)=>detailTest(data))}/> */}
      </div>}
      <table className='w-full select-none overflow-y-auto'>
        <thead>
          <tr className='h-12 bg-green-500 text-white'>
            {columns?.map((col, index) => {
              if (col.header === "checkbox") {
                return <th key={index} className="text-center p-2">
                    <input
                      type="checkbox"
                      className="w-4 h-4"
                      checked={allSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </th>
              } else {
                return <th key={index} className={`text-center ${col.width}`}>
                  <div className='relative'>
                    <span className='mr-2'>{col.header || col.displayName}</span>
                    {/* {SortIcon({field:col.field})} */}
                    {col.field && <div className=' absolute top-1/2 right-2 -translate-y-1/2 flex gap-2'>
                    </div>}
                  </div>
                </th>;
              }
            })}
          </tr>
        </thead>
        <tbody >

        {(currentItems.length <= 0) && (
          <tr>
            <td colSpan={columns?.length} className="text-center bg-gray-200 py-2">
              查無資料 { tableName && `，請點選「新增」建立第一筆資料`}
            </td>
          </tr>
        )}
        {/* M檔 BODY*/}
          {(!fields || transformMode) && currentItems?.map((row, rowIndex) => (
            <tr
             key={rowIndex}
              className={`
                ${
                row.isChecked || selectedRowId === row.ROWSEQ_O ? 'bg-green-300 text-black' :
                rowIndex % 2 === 0 ? 'bg-white' :'bg-gray-200'
                }
              `}
              onDoubleClick={(event) => handleDoubleClick(row, rowIndex, event)}
              onClick={(event) => handleRowClick(event, row)}
            >
              {columns?.map((col, colIndex) => {
                const key = String(rowIndex) + String(colIndex)
                if (col.template === "checkbox") {
                  return (
                    <td key={key} className="text-center px-2">
                    <Controller
                        name={`[${tableName}][${rowIndex}][${col.field}]`}
                        control={control}
                        render={({ field }) => (
                          <input
                            type="checkbox"
                            className='w-4 h-4'
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                        )} />
                    </td>
                  )
                } else if (col.template === "actions") {
                  return (
                    <td key={key}>
                      <div className='flex justify-center items-center gap-2'>
                        {renderActionButtons(row, col.actions)}
                      </div>
                    </td>
                  )
                } else if (col.customRender) { // 自定義渲染邏輯
                  return (
                    <td key={colIndex}>
                      {col.customRender(row)}
                    </td>
                  );
                } else {
                  return (
                    <td key={key} className='text-center px-2'>
                      { row[col.field] }
                    </td>
                  )
                }
              })}
            </tr>
          ))}
        {/* MD檔 BODY*/}
          {fields && !transformMode && currentItems?.map((field, rowIndex) => (
            <tr key={field.id}>
              {columns.map((col, colIndex) => {
                const key = String(field.ROWSEQ_O) + String(colIndex)
                if (col.template === "checkbox") {
                  return (
                      <td key={key} className="text-center px-2">
                        <Controller
                          name={`[${tableName}][${rowIndex}][${col.field}]`}
                          control={control}
                          render={({ field }) => (
                          <input
                            type="checkbox"
                            className='w-4 h-4'
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                          )}
                        />
                      </td>
                    )
                } else if (col.template === "actions") {
                  return (
                    <td key={key}>
                      <div className='flex justify-center items-center gap-2'>
                        {renderActionButtons(field, col.actions)}
                      </div>
                    </td>
                  )
                } else if (col.template === 'input') {
                  return (
                    <td key={key}>
                      <Controller
                        name={`[${tableName}][${rowIndex}][${col.field}]`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            className='w-full border-slate-400 bg-transparent px-0 py-0 bg-white'
                            type='text'
                            field={field}
                            value={field.value}
                            ref={(element) => setInputRef(element, rowIndex, colIndex)}
                            handleKeyDown={(event) => handleInputKeyDown(event, rowIndex, colIndex)}
                            placeholder={col.field}
                            onBlur={field.onBlur}
                            onFocus={field.onFocus}
                          />
                        )}
                      />
                    </td>
                  );
                } else if (col.template === "money"){
                  return(
                    <td key={key} className='text-center px-2'>
                    <Controller
                        name={`[${tableName}][${rowIndex}][${col.field}]`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            field={field}
                            className='w-full outline-none border-2 border-slate-400 bg-transparent rounded focus:border-blue-400 focus:shadow-[0_0px_5px_2px_rgba(96,165,250,0.5)]'
                            type='money'
                            isShowThousandsComma={true}
                            placeholder='僅限輸入數字'
                            ref={(element) => setInputRef(element, rowIndex, colIndex)}
                            handleKeyDown={(event) => handleInputKeyDown(event, rowIndex, colIndex)}
                            value=''
                          />
                        )}
                      />
                    </td>
                  )

                } else if (col.template === 'dropDown') {
                  return (
                    <td key={key}>
                    <Controller
                      name={`[${tableName}][${rowIndex}][${col.field}]`}
                      control={control}
                      render={({ field  }) =>
                        <Dropdown
                          title="請選擇"
                          data={dropDownValue}
                          field={field}
                          selectedId={field.value}
                          position="bottom-left"
                          onSelect={(value) => handleInputChange(value, rowIndex, col.field)}
                          className="leading-3 bg-white"
                          ref={(element) => setInputRef(element, rowIndex, colIndex)}
                          handleKeyDown={(event) => handleInputKeyDown(event, rowIndex, colIndex)}
                          setValue={methods.setValue}
                        />
                      } />
                    </td>
                  );
                } else {
                  return (
                    <td key={key} className='text-center px-2'>
                      { field[col.field] }
                    </td>
                  )
                }
              })}
            </tr>
          ))}

        </tbody>
      </table>
      {showPagination && sortedData.length > 0 &&
      <Pagination
        totalItems={sortedData.length}
        itemsPerPageOptions={[5, 10, 20, 50]}
        onPageChange={handlePageChange}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
      />}
    </>

  );
};

export default Table;
