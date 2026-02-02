import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { useState, useEffect, useMemo, useRef } from 'react';
import Pagination from './Pagination';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpShortWide,
  faArrowDownShortWide,
  faThumbtackSlash,
  faThumbtack,
} from '@fortawesome/free-solid-svg-icons';

const parseMinWidth = (className) => {
  const match = className?.match(/min-w-\[(\d+)px\]/);
  return match ? parseInt(match[1]) : 'auto'; // 如果沒有找到，預設 auto
};

const BTable = ({
  name,
  columns,
  setColumns,
  emptyRow,
  isShowDefaultButton = true,
  isShowAddButton = true,
  isShowDelButton = true,
  customButtons = [],
  onAddRow,
  onRowDelete,
  methods,
  handlePageChange,
  currentPage,
  itemsPerPage,
  handleClick = () => {},
  handleDoubleClick = () => {},
}) => {
  const inputRefs = useRef([]); // 這些refs將會指向每個input元素
  const [selectedRows, setSelectedRows] = useState([]);
  const [columnWidths, setColumnWidths] = useState(
    columns?.map((col) => ({ field: col.field, width: parseMinWidth(col.width) })),
  );
  const [frozenColumns, setFrozenColumns] = useState(
    columns.filter((col) => col.frozen).map((col) => col.field),
  );

  const [draggedColumn, setDraggedColumn] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: '', direction: '' });
  const [resizingColumn, setResizingColumn] = useState(null); // 調整寬度的欄位
  const [isResizing, setIsResizing] = useState(false);
  const { control, getValues, setValue, watch } = methods || {};
  const { fields, append, remove, insert } = useFieldArray({ control, name });
  const tableName = name;

  const watchedFields = watch(name); // 即時監控表單內容
  // const updatedFields = fields.map((field, index) => ({
  //   ...field,
  //   ...watchedFields?.[index], // 合併fields的靜態快照id 與 watch的即時內容
  // }));
  const updatedFields = useMemo(() => {
    return fields.map((field, index) => ({
      ...field,
      ...watchedFields?.[index],
    }));
  }, [fields, watchedFields]);

  // 將每個input元素的ref儲存在inputRefs.current陣列中
  function setInputRef(element, rowIndex, colIndex) {
    if (!inputRefs.current[rowIndex]) {
      inputRefs.current[rowIndex] = [];
    }
    inputRefs.current[rowIndex][colIndex] = element;
  }

  // 處理按下Enter鍵或Tab鍵時移動焦點到下一個輸入框
  const handleInputKeyDown = (event, rowIndex, colIndex) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      let nextRowIndex = rowIndex;
      let nextColIndex = colIndex + 1;

      // 找到下一個可聚焦的元素
      while (nextRowIndex < currentItems.length) {
        while (nextColIndex < columns.length) {
          if (
            columns[nextColIndex].template !== 'checkbox' ||
            columns[nextColIndex].template !== 'actions'
          ) {
            const nextInput = inputRefs.current[nextRowIndex][nextColIndex];
            if (nextInput) {
              nextInput.focus();
              return;
            }
          }
          nextColIndex++;
        }
        nextRowIndex++;
        nextColIndex = 0;
      }

      // 如果到達最後一個輸入框，添加new Row並聚焦到第一個輸入框
      if (nextRowIndex >= currentItems.length) {
        handleAppend();
        setTimeout(() => {
          const newRowIndex = currentItems.length;
          for (let i = 0; i < columns.length; i++) {
            if (
              columns[nextColIndex].template !== 'checkbox' ||
              columns[nextColIndex].template !== 'actions'
            ) {
              const firstInput = inputRefs.current[newRowIndex][i];
              if (firstInput) {
                firstInput.focus();
                return;
              }
            }
          }
        }, 0);
      }
    }
  };

  // Memoize sorted data by using the actual form values
  const sortedFields = useMemo(() => {
    if (!sortConfig.key) return updatedFields;

    return [...updatedFields].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (aVal === undefined || bVal === undefined) return 0;

      // 檢查是否可轉換為數字
      const isANumber = !isNaN(parseFloat(aVal));
      const isBNumber = !isNaN(parseFloat(bVal));

      // 如果都可以轉換為數字
      if (isANumber && isBNumber) {
        return sortConfig.direction === 'asc'
          ? parseFloat(aVal) - parseFloat(bVal)
          : parseFloat(bVal) - parseFloat(aVal);
      }

      // 否則使用字串比較
      return sortConfig.direction === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [updatedFields, sortConfig.key, sortConfig.direction, fields.length]);

  // Handle select all rows
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(fields.map((_, index) => index));
    } else {
      setSelectedRows([]);
    }
  };

  // Handle single row selection
  const handleSelectRow = (index) => {
    setSelectedRows((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  // Sorting logic
  const handleSort = (field) => {
    setSortConfig((prev) => ({
      key: field,
      direction: prev.key === field ? (prev.direction === 'asc' ? 'desc' : 'asc') : 'asc',
    }));
  };

  // Pagination calculations
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = sortedFields.slice(startIndex, startIndex + itemsPerPage);

  const handleAppend = () => {
    const emptyRowWithId = { ...emptyRow, ROWSEQ_O: fields.length + 1 };
    append(emptyRowWithId);

    const newTotalPages = Math.ceil((fields.length + 1) / itemsPerPage);
    if (fields.length === 0) {
      // 新增第一筆資料時，切換至第一頁
      handlePageChange(1, itemsPerPage);
    } else if (newTotalPages > currentPage) {
      // 新增資料超出當頁數量，自動切換頁碼
      handlePageChange(newTotalPages, itemsPerPage);
    }
  };
  const handleCopy = (index) => {
    const itemToCopy = watchedFields[index];
    const copyId = Math.random().toString(36).substring(7);

    // 確保複製的資料有明確的標識
    const copiedItem = {
      ...itemToCopy,
      ROWSEQ_O: watchedFields.length + 1,
      id: undefined, // 移除原本的 id，讓 useFieldArray 自動產生新的
      copyId: copyId,
      _isCopy: true, // 添加標記，方便追蹤
    };
    
    // 在當前後面位置插入複製的資料
    insert(index + 1, copiedItem);

    const newTotalPages = Math.ceil((fields.length + 1) / itemsPerPage);
    if (fields.length === 0) {
      // 新增第一筆資料時，切換至第一頁
      handlePageChange(1, itemsPerPage);
    } else if (newTotalPages > currentPage) {
      // 新增資料超出當頁數量，自動切換頁碼
      handlePageChange(newTotalPages, itemsPerPage);
    }
  };

  // Handle row deletion
  // ! BUG: 新複製的ROW，刪除時會有錯誤，需要修正
  const handleDelete = (index) => {
    // 1. 先取得當前頁面的項目索引
    const sortedIndex = startIndex + index;

    // 2. 從排序後的資料中獲取要刪除的項目
    const itemToDelete = sortedFields[sortedIndex];

    // 3. 在原始資料中查找對應項目的索引
    let actualIndex = -1;

    // 4. 依序檢查 id 和 copyId
    if (itemToDelete.id) {
      actualIndex = fields.findIndex((field) => field.id === itemToDelete.id);
    }

    if (actualIndex === -1 && itemToDelete.copyId) {
      actualIndex = fields.findIndex((field) => field.copyId === itemToDelete.copyId);
    }

    if (actualIndex !== -1) {
      // 5. 執行刪除
      remove(actualIndex);

      console.log({
        sortedIndex,
        itemToDelete,
        actualIndex,
        fields: fields.map((f) => ({ id: f.id, copyId: f.copyId })),
      });

      console.log('fields: ', fields);
      console.log('sortedFields', sortedFields);
      console.log('updatedFields ', updatedFields);

      // 6. 更新選取狀態
      setSelectedRows((prev) =>
        prev.filter((i) => i !== actualIndex).map((i) => (i > actualIndex ? i - 1 : i)),
      );

      // 7. 調整頁面
      const newTotalPages = Math.ceil((fields.length - 1) / itemsPerPage);
      if (currentPage > newTotalPages) {
        handlePageChange(newTotalPages, itemsPerPage);
      }
    } else {
      console.error('無法找到要刪除的項目', itemToDelete);
    }
  };

  // console.log('index', index);
  // // 獲取排序後的實際索引
  // const sortedIndex = startIndex + index;
  // console.log('sortedIndex', sortedIndex);
  // let actualIndex = fields.findIndex((field) => field.id === sortedFields[sortedIndex].id);
  // if (actualIndex === -1) {
  //   actualIndex = fields.findIndex((field) => field.copyId === sortedFields[sortedIndex].copyId);
  // }
  // console.log('sortedFields', sortedFields[sortedIndex]);
  // console.log('fields', fields);

  // if (actualIndex !== -1) {
  //   remove(actualIndex);
  //   // 更新選取狀態
  //   setSelectedRows((prev) =>
  //     prev.filter((i) => i !== actualIndex).map((i) => (i > actualIndex ? i - 1 : i)),
  //   );

  //   // 調整頁面
  //   const newTotalPages = Math.ceil((fields.length - 1) / itemsPerPage);
  //   if (currentPage > newTotalPages) {
  //     handlePageChange(newTotalPages, itemsPerPage);
  //   }
  // }

  // Handle bulk deletion 批量刪除
  const handleBulkDelete = () => {
    const sortedSelectedRows = [...selectedRows].sort((a, b) => b - a);
    sortedSelectedRows.forEach((index) => {
      remove(index);
    });
    setSelectedRows([]);

    // Adjust current page if necessary
    const newTotalPages = Math.ceil((fields.length - sortedSelectedRows.length) / itemsPerPage);
    if (currentPage > newTotalPages) {
      handlePageChange(newTotalPages, itemsPerPage);
    }
  };

  // 處理欄位寬度調整的滑鼠事件
  const handleMouseDown = (e, columnKey) => {
    // 防止觸發拖曳事件
    e.stopPropagation();

    const startX = e.clientX;
    const columnIndex = columnWidths.findIndex((col) => col.field === columnKey);
    const startWidth = columnWidths[columnIndex].width;
    const minWidth = parseMinWidth(columns[columnIndex].width);

    setIsResizing(true);

    const handleMouseMove = (e) => {
      const deltaX = e.clientX - startX;
      const newWidth = Math.max(minWidth, startWidth + deltaX);

      const newColumnWidths = [...columnWidths];
      newColumnWidths[columnIndex] = {
        ...newColumnWidths[columnIndex],
        width: newWidth,
      };

      setColumnWidths(newColumnWidths);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      setResizingColumn(null);
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    setResizingColumn(columnKey);
  };

  // 獲取特定欄位寬度
  const getColumnWidth = (key) => {
    const widthConfig = columnWidths.find((col) => col.field === key);
    return widthConfig?.width !== 'auto' ? widthConfig?.width : false;
  };

  // 拖曳列排序
  const handleDragStart = (e, column) => {
    // 不允許凍結的欄位被拖曳
    if (frozenColumns.includes(column.field) || isResizing) return;

    setDraggedColumn(column);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target);
  };

  const handleDragOver = (e) => {
    // 防止調整寬度時觸發拖曳
    if (isResizing) return;

    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetColumn) => {
    // 防止調整寬度時觸發拖曳
    if (isResizing) return;

    e.preventDefault();

    // 不允許拖曳到凍結欄位上
    if (frozenColumns.includes(targetColumn.field) || !draggedColumn) return;

    if (draggedColumn.field !== targetColumn.field) {
      // 重新排序 columns
      const newColumns = [...columns];
      const draggedIndex = newColumns.findIndex((col) => col.field === draggedColumn.field);
      const targetIndex = newColumns.findIndex((col) => col.field === targetColumn.field);

      newColumns.splice(draggedIndex, 1);
      newColumns.splice(targetIndex, 0, draggedColumn);

      // 重新排序 columnWidths
      const newColumnWidths = newColumns.map((col) =>
        columnWidths.find((w) => w.field === col.field),
      );

      setColumns(newColumns); // 這裡的setColumns需要從外部傳入
      setColumnWidths(newColumnWidths);
    }

    setDraggedColumn(null);
  };

  // 切換凍結欄位
  const toggleFrozenColumn = (key) => {
    setFrozenColumns((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key); // 如果已經存在，則取消凍結
      }
      return [...prev, key]; // 依照按下的順序加入
    });
  };

  // 左方固定顯示欄位 `checkbox` 和 `actions`
  const LeftFixedColumns = columns.filter(
    (col) => (col.header === 'checkbox' && col.template === 'checkbox') || col.template === 'actions',
  );

  // 取得需要排序的欄位（排除 `checkbox` 和 `actions`）
  const sortableColumns = columns.filter(
    (col) => !(col.header === 'checkbox' && col.template === 'checkbox') && col.template !== 'actions',
  );

  // 凍結欄位與非凍結欄位分類
  // const frozenSorted = sortableColumns.filter((col) => frozenColumns.includes(col.field));
  // 依照 frozenColumns 的順序來排序
  const frozenSorted = frozenColumns
    .map((key) => sortableColumns.find((col) => col.field === key))
    .filter(Boolean); // 過濾掉 undefined，確保只保留有效欄位
  const nonFrozenSorted = sortableColumns.filter((col) => !frozenColumns.includes(col.field));

  // 合併排序結果
  const sortedColumns = [...LeftFixedColumns, ...frozenSorted, ...nonFrozenSorted];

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

  return (
    <div className="w-full">
      {/* Action Buttons */}
      <div className="mb-4 flex gap-2" id="tableButtonPanel">
        {isShowDefaultButton && (
          <div className="flex gap-2 my-3" id="tableButtonPanel">
            {isShowAddButton && (
              <Button leftIcon={faPlus} label="新增" className="" onClick={handleAppend} />
            )}
            {isShowDelButton && (
              <Button
                leftIcon={faMinus}
                label="刪除"
                className="bg-red-500"
                onClick={handleBulkDelete}
              />
            )}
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
      </div>

      {/* Table */}
      <div className="max-h-[380px] overflow-auto">
        <table className="w-full bg-white border">
          <thead className="bg-[#1E88A8] text-white sticky top-0 z-10">
            <tr>
              {sortedColumns.map((column, index) => {
                const isFrozen = frozenColumns.includes(column.field);
                const width = getColumnWidth(column.field) || '';
                return (
                  <th
                    key={column.field}
                    className={`p-2 border ${column.width || column.css} ${isFrozen ? 'sticky left-0 bg-gray-500 z-10' : 'cursor-move'} 
                    ${draggedColumn?.field === column.field ? 'opacity-50' : ''}`}
                    draggable={!isFrozen && !isResizing}
                    onDragStart={(e) => handleDragStart(e, column)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, column)}
                    style={{
                      width: `${width}px`,
                      position: 'relative',
                    }}
                  >
                    {column.header === 'checkbox' ? (
                      <input
                        type="checkbox"
                        className="w-4 h-4"
                        onChange={handleSelectAll}
                        checked={selectedRows.length === fields.length && fields.length > 0}
                      />
                    ) : (
                      <>
                        <div
                          className={
                            column.template !== 'actions' ? 'flex items-center justify-between' : ''
                          }
                        >
                          <span className="">{column.header || column.displayName}</span>
                          {column.field && column.template !== 'actions' && (
                            <div className="flex items-center ju">
                              <div className="ml-1">
                                {/* 排序按鈕 */}
                                <button
                                  className={`w-4 h-4 cursor-pointer ${
                                    sortConfig.key === column.field &&
                                    sortConfig.direction === 'desc'
                                      ? 'text-yellow-300'
                                      : ''
                                  }`}
                                  onClick={() => handleSort(column.field)}
                                >
                                  {sortConfig.direction === 'asc' ? (
                                    <FontAwesomeIcon icon={faArrowDownShortWide} />
                                  ) : (
                                    <FontAwesomeIcon icon={faArrowUpShortWide} />
                                  )}
                                </button>
                              </div>
                              {/* 凍結按鈕 */}
                              <button
                                onClick={() => toggleFrozenColumn(column.field)}
                                className="ml-2 text-blue-100"
                              >
                                {isFrozen ? (
                                  <FontAwesomeIcon icon={faThumbtackSlash} />
                                ) : (
                                  <FontAwesomeIcon icon={faThumbtack} />
                                )}
                              </button>

                              {/* 欄位寬度調整區域 */}
                              <div
                                onMouseDown={(e) => handleMouseDown(e, column.field)}
                                className={`absolute right-0 top-0 bottom-0 w-2 hover:bg-blue-200 cursor-col-resize ${resizingColumn === column.field ? 'bg-blue-300' : ''} `}
                              />
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {currentItems.length <= 0 && (
              <tr>
                <td colSpan={columns?.length} className="text-center bg-gray-200 py-2">
                  查無資料
                </td>
              </tr>
            )}
            {currentItems.map((row, rowIndex) => {
              const actualIndex = startIndex + rowIndex;
              const isFrozen = frozenColumns.includes(row.field);
              const width = getColumnWidth(row.field) ? `w-[${getColumnWidth(row.field)}px]` : '';
              return (
                <tr
                  key={row.id || actualIndex}
                  className={`border-b
                  ${
                    selectedRows.includes(actualIndex)
                      ? 'bg-blue-200'
                      : rowIndex % 2 === 0
                        ? 'bg-white'
                        : 'bg-gray-200'
                  }
                  ${isFrozen ? 'sticky left-0 bg-white z-10' : ''}
                  `}
                  style={{
                    width: `${width}px`,
                    maxWidth: `${width}px`,
                  }}
                  onDoubleClick={(event) => handleDoubleClick(row, rowIndex, event)}
                  // onClick={(event) => handleRowClick(event, row)}
                >
                  {sortedColumns.map((column, colIndex) => (
                    <td
                      // key={colIndex}
                      key={column.field}
                      className="text-center px-2"
                    >
                      {renderCell(
                        tableName,
                        column,
                        row,
                        actualIndex,
                        colIndex,
                        control,
                        () => handleSelectRow(actualIndex),
                        () => handleDelete(rowIndex),
                        () => handleCopy(rowIndex),
                        selectedRows,
                        setInputRef,
                        handleInputKeyDown,
                        column.disabled //isEdit
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        totalItems={fields.length}
        itemsPerPageOptions={[10, 50, 100, 150]}
        onPageChange={handlePageChange}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
      />
    </div>
  );
};

// Helper function to render different cell types
const renderCell = (
  tableName,
  column,
  row,
  rowIndex,
  colIndex,
  control,
  onSelect,
  onDelete,
  onCopy,
  selectedRows,
  setInputRef,
  handleInputKeyDown,
  disabled,
) => {
  switch (column.template) {
    case 'checkbox':
      if (column.header === 'checkbox') {
        return (
          <input
            type="checkbox"
            className="w-4 h-4"
            onChange={onSelect}
            checked={selectedRows.includes(rowIndex)}
          />
        );
      } else {
        return (
          <Controller
            name={`${tableName}.${rowIndex}.${column.field}`}
            control={control}
              render={({ field }) => (
                <Input
                  field={field}
                  type="checkbox"
                  className="w-4 h-4"
                  disabled={disabled}
                />
              )}
          />
        );
      }

    case 'actions':
      return (
        column.actions?.includes('onDelete') && (
          // <div className="flex justify-center items-center">
          //   <Button
          //     leftIcon={faTimes}
          //     onClick={onDelete}
          //     className=" bg-red-500 hover:text-black w-6 h-6 rounded-full px-2 py-1 text-white text-xs"
          //   />
          // </div>
          <div className="flex justify-center items-center gap-2">
            {column.actions?.includes('onDelete') && (
              <Button
                leftIcon={faTimes}
                onClick={onDelete}
                className="bg-red-500 hover:text-black w-6 h-6 rounded-full px-2 py-1 text-white text-xs"
              />
            )}
            {column.actions?.includes('onCopy') && (
              <Button
                leftIcon={faCopy}
                onClick={onCopy}
                className="bg-blue-500 hover:text-black w-6 h-6 rounded-full px-2 py-1 text-white text-xs"
              />
            )}
            {column.customActions?.map((action, index) => (
              <Button
                key={index}
                leftIcon={action.icon}
                onClick={() => action.onClick(row)}
                className={action.className}
              />
            ))}
          </div>
        )
      );

    case 'custom':
      return column.customRender(row, rowIndex);

    case 'money':
      return (
        <Controller
          name={`${tableName}.${rowIndex}.${column.field}`}
          control={control}
          render={({ field }) => (
            <Input
              field={field}
              className="w-full outline-none border-2 border-slate-400 bg-transparent rounded focus:border-blue-400 focus:shadow-[0_0px_5px_2px_rgba(96,165,250,0.5)]"
              type="money"
              isShowThousandsComma={true}
              placeholder="僅限輸入數字"
              ref={(element) => setInputRef(element, rowIndex, colIndex)}
              handleKeyDown={(event) => handleInputKeyDown(event, rowIndex, colIndex)}
              disabled={disabled}
            />
          )}
        />
      );

    case 'input':
      return (
        <Controller
          name={`${tableName}.${rowIndex}.${column.field}`}
          control={control}
          defaultValue={row[column.field] || ''}
          render={({ field }) => (
            <Input
              className="w-full border-slate-400 bg-transparent"
              type="text"
              field={field}
              ref={(element) => setInputRef(element, rowIndex, colIndex)}
              handleKeyDown={(event) => handleInputKeyDown(event, rowIndex, colIndex)}
              // placeholder={field}
              onBlur={field.onBlur}
              onFocus={field.onFocus}
              disabled={disabled}
            />
          )}
        />
      );

    case 'select':
      return (
        <Controller
          name={`${tableName}.${rowIndex}.${column.field}`}
          control={control}
          defaultValue={row[column.field] || ''}
          render={({ field }) => (
            <Dropdown
              title={column.optionsTitle || '--請選擇--'}
              field={field}
              data={column.options}
              className={'w-full min-h-[35px]' + (column.noShowFirst && rowIndex === 0 ? ' hidden' : '')}
              menuPortalTarget={document.body}
              addInputWithFilter={true}
              ref={(element) => setInputRef(element, rowIndex, colIndex)}
              onKeyDown={(event) => handleInputKeyDown(event, rowIndex, colIndex)}
              handleParentChange={column.handleParentChange}
              disabled={disabled && row['isEdit']}
            />
          )}
        />
      );

    default:
      return row[column.field];
  }
};

export default BTable;
