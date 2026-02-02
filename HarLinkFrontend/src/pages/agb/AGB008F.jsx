// 程式名稱: 常用作物工作
// 系統代號: AGB008F
// 作    者: SHENG LUN
// 異動記錄:
// Date         PG          Memo
// ----------   ----------  -------------------------

// import { useForm, useFieldArray, Controller } from 'react-hook-form';
import {
  globalFilter,
  isEmptyObject,
  filterBeCheckedData,
  buildCombineData,
  buildDetailData,
  getDataIndex,
  getNewData,
  setNewRowId,
  getNearRowId,
  handleGoBack,
  addCheckedProperty,
} from '../../CustomHook/func';
import BTable from '../../components/BTable';
import { faListCheck } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    CO_FARMID: 0,
    CO_CROPID: '',
    CO_OPERATIONID: '',
    CO_OPERATIONNAME: '',
    CO_OPERATIONTYPEID: '',
    CO_ORGANICYN: false,
    CO_TAFTYN: false,
    CO_OTHERYN: false,
    CO_FERTYN: false,
    CO_PESTYN: false
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '農場名稱', field: 'CO_FARMNAME', width: 'w-[120px]' },
    { header: '作物名稱', field: 'CO_CROPNAME', width: 'min-w-[180px]' },
    { header: '工作類別', field: 'CO_OPERATIONTYPENAME', width: 'min-w-[180px]' },
    { header: '工作項目', field: 'CO_OPERATIONNAME', width: 'min-w-[180px]' }
  ];
  const progApi = 'AGB008F';
  const title = '常用作物工作';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到
  const [datailValue, setDatailValue] = useState([]); // API拿回的，D檔資料

  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [showPrintModal, setShowPrintModal] = useState(false); //是否顯示列印彈窗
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
    detailItemsPerPage: 10, // 預設明細表格每頁顯示筆數
  });
  const [activeIndex, setActiveIndex] = useState(0); //Tab切換的index
  const [farmColumns, setFarmColumns] = useState([]);
  const [cropColumns, setCropColumns] = useState([]);
  const [operationtypeidColumns, setOperationtypeidColumns] = useState([]);
  const [operationidColumns, setOperationidColumns] = useState([]);

  const [columns, setColumns] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
    {
      header: '功能',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete', 'onCopy'],
    },
    {
      header: '作物名稱',
      field: 'FPD_CROPID',
      template: 'select',
      width: 'min-w-[150px]',
      options: [],
      optionsName: 'CROP_DL',
    },
    {
      header: '用藥量公頃',
      field: 'FPD_DOSAGE',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: '單位',
      field: 'FPD_UNIT',
      template: 'select',
      width: 'min-w-[150px]',
      options: [],
      optionsName: 'WEIGHT_UNIT_DL',
    }
  ]);

  const customButtons = [
    // {
    //   key: 'copy',
    //   label: '自訂按鈕',
    //   leftIcon: 'faCopy',
    //   className: '',
    //   onClick: (rowData) => {
    //     console.log('複製', rowData);
    //   },
    // },
  ];

  const initSearchData = {
    pageSize: 150,
    currentPage: 1,
    sortFields: null,
    sortDirections: null,
    reportKind: 0, //動作: 預覽/下載PDF...
    FUND: '000', // TODO: 列印API其他要求參數
    YEAR: '11306',
    FLAG: '1',
    ALL: '1',
    PAGE: '1',
  };

  const createHandleClick = usePrintHandler(initSearchData, progApi, setShowPrintModal); // 自定義Hook 用於列印事件按鈕

  const initFilterConditions = {
    // 搜尋條件初始值CO_FARMID: 0,
    CO_FARMID: '',
    CO_CROPID: '',
    CO_OPERATIONID: '',
    CO_OPERATIONNAME: '',
    CO_OPERATIONTYPEID: '',
    CO_ORGANICYN: false,
    CO_TAFTYN: false,
    CO_OTHERYN: false,
    CO_FERTYN: false,
    CO_PESTYN: false
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        CO_FARMID: 0,
        CO_CROPID: '',
        CO_OPERATIONID: '',
        CO_OPERATIONNAME: '',
        CO_OPERATIONTYPEID: '',
        CO_ORGANICYN: false,
        CO_TAFTYN: false,
        CO_OTHERYN: false,
        CO_FERTYN: false,
        CO_PESTYN: false
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      tab2_EditedDetail: [], // tab 2 的明細資料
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
  const detail = getValues('detail'); // API拿回的D檔資料，並且已經加入beChecked屬性
  const dropDownValue = initData?.opData['COMSYS_ID']; //dropDown資料
  const tableData = watch('editedDetail'); //取得當前Tab的detail資料
  const watchData = watch(); //取得所有資料
  // console.log('watchData', watchData);

  //  const { fields, append, remove } = useFieldArray();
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
        i18n: 'zh-tw',
        ...(searchTerm && Object.keys(searchTerm).length > 0 ? searchTerm : ''),
      };

      dispatch(setLoading(true));
      const searchData = await fetchData(`${progApi}/Search`, 'POST', data);
      setSearchData(searchData);

      let newData = addCheckedProperty(searchData.masterData);
      console.log('fetchSearchData', newData);

      setTempValue(newData); //設定M檔資料
      methods.setValue('masterData', newData);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    // 取dropDown data
    const fetchInitData = async () => {
      try {
        dispatch(setLoading(true));
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);
        let updatedColumns = [...columns];
        //debugger
        // updatedColumns.find((obj) => obj.field === 'PARA_CHR1').options =
        //   initData.opData['COMSYS_ID'] ?? [];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        });
        if (initData.opData['FARMID_DL']) {
          setFarmColumns(initData.opData['FARMID_DL']);
        }
        if (initData.opData['CROP_DL']) {
          setCropColumns(initData.opData['CROP_DL']);
        }
        if (initData.opData['OPERATIONTYPEID_DL']) {
          setOperationtypeidColumns(initData.opData['OPERATIONTYPEID_DL']);
        }
        if (initData.opData['OPERATIONID_DL']) {
          setOperationidColumns(initData.opData['OPERATIONID_DL']);
        }

        setColumns(updatedColumns);
        // let dropDownValue = initData.opData['COMSYS_ID'];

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
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchInitData();
  }, []);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    setCO_CROPID(rowData.CO_CROPID);
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.CO_FARMID + `&CROP_ID=` + rowData.CO_CROPID + `&OPERATIONTYPE_ID=` + rowData.CO_OPERATIONTYPEID, 'GET');
    setInitData(initData);
    if (initData.opData['CROP_DL']) {
      setCropColumns(initData.opData['CROP_DL']);
    }
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeidColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    if (initData.opData['OPERATIONID_DL']) {
      setOperationidColumns(initData.opData['OPERATIONID_DL']);
    }

    if (rowData.CO_OPERATIONID && rowData.CO_OPERATIONID !== '') {
      setIs_Operation(true);
    }

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };

    setChangePage(true);
    setIsEdit(true);

    try {
      // const allDetails = await fetchData(`${progApi}/detail`, 'POST', combineData);
      // const editedDetail = addCheckedProperty(allDetails);

      let newEditMData = structuredClone(rowData);
      // const newEditedDetail = structuredClone(editedDetail);
      // console.log('API DATA', newEditedDetail[0]);

      newEditMData.CO_FERTYN = newEditMData.CO_FERTYN === "Y";
      newEditMData.CO_PESTYN = newEditMData.CO_PESTYN === "Y";
      newEditMData.CO_OTHERYN = newEditMData.CO_OTHERYN === "Y";
      newEditMData.CO_ORGANICYN = newEditMData.CO_ORGANICYN === "Y";
      newEditMData.CO_TAFTYN = newEditMData.CO_TAFTYN === "Y";

      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: {}, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: {}, // Tab 1 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  //#endregion

  const [CO_CROPID, setCO_CROPID] = useState([]);

  const handleFarmChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + item.KEY, 'GET');
    setCO_CROPID(item.KEY);
    setInitData(initData);
    if (initData.opData['CROP_DL']) {
      setCropColumns(initData.opData['CROP_DL']);
    }
    let editedMData = getValues('editedMData');
    editedMData.CO_CROPID = '';
    setValue('editedMData', editedMData);
  }

  const handleCropChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?CROP_ID=` + item.KEY, 'GET');
    setCO_CROPID(item.KEY);
    setInitData(initData);
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeidColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    let editedMData = getValues('editedMData');
    editedMData.CO_OPERATIONTYPEID = '';
    setValue('editedMData', editedMData);
  }

  const handleOperationtypeChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?CROP_ID=` + CO_CROPID + `&OPERATIONTYPE_ID=` + item.KEY, 'GET');
    setInitData(initData);
    if (initData.opData['OPERATIONID_DL']) {
      setOperationidColumns(initData.opData['OPERATIONID_DL']);
    }
    let editedMData = getValues('editedMData');
    editedMData.CO_OPERATIONID = '';
    setValue('editedMData', editedMData);
  }

  const [is_Operation, setIs_Operation] = useState(false);
  const handleOperationChange = async (item) => {
    if (item.KEY !== '') {
      let editedMData = getValues('editedMData');
      editedMData.CO_FERTYN = item.TT_FERT.toString() === '1';
      editedMData.CO_PESTYN = item.TT_PEST.toString() === '1';
      editedMData.CO_OTHERYN = item.TT_OTHER.toString() === '1';
      editedMData.CO_ORGANICYN = item.TT_ORGANIC.toString() === '1';
      editedMData.CO_TAFTYN = item.TT_TAFTSTATE.toString() === '1';
      editedMData.CO_OPERATIONNAME = item.DESC;
      setValue('editedMData', editedMData);
      setIs_Operation(true);
    } else {
      let editedMData = getValues('editedMData');
      editedMData.CO_FERTYN = false;
      editedMData.CO_PESTYN = false;
      editedMData.CO_OTHERYN = false;
      editedMData.CO_ORGANICYN = false;
      editedMData.CO_TAFTYN = false;
      editedMData.CO_OPERATIONNAME = '';
      setValue('editedMData', editedMData);
      setIs_Operation(false);
    }
  }

  //#region Public function

  /* 全域搜尋 */
  const filteredData = globalFilter(searchData?.masterData, '');

  /* reset Value */
  const clearValue = () => {
    methods.setValue('detail', []);
  };

  const goBackAndResetData = (data) => {
    console.log('data', data);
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
    setActiveIndex(0);
    setCurrentPage('detail', 1);
  };

  let hasValue = !isEmptyObject(dirtyFields);
  // console.log('isDirty', isDirty);
  // ! dirtyFields異常，需要檢修
  // console.log('dirtyFields', dirtyFields);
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
    // console.log('rowData>>',rowData);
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
      Swal.fire({
        title: '未選取任何資料',
        icon: 'warning',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
      return;
    } else {
      Swal.fire({
        title: '確認刪除資料?',
        icon: 'warning',
        showDenyButton: true,
        denyButtonText: `取消`,
        denyButtonColor: 'gray',
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      }).then(async (result) => {
        if (result.isDenied) {
          return;
        } else if (result.isConfirmed) {
          // buildCombineData參考參數：(data, initData, actionType, oldDataRowID, newDetailData, selectedRows)
          const combinedData = buildCombineData([], [], 'Del', '', [], selectedRows);
          console.log('combinedData>>', combinedData);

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

  /**M檔列印按鈕*/
  // 為每個按鈕綁定 printEvent，根據 action 值設定對應的報表類型
  const printEvent = (action) => createHandleClick(handleSubmit, action);

  /* M檔測試按鈕 */
  const mDataTest = () => {
    console.log('Data', methods.getValues());
    let maxRowSeq = 0;
    const emptyRowData = initData.details[0].emptyRow;

    detailDataHook.append({
      ...emptyRowData,
      COMM_NO: masterData[selectedRowId]['COMM_NO'], // 對應masterData的COMM_NO KEY
      CODE_NO: maxRowSeq + 1,
      CODE_TXT: '',
      PARA_CHR1: '',
      PARA_CHR2: '',
      MEMO: '',
      isChecked: false,
      PARA_CHR3: maxRowSeq + 1,
      ROWSEQ_O: maxRowSeq + 1 || 0,
    });

    console.log('新增後資料', getValues('editedDetail'));
  };

  //#region edit Page function

  /* 返回按鈕 */
  const goBack = () => {
    handleGoBack(goBackAndResetData, notification);
  };

  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    //! 新增頁面新增後，畫面要停留在新增頁，顯示新增的資料
    const msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
    console.log('onSave 資料:', data);
    const combineData = buildCombineData(data, initData, 'add', selectedRowId, []);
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
      //setSelectedRowId(tempData.findIndex(x => x.ROWSEQ == insertData.curRow.ROWSEQ));
      fetchSearchData();
    } catch (err) {
      if (err.error) {
        // 如果是主鍵值不可重覆的錯誤訊息
        Swal.fire({
          title: '操作失敗',
          text: err.message,
          icon: 'error',
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
        });
      } else {
        swalFailedMsg();
      }
    } finally {
      dispatch(setLoading(false));
    }
  };

  /* 修改資料 並呼叫edit API */
  const onEdit = async (data) => {
    const msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, []);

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
    // if (isAddMData) {
    //   reset({
    //     ...getValues(), // 保留原先的值
    //     editedMData: initMDataValue,
    //     editedDetail: [], // 初始化時默認空數組
    //   });
    // } else {
    //   //重設資料
    //   // console.log('watchData', watchData);
    //   reset({
    //     ...getValues(), // 保留原先的值
    //     editedMData: tempValue[selectedRowId],
    //     editedDetail: detail[0],
    //   });
    // }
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
        console.log('newEditMData', newEditMData);

        const { detail, editedMData, editedDetail, ...restValues } = getValues(); // 排除舊的 editedMData
        console.log('restValues', restValues);
        // reset({
        //   ...restValues, // 其他欄位
        //   detail: copyApiDetail, //API 取回的明細資料,以下覆蓋新值
        //   editedMData: newData, // 客戶編輯的M檔資料
        //   editedDetail: newEditMData, //  Tab 1 的客戶編輯明細資料
        // });
        setDatailValue(editedDetail);

        console.log('下一筆後', getValues());
        setValue('detail', copyApiDetail); // API 取回的明細資料
        setValue('editedMData', newData); // 客戶編輯的M檔資料
        setValue('editedDetail', newEditMData); // Tab 1 的客戶編輯明細資料

        setSelectedRowId(rowIndex === -1 ? tempValue.length - 1 : rowIndex);
        setActiveIndex(0);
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
      {/* <Button
        leftIcon={faTrashCan}
        label="刪除"
        className=" "
        onClick={handleSubmit((data) => onMultiDelete(data))}
      /> */}
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className="" onClick={openModal} />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">

    </div>
  );
  //#endregion

  const verify = () => {
    let editedMData = getValues('editedMData');
    if (editedMData.CO_FARMID === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.CO_CROPID === '') {
      return '作物別不可空白';
    }
    if (editedMData.CO_OPERATIONTYPEID === '') {
      return '帶入履歷工作類別不可空白';
    }
    if (editedMData.CO_OPERATIONID === '' && editedMData.CO_OPERATIONNAME === '') {
      return '自訂工作項目不可空白';
    }
    return '';
  };

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faListCheck} iconColor="text-green-600" />}>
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
              isDelete: true,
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
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              {/* 農場名稱 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="CO_FARMID"
                  label="農場名稱"
                  value={watch('editedMData.CO_FARMID')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                  required={true}
                >
                  <Controller
                    name="editedMData.CO_FARMID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id="CO_FARMID"
                          title="--請選擇--"
                          field={field}
                          data={farmColumns}
                          position="bottom-left"
                          className="w-full z-20"
                          addInputWithFilter={true}
                          handleParentChange={handleFarmChange}
                          disabled={isEdit}
                        />
                      </div>
                    )}
                  />
                </Label>
              </div>

              {/* 作物別 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="CO_CROPID"
                  label="作物別"
                  value={watch('editedMData.CO_CROPID')}
                  text="內容不可空白"
                  className="px-2 mr-10 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.CO_CROPID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id="CO_CROPID"
                          title="--請選擇--"
                          field={field}
                          data={cropColumns}
                          position="bottom-left"
                          className="w-full z-20"
                          addInputWithFilter={true}
                          value={field.value}
                          handleParentChange={handleCropChange}
                          disabled={isEdit}
                        />
                      </div>
                    )}
                  />
                </Label>
              </div>

              {/* 履歷工作類別 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="CO_OPERATIONTYPEID"
                  label="帶入履歷工作類別"
                  value={watch('editedMData.CO_OPERATIONTYPEID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.CO_OPERATIONTYPEID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id="CO_OPERATIONTYPEID"
                          title="--請選擇--"
                          field={field}
                          data={operationtypeidColumns}
                          position="bottom-left"
                          className="w-full z-20"
                          addInputWithFilter={true}
                          handleParentChange={handleOperationtypeChange}
                          disabled={isEdit}
                        />
                      </div>
                    )}
                  />
                </Label>
              </div>

              {/* 履歷工作項目 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="CO_OPERATIONID"
                  label="履歷工作項目"
                  value={watch('editedMData.CO_OPERATIONID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                >
                  <Controller
                    name="editedMData.CO_OPERATIONID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id="CO_OPERATIONID"
                          title="自定義工作項目"
                          field={field}
                          data={operationidColumns}
                          position="bottom-left"
                          className="w-full z-20"
                          addInputWithFilter={true}
                          handleParentChange={handleOperationChange}
                          disabled={isEdit}
                        />
                      </div>
                    )}
                  />
                </Label>
              </div>

              {/* 自訂工作項目 */}
              <div className="flex items-center space-x-1 lg:col-span-2">
                <Label
                  id="CO_OPERATIONNAME"
                  label="自訂工作項目"
                  value={watch('editedMData.CO_OPERATIONNAME')}
                  text="內容不可空白"
                  className="px-2 mr-12 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.CO_OPERATIONNAME"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="CO_OPERATIONNAME"
                          field={field}
                          type="text"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="自訂工作項目"
                        />
                        {field.value && (
                          <button
                            type="button"
                            onClick={() => field.onChange('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    )}
                  />
                </Label>
              </div>
            </div>

            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[25%]">
                <Label
                  id="CO_FERTYN"
                  label="肥料項目"
                  value={watch('editedMData.CO_FERTYN')}
                  text="內容不可空白"
                  className="justify-end col-span-2 px-2"
                >
                  <Controller
                    name={`editedMData.CO_FERTYN`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="CO_FERTYN"
                        field={field}
                        type="checkbox"
                        className="col-span-4 my-2"
                        placeholder="肥料項目"
                        disabled={is_Operation}
                      />
                    )}
                  />
                </Label>
              </div>
              <div className="flex w-[25%]">
                <Label
                  id="CO_PESTYN"
                  label="防治項目"
                  value={watch('editedMData.CO_PESTYN')}
                  text="內容不可空白"
                  className="justify-end col-span-2 px-2"
                >
                  <Controller
                    name={`editedMData.CO_PESTYN`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="CO_PESTYN"
                        field={field}
                        type="checkbox"
                        className="col-span-4 my-2"
                        placeholder="防治項目"
                        disabled={is_Operation}
                      />
                    )}
                  />
                </Label>
              </div>
              <div className="flex w-[25%]">
                <Label
                  id="CO_OTHERYN"
                  label="其他項目"
                  value={watch('editedMData.CO_OTHERYN')}
                  text="內容不可空白"
                  className="justify-end col-span-2 px-2"
                >
                  <Controller
                    name={`editedMData.CO_OTHERYN`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="CO_OTHERYN"
                        field={field}
                        type="checkbox"
                        className="col-span-4 my-2"
                        placeholder="其他項目"
                        disabled={is_Operation}
                      />
                    )}
                  />
                </Label>
              </div>
              <div className="flex w-[25%]">
                <Label
                  id="CO_ORGANICYN"
                  label="是否有機"
                  value={watch('editedMData.CO_ORGANICYN')}
                  text="內容不可空白"
                  className="justify-end col-span-2 px-2"
                >
                  <Controller
                    name={`editedMData.CO_ORGANICYN`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="CO_ORGANICYN"
                        field={field}
                        type="checkbox"
                        className="col-span-4 my-2"
                        placeholder="是否有機"
                        disabled={is_Operation}
                      />
                    )}
                  />
                </Label>
              </div>
            </div>
            {/* <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className="">
                <BTable
                  name="editedDetail"
                  columns={columns}
                  setColumns={setColumns}
                  emptyRow={getValues('emptyRow')[0]?.emptyRow}
                  methods={methods}
                  useFieldArrayMethods={detailDataHook}
                  currentPage={currentPageMap.detailCurrentPage}
                  itemsPerPage={itemsPerPageMap.detailItemsPerPage}
                  handlePageChange={(newPage, newItemsPerPage) =>
                    handlePageChange('detail', newPage, newItemsPerPage)
                  }
                  customButtons={customButtons}
                />
              </div>
            </div> */}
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
                  name={`searchTerm.CO_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CO_FARMID'
                      title='--請選擇--'
                      field={field}
                      data={farmColumns}
                      position='bottom-left'
                      className='w-full z-20'
                      addInputWithFilter={true}
                      handleParentChange={handleFarmChange}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'作物名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CO_CROPID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CO_CROPID'
                      title='--請選擇--'
                      field={field}
                      data={cropColumns}
                      position='bottom-left'
                      className='w-full z-20'
                      addInputWithFilter={true}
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
