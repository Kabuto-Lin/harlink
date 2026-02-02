// 程式名稱: 栽培曆維護
// 系統代號: AGC001F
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
import { fetchDataUpload } from '../../CustomHook/api';
import { DatePicker, TimePicker, DateRangePicker } from '../../components/Calendar';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    WSM_FARMID:'',
    WSM_CROPID:'',
    WSM_WORKSCHEDULENAME:'',
    WSM_MEMO:'',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '農場名稱', field: 'WSM_FARMNAME', width: 'min-w-[150px]' },
    { header: '作物名稱', field: 'WSM_CROPNAME', width: 'min-w-[150px]' },
    { header: '栽培曆名稱', field: 'WSM_WORKSCHEDULENAME', width: 'min-w-[150px]' },
  ];

  const progApi = 'AGC001F';
  const title = '栽培曆維護';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到
  const [datailValue, setDatailValue] = useState([]); // API拿回的，D檔資料
  const [detailData, setDetailData] = useState([]); // D檔拿來渲染畫面的data

  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [showPrintModal, setShowPrintModal] = useState(false); //是否顯示列印彈窗
  const [showManageModal, setshowManageModal] = useState(false); //是否顯示管理彈窗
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
  const [farmColumns, setFarmColumns] = useState([]); 
  const [cropColumns, setCropColumns] = useState([]); 
  const [operationtypeColumns, setOperationtypeColumns] = useState([]); 
  const [operationColumns, setOperationColumns] = useState([]); 
  const [growthperiodColumns, setGrowthperiodColumns] = useState([]); 
  const [farmId, setFarmId] = useState([]); 

  //畫面重整
  useEffect(() => {
    console.log(farmId);
  }, [farmId]);
  useEffect(() => {
    console.log(growthperiodColumns);
  }, [growthperiodColumns]);
  useEffect(() => {
    console.log(operationtypeColumns);
  }, [operationtypeColumns]);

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
        const response = await fetchDataUpload(formData);
        let newEditMData = getValues('editedDetail3');
        for (let k in newEditMData) {
          if (newEditMData[k].ROWSEQ_O === columnsIndex) {
            newEditMData[k].CBOI_PICTUREPATH = response[0];
          }
        }
        setValue('editedDetail3', newEditMData);

        console.log(newEditMData);

        setColumns3((prevColumns) =>
          prevColumns.map((col) =>
            col.field === 'CBOI_PICTUREPATH' ? { ...col } : col
          )
        );

        console.log("成功:", response);
      } catch (error) {
        console.error("錯誤:", error);
      }
  };

  const [columns, setColumns] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
  ]);
  const [columns2, setColumns2] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
  ]);
  const [columns3, setColumns3] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
  ]);
  
  const [calendarWidth, setCalendarWidth] = useState(0);
  const [rows, setRows] = useState([]);
  const [bars, setBars] = useState([]);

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
    // 搜尋條件初始值
    WSM_FARMID: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        WSM_FARMID:'',
        WSM_CROPID:'',
        WSM_WORKSCHEDULENAME:'',
        WSM_MEMO:'',
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      editedDetail2: [], // tab 2 的明細資料
      editedDetail3: [], // tab 3 的明細資料
      displayRow: {},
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
    name: 'editedDetail2',
  });
  const detailDataHook3 = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'editedDetail3',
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
          setFarmColumns(initData.opData['FARMID_DL']);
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
    rowData.WSM_FARMID = rowData.WSM_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    setFarmId(rowData.WSM_FARMID);
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.WSM_FARMID + `&CROP_ID=` + rowData.WSM_CROPID, 'GET');
    setInitData(initData);
    if (initData.opData['FARMID_DL']) {
      setFarmColumns(initData.opData['FARMID_DL']);
    }
    if (initData.opData['CROP_DL'] && initData.opData['CROP_DL'].length > 1) {
      setCropColumns(initData.opData['CROP_DL']);
    } else {
      Swal.fire({
        title: '該農場尚未設定常用作物/品種，無法使用栽培曆功能',
        icon: 'warning',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    }
    if (initData.opData['OPERATIONTYPEID_DL'] && initData.opData['OPERATIONTYPEID_DL'].length > 1) {
      setOperationtypeColumns(initData.opData['OPERATIONTYPEID_DL']);
    } else {
      Swal.fire({
        title: '該農場尚未設定常用作物工作，無法使用栽培曆功能',
        icon: 'warning',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    }
    if (initData.opData['GROWTHPERIOD_DL']) {
      setGrowthperiodColumns(initData.opData['GROWTHPERIOD_DL']);
      updTableSch(initData.opData['GROWTHPERIOD_DL']);
    }
    
    let updatedColumns = [...columns];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns(updatedColumns);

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

      
      const detailDataWithCheck = newEditedDetail[0].map((item) => ({
        ...item,
        isChecked: false,
      }));
      setDetailData(detailDataWithCheck);

      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: editedDetail, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: newEditedDetail[0], // Tab 1 的用戶編輯資料
        // editedDetail2: newEditedDetail[1], // Tab 2 的用戶編輯資料
        // editedDetail3: newEditedDetail[2], // Tab 3 的用戶編輯資料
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
    setFarmId(item.KEY);
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + item.KEY, 'GET');
    if (initData.opData['CROP_DL'] && initData.opData['CROP_DL'].length > 1) {
      setCropColumns(initData.opData['CROP_DL']);
    } else {
      Swal.fire({
        title: '該農場尚未設定常用作物/品種，無法使用栽培曆功能',
        icon: 'warning',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    }
  }

  const handleCropChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?CROP_ID=` + item.KEY + `&FARM_ID=` + farmId, 'GET');
    if (initData.opData['GROWTHPERIOD_DL']) {
      setGrowthperiodColumns(initData.opData['GROWTHPERIOD_DL']);
      updTableSch(initData.opData['GROWTHPERIOD_DL']);
    }
    if (initData.opData['OPERATIONTYPEID_DL'] && initData.opData['OPERATIONTYPEID_DL'].length > 1) {
      setOperationtypeColumns(initData.opData['OPERATIONTYPEID_DL']);
    } else {
      Swal.fire({
        title: '該農場尚未設定常用作物工作，無法使用栽培曆功能',
        icon: 'warning',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    }
  }

  const handleOperationtypeChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + farmId + `&OPERATIONTYPE_ID=` + item.KEY, 'GET');
    if (initData.opData['OPERATIONID_DL']) {
      setOperationColumns(initData.opData['OPERATIONID_DL']);
    }
  }

  //#region 栽培曆明細
  const updTableSch = (growthperiodColumns1) => {
      if (growthperiodColumns1) {
        //建構行事曆
        let updatedRows = Array.from({ length: growthperiodColumns1.length }, (_, i) => {
          const weekDay = growthperiodColumns1[i].DESC;
          return {
              weekDay,
              alt: i % 2 === 0 ? 'bg-gray-200' : '',
          };
        });
        setRows(updatedRows);
        console.log(updatedRows);
      } else {
        growthperiodColumns1 = growthperiodColumns;
      }

      if (!detailData || detailData.length === 0) {
          console.warn('No detailData available. Resetting calendar.');
          setCalendarWidth(0); // Reset layout
          //setRows([]); // Clear rows
          setBars([]); // Clear bars
          return;
      }

      const allWidth = growthperiodColumns1.length * 120 + 120;

      setCalendarWidth(allWidth);

      let updatedBars = detailData.flatMap((item) => {
          let startDay = 0;
          for (let k in growthperiodColumns1) {
            if (growthperiodColumns1[k].KEY === item.WSO_GROWTHPERIODID) {
              startDay = k;
            }
          }

          return Array.from({ length: 1 }, (_, i) => {
              const dayPosition = startDay + i;
              const leftMargin = (dayPosition) * 12;
              return {
                  id: `${item.ROWSEQ_O}-${i}`, // Unique ID for each occurrence
                  workName: item.WSO_OPERATIONNAME,
                  workNo: item.WSO_OPERATIONID,
                  workType: item.WSO_OPERATIONTYPEID,
                  leftMargin,
              };
          });
      });

      console.log('Updated bars:', updatedBars);
      setBars(updatedBars);
  };

  
  //畫面重整
  useEffect(() => {
      updTableSch(null);
  }, [detailData]);

  const handleManageClick = () => {
    console.log('detailData', detailData);
    console.log('displayRow', methods.getValues('displayRow'));

    const displayRow = methods.getValues('displayRow');

    if (!displayRow.WSO_GROWTHPERIODID) {
      Swal.fire({
          title: '請選擇生育期',
          icon: 'warning',
          timer: 2500,
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
      });
      return;
    }
    if (!displayRow.WSO_OPERATIONID) {
      Swal.fire({
          title: '請選擇工作',
          icon: 'warning',
          timer: 2500,
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
      });
      return;
    }
    for (let k in detailData) {
      if (detailData[k].WSO_OPERATIONTYPEID === displayRow.WSO_OPERATIONTYPEID
        && detailData[k].WSO_OPERATIONID === displayRow.WSO_OPERATIONID
        && detailData[k].WSO_GROWTHPERIODID === displayRow.WSO_GROWTHPERIODID
      ) {
        Swal.fire({
          title: '該生育期已有重複的工作',
          icon: 'warning',
          timer: 2500,
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }
    }

    // 取得最後一個具有 ROWSEQ_O 屬性的項目的 index
    const lastIndex = detailData.reduceRight((lastIdx, item, idx) => {
        if (typeof item.ROWSEQ_O === 'number' && !isNaN(item.ROWSEQ_O)) {
            return lastIdx === -1 ? idx : lastIdx;
        }
        return lastIdx;
    }, -1);

    const maxRowSeq = lastIndex !== -1 ? detailData[lastIndex].ROWSEQ_O : -1;

    let WSO_OPERATIONNAME = '';
    for (let k in operationColumns) {
      if (operationColumns[k].KEY === displayRow.WSO_OPERATIONID) {
        WSO_OPERATIONNAME = operationColumns[k].DESC;
      }
    }

    const newDetailRow = { ...initData.details[0].emptyRow };
    newDetailRow.WSO_OPERATIONTYPEID = displayRow.WSO_OPERATIONTYPEID;
    newDetailRow.WSO_OPERATIONID = displayRow.WSO_OPERATIONID;
    newDetailRow.WSO_GROWTHPERIODID = displayRow.WSO_GROWTHPERIODID;
    newDetailRow.WSO_OPERATIONNAME = WSO_OPERATIONNAME;
    newDetailRow.ROWSEQ_O = maxRowSeq + 1;

    console.log('newDetailRow', newDetailRow);

    setDetailData((prevData) => [...prevData, newDetailRow]);

    updTableSch(null);

    reset({
        ...methods.getValues(), // 保留原先的值
        displayRow: {},
    });

    setshowManageModal(false);
  };

  // 管理視窗
  const openManageModal = async (type) => {
      methods.setValue('displayRow.WSO_OPERATIONTYPEID', type);
      const CROP_ID = methods.getValues('editedMData.WSM_CROPID');
      if (!CROP_ID) {
          Swal.fire({
              title: '請選擇作物',
              icon: 'warning',
              timer: 2500,
              confirmButtonText: '確定',
              confirmButtonColor: '#3b82f6',
          });
          return;
      }
      if (operationtypeColumns.length !== 0) {
        const initData = await fetchData(`${progApi}/DL?FARM_ID=` + farmId + `&OPERATIONTYPE_ID=` + type, 'GET');
        if (initData.opData['OPERATIONID_DL']) {
          setOperationColumns(initData.opData['OPERATIONID_DL']);
          if (initData.opData['OPERATIONID_DL'].length === 0) {
            Swal.fire({
                title: '未設定工作',
                icon: 'warning',
                timer: 2500,
                confirmButtonText: '確定',
                confirmButtonColor: '#3b82f6',
            });
            return;
          }
        } else {
          Swal.fire({
            title: '未設定工作',
            icon: 'warning',
            timer: 2500,
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
        });
        return;
        }
      }

      setshowManageModal(true);
  };

  const openEditModal = (item) => {
      console.log('item', item);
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
              const seq = parseInt(item.id.split('-')[0], 10);
              if (isNaN(seq)) {
                  console.error('Invalid sequence ID:', item.id);
                  Swal.fire({
                      title: '錯誤',
                      text: '無法刪除資料，ID 格式無效',
                      icon: 'error',
                      confirmButtonText: '確定',
                  });
                  return;
              }
              const newDetailData = detailData.filter((i) => i.ROWSEQ_O !== seq);
              if (newDetailData.length === 0) {
                  setDetailData([]);
                  setRows([]);
                  setBars([]);
                  setCalendarWidth(0);
              } else {
                  setDetailData(newDetailData);
              }
          }
      });

      // const idx = item.id.split('-')[1];
  };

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
        editedDetail3: [], // 清除表單資料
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
    setDetailData([]);
    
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

  //#region edit Page function

  /* 返回按鈕 */
  const goBack = () => {
    handleGoBack(goBackAndResetData, notification);
  };

  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    //! 新增頁面新增後，畫面要停留在新增頁，顯示新增的資料
    data.editedDetail = detailData;
    const msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
    console.log('onSave 資料:', data);
    const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
    // const newDetailData2 = buildDetailData2(data, initData); 
    // const newDetailData3 = buildDetailData3(data, initData); 
    const combineData = buildCombineData(data, initData, 'add', selectedRowId, newDetailData);
    // combineData.details.push({
    //   id: '1',
    //   rows: newDetailData2
    // });
    // combineData.details.push({
    //   id: '2',
    //   rows: newDetailData3
    // });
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
    data.editedDetail = detailData;
    const oldDetailValue = methods.getValues('detail')[0];
    const oldDetailValue2 = methods.getValues('detail')[1];
    const oldDetailValue3 = methods.getValues('detail')[2];
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    // const newDetailData2 = buildDetailData2(data, initData, oldDetailValue2, true);
    // const newDetailData3 = buildDetailData3(data, initData, oldDetailValue3, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
    // combineData.details.push({
    //   id: '1',
    //   rows: newDetailData2
    // });s
    // combineData.details.push({
    //   id: '2',
    //   rows: newDetailData3
    // });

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
        console.log('newEditMData', newEditMData);
        console.log('newEditMData2', newEditMData2);
        console.log('newEditMData3', newEditMData3);

        const { detail, editedMData, editedDetail, ...restValues } = getValues(); // 排除舊的 editedMData
        console.log('restValues', restValues);
        setDatailValue(editedDetail);

        console.log('下一筆後', getValues());
        setValue('detail', copyApiDetail); // API 取回的明細資料
        setValue('editedMData', newData); // 客戶編輯的M檔資料
        setValue('editedDetail', newEditMData); // Tab 1 的客戶編輯明細資料
        setValue('editedDetail2', newEditMData2); // Tab 1 的客戶編輯明細資料
        setValue('editedDetail3', newEditMData3); // Tab 1 的客戶編輯明細資料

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
    if (editedMData.WSM_FARMID === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.WSM_CROPID === '') {
      return '作物名稱不可空白';
    }
    if (editedMData.WSM_WORKSCHEDULENAME === '') {
      return '栽培曆名稱不可空白';
    }
    return '';
  };
  
  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
         <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faCalendar} iconColor="text-blue-600" />}>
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
<div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4">
  {/* 農場名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="WSM_FARMID"
      label="農場名稱"
      value={watch('editedMData.WSM_FARMID')}
      text="內容不可空白"
      className="px-2 mr-8 flex-shrink-0"
      required={true}
    >
      <Controller
        name="editedMData.WSM_FARMID"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
              id="WSM_FARMID"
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

  {/* 作物名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="WSM_CROPID"
      label="作物名稱"
      value={watch('editedMData.WSM_CROPID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0"
      required={true}
    >
      <Controller
        name="editedMData.WSM_CROPID"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
              id="WSM_CROPID"
              title="--請選擇--"
              field={field}
              data={cropColumns}
              position="bottom-left"
              className="w-full z-20"
              addInputWithFilter={true}
              handleParentChange={handleCropChange}
              disabled={isEdit}
            />
          </div>
        )}
      />
    </Label>
  </div>

  {/* 栽培曆名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="WSM_WORKSCHEDULENAME"
      label="栽培曆名稱"
      value={watch('editedMData.WSM_WORKSCHEDULENAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0"
      required={true}
    >
      <Controller
        name="editedMData.WSM_WORKSCHEDULENAME"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
              id="WSM_WORKSCHEDULENAME"
              field={field}
              type="text"
              className="border p-2 pr-10 rounded-md w-full"
              placeholder="栽培曆名稱"
              disabled={isEdit}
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

  {/* 備註 */}
  <div className="flex items-center space-x-1">
    <Label
      id="WSM_MEMO"
      label="備註"
      value={watch('editedMData.WSM_MEMO')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[106px]"
    >
      <Controller
        name="editedMData.WSM_MEMO"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
              id="WSM_MEMO"
              field={field}
              type="text"
              className="border p-2 pr-10 rounded-md w-full"
              placeholder="備註"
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

            
            {/* <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <button
                onClick={handleTabsClick('1')}
                className={`${
                  tab === '1' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                } px-4 py-2 focus:outline-none`}
              >
                工作
              </button>
              <button
                onClick={handleTabsClick('2')}
                className={`${
                  tab === '2' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                } px-4 py-2 focus:outline-none`}
              >
                通知
              </button>
            </div> */}
            <div className="w-full p-2">
              {/* {tab === '1' && (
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
              )} */}
            </div>
            <div id='divCalendar' className='w-full h-[50vh] overflow-scroll p-2'>
                <div className='cycle border-b border-dashed border-black border border-gray-300 flex text-center items-center '>
                    <div className='th bg-teal-100 h-8 min-w-[100px]'></div>
                    {rows.map((row, index) => (
                        <div key={index} className={`${row.alt} min-w-[120px]`}>
                            {row.weekDay}
                        </div>
                    ))}
                </div>
                <br className='CLEAR' />

                <div className='content_m'>
                  {operationtypeColumns.map((column, colIndex) => (
                    <CalendarSection
                        title={column.DESC}
                        openModal={() => openManageModal(column.KEY)}
                        edit={openEditModal}
                        bars={bars}
                        type={column.KEY}
                        allWidth={calendarWidth}
                    />
                  ))}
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
                  name={`searchTerm.WSM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='WSM_FARMID'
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
                  name={`searchTerm.WSM_CROPID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='WSM_CROPID'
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
      {/* 管理視窗 */}
      <Modal
          show={showManageModal}
          setShow={setshowManageModal}
          title=''
          submit={handleManageClick}
      >
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'生育期'} className=" col-span-2 px-2">
                <Controller
                  name={`displayRow.WSO_GROWTHPERIODID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='WSO_GROWTHPERIODID'
                      title='--請選擇--'
                      field={field}
                      data={growthperiodColumns}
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
              <Label label={'工作'} className=" col-span-2 px-2">
                <Controller
                  name={`displayRow.WSO_OPERATIONID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='WSO_OPERATIONID'
                      title='--請選擇--'
                      field={field}
                      data={operationColumns}
                      position='bottom-left'
                      className='w-full z-20'
                      addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
      </Modal>
    </div>
  );
};
export default MD;
