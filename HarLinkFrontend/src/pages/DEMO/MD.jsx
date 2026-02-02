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
  getAccessToken,
  getMaxRowId,
  addCheckedProperty,
} from '../../CustomHook/func';
import BTable from '../../components/BTable';

const MD = () => {
  const initMDataValue = {
    COMM_NO: '',
    COMM_NA: '',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    {
      header: '功能',
      template: 'actions',
      width: 'min-w-[50px]',
      actions: ['onDelete', 'onCopy'],
      customActions: [
        {
          icon: faCopy,
          onClick: (row) => handleCopy(row),
          className:
            'bg-blue-500 hover:text-black w-6 h-6 rounded-full px-2 py-1 text-white text-xs',
        },
      ],
    },
    { header: 'NO', field: 'COMM_NO', width: 'w-[120px]' },
    { header: 'NA', field: 'COMM_NA', width: 'min-w-[180px]' },
    { header: '更新時間', field: 'UPD_DATE', width: 'min-w-[150px]' },
    { header: '建立時間', field: 'CRT_DATE', width: 'min-w-[150px]' },
    {
      header: '自定義',
      field: 'PARA_CHR3',
      width: 'w-[200px]',
      template: 'custom',
      customRender: (row) => <div className="my-2 text-center">自定義欄位</div>,
    }, // 自定義渲染邏輯
  ];
  const detailColumns = [
    { header: 'checkbox', template: 'checkbox' },
    {
      header: '功能',
      template: 'actions',
      width: 'min-w-[50px]',
      actions: ['onDelete'],
    },
    {
      header: '代碼NO',
      field: 'CODE_NO',
      template: 'input',
      width: 'min-w-[150px]',
    },
    {
      header: '代碼名稱',
      field: 'CODE_TXT',
      template: 'input',
      width: 'min-w-[150px]',
    },
    {
      header: 'PARA_CHR1',
      field: 'PARA_CHR1',
      template: 'money',
      width: 'w-[150px]',
    },
    {
      header: 'PARA_CHR2',
      field: 'PARA_CHR2',
      template: 'dropDown',
      width: 'min-w-[150px]',
    },
    {
      header: '加解密測試',
      field: 'CODE_TXT_EN_NAME',
      template: 'input',
      width: 'min-w-[200px]',
    },
  ];

  const progApi = 'apiSYSCOMMI';
  const title = 'RHF新版MD檔';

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
      header: '代碼NO',
      field: 'CODE_NO',
      template: 'input',
      width: 'min-w-[150px]',
    },
    {
      header: '代碼名稱',
      field: 'CODE_TXT',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: 'PARA_CHR1',
      field: 'PARA_CHR1',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'COMSYS_ID', //要綁定的下拉後端資料opdata
    },
    {
      header: 'PARA_CHR2',
      field: 'PARA_CHR2',
      template: 'select',
      width: 'min-w-[150px]',
      options: [
        { KEY: 'A', DESC: '選項A' },
        { KEY: 'B', DESC: '選項B' },
        { KEY: 'c', DESC: '選項c' },
        { KEY: 'B', DESC: '選項B' },
        { KEY: 'A', DESC: '選項A' },
        { KEY: 'B', DESC: '選項B' },
        { KEY: 'A', DESC: '選項A' },
        { KEY: 'B', DESC: '選項B' },
      ],
    },
    {
      header: '加解密測試',
      field: 'CODE_TXT_EN_NAME',
      template: 'input',
      width: 'min-w-[200px]',
    },
  ]);

  const customButtons = [
    {
      key: 'copy',
      label: '自訂按鈕',
      leftIcon: 'faCopy',
      className: '',
      onClick: (rowData) => {
        console.log('複製', rowData);
      },
    },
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
    // 搜尋條件初始值
    COMM_NO: '',
    COMM_NA: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        COMM_NO: '',
        COMM_NA: '',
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

      const searchData = await fetchData(`${progApi}/Search`, 'POST', data);
      setSearchData(searchData);

      let newData = addCheckedProperty(searchData.masterData);
      console.log('fetchSearchData', newData);

      setTempValue(newData); //設定M檔資料
      methods.setValue('masterData', newData);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };

  useEffect(() => {
    // 取dropDown data
    const fetchInitData = async () => {
      try {
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);
        const updatedColumns = [...columns];
        //debugger
        // updatedColumns.find((obj) => obj.field === 'PARA_CHR1').options =
        //   initData.opData['COMSYS_ID'] ?? [];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        });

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
      }
    };

    fetchInitData();
  }, []);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    console.log('rowData>>', rowData);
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
      // console.log('API DATA', newEditedDetail[0]);

      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: editedDetail, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: newEditedDetail[0], // Tab 1 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  //#endregion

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

    console.log('onSave 資料:', data);
    const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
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
    const oldDetailValue = methods.getValues('detail')[0];
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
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

  /* 新增new detail data */
  const onAddNewDetail = (data, append) => {
    // console.log('已選擇', masterData[selectedRowId]);
    const currentData = getValues('detail')[activeIndex];
    console.log('明細資料', data);

    let maxRowSeq = 0;
    const emptyRowData = initData.details[0].emptyRow;

    append({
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
      <Button
        leftIcon={faFileCsv}
        label="列印"
        className=""
        onClick={() => setShowPrintModal(true)}
      />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      <Button leftIcon={faCode} label="測試" onClick={mDataTest} />
    </div>
  );
  //#endregion

  return (
    <>
      {!changePage && tempValue && (
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} />}>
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
        </MainPage>
      )}
      {changePage && (
        <div className="w-full">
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
            <div className="flex justify-center">
              <div className="w-full max-w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto space-y-4">
                <div className="flex flex-col lg:flex-row">
                  <div className="flex gap-2 px-2">
                    <Button leftIcon={faCode} label="測試" onClick={mDataTest} />
                    <Button leftIcon={faCode} label="還原" onClick={() => reset()} />
                  </div>
                </div>
                <div className="w-full flex flex-col lg:flex-row gap-2">
                  <div className="flex w-full lg:w-1/2">
                    <Label
                      id="COMM_NO"
                      label="COMM_NO"
                      value={watch('editedMData.COMM_NO')}
                      text="內容不可空白"
                      className="px-2 w-1/2"
                      required={true}
                    >
                      <Controller
                        name={`editedMData.COMM_NO`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="COMM_NO"
                            field={field}
                            type="text"
                            className="col-span-4"
                            placeholder="COMM_NO"
                          />
                        )}
                      />
                    </Label>
                  </div>
                  <div className="flex">
                    <Label
                      id="COMM_NA"
                      label="COMM_NA"
                      value={watch('editedMData.COMM_NA')}
                      text="內容不可空白"
                      className="justify-end col-span-2 px-2"
                      required={true}
                    >
                      <Controller
                        name={`editedMData.COMM_NA`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="COMM_NA"
                            field={field}
                            type="text"
                            className="col-span-4"
                            placeholder="COMM_NA"
                          />
                        )}
                      />
                    </Label>
                  </div>
                  {/* <div className="flex">
                  <Label
                    id="dateTime"
                    label="生效日期"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.dateTime`}
                      control={control}
                      render={({ field: { onChange, onBlur, value, ref } }) => (
                        <DatePicker
                          className=" border-2 px-2 py-1 rounded "
                          selected={value} // 日期值
                          onChange={(date) => onChange(format(date, "yyyy-MM-dd'T'HH:mm:ss"))} // 轉換為字串
                          onBlur={onBlur} // 失焦處理
                          timeInputLabel="Time:"
                          dateFormat="yyyy/MM/dd HH:mm:ss " // 日期格式
                          placeholderText="請輸入日期 (YYYY-MM-DD)"
                          showTimeInput // 顯示時間選擇
                          ref={ref}
                        />
                      )}
                    />
                  </Label>
                </div> */}
                </div>
                <div className="flex flex-col lg:flex-row gap-5 w-full">
                  <div className="flex w-full lg:w-1/2">
                    <Label
                      id="TESTDROPDOWN"
                      label="TESTDROPDOWN"
                      value={watch('editedMData.TESTDROPDOWN')}
                      text="內容不可空白"
                      className="px-2 w-1/2"
                      required={true}
                    >
                      <Controller
                        name={`editedMData.TESTDROPDOWN`}
                        control={control}
                        render={({ field }) => (
                          <Dropdown
                            id="CROP_ID"
                            title="--請選擇--"
                            field={field}
                            data={initData.opData['COMSYS_ID']}
                            position="bottom-left"
                            //onSelect={CHG_CROP_ID_DL}
                            className="leading-3 w-full"
                            disabled={false}
                          />
                        )}
                      />
                    </Label>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className="">
                <BTable
                  name="editedDetail"
                  columns={columns}
                  setColumns={setColumns}
                  emptyRow={getValues('emptyRow')[0]?.emptyRow}
                  methods={methods}
                  useFieldArrayMethods={detailDataHook} //React Hook Form useFieldArray methods
                  currentPage={currentPageMap.detailCurrentPage}
                  // setCurrentPage={(page) => setCurrentPage('editedDetail', page)}
                  itemsPerPage={itemsPerPageMap.detailItemsPerPage}
                  handlePageChange={(newPage, newItemsPerPage) =>
                    handlePageChange('detail', newPage, newItemsPerPage)
                  }
                  customButtons={customButtons}
                  // onAddRow={handleAddRow}
                  // onDeleteRows={handleDeleteRows}
                  // onRowDelete={handleRowDelete}
                />
                {/* <Tab activeIndex={activeIndex} setActiveIndex={setActiveIndex}> */}
                {/* <TabContent title="Tab 1"> */}
                {/* <Table
                  tableName="editedDetail"
                  columns={detailColumns}
                  data={watch('editedDetail')}
                  dropDownValue={dropDownValue}
                  methods={methods}
                  useFieldArrayMethods={detailDataHook} //React Hook Form useFieldArray methods
                  handleAddDetail={onAddNewDetail}
                  currentPage={currentPageMap.detailCurrentPage}
                  setCurrentPage={(page) => setCurrentPage('editedDetail', page)}
                  itemsPerPage={itemsPerPageMap.detailItemsPerPage}
                  handlePageChange={(newPage, newItemsPerPage) =>
                    handlePageChange('detail', newPage, newItemsPerPage)
                  }
                /> */}
                {/* </TabContent> */}
                {/* </Tab> */}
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
              <Label label={'COMM_NO'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.COMM_NO`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="text"
                      className="col-span-4"
                      placeholder=""
                      field={field}
                      value={field.value}
                    />
                  )}
                />
              </Label>
            </div>
            <div className="flex py-3">
              <Label label={'COMM_NA'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.COMM_NA`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="text"
                      className="col-span-4"
                      placeholder=""
                      field={field}
                      value={field.value}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
        </Search>
      )}

      {showPrintModal && (
        <Modal
          show={showPrintModal}
          setShow={setShowPrintModal}
          title="請選擇列印種類"
          footer="false"
        >
          <div className="flex gap-2">
            {/* 看API要甚麼搜尋條件 */}
            {/*  printType: { PREVIEW: 0, PDF: 1, XLS: 2, ODS: 3, DOC: 4, ODT: 5 }, */}
            {renderPrintButtons([0, 1, 2, 3, 4, 5], printEvent)}
          </div>
        </Modal>
      )}
    </>
  );
};
export default MD;
