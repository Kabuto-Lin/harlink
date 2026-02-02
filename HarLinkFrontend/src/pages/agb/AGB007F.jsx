// 程式名稱: 處方籤維護
// 系統代號: AGB007F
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
import { faBook } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    CPM_FARMID: '',
    CPM_CROPID: '',
    CPM_PRESCRIPTIONNAME: '',
    CPM_PRESCRIPTIONTYPE: '',
    CPM_MEMO:''
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '農場名稱', field: 'CPM_FARMNAME', width: 'min-w-[150px]' },
    { header: '作物名稱', field: 'CPM_CROPNAME', width: 'min-w-[150px]' },
    {
      header: '處方籤類別',
      field: 'CPM_PRESCRIPTIONTYPE',
      width: 'min-w-[150px]',
      template: 'custom',
      customRender: (row) => (<div className="text-center">{row['CPM_PRESCRIPTIONTYPE']==='1'?'農藥':'肥料'}</div>),
    },
    { header: '處方籤名稱', field: 'CPM_PRESCRIPTIONNAME', width: 'min-w-[150px]' },
  ];
  const agkaphiainsectColumns = [
    { header: '混合註記', field: 'AR_TAB205', width: 'w-[80px]' },
    { header: '防治對象', field: 'AI_TAB404', width: 'min-w-[80px]' },
    { header: '用藥公升', field: 'AR_TAB208', width: 'min-w-[80px]' },
    { header: '稀釋倍數', field: 'AR_TAB209', width: 'min-w-[80px]' },
    { header: '使用時期', field: 'AR_TAB210', width: 'min-w-[80px]' },
    { header: '施藥間隔', field: 'AR_TAB211', width: 'min-w-[80px]' },
    { header: '施藥次數', field: 'AR_TAB212', width: 'min-w-[80px]' },
    { header: '安全採收期', field: 'AR_TAB213', width: 'min-w-[80px]' },
    { header: '注意事項', field: 'AR_TAB220', width: 'min-w-[80px]' },
    { header: '施藥方法', field: 'AR_TAB217', width: 'min-w-[80px]' },
  ];

  const progApi = 'AGB007F';
  const title = '處方籤維護';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到
  const [datailValue, setDatailValue] = useState([]); // API拿回的，D檔資料

  const [AL_TAB109, setAL_TAB109] = useState('');
  const [agkaphiainsectName, setAgkaphiainsectName] = useState('');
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
    agkaphiainsectCurrentPage: 1,
  });
  const [itemsPerPageMap, setItemsPerPageMap] = useState({
    masterItemsPerPage: 10, // 預設表格每頁顯示筆數
    detailItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail2ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail3ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    agkaphiainsectItemsPerPage: 10, // 預設明細表格每頁顯示筆數
  });
  const [activeIndex, setActiveIndex] = useState(0); //Tab切換的index
  const [columnsIndex, setColumnsIndex] = useState(0);
  const [farmDL, setFarmDL] = useState([]); 
  const [weightUnitDL, setWeightUnitDL] = useState([]); 
  const [prescriptiontypeDL, setPrescriptiontypeDL] = useState([]); 
  const [pesttypeDL, setPesttypeDL] = useState([]); 
  const [pestDL, setPestDL] = useState([]); 
  const [brandDL, setBrandDL] = useState([]); 
  const [cropDL, setCropDL] = useState([]); 

  const [FARM_ID, setFARM_ID] = useState('0'); 
  const [CROP_ID, setCROP_ID] = useState('0'); 

  useEffect(() => {
    console.log("FARM_ID:", FARM_ID);
  }, [FARM_ID]);
  useEffect(() => {
    console.log("CROP_ID:", CROP_ID);
  }, [CROP_ID]);

  const [tab, setTab] = useState('1');
  const [isPest, setIsPest] = useState(false);
  const handleTabsClick = (tabId) => {
    setTab(tabId);
  };


  const handlePestChange = async (item) => {
    let editedMData = getValues('editedMData');
    let editedDetail = getValues('editedDetail');
    let PEST_NO = '';
      console.log('item', item);
      console.log('handlePestChange', editedDetail);
    for (let k in editedDetail) {
      if (editedDetail[k].CPD_PESTNO) {
        if (PEST_NO === '') {
          PEST_NO = editedDetail[k].CPD_PESTNO;
        } else {
          PEST_NO = PEST_NO + '_' + editedDetail[k].CPD_PESTNO;
        }
      }
      if (editedDetail[k].CPD_PESTNO.toString() === item.KEY.toString()) {
        editedDetail[k].CPD_ACTUALDOSAGE = item.PM_DOSAGE;
        editedDetail[k].CPD_WEIGHTUNIT = item.PM_UNIT;
      }
    }
    setValue('editedDetail', editedDetail);
    // const initData = await fetchData(`${progApi}/DL?CROP_ID=` + editedMData.CPM_CROPID + `&PEST_NO=` + PEST_NO, 'GET');

    // let updatedColumns2 = [...columns2];
    // // 根據optionsName動態地把選項設置到options中
    // updatedColumns2.forEach((col) => {
    //   if (col.optionsName && initData.opData[col.optionsName]) {
    //     col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
    //   }
    // }); 
    // setColumns2(updatedColumns2);
  }

  // 農藥
  const [pestColumns, setPestColumns] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
    {
      header: '功能',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete', 'onCopy'],
    },
    {
      header: '農藥名稱',
      field: 'CPD_PESTNO',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'PEST_DL', 
      handleParentChange: handlePestChange
    },
    // {
    //   header: '劑型',
    //   field: 'CPD_ACTUALDOSAGE',
    //   template: 'input',
    //   width: 'min-w-[200px]',
    // },
    // {
    //   header: '含量內容',
    //   field: 'CPD_ACTUALDOSAGE',
    //   template: 'input',
    //   width: 'min-w-[200px]',
    // },
    // {
    //   header: '產品名',
    //   field: 'CPD_ACTUALDOSAGE',
    //   template: 'input',
    //   width: 'min-w-[200px]',
    // },
    {
      header: '公頃用藥量',
      field: 'CPD_ACTUALDOSAGE',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: '用量單位',
      field: 'CPD_WEIGHTUNIT',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'WEIGHT_UNIT_DL', 
    },
    {
      header: '防檢局用藥建議',
      field: '',
      width: 'min-w-[150px]',
      template: 'custom',
      customRender: (row) => (
        <div className="flex justify-center items-center gap-2">
          <button
            className={`flex bg-primary text-white justify-center items-center w-auto h-auto rounded-md px-2 py-1`}
            onClick={(event) => {openAgkaphiainsectModal(row)}}
            label='查詢'
          >查詢
          </button>
        </div>
      ),
    },
  ]);

  // 肥料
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
      header: '肥料名稱',
      field: 'CPD_BRANDNO',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'BRAND_DL', 
    },
    {
      header: '公頃用量',
      field: 'CPD_ACTUALDOSAGE',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: '用量單位',
      field: 'CPD_WEIGHTUNIT',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'WEIGHT_UNIT_DL', 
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
    },
    {
      header: '防治對象',
      field: 'CPPD_APHIAINSECTCODE',
      template: 'select',
      width: 'min-w-[120px]',
      options: [], //從API取得
      optionsName: 'APHIAINSECT_DL', 
    },
  ]);

  const customButtons = [
    // {
    //   key: 'copy',
    //   label: '防檢局用藥量查詢',
    //   leftIcon: '',
    //   className: '',
    //   onClick: (rowData) => {
    //     openAgkaphiainsectModal();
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
    CPM_FARMID: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      editedDetail2: [], // tab 2 的明細資料
      agkaphiainsectData: [], 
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
  const agkaphiainsectData = getValues('agkaphiainsectData');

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
        dispatch(setLoading(true));
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);

        if (initData.opData['FARMID_DL']) {
          setFarmDL(initData.opData['FARMID_DL']);
        }
        if (initData.opData['WEIGHT_UNIT_DL']) {
          setWeightUnitDL(initData.opData['WEIGHT_UNIT_DL']);
        }
        if (initData.opData['PRESCRIPTION_TYPE_DL']) {
          setPrescriptiontypeDL(initData.opData['PRESCRIPTION_TYPE_DL']);
        }
        if (initData.opData['PEST_TYPE_DL']) {
          setPesttypeDL(initData.opData['PEST_TYPE_DL']);
        }

        let updatedColumns = [...columns];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 

        setColumns(updatedColumns);
      
        let updatedPestColumns = [...pestColumns];
  
        // 根據optionsName動態地把選項設置到options中
        updatedPestColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 
  
        setPestColumns(updatedPestColumns);

        let updatedColumns2 = [...columns2];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns2.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 

        setColumns2(updatedColumns2);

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
    setFARM_ID(rowData.CPM_FARMID);
    setValue('FARM_ID', rowData.CPM_FARMID);
    setCROP_ID(rowData.CPM_CROPID);
    rowData.CPM_FARMID = rowData.CPM_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    if (rowData.CPM_PRESCRIPTIONTYPE == '1') {
      setIsPest(true);
    } else {
      setIsPest(false);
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
      const allDetails = await fetchData(`${progApi}/detail`, 'POST', combineData);
      const editedDetail = addCheckedProperty(allDetails);

      const newEditMData = structuredClone(rowData);
      const newEditedDetail = structuredClone(editedDetail);
      // console.log('API DATA', newEditedDetail[0]);

      let PEST_NO = '';
      for (let k in newEditedDetail[0]) {
        if (newEditedDetail[0][k].CPD_PESTNO) {
          if (PEST_NO === '') {
            PEST_NO = newEditedDetail[0][k].CPD_PESTNO;
          } else {
            PEST_NO = PEST_NO + '_' + newEditedDetail[0][k].CPD_PESTNO;
          }
        }
      }
      const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.CPM_FARMID + `&CROP_ID=` + rowData.CPM_CROPID + `&PEST_NO=` + PEST_NO, 'GET');
      setInitData(initData);
      if (initData.opData['CROP_DL']) {
        setCropDL(initData.opData['CROP_DL']);
      }
      if (initData.opData['BRAND_DL']) {
        setBrandDL(initData.opData['BRAND_DL']);
      }
      if (initData.opData['PEST_DL']) {
        setPestDL(initData.opData['PEST_DL']);
      }
      
      let updatedColumns = [...columns];

      // 根據optionsName動態地把選項設置到options中
      updatedColumns.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      }); 

      setColumns(updatedColumns);
      
      let updatedPestColumns = [...pestColumns];

      // 根據optionsName動態地把選項設置到options中
      updatedPestColumns.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      }); 

      setPestColumns(updatedPestColumns);
        
      let updatedColumns2 = [...columns2];

      // 根據optionsName動態地把選項設置到options中
      updatedColumns2.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      }); 

      setColumns2(updatedColumns2);

      newEditMData.CPM_CANCELYN =  newEditMData.CPM_CANCELYN === "Y";
      for (let k in newEditedDetail[0]) {
        if (newEditedDetail[0][k].CPD_PESTNO) {
          newEditedDetail[0][k].CPD_PESTNO = parseInt(newEditedDetail[0][k].CPD_PESTNO);
        }
        if (newEditedDetail[0][k].CPD_BRANDNO) {
          newEditedDetail[0][k].CPD_BRANDNO = parseInt(newEditedDetail[0][k].CPD_BRANDNO);
        }
        console.log(newEditedDetail[0][k].CPD_PESTNO);
        console.log(newEditedDetail[0][k].CPD_BRANDNO);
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
    setValue('FARM_ID', item.KEY);
    setFARM_ID(item.KEY);
    setInitData(initData);
    if (initData.opData['CROP_DL']) {
      setCropDL(initData.opData['CROP_DL']);
    }
    if (initData.opData['BRAND_DL']) {
      setBrandDL(initData.opData['BRAND_DL']);
    }
    if (initData.opData['PEST_DL']) {
      setPestDL(initData.opData['PEST_DL']);
    }
    let updatedColumns = [...columns];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setColumns(updatedColumns);
      
    let updatedPestColumns = [...pestColumns];

    // 根據optionsName動態地把選項設置到options中
    updatedPestColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setPestColumns(updatedPestColumns);

    let updatedColumns2 = [...columns2];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns2.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setColumns2(updatedColumns2);
  }

  const handlePrescriptiontypeChange = async (item) => {
    if (item.KEY == '1') {
      setIsPest(true);
    } else {
      setIsPest(false);
    }
  }

  const handleCropChange = async (item) => {
    let FARM_ID = getValues('FARM_ID');
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + FARM_ID + `&CROP_ID=` + item.KEY, 'GET');
            
    let updatedPestColumns = [...pestColumns];

    // 根據optionsName動態地把選項設置到options中
    updatedPestColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setPestColumns(updatedPestColumns);

    const currentEmptyRow = getValues('emptyRow');
    console.log(currentEmptyRow);
    setValue('emptyRow', currentEmptyRow); 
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

    const currentEmptyRow = getValues('emptyRow');
    setValue('emptyRow', currentEmptyRow); 
    setIsPest(true);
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

  const [showAgkaphiainsectModal, setShowAgkaphiainsectModal] = useState(false); 
  const openAgkaphiainsectModal = async (row) => {
    let editedDetail = getValues('editedDetail');
    let PESTNO = '';
    for (let k in editedDetail) {
      if (editedDetail[k].ROWSEQ_O === row.ROWSEQ_O) {
        PESTNO = editedDetail[k].CPD_PESTNO; 
      }
    }

    const initData = await fetchData(`${progApi}/GET_AGKAPHIAINSECT?PEST_NO=` + PESTNO, 'GET');
    
    if (initData.opData['AGKAPHIAINSECT'] && initData.opData['AGKAPHIAINSECT'].length > 0) {
      setValue('agkaphiainsectData', initData.opData['AGKAPHIAINSECT']);
    }
    setShowAgkaphiainsectModal(true);
  };

  const closeAgkaphiainsectModal = () => {
    setShowAgkaphiainsectModal(false);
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
    // const newDetailData3 = buildDetailData3(data, initData); 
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
    const oldDetailValue3 = methods.getValues('detail')[2];
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    const newDetailData2 = buildDetailData2(data, initData, oldDetailValue2, true);
    // const newDetailData3 = buildDetailData3(data, initData, oldDetailValue3, true);
    console.log(newDetailData2);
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
        //const newEditMData3 = copyApiDetail[2].length > 0 ? copyApiDetail[2] : [];
        console.log('newEditMData', newEditMData);
        console.log('newEditMData2', newEditMData2);
        //console.log('newEditMData3', newEditMData3);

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
    if (editedMData.CPM_FARMID === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.CPM_CROPID === '') {
      return '作物名稱不可空白';
    }
    if (editedMData.CPM_PRESCRIPTIONNAME === '') {
      return '處方簽名稱不可空白';
    }
    if (editedMData.CPM_PRESCRIPTIONTYPE === '') {
      return '處方簽種類不可空白';
    }
    return '';
  };
  
  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
         <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faBook} iconColor="text-blue-600" />}>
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
      id="CPM_FARMID"
      label="農場名稱"
      value={watch('editedMData.CPM_FARMID')}
      text="內容不可空白"
      className="px-2 mr-8 flex-shrink-0"
      required={true}
    >
      <Controller
        name="editedMData.CPM_FARMID"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
              id="CPM_FARMID"
              title="--請選擇--"
              field={field}
              data={farmDL}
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
      id="CPM_CROPID"
      label="作物名稱"
      value={watch('editedMData.CPM_CROPID')}
      text="內容不可空白"
      className="px-2 mr-12 flex-shrink-0"
    >
      <Controller
        name="editedMData.CPM_CROPID"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
              id="CPM_CROPID"
              title="--請選擇--"
              field={field}
              data={cropDL}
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

  {/* 處方簽名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="CPM_PRESCRIPTIONNAME"
      label="處方簽名稱"
      value={watch('editedMData.CPM_PRESCRIPTIONNAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0"
      required={true}
    >
      <Controller
        name="editedMData.CPM_PRESCRIPTIONNAME"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
              id="CPM_PRESCRIPTIONNAME"
              field={field}
              type="text"
              className="border p-2 pr-10 rounded-md w-full"
              placeholder="處方簽名稱"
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

  {/* 處方簽種類 */}
  <div className="flex items-center space-x-1">
    <Label
      id="CPM_PRESCRIPTIONTYPE"
      label="處方簽種類"
      value={watch('editedMData.CPM_PRESCRIPTIONTYPE')}
      text="內容不可空白"
      className="px-2 mr-2.5 flex-shrink-0"
      required={true}
    >
      <Controller
        name="editedMData.CPM_PRESCRIPTIONTYPE"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
              id="CPM_PRESCRIPTIONTYPE"
              title="--請選擇--"
              field={field}
              data={prescriptiontypeDL}
              position="bottom-left"
              className="w-full z-20"
              addInputWithFilter={true}
              handleParentChange={handlePrescriptiontypeChange}
              disabled={isEdit}
            />
          </div>
        )}
      />
    </Label>
  </div>

  {/* 處方簽備註 */}
  <div className="flex items-center space-x-1 lg:col-span-2">
    <Label
      id="CPM_MEMO"
      label="處方簽備註"
      value={watch('editedMData.CPM_MEMO')}
      text="內容不可空白"
      className="px-2 mr-10 flex-shrink-0"
    >
      <Controller
        name="editedMData.CPM_MEMO"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
              id="CPM_MEMO"
              field={field}
              type="text"
              className="border p-2 pr-10 rounded-md w-full"
              placeholder="處方簽備註"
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
              <button
                onClick={() => handleTabsClick('1')}
                className={`${
                  tab === '1' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                } px-4 py-2 focus:outline-none`}
              >
                資材
              </button>
              {isPest && (
                <button
                  onClick={() => handleTabsClick('2')}
                  className={`${
                    tab === '2' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                  } px-4 py-2 focus:outline-none`}
                >
                  病蟲害
                </button> 
              )}
            </div> 
            <div className="w-full border p-2">
              {tab === '1' && isPest && (
                <div className="">
                  <BTable
                    name="editedDetail"
                    columns={pestColumns}
                    setColumns={setPestColumns}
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
              {tab === '1' && !isPest && (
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
                  />
                </div>
              )}
              {tab === '2' && isPest && (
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
                  name={`searchTerm.CPM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CPM_FARMID'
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
              <Label label={'作物名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CPM_CROPID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CPM_CROPID'
                      title='--請選擇--'
                      field={field}
                      data={cropDL}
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
              <Label label={'處方籤類別'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CPM_PRESCRIPTIONTYPE`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CPM_PRESCRIPTIONTYPE'
                      title='--請選擇--'
                      field={field}
                      data={prescriptiontypeDL}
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
              <Label label={'處方籤名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CPM_PRESCRIPTIONNAME`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="text"
                      className="col-span-4"
                      placeholder="處方籤名稱"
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
      
      {showAgkaphiainsectModal && (
        <Modal
          show={showAgkaphiainsectModal}
          submit={closeAgkaphiainsectModal}
          cancel={closeAgkaphiainsectModal}
          setShow={setShowAgkaphiainsectModal}
          title="防檢局用藥建議值"
        >
          {agkaphiainsectName}
          <Table
            tableName="agkaphiainsect"
            columns={agkaphiainsectColumns}
            data={agkaphiainsectData}
            methods={methods}
            selectedRowId={selectedRowId}
            isShowButtonPanel={false}
            currentPage={currentPageMap.agkaphiainsectCurrentPage}
            setCurrentPage={(page) => setCurrentPage('agkaphiainsect', page)}
            itemsPerPage={itemsPerPageMap.agkaphiainsectItemsPerPage}
            handlePageChange={(newPage, newItemsPerPage) =>
              handlePageChange('agkaphiainsect', newPage, newItemsPerPage)
            }
          />
        </Modal>
      )}
    </div>
  );
};
export default MD;
