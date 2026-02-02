// 程式名稱: 溫室資訊
// 系統代號: AGS004Q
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
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);
const MD = () => {
  
  const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  }

  const initMDataValue = {
  };

  const [SENSORDATAColumns, setSENSORDATAColumns] = useState([
    {
      header: '資料',
      field: 'SD_SENSORDATA',
      width: 'min-w-[200px]',
      template: 'custom',
      customRender: (row, rowIndex) => (
        <div>
          <div>
            <>
              設備：{row['SENSORNICKNAME']}
            </>
          </div>
          <div>
            <>
              數據：{row['SD_SENSORDATA']}
            </>
          </div>
          <div>
            <>
              時間：{row['SD_DATADATE'].toString().split('T')[0] + ' ' + row['SD_DATADATE'].toString().split('T')[1].split('.')[0]}
            </>
          </div>
        </div>
      ),
    },
  ]);

  const progApi = 'AGS004Q';
  const title = '溫室資訊';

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
    SENSORDATALISTCurrentPage: 1,
    SENSORDATACurrentPage: 1,
  });
  const [itemsPerPageMap, setItemsPerPageMap] = useState({
    masterItemsPerPage: 10, // 預設表格每頁顯示筆數
    detailItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail2ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    detail3ItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    SENSORDATALISTItemsPerPage: 10, // 預設明細表格每頁顯示筆數
    SENSORDATAItemsPerPage: 10, // 預設明細表格每頁顯示筆數
  });
  const [activeIndex, setActiveIndex] = useState(0); //Tab切換的index
  const [columnsIndex, setColumnsIndex] = useState(0);

  const [tab, setTab] = useState('1');
  const handleTabsClick = (tabId) => {
    setChangePage(false);
    setTab(tabId);
  };

  const cantSaveRef = useRef(null);

  const fileInputRef = useRef(null);

  const [columns, setColumns] = useState([
    {
      header: '',
      field: 'actions',
      template: 'actions',
      width: 'min-w-[35px]',
      actions: ['onDelete'],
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
    DTSNO: '',
    SENSORNO: '',
    DAY: '1',
  };
  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
      },
      masterData: [], // API拿回的M檔資料
      editedDetail: [], // tab 1 的明細資料
      SENSORDATA: [], // API拿回的M檔資料
      SENSORDATALIST: [], // API拿回的M檔資料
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
  const SENSORDATA = getValues('SENSORDATA');
  const SENSORDATALIST = getValues('SENSORDATALIST');
  const searchTerm = getValues("searchTerm");

  //  const { fields, append, remove } = useFieldArray();
  const detailDataHook = useFieldArray({
    control,
    mode: 'onTouched',
    name: 'editedDetail',
  });

  //#region 打API取初始化資料

  // 取M檔的資料 (masterData)

  const [lineData, setLineData] = useState({
      labels: [],
      datasets: [
          {
              label: "",
              data: [],
              borderColor: "rgba(75,192,192,1)",
              backgroundColor: "rgba(75,192,192,0.2)",
              tension: 0.4,
          },
      ],
  });
  const [lineOptions, setLineOptions] = useState({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
          legend: { display: false },
      },
      scales: {
          y: {
              min: 0,
              max: 20,
              ticks: {
                  callback: function (value, index, values) {
                      return value;
                  },
                  stepSize: 10,
              }
          }
      }
  });

  const [isChartShow, setIsChartShow] = useState(false);
  const fetchSearchData = async () => {
    try {
      let { searchTerm } = methods.getValues();

      let SENSORDATA = [];
      const SENSORDATAres = await fetchData(`${progApi}/SENSORDATA?DTSNO=${searchTerm.DTSNO}`, 'GET');
      if (SENSORDATAres.opData['SENSORDATA']) {
        SENSORDATA = SENSORDATAres.opData['SENSORDATA'];
      }
      
      let SENSORDATALIST = [];
      const SENSORDATALISTres = await fetchData(`${progApi}/SENSORDATALIST?DTSNO=${searchTerm.DTSNO}&SENSORNO=${searchTerm.SENSORNO}&DAY=${searchTerm.DAY}`, 'GET');
      if (SENSORDATALISTres.opData['SENSORDATALIST']) {
        SENSORDATALIST = SENSORDATALISTres.opData['SENSORDATALIST'];
      }

      setIsChartShow(false);

      let labels = [];
      let datas = [];
      for (let k in SENSORDATALIST) {
          if (SENSORDATALIST[k].SD_SENSORDATA) {
              let label = SENSORDATALIST[k].SD_DATADATE.toString().split('T')[0] + ' ' + SENSORDATALIST[k].SD_DATADATE.toString().split('T')[1].split('.')[0];
              labels.push(label);
              datas.push(SENSORDATALIST[k].SD_SENSORDATA.toString());
              setIsChartShow(true);
          }
      }

      console.log(labels);
      console.log(datas);

      let lineData = {
          labels: labels,
          datasets: [
              {
                  label: "",
                  data: datas,
                  borderColor: "rgba(75,192,192,1)",
                  backgroundColor: "rgba(75,192,192,0.2)",
                  tension: 0.4, // 平滑線條
              },
          ],
      };

      await setLineData(lineData);

      await setLineOptions({
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
              legend: { display: false },
          },
          scales: {
              y: {
                  min: 0,
                  max: Math.ceil(Math.max(...lineData.datasets[0].data) / 10) * 10,
                  ticks: {
                      callback: function (value, index, values) {
                          return value;
                      },
                      stepSize: 10
                  }
              }
          }
      });

      setValue('SENSORDATALIST', SENSORDATALIST);
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  const [LAND, setLAND] = useState([]); 
  const [SENSORSET, setSENSORSET] = useState([]); 
  const [DAY, setDAY] = useState([
    {KEY: '1', DESC: '當天'},
    {KEY: '3', DESC: '3天前'},
    {KEY: '7', DESC: '7天前'},
  ]); 
  useEffect(() => {
    // 取dropDown data
    const fetchInitData = async () => {
      try {
        dispatch(setLoading(true));
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);

        const LAND = await fetchData(`${progApi}/LAND`, 'GET');
        if (LAND.opData['LAND']) {
          setLAND(LAND.opData['LAND']);
          searchTerm.DTSNO = LAND.opData['LAND'][0].KEY;
        }

        const SENSORSET = await fetchData(`${progApi}/SENSORSET?DTSNO=${searchTerm.DTSNO}`, 'GET');
        if (SENSORSET.opData['SENSORSET']) {
          setSENSORSET(SENSORSET.opData['SENSORSET']);
          searchTerm.SENSORNO = SENSORSET.opData['SENSORSET'].length > 0 ? SENSORSET.opData['SENSORSET'][0].KEY : '';
        }

        let SENSORDATA = [];
        const SENSORDATAres = await fetchData(`${progApi}/SENSORDATA?DTSNO=${searchTerm.DTSNO}`, 'GET');
        if (SENSORDATAres.opData['SENSORDATA']) {
          SENSORDATA = SENSORDATAres.opData['SENSORDATA'];
        }

        let SENSORDATALIST = [];
        const SENSORDATALISTres = await fetchData(`${progApi}/SENSORDATALIST?DTSNO=${searchTerm.DTSNO}&SENSORNO=${searchTerm.SENSORNO}&DAY=1`, 'GET');
        if (SENSORDATALISTres.opData['SENSORDATALIST']) {
          SENSORDATALIST = SENSORDATALISTres.opData['SENSORDATALIST'];
        }

        setIsChartShow(false);

        let labels = [];
        let datas = [];
        for (let k in SENSORDATALIST) {
            if (SENSORDATALIST[k].datetime) {
                let label = SENSORDATALIST[k].SD_DATADATE.toString().split('T')[0] + ' ' + SENSORDATALIST[k].SD_DATADATE.toString().split('T')[1].split('.')[0];
                labels.push(label);
                datas.push(SENSORDATALIST[k].SD_SENSORDATA.toString());
                setIsChartShow(true);
            }
        }

        let lineData = {
            labels: labels,
            datasets: [
                {
                    label: "",
                    data: datas,
                    borderColor: "rgba(75,192,192,1)",
                    backgroundColor: "rgba(75,192,192,0.2)",
                    tension: 0.4, // 平滑線條
                },
            ],
        };

        await setLineData(lineData);

        await setLineOptions({
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
            },
            scales: {
                y: {
                    min: 0,
                    max: Math.ceil(Math.max(...lineData.datasets[0].data) / 10) * 10,
                    ticks: {
                        callback: function (value, index, values) {
                            return value;
                        },
                        stepSize: 10
                    }
                }
            }
        });

        let newData = addCheckedProperty(initData.masterData);

        // methods.setValue('masterData', initData.masterData);
        const { masterData, ...rest } = getValues();
        reset({
          ...rest,
          masterData: initData.masterData,
          SENSORDATA: SENSORDATA,
          SENSORDATALIST: SENSORDATALIST,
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
      const updatedColumns = [...columns];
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
    
    const updatedColumns = [...columns];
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
    console.log('addMasterData',changePage);
    setChangePage(true);
    console.log('addMasterData',changePage);
    setIsAddMData(true);
    setIsEdit(false);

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
      // const rowSeq = tempData.findIndex((x) => x.ROWSEQ == newCurrentItems[0].ROWSEQ);
      // //tempData.unshift(insertData.curRow);
      // // insertData.curRow["ROWSEQ_O"] = insertData.curRow.ROWSEQ;
      // const maxNum = setNewRowId(insertData.curRow, tempData);
      // insertData.curRow['ROWSEQ_O'] = maxNum;
      // insertData.curRow['ROWSEQ'] = maxNum;

      // tempData.splice(rowSeq, 0, insertData.curRow);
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
  const centerTemplate1 = (
    <>
      {!isEdit && (
        <div className="flex gap-2">
          <Button label="送出資料" onClick={handleSubmit((data) => onSave(data))} />
        </div>
      )}
    </>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Button leftIcon={faCode} label="測試" onClick={mDataTest} /> */}
    </div>
  );
  //#endregion

  const verify = () => {
    return '';
  };
  
  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage>
            <div className="pb-4 w-full flex flex-row justify-center gap-2">
              <button
                onClick={() => handleTabsClick('1')}
                className={`${
                  tab === '1' ? 'bg-primary' : 'bg-blue-300 text-gray-700'
                } flex-1 flex justify-center items-center px-3 py-2 rounded font-semibold hover:opacity-80 px-4 py-2 focus:outline-none`}
              >
                感測設備最新資料
              </button>
              <button
                onClick={() => handleTabsClick('2')}
                className={`${
                  tab === '2' ? 'bg-primary' : 'bg-blue-300 text-gray-700'
                } flex-1 flex justify-center items-center px-3 py-2 rounded font-semibold hover:opacity-80 px-4 py-2 focus:outline-none`}
              >
                感測設備歷史資料
              </button> 
            </div> 
              <>
                {tab === '1' && (
                  <>
                    <div className="w-full flex flex-row lg:justify-start gap-2">
                      <div className="flex w-[50%]">
                        <Label label={'農地'} className="justify-end col-span-2 px-2 w-[20%]">
                          <Controller
                            name={`searchTerm.DTSNO`}
                            control={control}
                            render={({ field }) => (
                              <Dropdown
                                id='DTSNO'
                                title='--請選擇--'
                                field={field}
                                data={LAND}
                                position='bottom-left'
                                className='w-full z-20'
                                addInputWithFilter={true}
                                handleParentChange={fetchSearchData}
                              />
                            )}
                          />
                      </Label>
                      </div>
                      <div className="flex w-[50%]">
                      </div>
                    </div>
                    <br/>
                    <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
                      <div className="">
                        <BTableImg2
                          name="SENSORDATA"
                          title=''
                          columns={SENSORDATAColumns}
                          setColumns={setSENSORDATAColumns}
                          methods={methods}
                          useFieldArrayMethods={detailDataHook}
                          currentPage={currentPageMap.SENSORDATACurrentPage}
                          itemsPerPage={itemsPerPageMap.SENSORDATAItemsPerPage}
                          handlePageChange={(newPage, newItemsPerPage) =>
                            handlePageChange('SENSORDATA', newPage, newItemsPerPage)
                          }
                        />
                      </div>
                    </div>
                  </>
                )}
                {tab === '2' && (
                  <>
                  <div className="w-full flex flex-row lg:justify-start gap-2">
                    <div className="flex w-[50%]">
                      <Label label={'農地'} className="justify-end col-span-2 px-2 w-[20%]">
                        <Controller
                          name={`searchTerm.DTSNO`}
                          control={control}
                          render={({ field }) => (
                            <Dropdown
                              id='DTSNO'
                              title='--請選擇--'
                              field={field}
                              data={LAND}
                              position='bottom-left'
                              className='w-full z-20'
                              addInputWithFilter={true}
                              handleParentChange={fetchSearchData}
                            />
                          )}
                        />
                    </Label>
                    </div>
                    <div className="flex w-[50%]">
                      <Label label={'設備'} className="justify-end col-span-2 px-2 w-[20%]">
                        <Controller
                          name={`searchTerm.SENSORNO`}
                          control={control}
                          render={({ field }) => (
                            <Dropdown
                              id='SENSORNO'
                              title='--請選擇--'
                              field={field}
                              data={SENSORSET}
                              position='bottom-left'
                              className='w-full z-20'
                              addInputWithFilter={true}
                              handleParentChange={fetchSearchData}
                            />
                          )}
                        />
                    </Label>
                    </div>
                  </div>
                  <br/>
                  <div className="w-full flex flex-row lg:justify-start gap-2">
                    <div className="flex w-[50%]">
                      <Label label={'天數'} className="justify-end col-span-2 px-2 w-[20%]">
                        <Controller
                          name={`searchTerm.DAY`}
                          control={control}
                          render={({ field }) => (
                            <Dropdown
                              id='DAY'
                              title='--請選擇--'
                              field={field}
                              data={DAY}
                              position='bottom-left'
                              className='w-full z-20'
                              addInputWithFilter={true}
                              handleParentChange={fetchSearchData}
                            />
                          )}
                        />
                    </Label>
                    </div>
                    <div className="flex w-[50%]">
                    </div>
                  </div>
                  <br/>
                    <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
                      <div className="w-full h-[480px]">
                        {!(lineData && lineData.datasets[0].data && lineData.datasets[0].data.length > 0) && (
                          <div className="w-full text-center">查無資料</div>
                        )}
                        <Line data={lineData} options={lineOptions} />
                      </div>
                    </div>
                  </>
                )}
              </> 
        </MainPage>
      </div>
    </div>
  );
};
export default MD;
