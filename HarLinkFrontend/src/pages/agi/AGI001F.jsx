// 程式名稱: 褐飛蝨拍照上傳
// 系統代號: AGI001F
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
import BTableImg2 from '../../components/BTableImg2';
import { fetchDataUpload2 } from '../../CustomHook/api';
import { DatePicker, TimePicker, DateRangePicker } from '../../components/Calendar';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import exifr from "exifr";
import { faBug } from '@fortawesome/free-solid-svg-icons';

const MD = () => {

  const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  }

  const initMDataValue = {
    BPAM_FARMID: '',
    BPAM_LANDID: '',
    BPAM_RECORDDATE: toDateString(new Date()),
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '記錄農場', field: 'BPAM_FARMNAME', width: 'min-w-[150px]' },
    { header: '記錄田區', field: 'BPAM_LANDNAME', width: 'min-w-[150px]' },
    { header: '記錄時間', field: 'BPAM_RECORDDATE', width: 'min-w-[150px]' },
    { header: '記錄訊息', field: 'BPAM_NOTICEMSG', width: 'min-w-[150px]' },
    { header: '綠燈', field: 'BPAM_ALERTGREEN', width: 'min-w-[50px]' },
    { header: '黃燈', field: 'BPAM_ALERTYELLOW', width: 'min-w-[50px]' },
    { header: '紅燈', field: 'BPAM_ALERTRED', width: 'min-w-[50px]' },
    {
      header: '是否預警',
      field: 'BPAM_ALERTYN',
      width: 'min-w-[80px]',
      template: 'custom',
      customRender: (row) => (<div className="text-center">{row['BPAM_ALERTYN'] === 'y' ? '是' : '否'}</div>),
    },
  ];

  const progApi = 'AGI001F';
  const title = '褐飛蝨拍照上傳';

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
  const [issendDL, setIssendDL] = useState([]);
  const [isalertDL, setIsalertDL] = useState([]);
  const [landDL, setLandDL] = useState([]);

  const modelRef = useRef(null);
  useEffect(() => {
    cocoSsd.load().then((loadedModel) => {
      console.log('模型載入成功');
      modelRef.current = loadedModel;
    }).catch((err) => {
      console.error('模型載入失敗:', err);
    });
  }, []);

  const imageRefs = useRef({});

  const handleImageLoad = async (id) => {
    let editedDetail = getValues('editedDetail');
    if (editedDetail[id].IS_LOADED) return;
    const image = imageRefs.current[id];
    if (!modelRef.current || !image) return;

    const MIN_WIDTH = 1920;
    const MIN_HEIGHT = 1080;

    const base64 = await imageElementToBase64(image);
    const predictions = await modelRef.current.detect(image);
    const gps = await exifr.gps(image).catch(() => null);
    const { width, height } = await getImageSize(base64);

    let str = '';
    for (let k in predictions) {
      if (str === '') {
        str = predictions[k].class;
      } else {
        str = str + '、' + predictions[k].class;
      }
    }

    editedDetail[id].IS_LOADED = true;
    editedDetail[id].PREDICTIONS = str;
    editedDetail[id].STR_1080P = (width >= MIN_WIDTH && height >= MIN_HEIGHT) ? '合格' : '不足';
    editedDetail[id].IS_PREDICTIONS = (str !== '');
    editedDetail[id].IS_GPS = gps;
    editedDetail[id].IS_1080P = (width >= MIN_WIDTH && height >= MIN_HEIGHT);

    setValue('editedDetail', editedDetail);
  };

  const cantSaveRef = useRef(null);

  const renderImgStatus = () => {
    if (isEdit) {
      return (
        <>
        </>
      );
    }
    let editedDetail = getValues('editedDetail');
    let IS_PREDICTIONS = 0;
    let IS_GPS = 0;
    let IS_1080P = 0;
    for (let k in editedDetail) {
      if (editedDetail[k].IS_PREDICTIONS) {
        IS_PREDICTIONS++;
      }
      if (editedDetail[k].IS_GPS) {
        IS_GPS++;
      }
      if (editedDetail[k].IS_1080P) {
        IS_1080P++;
      }
    }
    let countStatus = '不符⚠️';
    let predictionStatus = '不符⚠️';
    let gpsStatus = '不符⚠️';
    let dpiStatus = '不符⚠️';

    if (editedDetail.length > 0) {
      if (editedDetail.length > 6) {
        countStatus = '✔️';
      }
      predictionStatus = '✔️';
      if (IS_PREDICTIONS > 0) {
        predictionStatus = '不符⚠️';
      }
      if (IS_GPS !== 0 && IS_GPS === editedDetail.length) {
        gpsStatus = '✔️';
      }
      if ((editedDetail.length - IS_1080P) > 0) {
        dpiStatus = '不足❌';
        cantSaveRef.current = true;
      } else {
        dpiStatus = '✔️';
        cantSaveRef.current = false;
      }
    }
return (
  <div key={index} className="max-w-md mx-auto p-4 border rounded-md shadow-sm bg-white my-2">
    <h3 className="text-lg font-semibold mb-2">影像品質檢查結果</h3>
    <ul className="space-y-2 text-sm text-gray-800">
      <li className="flex justify-between items-center">
        <span>最佳張數（建議7~10張）：</span>
        <span>
          {editedDetail.length} 張 <span className="ml-2">{countStatus}</span>
        </span>
      </li>
      <li className="flex justify-between items-center">
        <span>影像預辨識：</span>
        <span>
          {IS_PREDICTIONS} 張 <span className="ml-2">{predictionStatus}</span>
        </span>
      </li>
      <li className="flex justify-between items-center">
        <span>照片 GPS 定位：</span>
        <span>
          {IS_GPS} 張 / {editedDetail.length} 張
          <span className="ml-2">{gpsStatus}</span>
        </span>
      </li>
      <li className="flex justify-between items-center">
        <span>解析度不足（需1080P以上）：</span>
        <span>
          {editedDetail.length - IS_1080P} 張 <span className="ml-2">{dpiStatus}</span>
        </span>
      </li>
    </ul>
  </div>
);

  }

  const imageElementToBase64 = (img) => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg'); // 或 'image/png'
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      }
    });
  }

  const getImageSize = (src) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.src = src;
    });
  }

  const fileInputRef = useRef(null);

  const handleFileChange = async (event) => {
    const files = event.target.files;
    console.log('files', files);
    let editedDetail = getValues('editedDetail');
    if ((editedDetail.length + files.length) > 10) {
      Swal.fire({
        title: '總上傳照片不可超過十張',
        icon: 'warning',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }
    try {
      dispatch(setLoading(true));
      if (files) {
        for (let k = 0; k < files.length; k++) {
          console.log('k', k);
          await uploadFile(files[k]);
          handlePageChange('detail', 1, 10);
        }
      }
    } catch (err) {
      console.log(err);
    } finally {
      fileInputRef.current.value = null;
      dispatch(setLoading(false));
    }
  };


  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append("files", file);

    try {
      const response = await fetchDataUpload2(`${progApi}/UploadFile`, formData);
      let editedDetail = getValues('editedDetail');
      let row = getValues('emptyRow')[0]?.emptyRow;
      let ROWSEQ_O = 0;
      if (editedDetail.length > 0) {
        ROWSEQ_O = editedDetail[editedDetail.length - 1].ROWSEQ_O;
      }
      editedDetail.push(row);
      editedDetail[editedDetail.length - 1].BPAD_IMGPATH = response[0];
      editedDetail[editedDetail.length - 1].IS_UPLOAD = true;
      editedDetail[editedDetail.length - 1].ROWSEQ_O = ROWSEQ_O + 1;
      setValue('editedDetail', editedDetail);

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
    {
      header: '',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete'],
    },
    {
      header: '圖片',
      field: 'BPAD_IMGPATH',
      width: 'min-w-[200px]',
      template: 'custom',
      customRender: (row, rowIndex) => (
        <div>
          {row['BPAD_IMGPATH'] && (
            <>
              <img
                crossOrigin="anonymous"
                src={import.meta.env.VITE_BASEURL + 'img/brown_planthopper/' + row['BPAD_IMGPATH']}
                alt={row['BPAD_IMGPATH']}
                style={{ width: '200px', marginRight: '10px' }}
                ref={(el) => (imageRefs.current[rowIndex] = el)}
                onLoad={() => handleImageLoad(rowIndex)}
              />
              <div>
                {row['PREDICTIONS'] && (
                  <>
                    檢測到的物件：{row['PREDICTIONS']}
                  </>
                )}
              </div>
              <div>
                {row['STR_1080P'] && (
                  <>
                    清晰度：{row['STR_1080P']}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      ),
    },
  ]);

  const customButtons = [
    {
      key: 'upload',
      label: '上傳圖片',
      leftIcon: 'faUpload',
      className: '',
      onClick: (rowData) => {
        fileInputRef.current.click();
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
    BPAM_FARMID: '',
    BPAM_PREFLYDATES: null,
    BPAM_PREFLYDATEE: null,
    BPAM_FLYDATES: null,
    BPAM_FLYDATEE: null,
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        BPAM_PLANNAME: '',
        BPAM_FARMID: '',
        BPAM_PLANGROUP: '',
        BPAM_TIMES: '',
        BPAM_ISALERT: '',
        BPAM_ALERTDATE: '',
        BPAM_SEEDROOM: '',
        BPAM_ISSEND: '',
        BPAM_PREFLYDATE: '',
        BPAM_FLYDATE: '',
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

        if (initData.opData['FARMID_DL']) {
          setFarmDL(initData.opData['FARMID_DL']);
        }
        if (initData.opData['ISALERT_DL']) {
          setIsalertDL(initData.opData['ISALERT_DL']);
        }
        if (initData.opData['ISSEND_DL']) {
          setIssendDL(initData.opData['ISSEND_DL']);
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
    rowData.BPAM_FARMID = rowData.BPAM_FARMID.toString();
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

      const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.BPAM_FARMID, 'GET');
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

      if (newEditMData.BPAM_RECORDDATE) {
        const date = new Date(newEditMData.BPAM_RECORDDATE);
        newEditMData.BPAM_RECORDDATE = toDateString(date);
      }

      for (let k in newEditedDetail[0]) {
        newEditedDetail[0][k].IS_LOADED = true;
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

  const handleFarmChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + item.KEY, 'GET');

    if (initData.opData['FARMLAND_DL']) {
      setLandDL(initData.opData['FARMLAND_DL']);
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
    if (editedMData.BPAM_FARMID === '') {
      return '農場名稱不可空白';
    }
    if (editedMData.BPAM_LANDID === '') {
      return '農地名稱不可空白';
    }
    if (editedMData.BPAM_RECORDDATE === '') {
      return '紀錄日期不可空白';
    }
    if (cantSaveRef.current) {
      return '上傳照片不符規定';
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
        multiple
        accept="image/*"
      />
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faBug} iconColor="text-purple-600" />}>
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
                  id="BPAM_FARMID"
                  label="農場名稱"
                  value={watch('editedMData.BPAM_FARMID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BPAM_FARMID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id="BPAM_FARMID"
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

              {/* 農地名稱 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="BPAM_LANDID"
                  label="農地名稱"
                  value={watch('editedMData.BPAM_LANDID')}
                  text="內容不可空白"
                  className="px-2 mr-4 flex-shrink-0"
                  required={true}
                >
                  <Controller
                    name="editedMData.BPAM_LANDID"
                    control={control}
                    render={({ field }) => (
                      <div className="relative w-full max-w-md">
                        <Dropdown
                          id="BPAM_LANDID"
                          title="--請選擇--"
                          field={field}
                          data={landDL}
                          position="bottom-left"
                          className="w-full z-20"
                          addInputWithFilter={true}
                          disabled={isEdit}
                        />
                      </div>
                    )}
                  />
                </Label>
              </div>

              {/* 紀錄日期 */}
              <div className="flex items-center space-x-1">
                <Label
                  id="BPAM_RECORDDATE"
                  label="紀錄日期"
                  value={watch('editedMData.BPAM_RECORDDATE')}
                  text="內容不可空白"
                  className="px-2 mr-10 flex-shrink-0"
                >
                  <Controller
                    name="editedMData.BPAM_RECORDDATE"
                    control={control}
                    render={({ field }) => (
                      <div className="w-full max-w-md">
                        <DatePicker
                          field={field}
                          value={field.value}
                          setValue={() => { }}
                          onChange={(date) => field.onChange(date)}
                          className="w-full border rounded-md p-2"
                          placeholder="請選擇日期"
                          disabled={isEdit}
                        />
                      </div>
                    )}
                  />
                </Label>
              </div>
            </div>

            <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className="">
                <BTableImg2
                  name="editedDetail"
                  title=''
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
              <div className="">
                {renderImgStatus()}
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
                  name={`searchTerm.BPAM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='BPAM_FARMID'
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
                  name={`searchTerm.BPAM_LANDID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='BPAM_LANDID'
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
              <Label label={'辨識日期區間'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.BPAM_RECORDDATES`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="BPAM_RECORDDATES"
                      field={field}
                      type="date"
                      className="col-span-4"
                      placeholder="辨識日期"
                    />
                  )}
                />
                <Controller
                  name={`searchTerm.BPAM_RECORDDATEE`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="BPAM_RECORDDATEE"
                      field={field}
                      type="date"
                      className="col-span-4"
                      placeholder="辨識日期"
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
                  name={`searchTerm.BPAM_ALERTYN`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='BPAM_ALERTYN'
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
