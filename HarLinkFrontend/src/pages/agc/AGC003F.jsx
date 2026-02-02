// 程式名稱: 栽培批次維護
// 系統代號: AGC003F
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
import { width } from '@fortawesome/free-solid-svg-icons/fa0';
import { faFilePen } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    CBM_CROPBATCHNAME: '',
    CBM_FARMERNO: '',
    CBM_BATCHYEAR: '',
    CBM_BATCHKIND: '',
    CBM_CROPID: '',
    CBM_BREEDID: '',
    CBM_OPERATIONSCHEDULNO: '',
    CBM_WORKSCHEDULNO: '',
    CBM_BEGINDATE: null,
    CBM_ENDDATE: null,
    CBM_EXPECTHARVESTDATE: null,
    CBM_ACTUALHARVESTDATE: null,
    CBM_EXPECTHARVESTWEIGHT: '',
    CBM_TAFTSUBPRODUCTCODE: '',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '作物名稱', field: 'CBM_CROPNAME', width: 'min-w-[150px]' },
    { header: '農民', field: 'CBM_FARMERNAME', width: 'min-w-[150px]' },
    { header: '栽培批次名稱', field: 'CBM_CROPBATCHNAME', width: 'min-w-[150px]' },
    { header: '品種', field: 'CBM_BREEDNAME', width: 'min-w-[150px]' },
    { header: '期作', field: 'CBM_TAFTSUBPRODUCTNAME', width: 'min-w-[150px]' },
    {
      header: '是否履歷下載',
      field: 'CBM_TAFTYN',
      width: 'min-w-[150px]',
      template: 'custom',
      customRender: (row) => (<div className="text-center">{row['CBM_TAFTYN']==='Y'?'是':'否'}</div>),
    },
    { header: '狀態', field: 'CBM_BATCHSTATUSNAME', width: 'min-w-[150px]' },
    {
      header: '新增紀錄',
      field: '',
      width: 'min-w-[150px]',
      template: 'custom',
      customRender: (row) => (
        <div className="flex justify-center items-center gap-2">
          <button
            className={`flex bg-primary text-white justify-center items-center w-auto h-auto rounded-md px-2 py-1`}
            onClick={(event) => {openWorkModal(row)}}
            label='新增'
          >新增
          </button>
        </div>
      ),
    },
    {
      header: '查看紀錄',
      field: '',
      width: 'min-w-[150px]',
      template: 'custom',
      customRender: (row) => (
        <div className="flex justify-center items-center gap-2">
          <button
            className={`flex bg-primary text-white justify-center items-center w-auto h-auto rounded-md px-2 py-1`}
            onClick={(event) => {openWorkDetailModal(row)}}
            label='查看'
          >查看
          </button>
        </div>
      ),
    },
  ];

  const [initWorkMDataValue, setInitWorkMDataValue] = useState([]);

  const openWorkModal = async (rowData) => {
    dispatch(setLoading(true));
    setIsOp(false);
    setIsPEST(false);
    setIsBRAND(false);
    console.log(rowData);
    setActiveTabIndex(0);
    const newEditMData = structuredClone(rowData);

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };
    const allDetails = await fetchData(`${progApi}/detail`, 'POST', combineData);
    const editedDetails = addCheckedProperty(allDetails);
    const newEditedDetail = structuredClone(editedDetails);
    const editedDetail = newEditedDetail[0];

    let LANDIDs = [];
    for (let k in editedDetail) {
      LANDIDs.push(editedDetail[k].CBL_LANDID);
    }
    setValue('LANDIDs', LANDIDs);

    const data = await fetchData(`${progApi2}/GetCropbatchData?CROPBATCHNO=` + newEditMData.CBM_CROPBATCHNO, 'GET');
    let CBM_FARMID = '';
    let CBM_CROPID = '';
    if (data.opData['CROPBATCH_DATA']) {
      CBM_FARMID = data.opData['CROPBATCH_DATA'][0].CBM_FARMID.toString();
      CBM_CROPID = data.opData['CROPBATCH_DATA'][0].CBM_CROPID.toString();
    }
    await handleWorkFarmChange(newEditMData.CBM_CROPBATCHNO, CBM_FARMID, CBM_CROPID);

    const initWorkMDataValue = [{
      CBO_FARMID: CBM_FARMID,
      CBO_LANDID: null,
      CBO_FARMERNO: newEditMData.CBM_FARMERNO,
      CBO_CROPBATCHNAME: newEditMData.CBM_CROPBATCHNAME,
      CBO_CROPBATCHNO: newEditMData.CBM_CROPBATCHNO,
      CBO_OPERATIONTYPEID: '',
      CBO_OPERATIONID: '',
      CBO_OPERATIONNAME: '',
      CBO_ESTIMATEDDATE: toDateString(new Date()),
      CBO_OPOPERATIONDATE: null,
      CBO_QTY: 0,
      CBO_WATERQTY: 0,
      CBO_HARVESTQTY: 0,
      CBO_EXPECTHARVESTWEIGHT: 0,
      CBO_OPERATIONSTATUS: '00',
      CBO_CANCELYN: false,
      CBO_MEMO: '',
      editedDetail: [], // 清除表單資料
      editedDetail2: [], // 清除表單資料
      editedDetail3: [], // 清除表單資料
    }];
    setInitWorkMDataValue(initWorkMDataValue[0]);
    // 渲染畫面資料
    reset({
      ...getValues(),
      editedWorkMData: initWorkMDataValue, // M檔的用戶編輯資料
    });
    setIsWorkEdit(false);
    setShowWorkModal(true);
    dispatch(setLoading(false));
  }

  const openWorkModal2 = async () => {
    console.log(selectedRowData);
    setActiveTabIndex(0);
    const newEditMData = structuredClone(selectedRowData);
    const data = await fetchData(`${progApi2}/GetCropbatchData?CROPBATCHNO=` + newEditMData.CBM_CROPBATCHNO, 'GET');
    let CBM_FARMID = '';
    let CBM_CROPID = '';
    if (data.opData['CROPBATCH_DATA']) {
      CBM_FARMID = data.opData['CROPBATCH_DATA'][0].CBM_FARMID.toString();
      CBM_CROPID = data.opData['CROPBATCH_DATA'][0].CBM_CROPID.toString();
    }
    await handleWorkFarmChange(newEditMData.CBM_CROPBATCHNO, CBM_FARMID, CBM_CROPID);

    const initWorkMDataValue = [{
      CBO_FARMID: CBM_FARMID,
      CBO_LANDID: null,
      CBO_FARMERNO: newEditMData.CBM_FARMERNO,
      CBO_CROPBATCHNAME: newEditMData.CBM_CROPBATCHNAME,
      CBO_CROPBATCHNO: newEditMData.CBM_CROPBATCHNO,
      CBO_OPERATIONTYPEID: '',
      CBO_OPERATIONID: '',
      CBO_OPERATIONNAME: '',
      CBO_ESTIMATEDDATE: toDateString(new Date()),
      CBO_OPOPERATIONDATE: null,
      CBO_QTY: 0,
      CBO_WATERQTY: 0,
      CBO_HARVESTQTY: 0,
      CBO_EXPECTHARVESTWEIGHT: 0,
      CBO_OPERATIONSTATUS: '00',
      CBO_CANCELYN: false,
      CBO_MEMO: '',
      editedDetail: [], // 清除表單資料
      editedDetail2: [], // 清除表單資料
      editedDetail3: [], // 清除表單資料
    }];
    setInitWorkMDataValue(initWorkMDataValue[0]);
    // 渲染畫面資料
    reset({
      ...getValues(),
      editedWorkMData: initWorkMDataValue, // M檔的用戶編輯資料
    });
    setShowWorkModal(true);
  }

  const [isWorkEdit, setIsWorkEdit] = useState(false); //isShow修改按鈕
  const [editedOldDetail, setEditedOldDetail] = useState([]); 
  const [editedOldDetail2, setEditedOldDetail2] = useState([]); 
  const [editedOldDetail3, setEditedOldDetail3] = useState([]); 
  const openWorkEditModal = async (record) => {
    dispatch(setLoading(true));
    const data = await fetchData(`${progApi2}/GetCropbatchData?CROPBATCHNO=` + record.CBO_CROPBATCHNO, 'GET');
    let CBM_FARMID = '';
    let CBM_CROPID = '';
    if (data.opData['CROPBATCH_DATA']) {
      CBM_FARMID = data.opData['CROPBATCH_DATA'][0].CBM_FARMID.toString();
      CBM_CROPID = data.opData['CROPBATCH_DATA'][0].CBM_CROPID.toString();
    }
    await handleWorkFarmChange(record.CBO_CROPBATCHNO, CBM_FARMID, CBM_CROPID);
    const initData = await fetchData(`${progApi2}/DL?FARM_ID=` + record.CBO_FARMID + `&OPERATIONTYPE=` + record.CBO_OPERATIONTYPEID, 'GET');
    setWorkInitData(initData);
    if (initData.opData['OPERATIONID_DL']) {
      setOperationWorkColumns(initData.opData['OPERATIONID_DL']);
    }
    let updatedColumns = [...workColumns];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setWorkColumns(updatedColumns);
    handleWorkOperation(record.CBO_OPERATIONID, initData);
    const initWorkMDataValue = [{
          CBO_BATCHOPERATIONNO: record.CBO_BATCHOPERATIONNO,
          CBO_FARMID: record.CBO_FARMID,
          CBO_LANDID: record.CBO_LANDID,
          CBO_FARMERNO: record.CBO_FARMERNO,
          CBO_CROPBATCHNAME: record.CBO_CROPBATCHNAME,
          CBO_CROPBATCHNO: record.CBO_CROPBATCHNO,
          CBO_OPERATIONTYPEID: record.CBO_OPERATIONTYPEID,
          CBO_OPERATIONID: record.CBO_OPERATIONID,
          CBO_OPERATIONNAME: record.CBO_OPERATIONNAME,
          CBO_ESTIMATEDDATE: toDateString(new Date(record.CBO_ESTIMATEDDATE)),
          CBO_OPOPERATIONDATE: toDateString(new Date(record.CBO_OPOPERATIONDATE)),
          CBO_QTY: record.CBO_QTY,
          CBO_WATERQTY: record.CBO_WATERQTY,
          CBO_HARVESTQTY: record.CBO_HARVESTQTY,
          CBO_EXPECTHARVESTWEIGHT: record.CBO_EXPECTHARVESTWEIGHT,
          CBO_OPERATIONSTATUS: record.CBO_OPERATIONSTATUS,
          CBO_CANCELYN: record.CBO_CANCELYN === 'Y',
          CBO_MEMO: record.CBO_MEMO,
          editedDetail: record.allDetails[0], // 清除表單資料
          editedDetail2: record.allDetails[1], // 清除表單資料
          editedDetail3: record.allDetails[2], // 清除表單資料
        }];

        setEditedOldDetail(structuredClone(record.allDetails[0]));
        setEditedOldDetail2(structuredClone(record.allDetails[1]));
        setEditedOldDetail3(structuredClone(record.allDetails[2]));
        reset({
          ...getValues(),
          editedWorkMData: initWorkMDataValue, // M檔的用戶編輯資料
        });
    setIsWorkEdit(true);
    setShowWorkModal(true);
    dispatch(setLoading(false));
  }

  const openWorkDeleteModal = async (record) => {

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
        try {
          dispatch(setLoading(true));
          const combineData =  {
            searchData: workInitData.searchData,
            prog_No: '',
            prog_Id: '',
            userId: '',
            type: 'DEL_D_ALL',
            masterRow: {
              oldRow: record,
              newRow: null
            },
            masterRows: [],
            details: []
          };
          console.log(combineData);
          const deleteData = await fetchData(`${progApi2}/Delete`, 'POST', combineData);
          deleteData && swalSuccessMsg();
        } catch (err) {
          console.error(err);
          swalFailedMsg();
        } finally {
          const newEditMData = structuredClone(selectedRowData);
          openWorkDetailModal(newEditMData);
        }
      }
    });
  }

  const [selectedRowData, setSelectedRowData] = useState(null);
  const [workM, setWorkM] = useState([]);
  const openWorkDetailModal = async (rowData) => {
    console.log(rowData);
    dispatch(setLoading(true));
    setWorkM([]);
    const newEditMData = structuredClone(rowData);
    setSelectedRowData(newEditMData);
    const data = {
      CBO_CROPBATCHNO: newEditMData.CBM_CROPBATCHNO.toString()
    };

    const searchData = await fetchData(`${progApi2}/Search`, 'POST', data);
    const masterDatas = searchData.masterData;

    for (let k in masterDatas) {
      console.log(masterDatas[k]);

      const initData = await fetchData(`${progApi2}/DL?FARM_ID=` + masterDatas[k].CBO_FARMID + `&OPERATIONTYPE=` + masterDatas[k].CBO_OPERATIONTYPEID, 'GET');
      let operationColumns = initData.opData['OPERATIONID_DL'];
      let item = null;
      for (let j in operationColumns) {
        if (operationColumns[j].KEY === masterDatas[k].CBO_OPERATIONID) {
          item = operationColumns[j];
          break;
        }
      }
      masterDatas[k].TYPE = 0;
      if (item) {
        if(item.CO_FERTYN === 'Y') {
          masterDatas[k].TYPE = 1;
        }else if(item.CO_PESTYN === 'Y') {
          masterDatas[k].TYPE = 2;
        }else if(item.CO_OTHERYN === 'Y') {
          masterDatas[k].TYPE = 3;
        }
      }

      const data1 = {
        masterRow: {
          newRow: null,
          oldRow: masterDatas[k]
        }
      };
      const allDetails = await fetchData(`${progApi2}/detail`, 'POST', data1);
      console.log(allDetails);
      masterDatas[k].allDetails = allDetails;
    }
    console.log(masterDatas);
    setWorkM(masterDatas);
    setShowWorkDetailModal(true);
    dispatch(setLoading(false));
  }


  const progApi = 'AGC003F';
  const progApi2 = 'AGF003F';
  const title = '栽培批次維護';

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
  const [showWorkModal, setShowWorkModal] = useState(false); //是否顯示
  const [showWorkDetailModal, setShowWorkDetailModal] = useState(false); //是否顯示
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
  const [currentWorkPageMap, setCurrentWorkPageMap] = useState({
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
  const [itemsWorkPerPageMap, setItemsWorkPerPageMap] = useState({
    masterItemsPerPage: 10, // 預設表格每頁顯示筆數
    detailItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail2ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail3ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
  });
  const [activeIndex, setActiveIndex] = useState(0); //Tab切換的index
  const [columnsIndex, setColumnsIndex] = useState(0);
  const [farmColumns, setFarmColumns] = useState([]); 
  const [statusColumns, setStatusColumns] = useState([]); 
  const [cropColumns, setCropColumns] = useState([]); 
  const [breedColumns, setBreedColumns] = useState([]); 
  const [famerNoColumns, setFamerNoColumns] = useState([]); 
  const [famerColumns, setFamerColumns] = useState([]); 
  const [periodColumns, setPeriodColumns] = useState([]); 
  const [farmlandColumns, setFarmlandColumns] = useState([]);
  const [operationschedulnoColumns, setOperationschedulnoColumns] = useState([]); 

  const [FARM_ID, setFARM_ID] = useState('0'); 
  const [FAMERNO_NO, setFAMERNO_NO] = useState('0'); 
  const [CROP_ID, setCROP_ID] = useState('0'); 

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

  useEffect(() => {
    console.log("FARM_ID:", FARM_ID);
  }, [FARM_ID]);
  useEffect(() => {
    console.log("FAMERNO_NO:", FAMERNO_NO);
  }, [FAMERNO_NO]);
  useEffect(() => {
    console.log("CROP_ID:", CROP_ID);
  }, [CROP_ID]);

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
            
        const editedWorkMDatas = watch('editedWorkMData');
        for (let k in editedWorkMDatas[activeTabIndex].editedDetail3) {
          if (editedWorkMDatas[activeTabIndex].editedDetail3[k].ROWSEQ_O === columnsIndex) {
            editedWorkMDatas[activeTabIndex].editedDetail3[k].CBOI_PICTUREPATH = response[0];
          }
        }
        setValue('editedWorkMData', editedWorkMDatas);

        setWorkColumns3((prevColumns) =>
          prevColumns.map((col) =>
            col.field === 'CBOI_PICTUREPATH' ? { ...col } : col
          )
        );

        console.log("成功:", response);
      } catch (error) {
        console.error("錯誤:", error);
      }
  };

  const handleLandChange = async (item) => {
    const initData = await fetchData(`${progApi}/LAND?LAND_ID=` + item.KEY, 'GET');
    let i = 0;
    let isError = false;
    if (initData.opData['LAND']) {
      let editedDetail = getValues(`editedDetail`);
      for (let k in editedDetail) {
        if (item.KEY && item.KEY !== '' && item.KEY === editedDetail[k].CBL_LANDID) {
          if (i === 0) {
            editedDetail[k].SECTSTR = initData.opData['LAND'][0].SECTSTR;
            editedDetail[k].FLM_LANDNO = initData.opData['LAND'][0].FLM_LANDNO;
            editedDetail[k].CBL_REGIONNAME = initData.opData['LAND'][0].CBL_REGIONNAME;
            //editedDetail[k].CBOT_OPERATIONHOUR = initData.opData['LAND'][0].CBOT_OPERATIONHOUR;
            editedDetail[k].FLM_CULTUREAREA = initData.opData['LAND'][0].FLM_CULTUREAREA;
          } else {
            editedDetail[k].CBL_LANDID = '';
            editedDetail[k].SECTSTR = '';
            editedDetail[k].FLM_LANDNO = '';
            editedDetail[k].CBL_REGIONNAME = '';
            //editedDetail[k].CBOT_OPERATIONHOUR = '';
            editedDetail[k].FLM_CULTUREAREA ='';
            isError = true;
          }

          i++;
        }
      }
      if (isError) {
        swalFailedMsg('農地不可重複選擇');
      }
      setValue(`editedDetail`, editedDetail);
    }

    // let farmlandColumns = [];
    // let FARMLAND_DL = getValues('FARMLAND_DL');
    
    // if (item.KEY && item.KEY !== '') {
    //   for (let k in FARMLAND_DL) {
    //     if (FARMLAND_DL[k].KEY !== item.KEY) {
    //       farmlandColumns.push(FARMLAND_DL[k]);
    //     }
    //   }
    // } else {
    //   for (let i in FARMLAND_DL) {
    //     for (let k in editedDetail) {
    //       if (FARMLAND_DL[i].KEY !== editedDetail[k].CBL_LANDID) {
    //         farmlandColumns.push(FARMLAND_DL[i]);
    //       }
    //     }
    //   }
    // }
    // let updatedColumns = [...columns];
    // // 根據optionsName動態地把選項設置到options中
    // updatedColumns.forEach((col) => {
    //   if (farmlandColumns) {
    //     col.options = farmlandColumns; // 把選項資料放進options中
    //   }
    // }); 

    // setColumns(updatedColumns);
  }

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
      header: '農地',
      field: 'CBL_LANDID',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'FARMLAND_DL', 
      handleParentChange: handleLandChange
    },
    {
      header: '對應履歷地號',
      field: 'FLM_LANDNO',
      width: 'min-w-[150px]',
      customRender: (row) => (<div className="text-center">{row['SECTSTR'] + row['FLM_LANDNO']}</div>),
    },
    {
      header: '田區',
      field: 'CBL_REGIONNAME',
      width: 'min-w-[150px]',
    },
    {
      header: '農地面積(平方公尺)',
      field: 'FLM_CULTUREAREA',
      width: 'min-w-[150px]',
    },
    {
      header: '已種植',
      field: 'CBOT_OPERATIONHOUR',
      width: 'min-w-[150px]',
    },
    {
      header: '種植面積',
      field: 'CBL_PLACECROPAREA',
      template: 'input',
      width: 'min-w-[200px]',
    },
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
    // 搜尋條件初始值
    CBM_FARMID: '',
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
      editedDetail3: [], // tab 3 的明細資料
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
  const workDetailDataHook1 = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'workEditedDetail1',
  });
  const workDetailDataHook2 = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'workEditedDetail2',
  });
  const workDetailDataHook3 = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'workEditedDetail3',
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
        if (initData.opData['FAMERNO_DL']) {
          setFamerNoColumns(initData.opData['FAMERNO_DL']);
        }
        if (initData.opData['BATCH_STATUS_DL']) {
          setStatusColumns(initData.opData['BATCH_STATUS_DL']);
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
    
    const fetchWorkInitData = async () => {
      try {
        dispatch(setLoading(true));
        const initData = await fetchData(`${progApi2}/Init`, 'GET');
        setWorkInitData(initData);

        if (initData.opData['WEIGHT_UNIT_DL']) {
          setUnitWorkColumns(initData.opData['WEIGHT_UNIT_DL']);
        }

        let updatedColumns = [...workColumns];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 

        setWorkColumns(updatedColumns);

        let updatedColumns2 = [...workColumns2];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns2.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 

        setWorkColumns2(updatedColumns2);

        let newData = addCheckedProperty(initData.masterData);

        const { masterWorkData, ...rest } = getValues();
        reset({
          ...rest,
          emptyWorkRow: initData.details,
        });
      } catch (err) {
        console.log(err.message);
        swalErrorMsg();
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchInitData();
    fetchWorkInitData();
  }, []);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    rowData.CBM_FARMID = rowData.CBM_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.CBM_FARMID + `&FAMERNO_NO=` + rowData.CBM_FARMERNO + `&CROP_ID=` + rowData.CBM_CROPID, 'GET');
    setInitData(initData);
    if (initData.opData['CROP_DL']) {
      setCropColumns(initData.opData['CROP_DL']);
    }
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
      setValue('FARMLAND_DL', initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['BREED_DL']) {
      setBreedColumns(initData.opData['BREED_DL']);
    }
    if (initData.opData['PERIOD_DL']) {
      setPeriodColumns(initData.opData['PERIOD_DL']);
    }
    if (initData.opData['OPERATIONSCHEDULNO_DL']) {
      setOperationschedulnoColumns(initData.opData['OPERATIONSCHEDULNO_DL']);
    }
    setFARM_ID(rowData.CBM_FAMERID);
    setFAMERNO_NO(rowData.CBM_FARMERNO);
    setCROP_ID(rowData.CBM_CROPID);
    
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
      if (newEditMData.CBM_BEGINDATE) {
        const date = new Date(newEditMData.CBM_BEGINDATE);
        newEditMData.CBM_BEGINDATE = toDateString(date);
      }
      if (newEditMData.CBM_ENDDATE) {
        const date = new Date(newEditMData.CBM_ENDDATE);
        newEditMData.CBM_ENDDATE = toDateString(date);
      }
      if (newEditMData.CBM_EXPECTHARVESTDATE) {
        const date = new Date(newEditMData.CBM_EXPECTHARVESTDATE);
        newEditMData.CBM_EXPECTHARVESTDATE = toDateString(date);
      }
      if (newEditMData.CBM_ACTUALHARVESTDATE) {
        const date = new Date(newEditMData.CBM_ACTUALHARVESTDATE);
        newEditMData.CBM_ACTUALHARVESTDATE = toDateString(date);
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
    if (initData.opData['CROP_DL']) {
      setCropColumns(initData.opData['CROP_DL']);
    }
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
      setValue('FARMLAND_DL', initData.opData['FARMLAND_DL']);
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

  const handleFarmerChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FAMERNO_NO=` + item.KEY + `&CROP_ID=` + CROP_ID, 'GET');
    setFAMERNO_NO(item.KEY);
    setInitData(initData);
    if (initData.opData['CROP_DL']) {
      setCropColumns(initData.opData['CROP_DL']);
    }
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
      setValue('FARMLAND_DL', initData.opData['FARMLAND_DL']);
      setValue('editedDetail', []);
    }
    if (initData.opData['OPERATIONSCHEDULNO_DL']) {
      setOperationschedulnoColumns(initData.opData['OPERATIONSCHEDULNO_DL']);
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

  const handleWorkschedulnoChange = async (item) => {;
  }

  const handleCropChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?CROP_ID=` + item.KEY + `&FAMERNO_NO=` + FAMERNO_NO, 'GET');
    setCROP_ID(item.KEY);
    if (initData.opData['BREED_DL']) {
      setBreedColumns(initData.opData['BREED_DL']);
    }
    if (initData.opData['PERIOD_DL']) {
      setPeriodColumns(initData.opData['PERIOD_DL']);
    }
    if (initData.opData['OPERATIONSCHEDULNO_DL']) {
      setOperationschedulnoColumns(initData.opData['OPERATIONSCHEDULNO_DL']);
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
    // const newDetailData3 = buildDetailData3(data, initData, oldDetailValue3, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: newDetailData2
    });
    // combineData.details.push({
    //   id: '2',
    //   rows: newDetailData3
    // });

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
    console.log('onEdit 資料:', data);
    const oldDetailValue = methods.getValues('detail')[0];
    const oldDetailValue2 = methods.getValues('detail')[1];
    const oldDetailValue3 = methods.getValues('detail')[2];
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    const newDetailData2 = buildDetailData2(data, initData, oldDetailValue2, true);
    // const newDetailData3 = buildDetailData3(data, initData, oldDetailValue3, true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
    combineData.details.push({
      id: '1',
      rows: newDetailData2
    });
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

  // 分頁控制
  const handleWorkPageChange = (tableKey, newPage, newItemsPerPage) => {
    // 確保 tableKey 是正確的表格類型
    const itemsPerPageKey = `${tableKey}ItemsPerPage`;
    const currentPageKey = `${tableKey}CurrentPage`;

    // 更新分頁數量（若有傳入新值）
    setItemsWorkPerPageMap((prev) => ({
      ...prev,
      [itemsPerPageKey]: newItemsPerPage || prev[itemsPerPageKey],
    }));

    // 更新當前頁碼
    setCurrentWorkPageMap((prev) => ({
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
    if (editedMData.CBM_FARMID === '') {
      return '農場名稱不可空白';
    }
    return '';
  };

  const [workInitData, setWorkInitData] = useState(); // API拿回的initData
  const [unitWorkColumns, setUnitWorkColumns] = useState([]); 
  const [operationtypeWorkColumns, setOperationtypeWorkColumns] = useState([]); 
  const [operationWorkColumns, setOperationWorkColumns] = useState([]); 
  const [prescriptionWorkColumns, setPrescriptionWorkColumns] = useState([]); 
  
  const [workColumns, setWorkColumns] = useState([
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
  const [workColumns2, setWorkColumns2] = useState([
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
  const [workColumns3, setWorkColumns3] = useState([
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
    console.log("workColumns3:", workColumns3); // 檢查是否有 handleParentChange
  }, [workColumns3]);
  
  const [workCropID, setWorkCropID] = useState(''); 
  const [workFarmID, setWorkFarmID] = useState(''); 
  useEffect(() => {
    console.log("workCropID:", workCropID); // 檢查是否有 handleParentChange
  }, [workCropID]);
  useEffect(() => {
    console.log("workFarmID:", workFarmID); // 檢查是否有 handleParentChange
  }, [workFarmID]);

  const handleWorkFarmChange = async (CROPBATCHNO, FARM_ID, CROP_ID) => {
    const initData = await fetchData(`${progApi2}/DL?CROPBATCHNO=` + CROPBATCHNO + `&FARM_ID=` + FARM_ID + `&CROP_ID=` + CROP_ID, 'GET');
    setWorkInitData(initData);
    setWorkCropID(CROP_ID);
    setWorkFarmID(FARM_ID);
    if (initData.opData['OPERATIONTYPEID_DL']) {
      setOperationtypeWorkColumns(initData.opData['OPERATIONTYPEID_DL']);
    }
    if (initData.opData['OPERATIONID_DL']) {
      setOperationWorkColumns(initData.opData['OPERATIONID_DL']);
    }
    let updatedColumns = [...workColumns];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setWorkColumns(updatedColumns);

    let updatedColumns2 = [...workColumns2];
    // 根據optionsName動態地把選項設置到options中
    updatedColumns2.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setWorkColumns2(updatedColumns2);
  }

  const handleWorkPrescription = async (FARM_ID, CROP_ID, TYPE) => {
    const initData = await fetchData(`${progApi2}/DL?FARM_ID=` + FARM_ID + `&CROP_ID=` + CROP_ID + `&TYPE=` + TYPE, 'GET');
    if (initData.opData['PRESCRIPTION_DL']) {
      setPrescriptionWorkColumns(initData.opData['PRESCRIPTION_DL']);
    }
  }
  
  const handleWorkPrescriptionChange = async (item) => {
    const initData = await fetchData(`${progApi2}/PRESCRIPTION?PRESCRIPTIONNO=` + item.KEY, 'GET');
    if (initData.opData['PRESCRIPTION']) {
      let editedWorkMData = getValues(`editedWorkMData[${activeTabIndex}]`);
      editedWorkMData.editedDetail2 = [];
      for (let k in initData.opData['PRESCRIPTION']) {
        let data = {
          CBOM_PESTNO: Number(initData.opData['PRESCRIPTION'][k].CPD_PESTNO),
          CBOM_BRANDNO: Number(initData.opData['PRESCRIPTION'][k].CPD_BRANDNO),
          CBOM_MATERIALSQTY: initData.opData['PRESCRIPTION'][k].CPD_ACTUALDOSAGE,
          CBOM_MATERIALSUNIT: initData.opData['PRESCRIPTION'][k].CPD_WEIGHTUNIT,
        };
        editedWorkMData.editedDetail2.push(data);
      }
      setValue(`editedWorkMData[${activeTabIndex}]`, editedWorkMData);
    }
  }

  const handleWorkOperationtypeChange = async (item) => {
      let editedWorkMData = getValues(`editedWorkMData[${activeTabIndex}]`);
    const initData = await fetchData(`${progApi2}/DL?FARM_ID=` + editedWorkMData.CBO_FARMID + `&OPERATIONTYPE=` + item.KEY, 'GET');
    setWorkInitData(initData);
    if (initData.opData['OPERATIONID_DL']) {
      setOperationWorkColumns(initData.opData['OPERATIONID_DL']);
    }
  }

  const handleWorkOperationChange = async (item) => {
    let editedWorkMData = getValues(`editedWorkMData[${activeTabIndex}]`);
    editedWorkMData.CBO_OPERATIONNAME = item.DESC;
    setValue(`editedWorkMData[${activeTabIndex}]`, editedWorkMData);
    handleWorkOperation(item.KEY, workInitData);
  }

  const handleWorkOperation = async (key, initData) => {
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
        setWorkColumns2(updatedColumns2);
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
        ];
        updatedColumns2.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        }); 
        setWorkColumns2(updatedColumns2);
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
        setWorkColumns2(updatedColumns2);
      }
      handleWorkPrescription(workFarmID, workCropID, TYPE);
    }
  }

  const handleWorkOperation2 = async (FARM_ID, OPERATIONTYPE_ID, OPERATION_ID) => {
    let item = null;
    const initData = await fetchData(`${progApi2}/DL?FARM_ID=` + FARM_ID + `&OPERATIONTYPE=` + OPERATIONTYPE_ID, 'GET');
    //setWorkInitData(initData);
    let operationColumns = initData.opData['OPERATIONID_DL'];
    for (let k in operationColumns) {
      if (operationColumns[k].KEY === OPERATION_ID) {
        item = operationColumns[k];
        break;
      }
    }
    console.log(operationColumns);
    console.log(item);
    if (item) {
      if(item.CO_FERTYN === 'Y') {
        return 1;
      }else if(item.CO_PESTYN === 'Y') {
        return 2;
      }else if(item.CO_OTHERYN === 'Y') {
        return 3;
      }
    }
    return 0;
  }

  const [isOp, setIsOp] = useState(false);
  const [isPEST, setIsPEST] = useState(false);
  const [isBRAND, setIsBRAND] = useState(false);
  const [tab, setTab] = useState('1');
  const handleTabsClick = (tabId) => {
    setTab(tabId);
  };
  useEffect(() => {
    console.log("isPEST:", isPEST); // 檢查是否有 handleParentChange
  }, [isPEST]);
  useEffect(() => {
    console.log("isBRAND:", isBRAND); // 檢查是否有 handleParentChange
  }, [isBRAND]);

  const [activeTabIndex, setActiveTabIndex] = useState(0);
  
  const delMasterWorkData = async () => {
      let editedWorkMData = getValues('editedWorkMData');
    if (editedWorkMData.length > 0) {
      dispatch(setLoading(true));
      editedWorkMData.splice(activeTabIndex, 1);
      reset({
        ...getValues(),
        editedWorkMData: editedWorkMData, // M檔的用戶編輯資料
      });
      if (activeTabIndex >= editedWorkMData.length) {
        changeActiveTabIndex(editedWorkMData.length - 1);
      } else {
        changeActiveTabIndex(activeTabIndex);
      }
      dispatch(setLoading(false));
    }
  }
  const addMasterWorkData = async () => {
    dispatch(setLoading(true));
    let editedWorkMData = getValues('editedWorkMData');
    let initMDataValue = structuredClone(initWorkMDataValue);
    editedWorkMData.push(initMDataValue);
    reset({
      ...getValues(),
      editedWorkMData: editedWorkMData, // M檔的用戶編輯資料
    });
    changeActiveTabIndex(editedWorkMData.length - 1);
    dispatch(setLoading(false));
  }
  const changeActiveTabIndex = async (index) => {
    dispatch(setLoading(true));
    let editedWorkMData = getValues(`editedWorkMData[${index}]`);
    const initData = await fetchData(`${progApi2}/DL?FARM_ID=` + editedWorkMData.CBO_FARMID + `&OPERATIONTYPE=` + editedWorkMData.CBO_OPERATIONTYPEID, 'GET');
    setWorkInitData(initData);
    if (initData.opData['OPERATIONID_DL']) {
      setOperationWorkColumns(initData.opData['OPERATIONID_DL']);
    }
    handleWorkOperation(editedWorkMData.CBO_OPERATIONID, initData);
    setActiveTabIndex(index);
    handleTabsClick('1');
    dispatch(setLoading(false));
  }

  const verifyWork = (editedWorkMData) => {
    if (editedWorkMData.CBO_ESTIMATEDDATE === '') {
      return '工作日期不可空白';
    }
    if (editedWorkMData.CBO_CROPBATCHNAME === '') {
      return '工作計畫不可空白';
    }
    if (editedWorkMData.CBO_OPERATIONTYPEID === '') {
      return '工作類型不可空白';
    }
    if (editedWorkMData.CBO_OPERATIONID === '') {
      return '工作項目不可空白';
    }
    return '';
  };
  const editedWorkMData = getValues('editedWorkMData');

  const saveMasterWorkData = async () => {
    dispatch(setLoading(true));
    const editedWorkMDatas = watch('editedWorkMData');
    
    let LANDIDs = getValues('LANDIDs');
    for (let k in editedWorkMDatas) {
      try {
        for (let i in LANDIDs) {
          let LANDID = LANDIDs[i];
          let editedWorkMData = editedWorkMDatas[k];
          editedWorkMData.CBO_LANDID = LANDID;
          const msg = verifyWork(editedWorkMData);
          if (msg !== '') {
            swalFailedMsg(msg);
            dispatch(setLoading(false));
            return 0;
          }

          let newDetailData = editedWorkMData.editedDetail.map((item, index) => {
            const oldRowItem = isWorkEdit
              ? [...editedOldDetail].filter((x) => x.ROWSEQ_O === item.ROWSEQ_O)
              : [];
            return {
              oldRow: isWorkEdit && oldRowItem.length ? oldRowItem[0] : null,
              newRow: {
                ...workInitData.details[0].emptyRow,
                ...item,
              },
            };
          });
          let newDetailData2 = editedWorkMData.editedDetail2.map((item, index) => {
            const oldRowItem = isWorkEdit
              ? [...editedOldDetail2].filter((x) => x.ROWSEQ_O === item.ROWSEQ_O)
              : [];
            return {
              oldRow: isWorkEdit && oldRowItem.length ? oldRowItem[0] : null,
              newRow: {
                ...workInitData.details[0].emptyRow,
                ...item,
              },
            };
          });
          let newDetailData3 = editedWorkMData.editedDetail3.map((item, index) => {
            const oldRowItem = isWorkEdit
              ? [...editedOldDetail3].filter((x) => x.ROWSEQ_O === item.ROWSEQ_O)
              : [];
            return {
              oldRow: isWorkEdit && oldRowItem.length ? oldRowItem[0] : null,
              newRow: {
                ...workInitData.details[0].emptyRow,
                ...item,
              },
            };
          });

          if (isWorkEdit) {
            editedOldDetail.forEach((oldData) => {
              if (!editedWorkMData.editedDetail.some((item) => item.ROWSEQ_O === oldData.ROWSEQ_O)) {
                newDetailData.push({ oldRow: oldData, newRow: null });
              }
            });
            editedOldDetail2.forEach((oldData) => {
              if (!editedWorkMData.editedDetail2.some((item) => item.ROWSEQ_O === oldData.ROWSEQ_O)) {
                newDetailData2.push({ oldRow: oldData, newRow: null });
              }
            });
            editedOldDetail3.forEach((oldData) => {
              if (!editedWorkMData.editedDetail3.some((item) => item.ROWSEQ_O === oldData.ROWSEQ_O)) {
                newDetailData3.push({ oldRow: oldData, newRow: null });
              }
            });
          }

          const data = structuredClone(editedWorkMData);
          delete data.editedDetail;
          delete data.editedDetail2;
          delete data.editedDetail3;
          data.editedDetail3
          let masterRow = {
            oldRow: null,
            newRow: {
              ...workInitData.emptyRow,
              ...data,
            },
          };
          const combineData =  {
            searchData: workInitData.searchData,
            prog_No: '',
            prog_Id: '',
            userId: '',
            type: '',
            masterRow: masterRow,
            masterRows: [],
            details: [
              { id: '0', rows: newDetailData },
              { id: '1', rows: newDetailData2 },
              { id: '2', rows: newDetailData3 }
            ]
          };

          if (isWorkEdit) {
            combineData.masterRow.oldRow = {
              ...workInitData.emptyRow,
              ...data,
            };
            const insertData = await fetchData(`${progApi2}/Edit`, 'POST', combineData);
            openWorkDetailModal(selectedRowData);
          } else {
            const insertData = await fetchData(`${progApi2}/Insert`, 'POST', combineData);
          }
        }        
      } catch (err) {
        console.error(err);
        if (err.error) {
          // 如果是主鍵值不可重覆的錯誤訊息
          Swal.fire({
            title: '操作失敗',
            text: err.message,
            icon: 'error',
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
          });
          break;
        } else {
          swalFailedMsg();
          break;
        }
      }
    }
    swalSuccessMsg();
    setShowWorkModal(false);
    dispatch(setLoading(false));
  };

  const startWorkTemplate = (
    <div className="flex gap-2">
      {!isWorkEdit && (<Button leftIcon={faPlus} label="新增" className="" onClick={addMasterWorkData} />)}
      {!isWorkEdit && (<Button leftIcon={faTrashCan} label="刪除" className="" onClick={delMasterWorkData} />)}      
      <Button leftIcon={faFloppyDisk} label="儲存" className="" onClick={saveMasterWorkData} />
    </div>
  );

  return (
    <div className="relative flex justify-end">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: "none" }}
      />
      <div className=" absolute top-0 w-full">
       <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faFilePen} iconColor="text-green-600" />}>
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
               <div className="flex items-center space-x-1">
                <Label
                  id="CBM_CROPBATCHNAME"
                  label="栽培批次名稱"
                  value={watch('editedMData.CBM_CROPBATCHNAME')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_CROPBATCHNAME`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                        id="CBM_CROPBATCHNAME"
                        field={field}
                        type="text"
                        className="col-span-4"
                        placeholder="栽培批次名稱"
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="CBM_FARMERNO"
                  label="農友名稱"
                  value={watch('editedMData.CBM_FARMERNO')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_FARMERNO`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBM_FARMERNO'
                        title='--請選擇--'
                        field={field}
                        data={famerNoColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleFarmerChange}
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
                  id="CBM_BATCHYEAR"
                  label="計畫年度"
                  value={watch('editedMData.CBM_BATCHYEAR')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_BATCHYEAR`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                         <Input
                        id="CBM_BATCHYEAR"
                        field={field}
                        type="text"
                        className="col-span-4"
                        placeholder="計畫年度"
                      />
                      </div>
                     
                    )}
                  />
                </Label>
              </div>
               <div className="flex items-center space-x-1">
                <Label
                  id="CBM_BATCHKIND"
                  label="計畫種類"
                  value={watch('editedMData.CBM_BATCHKIND')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_BATCHKIND`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBM_BATCHKIND'
                        title='--請選擇--'
                        field={field}
                        data={[
                          {
                            KEY: '',
                            DESC: '--請選擇--',
                          },
                          {
                            KEY: '1',
                            DESC: '產銷履歷',
                          },
                          {
                            KEY: '2',
                            DESC: '有機栽培',
                          },
                          {
                            KEY: '3',
                            DESC: '一般/慣行',
                          }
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
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
               <div className="flex items-center space-x-1">
                <Label
                  id="CBM_CROPID"
                  label="作物名稱"
                  value={watch('editedMData.CBM_CROPID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_CROPID`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                         <Dropdown
                        id='CBM_CROPID'
                        title='--請選擇--'
                        field={field}
                        data={cropColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleCropChange}
                      />
                      </div>
                     
                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="CBM_BREEDID"
                  label="品種名稱"
                  value={watch('editedMData.CBM_BREEDID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_BREEDID`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                          <Dropdown
                        id='CBM_BREEDID'
                        title='--請選擇--'
                        field={field}
                        data={breedColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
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
                  id="CBM_BATCHSTATUS"
                  label="計畫狀態"
                  value={watch('editedMData.CBM_BATCHSTATUS')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_BATCHSTATUS`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBM_BATCHSTATUS'
                        title='--請選擇--'
                        field={field}
                        data={statusColumns}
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
                  id="CBM_WORKSCHEDULNO"
                  label="載入作物栽培曆"
                  value={watch('editedMData.CBM_WORKSCHEDULNO')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_WORKSCHEDULNO`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBM_WORKSCHEDULNO'
                        title='--請選擇--'
                        field={field}
                        data={operationschedulnoColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                        handleParentChange={handleWorkschedulnoChange}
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
                  id="CBM_BEGINDATE"
                  label="預計開始日期"
                  value={watch('editedMData.CBM_BEGINDATE')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                  required={true}
                >
                  <Controller
                    name={`editedMData.CBM_BEGINDATE`}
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
              <div className="flex items-center space-x-1">
                <Label
                  id="CBM_ENDDATE"
                  label="預計結束日期"
                  value={watch('editedMData.CBM_ENDDATE')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_ENDDATE`}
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
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
               <div className="flex items-center space-x-1">
                <Label
                  id="CBM_EXPECTHARVESTDATE"
                  label="預計收成日期"
                  value={watch('editedMData.CBM_EXPECTHARVESTDATE')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_EXPECTHARVESTDATE`}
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
              <div className="flex items-center space-x-1">
                <Label
                  id="CBM_ACTUALHARVESTDATE"
                  label="實際收成日期"
                  value={watch('editedMData.CBM_ACTUALHARVESTDATE')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_ACTUALHARVESTDATE`}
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
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
               <div className="flex items-center space-x-1">
                <Label
                  id="CBM_EXPECTHARVESTWEIGHT"
                  label="預計收成重量"
                  value={watch('editedMData.CBM_EXPECTHARVESTWEIGHT')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_EXPECTHARVESTWEIGHT`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                        id="CBM_EXPECTHARVESTWEIGHT"
                        field={field}
                        type="text"
                        className="col-span-4"
                        placeholder="預計收成重量"
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
              <div className="flex items-center space-x-1">
                <Label
                  id="CBM_TAFTSUBPRODUCTCODE"
                  label="期作別"
                  value={watch('editedMData.CBM_TAFTSUBPRODUCTCODE')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0 min-w-[144px]"
                >
                  <Controller
                    name={`editedMData.CBM_TAFTSUBPRODUCTCODE`}
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                        id='CBM_TAFTSUBPRODUCTCODE'
                        title='--請選擇--'
                        field={field}
                        data={periodColumns}
                        position='bottom-left'
                        className='w-full z-20'
                        addInputWithFilter={true}
                      />
                      </div>
                      
                    )}
                  />
                </Label>
              </div>
            </div>

            <div className="w-full border p-2">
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
                  name={`searchTerm.CBM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CBM_FARMID'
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
                  name={`searchTerm.CBM_CROPID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CBM_CROPID'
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
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'組織成員'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CBM_FARMERNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CBM_FARMERNO'
                      title='--請選擇--'
                      field={field}
                      data={famerColumns}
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
              <Label label={'計畫狀態'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CBM_BATCHSTATUS`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='CBM_BATCHSTATUS'
                      title='--請選擇--'
                      field={field}
                      data={statusColumns}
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
              <Label label={'地號'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.CBM_LANDNAME`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="text"
                      className="col-span-4"
                      placeholder="地號"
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


      {showWorkDetailModal && (
        <BModal
          show={showWorkDetailModal}
          setShow={setShowWorkDetailModal}
          title="查詢紀錄"
          footer="false"
        >
          <div className="flex gap-2" style={{width: "600px"}}>
            <div className="p-4">
              <h2 className="text-2xl font-bold mb-4">栽培紀錄</h2>
              {/* <button className="bg-blue-500 text-white px-4 py-2 rounded mb-6" onClick={openWorkModal2}>＋新增栽培紀錄</button> */}

              <div className="relative border-l-4 border-green-500 pl-6">
                {workM.map((record, index) => (
                  <div key={record.CBO_BATCHOPERATIONNO} className="mb-10 relative">
                    <div className="absolute -left-8 top-0 bg-green-600 text-white text-sm px-2 py-1 rounded">
                      {toDateString(new Date(record.CBO_ESTIMATEDDATE))}
                    </div>
                    <div className="p-4 top-2" style={{width: "540px", height:'40px' }}>
                    </div>
                    <div className="bg-white border rounded-lg p-4 shadow-md top-2" style={{width:"540px"}}>
                      <div className="mb-2 font-semibold">作業種類：{record.CBO_OPERATIONTYPENAME}/{record.CBO_OPERATIONNAME}</div>
                      <div className="mb-2 font-semibold">農地：{record.CBO_LANDNAME }</div>
                      {record.CBO_HARVESTQTY > 0 && (<div>採收量(公斤)：{record.CBO_HARVESTQTY}</div>)}
                      {(record.TYPE == 1) && (
                        <div>
                          使用肥料：
                          <ul className="list-disc list-inside ml-5">
                            {record.allDetails?.[1]?.map((item, index) => (
                              <li key={index}>{item.CBOM_BRANDNAME}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {(record.TYPE == 2) && (
                        <div>
                          使用防治資料：
                          <ul className="list-disc list-inside ml-5">
                            {record.allDetails?.[1]?.map((item, index) => (
                              <li key={index}>
                                {item.CBOM_PESTNAME} 用量：{item.CBOM_MATERIALSQTY}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {(record.TYPE == 3) && (
                        <div>
                          使用資材：
                          <ul className="list-disc list-inside ml-5">
                            {record.allDetails?.[1]?.map((item, index) => (
                              <li key={index}>{item.CBOM_OTHERNO}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {record.CBO_MEMO && <div className="mt-2">備註說明：{record.CBO_MEMO}</div>}
                      <div className="mt-4 flex gap-2">
                        <button className="bg-blue-400 text-white px-3 py-1 rounded" onClick={() => openWorkEditModal(record)}>✎ 編輯</button>
                        <button className="bg-red-400 text-white px-3 py-1 rounded" onClick={() => openWorkDeleteModal(record)}>🗑 刪除</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </BModal>
      )}
      {showWorkModal && (
        <BModal
          show={showWorkModal}
          setShow={setShowWorkModal}
          title="新增紀錄"
          footer="false"
        >
          <MainPage toolbar={<Toolbar title={''} start={startWorkTemplate} />}>
            {!isWorkEdit && (
              <div className="w-[1000px] max-w-[1000px] overflow-x-auto flex flex-col lg:flex-row lg:justify-start gap-2">
                {editedWorkMData.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => changeActiveTabIndex(index)}
                    className={`${
                      activeTabIndex === index ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                    } px-4 py-2 focus:outline-none`}
                  >
                    {toDateString(new Date(editedWorkMData[index].CBO_ESTIMATEDDATE)) + '_' + editedWorkMData[index].CBO_OPERATIONNAME}
                  </button>
                ))}
              </div> 
            )}
            <div className="w-[1000px] max-w-[1000px] overflow-x-auto flex flex-col lg:flex-row lg:justify-start gap-2">
              
            </div> 
            {editedWorkMData.map((_, index) => 
              activeTabIndex.toString() === index.toString() && (
                <>
                 <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-1">
                      <Label
                        id="CBO_ESTIMATEDDATE"
                        label="工作日期"
                        value={watch(`editedWorkMData[${index}].CBO_ESTIMATEDDATE`)}
                        text="內容不可空白"
                        className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                      >
                        <Controller
                          name={`editedWorkMData[${index}].CBO_ESTIMATEDDATE`}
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
                    <div className="flex items-center space-x-1">
                      <Label
                        id="CBO_CROPBATCHNAME"
                        label="工作計畫"
                        value={watch(`editedWorkMData[${index}].CBO_CROPBATCHNAME`)}
                        text="內容不可空白"
                        className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                      >
                        <Controller
                          name={`editedWorkMData[${index}].CBO_CROPBATCHNAME`}
                          control={control}
                          render={({ field }) => (
                            <div className="relative w-full max-w-md">
                              <Input
                              id="CBO_CROPBATCHNAME"
                              field={field}
                              type="text"
                              className="col-span-4"
                              placeholder="工作計畫"
                              disabled={true}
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
                        id="CBO_OPERATIONTYPEID"
                        label="工作類型"
                        value={watch(`editedWorkMData[${index}].CBO_OPERATIONTYPEID`)}
                        text="內容不可空白"
                        className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                        required={true}
                      >
                        <Controller
                          name={`editedWorkMData[${index}].CBO_OPERATIONTYPEID`}
                          control={control}
                          render={({ field }) => (
                            <div className="relative w-full max-w-md">
                              <Dropdown
                              id='CBO_OPERATIONTYPEID'
                              title='--請選擇--'
                              field={field}
                              data={operationtypeWorkColumns}
                              position='bottom-left'
                              className='w-full z-20'
                              addInputWithFilter={true}
                              handleParentChange={handleWorkOperationtypeChange}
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
                        value={watch(`editedWorkMData[${index}].CBO_OPERATIONID`)}
                        text="內容不可空白"
                        className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                        required={true}
                      >
                        <Controller
                          name={`editedWorkMData[${index}].CBO_OPERATIONID`}
                          control={control}
                          render={({ field }) => (
                            <div className="relative w-full max-w-md">
                               <Dropdown
                              id='CBO_OPERATIONID'
                              title='--請選擇--'
                              field={field}
                              data={operationWorkColumns}
                              position='bottom-left'
                              className='w-full z-20'
                              addInputWithFilter={true}
                              handleParentChange={handleWorkOperationChange}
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
                    {(isOp) && (isPEST || isBRAND) && (
                      <><div className="flex items-center space-x-1">
                        <Label
                          id="CBO_WATERQTY"
                          label="用水量(公升)"
                          value={watch(`editedWorkMData[${index}].CBO_WATERQTY`)}
                          text="內容不可空白"
                          className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                        >
                          <Controller
                            name={`editedWorkMData[${index}].CBO_WATERQTY`}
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
                  <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
                    {(getValues(`editedWorkMData[${index}]`).CBO_OPERATIONTYPEID === '009') && (
                      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center space-x-1">
                          <Label
                            id="CBO_HARVESTQTY"
                            label="採收量"
                            value={watch(`editedWorkMData[${index}].CBO_HARVESTQTY`)}
                            text="內容不可空白"
                            className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                          >
                            <Controller
                              name={`editedWorkMData[${index}].CBO_HARVESTQTY`}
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
                            value={watch(`editedWorkMData[${index}].CBO_EXPECTHARVESTWEIGHT`)}
                            text="內容不可空白"
                            className="px-2 mr-4 flex-shrink-0 min-w-[104px]"
                          >
                            <Controller
                              name={`editedWorkMData[${index}].CBO_EXPECTHARVESTWEIGHT`}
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
                    
                    { isOp && (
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
                          name={`editedWorkMData[${index}].editedDetail`}
                          columns={workColumns}
                          setColumns={setWorkColumns}
                          emptyRow={getValues('emptyWorkRow')[0]?.emptyRow}
                          methods={methods}
                          useFieldArrayMethods={workDetailDataHook1}
                          currentPage={currentWorkPageMap.detailCurrentPage}
                          itemsPerPage={itemsWorkPerPageMap.detailItemsPerPage}
                          handlePageChange={(newPage, newItemsPerPage) =>
                            handleWorkPageChange('detail', newPage, newItemsPerPage)
                          }
                        />
                      </div>
                    )}
                    {tab === '2' && isOp && (
                      <div className="">
                        <BTable
                          name={`editedWorkMData[${index}].editedDetail2`}
                          columns={workColumns2}
                          setColumns={setWorkColumns2}
                          emptyRow={getValues('emptyWorkRow')[1]?.emptyRow}
                          methods={methods}
                          useFieldArrayMethods={workDetailDataHook2}
                          currentPage={currentWorkPageMap.detail2CurrentPage}
                          itemsPerPage={itemsWorkPerPageMap.detail2ItemsPerPage}
                          handlePageChange={(newPage, newItemsPerPage) =>
                            handleWorkPageChange('detail2', newPage, newItemsPerPage)
                          }
                        />
                      </div>
                    )}
                    {tab === '3' && (
                      <div className="">
                        <BTable
                          name={`editedWorkMData[${index}].editedDetail3`}
                          columns={workColumns3}
                          setColumns={setWorkColumns3}
                          emptyRow={getValues('emptyWorkRow')[2]?.emptyRow}
                          methods={methods}
                          useFieldArrayMethods={workDetailDataHook3}
                          currentPage={currentWorkPageMap.detail3CurrentPage}
                          itemsPerPage={itemsWorkPerPageMap.detail3ItemsPerPage}
                          handlePageChange={(newPage, newItemsPerPage) =>
                            handleWorkPageChange('detail3', newPage, newItemsPerPage)
                          }
                        />
                      </div>
                    )}
                  </div>
                </>
              )
            )}
          </MainPage>
        </BModal>
      )}
    </div>
  );
};
export default MD;
