// 程式名稱: 農場維護
// 系統代號: AGB001F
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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCube } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    BF_FARMNAME: '',
    BF_EMAIL: '',
    BF_ADDR: '',
    BF_CONTACT: '',
    BF_TEL: '',
    BF_CLASSID: '',
    BF_CLASSSERNO: '',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    // {
    //   header: '功能',
    //   template: 'actions',
    //   width: 'min-w-[50px]',
    //   actions: ['onDelete', 'onCopy'],
    //   customActions: [
    //     {
    //       icon: faCopy,
    //       onClick: (row) => handleCopy(row),
    //       className:
    //         'bg-blue-500 hover:text-black w-6 h-6 rounded-full px-2 py-1 text-white text-xs',
    //     },
    //   ],
    // },
    { header: '農場名稱', field: 'BF_FARMNAME', width: 'w-[120px]' },
    { header: '農場聯絡人', field: 'BF_CONTACT', width: 'min-w-[180px]' },
    { header: '聯絡電話', field: 'BF_TEL', width: 'min-w-[180px]' },
    { header: '聯絡信箱', field: 'BF_EMAIL', width: 'min-w-[180px]' },
    { header: '履歷組織代號', field: 'BF_CLASSID', width: 'min-w-[180px]' }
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

  const progApi = 'AGB001F';
  const title = '農場維護';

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
  const [classColumns, setClassColumns] = useState([]);
  const [userColumns, setUserColumns] = useState([]);


  const [columns, setColumns] = useState([
    { header: 'checkbox', template: 'checkbox', field: 'checkbox', width: 'w-[30px]' },
    {
      header: '農友名稱',
      field: 'FER_FARMERNO',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'USER_DL',
    },
    {
      header: '履歷農友名稱',
      field: 'FER_TAFTFARMERNO',
      template: 'select',
      width: 'min-w-[150px]',
      options: [], //從API取得
      optionsName: 'TAFTFARMER_DL',
    },
    {
      header: '標註為農場主身分',
      field: 'FER_ISFARMERMANAGER',
      template: 'checkbox',
      width: 'min-w-[150px]',
    },
  ]);

  const [showUserModal, setShowUserModal] = useState(false); //是否顯示防檢局用藥建議值彈窗

  const customButtons = [
    {
      key: 'addUser',
      label: '新增農友',
      leftIcon: 'faCopy',
      className: '',
      onClick: (rowData) => {
        openUserModal();
      },
    },
  ];

  const openUserModal = async () => {
    let user = getValues('user');
    user.no = '';
    user.na = '';
    user.pass = '';
    user.pass2 = '';
    setValue('user', user);
    setShowUserModal(true);
  };
  const closeUserModal = () => {
    setShowUserModal(false);
  };
  const saveUserModal = async () => {
    try {
      let user = getValues('user');
      console.log(user);
      if (user.no === '') {
        dispatch(setLoading(false));
        swalFailedMsg('農友名稱不可空白');
        return 0;
      }
      if (user.na === '') {
        dispatch(setLoading(false));
        swalFailedMsg('農友帳號不可空白');
        return 0;
      }
      if (user.pass === '') {
        dispatch(setLoading(false));
        swalFailedMsg('農友密碼不可空白');
        return 0;
      }
      if (user.pass !== user.pass2) {
        dispatch(setLoading(false));
        swalFailedMsg('農友密碼與確認密碼不相同');
        return 0;
      }

      dispatch(setLoading(true));
      const formData = new FormData();
      formData.append("no", user.no);
      formData.append("na", user.na);
      formData.append("pass", user.pass);
      const msg = await fetchDataUpload2(`${progApi}/CreateUser`, formData);
      const initData = await fetchData(`${progApi}/Init`, 'GET');
      setInitData(initData);
      if (initData.opData['FARMID_DL']) {
        setFarmColumns(initData.opData['FARMID_DL']);
      }
      if (initData.opData['TAFTCLASS_DL']) {
        setClassColumns(initData.opData['TAFTCLASS_DL']);
      }
      if (initData.opData['USER_DL']) {
        setUserColumns(initData.opData['USER_DL']);
      }
      let updatedColumns = [...columns];
      // 根據optionsName動態地把選項設置到options中
      updatedColumns.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      });
      user.no = '';
      user.na = '';
      user.pass = '';
      user.pass2 = '';
      setValue('user', user);
      setColumns(updatedColumns);
      setShowUserModal(false);
      swalSuccessMsg();
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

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
    BF_FARMNAME: '',
    BF_EMAIL: '',
    BF_ADDR: '',
    BF_CONTACT: '',
    BF_TEL: '',
    BF_CLASSID: '',
    BF_CLASSSERNO: '',
    BF_FARMERNO: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      user: {
        no: '',
        na: '',
        pass: '',
        pass2: '',
      },
      // 使用者輸入/改動的M檔資料
      editedMData: {
        BF_FARMNAME: '',
        BF_EMAIL: '',
        BF_ADDR: '',
        BF_CONTACT: '',
        BF_TEL: '',
        BF_CLASSID: '',
        BF_CLASSSERNO: '',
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
      let data = {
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
        //debugger
        // updatedColumns.find((obj) => obj.field === 'PARA_CHR1').options =
        //   initData.opData['COMSYS_ID'] ?? [];

        if (initData.opData['FARMID_DL']) {
          setFarmColumns(initData.opData['FARMID_DL']);
        }
        if (initData.opData['TAFTCLASS_DL']) {
          setClassColumns(initData.opData['TAFTCLASS_DL']);
        }
        if (initData.opData['USER_DL']) {
          setUserColumns(initData.opData['USER_DL']);
        }
        let updatedColumns = [...columns];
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
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchInitData();
  }, []);

  const [className, setClassName] = useState('');
  const handleClassKeyUp = async (event) => {
    console.log('ClassId>>', event.target.value);
    let className = '查無此資料';
    let item = null;
    for (let k in classColumns) {
      if (event.target.value === classColumns[k].DESC) {
        className = classColumns[k].NAME;
        item = classColumns[k];
        break;
      }
    }
    setClassName(className);
    if (item) {
      const initData = await fetchData(`${progApi}/DL?CLASSSERNO=` + item.KEY, 'GET');
      setInitData(initData);
      let updatedColumns = [...columns];
      // 根據optionsName動態地把選項設置到options中
      updatedColumns.forEach((col) => {
        if (col.optionsName && initData.opData[col.optionsName]) {
          col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
        }
      });
      setColumns(updatedColumns);
    }
  }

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


      for (let k in newEditedDetail[0]) {
        if (newEditedDetail[0][k] && newEditedDetail[0][k].FER_ISFARMERMANAGER && newEditedDetail[0][k].FER_ISFARMERMANAGER === '1') {
          newEditedDetail[0][k].FER_ISFARMERMANAGER = true;
        } else {
          newEditedDetail[0][k].FER_ISFARMERMANAGER = false;
        }
        newEditedDetail[0][k].isEdit = true;
      }

      let className = '';
      let item = null;
      for (let k in classColumns) {
        if (newEditMData.BF_CLASSID === classColumns[k].DESC) {
          className = classColumns[k].NAME;
          item = classColumns[k];
          break;
        }
      }
      setClassName(className);
      console.log(newEditedDetail);

      if (item) {
        const initData = await fetchData(`${progApi}/DL?CLASSSERNO=` + item.KEY, 'GET');
        setInitData(initData);
        let updatedColumns = [...columns];
        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        });
        setColumns(updatedColumns);
      }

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

    let CHECKDEL = true;
    const initData = await fetchData(`${progApi}/CHECKDEL?FARMID=` + oldRow.BF_FARMID, 'GET');
    if (
      initData.opData['AGBFARMLANDM'] &&
      initData.opData['AGBFARMLANDM'].length > 0
    ) {
      CHECKDEL = false;
    }
    if (
      initData.opData['AGBCROP'] &&
      initData.opData['AGBCROP'].length > 0
    ) {
      CHECKDEL = false;
    }

    if (CHECKDEL) {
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
    } else {
      Swal.fire({
        title: '已有資料存在該農場底下，無法刪除',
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
          return;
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
      FER_CMP: '',
      FER_FARMID: 0,
      FER_FARMERNO: ''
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

        let className = '';
        for (let k in classColumns) {
          if (newData.BF_CLASSID === classColumns[k].DESC) {
            className = classColumns[k].NAME;
            break;
          }
        }
        setClassName(className);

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
    let editedDetail = getValues('editedDetail');
    if (editedMData.BF_FARMNAME === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.BF_CONTACT === '') {
      return '農場聯絡人不可空白';
    }
    if (editedMData.BF_EMAIL === '') {
      return '聯絡信箱不可空白';
    }
    if (!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editedMData.BF_EMAIL))) {
      return '聯絡信箱格式不對';
    }
    if (editedMData.BF_TEL === '') {
      return '聯絡電話不可空白';
    }
    if (!(/^\d{8,10}$/.test(editedMData.BF_TEL))) {
      return '聯絡電話格式不對';
    }
    if (editedMData.BF_ADDR === '') {
      return '農場地址不可空白';
    }
    // if (editedMData.BF_CLASSID === '') {
    //   return '履歷組織代號不可空白';
    // }
    if (className === '查無此資料') {
      return '履歷組織代號查無此資料';
    }
    for (let k in editedDetail) {
      for (let j in editedDetail) {
        if (k !== j && editedDetail[k].FER_FARMERNO === editedDetail[j].FER_FARMERNO) {
          return '農友名稱不可重複';
        }
      }
    }
    return '';
  };

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faCube} iconColor="text-blue-600" />}>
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
              {/* 第一行：農場名稱 和 農場聯絡人 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="BF_FARMNAME"
                  label="農場名稱"
                  value={watch('editedMData.BF_FARMNAME')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BF_FARMNAME"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="BF_FARMNAME"
                          field={field}
                          type="text"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="農場名稱"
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

              <div className="flex items-center space-x-1">
                <Label
                  id="BF_CONTACT"
                  label="農場聯絡人"
                  value={watch('editedMData.BF_CONTACT')}
                  text="內容不可空白"
                  className="px-2 mr-2 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BF_CONTACT"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="BF_CONTACT"
                          field={field}
                          type="text"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="農場聯絡人"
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

              {/* 第二行：聯絡信箱 和 聯絡電話 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="BF_EMAIL"
                  label="聯絡信箱"
                  value={watch('editedMData.BF_EMAIL')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BF_EMAIL"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="BF_EMAIL"
                          field={field}
                          type="email"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="聯絡信箱"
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

              <div className="flex items-center space-x-1">
                <Label
                  id="BF_TEL"
                  label="聯絡電話"
                  value={watch('editedMData.BF_TEL')}
                  text="內容不可空白"
                  className="px-2 mr-6 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BF_TEL"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="BF_TEL"
                          field={field}
                          type="tel"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="聯絡電話"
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

              {/* 第三行：農場地址 和 履歷組織代號 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="BF_ADDR"
                  label="農場地址"
                  value={watch('editedMData.BF_ADDR')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BF_ADDR"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="BF_ADDR"
                          field={field}
                          type="text"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="農場地址"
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

              <div className="flex items-center space-x-1">
                <Label
                  id="BF_CLASSID"
                  label="履歷組織代號"
                  value={watch('editedMData.BF_CLASSID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                >
                  <Controller
                    name="editedMData.BF_CLASSID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Input
                          id="BF_CLASSID"
                          field={field}
                          type="text"
                          className="border p-2 pr-10 rounded-md w-full"
                          placeholder="履歷組織代號"
                          handleKeyUp={handleClassKeyUp}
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

              {/* 最後一個 Label 仍保留空白 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="className"
                  label={className}
                  className="px-2"
                >
                  {/* 空白 */}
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
      {showUserModal && (
        <Modal
          show={showUserModal}
          submit={saveUserModal}
          cancel={closeUserModal}
          setShow={setShowUserModal}
          title="新增農友"
        >
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農友帳號'} className=" col-span-2 px-2">
                <Controller
                  name={`user.no`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="no"
                      field={field}
                      type="text"
                      className="col-span-4"
                      placeholder="農友帳號"
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農友名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`user.na`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="na"
                      field={field}
                      type="text"
                      className="col-span-4"
                      placeholder="農友名稱"
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農友密碼'} className=" col-span-2 px-2">
                <Controller
                  name={`user.pass`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="pass"
                      field={field}
                      type="password"
                      className="col-span-4"
                      placeholder="農友密碼"
                    />
                  )}
                />
              </Label>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農友確認密碼'} className=" col-span-2 px-2">
                <Controller
                  name={`user.pass2`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="pass2"
                      field={field}
                      type="password"
                      className="col-span-4"
                      placeholder="農友確認密碼"
                    />
                  )}
                />
              </Label>
            </div>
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
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農場名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.BF_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='BF_FARMID'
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
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農友名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.BF_FARMERNO`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='BF_FARMERNO'
                      title='--請選擇--'
                      field={field}
                      data={userColumns}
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
