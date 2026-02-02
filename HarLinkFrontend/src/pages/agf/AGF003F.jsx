// 程式名稱: 批次栽培工作
// 系統代號: AGF003F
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
import { faLeaf } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    CBO_FARMID: '',
    CBO_LANDID: null,
    CBO_FARMERNO: '',
    CBO_OPERATIONTYPEID: '',
    CBO_OPERATIONID: '',
    CBO_ESTIMATEDDATE: null,
    CBO_OPOPERATIONDATE: null,
    CBO_QTY: 0,
    CBO_WATERQTY: 0,
    CBO_HARVESTQTY: 0,
    CBO_EXPECTHARVESTWEIGHT: 0,
    CBO_OPERATIONSTATUS: '',
    CBO_CANCELYN: false,
    CBO_MEMO: '',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '農場名稱', field: 'CBO_FARMNAME', width: 'min-w-[150px]' },
    { header: '人員名稱', field: 'CBO_FARMERNAME', width: 'min-w-[150px]' },
    { header: '工作類別', field: 'CBO_OPERATIONTYPENAME', width: 'min-w-[150px]' },
    { header: '工作事項', field: 'CBO_OPERATIONNAME', width: 'min-w-[150px]' },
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

  const progApi = 'AGF003F';
  const title = '批次栽培工作';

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
  const [farmColumns, setFarmColumns] = useState([]); 
  const [unitColumns, setUnitColumns] = useState([]); 
  const [famerColumns, setFamerColumns] = useState([]); 
  const [farmlandColumns, setFarmlandColumns] = useState([]); 
  const [cropbatchColumns, setCropbatchColumns] = useState([]); 
  const [operationtypeColumns, setOperationtypeColumns] = useState([]); 
  const [operationColumns, setOperationColumns] = useState([]); 

  const [FARM_ID, setFARM_ID] = useState('0'); 

  useEffect(() => {
    console.log("FARM_ID:", FARM_ID);
  }, [FARM_ID]);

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

  let OPERATIONHOUR_DL = [{
    KEY: '0',
    DESC: '--請選擇--'
  }];
  for (let i = 1; i < 24; i++) {
    OPERATIONHOUR_DL.push({
      KEY: '' + i,
      DESC: i + ' 小時'
    });
  }

  const [columns, setColumns] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
    {
      header: '功能',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete'],
    },
    {
      header: '人員名稱',
      field: 'CBOT_FARMERNO',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'FAMER_DL', 
    },
    {
      header: '工時',
      field: 'CBOT_OPERATIONHOUR',
      template: 'select',
      width: 'min-w-[150px]',
      options: OPERATIONHOUR_DL,
    },
    // {
    //   header: '備註',
    //   field: 'CBOT_MEMO',
    //   template: 'input',
    //   width: 'min-w-[200px]',
    // },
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
      header: '農藥名稱',
      field: 'CBOM_PESTNO',
      template: 'select',
      width: 'min-w-[120px]',
      options: [], //從API取得
      optionsName: 'PEST_DL', 
    },
    // {
    //   header: '肥料名稱',
    //   field: 'CBOM_BRANDNO',
    //   template: 'select',
    //   width: 'min-w-[120px]',
    //   options: [], //從API取得
    //   optionsName: 'BRAND_DL', 
    // },
    // {
    //   header: '其他編號',
    //   field: 'CBOM_OTHERNO',
    //   template: 'input',
    //   width: 'min-w-[120px]',
    // },
    {
      header: '稀釋倍數',
      field: 'CBOM_DILUTION',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '用水量(公升)',
      field: 'CBOM_WATERQTY',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '用量',
      field: 'CBOM_MATERIALSQTY',
      template: 'input',
      width: 'min-w-[120px]',
    },
    {
      header: '單位',
      field: 'CBOM_MATERIALSUNIT',
      template: 'select',
      width: 'min-w-[120px]',
      options: [], //從API取得
      optionsName: 'WEIGHT_UNIT_DL', 
    },
    // {
    //   header: '備註',
    //   field: 'CBOM_MEMO',
    //   template: 'input',
    //   width: 'min-w-[180px]',
    // },
    {
      header: '完工狀態',
      field: 'CBOM_OPERATIONTATUS',
      template: 'select',
      width: 'min-w-[120px]',
      options: [
        {KEY: '', DESC: '--請選擇--'},
        {KEY: '00', DESC: '未完工'},
        {KEY: '90', DESC: '已完工'}
      ],
    },
  ]);
  const [columns3, setColumns3] = useState([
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
      header: '工作紀錄照片名稱',
      field: 'CBOI_PICTURENAME',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: '照片',
      field: 'CBOI_PICTUREPATH',
      width: 'min-w-[200px]',
      template: 'custom',
      customRender: (row, rowIndex) => (
        <div>
          {row['CBOI_PICTUREPATH']  && (
            <img
                src={import.meta.env.VITE_BASEURL + 'zTmpUp/' + row['CBOI_PICTUREPATH']}
                alt={row['CBOI_PICTUREPATH']}
                style={{ width: '200px', marginRight: '10px' }}
            />
          )}
        </div>
      ),
    },
    // {
    //   header: '工作紀錄照片備註',
    //   field: 'CBOI_PICTUREMEMO',
    //   template: 'input',
    //   width: 'min-w-[200px]',
    // },
  ]);

  useEffect(() => {
    console.log("Columns3:", columns3); // 檢查是否有 handleParentChange
  }, [columns3]);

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
    CBO_FARMID: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        CBO_FARMID: '',
        CBO_LANDID: null,
        CBO_FARMERNO: '',
        CBO_OPERATIONTYPEID: '',
        CBO_OPERATIONID: '',
        CBO_ESTIMATEDDATE: null,
        CBO_OPOPERATIONDATE: null,
        CBO_QTY: 0,
        CBO_WATERQTY: 0,
        CBO_HARVESTQTY: 0,
        CBO_EXPECTHARVESTWEIGHT: 0,
        CBO_OPERATIONSTATUS: '',
        CBO_CANCELYN: false,
        CBO_MEMO: '',
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      editedDetail2: [], // tab 2 的明細資料
      editedDetail3: [], // tab 3 的明細資料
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
      console.log('fetchSearchData data', data);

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

  const [needToBack, setNeedToBack] = useState(false);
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
        if (initData.opData['WEIGHT_UNIT_DL']) {
          setUnitColumns(initData.opData['WEIGHT_UNIT_DL']);
        }

        let updatedColumns = [...columns];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 

        setColumns(updatedColumns);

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

        let landid = '';
        let operationStr = localStorage.getItem('operation');
        if (operationStr && operationStr !== '') {
          let operationNew = localStorage.getItem('new_operation');
          if (operationNew && operationNew === 'Y') {
            let operation = JSON.parse(operationStr);
            newData.CBO_FARMID = operation.FLM_FARMID;
            newData.CBO_LANDID = operation.FLM_LANDID;
            newData.CBO_OPERATIONSTATUS = '00';
            setValue('editedMData', newData);
            await onDoubleClick3(newData);
            setIsEdit(false);
            landid = operation.FLM_LANDID;
            localStorage.setItem('landid', landid);
          } else {
            let isNew = true;
            let operation = JSON.parse(operationStr);
            for (let k in initData.masterData) {
              if (initData.masterData[k].CBO_FARMID === operation.FLM_FARMID
                && initData.masterData[k].CBO_CROPBATCHNO === operation.CBO_CROPBATCHNO
                && initData.masterData[k].CBO_BATCHOPERATIONNO === operation.CBO_BATCHOPERATIONNO
                && initData.masterData[k].CBO_LANDID === operation.FLM_LANDID
              ) {
                initData.masterData[k].CBO_OPERATIONSTATUS = '00';
                onDoubleClick(initData.masterData[k]);
                landid = operation.FLM_LANDID;
                localStorage.setItem('landid', landid);
                isNew = false;
                break;
              }
            }
            if (isNew) {
              let newData = getValues('editedMData');
              if (operation.CBO_ESTIMATEDDATE) {
                const date = new Date(operation.CBO_ESTIMATEDDATE);
                newData.CBO_ESTIMATEDDATE = toDateString(date);
              }
              newData.CBO_FARMID = operation.FLM_FARMID;
              newData.CBO_CROPBATCHNO = operation.CBO_CROPBATCHNO;
              newData.CBO_BATCHOPERATIONNO = operation.CBO_BATCHOPERATIONNO;
              newData.CBO_LANDID = operation.FLM_LANDID;
              newData.CBO_OPERATIONID = operation.CBO_OPERATIONID;
              newData.CBO_OPERATIONTYPEID = operation.CBO_OPERATIONTYPEID;
              newData.CBO_OPERATIONSTATUS = '00';
              setValue('editedMData', newData);
              onDoubleClick2(newData);
              landid = operation.FLM_LANDID;
              localStorage.setItem('landid', landid);
            }
          }
          setNeedToBack(true);
        } 
      } catch (err) {
        console.log(err.message);
        swalErrorMsg();
      } finally {
        dispatch(setLoading(false));
        localStorage.removeItem('operation');
        localStorage.removeItem('new_operation');
      }
    };

    fetchInitData();
  }, []);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    setIsOp(false);
    setIsPEST(false);
    setIsBRAND(false);
    rowData.CBO_FARMID = rowData.CBO_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.CBO_FARMID + `&LAND_ID=` + rowData.CBO_LANDID + `&CROPBATCHNO=` + rowData.CBO_CROPBATCHNO + `&OPERATIONTYPE=` + rowData.CBO_OPERATIONTYPEID, 'GET');
    setInitData(initData);
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['CROPBATCH_DL']) {
      setCropbatchColumns(initData.opData['CROPBATCH_DL']);
    }
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    if (initData.opData['OPERATIONID_DL']) {
      setOperationColumns(initData.opData['OPERATIONID_DL']);
    }
    setFARM_ID(rowData.CBO_FAMERID);
    
    let updatedColumns = [...columns];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns(updatedColumns);
       
    let updatedColumns2 = [...columns2];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns2.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns2(updatedColumns2);

    handleOperation(rowData.CBO_OPERATIONID, initData);

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };

    setChangePage(true);
    setIsEdit(true);

    try {
      dispatch(setLoading(true));
      const allDetails = await fetchData(`${progApi}/detail`, 'POST', combineData);
      const editedDetail = addCheckedProperty(allDetails);

      const newEditMData = structuredClone(rowData);
      const newEditedDetail = structuredClone(editedDetail);
      // console.log('API DATA', newEditedDetail[0]);

      newEditMData.CBO_CANCELYN =  newEditMData.CBO_CANCELYN === "Y";
      if (newEditMData.CBO_ESTIMATEDDATE) {
        const date = new Date(newEditMData.CBO_ESTIMATEDDATE);
        newEditMData.CBO_ESTIMATEDDATE = toDateString(date);
      }
      if (newEditMData.CBO_OPOPERATIONDATE) {
        const date = new Date(newEditMData.CBO_OPOPERATIONDATE);
        newEditMData.CBO_OPOPERATIONDATE = toDateString(date);
      } else {
        const date = new Date();
        newEditMData.CBO_OPOPERATIONDATE = toDateString(date);
      }

      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: editedDetail, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: newEditedDetail[0], // Tab 1 的用戶編輯資料
        editedDetail2: newEditedDetail[1], // Tab 2 的用戶編輯資料
        editedDetail3: newEditedDetail[2], // Tab 3 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  const onDoubleClick2 = async (rowData) => {
    setIsOp(false);
    setIsPEST(false);
    setIsBRAND(false);
    rowData.CBO_FARMID = rowData.CBO_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.CBO_FARMID + `&LAND_ID=` + rowData.CBO_LANDID + `&OPERATIONTYPE=` + rowData.CBO_OPERATIONTYPEID, 'GET');
    setInitData(initData);
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['CROPBATCH_DL']) {
      setCropbatchColumns(initData.opData['CROPBATCH_DL']);
    }
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    if (initData.opData['OPERATIONID_DL']) {
      setOperationColumns(initData.opData['OPERATIONID_DL']);
    }
    setFARM_ID(rowData.CBO_FAMERID);
    
    let updatedColumns = [...columns];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns(updatedColumns);
       
    let updatedColumns2 = [...columns2];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns2.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns2(updatedColumns2);

    handleOperation(rowData.CBO_OPERATIONID, initData);

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };

    setChangePage(true);
    setIsEdit(true);

    try {
      dispatch(setLoading(true));

      const newEditMData = structuredClone(rowData);
      // console.log('API DATA', newEditedDetail[0]);

      newEditMData.CBO_CANCELYN =  newEditMData.CBO_CANCELYN === "Y";
      if (newEditMData.CBO_ESTIMATEDDATE) {
        const date = new Date(newEditMData.CBO_ESTIMATEDDATE);
        newEditMData.CBO_ESTIMATEDDATE = toDateString(date);
      }
      if (newEditMData.CBO_OPOPERATIONDATE) {
        const date = new Date(newEditMData.CBO_OPOPERATIONDATE);
        newEditMData.CBO_OPOPERATIONDATE = toDateString(date);
      } else {
        const date = new Date();
        newEditMData.CBO_OPOPERATIONDATE = toDateString(date);
      }

      // 渲染畫面資料
      reset({
        ...getValues(),
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: [], // Tab 1 的用戶編輯資料
        editedDetail2: [], // Tab 2 的用戶編輯資料
        editedDetail3: [], // Tab 3 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  const onDoubleClick3 = async (rowData) => {
    setIsOp(false);
    setIsPEST(false);
    setIsBRAND(false);
    rowData.CBO_FARMID = rowData.CBO_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.CBO_FARMID + `&LAND_ID=` + rowData.CBO_LANDID + `&OPERATIONTYPE=` + rowData.CBO_OPERATIONTYPEID, 'GET');
    setInitData(initData);
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['CROPBATCH_DL']) {
      setCropbatchColumns(initData.opData['CROPBATCH_DL']);
    }
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    if (initData.opData['OPERATIONID_DL']) {
      setOperationColumns(initData.opData['OPERATIONID_DL']);
    }
    setFARM_ID(rowData.CBO_FAMERID);
    
    let updatedColumns = [...columns];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns(updatedColumns);
       
    let updatedColumns2 = [...columns2];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns2.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns2(updatedColumns2);

    handleOperation(rowData.CBO_OPERATIONID, initData);

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };

    setChangePage(true);
    setIsEdit(true);

    try {
      dispatch(setLoading(true));

      const newEditMData = structuredClone(rowData);
      // console.log('API DATA', newEditedDetail[0]);

      newEditMData.CBO_CANCELYN =  newEditMData.CBO_CANCELYN === "Y";
      if (newEditMData.CBO_ESTIMATEDDATE) {
        const date = new Date(newEditMData.CBO_ESTIMATEDDATE);
        newEditMData.CBO_ESTIMATEDDATE = toDateString(date);
      }
      if (newEditMData.CBO_OPOPERATIONDATE) {
        const date = new Date(newEditMData.CBO_OPOPERATIONDATE);
        newEditMData.CBO_OPOPERATIONDATE = toDateString(date);
      } else {
        const date = new Date();
        newEditMData.CBO_OPOPERATIONDATE = toDateString(date);
      }

      // 渲染畫面資料
      reset({
        ...getValues(),
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: [], // Tab 1 的用戶編輯資料
        editedDetail2: [], // Tab 2 的用戶編輯資料
        editedDetail3: [], // Tab 3 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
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
    setFARM_ID(item.KEY);
    setInitData(initData);
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    if (initData.opData['OPERATIONID_DL']) {
      setOperationColumns(initData.opData['OPERATIONID_DL']);
    }
    let updatedColumns = [...columns];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setColumns(updatedColumns);

    let updatedColumns2 = [...columns2];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns2.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setColumns2(updatedColumns2);
  }

  const handleCropbatchChange= async (item) => {
    const initData = await fetchData(`${progApi}/DL?CROPBATCHNO=` + item.KEY, 'GET');
    
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }

    let updatedColumns = [...columns];

    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 

    setColumns(updatedColumns);

    const data = await fetchData(`${progApi}/GetCropbatchData?CROPBATCHNO=` + item.KEY, 'GET');
    let CBM_FARMID = '';
    let CBM_CROPID = '';
    if (data.opData['CROPBATCH_DATA']) {
      CBM_FARMID = data.opData['CROPBATCH_DATA'][0].CBM_FARMID.toString();
      CBM_CROPID = data.opData['CROPBATCH_DATA'][0].CBM_CROPID.toString();
    }

    setWorkFarmID(CBM_FARMID);
    setWorkCropID(CBM_CROPID);
  }

  const handleOperationtypeChange = async (item) => {
    let editedMData = getValues('editedMData');
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + editedMData.CBO_FARMID + `&OPERATIONTYPE=` + item.KEY, 'GET');
    setInitData(initData);
    if (initData.opData['OPERATIONID_DL']) {
      setOperationColumns(initData.opData['OPERATIONID_DL']);
    }
  }

  const [workCropID, setWorkCropID] = useState(''); 
  const [workFarmID, setWorkFarmID] = useState(''); 
  const [prescriptionWorkColumns, setPrescriptionWorkColumns] = useState([]); 
  useEffect(() => {
    console.log("workCropID:", workCropID); // 檢查是否有 handleParentChange
  }, [workCropID]);
  useEffect(() => {
    console.log("workFarmID:", workFarmID); // 檢查是否有 handleParentChange
  }, [workFarmID]);

  const handleWorkPrescription = async (FARM_ID, CROP_ID, TYPE) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + FARM_ID + `&CROP_ID=` + CROP_ID + `&TYPE=` + TYPE, 'GET');
    if (initData.opData['PRESCRIPTION_DL']) {
      setPrescriptionWorkColumns(initData.opData['PRESCRIPTION_DL']);
    }
  }
  
  const handleWorkPrescriptionChange = async (item) => {
    const initData = await fetchData(`${progApi}/PRESCRIPTION?PRESCRIPTIONNO=` + item.KEY, 'GET');
    if (initData.opData['PRESCRIPTION']) {
      let editedDetail2 = getValues(`editedDetail2`);
      editedDetail2 = [];
      for (let k in initData.opData['PRESCRIPTION']) {
        let data = {
          CBOM_PESTNO: Number(initData.opData['PRESCRIPTION'][k].CPD_PESTNO),
          CBOM_BRANDNO: Number(initData.opData['PRESCRIPTION'][k].CPD_BRANDNO),
          CBOM_MATERIALSQTY: initData.opData['PRESCRIPTION'][k].CPD_ACTUALDOSAGE,
          CBOM_MATERIALSUNIT: initData.opData['PRESCRIPTION'][k].CPD_WEIGHTUNIT,
        };
        editedDetail2.push(data);
      }
      setValue(`editedDetail2`, editedDetail2);
    }
  }

  const [isOp, setIsOp] = useState(false);
  const [isPEST, setIsPEST] = useState(false);
  const [isBRAND, setIsBRAND] = useState(false);
  const [state, setState] = useState(0);
  const handleOperationChange = async (item) => {
    handleOperation(item.KEY, initData);
  }

  const handleOperation = async (key, initData) => {
    console.log(key);
    setIsOp(false);
    setIsPEST(false);
    setIsBRAND(false);
    let item = null;
    let operationColumns = initData.opData['OPERATIONID_DL'];
    for (let k in operationColumns) {
      if (operationColumns[k].KEY === key) {
        item = operationColumns[k];
        break;
      }
    }
    let TYPE = '';
    if (item) {
      if(item.CO_FERTYN === 'Y') {
        TYPE = '2';
        setIsOp(true);
        setIsBRAND(true);
        let updatedColumns2 = [
          { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
          {
            header: '功能',
            field: 'actions',
            template: 'actions',
            width: 'min-w-[35px]',
            actions: ['onDelete'],
          },
          {
            header: '肥料名稱',
            field: 'CBOM_BRANDNO',
            template: 'select',
            width: 'min-w-[120px]',
            options: [], //從API取得
            optionsName: 'BRAND_DL', 
          },
          {
            header: '用水量(公升)',
            field: 'CBOM_WATERQTY',
            template: 'input',
            width: 'min-w-[120px]',
          },
          {
            header: '用量',
            field: 'CBOM_MATERIALSQTY',
            template: 'input',
            width: 'min-w-[120px]',
          },
          {
            header: '單位',
            field: 'CBOM_MATERIALSUNIT',
            template: 'select',
            width: 'min-w-[120px]',
            options: [], //從API取得
            optionsName: 'WEIGHT_UNIT_DL', 
          },
          {
            header: '稀釋倍數',
            field: 'CBOM_DILUTION',
            template: 'input',
            width: 'min-w-[120px]',
          },
        ];
        updatedColumns2.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 
        setColumns2(updatedColumns2);
      }else if(item.CO_PESTYN === 'Y') {
        TYPE = '1';
        setIsOp(true);
        setIsPEST(true);
        let updatedColumns2 = [
          { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
          {
            header: '功能',
            field: 'actions',
            template: 'actions',
            width: 'min-w-[35px]',
            actions: ['onDelete'],
          },
          {
            header: '農藥名稱',
            field: 'CBOM_PESTNO',
            template: 'select',
            width: 'min-w-[120px]',
            options: [], //從API取得
            optionsName: 'PEST_DL', 
          },
          {
            header: '用水量(公升)',
            field: 'CBOM_WATERQTY',
            template: 'input',
            width: 'min-w-[120px]',
          },
          {
            header: '用量',
            field: 'CBOM_MATERIALSQTY',
            template: 'input',
            width: 'min-w-[120px]',
          },
          {
            header: '單位',
            field: 'CBOM_MATERIALSUNIT',
            template: 'select',
            width: 'min-w-[120px]',
            options: [], //從API取得
            optionsName: 'WEIGHT_UNIT_DL', 
          },
          {
            header: '稀釋倍數',
            field: 'CBOM_DILUTION',
            template: 'input',
            width: 'min-w-[120px]',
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
        ];
        updatedColumns2.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 
        setColumns2(updatedColumns2);
      }else if(item.CO_OTHERYN === 'Y') {
        setIsOp(true);
        let updatedColumns2 = [
          { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
          {
            header: '功能',
            field: 'actions',
            template: 'actions',
            width: 'min-w-[35px]',
            actions: ['onDelete'],
          },
          {
            header: '其他資材',
            field: 'CBOM_MEMO',
            template: 'input',
            width: 'min-w-[200px]',
          },
        ];
        updatedColumns2.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 
        setColumns2(updatedColumns2);
      }
      handleWorkPrescription(workFarmID, workCropID, TYPE);
    }
  }

  const [showAgkaphiainsectModal, setShowAgkaphiainsectModal] = useState(false); 
  const openAgkaphiainsectModal = async (row) => {
    let editedDetail = getValues('editedDetail2');
    let PESTNO = '';
    for (let k in editedDetail) {
      if (editedDetail[k].ROWSEQ_O === row.ROWSEQ_O) {
        PESTNO = editedDetail[k].CBOM_PESTNO; 
      }
    }

    const initData = await fetchData(`AGB007F/GET_AGKAPHIAINSECT?PEST_NO=` + PESTNO, 'GET');
    
    if (initData.opData['AGKAPHIAINSECT'] && initData.opData['AGKAPHIAINSECT'].length > 0) {
      setValue('agkaphiainsectData', initData.opData['AGKAPHIAINSECT']);
    }
    setShowAgkaphiainsectModal(true);
  };

  const closeAgkaphiainsectModal = () => {
    setShowAgkaphiainsectModal(false);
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
    setIsOp(false);
    setIsPEST(false);
    setIsBRAND(false);
    setChangePage(true);
    setIsAddMData(true);
    
    reset({
      ...getValues(),
      editedMData: initMDataValue,
      editedDetail: [], // 初始化時默認空數組
      editedDetail2: [], // 初始化時默認空數組
      editedDetail3: [], // 初始化時默認空數組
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
    localStorage.setItem('is_back', 'Y');
    if (needToBack) {
      let page = {
        url: "AGF005F",
        url_path: "agf"
      };
      dispatch(setPage(page));
    } else {
      handleGoBack(goBackAndResetData, notification);
    }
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
    const newDetailData3 = buildDetailData3(data, initData); 
    const combineData = buildCombineData(data, initData, 'add', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: isOp ? newDetailData2 : []
    });
    combineData.details.push({
      id: '2',
      rows: newDetailData3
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
      
      localStorage.setItem('is_back', 'Y');
      let page = {
        url: "AGF005F",
        url_path: "agf"
      };
      dispatch(setPage(page));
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

  
  const onUpload = async (data) => {
    const msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
    console.log('onUpload 資料:', data);
    const oldDetailValue = methods.getValues('detail')[0];
    const oldDetailValue2 = methods.getValues('detail')[1];
    const oldDetailValue3 = methods.getValues('detail')[2];
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    const newDetailData2 = buildDetailData2(data, initData, oldDetailValue2, true);
    const newDetailData3 = buildDetailData3(data, initData, oldDetailValue3, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: isOp ? newDetailData2 : []
    });
    combineData.details.push({
      id: '2',
      rows: newDetailData3
    });

    try {
      dispatch(setLoading(true));
      const editData = await fetchData(`${progApi}/Upload`, 'POST', combineData);
      editData && swalSuccessMsg();
      // goBackAndResetData(data); // 返回上一頁
      // fetchSearchData(); // 重新取數據
    } catch (err) {
      console.log(err);
      swalFailedMsg();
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
    const newDetailData3 = buildDetailData3(data, initData, oldDetailValue3, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: isOp ? newDetailData2 : []
    });
    combineData.details.push({
      id: '2',
      rows: newDetailData3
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
    if (editedMData.CBO_FARMID === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.CBO_CROPBATCHNO === '') {
      return '計畫名稱不可空白';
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
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faLeaf} iconColor="text-green-600" />}>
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
              isUpload: true,
              onUpload
            })}
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              {!needToBack && (
                <><div className="flex items-center space-x-1">
                  <Label
                    id="CBO_FARMID"
                    label="農場名稱"
                    value={watch('editedMData.CBO_FARMID')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                    required={true}
                  >
                    <Controller
                      name={`editedMData.CBO_FARMID`}
                      control={control}
                      render={({ field }) => (
                        <div className="relative w-full max-w-md">
                          <Dropdown
                          id='CBO_FARMID'
                          title='--請選擇--'
                          field={field}
                          data={farmColumns}
                          position='bottom-left'
                          className='w-full z-20'
                          addInputWithFilter={true}
                          handleParentChange={handleFarmChange}
                          disabled={isEdit}
                           />
                        </div>
                      )} />
                  </Label>
                </div></>
              )}
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_CROPBATCHNO"
                  label="計畫名稱"
                  value={watch('editedMData.CBO_CROPBATCHNO')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBO_CROPBATCHNO`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBO_CROPBATCHNO'
                        title='--請選擇--'
                        field={field}
                        data={cropbatchColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleCropbatchChange}
                        disabled={isEdit}
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
            </div>
            {!needToBack && (
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_FARMERNO"
                  label="人員名稱"
                  value={watch('editedMData.CBO_FARMERNO')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                >
                  <Controller
                    name={`editedMData.CBO_FARMERNO`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBO_FARMERNO'
                        title='--請選擇--'
                        field={field}
                        data={famerColumns}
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
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_LANDID"
                  label="農地名稱"
                  value={watch('editedMData.CBO_LANDID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                >
                  <Controller
                    name={`editedMData.CBO_LANDID`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBO_LANDID'
                        title='--請選擇--'
                        field={field}
                        data={farmlandColumns}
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
            )}
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_OPERATIONTYPEID"
                  label="工作類型"
                  value={watch('editedMData.CBO_OPERATIONTYPEID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBO_OPERATIONTYPEID`}
                    control={control}
                    render={({ field }) => (
                       <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBO_OPERATIONTYPEID'
                        title='--請選擇--'
                        field={field}
                        data={operationtypeColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleOperationtypeChange}
                        disabled={isEdit}
                      />
                       </div>
                      
                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_OPERATIONID"
                  label="工作項目"
                  value={watch('editedMData.CBO_OPERATIONID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBO_OPERATIONID`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBO_OPERATIONID'
                        title='--請選擇--'
                        field={field}
                        data={operationColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleOperationChange}
                        disabled={isEdit}
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
            </div>
            {(isOp) && (isPEST || isBRAND) && (
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="PRESCRIPTION"
                  label="處方簽"
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  required={true}
                >
                  <Controller
                    name={`PRESCRIPTION`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='PRESCRIPTION'
                        title='--請選擇--'
                        field={field}
                        data={prescriptionWorkColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleWorkPrescriptionChange}
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
            </div>
            )}
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              {((needToBack && isEdit) || (!needToBack)) && (
                <><div className="flex items-center space-x-1">
                  <Label
                    id="CBO_ESTIMATEDDATE"
                    label="預估工作日"
                    value={watch('editedMData.CBO_ESTIMATEDDATE')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]">
                    <Controller
                      name={`editedMData.CBO_ESTIMATEDDATE`}
                      control={control}
                      render={({ field }) => (
                        <div className="relative w-full max-w-md">
                          <DatePicker
                          field={field}
                          value={field.value}
                          setValue={() => { } }
                          onChange={(date) => field.onChange(date)}
                          className="col-span-4"
                          placeholder="請選擇日期"
                          disabled={isEdit} />
                        </div>
                        
                      )} />
                  </Label>
                </div></>
              )}
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_OPOPERATIONDATE"
                  label="工作日期"
                  value={watch('editedMData.CBO_OPOPERATIONDATE')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                >
                  <Controller
                    name={`editedMData.CBO_OPOPERATIONDATE`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <DatePicker
                        field={field}
                        value={field.value}
                        setValue={() => {}}
                        onChange={(date) => field.onChange(date)}
                        className="col-span-4"
                        placeholder="請選擇日期"
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
              {(state === -1) && (
                <><div className="flex items-center space-x-1">
                  <Label
                    id="CBO_QTY"
                    label="用量"
                    value={watch('editedMData.CBO_QTY')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  >
                    <Controller
                      name={`editedMData.CBO_QTY`}
                      control={control}
                      render={({ field }) => (
                        <div className="relative w-full max-w-md">
                          <Input
                          id="CBO_QTY"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="用量" />
                        </div>
                        
                      )} />
                  </Label>
                </div></>
              )}
              {(isOp) && (isPEST || isBRAND) && (
                <><div className="flex items-center space-x-1">
                  <Label
                    id="CBO_WATERQTY"
                    label="用水量(公升)"
                    value={watch('editedMData.CBO_WATERQTY')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  >
                    <Controller
                      name={`editedMData.CBO_WATERQTY`}
                      control={control}
                      render={({ field }) => (
                        <div className="relative w-full max-w-md">
                          <Input
                          id="CBO_WATERQTY"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="用水量(公升)" />
                        </div>
                        
                      )} />
                  </Label>
                </div></>
              )}
            </div>
            {(getValues('editedMData').CBO_OPERATIONTYPEID === '009') && (
              <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center space-x-1">
                  <Label
                    id="CBO_HARVESTQTY"
                    label="採收量"
                    value={watch('editedMData.CBO_HARVESTQTY')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  >
                    <Controller
                      name={`editedMData.CBO_HARVESTQTY`}
                      control={control}
                      render={({ field }) => (
                        <div className="relative w-full max-w-md">
                         <Input
                          id="CBO_HARVESTQTY"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="採收量"
                        /> 
                        </div>
                        
                      )}
                    />
                  </Label>
                </div>
                <div className="flex items-center space-x-1">
                  <Label
                    id="CBO_EXPECTHARVESTWEIGHT"
                    label="預期採收量"
                    value={watch('editedMData.CBO_EXPECTHARVESTWEIGHT')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  >
                    <Controller
                      name={`editedMData.CBO_EXPECTHARVESTWEIGHT`}
                      control={control}
                      render={({ field }) => (
                        <div className="relative w-full max-w-md">
                          <Input
                          id="CBO_EXPECTHARVESTWEIGHT"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="預期採收量"
                        />
                        </div>
                        
                      )}
                    />
                  </Label>
                </div>
              </div>
            )}
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_OPERATIONSTATUS"
                  label="完工狀態"
                  value={watch('editedMData.CBO_OPERATIONSTATUS')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                >
                  <Controller
                    name={`editedMData.CBO_OPERATIONSTATUS`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBO_OPERATIONSTATUS'
                        title='--請選擇--'
                        field={field}
                        data={[
                          {KEY: '', DESC: '--請選擇--'},
                          {KEY: '00', DESC: '未完工'},
                          {KEY: '90', DESC: '已完工'}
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
              {((needToBack && isEdit) || (!needToBack)) && (
              <><div className="flex items-center space-x-1">
                  <Label
                    id="CBO_CANCELYN"
                    label="是否取消"
                    value={watch('editedMData.CBO_CANCELYN')}
                    text="內容不可空白"
                    className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                  >
                    <Controller
                      name={`editedMData.CBO_CANCELYN`}
                      control={control}
                      render={({ field }) => (
                         <div className="relative w-full max-w-md">
                          <Input
                          id="CBO_CANCELYN"
                          field={field}
                          type="checkbox"
                          className="col-span-4 my-2"
                          placeholder="是否取消" />
                         </div>
                        
                      )} />
                  </Label>
                </div></>)}
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-1">
                <Label
                  id="CBO_MEMO"
                  label="備註"
                  value={watch('editedMData.CBO_MEMO')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                >
                  <Controller
                    name={`editedMData.CBO_MEMO`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                        id="CBO_MEMO"
                        field={field}
                        type="text"
                        className="col-span-4"
                        placeholder="備註"
                      />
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
                人員
              </button>
              {isOp && (
                <button
                  onClick={() => handleTabsClick('2')}
                  className={`${
                    tab === '2' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                  } px-4 py-2 focus:outline-none`}
                >
                  資材
                </button> 
              )}
              <button
                onClick={() => handleTabsClick('3')}
                className={`${
                  tab === '3' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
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
              {tab === '2' && isOp && (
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
              {tab === '3' && (
                <div className="">
                  <BTable
                    name="editedDetail3"
                    columns={columns3}
                    setColumns={setColumns3}
                    emptyRow={getValues('emptyRow')[2]?.emptyRow}
                    methods={methods}
                    useFieldArrayMethods={detailDataHook3}
                    currentPage={currentPageMap.detail3CurrentPage}
                    itemsPerPage={itemsPerPageMap.detail3ItemsPerPage}
                    handlePageChange={(newPage, newItemsPerPage) =>
                      handlePageChange('detail3', newPage, newItemsPerPage)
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
                  name={`searchTerm.CBO_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CBO_FARMID'
                      title='--請選擇--'
                      field={field}
                      data={farmColumns}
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
