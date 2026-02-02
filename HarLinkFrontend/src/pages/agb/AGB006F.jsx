// 程式名稱: 常用農藥
// 系統代號: AGB006F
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
import Modal from '../../components/Modal';
import { faCubesStacked } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    PM_FARMID: '',
    PM_PESTNO: '',
    PM_PESTNAME: '',
    PM_APHIAPESTNO: '',
    PM_APHIAPESTNAME: '',
    PM_APHIAPESTPRODUCTNAME: '',
    PM_TAFTPESTNO: 0,
    PM_TAFTPESTID: '',
    PM_PESTAMT: '',
    PM_PTYPEID: '',
    PM_PESTMIXED: '',
    PM_DELYN: false,
    PM_DELDATE: null,
    PM_PESTCMPNAME: '',
    PM_CHEMICALCOMPOSITION: '',
    PM_CHEMICALQUALITY: '',
    PM_EXPIREDATE: '',
    PM_SELFYN: false,
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '農場名稱', field: 'PM_FARMNAME', width: 'w-[150px]' },
    { header: '農藥名稱', field: 'PM_PESTNAME', width: 'w-[150px]' },
    { header: '農藥普通名', field: 'PM_APHIAPESTNAME', width: 'min-w-[150px]' },
    { header: '農藥產品名稱', field: 'PM_APHIAPESTPRODUCTNAME', width: 'min-w-[150px]' },
    { header: '產銷履歷編號', field: 'PM_TAFTPESTID', width: 'min-w-[120px]' }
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
  const progApi = 'AGB006F';
  const title = '常用農藥設定';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到
  const [datailValue, setDatailValue] = useState([]); // API拿回的，D檔資料

  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [showAgkaphiainsectModal, setShowAgkaphiainsectModal] = useState(false); //是否顯示防檢局用藥建議值彈窗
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
    agkaphiainsectCurrentPage: 1,
  });
  const [itemsPerPageMap, setItemsPerPageMap] = useState({
    masterItemsPerPage: 10, // 預設表格每頁顯示筆數
    detailItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    agkaphiainsectItemsPerPage: 10, // 預設明細表格每頁顯示筆數
  });
  const [activeIndex, setActiveIndex] = useState(0); //Tab切換的index
  const [farmColumns, setFarmColumns] = useState([]); 
  const [cropColumns, setCropColumns] = useState([]); 
  const [taftpestColumns, setTaftpestColumns] = useState([]); 
  const [weightUnitColumns, setWeightUnitColumns] = useState([]);   
  const [pestTypeColumns, setPestTypeColumns] = useState([]); 
  const [aphiapestColumns, setAphiapestColumns] = useState([]); 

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
    {
      key: 'copy',
      label: '防檢局用藥量查詢',
      leftIcon: '',
      className: '',
      onClick: (rowData) => {
        openAgkaphiainsectModal();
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
    PM_FARMID: 0,
    PM_PESTNO: '',
    PM_PESTNAME: '',
    PM_APHIAPESTNO: '',
    PM_APHIAPESTNAME: '',
    PM_APHIAPESTPRODUCTNAME: '',
    PM_TAFTPESTNO: 0,
    PM_TAFTPESTID: '',
    PM_PESTAMT: '',
    PM_PTYPEID: '',
    PM_PESTMIXED: '',
    PM_DELYN: false,
    PM_DELDATE: null,
    PM_PESTCMPNAME: '',
    PM_CHEMICALCOMPOSITION: '',
    PM_CHEMICALQUALITY: '',
    PM_EXPIREDATE: '',
    PM_SELFYN: false,
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        PM_FARMID: 0,
        PM_PESTNO: '',
        PM_PESTNAME: '',
        PM_APHIAPESTNO: '',
        PM_APHIAPESTNAME: '',
        PM_APHIAPESTPRODUCTNAME: '',
        PM_TAFTPESTNO: 0,
        PM_TAFTPESTID: '',
        PM_PESTAMT: '',
        PM_PTYPEID: '',
        PM_PESTMIXED: '',
        PM_DELYN: false,
        PM_DELDATE: null,
        PM_PESTCMPNAME: '',
        PM_CHEMICALCOMPOSITION: '',
        PM_CHEMICALQUALITY: '',
        PM_EXPIREDATE: '',
        PM_SELFYN: false,
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      tab2_EditedDetail: [], // tab 2 的明細資料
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
        if (initData.opData['TAFTPEST_DL']) {
          setTaftpestColumns(initData.opData['TAFTPEST_DL']);
        }
        if (initData.opData['WEIGHT_UNIT_DL']) {
          setWeightUnitColumns(initData.opData['WEIGHT_UNIT_DL']);
        }
        if (initData.opData['PEST_TYPE_DL']) {
          setPestTypeColumns(initData.opData['PEST_TYPE_DL']);
        }
        if (initData.opData['APHIAPEST_DL']) {
          setAphiapestColumns(initData.opData['APHIAPEST_DL']);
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

  const handleFarmChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + item.KEY, 'GET');
    
    if (initData.opData['APHIAPEST_DL']) {
      setAphiapestColumns(initData.opData['APHIAPEST_DL']);
    }
    if (initData.opData['TAFTPEST_DL']) {
      setTaftpestColumns(initData.opData['TAFTPEST_DL']);
    }
    let updatedColumns = [...columns];
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
      }
    }); 
    setColumns(updatedColumns);
    
    setInitData(initData);

    let editedMData = getValues('editedMData');
    editedMData.PM_APHIAPESTNO =  '';
    setValue('editedMData', editedMData);
  }

  const [is_Aphiapestno, setIs_Aphiapestno] = useState(false);
  const [AL_TAB109, setAL_TAB109] = useState('');
  const [agkaphiainsectName, setAgkaphiainsectName] = useState('');
  const handleAphiapestnoChange = async (item) => {
    if (item.KEY !== '' && item.KEY !== '-1') {
      let editedMData = getValues('editedMData');
      //editedMData.PM_APHIAPESTNO =  item.AL_TAB109;
      setAL_TAB109(item.AL_TAB109);
      setAgkaphiainsectName(item.DESC);
      editedMData.PM_PESTNO = item.KEY
      editedMData.PM_APHIAPESTNAME = item.AL_TAB112;
      editedMData.PM_APHIAPESTPRODUCTNAME = item.AL_TAB122;
      editedMData.PM_PESTAMT = item.AL_TAB116;
      editedMData.PM_PTYPEID = item.AL_TAB114;
      editedMData.PM_PESTMIXED = item.AL_TAB120;
      editedMData.PM_PESTCMPNAME = item.AL_TAB103;
      editedMData.PM_CHEMICALCOMPOSITION = item.AL_TAB119;
      editedMData.PM_CHEMICALQUALITY = item.AL_TAB125;

      let AL_TAB127 = item.AL_TAB127.trim();
      if (AL_TAB127 && AL_TAB127 !== '' && AL_TAB127.length === 7) {
        let yyy = '', mm = '', dd = '';
        yyy = AL_TAB127.substring(0, 3);
        yyy = (parseInt(yyy) + 1911);
        mm = AL_TAB127.substring(3, 5);
        dd = AL_TAB127.substring(5, 7);
        editedMData.PM_EXPIREDATE = `${yyy}/${mm}/${dd}`;
      }
      setValue('editedMData', editedMData);
      setIs_Aphiapestno(true);
    } else {
      let editedMData = getValues('editedMData');
      setAL_TAB109('-1');
      setAgkaphiainsectName('');
      editedMData.PM_PESTNO = '';
      editedMData.PM_APHIAPESTNAME = '';
      editedMData.PM_APHIAPESTPRODUCTNAME = '';
      editedMData.PM_PESTAMT = '';
      editedMData.PM_PTYPEID = '';
      editedMData.PM_PESTMIXED = '';
      editedMData.PM_PESTCMPNAME = '';
      editedMData.PM_CHEMICALCOMPOSITION = '';
      editedMData.PM_CHEMICALQUALITY = '';
      editedMData.PM_EXPIREDATE = '';
      setValue('editedMData', editedMData);
      setIs_Aphiapestno(false);
    }
  }

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.PM_FARMID, 'GET');
    
    if (initData.opData['APHIAPEST_DL']) {
      setAphiapestColumns(initData.opData['APHIAPEST_DL']);
    }
    if (initData.opData['TAFTPEST_DL']) {
      setTaftpestColumns(initData.opData['TAFTPEST_DL']);
    }
    let updatedColumns = [...columns];
    updatedColumns.forEach((col) => {
      if (col.optionsName && initData.opData[col.optionsName]) {
        col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        console.log('CROP_DL',col.optionsName);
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

      newEditMData.PM_DELYN = newEditMData.PM_DELYN === "Y";
      newEditMData.PM_SELFYN = newEditMData.PM_SELFYN === "Y";

      if (initData.opData['APHIAPEST_DL']) {
        for (let k in initData.opData['APHIAPEST_DL']) {
          if (initData.opData['APHIAPEST_DL'][k].KEY === newEditMData.PM_APHIAPESTNO) {
            setAL_TAB109(initData.opData['APHIAPEST_DL'][k].AL_TAB109);
            break;
          }
        }
      }
      newEditMData.PM_APHIAPESTNO =  newEditMData.PM_PESTNO;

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

  const openAgkaphiainsectModal = async () => {
    let editedMData = getValues('editedMData');
    const initData = await fetchData(`${progApi}/GET_AGKAPHIAINSECT?ar_tab201=` + AL_TAB109 + 
      '&ar_tab204=' + editedMData.PM_PESTAMT + '&ar_tab203=' + editedMData.PM_PTYPEID, 'GET');
    
    if (initData.opData['AGKAPHIAINSECT']) {
      setValue('agkaphiainsectData', initData.opData['AGKAPHIAINSECT']);
    }
    setShowAgkaphiainsectModal(true);
  };
  const closeAgkaphiainsectModal = () => {
    setShowAgkaphiainsectModal(false);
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
    const msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
    //! 新增頁面新增後，畫面要停留在新增頁，顯示新增的資料

    if (data.editedMData.PM_DELYN) {
      data.editedMData.PM_DELYN = "N";
    } else {
      data.editedMData.PM_DELYN = "Y";
    }
    data.editedMData.PM_PESTNO =  data.editedMData.PM_APHIAPESTNO;
    data.editedMData.PM_APHIAPESTNO =  AL_TAB109;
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
    let newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    if (data.editedMData.PM_DELYN) {
      data.editedMData.PM_DELYN = "N";
    } else {
      data.editedMData.PM_DELYN = "Y";
    }
    data.editedMData.PM_PESTNO =  data.editedMData.PM_APHIAPESTNO;
    data.editedMData.PM_APHIAPESTNO =  AL_TAB109;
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
      
    </div>
  );
  //#endregion

  const verify = () => {
    let editedMData = getValues('editedMData');
    if (editedMData.PM_FARMID === '') {
      return '農場不可空白';
    }
    if (editedMData.PM_PESTNAME === '') {
      return '農藥名稱不可空白';
    }
    if (editedMData.PM_APHIAPESTNO === '') {
      return '對應防檢局農藥不可空白';
    }
    if (editedMData.PM_APHIAPESTNAME === '') {
      return '農藥普通名不可空白';
    }
    return '';
  };

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faCubesStacked} iconColor="text-purple-600" />}>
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
  {/* 農場 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_FARMID"
      label="農場"
      value={watch('editedMData.PM_FARMID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
      required
    >
      <Controller
        name="editedMData.PM_FARMID"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
            id="PM_FARMID"
            title="--請選擇--"
            field={field}
            data={farmColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter
            handleParentChange={handleFarmChange}
            disabled={isEdit}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 農藥名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_PESTNAME"
      label="農藥名稱"
      value={watch('editedMData.PM_PESTNAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
      required
    >
      <Controller
        name="editedMData.PM_PESTNAME"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
              id="PM_PESTNAME"
              field={field}
              type="text"
              className="col-span-4"
              placeholder="農藥名稱"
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

  {/* 對應防檢局農藥 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_APHIAPESTNO"
      label="對應防檢局農藥(可帶入資料)"
      value={watch('editedMData.PM_APHIAPESTNO')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px] "
      required
    >
      <Controller
        name="editedMData.PM_APHIAPESTNO"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-sm">
            <Dropdown
            id="PM_APHIAPESTNO"
            title="--請選擇--"
            field={field}
            data={aphiapestColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter
            handleParentChange={handleAphiapestnoChange}
            disabled={isEdit}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 對應產銷履歷農藥 */}
  {taftpestColumns.length > 0 && (
    <div className="flex items-center space-x-1">
      <Label
        id="PM_TAFTPESTNO"
        label="對應產銷履歷農藥"
        value={watch('editedMData.PM_TAFTPESTNO')}
        text="內容不可空白"
        className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
      >
        <Controller
          name="editedMData.PM_TAFTPESTNO"
          control={control}
          render={({ field }) => (
            <div className="relative w-full max-w-md">
                <Dropdown
              id="PM_TAFTPESTNO"
              title="--請選擇--"
              field={field}
              data={taftpestColumns}
              position="bottom-left"
              className="w-full z-20"
              addInputWithFilter
            />
            </div>
          
          )}
        />
      </Label>
    </div>
  )}

  {/* 農藥普通名 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_APHIAPESTNAME"
      label="農藥普通名"
      value={watch('editedMData.PM_APHIAPESTNAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
      required
    >
      <Controller
        name="editedMData.PM_APHIAPESTNAME"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
                      <Input
            id="PM_APHIAPESTNAME"
            field={field}
            type="text"
            className="w-full"
            placeholder="農藥普通名"
            disabled={is_Aphiapestno}
          />
          </div>

        )}
      />
    </Label>
  </div>

  {/* 公司名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_PESTCMPNAME"
      label="公司名稱"
      value={watch('editedMData.PM_PESTCMPNAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_PESTCMPNAME"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
            id="PM_PESTCMPNAME"
            field={field}
            type="text"
            className="w-full"
            placeholder="公司名稱"
            disabled={is_Aphiapestno}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 產品名稱 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_APHIAPESTPRODUCTNAME"
      label="產品名稱"
      value={watch('editedMData.PM_APHIAPESTPRODUCTNAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_APHIAPESTPRODUCTNAME"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
            id="PM_APHIAPESTPRODUCTNAME"
            field={field}
            type="text"
            className="w-full"
            placeholder="產品名稱"
            disabled={is_Aphiapestno}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 農藥到期日 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_EXPIREDATE"
      label="農藥到期日"
      value={watch('editedMData.PM_EXPIREDATE')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_EXPIREDATE"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
             <DatePicker
            field={field}
            value={field.value}
            onChange={(date) => field.onChange(date)}
            className="w-full"
            placeholder="請選擇日期"
            disabled={is_Aphiapestno}
          />
          </div>
         
        )}
      />
    </Label>
  </div>

  {/* 劑型代號 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_PTYPEID"
      label="劑型代號"
      value={watch('editedMData.PM_PTYPEID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_PTYPEID"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Dropdown
            id="PM_PTYPEID"
            title="--請選擇--"
            field={field}
            data={pestTypeColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter
            disabled={is_Aphiapestno}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 含量內容 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_PESTAMT"
      label="含量內容"
      value={watch('editedMData.PM_PESTAMT')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_PESTAMT"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
            id="PM_PESTAMT"
            field={field}
            type="text"
            className="w-full"
            placeholder="含量內容"
            disabled={is_Aphiapestno}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 混合註記 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_PESTMIXED"
      label="混合註記"
      value={watch('editedMData.PM_PESTMIXED')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_PESTMIXED"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
            id="PM_PESTMIXED"
            field={field}
            type="text"
            className="w-full"
            placeholder="混合註記"
            disabled={is_Aphiapestno}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 化學成分（單欄） */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_CHEMICALCOMPOSITION"
      label="化學成分"
      value={watch('editedMData.PM_CHEMICALCOMPOSITION')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_CHEMICALCOMPOSITION"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
            <Input
            id="PM_CHEMICALCOMPOSITION"
            field={field}
            type="text"
            className="w-full"
            placeholder="化學成分"
            disabled={is_Aphiapestno}
          />
          </div>
          
        )}
      />
    </Label>
  </div>

  {/* 總含量 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_CHEMICALQUALITY"
      label="總含量"
      value={watch('editedMData.PM_CHEMICALQUALITY')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_CHEMICALQUALITY"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
              <Input
            id="PM_CHEMICALQUALITY"
            field={field}
            type="text"
            className="w-full"
            placeholder="總含量"
            disabled={is_Aphiapestno}
          /> 
          </div>
       
        )}
      />
    </Label>
  </div>

  {/* 是否停用 */}
  <div className="flex items-center space-x-1">
    <Label
      id="PM_DELYN"
      label="是否停用"
      value={watch('editedMData.PM_DELYN')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[180px]"
    >
      <Controller
        name="editedMData.PM_DELYN"
        control={control}
        render={({ field }) => (
          <div className="relative w-full max-w-md">
                <Input
            id="PM_DELYN"
            field={field}
            type="checkbox"
            className="my-2"
            placeholder="是否停用"
          />
          </div>
      
        )}
      />
    </Label>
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
                  name={`searchTerm.PM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='PM_FARMID'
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
              <Label label={'農藥名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.PM_PESTNAME`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="text"
                      className="col-span-4"
                      placeholder="農藥名稱"
                      field={field}
                      value={field.value}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農藥普通名'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.PM_APHIAPESTNAME`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="text"
                      className="col-span-4"
                      placeholder="農藥普通名"
                      field={field}
                      value={field.value}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'履歷農藥名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.PM_TAFTPESTNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='PM_TAFTPESTNO'
                      title='--請選擇--'
                      field={field}
                      data={taftpestColumns}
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
