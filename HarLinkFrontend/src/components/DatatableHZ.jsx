import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import Paginator from '../components/Pagination';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faLock,
  faUnlock,
  faTrashAlt,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
//import Modal from '../components/ModalHZ';
//import Input from './InputHZ';
import _ from 'lodash-es';
import { createPortal } from 'react-dom';
import { Checkbox } from '../components/Checkbox';
import DropDown from '../components/Dropdown';
import RadioGroup from '../components/Radio';
import PropTypes from 'prop-types';

var draggedTableId = ''; //目前拖拉的DataTable Component

/**
 * 取得真正要顯示在Table上的Row資料
 * @param {boolean} lazy 是否lazy load
 * @param {boolean} paginator 是否分頁
 * @param {object} localFilters Clinet用Filter
 * @param {Number} localPage Client用Paging
 * @param {Number} localPageSize Client用PageSize
 * @param {Array} value 資料
 * @param {Number} totalRecord 總筆數
 * @param {Number} frozenValue 凍結的資料列
 * @param {string} sortField 排序欄位
 * @param {string} sortOrder 排序種類(不排、升冪、降冪)
 * @returns {object} {value:真正要顯示在畫面上的資料，totalRecords:資料的總筆數，Client Load為全部data的數量，Lazy Load為資料庫data的數量}
 */
const realValue = (
  lazy,
  paginator,
  localFilters,
  localPage,
  localPageSize,
  value,
  totalRecord,
  frozenValue = [],
  sortField,
  sortOrder,
) => {
  let tmpValue = [...value];
  let totalRecords = lazy ? totalRecord : value.length;
  if (!lazy) {
    if (sortField && sortOrder) {
      let sortFunc = () => {};
      if (sortOrder == 'desc') {
        sortFunc = (a, b) => {
          if (a[sortField] < b[sortField]) {
            return 1;
          } else {
            return -1;
          }
        };
      } else if (sortOrder == 'asc') {
        sortFunc = (a, b) => {
          if (a[sortField] > b[sortField]) {
            return 1;
          } else {
            return -1;
          }
        };
      }
      tmpValue = tmpValue.sort(sortFunc);
    }
    tmpValue = tmpValue.filter((x) => {
      return Object.entries(localFilters).every(([field, value]) => {
        return x[field].toString().toLowerCase().includes(value.toLowerCase());
      });
    });

    totalRecords = tmpValue.length;

    if (paginator) {
      tmpValue = tmpValue.filter((x, index) => {
        return index < (localPage + 1) * localPageSize && index >= localPage * localPageSize;
      });
    }
  }

  if (Array.isArray(frozenValue)) {
    frozenValue.forEach((fValue) => {
      const index = tmpValue.findIndex((item) => _.isEqual(item, fValue));
      tmpValue.splice(index, 1);
    });
  }

  return { value: tmpValue, totalRecords: totalRecords };
};

//sortting的順序，無排序->升序->降序
const sortOrderMap = { '': 'asc', asc: 'desc', desc: '' };

/**
 * 取得要鎖定的column的鎖定css位置資訊
 * @param {number} currentIndex 目前要鎖定的Column Index
 * @param {Array} columns columns序列
 * @param {Array} colRefs columns的ref
 * @returns {object} 要鎖定的column的鎖定css位置資訊
 */
const getFrozenPos = (currentIndex, columns = [], colRefs) => {
  let positionObj = {};
  const alignType = columns[currentIndex].alignFrozen;

  if (alignType == 'left' || !alignType) {
    if (currentIndex == 0) {
      positionObj['left'] = '0px';
    } else {
      if (colRefs.current[currentIndex - 1]) {
        positionObj['left'] = colRefs.current[currentIndex - 1].offsetWidth + 'px';
      }
    }
  } else if (alignType == 'right') {
    //第一個
    if (currentIndex == 0) {
      if (colRefs.current[currentIndex]) {
        positionObj['right'] = colRefs.current[currentIndex].offsetWidth + 'px';
      }
      positionObj['left'] = '0px';
    }
    //最後一個
    else if (currentIndex == columns.length - 1) {
      positionObj['right'] = '0px';
    } else if (columns.length > 2 && (currentIndex == 1 || currentIndex == columns.length - 2)) {
      if (colRefs.current[currentIndex + 1]) {
        positionObj['right'] = colRefs.current[currentIndex + 1].offsetWidth + 'px';
      }
    } else {
      if (colRefs.current[currentIndex - 1]) {
        positionObj['left'] = colRefs.current[currentIndex - 1].offsetWidth;
      }

      if (colRefs.current[currentIndex + 1]) {
        positionObj['right'] = colRefs.current[currentIndex + 1].offsetWidth;
      }
    }
  }

  return positionObj;
};

/**
 * 是否為正常值的欄位
 * @param {object} col
 * @returns {boolean} 欄位是否為正常值
 */
const isNormalColumn = (col) => {
  return !(col.deletable || col.rowFrozen || col.rowReorder || col.selectable);
};

/**
 * 取得該Filter欄位的值
 * @param {boolean} lazy 是否lazy loading
 * @param {object} filters lazy傳進來的filters
 * @param {object} localFilters client用的filters
 * @param {string} field 該Filter欄位
 * @returns {string} 該Filter欄位的值
 */
const getFilterValue = (lazy, filters, localFilters, field) => {
  return lazy ? filters && filters[field] : localFilters[field];
};

/**
 * 取得該欄位編輯模式的元件
 * @param {string} field 編輯的欄位
 * @param {string} value 該欄位的值
 * @param {Function} setValue Chnage值的Function
 * @param {string} editMode 編輯的元件種類
 * @param {object} metaData 編輯的元件資訊
 * @returns {JSX.Element}
 */
const getEditTemplate = (field, value, setValue, editMode, metaData) => {
  let placeHolder = metaData?.placeHolder;
  let type = metaData?.type ?? 'text';
  let min = metaData?.min;
  let max = metaData?.max;
  let floatingPoints = metaData?.floatingPoints;
  let numberFormat = metaData?.numberFormat;
  let items = metaData?.items ?? [];
  items =
    editMode == 'dropdown'
      ? items.map((item) => {
          return {
            label: item.text,
            value: item.value,
            icon: item.icon ?? null,
          };
        })
      : items;
  let clearable = metaData?.clearable;
  let filterable = metaData?.filterable;
  switch (editMode) {
    case 'input':
      return (
        <Input
          id={field}
          type={type}
          value={value}
          setValue={setValue}
          placeholder={placeHolder}
          min={min}
          max={max}
          floatingPoint={floatingPoints}
          numberFormat={numberFormat}
        />
      );
    case 'dropdown':
      return (
        <DropDown
          value={value}
          setValue={setValue}
          data={items}
          placeholder={placeHolder}
          clearable={clearable}
          filterable={filterable}
        />
      );
    case 'radio':
      return <RadioGroup selectedValue={value} onSelectedValue={setValue} items={items} />;
    default:
      return (
        <Input
          type={type}
          value={value}
          setValue={setValue}
          id={field}
          placeholder={placeHolder}
          min={min}
          max={max}
          floatingPoint={floatingPoints}
          numberFormat={numberFormat}
        />
      );
  }
};

/**
 * 預處理Props帶進來的Columns
 * @param {Array<object>} columns
 *
 */
const preProcessColumns = (columns = []) => {
  columns.forEach((col, index) => {
    if (!col.field) {
      if (col.rowReorder) {
        col.field = 'Draggable-' + index;
      }
      if (col.deletable) {
        col.field = 'Deletable' + index;
      }
      if (col.rowFrozen) {
        col.field = 'RowFrozen-' + index;
      }
      if (col.selectable) {
        col.field = 'Selectable-' + index;
      }
    }
    if (!col.header) {
      col.header = '';
    }
    col.style = col.style ?? {};
    col.style['minWidth'] = col.width;
    if (col.frozenable && !col.alignFrozen) {
      col.alignFrozen = 'left';
    }
  });
};

/**
 * 判斷Checkbox是否全選Row
 * @param {Array} value viewport上的資料列
 * @param {boolean} selectable 該DataTable是否可被選取
 * @param {string} selectionMode 選取模式
 * @param {Array} selection 目前選擇的列
 * @returns {bool} Checkbox是否全選Row
 */
const isAllChecked = (value = [], selectable = false, selectionMode = '', selection = []) => {
  let allChecked = false;
  if (selectable && selectionMode == 'checkbox') {
    if (selection.length > 0) {
      allChecked = value.every((x) => selection.find((y) => Object.is(y, x)));
    }
  }
  return allChecked;
};

/**
 * 編輯模式後的儲存
 * @param {Function} handleCellEditComplete DataTable的編輯後儲存函式
 * @param {Function} setEditingCol 目前編輯的Column Set State Function
 * @param {Function} setEditingRowIdx 目前編輯的Row Set State Function
 */
const setValue = (handleCellEditComplete, setEditingCol, setEditingRowIdx) => {
  handleCellEditComplete();
  setEditingCol('');
  setEditingRowIdx(-1);
};

const DataTable = ({
  columns = [],
  tableStyle = {},
  value = [],
  scrollable = false,
  totalRecord = 0,
  scrollHeight,
  rowClassName = () => {
    return '';
  },
  reorderColumns = false,
  onColReorder = () => {},
  reorderRows = false,
  onRowReorder = () => {},
  dataKey = '',
  selectable = false,
  selection,
  onSelectionChange,
  selectionMode = '',
  paginator = false,
  pageSize,
  page = 0,
  onPageChange = () => {},
  onPageSizeChange = () => {},
  rowsPerPageOptions = [],
  lazy = false,
  loading = false,
  filters = null,
  onFilter = () => {},
  sortField = '',
  sortOrder = '',
  onSort,
  frozenRow = false,
  onCellEditComplete = () => {},
  onDelete = () => {},
  insertMode = '',
  onAdd = () => {},
}) => {
  preProcessColumns(columns);
  const elId = useId(); //table的Id
  //#region State
  const [localPage, setLocalPage] = useState(page);
  const [localPageSize, setLocalPageSize] = useState(pageSize);
  const [localFilters, setLocalFilters] = useState(filters ? { ...filters } : {});
  const [localSortField, setLocalSortField] = useState(sortField);
  const [localSortOrder, setLocalSortOrder] = useState(sortOrder);
  const [filterColumnShow, setFilterColumnShow] = useState('');
  const editRef = useRef(null);
  const [editingCol, setEditingCol] = useState('');
  const [editingRowIdx, setEditingRowIdx] = useState(-1);
  const [frozenValue, setFrozenValue] = useState([]);
  const [modalShow, setModalShow] = useState(false);
  const [modalColValue, setModalColValue] = useState(
    columns.reduce((obj, col) => {
      if (isNormalColumn(col)) {
        obj[col.field] = '';
      }
      return obj;
    }, {}),
  );
  const [editingValue, setEditingValue] = useState('');
  const [dragColumnInfo, setDragColumnInfo] = useState(
    columns.reduce((obj, item) => ((obj[item.field] = false), obj), {}),
  ); //拖拉Column效果控制
  const [dragRowInfo, setDragRowInfo] = useState({ rowIdx: -1, position: '' });
  const [ghostRowNode, setGhostRowNode] = useState(null); //拖拉row時的飄浮Node
  const [dragMode, setDragMode] = useState(''); //拖拉模式(col,row)
  const [frozenColumnInfo, setFrozenColumnInfo] = useState(
    columns.reduce((obj, col) => {
      if (col.frozenable) {
        obj[col.field] = false;
      }
      return obj;
    }, {}),
  );
  //#endregion

  //#region Ref
  const tHeadRef = useRef(null);
  const colRefs = useRef(new Array(columns.length));
  //#endregion

  //#region Event
  //#region Paging
  const handlePageChange = (page) => {
    if (lazy) {
      onPageChange(page);
    } else {
      setLocalPage(page);
    }

    if (selectable) {
      onSelectionChange([]);
    }
  };
  const handlePageSizeChange = (pageSize) => {
    if (lazy) {
      onPageSizeChange(pageSize);
    } else {
      setLocalPageSize(pageSize);
      setLocalPage(0);
    }

    if (selectable) {
      onSelectionChange([]);
    }
  };
  //#endregion
  //#region Drag And Drop
  const handleDragColumnOver = (e) => {
    if (draggedTableId != elId || dragMode != 'col') {
      return;
    }
    e.preventDefault();
  };
  const handleDragRowOver = (e) => {
    if (draggedTableId != elId || dragMode != 'row') {
      return;
    }
    e.preventDefault();
    const mouseY = e.clientY;
    let rect = e.target.closest('tr').getBoundingClientRect();
    const top = rect.top;
    const bottom = rect.bottom;
    const topDifference = mouseY - top;
    const bottomDifference = -1 * (mouseY - bottom);

    if (topDifference > bottomDifference) {
      setDragRowInfo({ rowIdx: e.target.closest('tr').id, position: 'bottom' });
    } else {
      setDragRowInfo({ rowIdx: e.target.closest('tr').id, position: 'top' });
    }
  };
  const handleDragColumnStart = (e) => {
    const { id } = e.target.closest('th');
    e.dataTransfer.setData('colName', id);
    setDragMode('col');
    draggedTableId = elId;
  };
  const handleOnColumnDrop = (e) => {
    const { id } = e.target.closest('th');
    const droppedColIdx = columns.findIndex((x) => x.field == id);
    const draggedColIdx = columns.findIndex((x) => x.field == e.dataTransfer.getData('colName'));
    const tempCols = [...columns];

    let draggedTempCol = tempCols[draggedColIdx];
    //插入
    tempCols.splice(draggedColIdx, 1);
    tempCols.splice(droppedColIdx, 0, draggedTempCol);
    onColReorder(draggedColIdx, droppedColIdx, tempCols);
    Object.keys(dragColumnInfo).forEach((prop) => {
      dragColumnInfo[prop] = false;
    });
    setDragColumnInfo({ ...dragColumnInfo });
  };
  const handleOnColumnEnter = (e) => {
    if (draggedTableId != elId || dragMode != 'col') {
      return;
    }
    const { id } = e.target.closest('th');
    dragColumnInfo[id] = true;
    setDragColumnInfo({ ...dragColumnInfo });
  };
  const handleOnColumnLeave = (e) => {
    if (draggedTableId != elId || dragMode != 'col') {
      return;
    }
    var x = e.clientX,
      y = e.clientY,
      elementMouseIsOver = document.elementFromPoint(x, y);
    let enterId = elementMouseIsOver.id;
    if (!enterId) {
      enterId = elementMouseIsOver.closest('th').id;
    }
    let id = e.target.closest('th').id;
    if (enterId != id) {
      dragColumnInfo[id] = false;
      setDragColumnInfo({ ...dragColumnInfo });
    }
  };

  const handleDragRowStart = (e, rowIdx) => {
    draggedTableId = elId;
    e.dataTransfer.setData('rowIdx', rowIdx);
    setDragMode('row');

    //拖拉Row的投影
    let table = document.createElement('table');
    let tbody = document.createElement('tbody');
    let tr = e.target.closest('tr');
    table.style.width = tr.getBoundingClientRect().width + 'px';
    table.style.height = tr.getBoundingClientRect().height + 'px';
    table.style.backgroundColor = 'white';
    let clonedTR = tr.cloneNode(true);
    clonedTR.style.border = 'none';
    tbody.appendChild(clonedTR);
    table.appendChild(tbody);
    document.body.appendChild(table);
    setGhostRowNode(table);
    let dragNowEl = document.getElementById(elId);
    const dragPosInViewport = e.clientX;
    const dragNoeElLeftPos = dragNowEl.getBoundingClientRect().left;
    e.dataTransfer.setDragImage(table, dragPosInViewport - dragNoeElLeftPos, 0);
  };
  const handleOnRowDrop = (e) => {
    let tr = e.target.closest('tr');
    const droppedRowIdx = tr.id;
    const draggedRowIdx = e.dataTransfer.getData('rowIdx');
    const tempRows = [...value];

    let draggedTempRow = tempRows[draggedRowIdx];
    //插入
    tempRows.splice(draggedRowIdx, 1);
    let realDroppedRowIdx = droppedRowIdx;
    if (draggedRowIdx != droppedRowIdx) {
      if (draggedRowIdx > droppedRowIdx) {
        //下往上
        if (dragRowInfo.position == 'bottom') {
          realDroppedRowIdx += 1;
        }
      } else {
        //上往下
        if (dragRowInfo.position == 'top') {
          realDroppedRowIdx -= 1;
        }
      }
      tempRows.splice(realDroppedRowIdx, 0, draggedTempRow);
      onRowReorder(draggedRowIdx, realDroppedRowIdx, tempRows);
    }

    setDragRowInfo({ position: '', rowIdx: -1 });
  };

  const handleDragRowEnd = () => {
    document.body.removeChild(ghostRowNode);

    setDragRowInfo({ rowIdx: -1, position: '' });
  };
  //#endregion
  //#region Row Selection
  const handleSelectRow = (value) => {
    if (selectable) {
      onSelectionChange(value);
    }
  };

  const handleSelectCheckBox = (data, checked) => {
    if (selectable && selectionMode == 'checkbox') {
      if (checked) {
        selection.push(data);
      } else {
        const index = selection.findIndex((x) => Object.is(x, data));
        selection.splice(index, 1);
      }
      onSelectionChange([...selection]);
    }
  };

  const handleSelectCheckBoxAll = (checked) => {
    if (selectable && selectionMode == 'checkbox') {
      if (checked) {
        onSelectionChange([
          ...realValue(lazy, paginator, localFilters, localPage, localPageSize, value, totalRecord)
            .value,
        ]);
      } else {
        onSelectionChange([]);
      }
    }
  };

  //#endregion
  //#region Filter
  const handleFiltersChange = (field, value) => {
    setLocalPage(0);
    setLocalFilters({ ...localFilters, [field]: value });
  };
  //#endregion
  //#region Sorting
  const handleSort = (sortField, sortOrder) => {
    if (!lazy) {
      setLocalPage(0);
      setLocalSortField(sortField);
      setLocalSortOrder(sortOrder);
    } else {
      onSort(sortField, sortOrder);
    }
  };
  //#endregion
  //#region 編輯Row
  const handleCellEditComplete = (value, field, rowIndex) => {
    return () => onCellEditComplete(value, field, rowIndex);
  };
  //#endregion
  //#region 鎖定
  const handleLockColumn = (field, isLock) => {
    setFrozenColumnInfo({ ...frozenColumnInfo, [field]: isLock });
  };

  const handleLockRow = (data, isLock) => {
    if (isLock) {
      frozenValue.push(data);
      setFrozenValue([...frozenValue]);
    } else {
      const index = frozenValue.findIndex((x) => Object.is(x, data));
      frozenValue.splice(index, 1);
      setFrozenValue([...frozenValue]);
    }
  };
  //#endregion
  //#region 新增Row
  const handleAddRow = () => {
    let data = columns.reduce((obj, item) => {
      if (isNormalColumn(item)) {
        obj[item.field] = '';
      }
      return obj;
    }, {});
    let rowIndex = realValue(
      lazy,
      paginator,
      localFilters,
      localPage,
      localPageSize,
      value,
      totalRecord,
    ).value.length;
    if (paginator && !lazy) {
      //Client分頁情況下，要插入的row index為當下頁數乘上pageSize
      rowIndex = localPageSize * localPage;
    }
    onAdd(data, rowIndex);
    if (paginator && !lazy) {
      setLocalPage(0);
    }
  };

  const handleModalAddRow = () => {
    let rowIndex = realValue(
      lazy,
      paginator,
      localFilters,
      localPage,
      localPageSize,
      value,
      totalRecord,
    ).value.length;
    if (paginator && !lazy) {
      //Client分頁情況下，要插入的row index為當下頁數乘上pageSize
      rowIndex = localPageSize * localPage;
    }
    onAdd({ ...modalColValue }, rowIndex);
    if (paginator && !lazy) {
      setLocalPage(0);
    }
  };

  const onOpenModal = () => {
    setModalShow(true);
    //清空新增Modal的值
    Object.keys(modalColValue).forEach((field) => {
      modalColValue[field] = '';
    });
    setModalColValue({ ...modalColValue });
  };
  const onSetModalColValue = (field) => {
    return function setRealValue(value) {
      setModalColValue({ ...modalColValue, [field]: value });
    };
  };
  //#endregion
  //#region 編輯模式下的編輯確認後的動作
  const handleClickOutside = (e) => {
    if (editingCol && editingRowIdx != -1) {
      if (editRef.current && !editRef.current.contains(e.target)) {
        setValue(
          handleCellEditComplete(editingValue, editingCol, editingRowIdx),
          setEditingCol,
          setEditingRowIdx,
        );
      }
    }
  };
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', (e) => {
      if (e.keyCode == '13') {
        handleClickOutside(e);
      }
    });
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', (e) => {
        if (e.keyCode == '13') {
          handleClickOutside(e);
        }
      });
    };
  });
  //#endregion
  //#endregion

  return (
    <div className="relative">
      {loading ? (
        <div className="absolute flex items-center justify-center z-[2] top-0 left-0 w-full h-full bg-[rgba(0,0,0,0.4)] duration-200">
          <svg
            className="w-8 h-8 text-[2rem] inline-block animate-[spin_2s_linear_infinite]"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6.99701 14C5.85441 13.999 4.72939 13.7186 3.72012 13.1832C2.71084 12.6478 1.84795 11.8737 1.20673 10.9284C0.565504 9.98305 0.165424 8.89526 0.041387 7.75989C-0.0826496 6.62453 0.073125 5.47607 0.495122 4.4147C0.917119 3.35333 1.59252 2.4113 2.46241 1.67077C3.33229 0.930247 4.37024 0.413729 5.4857 0.166275C6.60117 -0.0811796 7.76026 -0.0520535 8.86188 0.251112C9.9635 0.554278 10.9742 1.12227 11.8057 1.90555C11.915 2.01493 11.9764 2.16319 11.9764 2.31778C11.9764 2.47236 11.915 2.62062 11.8057 2.73C11.7521 2.78503 11.688 2.82877 11.6171 2.85864C11.5463 2.8885 11.4702 2.90389 11.3933 2.90389C11.3165 2.90389 11.2404 2.8885 11.1695 2.85864C11.0987 2.82877 11.0346 2.78503 10.9809 2.73C9.9998 1.81273 8.73246 1.26138 7.39226 1.16876C6.05206 1.07615 4.72086 1.44794 3.62279 2.22152C2.52471 2.99511 1.72683 4.12325 1.36345 5.41602C1.00008 6.70879 1.09342 8.08723 1.62775 9.31926C2.16209 10.5513 3.10478 11.5617 4.29713 12.1803C5.48947 12.7989 6.85865 12.988 8.17414 12.7157C9.48963 12.4435 10.6711 11.7264 11.5196 10.6854C12.3681 9.64432 12.8319 8.34282 12.8328 7C12.8328 6.84529 12.8943 6.69692 13.0038 6.58752C13.1132 6.47812 13.2616 6.41667 13.4164 6.41667C13.5712 6.41667 13.7196 6.47812 13.8291 6.58752C13.9385 6.69692 14 6.84529 14 7C14 8.85651 13.2622 10.637 11.9489 11.9497C10.6356 13.2625 8.85432 14 6.99701 14Z"
              fill="currentColor"
            ></path>
          </svg>
        </div>
      ) : null}
      <div className="flex flex-wrap py-3 items-center gap-2">
        {insertMode == 'modal' ? (
          <button
            type="button"
            onClick={onOpenModal}
            className="bg-transparent border-[1px] border-solid border-gray-300  p-[5px] text-sm  text-black inline-block px-[15px] py-[8px]
                    text-center cursor-pointer whitespace-nowrap select-none active:outline-0 active:shadow-[inset_0_3px_5px_rgba(0,0,0,.125)]
                 bg-[#5d8ee5] rounded-[4px] shadow-[2px_2px_3px_-2px_rgba(51,51,102,.3)] hover:bg-[#739de9] hover:text-white"
          >
            <FontAwesomeIcon icon={faPlus}></FontAwesomeIcon>
            <span>新增</span>
          </button>
        ) : null}
        {insertMode == 'inline' ? (
          <FunctionBar
            isTotal={!paginator}
            totalRecords={
              realValue(lazy, paginator, localFilters, localPage, localPageSize, value, totalRecord)
                .totalRecords
            }
            isAdd
            onAdd={handleAddRow}
          />
        ) : null}
      </div>
      <Modal
        title={'新增資料'}
        show={modalShow}
        setShow={setModalShow}
        cancel={() => {
          return true;
        }}
        submit={() => {
          handleModalAddRow();
          return true;
        }}
      >
        <div className="flex flex-wrap gap-2">
          {columns.map((col) => {
            if (isNormalColumn(col) && col.editable) {
              return (
                <div key={col.field}>
                  <label htmlFor={col.field}>{col.header}</label>
                  {getEditTemplate(
                    col.field,
                    modalColValue[col.field],
                    onSetModalColValue(col.field),
                    col.editMode,
                    col.metaData,
                  )}
                </div>
              );
            }
            return null;
          })}
        </div>
      </Modal>
      <div
        className="k-datatable-wrapper overflow-auto"
        style={{ maxHeight: scrollable ? scrollHeight : 'none' }}
      >
        <table
          className="w-full border-spacing-0 border-separate border-gray-950 "
          style={{ ...tableStyle }}
          id={elId}
        >
          <thead ref={tHeadRef}>
            <tr className="bg-[#7e8284] border-solid border-0 border-b-[1px] z-[2] sticky top-0">
              {columns.map((col, index, array) => {
                let colSortOrder = '';
                if (!lazy) {
                  if (localSortField == col.field) {
                    colSortOrder = localSortOrder;
                  }
                } else {
                  if (sortField == col.field) {
                    colSortOrder = sortOrder;
                  }
                }

                let frozenProps = {};
                if (col.frozenable) {
                  let positionObj = getFrozenPos(index, array, colRefs);
                  frozenProps['zIndex'] = 2;
                  frozenProps['positionObj'] = positionObj;
                }

                return (
                  <Column
                    key={col.field}
                    header={col.header}
                    field={col.field}
                    sortable={col.sortable}
                    sortOrder={colSortOrder}
                    onSort={handleSort}
                    rowReorder={col.rowReorder}
                    rowFrozen={col.rowFrozen}
                    ref={(el) => (colRefs.current[index] = el)}
                    selectable={col.selectable}
                    onCheckBoxSelectAll={handleSelectCheckBoxAll}
                    selectionMode={selectionMode}
                    isAllChecked={isAllChecked(
                      realValue(
                        lazy,
                        paginator,
                        localFilters,
                        localPage,
                        localPageSize,
                        value,
                        totalRecord,
                      ).value,
                      selectable,
                      selectionMode,
                      selection,
                    )}
                    filterable={col.filter && !col.rowReorder}
                    filterShow={filterColumnShow == col.field}
                    onFilterShow={setFilterColumnShow}
                    onFilter={!lazy ? handleFiltersChange : onFilter}
                    isFiltering={getFilterValue(lazy, filters, localFilters, col.field)}
                    defaultFilterValue={getFilterValue(lazy, filters, localFilters, col.field)}
                    style={{ ...col.style }}
                    dragColumn={dragColumnInfo[col.field]}
                    frozenable={col.frozenable}
                    frozen={frozenColumnInfo[col.field]}
                    frozenProps={frozenProps}
                    onLockColumn={handleLockColumn}
                    draggable={reorderColumns}
                    onDragStart={handleDragColumnStart}
                    onDragOver={handleDragColumnOver}
                    onDrop={handleOnColumnDrop}
                    onDragEnter={handleOnColumnEnter}
                    onDragLeave={handleOnColumnLeave}
                  />
                );
              })}
            </tr>
          </thead>
          {frozenValue.length > 0 ? (
            <tbody
              className="sticky border-inherit align-middle z-[2]"
              style={{ top: tHeadRef.current?.offsetHeight + 'px' }}
            >
              {frozenValue.map((item, index) => {
                const rowIdx = value.findIndex((x) => Object.is(x, item));
                let rowClassNameResult = rowClassName(item);
                return (
                  <Row
                    ref={editRef}
                    value={value}
                    colRefs={colRefs}
                    key={dataKey ? item[dataKey] : index}
                    dataKey={dataKey}
                    rowIdx={rowIdx}
                    dragColumnInfo={dragColumnInfo}
                    cols={columns}
                    rowClass={rowClassNameResult}
                    dragSelected={dragRowInfo.rowIdx == rowIdx ? dragRowInfo.position : undefined}
                    onSelectRow={handleSelectRow}
                    selectable={selectable && selectionMode == ''}
                    selection={selection}
                    data={item}
                    onCheckBoxSelectionChange={handleSelectCheckBox}
                    onDragEnd={handleDragRowEnd}
                    onDragStart={(e) => handleDragRowStart(e, index)}
                    onDragOver={handleDragRowOver}
                    onDrop={handleOnRowDrop}
                    draggable={reorderRows}
                    editingCol={editingCol}
                    setEditingCol={setEditingCol}
                    editingRowIdx={editingRowIdx}
                    setEditingRowIdx={setEditingRowIdx}
                    editingValue={editingValue}
                    setEditingValue={setEditingValue}
                    frozenColumnInfo={frozenColumnInfo}
                    frozen
                    onLockRow={handleLockRow}
                    frozenRow={frozenRow}
                  />
                );
              })}
            </tbody>
          ) : null}
          <tbody className="border-inherit align-middle">
            {realValue(
              lazy,
              paginator,
              localFilters,
              localPage,
              localPageSize,
              value,
              totalRecord,
              frozenValue,
            ).totalRecords > 0 ? (
              realValue(
                lazy,
                paginator,
                localFilters,
                localPage,
                localPageSize,
                value,
                totalRecord,
                frozenValue,
                localSortField,
                localSortOrder,
              ).value.map((item, index) => {
                let rowClassNameResult = rowClassName(item);
                const rowIdx = value.findIndex((x) => Object.is(x, item));
                return (
                  <Row
                    ref={editRef}
                    colRefs={colRefs}
                    key={dataKey ? item[dataKey] : index}
                    dataKey={dataKey}
                    rowIdx={rowIdx}
                    dragColumnInfo={dragColumnInfo}
                    cols={columns}
                    rowClass={rowClassNameResult}
                    dragSelected={dragRowInfo.rowIdx == rowIdx ? dragRowInfo.position : undefined}
                    onSelectRow={handleSelectRow}
                    selectable={selectable && selectionMode == ''}
                    selection={selection}
                    data={item}
                    onCheckBoxSelectionChange={handleSelectCheckBox}
                    onDragEnd={handleDragRowEnd}
                    onDragStart={(e) => handleDragRowStart(e, index)}
                    onDragOver={handleDragRowOver}
                    onDrop={handleOnRowDrop}
                    draggable={reorderRows}
                    editingCol={editingCol}
                    setEditingCol={setEditingCol}
                    editingRowIdx={editingRowIdx}
                    setEditingRowIdx={setEditingRowIdx}
                    editingValue={editingValue}
                    setEditingValue={setEditingValue}
                    frozenColumnInfo={frozenColumnInfo}
                    frozen={false}
                    onLockRow={handleLockRow}
                    frozenRow={frozenRow}
                    onDelete={onDelete}
                  />
                );
              })
            ) : (
              <tr className="text-center bg-[#fff]">
                <td
                  className="p-4 border-solid border-0 border-b-[1px] border-[#e5e7eb]"
                  colSpan={columns.length}
                >
                  查無資料
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {paginator ? (
        <Paginator
          pageSize={lazy ? pageSize : localPageSize}
          totalRecords={
            realValue(lazy, paginator, localFilters, localPage, localPageSize, value, totalRecord)
              .totalRecords
          }
          page={lazy ? page : localPage}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          rowsPerPageOptions={rowsPerPageOptions}
        />
      ) : null}
    </div>
  );
};

//#region Column相關元件
/**
 * @param {object} style th tag的style
 * @param {string} header 欄位顯示內容
 * @param {string} field 欄位資料名稱
 * @param {boolean} rowReorder DataTable可否做Row的DnD
 * @param {boolean} rowFrozen DataTable可否做Row的鎖定
 * @param {boolean} filterable 此欄位可否做篩選
 * @param {boolean} filterShow Filter Modal是否顯示出來
 * @param {Function}} onFilterShow 在Filter Modal顯示出來的callback function
 * @param {Function} onFilter 篩選後的callback function
 * @param {boolean} isFiltering 此欄位是否有做篩選
 * @param {string} defaultFilterValue 預篩選的值
 * @param {boolean} draggable 此欄位是否可做DnD
 * @param {Function} onDragStart 欄位dragStart事件
 * @param {Function} onDrop 欄位drop事件
 * @param {Function} onDragOver 欄位dragOver事件
 * @param {Function} onDragEnter 欄位dragEnter事件
 * @param {Function} onDragLeave 欄位dragLeave事件
 * @param {boolean} dragColumn 此欄位是被拖拉經過
 * @param {boolean} sortable 此欄位是否能被排序
 * @param {Function} onSort 排序的callback function
 * @param {string} sortOrder 排序種類
 * @param {boolean} selectable 此欄位是否為勾選欄位
 * @param {Function} onCheckBoxSelectAll 全選功能callback function
 * @param {string} selectionMode 選擇Row的模式
 * @param {boolean} isAllChecked 是否全部勾選
 * @param {boolean} frozenable 此欄位是否可以做鎖定
 * @param {boolean} frozen 是否被鎖定
 * @param {object} frozenProps 鎖定欄位的style
 * @param {Function} onLockColumn 鎖定欄位的Callback function
 * @param {boolean} deletable 此欄位是否為刪除欄位
 * @param {object} ref 掛載到th tag的ref
 */
const Column = forwardRef(function Column(
  {
    style,
    header,
    field,
    rowReorder = false,
    rowFrozen = false,
    filterable = false,
    filterShow = false,
    onFilterShow = () => {},
    onFilter = () => {},
    isFiltering = false,
    defaultFilterValue = '',
    draggable = false,
    onDragStart,
    onDrop,
    onDragOver,
    onDragEnter,
    onDragLeave,
    dragColumn = false,
    sortable = false,
    onSort,
    sortOrder,
    selectable = false,
    onCheckBoxSelectAll = () => {},
    selectionMode = '',
    isAllChecked = false,
    frozenable = false,
    frozen = false,
    frozenProps = {},
    onLockColumn = () => {},
    deletable = false,
  },
  ref,
) {
  const onHeaderClick = () => {
    if (sortable && isNormalColumn({ deletable, rowFrozen, rowReorder, selectable })) {
      onSort(field, sortOrderMap[sortOrder]);
    }
  };

  let bgColor = 'bg-[#7e8284]';
  let textColor = 'text-white';
  let hover = '';
  if (sortOrder != '') {
    bgColor = 'bg-[#9ca3af]';
    textColor = 'text-[#e2e8f0]';
  }
  if (dragColumn) {
    bgColor = 'bg-[#d3e8ed]';
    textColor = 'text-black';
  }

  if (draggable) {
    hover = 'hover:cursor-move';
  }
  if (sortable || frozenable) {
    hover = 'hover:cursor-pointer';
  }
  let extendedStyleProps = {};
  if (frozen) {
    extendedStyleProps = {
      ...extendedStyleProps,
      ...frozenProps['positionObj'],
    };
    extendedStyleProps['zIndex'] = frozenProps['zIndex'];
  }

  return (
    <th
      id={field}
      ref={(el) => {
        ref(el);
      }}
      style={{ ...style, ...extendedStyleProps }}
      onClick={onHeaderClick}
      onDragStart={onDragStart}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      draggable={draggable}
      className={`text-left px-2 py-1 sticky top-0 z-[1] font-[700] ${textColor} ${bgColor} box-border border-solid border-0 border-[#e5e7eb] 
         ${hover}`}
    >
      <div className="flex items-center">
        <span>{header}</span>
        {isNormalColumn({ rowFrozen, rowReorder, deletable, selectable }) ? (
          <SortHandle className="ml-2" sortable={sortable} sortOrder={sortOrder} />
        ) : null}
        {selectable ? (
          <Checkbox
            text=""
            onChange={(e) => {
              if (selectionMode == 'checkbox') {
                onCheckBoxSelectAll(e.target.checked);
              }
            }}
            checked={isAllChecked}
          />
        ) : null}
        {frozenable ? (
          <LockColumnHandle
            frozen={frozen}
            className="ml-2"
            field={field}
            onLockColumn={onLockColumn}
          />
        ) : null}
        {filterable ? (
          <FilterHandle
            className="ml-auto"
            show={filterShow}
            setShow={onFilterShow}
            isFiltering={isFiltering}
            field={field}
            fieldzIndex={frozen ? frozenProps['zIndex'] : 1}
            onFilter={onFilter}
            defaultValue={defaultFilterValue}
          />
        ) : null}
      </div>
    </th>
  );
});

/**
 *
 * @param {bool} sortable 是否要排序
 * @param {string} sortOrder 排序種類
 * @param {string} className 排序Handle的class name
 */
const SortHandle = ({ sortable, sortOrder, className }) => {
  if (sortable) {
    if (!sortOrder) {
      return (
        <span>
          <svg
            className={className}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.64515 3.61291C5.47353 3.61291 5.30192 3.54968 5.16644 3.4142L3.38708 1.63484L1.60773 3.4142C1.34579 3.67613 0.912244 3.67613 0.650309 3.4142C0.388374 3.15226 0.388374 2.71871 0.650309 2.45678L2.90837 0.198712C3.17031 -0.0632236 3.60386 -0.0632236 3.86579 0.198712L6.12386 2.45678C6.38579 2.71871 6.38579 3.15226 6.12386 3.4142C5.98837 3.54968 5.81676 3.61291 5.64515 3.61291Z"
              fill="currentColor"
            ></path>
            <path
              d="M3.38714 14C3.01681 14 2.70972 13.6929 2.70972 13.3226V0.677419C2.70972 0.307097 3.01681 0 3.38714 0C3.75746 0 4.06456 0.307097 4.06456 0.677419V13.3226C4.06456 13.6929 3.75746 14 3.38714 14Z"
              fill="currentColor"
            ></path>
            <path
              d="M10.6129 14C10.4413 14 10.2697 13.9368 10.1342 13.8013L7.87611 11.5432C7.61418 11.2813 7.61418 10.8477 7.87611 10.5858C8.13805 10.3239 8.5716 10.3239 8.83353 10.5858L10.6129 12.3652L12.3922 10.5858C12.6542 10.3239 13.0877 10.3239 13.3497 10.5858C13.6116 10.8477 13.6116 11.2813 13.3497 11.5432L11.0916 13.8013C10.9561 13.9368 10.7845 14 10.6129 14Z"
              fill="currentColor"
            ></path>
            <path
              d="M10.6129 14C10.2426 14 9.93552 13.6929 9.93552 13.3226V0.677419C9.93552 0.307097 10.2426 0 10.6129 0C10.9833 0 11.2904 0.307097 11.2904 0.677419V13.3226C11.2904 13.6929 10.9832 14 10.6129 14Z"
              fill="currentColor"
            ></path>
          </svg>
        </span>
      );
    } else if (sortOrder == 'asc') {
      return (
        <span>
          <svg
            className={className}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4.59864 3.99958C4.44662 3.99958 4.2946 3.94357 4.17458 3.82356L2.59836 2.24734L1.02214 3.82356C0.79011 4.05559 0.406057 4.05559 0.174024 3.82356C-0.0580081 3.59152 -0.0580081 3.20747 0.174024 2.97544L2.1743 0.97516C2.40634 0.743127 2.79039 0.743127 3.02242 0.97516L5.0227 2.97544C5.25473 3.20747 5.25473 3.59152 5.0227 3.82356C4.90268 3.94357 4.75066 3.99958 4.59864 3.99958Z"
              fill="currentColor"
            ></path>
            <path
              d="M2.59841 13.2009C2.27036 13.2009 1.99833 12.9288 1.99833 12.6008V1.39922C1.99833 1.07117 2.27036 0.799133 2.59841 0.799133C2.92646 0.799133 3.19849 1.07117 3.19849 1.39922V12.6008C3.19849 12.9288 2.92646 13.2009 2.59841 13.2009Z"
              fill="currentColor"
            ></path>
            <path
              d="M13.3999 11.2006H6.99902C6.67098 11.2006 6.39894 10.9285 6.39894 10.6005C6.39894 10.2725 6.67098 10.0004 6.99902 10.0004H13.3999C13.728 10.0004 14 10.2725 14 10.6005C14 10.9285 13.728 11.2006 13.3999 11.2006Z"
              fill="currentColor"
            ></path>
            <path
              d="M10.1995 6.39991H6.99902C6.67098 6.39991 6.39894 6.12788 6.39894 5.79983C6.39894 5.47179 6.67098 5.19975 6.99902 5.19975H10.1995C10.5275 5.19975 10.7996 5.47179 10.7996 5.79983C10.7996 6.12788 10.5275 6.39991 10.1995 6.39991Z"
              fill="currentColor"
            ></path>
            <path
              d="M8.59925 3.99958H6.99902C6.67098 3.99958 6.39894 3.72754 6.39894 3.3995C6.39894 3.07145 6.67098 2.79941 6.99902 2.79941H8.59925C8.92729 2.79941 9.19933 3.07145 9.19933 3.3995C9.19933 3.72754 8.92729 3.99958 8.59925 3.99958Z"
              fill="currentColor"
            ></path>
            <path
              d="M11.7997 8.80025H6.99902C6.67098 8.80025 6.39894 8.52821 6.39894 8.20017C6.39894 7.87212 6.67098 7.60008 6.99902 7.60008H11.7997C12.1277 7.60008 12.3998 7.87212 12.3998 8.20017C12.3998 8.52821 12.1277 8.80025 11.7997 8.80025Z"
              fill="currentColor"
            ></path>
          </svg>
        </span>
      );
    } else if (sortOrder == 'desc') {
      return (
        <span>
          <svg
            className={className}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.59836 13.2009C2.44634 13.2009 2.29432 13.1449 2.1743 13.0248L0.174024 11.0246C-0.0580081 10.7925 -0.0580081 10.4085 0.174024 10.1764C0.406057 9.94441 0.79011 9.94441 1.02214 10.1764L2.59836 11.7527L4.17458 10.1764C4.40662 9.94441 4.79067 9.94441 5.0227 10.1764C5.25473 10.4085 5.25473 10.7925 5.0227 11.0246L3.02242 13.0248C2.90241 13.1449 2.75038 13.2009 2.59836 13.2009Z"
              fill="currentColor"
            ></path>
            <path
              d="M2.59836 13.2009C2.27032 13.2009 1.99833 12.9288 1.99833 12.6008V1.39922C1.99833 1.07117 2.27036 0.799133 2.59841 0.799133C2.92646 0.799133 3.19849 1.07117 3.19849 1.39922V12.6008C3.19849 12.9288 2.92641 13.2009 2.59836 13.2009Z"
              fill="currentColor"
            ></path>
            <path
              d="M13.3999 11.2006H6.99902C6.67098 11.2006 6.39894 10.9285 6.39894 10.6005C6.39894 10.2725 6.67098 10.0004 6.99902 10.0004H13.3999C13.728 10.0004 14 10.2725 14 10.6005C14 10.9285 13.728 11.2006 13.3999 11.2006Z"
              fill="currentColor"
            ></path>
            <path
              d="M10.1995 6.39991H6.99902C6.67098 6.39991 6.39894 6.12788 6.39894 5.79983C6.39894 5.47179 6.67098 5.19975 6.99902 5.19975H10.1995C10.5275 5.19975 10.7996 5.47179 10.7996 5.79983C10.7996 6.12788 10.5275 6.39991 10.1995 6.39991Z"
              fill="currentColor"
            ></path>
            <path
              d="M8.59925 3.99958H6.99902C6.67098 3.99958 6.39894 3.72754 6.39894 3.3995C6.39894 3.07145 6.67098 2.79941 6.99902 2.79941H8.59925C8.92729 2.79941 9.19933 3.07145 9.19933 3.3995C9.19933 3.72754 8.92729 3.99958 8.59925 3.99958Z"
              fill="currentColor"
            ></path>
            <path
              d="M11.7997 8.80025H6.99902C6.67098 8.80025 6.39894 8.52821 6.39894 8.20017C6.39894 7.87212 6.67098 7.60008 6.99902 7.60008H11.7997C12.1277 7.60008 12.3998 7.87212 12.3998 8.20017C12.3998 8.52821 12.1277 8.80025 11.7997 8.80025Z"
              fill="currentColor"
            ></path>
          </svg>
        </span>
      );
    }
  }
};

/**
 *
 * @param {boolean} frozen 是否有做鎖定
 * @param {string} className 鎖定Column Handle的class name
 * @param {string} onLockColumn 鎖定動作的函式
 * @param {string} field 要鎖定的column name
 */
const LockColumnHandle = ({ frozen, className, onLockColumn, field }) => {
  const lockColumn = (e) => {
    e.stopPropagation(); //避免觸發到Sorting
    onLockColumn(field, !frozen);
  };
  return (
    <span onClick={lockColumn}>
      {frozen ? (
        <FontAwesomeIcon icon={faLock} className={`text-white ${className}`} />
      ) : (
        <FontAwesomeIcon icon={faUnlock} className={`text-white ${className}`} />
      )}
    </span>
  );
};

/**
 *
 * @param {boolean} show 是否要顯示Filter的Modal
 * @param {Function} setShow 顯示Filter的Modal的Set State Function
 * @param {string} field 篩選的Column Field
 * @param {string} defaultValue 預篩選的值
 * @param {Function} onFilter 做DataTable的Filter Callback函式
 * @param {string} className FilterHandle的class name
 * @param {boolean} isFiltering 此欄位是否被key篩選值
 */
const FilterHandle = ({
  show = false,
  setShow,
  field,
  defaultValue = '',
  onFilter,
  className,
  isFiltering = false,
}) => {
  const [value, setValue] = useState(defaultValue);
  const filterHandleRef = useRef(null);
  const [modalPos, setModalPos] = useState({ top: '0px', right: '0px' });
  const onClickFilter = (e) => {
    e.stopPropagation();
    if (filterHandleRef.current) {
      if (show) {
        setShow('');
      } else {
        setShow(field);
      }
      const filterHandleRect = filterHandleRef.current.getBoundingClientRect();
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop || 0;
      const scrollLeft = document.documentElement.scrollLeft || document.body.scrollTop || 0;
      setModalPos({
        ...modalPos,
        top: scrollTop + filterHandleRect.top + filterHandleRect.height + 'px',
        right: scrollLeft + (document.documentElement.clientWidth - filterHandleRect.right) + 'px',
      });
    }
  };
  const onCancel = (e) => {
    e.stopPropagation();
    setValue('');
    onFilter(field, '');
    setShow('');
  };

  const onSearch = (e) => {
    e.stopPropagation();
    onFilter(field, value);
    setShow('');
  };
  return (
    <>
      <button
        ref={filterHandleRef}
        type="button"
        className={`p-1 bg-transparent ${isFiltering ? 'border-solid border-[2px] border-white rounded-md' : ''} ${className}`}
        onClick={onClickFilter}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 14 14"
          className="inline-block"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8.64708 14H5.35296C5.18981 13.9979 5.03395 13.9321 4.91858 13.8167C4.8032 13.7014 4.73745 13.5455 4.73531 13.3824V7L0.329431 0.98C0.259794 0.889466 0.217389 0.780968 0.20718 0.667208C0.19697 0.553448 0.219379 0.439133 0.271783 0.337647C0.324282 0.236453 0.403423 0.151519 0.500663 0.0920138C0.597903 0.0325088 0.709548 0.000692754 0.823548 0H13.1765C13.2905 0.000692754 13.4021 0.0325088 13.4994 0.0920138C13.5966 0.151519 13.6758 0.236453 13.7283 0.337647C13.7807 0.439133 13.8031 0.553448 13.7929 0.667208C13.7826 0.780968 13.7402 0.889466 13.6706 0.98L9.26472 7V13.3824C9.26259 13.5455 9.19683 13.7014 9.08146 13.8167C8.96609 13.9321 8.81022 13.9979 8.64708 14ZM5.97061 12.7647H8.02943V6.79412C8.02878 6.66289 8.07229 6.53527 8.15296 6.43177L11.9412 1.23529H2.05884L5.86355 6.43177C5.94422 6.53527 5.98773 6.66289 5.98708 6.79412L5.97061 12.7647Z"
            fill="currentColor"
          ></path>
        </svg>
      </button>
      {show && (
        <FilterModal
          top={modalPos.top}
          right={modalPos.right}
          zIndex={10000}
          onClose={() => setShow('')}
        >
          <div
            className="bg-white px-6 text-black border-0 border-none rounded-[6px] shadow-[0_2px_12px_0_rgba(0,0,0,0.1)] pt-5 pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-8 flex items-center gap-4">
              <FontAwesomeIcon icon={faMagnifyingGlass}></FontAwesomeIcon>
              <Input type="text" value={value} setValue={setValue} />
            </div>

            <div className="flex">
              <button
                onClick={onCancel}
                type="button"
                className="mr-auto bg-white py-[6px] px-[12px] 
            text-[#5d8ee5] shadow-[2px_2px_3px_-2px_rgba(51,51,102,0.3)] border-[1px] border-solid border-[#5d8ee5] rounded-[4px]"
              >
                清除
              </button>
              <button
                onClick={onSearch}
                type="button"
                className="ml-auto bg-[#5d8ee5] py-[6px] px-[12px] 
            text-white shadow-[2px_2px_3px_-2px_rgba(51,51,102,0.3)] border-[1px] border-solid border-[#5d8ee5] rounded-[4px]"
              >
                搜尋
              </button>
            </div>
          </div>
        </FilterModal>
      )}
    </>
  );
};

/**
 *
 * @param {string} top CSS的top的值
 * @param {string} right CSS的right的值
 * @param {number} zIndex CSS的zIndex的值
 * @param {JSX.Element} children 此Modal裡面要帶入的元件
 * @param {Function} onClose 此Modal的關閉Callback Function
 */
const FilterModal = ({ top, right, zIndex, children, onClose = () => {} }) => {
  const div = document.createElement('div');
  const el = useRef(div);
  el.current.style.position = 'absolute';
  el.current.style.right = right;
  el.current.style.top = top;
  el.current.style.zIndex = zIndex;
  document.addEventListener('click', function () {
    onClose();
  });

  useEffect(() => {
    const modalRoot = document.getElementById('filter');
    modalRoot.appendChild(el.current);
    let currentNode = el.current;
    return () => {
      document.removeEventListener('click', function () {
        onClose();
      });

      modalRoot.removeChild(currentNode);
    };
  }, []);

  return createPortal(children, el.current);
};
//#endregion

//#region Row相關元件
/**
 * @param {string} dataKey 資料的主鍵
 * @param {Array} colRefs DataTable中所有th tag的ref
 * @param {Function} onSelectRow Row Select的Callback function
 * @param {string} rowClass 資料列的class name
 * @param {Array} cols 欄位資訊
 * @param {boolean} selectable DataTable可否做選取
 * @param {object} selection 被選擇的資料列
 * @param {object} data 資料列
 * @param {Function} onCheckBoxSelectionChange Checkbox選擇的onChange事件
 * @param {Function} onDragStart Row的DragHandle onDragStart事件
 * @param {Function} onDragOver Row的DragHandle onDragOver事件
 * @param {Function} onDragEnd Row的DragHandle onDragEnd事件
 * @param {Function} onDrop Row的DragHandle onDrop事件
 * @param {boolean} draggable DataTable可否做DnD Row
 * @param {number} rowIdx 資料列在資料的位置
 * @param {object} dragColumnInfo 拖拉Column時的資訊
 * @param {string} dragSelected Row DnD時經過此Row的位置，top和bottom
 * @param {object} frozenColumnInfo 鎖定的欄位資訊
 * @param {boolean} frozen DataTable可否做鎖定
 * @param {Function} onLockRow 鎖定時的callback function
 * @param {boolean} frozenRow 此列是否被鎖定
 * @param {string} editingCol 編輯的欄位名稱
 * @param {Function} setEditingCol 設定目前編輯的欄位名稱
 * @param {string} editingRowIdx 編輯的資料列位置
 * @param {Function} setEditingRowIdx 設定目前編輯的資料列位置
 * @param {string} editingValue 編輯的value
 * @param {Function} setEditingValue 設定目前編輯的value
 * @param {Function} onDelete DataTable刪除時的callback function
 * @param {object} ref 掛載到tr tag的ref
 */
const Row = forwardRef(function Row(
  {
    colRefs,
    onSelectRow,
    rowClass = '',
    cols = [],
    selectable,
    selection,
    data,
    onCheckBoxSelectionChange = () => {},
    onDragStart,
    onDragOver,
    onDragEnd,
    onDrop,
    draggable,
    rowIdx,
    dragColumnInfo,
    dragSelected = undefined,
    frozenColumnInfo = {},
    frozen = false,
    onLockRow = () => {},
    frozenRow = false,
    editingCol = '',
    setEditingCol = () => {},
    editingRowIdx,
    setEditingRowIdx = () => {},
    editingValue,
    setEditingValue,
    onDelete = () => {},
  },
  ref,
) {
  const onRowClick = () => {
    if (!selectable) {
      return;
    }
    onSelectRow(data);
  };

  const onEditCell = (field, editable) => {
    if (editable) {
      setEditingCol(field);
      setEditingRowIdx(rowIdx);
      setEditingValue(data[field]);
    }
  };

  return (
    <tr
      onClick={onRowClick}
      onDragOver={onDragOver}
      onDrop={onDrop}
      id={rowIdx}
      onDragEnd={onDragEnd}
      className={`text-[#4b5563] odd:bg-[#f5f5f5] even:bg-[#fff] 
${rowClass} ${selectable ? 'hover:cursor-pointer' : ''} 
${selectable && selection === data ? '!bg-[#abc6f6] text-black' : ''} ${dragSelected == 'top' ? '[&>*]:border-solid [&>*]:border-0 [&>*]:border-t-2 [&>*]:border-blue-500' : dragSelected == 'bottom' ? '[&>*]:border-solid [&>*]:border-0 [&>*]:border-b-2 [&>*]:border-blue-500' : ''}`}
    >
      {cols.map((col, index, array) => {
        let extendedStyleProps = {};
        if (frozenColumnInfo[col.field]) {
          let positionObj = getFrozenPos(index, array, colRefs);
          extendedStyleProps = { ...extendedStyleProps, ...positionObj };
          extendedStyleProps['position'] = 'sticky';
        }

        return (
          <td
            key={col.field}
            onDoubleClick={
              editingCol == col.field && editingRowIdx == rowIdx
                ? null
                : () => {
                    onEditCell(col.field, !col.rowReorder && col.editable);
                  }
            }
            className={`text-left px-2 py-1 border-solid border-0 border-b-[1px] ${dragColumnInfo[col.field] ? 'bg-[#d3e8ed]' : 'bg-inherit'} border-[#e5e7eb]`}
            style={{ ...extendedStyleProps }}
          >
            {!isNormalColumn(col) ? (
              <div className="flex flex-wrap gap-4 items-center">
                {col.selectable ? (
                  <Checkbox
                    onChange={(e) => {
                      onCheckBoxSelectionChange(data, e.target.checked);
                    }}
                    checked={Array.isArray(selection) && Boolean(selection.find((x) => x == data))}
                  />
                ) : null}
                {col.deletable ? <DeleteRowHandle data={data} onDelete={onDelete} /> : null}
                {col.rowFrozen ? (
                  <LockRowHandle
                    data={data}
                    frozen={frozen}
                    onLockRow={onLockRow}
                    frozenRow={frozenRow}
                  />
                ) : null}
                {col.rowReorder ? (
                  <DragHandle onDragStart={onDragStart} draggable={draggable} />
                ) : null}
              </div>
            ) : null}

            {!isNormalColumn(col) ? null : editingCol != col.field || editingRowIdx != rowIdx ? (
              typeof col.itemTemplate != 'function' ? (
                data[col.field]
              ) : (
                col.itemTemplate(data)
              )
            ) : (
              <div ref={ref} style={{ width: 'fit-content' }}>
                {getEditTemplate(
                  col.field,
                  editingValue,
                  setEditingValue,
                  col.editMode,
                  col.metaData,
                )}
              </div>
            )}
          </td>
        );
      })}
    </tr>
  );
});

/**
 *
 * @param {boolean} draggable 是否要啟動拖拉功能
 * @param {Function} onDragStart DOM的DragStart函式
 */
const DragHandle = ({ draggable = false, onDragStart = () => {} }) => {
  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      className={`inline-block h-4 ${draggable ? 'hover:cursor-move' : ''}`}
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.3226 3.6129H0.677419C0.497757 3.6129 0.325452 3.54152 0.198411 3.41448C0.0713707 3.28744 0 3.11514 0 2.93548C0 2.75581 0.0713707 2.58351 0.198411 2.45647C0.325452 2.32943 0.497757 2.25806 0.677419 2.25806H13.3226C13.5022 2.25806 13.6745 2.32943 13.8016 2.45647C13.9286 2.58351 14 2.75581 14 2.93548C14 3.11514 13.9286 3.28744 13.8016 3.41448C13.6745 3.54152 13.5022 3.6129 13.3226 3.6129ZM13.3226 7.67741H0.677419C0.497757 7.67741 0.325452 7.60604 0.198411 7.479C0.0713707 7.35196 0 7.17965 0 6.99999C0 6.82033 0.0713707 6.64802 0.198411 6.52098C0.325452 6.39394 0.497757 6.32257 0.677419 6.32257H13.3226C13.5022 6.32257 13.6745 6.39394 13.8016 6.52098C13.9286 6.64802 14 6.82033 14 6.99999C14 7.17965 13.9286 7.35196 13.8016 7.479C13.6745 7.60604 13.5022 7.67741 13.3226 7.67741ZM0.677419 11.7419H13.3226C13.5022 11.7419 13.6745 11.6706 13.8016 11.5435C13.9286 11.4165 14 11.2442 14 11.0645C14 10.8848 13.9286 10.7125 13.8016 10.5855C13.6745 10.4585 13.5022 10.3871 13.3226 10.3871H0.677419C0.497757 10.3871 0.325452 10.4585 0.198411 10.5855C0.0713707 10.7125 0 10.8848 0 11.0645C0 11.2442 0.0713707 11.4165 0.198411 11.5435C0.325452 11.6706 0.497757 11.7419 0.677419 11.7419Z"
          fill="currentColor"
        ></path>
      </svg>
    </div>
  );
};

/**
 *
 * @param {boolean} frozen 該資料列是否被鎖定
 * @param {string} className 鎖定handle的class name
 * @param {object} data 鎖定時帶入的資料列
 * @param {Function} onLockRow 鎖定時的CallBack函式
 * @param {bool} frozenRow DataTable可否鎖定資料列
 */
const LockRowHandle = ({
  frozen = false,
  className = '',
  data = {},
  onLockRow = () => {},
  frozenRow = false,
}) => {
  const lockRow = (e) => {
    e.stopPropagation();
    if (!frozenRow) {
      return;
    }
    onLockRow(data, !frozen);
  };
  return (
    <div onClick={lockRow} className={`${frozenRow ? 'hover:cursor-pointer' : ''}`}>
      {frozen ? (
        <FontAwesomeIcon icon={faLock} className={`${className}`} />
      ) : (
        <FontAwesomeIcon icon={faUnlock} className={`${className}`} />
      )}
    </div>
  );
};

/**
 *
 * @param {object} 要刪除的該列資料
 * @param {Function} 刪除的CallBack函式
 */
const DeleteRowHandle = ({ data, onDelete = () => {} }) => {
  const deleteRow = () => {
    onDelete(data);
  };
  return (
    <button
      type="button"
      onClick={deleteRow}
      className="inline-block w-8 h-8
        text-center cursor-pointer whitespace-nowrap select-none active:outline-0 active:shadow-[inset_0_3px_5px_rgba(0,0,0,.125)]
        text-white bg-red-600 opacity-60 border-solid border-[1px] border-transparent rounded-full shadow-[2px_2px_3px_-2px_rgba(51,51,102,.3)] hover:opacity-100"
    >
      <FontAwesomeIcon icon={faTrashAlt} />
    </button>
  );
};
//#endregion

//#region table和paginator中間的功能條元件
/**
 *
 * @param {boolean} isTotal 是否要顯示總筆數
 * @param {number} totalRecords 總筆數
 * @param {boolean} isAdd 是否要有新增的功能
 * @param {Function} onAdd 新增資料後的CallBack函式
 */
const FunctionBar = ({ isTotal = false, totalRecords = 0, isAdd, onAdd = () => {} }) => {
  return (
    <div className="flex flex-wrap py-3 items-center gap-2">
      {/* {
                isTotal ? <div className="m-[0.143rem]">
                    <span>總筆數： {totalRecords}</span>
                </div> : null
            } */}
      {isAdd ? (
        <button
          type="button"
          onClick={onAdd}
          className="bg-transparent border-[1px] border-solid border-gray-300  p-[5px] text-sm  text-black inline-block px-[15px] py-[8px]
                text-center cursor-pointer whitespace-nowrap select-none active:outline-0 active:shadow-[inset_0_3px_5px_rgba(0,0,0,.125)] bg-white rounded-[4px] shadow-[2px_2px_3px_-2px_rgba(51,51,102,.3)] hover:bg-[#739de9] hover:text-white"
        >
          <FontAwesomeIcon icon={faPlus}></FontAwesomeIcon>
          <span>新增</span>
        </button>
      ) : null}
    </div>
  );
};
//#endregion

DataTable.propTypes = {
  columns: PropTypes.array.isRequired,
  value: PropTypes.array.isRequired,
  totalRecord: PropTypes.number,
  scrollable: PropTypes.bool,
  scrollHeight: PropTypes.string,
  rowClassName: PropTypes.func,
  tableStyle: PropTypes.object,
  reorderColumns: PropTypes.bool,
  onColReorder: PropTypes.func,
  reorderRows: PropTypes.bool,
  onRowReorder: PropTypes.func,
  paginator: PropTypes.bool,
  page: PropTypes.oneOfType([PropTypes.number.isRequired, PropTypes.string.isRequired]),
  pageSize: PropTypes.oneOfType([PropTypes.number.isRequired, PropTypes.string.isRequired]),
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  lazy: PropTypes.bool,
  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),
  filters: PropTypes.object,
  onFilter: PropTypes.func,
  sortField: PropTypes.string,
  sortOrder: PropTypes.string,
  onSort: PropTypes.func,
  frozenRow: PropTypes.bool,
  selectable: PropTypes.bool,
  selection: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  selectionMode: PropTypes.string,
  onSelectionChange: PropTypes.func,
  dataKey: PropTypes.string,
  onDelete: PropTypes.func,
  onCellEditComplete: PropTypes.func,
  insertMode: PropTypes.string,
  loading: PropTypes.bool,
  onAdd: PropTypes.func,
};

Column.propTypes = {
  style: PropTypes.object,
  header: PropTypes.string.isRequired,
  field: PropTypes.string.isRequired,
  rowReorder: PropTypes.bool,
  rowFrozen: PropTypes.bool,
  filterable: PropTypes.bool,
  filterShow: PropTypes.bool,
  onFilterShow: PropTypes.func.isRequired,
  onFilter: PropTypes.func.isRequired,
  isFiltering: PropTypes.node,
  defaultFilterValue: PropTypes.string,
  draggable: PropTypes.bool,
  onDragStart: PropTypes.func.isRequired,
  onDrop: PropTypes.func.isRequired,
  onDragOver: PropTypes.func.isRequired,
  onDragEnter: PropTypes.func.isRequired,
  onDragLeave: PropTypes.func.isRequired,
  dragColumn: PropTypes.bool,
  sortable: PropTypes.bool,
  onSort: PropTypes.func.isRequired,
  sortOrder: PropTypes.string.isRequired,
  selectable: PropTypes.bool,
  onCheckBoxSelectAll: PropTypes.func.isRequired,
  selectionMode: PropTypes.string,
  isAllChecked: PropTypes.bool,
  frozenable: PropTypes.bool,
  frozen: PropTypes.bool,
  frozenProps: PropTypes.object.isRequired,
  onLockColumn: PropTypes.func.isRequired,
  deletable: PropTypes.bool,
};

SortHandle.propTypes = {
  sortable: PropTypes.bool,
  sortOrder: PropTypes.string.isRequired,
  className: PropTypes.string,
};

LockColumnHandle.propTypes = {
  frozen: PropTypes.bool,
  className: PropTypes.string,
  onLockColumn: PropTypes.func.isRequired,
  field: PropTypes.string.isRequired,
};

FilterHandle.propTypes = {
  show: PropTypes.bool,
  setShow: PropTypes.func.isRequired,
  field: PropTypes.string.isRequired,
  defaultValue: PropTypes.string,
  onFilter: PropTypes.func.isRequired,
  className: PropTypes.string,
  isFiltering: PropTypes.node,
};

FilterModal.propTypes = {
  top: PropTypes.string.isRequired,
  right: PropTypes.string.isRequired,
  zIndex: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
};

Row.propTypes = {
  dataKey: PropTypes.string,
  onSelectRow: PropTypes.func.isRequired,
  rowClass: PropTypes.string,
  cols: PropTypes.array.isRequired,
  selectable: PropTypes.bool,
  selection: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  data: PropTypes.object.isRequired,
  onCheckBoxSelectionChange: PropTypes.func.isRequired,
  onDragStart: PropTypes.func.isRequired,
  onDragOver: PropTypes.func.isRequired,
  onDragEnd: PropTypes.func.isRequired,
  onDrop: PropTypes.func.isRequired,
  draggable: PropTypes.bool,
  rowIdx: PropTypes.number.isRequired,
  dragColumnInfo: PropTypes.object.isRequired,
  dragSelected: PropTypes.string,
  frozenColumnInfo: PropTypes.object.isRequired,
  frozen: PropTypes.bool,
  onLockRow: PropTypes.func,
  frozenRow: PropTypes.bool,
  editingCol: PropTypes.string,
  setEditingCol: PropTypes.func.isRequired,
  editingRowIdx: PropTypes.number,
  setEditingRowIdx: PropTypes.func.isRequired,
  editingValue: PropTypes.any,
  setEditingValue: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
  colRefs: PropTypes.shape({ current: PropTypes.array }),
};

DragHandle.propTypes = {
  draggable: PropTypes.bool,
  onDragStart: PropTypes.func.isRequired,
};

LockRowHandle.propTypes = {
  frozen: PropTypes.bool,
  className: PropTypes.string,
  data: PropTypes.object,
  onLockRow: PropTypes.func.isRequired,
  frozenRow: PropTypes.bool,
};

DeleteRowHandle.propTypes = {
  data: PropTypes.object.isRequired,
  onDelete: PropTypes.func.isRequired,
};

FunctionBar.propTypes = {
  isTotal: PropTypes.bool,
  totalRecords: PropTypes.number,
  isAdd: PropTypes.bool,
  onAdd: PropTypes.func,
};

export default DataTable;
