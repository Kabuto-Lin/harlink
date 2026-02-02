// 程式名稱: 專家診斷
// 系統代號: AGI002F
// 作    者: SHENG LUN
// 異動記錄:
// Date         PG          Memo
// ----------   ----------  -------------------------

import {
  globalFilter,
  isEmptyObject,
  filterBeCheckedData,
  buildCombineData,
  buildDetailData,
  buildDetailData2,
  buildDetailData3,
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
import { fetchDataUpload2 } from '../../CustomHook/api';
import { DatePicker, TimePicker, DateRangePicker } from '../../components/Calendar';
import { faUserTie } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    DGM_PLANNAME: '',
    DGM_FARMID: '',
    DGM_PLANGROUP: '',
    DGM_TIMES: '',
    DGM_ISALERT: '',
    DGM_ALERTDATE: '',
    DGM_SEEDROOM: '',
    DGM_ISSEND: '',
    DGM_PREFLYDATE: '',
    DGM_FLYDATE: '',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '記錄農場', field: 'DGM_FARMNAME', width: 'min-w-[150px]' },
    { header: '記錄田區', field: 'DGM_LANDNAME', width: 'min-w-[150px]' },
    { header: '記錄時間', field: 'DGM_RECORDDATE', width: 'min-w-[150px]' },
    { header: '發生日期', field: 'DGM_OCCURDATE', width: 'min-w-[150px]' },
    { header: '農友問題', field: 'DGM_RECORDQUESTION', width: 'min-w-[150px]' },
    { header: '診斷內容', field: 'DGM_DIAGMSG', width: 'min-w-[150px]' },
    {
      header: '病/蟲害',
      field: 'DGM_DISEASETYPE',
      width: 'min-w-[80px]',
      template: 'custom',
      customRender: (row) => (<div className="text-center">{row['DGM_DISEASETYPE'] === '0' ? '蟲害' : '病害'}</div>),
    },
    { header: '診斷日期', field: 'DGM_DIAGDATE', width: 'min-w-[150px]' },
  ];

  const progApi = 'AGI002F';
  const title = '專家診斷';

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
    detail2CurrentPage: 1,
    detail3CurrentPage: 1,
  });
  const [itemsPerPageMap, setItemsPerPageMap] = useState({
    masterItemsPerPage: 10, // 預設表格每頁顯示筆數
    detailItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail2ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail3ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
  });
  const [activeIndex, setActiveIndex] = useState(0); //Tab切換的index
  const [columnsIndex, setColumnsIndex] = useState(0);
  const [farmDL, setFarmDL] = useState([]);
  const [isalertDL, setIsalertDL] = useState([]);
  const [landDL, setLandDL] = useState([]);
  const [famerDL, setFamerDL] = useState([]);

  const [tab, setTab] = useState('1');
  const handleTabsClick = (tabId) => {
    setTab(tabId);
  };

  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      uploadFile(file);
    }
  };

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append("files", file);

    try {
      const response = await fetchDataUpload2(`${progApi}/UploadFile`, formData);
      let newEditMData = getValues('editedDetail2');
      for (let k in newEditMData) {
        if (newEditMData[k].ROWSEQ_O === columnsIndex) {
          newEditMData[k].DGD2_IMGPATH = response[0];
        }
      }
      setValue('editedDetail2', newEditMData);

      setColumns((prevColumns) =>
        prevColumns.map((col) =>
          col.field === 'DGD2_IMGPATH' ? { ...col } : col
        )
      );

      console.log("成功:", response);
    } catch (error) {
      console.error("錯誤:", error);
    }
  };

  //診斷用藥
  const [columns, setColumns] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
    {
      header: '功能',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete'],
      customActions: [
      ],
    },
    {
      header: '農藥名稱',
      field: 'DGDN_MEDICINENAME',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '農藥普通名',
      field: 'DGDN_MEDICINESINON',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '用藥指示',
      field: 'DGDN_INSTRUCTIONS',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '描述',
      field: 'DGDN_DESCRIPTION',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '防治病蟲害',
      field: 'DGDN_PESTNAME',
      template: 'input',
      width: 'min-w-[120px]',
    },
  ]);

  const [columns2, setColumns2] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
    {
      header: '功能',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete'],
      customActions: [
        {
          icon: faUpload,
          onClick: (row) => {
            console.log('row:', row);
            setColumnsIndex(row.ROWSEQ_O);
            fileInputRef.current.click();
          },
          className:
            'bg-blue-500 hover:text-black w-6 h-6 rounded-full px-2 py-1 text-white text-xs',
        },
      ],
    },
    {
      header: '圖片',
      field: 'DGD2_IMGPATH',
      width: 'min-w-[200px]',
      template: 'custom',
      customRender: (row, rowIndex) => (
        <div>
          {row['DGD2_IMGPATH'] && (
            <img
              src={import.meta.env.VITE_BASEURL + 'img/AGI002F/' + row['DGD2_IMGPATH']}
              alt={row['DGD2_IMGPATH']}
              style={{ width: '200px', marginRight: '10px' }}
            />
          )}
        </div>
      ),
    },
  ]);

  const customButtons = [
    {
      key: 'alert',
      label: '發送警訊',
      leftIcon: '',
      className: '',
      onClick: (rowData) => {
        console.log(rowData);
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
    DGM_FARMID: '',
    DGM_PREFLYDATES: null,
    DGM_PREFLYDATEE: null,
    DGM_FLYDATES: null,
    DGM_FLYDATEE: null,
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        DGM_PLANNAME: '',
        DGM_FARMID: '',
        DGM_PLANGROUP: '',
        DGM_TIMES: '',
        DGM_ISALERT: '',
        DGM_ALERTDATE: '',
        DGM_SEEDROOM: '',
        DGM_ISSEND: '',
        DGM_PREFLYDATE: '',
        DGM_FLYDATE: '',
        DGM_RECORDDATE: '',
      DGM_OCCURDATE: '',
      DGM_DIAGDATE: '',
      DGM_DIAGMSG : '',
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      editedDetail2: [], // Tab 2 的用戶編輯資料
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

  //  const { fields, append, remove } = useFieldArray();
  const detailDataHook = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'editedDetail',
  });
  const detailDataHook2 = useFieldArray({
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

        if (initData.opData['FARMID_DL']) {
          setFarmDL(initData.opData['FARMID_DL']);
        }
        if (initData.opData['ISALERT_DL']) {
          setIsalertDL(initData.opData['ISALERT_DL']);
        }

        let updatedColumns = [...columns];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        });

        setColumns(updatedColumns);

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
    rowData.DGM_FARMID = rowData.DGM_FARMID.toString();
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

      const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.DGM_FARMID, 'GET');
      let updatedColumns = [...columns];
      // 根據optionsName動態地把選項設置到options中
      updatedColumns.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      });
      setColumns(updatedColumns);

      if (initData.opData['FARMLAND_DL']) {
        setLandDL(initData.opData['FARMLAND_DL']);
      }

      let updatedColumns2 = [...columns2];

      // 根據optionsName動態地把選項設置到options中
      updatedColumns2.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      });

      setColumns2(updatedColumns2);

      if (newEditMData.DGM_RECORDDATE) {
        const date = new Date(newEditMData.DGM_RECORDDATE);
        newEditMData.DGM_RECORDDATE = toDateString(date);
      }

      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: editedDetail, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: newEditedDetail[0], // Tab 1 的用戶編輯資料
        editedDetail2: newEditedDetail[1], // Tab 2 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  //#endregion

  const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  }

  const handleFarmChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + item.KEY, 'GET');

    if (initData.opData['FARMLAND_DL']) {
      setLandDL(initData.opData['FARMLAND_DL']);
    }

    if (initData.opData['FAMER_DL']) {
      setFamerDL(initData.opData['FAMER_DL']);
    }

    let updatedColumns = [...columns];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    });
    setColumns(updatedColumns);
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
        editedDetail2: [], // 清除表單資料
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

    // const currentEmptyRow = getValues('emptyRow');
    // setValue('emptyRow', currentEmptyRow); 
    // setIsPest(true);
    reset({
      ...getValues(),
      editedMData: initMDataValue,
      editedDetail: [], // 初始化時默認空數組
      editedDetail2: [], // 初始化時默認空數組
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
    const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
    const newDetailData2 = buildDetailData2(data, initData);
    const combineData = buildCombineData(data, initData, 'add', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: newDetailData2
    });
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
    const oldDetailValue = methods.getValues('detail')[0];
    const oldDetailValue2 = methods.getValues('detail')[1];
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    const newDetailData2 = buildDetailData2(data, initData, oldDetailValue2, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: newDetailData2
    });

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
        const newEditMData2 = copyApiDetail[1].length > 0 ? copyApiDetail[1] : [];
        const newEditMData3 = copyApiDetail[2].length > 0 ? copyApiDetail[2] : [];

        const { detail, editedMData, editedDetail, ...restValues } = getValues(); // 排除舊的 editedMData
        console.log('restValues', restValues);
        setDatailValue(editedDetail);

        console.log('下一筆後', getValues());
        setValue('detail', copyApiDetail); // API 取回的明細資料
        setValue('editedMData', newData); // 客戶編輯的M檔資料
        setValue('editedDetail', newEditMData); // Tab 1 的客戶編輯明細資料
        setValue('editedDetail2', newEditMData2); // Tab 1 的客戶編輯明細資料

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
      <Button
        leftIcon={faTrashCan}
        label="刪除"
        className=" "
        onClick={handleSubmit((data) => onMultiDelete(data))}
      />
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className="" onClick={openModal} />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Button leftIcon={faCode} label="測試" onClick={mDataTest} /> */}
    </div>
  );
  //#endregion

  const verify = () => {
    let editedMData = getValues('editedMData');
    if (editedMData.DGM_FARMID === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.DGM_LANDID === '') {
      return '農地名稱不可空白';
    }
    return '';
  };

  return (
    <div className="relative flex justify-end">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: "none" }}
      />
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faUserTie} iconColor="text-blue-600" />}>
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
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_FARMID"
                  label="農場名稱"
                  value={watch('editedMData.DGM_FARMID')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.DGM_FARMID`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id='DGM_FARMID'
                          title='--請選擇--'
                          field={field}
                          data={farmDL}
                          position='bottom-left'
                          className='w-full z-20'
                          addInputWithFilter={true}
                          handleParentChange={handleFarmChange}
                          disabled={isEdit}
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_LANDID"
                  label="農地名稱"
                  value={watch('editedMData.DGM_LANDID')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.DGM_LANDID`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id='DGM_LANDID'
                          title='--請選擇--'
                          field={field}
                          data={landDL}
                          position='bottom-left'
                          className='w-full z-20'
                          addInputWithFilter={true}
                          disabled={isEdit}
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_RECORDUSERNO"
                  label="記錄使用者"
                  value={watch('editedMData.DGM_RECORDUSERNO')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.DGM_RECORDUSERNO`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id='DGM_RECORDUSERNO'
                          title='--請選擇--'
                          field={field}
                          data={famerDL}
                          position='bottom-left'
                          className='w-full z-20'
                          addInputWithFilter={true}
                          disabled={isEdit}
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_RECORDDATE"
                  label="紀錄日期"
                  value={watch('editedMData.DGM_RECORDDATE')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                >
                  <Controller
                    name={`editedMData.DGM_RECORDDATE`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <DatePicker
                          field={field}
                          value={field.value}
                          setValue={() => { }}
                          onChange={(date) => field.onChange(date)}
                          className="col-span-4"
                          placeholder="請選擇日期"
                          disabled={isEdit}
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_OCCURDATE"
                  label="發生日期"
                  value={watch('editedMData.DGM_OCCURDATE')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                >
                  <Controller
                    name={`editedMData.DGM_OCCURDATE`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <DatePicker
                          field={field}
                          type="date"
                          value={field.value}
                          setValue={() => { }}
                          onChange={(date) => field.onChange(date)}
                          className="col-span-4"
                          placeholder="請選擇日期"
                          disabled={isEdit}
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_RECORDQUESTION"
                  label="農友問題"
                  value={watch('editedMData.DGM_RECORDQUESTION')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                >
                  <Controller
                    name={`editedMData.DGM_RECORDQUESTION`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="DGM_RECORDQUESTION"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="農友問題"
                          disabled={isEdit}
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_DIAGMSG"
                  label="診斷內容"
                  value={watch('editedMData.DGM_DIAGMSG')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                >
                  <Controller
                    name={`editedMData.DGM_DIAGMSG`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="DGM_DIAGMSG"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="診斷內容"
                        />
                      </div>

                    )}
                  />
                </Label>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_DISEASETYPE"
                  label="病/蟲害"
                  value={watch('editedMData.DGM_DISEASETYPE')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                >
                  <Controller
                    name={`editedMData.DGM_DISEASETYPE`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='DGM_DISEASETYPE'
                        title='--請選擇--'
                        field={field}
                        data={[
                          { KEY: '0', DESC: '蟲害' },
                          { KEY: '1', DESC: '病害' },
                          { KEY: '2', DESC: '生理障礙' },
                          { KEY: '3', DESC: '其他' }
                        ]}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="DGM_DIAGDATE"
                  label="診斷日期"
                  value={watch('editedMData.DGM_DIAGDATE')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0 min-w-[160px]"
                >
                  <Controller
                    name={`editedMData.DGM_DIAGDATE`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <DatePicker
                        field={field}
                        value={field.value}
                        setValue={() => { }}
                        onChange={(date) => field.onChange(date)}
                        className="col-span-4"
                        placeholder="請選擇日期"
                        disabled={isEdit}
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
            </div>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <button
                // onClick={handleTabsClick('1')} 20251124 KUN 修正onClick錯誤寫法
                onClick={() => handleTabsClick('1')}
                className={`${tab === '1' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                  } px-4 py-2 focus:outline-none`}
              >
                診斷用藥
              </button>
              <button
                // onClick={handleTabsClick('2')} 20251124 KUN 修正onClick錯誤寫法
                onClick={() => handleTabsClick('2')}
                className={`${tab === '2' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                  } px-4 py-2 focus:outline-none`}
              >
                照片
              </button>
            </div>
            <div className="w-full border p-2">
              {tab === '1' && (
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
              )}
              {tab === '2' && (
                <div className="">
                  <BTable
                    name="editedDetail2"
                    columns={columns2}
                    setColumns={setColumns2}
                    emptyRow={getValues('emptyRow')[1]?.emptyRow}
                    methods={methods}
                    useFieldArrayMethods={detailDataHook2}
                    currentPage={currentPageMap.detail2CurrentPage}
                    itemsPerPage={itemsPerPageMap.detail2ItemsPerPage}
                    handlePageChange={(newPage, newItemsPerPage) =>
                      handlePageChange('detail2', newPage, newItemsPerPage)
                    }
                    customButtons={customButtons}
                  />
                </div>
              )}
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
                  name={`searchTerm.DGM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='DGM_FARMID'
                      title='--請選擇--'
                      field={field}
                      data={farmDL}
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
              <Label label={'農地名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.DGM_LANDID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='DGM_LANDID'
                      title='--請選擇--'
                      field={field}
                      data={landDL}
                      position='bottom-left'
                      className='w-full z-20'
                      addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'發生日期區間'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.DGM_RECORDDATES`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="DGM_RECORDDATES"
                      field={field}
                      type="date"
                      className="col-span-4"
                      placeholder="發生日期"
                    />
                  )}
                />
                <Controller
                  name={`searchTerm.DGM_RECORDDATEE`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="DGM_RECORDDATEE"
                      field={field}
                      type="date"
                      className="col-span-4"
                      placeholder="發生日期"
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'上傳日期區間'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.DGM_OCCURDATES`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="DGM_OCCURDATES"
                      field={field}
                      type="date"
                      className="col-span-4"
                      placeholder="上傳日期"
                    />
                  )}
                />
                <Controller
                  name={`searchTerm.DGM_OCCURDATEE`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="DGM_OCCURDATEE"
                      field={field}
                      type="date"
                      className="col-span-4"
                      placeholder="上傳日期"
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'是否預警'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.DGM_RESPONSEYN`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='DGM_RESPONSEYN'
                      title='--請選擇--'
                      field={field}
                      data={isalertDL}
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
