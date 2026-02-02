// 程式名稱: 產銷履歷介接
// 系統代號: AGH001F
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
import { faCode, faPlus, faMinus, faCircleDown, faTimes, faCopy, faDownload, faRefresh, faEye, faCircleArrowLeft} from '@fortawesome/free-solid-svg-icons'
import { DatePicker, TimePicker, DateRangePicker } from '../../components/Calendar';

const MD = () => {
  const initMDataValue = {
  };
  const masterColumns = [
    { header: '編號', field: 'TAF_NO', width: 'min-w-[150px]' },
    { header: '對應項目', field: 'TAF_NAME', width: 'min-w-[150px]' },
    { header: '已下載筆數', field: 'TAF_COUNT', width: 'min-w-[150px]' },
    { header: '已對應筆數', field: 'TAF_COUNT2', width: 'min-w-[150px]' },
  ];

  const progApi = 'AGH001F';
  const title = '產銷履歷介接';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到
  const [datailValue, setDatailValue] = useState([]); // API拿回的，D檔資料

  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [showDownloadModal, setShowDownloadModal] = useState(false); //是否顯示搜尋彈窗
  const [showSearchModal, setShowSearchModal] = useState(false); //是否顯示搜尋彈窗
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
  const [classDL, setClassDL] = useState([]); 
  const [farmerDL, setFarmerDL] = useState([]); 
  const [cropDL, setCropDL] = useState([]); 
  const [resumeDL, setResumeDL] = useState([]); 
  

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
        let newEditMData = getValues('editedDetail');
        for (let k in newEditMData) {
          if (newEditMData[k].ROWSEQ_O === columnsIndex) {
            newEditMData[k].BPAD_IMGPATH = response[0];
          }
        }
        setValue('editedDetail', newEditMData);

        setColumns((prevColumns) =>
          prevColumns.map((col) =>
            col.field === 'BPAD_IMGPATH' ? { ...col } : col
          )
        );

        console.log("成功:", response);
      } catch (error) {
        console.error("錯誤:", error);
      }
  };

  const [columns, setColumns] = useState([
  ]);

  const customButtons = [
    // {
    //   key: 'alert',
    //   label: '發送警訊',
    //   leftIcon: '',
    //   className: '',
    //   onClick: (rowData) => {
    //     console.log(rowData);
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
    CLASSNO: '',
    FARMERNO: '',
    CROPID: '',
    RESUMENO: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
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
  const editedDetail = getValues('editedDetail');

  //  const { fields, append, remove } = useFieldArray();
  const detailDataHook = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'editedDetail',
  });

  //#region 打API取初始化資料

  // 取M檔的資料 (masterData)
  const fetchSearchData = async () => {try {
        dispatch(setLoading(true));
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);

        if (initData.opData['CLASS_DL']) {
          setClassDL(initData.opData['CLASS_DL']);
        }
        if (initData.opData['FARMER_DL']) {
          setFarmerDL(initData.opData['FARMER_DL']);
        }
        if (initData.opData['CROP_DL']) {
          setCropDL(initData.opData['CROP_DL']);
        }

        const updatedColumns = [...columns];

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
        console.log(err);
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

        if (initData.opData['CLASS_DL']) {
          setClassDL(initData.opData['CLASS_DL']);
        }
        if (initData.opData['FARMER_DL']) {
          setFarmerDL(initData.opData['FARMER_DL']);
        }
        if (initData.opData['CROP_DL']) {
          setCropDL(initData.opData['CROP_DL']);
        }

        const updatedColumns = [...columns];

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
        console.log(err);
        swalErrorMsg();
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchInitData();
  }, []);

  const [TAF_NO, setTAF_NO] = useState();
  useEffect(() => {
    console.log(TAF_NO);
  }, [TAF_NO]);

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
      setTAF_NO(rowData.TAF_NO);
      let allDetails = await getData(rowData.TAF_NO);
      console.log('allDetails', allDetails);
      const editedDetail = addCheckedProperty(allDetails);

      const newEditMData = structuredClone(rowData);
      const newEditedDetail = structuredClone(editedDetail);
      // console.log('API DATA', newEditedDetail[0]);

      // const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.RBGM_FARMID, 'GET');
      // const updatedColumns = [...columns];
      // // 根據optionsName動態地把選項設置到options中
      // updatedColumns.forEach((col) => {
      //   if (col.optionsName && initData.opData[col.optionsName]) {
      //     col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      //   }
      // }); 
      // setColumns(updatedColumns);

      // if (initData.opData['FARMLAND_DL']) {
      //   setLandDL(initData.opData['FARMLAND_DL']);
      // }

      console.log(newEditedDetail);
      // 渲染畫面資料
      reset({
        ...getValues(),
        detail: editedDetail, // detail API取回的資料
        editedMData: newEditMData, // M檔的用戶編輯資料
        editedDetail: newEditedDetail, // Tab 1 的用戶編輯資料
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  
  const search = async () => {
      try {
        dispatch(setLoading(true));
        let allDetails = await getData(TAF_NO);
        const editedDetail = addCheckedProperty(allDetails);
        const newEditedDetail = structuredClone(editedDetail);
  
        console.log(newEditedDetail);
        // 渲染畫面資料
        reset({
          ...getValues(),
          detail: editedDetail, // detail API取回的資料
          editedDetail: newEditedDetail, // Tab 1 的用戶編輯資料
        });
      } catch (err) {
        console.log(err);
        swalErrorMsg();
      } finally {
        setValue('searchTerm', initFilterConditions);
        setShowSearchModal(false);
        dispatch(setLoading(false));
      }
  };

  const getData = async (TAF_NO) => {
    let allDetails = [];
    let searchTerm = getValues('searchTerm');
    if (TAF_NO === '001') {
      let data = await fetchData(`${progApi}/GetClass`, 'GET');
      if (data.opData['Class']) {
        allDetails = data.opData['Class'];
      }
      let updatedColumns = [
        {
          header: '組織編號',
          field: 'TC_CLASSID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TC_CLASSID']}</div>
          ),
        },
        {
          header: '組織名稱',
          field: 'TC_CLASSNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TC_CLASSNAME']}</div>
          ),
        },
        {
          header: '所在縣市',
          field: 'TC_LANDCOUNTYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TC_LANDCOUNTYNAME']}</div>
          ),
        },
        {
          header: '所在鄉鎮',
          field: 'TC_LANDTOWNNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TC_LANDTOWNNAME']}</div>
          ),
        },
        {
          header: '組織聯絡電話',
          field: 'TC_CLASSPHONE',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TC_CLASSPHONE']}</div>
          ),
        },
        {
          header: '組織傳真號碼',
          field: 'TC_CLASSFAX',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TC_CLASSFAX']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '002') {
      let data = await fetchData(`${progApi}/GetFarmer?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Farmer']) {
        allDetails = data.opData['Farmer'];
      }
      let updatedColumns = [
        {
          header: '農民編號',
          field: 'TF_FARMERNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TF_FARMERNO']}</div>
          ),
        },
        {
          header: '農民姓名',
          field: 'TF_FARMERNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TF_FARMERNAME']}</div>
          ),
        },
        {
          header: '聯絡電話',
          field: 'TF_FARMERTEL',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TF_FARMERTEL']}</div>
          ),
        },
        {
          header: '電子信箱',
          field: 'TF_FARMEREMAIL',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TF_FARMEREMAIL']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '003') {
      let data = await fetchData(`${progApi}/GetLand?classno=` + searchTerm.CLASSNO + `&farmerno=` + searchTerm.FARMERNO, 'GET');
      if (data.opData['Land']) {
        allDetails = data.opData['Land'];
      }
      let updatedColumns = [
        {
          header: '農地編號',
          field: 'TFLM_LANDNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_LANDNO']}</div>
          ),
        },
        {
          header: '所在縣市',
          field: 'TFLM_COUNTYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_COUNTYNAME']}</div>
          ),
        },
        {
          header: '所在鄉鎮',
          field: 'TFLM_TOWNNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_TOWNNAME']}</div>
          ),
        },
        {
          header: '地號資料',
          field: 'TFLM_LANDNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_LANDNAME']}</div>
          ),
        },
        {
          header: '田區名稱',
          field: 'TFLM_LANDSECTIONNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_LANDSECTIONNAME']}</div>
          ),
        },
        {
          header: '田區編號',
          field: 'TFLM_LANDSECTIONID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_LANDSECTIONID']}</div>
          ),
        },
        {
          header: '面積',
          field: 'TFLM_CULTUREAREA',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TFLM_CULTUREAREA']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '004') {
      let data = await fetchData(`${progApi}/GetCrop?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Crop']) {
        allDetails = data.opData['Crop'];
      }
      let updatedColumns = [
        {
          header: '作物編號',
          field: 'TCR_CROPID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TCR_CROPID']}</div>
          ),
        },
        {
          header: '作物名稱',
          field: 'TCR_CROPNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TCR_CROPNAME']}</div>
          ),
        },
        {
          header: 'L1名稱',
          field: 'TCR_DOMAINL1NAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TCR_DOMAINL1NAME']}</div>
          ),
        },
        {
          header: 'L2名稱',
          field: 'TCR_DOMAINL2NAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TCR_DOMAINL2NAME']}</div>
          ),
        },
        {
          header: 'L3名稱',
          field: 'TCR_DOMAINL3NAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TCR_DOMAINL3NAME']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '005') {
      let data = await fetchData(`${progApi}/GetBreed?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Breed']) {
        allDetails = data.opData['Breed'];
      }
      let updatedColumns = [
        {
          header: '作物',
          field: 'TBE_CROPNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBE_CROPNAME']}</div>
          ),
        },
        {
          header: '品種編號',
          field: 'TBE_BREEDNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBE_BREEDNO']}</div>
          ),
        },
        {
          header: '品種名稱',
          field: 'TBE_BREEDNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBE_BREEDNAME']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '006') {
      let data = await fetchData(`${progApi}/GetBrand?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Brand']) {
        allDetails = data.opData['Brand'];
      }
      let updatedColumns = [
        {
          header: '肥料編號',
          field: 'TBA_BRANDNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBA_BRANDNO']}</div>
          ),
        },
        {
          header: '肥料字號',
          field: 'TBA_BRANDID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBA_BRANDID']}</div>
          ),
        },
        {
          header: '商品名稱',
          field: 'TBA_BRANDNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBA_BRANDNAME']}</div>
          ),
        },
        {
          header: '工廠名稱',
          field: 'TBA_FACTORYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBA_FACTORYNAME']}</div>
          ),
        },
        {
          header: '公司名稱',
          field: 'TBA_COMPANYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TBA_COMPANYNAME']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '007') {
      let data = await fetchData(`${progApi}/GetPest?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Pest']) {
        allDetails = data.opData['Pest'];
      }
      let updatedColumns = [
        {
          header: '防治資材編號',
          field: 'TPP_PESTID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_PESTID']}</div>
          ),
        },
        {
          header: '防治資材名稱',
          field: 'TPP_PESTNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_PESTNAME']}</div>
          ),
        },
        {
          header: '商品名稱',
          field: 'TPP_BRANDNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_BRANDNAME']}</div>
          ),
        },
        {
          header: '劑型代碼',
          field: 'TPP_PTYPEID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_PTYPEID']}</div>
          ),
        },
        {
          header: '公司名稱',
          field: 'TPP_COMPANYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_COMPANYNAME']}</div>
          ),
        },
        {
          header: '含量內容',
          field: 'TPP_PESTAMT',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_PESTAMT']}</div>
          ),
        },
        {
          header: '混合註記',
          field: 'TPP_PESTMIXED',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_PESTMIXED']}</div>
          ),
        },
        {
          header: '總含量',
          field: 'TPP_COMPONENTQUALITY',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TPP_COMPONENTQUALITY']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '008') {
      let data = await fetchData(`${progApi}/GetPathogen?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Pathogen']) {
        allDetails = data.opData['Pathogen'];
      }
      let updatedColumns = [
        {
          header: '病蟲害編號',
          field: 'TP_PATHOGENNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TP_PATHOGENNO']}</div>
          ),
        },
        {
          header: '病蟲害名稱',
          field: 'TP_PATHOGENNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TP_PATHOGENNAME']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '009') {
      let data = await fetchData(`${progApi}/GetOtherproduct?classno=` + searchTerm.CLASSNO, 'GET');
      if (data.opData['Otherproduct']) {
        allDetails = data.opData['Otherproduct'];
      }
      let updatedColumns = [
        {
          header: '資材編號',
          field: 'TOP_OTHERNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_OTHERNO']}</div>
          ),
        },
        {
          header: '資材名稱',
          field: 'TOP_OTHERNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_OTHERNAME']}</div>
          ),
        },
        {
          header: '用途',
          field: 'TOP_OTHERPURPOSE',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_OTHERPURPOSE']}</div>
          ),
        },
        {
          header: '工廠名稱',
          field: 'TOP_FACTORYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_FACTORYNAME']}</div>
          ),
        },
        {
          header: '公司名稱',
          field: 'TOP_COMPANYNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_COMPANYNAME']}</div>
          ),
        },
        {
          header: '成分',
          field: 'TOP_COMPONENTNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_COMPONENTNAME']}</div>
          ),
        },
        {
          header: '總含量',
          field: 'TOP_COMPONENTQUALITY',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_COMPONENTQUALITY']}</div>
          ),
        },
        {
          header: '適用對象',
          field: 'TOP_OBJECTNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TOP_OBJECTNAME']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '010') {
      let data = await fetchData(`${progApi}/GetOpoperation?cropid=` + searchTerm.CROPID, 'GET');
      if (data.opData['Opoperation']) {
        allDetails = data.opData['Opoperation'];
      }
      let updatedColumns = [
        {
          header: '作物名稱',
          field: 'TT_CROPNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_CROPNAME']}</div>
          ),
        },
        {
          header: '作業編號',
          field: 'TT_OPERATIONTYPEID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_OPERATIONTYPEID']}</div>
          ),
        },
        {
          header: '作業名稱',
          field: 'TT_OPERATIONNAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_OPERATIONNAME']}</div>
          ),
        },
        {
          header: '作業類別名稱',
          field: 'TT_OPERATIONTYPENAME',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_OPERATIONTYPENAME']}</div>
          ),
        },
        {
          header: '工作項目',
          field: 'TT_OPERATIONID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_OPERATIONID']}</div>
          ),
        },
        {
          header: '是否為病蟲害',
          field: 'TT_PEST',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_PEST']}</div>
          ),
        },
        {
          header: '是否為施肥',
          field: 'TT_FERT',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_FERT']}</div>
          ),
        },
        {
          header: '是否為其他資材',
          field: 'TT_OTHER',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TT_OTHER']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '011') {
      let data = await fetchData(`${progApi}/GetResumed?farmerno=` + searchTerm.FARMERNO, 'GET');
      if (data.opData['Resumed']) {
        allDetails = data.opData['Resumed'];
      }
      let updatedColumns = [
        {
          header: '栽培批次',
          field: 'TRM_RESUMENO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_RESUMENO']}</div>
          ),
        },
        {
          header: '農民編號',
          field: 'TRM_FARMERNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_FARMERNO']}</div>
          ),
        },
        {
          header: '作物編號',
          field: 'TRM_CROPID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_CROPID']}</div>
          ),
        },
        {
          header: '品種編號',
          field: 'TRM_BREEDNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_BREEDNO']}</div>
          ),
        },
        {
          header: '農地編號',
          field: 'TRM_FLANDNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_FLANDNO']}</div>
          ),
        },
        {
          header: '農地面積',
          field: 'TRM_USEAREA',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_USEAREA']}</div>
          ),
        },
        {
          header: '更新日期',
          field: 'TRM_TAFTDATE',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRM_TAFTDATE']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    } else if (TAF_NO === '012') {
      let data = await fetchData(`${progApi}/GetResumedrecord?farmerno=` + searchTerm.FARMERNO + `&resumeno=` + searchTerm.RESUMENO, 'GET');
      if (data.opData['Resumedrecord']) {
        allDetails = data.opData['Resumedrecord'];
      }
      let updatedColumns = [
        {
          header: '栽培批次',
          field: 'TRR_RESUMENO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRR_RESUMENO']}</div>
          ),
        },
        {
          header: '履歷編號',
          field: 'TRR_RESUMERECORDNO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRR_RESUMERECORDNO']}</div>
          ),
        },
        {
          header: '日期',
          field: 'TRR_OPERATIONDATE',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRR_OPERATIONDATE']}</div>
          ),
        },
        {
          header: '工作項目',
          field: 'TRR_OPERATIONID',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRR_OPERATIONID']}</div>
          ),
        },
        {
          header: '備註',
          field: 'TRR_MEMO',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRR_MEMO']}</div>
          ),
        },
        {
          header: '描述',
          field: 'TRR_DESCRIPTION',
          template: 'custom',
          width: 'min-w-[120px]',
          customRender: (row) => (
            <div className="text-center">{row['TRR_DESCRIPTION']}</div>
          ),
        },
      ];
      setColumns(updatedColumns);
    }

    for (let k in allDetails) {
      allDetails[k].ROWSEQ = Number(k);
      allDetails[k].ROWSEQ_O = Number(k);
    }
    return allDetails;
  }
  //#endregion
  
  const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  }

  const handleFarmerChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?famerno=` + item.KEY, 'GET');

    if (initData.opData['RESUME_DL']) {
      setResumeDL(initData.opData['RESUME_DL']);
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
    fetchSearchData(); 
    handleGoBack(goBackAndResetData, false);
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
    const msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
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

        setSelectedRowId(rowIndex === -1 ? tempValue.length - 1 : rowIndex);
        setActiveIndex(0);
        setCurrentPage('master', newPage);
        setCurrentPage('detail', 1);
      } catch (err) {
        console.log(err);
      }
    };

    handleGoBack(doSwitch, false);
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

  const fetchUploadData = async () => {
    data = await fetchData(`${progApi}/Upload`, 'GET');
    console.log('fetchUploadData', data);
  };

  const fetchDownloadData = async () => {
    try {
      dispatch(setLoading(true));
      let searchTerm = getValues('searchTerm')
      let data = null;
      if (TAF_NO === '001') {
        data = await fetchData(`${progApi}/DownloadClass`, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '002') {
        data = await fetchData(`${progApi}/DownloadFarmer?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '003') {
        data = await fetchData(`${progApi}/DownloadLand?classno=` + searchTerm.CLASSNO + `&farmerno=` + searchTerm.FARMERNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '004') {
        data = await fetchData(`${progApi}/DownloadCrop?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '005') {
        data = await fetchData(`${progApi}/DownloadBreed?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '006') {
        data = await fetchData(`${progApi}/DownloadBrand?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '007') {
        data = await fetchData(`${progApi}/DownloadPest?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '008') {
        data = await fetchData(`${progApi}/DownloadPathogen?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '009') {
        data = await fetchData(`${progApi}/DownloadOtherproduct?classno=` + searchTerm.CLASSNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '010') {
        data = await fetchData(`${progApi}/DownloadOpoperation?cropid=` + searchTerm.CROPID, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '011') {
        data = await fetchData(`${progApi}/DownloadResumed?farmerno=` + searchTerm.FARMERNO, 'GET');
        console.log('fetchDownloadData', data);
      } else if (TAF_NO === '012') {
        data = fetchData(`${progApi}/DownloadResumedrecord?farmerno=` + searchTerm.FARMERNO + `&resumeno=` + searchTerm.RESUMENO, 'GET');
        await wait();
        console.log('fetchDownloadData', data);
      }
      if (data && data.message && data.message != '') {
        swalFailedMsg(data.message);
      } else {
        let allDetails = await getData(TAF_NO);
        const editedDetail = addCheckedProperty(allDetails);
        const newEditedDetail = structuredClone(editedDetail);
  
        console.log(newEditedDetail);
        // 渲染畫面資料
        reset({
          ...getValues(),
          detail: editedDetail, // detail API取回的資料
          editedDetail: newEditedDetail, // Tab 1 的用戶編輯資料
        });
        swalSuccessMsg();
      }
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
      setShowDownloadModal(false);
    }
  };

  const wait = () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("");
      }, 10000);
    });
  }

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button leftIcon={faRefresh} label="更新" className="" onClick={fetchSearchData} />
    </div>
  );
  const startTemplate1 = (
    <div className="flex gap-2">
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className="" onClick={()=>{
        if (TAF_NO !== '001') {
          setShowSearchModal(true);
        } else {
          search();
        }
      }} />
      {/* <Button leftIcon={faFloppyDisk} label="儲存" className="" onClick={fetchEditData} /> */}
      <Button leftIcon={faDownload} label="下載" className="" onClick={()=>{
        if (TAF_NO !== '001') {
          setShowDownloadModal(true);
        } else {
          fetchDownloadData();
        }
      }} />
      {/* {TAF_NO !== '011' && (
        <Button leftIcon={faDownload} label="下載紀錄並匯入動態農聯" className="" onClick={()=>{
          fetchUploadData();
        }} />
      )} */}
      <Button
        leftIcon={faCircleArrowLeft}
        label="返回"
        className=" w-[104px]"
        onClick={() => goBack()}
      />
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
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} />}>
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
            toolbar={<Toolbar title={title} start={startTemplate1} />}
          >
            <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className="">
                <Table
                  tableName="editedDetail"
                  columns={columns}
                  data={editedDetail}
                  methods={methods}
                  isShowButtonPanel={false}
                  currentPage={currentPageMap.detailCurrentPage}
                  setCurrentPage={(page) => setCurrentPage('detail', page)}
                  itemsPerPage={itemsPerPageMap.detailItemsPerPage}
                  handlePageChange={(newPage, newItemsPerPage) =>
                    handlePageChange('detail', newPage, newItemsPerPage)
                  }
                />
              </div>
            </div>
          </MainPage>
        </div>
      )}
      
      {showSearchModal && (
        <Modal
          show={showSearchModal}
          setShow={setShowSearchModal}
          title="搜尋"
          footer="false"
        >
            <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '002' || TAF_NO === '003' || TAF_NO === '004' || 
              TAF_NO === '005' || TAF_NO === '006' || TAF_NO === '007' || 
              TAF_NO === '008' || TAF_NO === '009'
              ) && (
              <Label 
                label={'組織名稱'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.CLASSNO')}
              >
                <Controller
                  name={`searchTerm.CLASSNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                        title='--請選擇--'
                        field={field}
                        data={classDL}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
              )}
              </div>
              </div>
              <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '003' || TAF_NO === '011' || TAF_NO === '012') && (
              <Label 
                label={'組織成員'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.FARMERNO')}
              >
                <Controller
                  name={`searchTerm.FARMERNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                        title='--請選擇--'
                        field={field}
                        data={farmerDL}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleFarmerChange}
                    />
                  )}
                />
              </Label>
              )}
              </div>
              </div>
              <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '010') && (
              <Label 
                label={'作物名稱'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.CROPID')}
              >
                <Controller
                  name={`searchTerm.CROPID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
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
              )}
              </div>
              </div>
              <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '012') && (
              <Label 
                label={'栽培批次編號'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.RESUMENO')}
              >
                <Controller
                  name={`searchTerm.RESUMENO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                        title='--請選擇--'
                        field={field}
                        data={resumeDL}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
              )}
              </div>
              </div>
          <div className="flex gap-2">
            <Button
              className="bg-blue-500 text-white w-30 mt-5"
              label={'搜尋'}
              leftIcon={faMagnifyingGlass}
              onClick={search}
            />
          </div>
        </Modal>
      )}
      {showDownloadModal && (
        <Modal
          show={showDownloadModal}
          setShow={setShowDownloadModal}
          title="下載"
          footer="false"
        >
            <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '002' || TAF_NO === '003' || TAF_NO === '004' || 
              TAF_NO === '005' || TAF_NO === '006' || TAF_NO === '007' || 
              TAF_NO === '008' || TAF_NO === '009'
              ) && (
              <Label 
                label={'組織名稱'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.CLASSNO')}
              >
                <Controller
                  name={`searchTerm.CLASSNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                        title='--請選擇--'
                        field={field}
                        data={classDL}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
              )}
              </div>
              </div>
              <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '003' || TAF_NO === '011' || TAF_NO === '012') && (
              <Label 
                label={'組織成員'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.FARMERNO')}
              >
                <Controller
                  name={`searchTerm.FARMERNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                        title='--請選擇--'
                        field={field}
                        data={farmerDL}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleFarmerChange}
                    />
                  )}
                />
              </Label>
              )}
              </div>
              </div>
              <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '010') && (
              <Label 
                label={'作物名稱'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.CROPID')}
              >
                <Controller
                  name={`searchTerm.CROPID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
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
              )}
              </div>
              </div>
              <div className="flex flex-col">
              <div className="flex py-3">
              {(TAF_NO === '012') && (
              <Label 
                label={'栽培批次編號'} 
                className=" col-span-2 px-2"
                value={watch('searchTerm.RESUMENO')}
              >
                <Controller
                  name={`searchTerm.RESUMENO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                        title='--請選擇--'
                        field={field}
                        data={resumeDL}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
              )}
              </div>
              </div>
          <div className="flex gap-2">
            <Button
              className="bg-blue-500 text-white w-30 mt-5"
              label={'下載'}
              leftIcon={faDownload}
              onClick={fetchDownloadData}
            />
          </div>
        </Modal>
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
        </Search>
      )}
    </div>
  );
};
export default MD;
