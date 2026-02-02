import { useForm, useFieldArray, Controller, useWatch, get } from 'react-hook-form';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import {
  isEmptyObject,
  filterBeCheckedData,
  buildCombineData,
  getDataIndex,
  getNewData,
  setNewRowId,
  getNearRowId,
  handleGoBack,
  addCheckedProperty,
  validationRules,
  getDescByKey,
} from '../../CustomHook/func';
import {
  faCode,
  faPlus,
  faTrashCan,
  faMagnifyingGlass,
  faCopy,
  faBuildingColumns,
} from '@fortawesome/free-solid-svg-icons';
import Table from '../../components/Table';
import BTable from '../../components/BTable';

const progApi = 'AGV001F';
const title = '溫室區域設定';
const primaryColor = '#1E88A8'; // 主題色

// M檔初始值
const initMDataValue = {
  LDS_FARMID: '1',
  LDS_LANDID: '165',
  LDS_CMP: 'yumei',
};

// 搜尋條件初始值
const initFilterConditions = {
  LDS_FARMID: '1',
  LDS_LANDID: '165',
};

const MD = () => {
  const masterColumns = [
    {
      header: '農場',
      field: 'LDS_FARMID',
      template: 'custom',
      customRender: (row) => (
        <div className="my-2 text-center px-2 min-w-[120px]">
          {getDescByKey(initData?.opData?.['farm_QL'], row.LDS_FARMID)}
        </div>
      ),
    },
    {
      header: '溫室',
      field: 'LDS_LANDID',
      template: 'custom',
      customRender: (row) => (
        <div className="my-2 text-center px-2 min-w-[150px]">
          {getDescByKey(initData?.opData?.['land_QL'], row.LDS_LANDID)}
        </div>
      ),
    },
    { header: '長度(公尺)', field: 'LDS_LANDLENGTH', width: 'min-w-[150px]' },
    { header: '寬度(公尺)', field: 'LDS_LANDWIDTH', width: 'min-w-[150px]' },
    { header: '長度格數', field: 'LDS_LENGTHGRID', width: 'min-w-[150px]' },
    { header: '寬度格數', field: 'LDS_WIDTHGRID', width: 'min-w-[150px]' },
  ];

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到

  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕

  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const dispatch = useDispatch(); // redux
  const [selectedRowId, setSelectedRowId] = useState(0); // Table內選中的Row
  const isFirst = selectedRowId === 0; // 判斷是否為第一筆資料，禁用上一筆、第一筆按鈕
  const isLast = selectedRowId === tempValue.length - 1 || tempValue.length === 0; // 判斷是否為最後一筆資料或無資料，禁用下一筆、最後一筆按鈕
  const [isAddMData, setIsAddMData] = useState(false); // 判斷是否為新增M檔
  const [currentPageMap, setCurrentPageMap] = useState({
    // 當前分頁
    masterCurrentPage: 1,
    detailCurrentPage: 1,
  });
  const [itemsPerPageMap, setItemsPerPageMap] = useState({
    masterItemsPerPage: 10, // 預設表格每頁顯示筆數
    detailItemsPerPage: 99999, // 預設明細表格每頁顯示筆數(不分頁)
  });
  const [columns, setColumns] = useState([
    {
      header: '編號',
      field: 'NO',
      template: 'input',
      css: 'min-w-[100px]',
    },
    {
      header: '名稱',
      field: 'NAME',
      template: 'input',
      css: 'min-w-[200px]',
    },
  ]);

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        LDS_FARMID: '1',
        LDS_LANDID: '165',
        LDS_LANDLENGTH: '',
        LDS_LANDWIDTH: '',
        LDS_LENGTHGRID: '',
        LDS_WIDTHGRID: '',
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, dirtyFields },
    setValue,
    getValues,
  } = methods;

  const masterData = getValues('masterData');

  const detailDataHook = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'editedDetail',
  });

  //#region 打API取初始化資料

  // 取M檔的資料 (masterData)
  const fetchSearchData = async (searchTerm = {}) => {
    try {
      const data = {
        ...initData?.searchData,
        ...(searchTerm && Object.keys(searchTerm).length > 0 ? searchTerm : ''),
      };

      const searchData = await fetchData(`${progApi}/Search`, 'POST', data);
      setSearchData(searchData);

      let newData = addCheckedProperty(searchData.masterData);
      setTempValue(newData); //設定M檔資料
      methods.setValue('masterData', newData);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };

  // 取dropDown data
  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);

        let newData = addCheckedProperty(initData.masterData);

        // methods.setValue('masterData', initData.masterData);
        const { masterData, ...rest } = getValues();
        reset({
          ...rest,
          masterData: initData.masterData,
          emptyRow: initData.details,
        });
        setTempValue(newData); //設定M檔資料
      } catch (err) {
        console.log(err.message);
        swalErrorMsg();
      }
    };

    fetchInitData();
  }, []);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    setSelectedRowId(rowData.ROWSEQ_O);

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };

    setChangePage(true);
    setIsEdit(true);

    try {
      const allDetails = await fetchData(`${progApi}/detail`, 'POST', combineData);
      const editedDetail = addCheckedProperty(allDetails);

      const newEditMData = structuredClone(rowData);
      const newEditedDetail = structuredClone(editedDetail);
      const transformDataToTable = transformData(newEditedDetail[0]);

      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: editedDetail, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: transformDataToTable, // Tab 1 的用戶編輯資料
      });

      generateDynamicTable(); // 產生動態表格欄位
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  //#endregion

  //#region Public function

  /* reset Value */
  const clearValue = () => {
    methods.setValue('detail', []);
  };

  const goBackAndResetData = (data) => {
    //如果需要重置表單數據/重置isDirty，則傳入data參數
    setChangePage(false);
    setIsEdit(false);
    clearValue();
    setNotification(false);
    setIsAddMData(false);

    if (data) {
      reset({
        ...getValues(),
        editedMData: data,
      });
    } else {
      reset({
        ...getValues(),
        editedDetail: [], // 清除表單資料
      });
    }
    // const searchTerm = methods.getValues("searchTerm");
    // fetchSearchData(searchTerm);
    setCurrentPage('detail', 1);
  };

  let hasValue = !isEmptyObject(dirtyFields);

  /* 監聽detail是否有修改 */
  useEffect(() => {
    if (hasValue && isDirty) {
      setNotification(true);
    } else {
      setNotification(false);
    }
  }, [hasValue, isDirty, reset]);
  //#endregion

  /* row點擊事件 */
  const onRowClick = (rowData) => {
    setSelectedRowId(rowData.ROWSEQ_O);
  };

  /* M檔新增按鈕*/
  const addMasterData = () => {
    setChangePage(true);
    setIsAddMData(true);
    reset({
      ...getValues(),
      editedMData: initMDataValue,
      editedDetail: [], // 初始化時默認空數組
    });
  };

  /* M檔刪除按鈕 並呼叫deleteData API 當前res異常，可正常刪除，但這支API的res會顯示錯誤 */
  const onMultiDelete = async (rowData) => {
    const oldRow = rowData.masterData.find((x) => x.ROWSEQ == selectedRowId);
    const selectedOldRow = [
      {
        // 沒有checkBox時，刪除選取的Row
        oldRow: oldRow || rowData.editedMData,
        newRow: null,
      },
    ];

    const selectedRows =
      filterBeCheckedData(rowData.masterData, tempValue).length > 0
        ? filterBeCheckedData(rowData.masterData, tempValue)
        : selectedOldRow;

    if (selectedRows.length === 0) {
      swal('未選取任何資料', '', { timer: 2500 });
      return;
    } else {
      swal('確認刪除資料?', '', {
        showDenyButton: true,
        denyButtonText: `取消`,
        denyButtonColor: 'gray',
      }).then(async (result) => {
        if (result.isDenied) {
          return;
        } else if (result.isConfirmed) {
          // buildCombineData參考參數：(data, initData, actionType, oldDataRowID, newDetailData, selectedRows)
          const combinedData = buildCombineData([], [], 'Del', '', [], selectedRows);

          try {
            dispatch(setLoading(true));
            const newCurrentItems =
              currentPageMap.masterCurrentPage === 0
                ? tempValue //當currentPage為0時，表示不分頁
                : tempValue?.slice(
                    (currentPageMap.masterCurrentPage - 1) * itemsPerPageMap.masterItemsPerPage,
                    currentPageMap.masterCurrentPage * itemsPerPageMap.masterItemsPerPage,
                  );
            const nowRowId = tempValue.findIndex((x) => x.ROWSEQ == selectedRows[0].oldRow.ROWSEQ);
            const newRowId = getNearRowId(selectedRows[0].oldRow, newCurrentItems);
            const deleteData = await fetchData(`${progApi}/Delete`, 'POST', combinedData);
            deleteData && swalSuccessMsg();

            let tempData = structuredClone(methods.getValues('masterData'));
            tempData.splice(nowRowId, 1);
            const newRowIndex = tempData.findIndex((x) => x.ROWSEQ == newRowId);

            if (changePage) {
              // 在編輯頁面執行刪除，若最後一筆資料被刪除，跳至新增頁面，否則顯示下一筆資料
              newRowId == null ? addMasterData() : onDoubleClick(tempData[newRowIndex]);
            }
            reset({
              ...getValues(),
              masterData: tempData,
            });
            setTempValue(tempData);
            onRowClick(tempData[newRowIndex]);
          } catch (err) {
            console.error(err);
            swalFailedMsg();
          } finally {
            dispatch(setLoading(false));
          }
        }
      });
    }
  };

  /* M檔案搜尋按鈕，觸發彈窗 */
  const openModal = () => {
    setShowModal(true);
  };

  /* M檔測試按鈕 */
  const mDataTest = () => {
    console.log('Data', methods.getValues());
    // 測試資料轉換功能
    const editedDetail = getValues('editedDetail');
    if (editedDetail && editedDetail.length > 0) {
      const transformedData = transformDataStructure(editedDetail);
      console.log('Transformed Data:', transformedData);
    }
  };

  //#region edit Page function

  /* 返回按鈕 */
  const goBack = () => {
    handleGoBack(goBackAndResetData, notification);
  };

  // SWAL提示函數
  const swal = (title, text, extraProps = {}, icon) => {
    const config = {
      title,
      text,
      icon: icon || 'warning',
      confirmButtonText: '確定',
      confirmButtonColor: '#3b82f6',
      ...extraProps, // 額外的屬性
    };

    return Swal.fire(config);
  };

  // 動態產生表格欄位的函數
  const generateDynamicTable = () => {
    const lengthGrid = parseInt(getValues('editedMData.LDS_LENGTHGRID')) || 0;
    const widthGrid = parseInt(getValues('editedMData.LDS_WIDTHGRID')) || 0;
    const landWidth = parseInt(getValues('editedMData.LDS_LANDWIDTH')) || 0;
    const landLength = parseInt(getValues('editedMData.LDS_LANDLENGTH')) || 0;

    if (lengthGrid <= 0 || widthGrid <= 0) {
      swal('請輸入格數', '長度格數和寬度格數都必須大於 0');
      return;
    }

    if (landWidth > landLength) {
      swal('數值錯誤', '長度必須大於寬度');
      return;
    }

    if (widthGrid > lengthGrid) {
      swal('格數錯誤', '長度格數必須大於寬度格數');
      return;
    }

    // 產生動態欄位 (columns)
    const newColumns = [];
    for (let i = 1; i <= lengthGrid; i++) {
      // 編號欄位 - 不可編輯
      newColumns.push({
        header: `編號${i}`,
        field: `ABS_AREAID_${i}`,
        template: 'text', // 不可編輯
        css: 'min-w-[100px] text-center',
      });
      // 名稱欄位 - 可編輯
      newColumns.push({
        header: `名稱${i}`,
        field: `ABS_AREANAME_${i}`,
        template: 'input',
        css: 'min-w-[130px]',
      });
      // 信標欄位 - 可編輯
      newColumns.push({
        header: `信標${i}`,
        field: `ABS_BEACONID_${i}`,
        template: 'input',
        css: 'min-w-[130px]',
      });
    }

    // 產生動態列資料 (rows)
    const newRows = [];
    for (let row = 1; row <= widthGrid; row++) {
      const rowData = {
        id: `row_${row}`,
        ROWSEQ_O: row,
        // 基本資訊
        ABS_CMP: 'yumei', // 公司代碼
        ABS_FARMID: getValues('editedMData.LDS_FARMID'), // 農場代碼
        ABS_LANDID: getValues('editedMData.LDS_LANDID'), // 農地(溫室)代碼
        ABS_BEACONID: '', // 信標
        CRT_NO: '', // 新增人員
        CRT_DATE: new Date().toISOString(), // 新增日期
        CRT_IP: '', // 新增IP
        UPD_NO: '', // 異動人員
        UPD_DATE: new Date().toISOString(), // 異動日期
        UPD_IP: '', // 異動IP
      };
      const currentEditedDetail = getValues('editedDetail') || [];
      const existingRowData = currentEditedDetail.find((item) => item.ROWSEQ_O === row);

      // 為每個格子添加區域資訊
      for (let col = 1; col <= lengthGrid; col++) {
        rowData[`ABS_AREAID_${col}`] =
          (existingRowData && existingRowData[`ABS_AREAID_${col}`]) ?? `${row}-${col}`;
        rowData[`ABS_AREANAME_${col}`] =
          (existingRowData && existingRowData[`ABS_AREANAME_${col}`]) ?? `${row}-${col}`;
        rowData[`ABS_BEACONID_${col}`] =
          (existingRowData && existingRowData[`ABS_BEACONID_${col}`]) ?? '';
      }

      newRows.push(rowData);
    }

    // 更新表格欄位和資料
    setColumns(newColumns);

    // 更新表單資料
    setValue('editedDetail', newRows);
  };

  // 轉換資料結構：將元件表格資料轉換為API所需的一維區域列表
  // 使用方法: const convertedData = transformDataStructure(inputData);
  const transformDataStructure = (inputData) => {
    const result = [];

    inputData.forEach((row) => {
      // 找出所有 ABS_AREAID_ 開頭的 key
      const areaKeys = Object.keys(row).filter((key) => key.startsWith('ABS_AREAID_'));

      areaKeys.forEach((areaIdKey) => {
        const colNumber = areaIdKey.replace('ABS_AREAID_', '');
        const areaNameKey = `ABS_AREANAME_${colNumber}`;
        const beaconIdKey = `ABS_BEACONID_${colNumber}`;

        // 建立新的區域物件，所有 key 都轉換為大寫
        const areaObj = {
          ABS_AREAID: row[areaIdKey] || '',
          ABS_AREANAME: row[areaNameKey] || '',
          ABS_BEACONID: row[beaconIdKey] || '',
          ROWSEQ_O: '', // 重置為空字串
          ABS_CMP: row.ABS_CMP || '',
          ABS_FARMID: row.ABS_FARMID || '',
          ABS_LANDID: row.ABS_LANDID || '',
          CRT_NO: row.CRT_NO || '',
          CRT_DATE: row.CRT_DATE || '',
          CRT_IP: row.CRT_IP || '',
          UPD_NO: row.UPD_NO || '',
          UPD_DATE: row.UPD_DATE || '',
          UPD_IP: row.UPD_IP || '',
        };

        result.push(areaObj);
      });
    });

    return result;
  };

  // 轉換資料結構：將API回傳的一維區域列表轉換為元件表格所需的結構
  function transformData(input) {
    if (!input || input.length === 0) {
      return [];
    }

    // 建立分組映射，使用物件以保持排序
    const groupMap = {};

    // 將 input 資料按照 areaid 的首碼分組
    input.forEach((item) => {
      // 統一將 key 轉為大寫以便處理
      const upperItem = {};
      Object.keys(item).forEach((key) => {
        upperItem[key.toUpperCase()] = item[key];
      });

      const areaId = upperItem.ABS_AREAID || '';
      const prefix = areaId.split('-')[0]; // 取得前綴 (1, 2, 3...)

      if (!groupMap[prefix]) {
        groupMap[prefix] = [];
      }
      groupMap[prefix].push(upperItem);
    });

    // 建立輸出陣列
    const output = [];

    // 取得排序後的分組鍵
    const sortedKeys = Object.keys(groupMap).sort((a, b) => {
      const numA = parseInt(a) || 0;
      const numB = parseInt(b) || 0;
      return numA - numB;
    });

    // 處理每個分組
    sortedKeys.forEach((prefix, rowIndex) => {
      const group = groupMap[prefix];

      const rowData = {
        ROWSEQ_O: rowIndex + 1,
      };

      // 取得第一筆的共用欄位
      const firstItem = group[0];
      const commonFields = [
        'ABS_CMP',
        'ABS_FARMID',
        'ABS_LANDID',
        'ABS_BEACONID',
        'CRT_NO',
        'CRT_DATE',
        'CRT_IP',
        'UPD_NO',
        'UPD_DATE',
        'UPD_IP',
      ];

      commonFields.forEach((field) => {
        rowData[field] = firstItem[field] || '';
      });

      // 將每個區域的資料加入對應的欄位（動態數量）
      group.forEach((item, index) => {
        const suffix = index + 1;
        rowData[`ABS_AREAID_${suffix}`] = item.ABS_AREAID || '';
        rowData[`ABS_AREANAME_${suffix}`] = item.ABS_AREANAME || '';
        rowData[`ABS_BEACONID_${suffix}`] = item.ABS_BEACONID || '';
      });

      output.push(rowData);
    });

    return output;
  }

  function buildDetailData(data, initData, oldDetailValue = [], isEdit = false) {
    const newDetailData = data.map((item) => {
      const oldRowItem = isEdit
        ? [...oldDetailValue].filter((x) => x.ROWSEQ_O === item.ROWSEQ_O)
        : [];

      return {
        oldRow: isEdit && oldRowItem.length ? oldRowItem[0] : null,
        newRow: {
          ...initData.details[0].emptyRow,
          ...item,
        },
      };
    });

    if (isEdit) {
      oldDetailValue.forEach((oldData) => {
        if (!data.some((item) => item.ROWSEQ_O === oldData.ROWSEQ_O)) {
          newDetailData.push({ oldRow: oldData, newRow: null });
        }
      });
    }

    return newDetailData;
  }

  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    const transformedData = transformDataStructure(data.editedDetail);
    const newDetailData = buildDetailData(transformedData, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
    const combineData = buildCombineData(data, initData, 'add', selectedRowId, newDetailData);
    try {
      dispatch(setLoading(true));
      const insertData = await fetchData(`${progApi}/Insert`, 'POST', combineData);

      insertData && swalSuccessMsg();
      setIsEdit(false);
      setNotification(false);

      let tempData = structuredClone(methods.getValues('masterData'));
      const newCurrentItems =
        currentPageMap.masterCurrentPage === 0
          ? tempData //當currentPage為0時，表示不分頁
          : tempData?.slice(
              (currentPageMap.masterCurrentPage - 1) * itemsPerPageMap.masterItemsPerPage,
              currentPageMap.masterCurrentPage * itemsPerPageMap.masterItemsPerPage,
            );
      const rowSeq = tempData.findIndex((x) => x.ROWSEQ == newCurrentItems[0].ROWSEQ);
      //tempData.unshift(insertData.curRow);
      // insertData.curRow["ROWSEQ_O"] = insertData.curRow.ROWSEQ;
      const maxNum = setNewRowId(insertData.curRow, tempData);
      insertData.curRow['ROWSEQ_O'] = maxNum;
      insertData.curRow['ROWSEQ'] = maxNum;

      tempData.splice(rowSeq, 0, insertData.curRow);
      reset({
        ...getValues(),
        masterData: tempData,
      });
      setTempValue(tempData);
      onRowClick(insertData.curRow);
      goBackAndResetData();
      // setSelectedRowId(tempData.findIndex(x => x.ROWSEQ == insertData.curRow.ROWSEQ));
      // fetchSearchData();
    } catch (err) {
      if (err.error) {
        // 如果是主鍵值不可重覆的錯誤訊息
        swal('操作失敗', err.message, { icon: 'error' });
      } else {
        swalFailedMsg();
      }
    } finally {
      dispatch(setLoading(false));
    }
  };

  /* 修改資料 並呼叫edit API */
  const onEdit = async (data) => {
    const transformedData = transformDataStructure(data.editedDetail);
    const oldDetailValue = methods.getValues('detail')[0];

    // ! 這裡要用重組之後的資料結構(transformedData)
    const newDetailData = buildDetailData(transformedData, initData, oldDetailValue, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);

    try {
      dispatch(setLoading(true));
      const editData = await fetchData(`${progApi}/Edit`, 'POST', combineData);
      editData && swalSuccessMsg();
      goBackAndResetData(data); // 返回上一頁
      fetchSearchData(); // 重新取數據
    } catch (err) {
      console.log(err);
      swalFailedMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  /* M檔還原按鈕*/
  const onReset = () => {
    reset();
  };

  /* 顯示 上、下一筆 最前、最後筆資料 */
  const goFunction = (where) => {
    const doSwitch = async () => {
      setIsAddMData(false);
      const currentRowIndex = selectedRowId;
      const rowIndex = getDataIndex(currentRowIndex, tempValue.length, where);
      const newData = getNewData(rowIndex, tempValue);
      const newPage = Math.floor(rowIndex / itemsPerPageMap.masterItemsPerPage) + 1;

      const combineData = buildCombineData(newData, initData, 'Search'); // 後三個參數可省略

      try {
        const apiDetail = await fetchData(`${progApi}/detail`, 'POST', combineData);
        const copyApiDetail = structuredClone(addCheckedProperty(apiDetail));
        const newEditMData = copyApiDetail[0].length > 0 ? copyApiDetail[0] : [];
        const transformDataToTable = transformData(newEditMData);

        const { detail, editedMData, editedDetail, ...restValues } = getValues(); // 排除舊的 editedMData

        reset({
          ...restValues, // 其他欄位
          detail: copyApiDetail, //API 取回的明細資料,以下覆蓋新值
          editedMData: newData, // 客戶編輯的M檔資料
          editedDetail: transformDataToTable, //  Tab 1 的客戶編輯明細資料
        });
        generateDynamicTable(); // 產生動態表格欄位

        setSelectedRowId(rowIndex === -1 ? tempValue.length - 1 : rowIndex);
        setCurrentPage('master', newPage);
        setCurrentPage('detail', 1);
      } catch (err) {
        console.log(err);
      }
    };

    handleGoBack(doSwitch, notification);
  };
  //#endregion

  /* 刪除M檔table單行資料 */
  const onDelete = (rowData, rowIndex, event) => {
    // event.stopPropagation();
    // event.preventDefault();
    onMultiDelete(rowData);
  };

  // 分頁控制
  const handlePageChange = (tableKey, newPage, newItemsPerPage) => {
    // 確保 tableKey 是正確的表格類型
    const itemsPerPageKey = `${tableKey}ItemsPerPage`;
    const currentPageKey = `${tableKey}CurrentPage`;

    // 更新分頁數量（若有傳入新值）
    setItemsPerPageMap((prev) => ({
      ...prev,
      [itemsPerPageKey]: newItemsPerPage || prev[itemsPerPageKey],
    }));

    // 更新當前頁碼
    setCurrentPageMap((prev) => ({
      ...prev,
      [currentPageKey]: newPage,
    }));
  };

  // 分頁控制-提供 setCurrentPage 函式傳給 Table 元件
  const setCurrentPage = (tableKey, page) => {
    setCurrentPageMap((prev) => ({
      ...prev,
      [`${tableKey}CurrentPage`]: page,
    }));
  };

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button leftIcon={faPlus} label="新增" className="" onClick={addMasterData} />
      <Button
        leftIcon={faTrashCan}
        label="刪除"
        className=" "
        onClick={handleSubmit((data) => onMultiDelete(data))}
      />
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className="" onClick={openModal} />
      {/* <Button leftIcon={faCopy} label="複製" className="" onClick={openModal} /> */}
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Button leftIcon={faCode} label="測試" onClick={mDataTest} /> */}
    </div>
  );
  //#endregion

  let COMM_NO = masterData[selectedRowId]?.COMM_NO;
  let emptyRow = getValues('emptyRow')?.[0]?.emptyRow;
  let emptyRowAndKey = { ...emptyRow, COMM_NO: COMM_NO };

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} />}>
          {!changePage && tempValue && (
            <div className="overflow-y-auto">
              <Table
                tableName="masterData"
                columns={masterColumns}
                data={masterData}
                handleDoubleClick={onDoubleClick}
                handleClick={onRowClick}
                handleDelete={onDelete}
                methods={methods}
                selectedRowId={selectedRowId}
                isShowButtonPanel={false}
                currentPage={currentPageMap.masterCurrentPage}
                setCurrentPage={(page) => setCurrentPage('master', page)}
                itemsPerPage={itemsPerPageMap.masterItemsPerPage}
                handlePageChange={(newPage, newItemsPerPage) =>
                  handlePageChange('master', newPage, newItemsPerPage)
                }
              />
            </div>
          )}
        </MainPage>
      </div>
      {changePage && (
        <div className=" absolute top-0 w-full ">
          <MainPage
            toolbar={renderToolbar({
              title,
              isEdit,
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
            })}
          >
            <div className="w-full flex flex-col gap-2">
              {/* 第一行：農場代碼 + 溫室代碼 */}
              <div className="flex flex-col lg:flex-row lg:gap-4 gap-2">
                <div className="flex lg:flex-1">
                  <Label
                    id="LDS_FARMID"
                    label="農場代碼"
                    value={watch('editedMData.LDS_FARMID')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.LDS_FARMID`}
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          title="--請選擇--"
                          field={field}
                          data={initData?.opData?.['farm_QL'] ?? []} // 從 API initData.opData.farm_QL 取得農場選項
                          position="bottom-left"
                          className="w-full z-20"
                          selectedId={getValues('editedMData.LDS_FARMID')}
                          onSelect={(key) => {
                            setValue('editedMData.LDS_FARMID', key);
                          }}
                          addInputWithFilter={true}
                        />
                      )}
                    />
                  </Label>
                </div>
                <div className="flex lg:flex-1">
                  <Label
                    id="LDS_LANDID"
                    label="溫室代碼"
                    value={watch('editedMData.LDS_LANDID')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.LDS_LANDID`}
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          title="--請選擇--"
                          field={field}
                          data={initData?.opData?.['land_QL'] ?? []} // 從 API initData.opData.land_QL 取得溫室選項
                          position="bottom-left"
                          className="w-full z-20"
                          selectedId={getValues('editedMData.LDS_LANDID')}
                          onSelect={(key) => {
                            setValue('editedMData.LDS_LANDID', key);
                          }}
                          addInputWithFilter={true}
                        />
                      )}
                    />
                  </Label>
                </div>
              </div>

              {/* 第二行：長度(公尺) + 寬度(公尺) */}
              <div className="flex flex-col lg:flex-row lg:gap-4 gap-2">
                <div className="flex lg:flex-1">
                  <Label
                    id="LDS_LANDLENGTH"
                    label="長度(公尺)"
                    value={watch('editedMData.LDS_LANDLENGTH')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.LDS_LANDLENGTH`}
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="LDS_LANDLENGTH"
                          field={field}
                          type="number"
                          className="col-span-4"
                          placeholder="請輸入長度"
                        />
                      )}
                    />
                  </Label>
                </div>
                <div className="flex lg:flex-1">
                  <Label
                    id="LDS_LANDWIDTH"
                    label="寬度(公尺)"
                    value={watch('editedMData.LDS_LANDWIDTH')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.LDS_LANDWIDTH`}
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="LDS_LANDWIDTH"
                          field={field}
                          type="number"
                          className="col-span-4"
                          placeholder="請輸入寬度"
                        />
                      )}
                    />
                  </Label>
                </div>
              </div>

              {/* 第三行：長度格數 + 寬度格數 */}
              <div className="flex flex-col lg:flex-row lg:gap-4 gap-2">
                <div className="flex lg:flex-1">
                  <Label
                    id="LDS_LENGTHGRID"
                    label="長度格數"
                    value={watch('editedMData.LDS_LENGTHGRID')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.LDS_LENGTHGRID`}
                      control={control}
                      rules={validationRules({ minLength: 1, required: true, onlyNumbers: true })}
                      render={({ field }) => (
                        <Input
                          id="LDS_LENGTHGRID"
                          field={field}
                          type="number"
                          className="col-span-4"
                          placeholder="請輸入長度格數"
                        />
                      )}
                    />
                  </Label>
                </div>
                <div className="flex lg:flex-1">
                  <Label
                    id="LDS_WIDTHGRID"
                    label="寬度格數"
                    value={watch('editedMData.LDS_WIDTHGRID')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.LDS_WIDTHGRID`}
                      control={control}
                      rules={validationRules({ minLength: 1, required: true, onlyNumbers: true })}
                      render={({ field }) => (
                        <Input
                          id="LDS_WIDTHGRID"
                          field={field}
                          type="number"
                          className="col-span-4"
                          placeholder="請輸入寬度格數"
                        />
                      )}
                    />
                  </Label>
                </div>
              </div>

              {/* 確認生成按鈕 */}
              <div className="flex justify-center mt-4">
                <Button
                  leftIcon={faBuildingColumns}
                  label={`生成溫室地圖 (${getValues('editedMData.LDS_LENGTHGRID') ?? 0} × ${getValues('editedMData.LDS_WIDTHGRID') ?? 0})`}
                  onClick={generateDynamicTable}
                />
              </div>
            </div>
            <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className={'overflow-x-auto'}>
                <BTable
                  name="editedDetail"
                  columns={columns}
                  setColumns={setColumns}
                  emptyRow={emptyRowAndKey}
                  methods={methods}
                  useFieldArrayMethods={detailDataHook} //React Hook Form useFieldArray methods
                  currentPage={currentPageMap.detailCurrentPage}
                  itemsPerPage={itemsPerPageMap.detailItemsPerPage}
                  handlePageChange={(newPage, newItemsPerPage) =>
                    handlePageChange('detail', newPage, newItemsPerPage)
                  }
                  isShowDefaultButton={false}
                  isShowPagination={false}
                />
              </div>
            </div>
          </MainPage>
        </div>
      )}
      {showModal && (
        <Search
          showModal={showModal}
          setShowModal={setShowModal}
          progApi={progApi}
          initFilterConditions={initFilterConditions}
          setTempValue={setTempValue}
          handleSubmit={handleSubmit}
          methods={methods}
          searchedEvent={() => setCurrentPage('master', 1)}
        >
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農場名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.LDS_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      title="--請選擇--"
                      field={field}
                      data={initData?.opData?.['farm_QL'] ?? []} // 從 initData.opData.farm_QL 取得農場選項
                      position="bottom-left"
                      className="w-full z-20"
                      addInputWithFilter={true}
                      onSelect={(key) => {
                        setValue('searchTerm.LDS_FARMID', String(key));
                      }}
                    />
                  )}
                />
              </Label>
            </div>
            <div className="flex py-3">
              <Label label={'溫室名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.LDS_LANDID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      title="--請選擇--"
                      field={field}
                      data={initData?.opData?.['land_QL'] ?? []} // 從 initData.opData.land_QL 取得溫室選項
                      position="bottom-left"
                      className="w-full z-20"
                      addInputWithFilter={true}
                      onSelect={(key) => {
                        setValue('searchTerm.LDS_LANDID', String(key));
                      }}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
        </Search>
      )}
    </div>
  );
};
export default MD;
