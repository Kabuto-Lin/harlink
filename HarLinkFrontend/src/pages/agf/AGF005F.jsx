// 程式名稱: 地籍圖資整合
// 系統代號: AGF005F
// 作    者: SHENG LUN
// 異動記錄:
// Date         PG          Memo
// ----------   ----------  -------------------------

import { forwardRef, useState, useRef } from 'react';
import { Marker, APIProvider, Map, useMapsLibrary, useMap } from '@vis.gl/react-google-maps';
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
  getAccessToken,
  getMaxRowId,
  addCheckedProperty,
} from '../../CustomHook/func';
import BTable from '../../components/BTable';
import { setPage } from '../../store';
import mapImage from '../../assets/map.png';
import { faMap } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    FLM_FARMID: '',
    FLM_CROPID: '',
    FLM_ADDR: '',
  };
  const masterColumns = [
  ];

  const progApi = 'AGF005F';
  const title = '地籍圖資整合';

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
  const [famerColumns, setFamerColumns] = useState([]);
  const [farmlandColumns, setFarmlandColumns] = useState([]);
  const [TAFTFamerColumns, setTAFTFamerColumns] = useState([]);
  const [TAFTFarmlandColumns, setTAFTFarmlandColumns] = useState([]);
  const [cityColumns, setCityColumns] = useState([]);
  const [countryColumns, setCountryColumns] = useState([]);

  const [columns, setColumns] = useState([

  ]);

  useEffect(() => {
    console.log("Columns:", columns); // 檢查是否有 handleParentChange
  }, [columns]);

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
    FLM_FARMID: '',
    FLM_LANDID: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        FLM_FARMID: '',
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
  const [mapKey, setMapKey] = useState(0);
  const [polygonData, setPolygonData] = useState([
  ]);

  const PolygonLayer = forwardRef(({ polygons = [], onPolygonClick }, ref) => {
    const map = useMap();
    const mapsLibrary = useMapsLibrary("geometry");
    const [polygonInstances, setPolygonInstances] = useState([]);

    useEffect(() => {
      if (!map || !mapsLibrary || polygons.length === 0) return;

      // 清除舊的 Polygon
      polygonInstances.forEach(polygon => polygon.setMap(null));

      // 建立新的 Polygons
      const newPolygons = polygons.map(({ farmid, landid, polygonCoords, strokeColor = '#ff0000', fillColor = '#ff0000' }) => {
        const polygon = new window.google.maps.Polygon({
          paths: polygonCoords,
          strokeColor: strokeColor,
          strokeOpacity: 1,
          strokeWeight: 3,
          fillColor: fillColor,
          fillOpacity: 0.7,
          clickable: true,
        });

        const fireClick = (event) => {
          event.domEvent?.preventDefault?.();
          if (onPolygonClick) {
            onPolygonClick(farmid, landid);   // ✅ 傳兩個參數
          }
        };

        polygon.addListener("click", fireClick);
        polygon.addListener("dblclick", fireClick);
        polygon.addListener("touchstart", fireClick);
        polygon.addListener("touchend", fireClick);
        polygon.addListener("pointerup", fireClick);

        polygon.setMap(map);
        return polygon;
      });

      setPolygonInstances(newPolygons);

      return () => {
        newPolygons.forEach(polygon => polygon.setMap(null));
      };
    }, [map, mapsLibrary, polygons]);

    return null;
  });


  const [landname, setLandname] = useState('');
  const [culturearea, setCulturearea] = useState('');
  const [placecroparea, setPlacecroparea] = useState('');
  const [cropname, setCropname] = useState('');
  const [breedname, setBreedname] = useState('');
  const [gdd, setGdd] = useState('');

  const [tab, setTab] = useState('1');
  const [operations, setOperations] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const handleOperationsClick = () => {
    setTab('1');
  };
  const handleAlertsClick = () => {
    setTab('2');
  };

  const [SF_FERT_RAIN_710, setSF_FERT_RAIN_710] = useState(0);
  const [SF_SPRAY_RAIN_1518, setSF_SPRAY_RAIN_1518] = useState(0);
  const [SF_FERT_RAIN_1518, setSF_FERT_RAIN_1518] = useState(0);
  const [SF_SPRAY_RAIN_12H, setSF_SPRAY_RAIN_12H] = useState(0);
  const [SF_SPRAY_TP_MAX, setSF_SPRAY_TP_MAX] = useState(0);
  const [SF_SPRAY_EVA, setSF_SPRAY_EVA] = useState('慢');
  const [SF_FERT_RAIN_72_S, setSF_FERT_RAIN_72_S] = useState(0);
  const [SF_FERT_RAIN_72_L, setSF_FERT_RAIN_72_L] = useState(0);
  const [WEATHER2, setWEATHER2] = useState([]);
  const [ISWEATHER, setISWEATHER] = useState(false);

  const handleAlert = async (farmid, landid) => {

    const initDataThopperalert = await fetchData(`${progApi}/thopperalert?FARMID=` + farmid + `&LANDID=` + landid, 'GET');
    const initDataBlastalert = await fetchData(`${progApi}/blastalert?FARMID=` + farmid + `&LANDID=` + landid, 'GET');
    let ALERTs = [];
    let THOPPERALERTs = [];
    if (initDataThopperalert.opData['THOPPERALERT']) {
      THOPPERALERTs = initDataThopperalert.opData['THOPPERALERT'];
    }
    for (let k in THOPPERALERTs) {
      if (THOPPERALERTs[k].BPAM_RECORDDATE) {
        let COLOR = '';
        if (THOPPERALERTs[k].BPAM_ALERTGREEN && THOPPERALERTs[k].BPAM_ALERTGREEN === 1) {
          COLOR = 'GREEN';
        }
        if (THOPPERALERTs[k].BPAM_ALERTYELLOW && THOPPERALERTs[k].BPAM_ALERTYELLOW === 1) {
          COLOR = 'YELLOW';
        }
        if (THOPPERALERTs[k].BPAM_ALERTRED && THOPPERALERTs[k].BPAM_ALERTRED === 1) {
          COLOR = 'RED';
        }
        let ALERT = {
          TYPE: 'THOPPERALERT',
          FARM_ID: farmid.toString(),
          LAND_ID: THOPPERALERTs[k].FLM_LANDID.toString(),
          NOTICE_ID: THOPPERALERTs[k].BPAM_NOTICEID.toString(),
          BLAST_ID: '',
          DATE: THOPPERALERTs[k].BPAM_RECORDDATE.toString().split('T')[0],
          MSG: THOPPERALERTs[k].BPAM_NOTICEMSG.replaceAll('\\n', '\n'),
          READYN: THOPPERALERTs[k].BPAM_READYN === 'y' ? '已讀取' : '未讀取',
          COLOR: COLOR
        };
        ALERTs.push(ALERT);
      }
    }
    let BLASTALERTs = [];
    if (initDataBlastalert.opData['BLASTALERT']) {
      BLASTALERTs = initDataBlastalert.opData['BLASTALERT'];
      for (let k in BLASTALERTs) {
        if (BLASTALERTs[k].RBA_RECORDDATE) {
          let ALERT = {
            TYPE: 'BLASTALERT',
            FARM_ID: farmid.toString(),
            LAND_ID: landid.toString(),
            NOTICE_ID: '',
            BLAST_ID: BLASTALERTs[k].RBGM_BLASTID.toString(),
            DATE: BLASTALERTs[k].RBA_RECORDDATE.toString().split('T')[0],
            MSG: BLASTALERTs[k].RBA_MSG.replaceAll('\\n', '\n'),
            READYN: BLASTALERTs[k].RBA_READYN === 'y' ? '已讀取' : '未讀取',
            COLOR: ''
          };
          ALERTs.push(ALERT);
        }
      }
    }
    setAlerts(ALERTs);
  }

  const handlePolygonClick = async (farmid, landid) => {
    try {
      console.log('farmid', farmid);
      console.log('landid', landid);
      for (let k in markerData) {
        if (markerData[k].landid === landid && markerData[k].plantYN !== 'Y') {
          swalFailedMsg("此農地為空地，請選取其他農地");
          return 0;
        }
      }

      dispatch(setLoading(true));
      localStorage.setItem('farmid', farmid);
      localStorage.setItem('landid', landid);
      const initDataLandInfo = await fetchData(`${progApi}/land_info?FARMID=` + farmid + `&LANDID=` + landid, 'GET');
      const initDataOperationInfo = await fetchData(`${progApi}/operation_info?FARMID=` + farmid + `&LANDID=` + landid, 'GET');
      if (initDataLandInfo.opData['FARMLAND_INFO'] && initDataLandInfo.opData['FARMLAND_INFO'].length > 0) {
        setLandname(initDataLandInfo.opData['FARMLAND_INFO'][0].FLM_LANDNAME ?? '');
        setCulturearea('農地面積(平方公尺)：' + (initDataLandInfo.opData['FARMLAND_INFO'][0].FLM_CULTUREAREA ?? ''));
        setPlacecroparea('種植面積(平方公尺)：' + (initDataLandInfo.opData['FARMLAND_INFO'][0].CBL_PLACECROPAREA ?? ''));
        setCropname('作物名稱：' + (initDataLandInfo.opData['FARMLAND_INFO'][0].BC_CROPNAME ?? ''));
        setBreedname('品種名稱：' + (initDataLandInfo.opData['FARMLAND_INFO'][0].BCB_BREEDNAME ?? ''));
      } else {
        return false;
      }
      if (initDataLandInfo.opData['TARGET_GDD'] && initDataLandInfo.opData['TARGET_GDD'].length > 0) {
        setGdd('目前積溫：' + (initDataLandInfo.opData['TARGET_GDD'][0].CUMULATIVE_GDD_TO_TODAY ?? ''));
      }
      if (initDataOperationInfo.opData['OPERATION_INFO']) {
        setOperations(initDataOperationInfo.opData['OPERATION_INFO']);
      }

      methods.setValue('landid', landid);
      methods.setValue('farmid', farmid);
      await handleAlert(farmid, landid);

      setSF_FERT_RAIN_710(0);
      setSF_SPRAY_RAIN_1518(0);
      setSF_FERT_RAIN_1518(0);
      setSF_SPRAY_RAIN_12H(0);
      setSF_FERT_RAIN_72_S(0);
      setSF_SPRAY_TP_MAX(0);
      setSF_SPRAY_EVA('');
      setSF_FERT_RAIN_72_L(0);
      setISWEATHER(false);
      const initDataWeather = await fetchData(`${progApi}/weather?FARMID=` + farmid + `&LANDID=` + landid, 'GET');
      let WEATHERs = [];
      if (initDataWeather.opData['WEATHER']) {
        WEATHERs = initDataWeather.opData['WEATHER'];
        setSF_FERT_RAIN_710(WEATHERs[0].SF_FERT_RAIN_710);
        setSF_SPRAY_RAIN_1518(WEATHERs[0].SF_SPRAY_RAIN_1518);
        setSF_FERT_RAIN_1518(WEATHERs[0].SF_FERT_RAIN_1518);
        setSF_SPRAY_RAIN_12H(WEATHERs[0].SF_SPRAY_RAIN_12H);
        setSF_FERT_RAIN_72_S(WEATHERs[0].SF_FERT_RAIN_72_S);
        setSF_SPRAY_TP_MAX(WEATHERs[0].SF_SPRAY_TP_MAX);
        setSF_SPRAY_EVA(WEATHERs[0].SF_SPRAY_EVA);
        setSF_FERT_RAIN_72_L(WEATHERs[0].SF_FERT_RAIN_72_L);
        setISWEATHER(true);
      }

      const initDataWeather2 = await fetchData(`${progApi}/weather2?FARMID=` + farmid + `&LANDID=` + landid, 'GET');
      if (initDataWeather2.opData['WEATHER']) {
        WEATHERs = initDataWeather2.opData['WEATHER'];
        setWEATHER2(initDataWeather2.opData['WEATHER']);
      }

      setChangePage(true);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  const [markerData, setMarkerData] = useState([
  ]);

  const NumberMarkerLayer = forwardRef(({ markers = [] }, ref) => {
    const map = useMap();
    const [markerInstances, setMarkerInstances] = useState([]);

    useEffect(() => {
      if (!map || markers.length === 0) return;

      // 清除舊的標記
      markerInstances.forEach(marker => marker.setMap(null));

      // 建立新的標記
      const newMarkers = markers.map(({ position, labelText, fillColor = "#ff0000", strokeColor = "#ff0000" }) => {
        const marker = new window.google.maps.Marker({
          position: position,
          map: map,
          label: {
            text: labelText, // 顯示數字
            color: "#ffffff",
            fontWeight: "bold",
            fontSize: "14px",
          },
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            fillColor: fillColor,
            fillOpacity: 1,
            strokeColor: strokeColor,
            strokeWeight: 1,
            scale: 10, // 控制圓點大小
          },
        });

        return marker;
      });

      setMarkerInstances(newMarkers);

      return () => {
        newMarkers.forEach(marker => marker.setMap(null));
      };
    }, [map, markers]);

    return null;
  });


  const readThopperAlert = async (alert) => {
    const initData = await fetchData(`${progApi}/ReadThopperAlert?LAND_ID=` + alert.LAND_ID + `&NOTICE_ID=` + alert.NOTICE_ID, 'GET');
    await handleAlert(alert.FARM_ID, alert.LAND_ID);
  }
  const readBlastAlert = async (alert) => {
    const initData = await fetchData(`${progApi}/ReadBlastAlert?BLAST_ID=` + alert.BLAST_ID, 'GET');
    await handleAlert(alert.FARM_ID, alert.LAND_ID);
  }
  const fetchSearchData1 = async () => {
    let { searchTerm } = methods.getValues();
    const initData1 = await fetchData(`${progApi}/DL?FARM_ID=` + searchTerm.FLM_FARMID, 'GET');
    setInitData(initData1);
    if (initData1.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData1.opData['FARMLAND_DL']);
    }
  }
  const fetchSearchData = async () => {
    let { searchTerm } = methods.getValues();

    const initData = await fetchData(`${progApi}/land_d_search?FARMID=` + searchTerm.FLM_FARMID + `&LANDID=` + searchTerm.FLM_LANDID, 'GET');
    let polygonData = [];
    let markerData = [];
    let position = { lat: 0, lng: 0 };
    if (initData.opData['FARMLANDD_DATA']) {
      let FARMLANDD_DATAs = initData.opData['FARMLANDD_DATA'];
      const initData2 = await fetchData(`${progApi}/land_search`, 'GET');
      let FARMLAND_DATAs = [];
      if (initData2.opData['FARMLAND_DATA']) {
        FARMLAND_DATAs = initData2.opData['FARMLAND_DATA'];
      }
      const FARMLANDs = [...new Set(FARMLANDD_DATAs.map(x => x.FLD_LANDID))];
      const FARMs = [...new Set(FARMLANDD_DATAs.map(x => x.FLM_FARMID))];
      for (let k in FARMLANDs) {
        let FARMLANDD_DATA = FARMLANDD_DATAs.filter(x => x.FLD_LANDID === FARMLANDs[k]).sort((a, b) => a.FLD_SORT - b.FLD_SORT);
        let polygonCoords = [];
        for (let i in FARMLANDD_DATA) {
          polygonCoords.push({ lat: FARMLANDD_DATA[i].FLD_LAT, lng: FARMLANDD_DATA[i].FLD_LON });
          position = { lat: FARMLANDD_DATA[0].FLD_LAT, lng: FARMLANDD_DATA[0].FLD_LON };
        }
        let FARMLAND_DATA = FARMLAND_DATAs.filter(x => x.FLM_LANDID === FARMLANDD_DATA[0].FLD_LANDID);

        let data = {
          farmid: FARMs[k],
          landid: FARMLANDs[k],
          polygonCoords: polygonCoords,
          strokeColor: '#ff0000',
          fillColor: FARMLAND_DATA && FARMLAND_DATA.length > 0 && FARMLAND_DATA[0].PLANT_YN === 'Y' ? '#6666ff' : '#333333'
        };
        polygonData.push(data);
        let data1 = {
          landid: FARMLANDs[k],
          plantYN: FARMLAND_DATA && FARMLAND_DATA.length > 0 && FARMLAND_DATA[0].PLANT_YN ? FARMLAND_DATA[0].PLANT_YN : 'N',
          position: position,
          labelText: (FARMLAND_DATA && FARMLAND_DATA.length > 0 && FARMLAND_DATA[0].OPERATION_COUNT && FARMLAND_DATA[0].OPERATION_COUNT > 0) ? FARMLAND_DATA[0].OPERATION_COUNT.toString() : '0',
          fillColor: (FARMLAND_DATA && FARMLAND_DATA.length > 0 && FARMLAND_DATA[0].NOTREAD_COUNT && FARMLAND_DATA[0].NOTREAD_COUNT > 0) ? '#ff0000' : '#00dd00',
          strokeColor: '#000000'
        };
        markerData.push(data1);
      }
      if (position.lat !== 0) {
        setMapCenter(position);
      }
      setMapKey(prev => prev + 1);
      setPolygonData(polygonData);
      setMarkerData(markerData);
    }
  }

  useEffect(() => {
    // 取dropDown data
    const fetchInitData = async () => {
      try {

        let isBack = localStorage.getItem('is_back');
        if (isBack && isBack === 'Y') {
          let landid = localStorage.getItem('landid');
          let farmid = localStorage.getItem('farmid');
          if (landid && landid !== '') {
            handlePolygonClick(farmid, landid);
            localStorage.removeItem('landid');
          }
        }

        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);
        let updatedColumns = [...columns];

        // 根據optionsName動態地把選項設置到options中
        updatedColumns.forEach((col) => {
          if (col.optionsName && initData.opData[col.optionsName]) {
            col.options = initData.opData[col.optionsName]; // 把選項資料放進options中
          }
        });
        if (initData.opData['FARMID_DL']) {
          setFarmColumns(initData.opData['FARMID_DL']);
        }

        setColumns(updatedColumns);

        let newData = addCheckedProperty(initData.masterData);

        // methods.setValue('masterData', initData.masterData);
        const { masterData, ...rest } = getValues();
        const { searchTerm } = getValues();
        reset({
          ...rest,
          masterData: initData.masterData,
          emptyRow: initData.details,
        });
        setTempValue(newData); //設定M檔資料

        if (initData.opData['FARMID_DL']) {
          if (initData.opData['FARMID_DL'].length === 2) {
            searchTerm.FLM_FARMID = initData.opData['FARMID_DL'][1].KEY;
            const initData1 = await fetchData(`${progApi}/DL?FARM_ID=` + searchTerm.FLM_FARMID, 'GET');
            setInitData(initData1);
            if (initData1.opData['FARMLAND_DL']) {
              setFarmlandColumns(initData1.opData['FARMLAND_DL']);
              if (initData1.opData['FARMLAND_DL'].length === 2) {
                searchTerm.FLM_LANDID = initData1.opData['FARMLAND_DL'][1].KEY;
              }
            }
          }
        }
        setValue('searchTerm', searchTerm);
        await fetchSearchData();
      } catch (err) {
        console.log(err.message);
        swalErrorMsg();
      } finally {
        dispatch(setLoading(false));
        localStorage.removeItem('is_back');
      }
    };

    fetchInitData();
  }, []);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    rowData.FLM_FARMID = rowData.FLM_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const currentEmptyRow = getValues('emptyRow');
    currentEmptyRow[0].emptyRow.FLM_CROPNAME = rowData.FLM_CROPNAME;
    setValue('emptyRow', currentEmptyRow);

    setMarkerPosition({ lat: rowData.FLM_LAT, lng: rowData.FLM_LON });
    setMapCenter({ lat: rowData.FLM_LAT, lng: rowData.FLM_LON });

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

  const mapQueryClick = async () => {
    let editedMData = getValues('editedMData');
    let response = await fetchData(`GIS/GetGeo`, 'GET', { LandLocation: editedMData.FLM_ADDR });
    if (response && response.status === 200) {
      handleMap(response.data.LAT, response.data.LON);
    } else {
      throw new Error(response?.data?.MSG || '操作失敗');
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
    currentEmptyRow[0].emptyRow.FLM_CROPNAME = '';
    setValue('emptyRow', currentEmptyRow);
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
          reset();
          const oldDetailValue = methods.getValues('detail')[0];
          let newDetailData = buildDetailData(rowData, initData, oldDetailValue, true);
          for (let k in newDetailData) {
            newDetailData[k].newRow.FLM_DELYN = true;
            newDetailData[k].newRow.FLM_DELDATE = new Date();
          }
          const combinedData = buildCombineData(rowData, initData, 'Edit', selectedRowId, newDetailData);
          console.log('combinedData>>', combinedData);

          try {
            dispatch(setLoading(true));
            const editData = await fetchData(`${progApi}/Edit`, 'POST', combinedData);
            editData && swalSuccessMsg();

            goBackAndResetData(rowData); // 返回上一頁
            fetchSearchData(); // 重新取數據
          } catch (err) {
            console.error(err);
            //swalFailedMsg();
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

  /* M檔測試按鈕 */
  const mDataTest = () => {
    console.log('Data', methods.getValues());
    let maxRowSeq = 0;
    const emptyRowData = initData.details[0].emptyRow;

    detailDataHook.append({
      ...emptyRowData,
      FLM_CMP: masterData[selectedRowId]['FLM_CMP'],
      FLM_FARMID: masterData[selectedRowId]['FLM_FARMID'],
      FLM_CROPID: masterData[selectedRowId]['FLM_CROPID'],
      FLM_BREEDID: '',
      FLM_BREEDNAME: '',
      FLM_MEMO: '',
      isChecked: false,
      PARA_CHR3: maxRowSeq + 1,
      ROWSEQ_O: maxRowSeq + 1 || 0,
    });

    console.log('新增後資料', getValues('editedDetail'));
  };

  //#region edit Page function

  /* 返回按鈕 */
  const goBack = () => {
    setChangePage(false);
  };

  const goWork = async (operation) => {
    localStorage.setItem('operation', JSON.stringify(operation));
    let page = {
      url: "AGF003F",
      url_path: "agf"
    };
    dispatch(setPage(page));
  };

  const newWork = async () => {
    localStorage.setItem('new_operation', 'Y');
    let data = {
      FLM_FARMID: methods.getValues('farmid'),
      FLM_LANDID: methods.getValues('landid'),
    };
    localStorage.setItem('operation', JSON.stringify(data));
    let page = {
      url: "AGF003F",
      url_path: "agf"
    };
    dispatch(setPage(page));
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
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className="" onClick={openModal} />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Button leftIcon={faCode} label="測試" onClick={mDataTest} /> */}
    </div>
  );
  const endTemplate = (
    <div className="flex gap-2">
      <Button leftIcon={faCircleArrowLeft} label="返回" onClick={goBack} />
    </div>
  );
  //#endregion

  const verify = () => {
    let editedMData = getValues('editedMData');
    if (editedMData.FLM_FARMID === '') {
      return '農場不可空白';
    }
    return '';
  };

  const mapContainerStyle = {
    width: "100%",
    height: "600px",
  };

  const [mapCenter, setMapCenter] = useState({ lat: 24.288750, lng: 120.709413 });

  const [markerPosition, setMarkerPosition] = useState(null);

  const handleMapClick = useCallback(async (event) => {
    handleMap(event.detail.latLng.lat, event.detail.latLng.lng);
  }, []);

  const handleMap = async (lat, lng) => {
    // let editedMData = getValues('editedMData');
    // lat = Math.floor(lat * 1000000) / 1000000;
    // lng = Math.floor(lng * 1000000) / 1000000;
    // setMarkerPosition({ lat: lat, lng: lng });
    // editedMData.FLM_LAT = lat;
    // editedMData.FLM_LON = lng;

    // let response = await fetchData(`GIS/GetLandLocation`, 'GET', { geo: lng.toString() + "," + lat.toString() });
    // if (response && response.status === 200) {
    //     editedMData.FLM_SECTION = response.data.LAND_SECTION;
    //     editedMData.FLM_LANDNO = response.data.LAND_NUMBERS;
    //     let cityId = "";
    //     for (let k in cityColumns) {
    //         if (cityColumns[k].DESC.trim(' ') === response.data.CITY.trim(' ')) {
    //             editedMData.FLM_CITYID = cityColumns[k].KEY;
    //             cityId = cityColumns[k].KEY;
    //             break;
    //         }
    //     }
    //     if (cityId) {
    //         const initData = await fetchData(`${progApi}/DL?CITY_ID=` + cityId, 'GET');
    //         setInitData(initData);
    //         if (initData.opData['COUNTRY_DL']) {
    //           let _countryColumns = initData.opData['COUNTRY_DL'];
    //           setCountryColumns(_countryColumns);
    //           try {
    //               for (let k in _countryColumns) {
    //                   if (_countryColumns[k].DESC.trim(' ') === response.data.COUNTRY.trim(' ')) {
    //                       editedMData.FLM_COUNTRYID = _countryColumns[k].KEY;
    //                       break;
    //                   }
    //               }
    //           } catch (error) {
    //               console.error('Error fetching country list:', error);
    //           }
    //         }
    //     } else {
    //       setCountryColumns([]);
    //     }
    // } else {
    //     throw new Error(response?.data?.MSG || '操作失敗');
    // }  
    // setValue('editedMData', editedMData);      
  };

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faMap} iconColor="text-yellow-600" />}>
          {!changePage && tempValue && (
            <>

              <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* 搜尋欄位：農場 */}
                <div className="flex items-center space-x-1">
                  <Label
                    id="FLM_FARMID"
                    label="農場"
                    className="px-2 mr-4 flex-shrink-0"
                  >
                    <Controller
                      name="searchTerm.FLM_FARMID"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          id="FLM_FARMID"
                          title="--請選擇--"
                          field={field}
                          data={farmColumns}
                          position="bottom-left"
                          className="w-full max-w-md z-20"
                          addInputWithFilter={true}
                          handleParentChange={fetchSearchData1}
                        />
                      )}
                    />
                  </Label>
                </div>
                {/* 搜尋欄位：農地 */}
                <div className="flex items-center space-x-1">
                  <Label
                    id="FLM_LANDID"
                    label="農地"
                    className="px-2 mr-4 flex-shrink-0"
                  >
                    <Controller
                      name="searchTerm.FLM_LANDID"
                      control={control}
                      render={({ field }) => (
                        <Dropdown
                          id="FLM_LANDID"
                          title="--請選擇--"
                          field={field}
                          data={farmlandColumns}
                          position="bottom-left"
                          className="w-full max-w-md z-20"
                          addInputWithFilter={true}
                          handleParentChange={fetchSearchData}
                        />
                      )}
                    />
                  </Label>
                </div>
              </div>

              <br />
              <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
                <APIProvider apiKey={import.meta.env.VITE_GOOGLEMAPS}>
                  <Map
                    key={mapKey}
                    style={mapContainerStyle}
                    defaultCenter={mapCenter}
                    defaultZoom={17}
                    gestureHandling="greedy">
                    <PolygonLayer polygons={polygonData} onPolygonClick={handlePolygonClick} />
                    <NumberMarkerLayer markers={markerData} />
                  </Map>
                </APIProvider>
                <div
                  style={{
                    position: 'absolute',
                    bottom: '60px',
                    left: '30px',
                    textAlign: 'center',
                    zIndex: 10
                  }}
                >
                  <img
                    src={mapImage}
                    alt="info"
                    style={{
                      width: '100px',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '2px solid #fff',
                      boxShadow: '0 0 6px rgba(0,0,0,0.4)'
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </MainPage>
      </div>
      {changePage && (
        <div className=" absolute top-0 w-full ">
          <MainPage toolbar={<Toolbar title={title} end={endTemplate} />}>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[100%]">
                <Label
                  label={landname}
                  className="justify-end col-span-2 px-2"
                >
                </Label>
              </div>
            </div>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[100%]">
                <Label
                  label={culturearea}
                  className="justify-end col-span-2 px-2"
                >
                </Label>
              </div>
            </div>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[100%]">
                <Label
                  label={placecroparea}
                  className="justify-end col-span-2 px-2"
                >
                </Label>
              </div>
            </div>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[100%]">
                <Label
                  label={cropname}
                  className="justify-end col-span-2 px-2"
                >
                </Label>
              </div>
            </div>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[100%]">
                <Label
                  label={breedname}
                  className="justify-end col-span-2 px-2"
                >
                </Label>
              </div>
            </div>
            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <div className="flex w-[100%]">
                <Label
                  label={gdd}
                  className="justify-end col-span-2 px-2"
                >
                </Label>
              </div>
            </div>

            {ISWEATHER && (
              <div className="pt-4 w-full flex flex-row justify-start gap-2">
                <div className="grid grid-cols-4 gap-0 w-full max-w-4xl mx-auto">
                  <div
                    className={`bg-green-600 text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    肥料7-10時<br />有雨時數<br />{SF_FERT_RAIN_710}
                  </div>
                  <div
                    className={`bg-green-600 text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    噴藥15-18時<br />有雨時數<br />{SF_SPRAY_RAIN_1518}
                  </div>
                  <div
                    className={`bg-primary text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    下午<br />平均風速<br />{SF_SPRAY_TP_MAX}
                  </div>
                  <div
                    className={`bg-primary text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    下午<br />蒸乾效率<br />{SF_SPRAY_EVA}
                  </div>
                  <div
                    className={`bg-green-600 text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    肥料15-18時<br />有雨時數<br />{SF_FERT_RAIN_1518}
                  </div>
                  <div
                    className={`bg-green-600 text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    噴藥12時小時內<br />有雨時數<br />{SF_SPRAY_RAIN_12H}
                  </div>
                  <div
                    className={`bg-primary text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    72時小時<br />毛雨時數<br />{SF_FERT_RAIN_72_S}
                  </div>
                  <div
                    className={`bg-primary text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                  >
                    72時小時<br />強陣風時數<br />{SF_FERT_RAIN_72_L}
                  </div>
                </div>
              </div>
            )}

            {!ISWEATHER && (
              <div className="pt-4 w-full flex flex-row justify-start gap-2">
                <div className="grid grid-cols-5 gap-0 w-full max-w-4xl mx-auto">
                  {WEATHER2?.map((item, index) => {
                    return (
                      <div
                        className={`bg-primary text-white border border-black p-2 text-sm font-medium flex items-center justify-center h-24 whitespace-pre-line text-center`}
                      >
                        {item.WFD_TIME}<br />{item.WFD_ELEMENTNAME}<br />{item.UNIT}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <button
                onClick={handleOperationsClick}
                className={`${tab === '1' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                  } px-4 py-2 focus:outline-none`}
              >
                工作
              </button>
              <button
                onClick={handleAlertsClick}
                className={`${tab === '2' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
                  } px-4 py-2 focus:outline-none`}
              >
                通知
              </button>
            </div>
            {tab === '1' && (
              <div className="w-full border border-blue-500 p-2">
                <div className="">
                  <Button label='新增工作' className="justify-end col-span-2 px-2" onClick={() => newWork()} />
                  {operations.map((operation, index) => (
                    <div
                      key={index}
                      className={`${operation.OPERATION_BG === "RED"
                          ? "bg-[#C1EADC]"
                          : operation.OPERATION_BG === "GREEN"
                            ? "bg-green-500"
                            : "bg-slate-100"
                        } m-2 `}>
                      <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
                        {operation.OPERATION_BG !== "GREEN" && (
                          <><div className="flex w-[10%]"></div><div className="flex w-[40%]">
                            <Label
                              label={'預計完成：' + (operation.CBO_ESTIMATEDDATE ?? '').toString().split('T')[0]}
                              className="justify-end col-span-2 px-2"
                            >
                            </Label>
                          </div></>
                        )}
                        {operation.OPERATION_BG === "GREEN" && (
                          <><div className="flex w-[10%]"></div><div className="flex w-[40%]">
                            <Label
                              label={'工作日期：' + (operation.CBO_OPOPERATIONDATE ?? '').toString().split('T')[0]}
                              className="justify-end col-span-2 px-2"
                            >
                            </Label>
                          </div></>
                        )}
                        <div className="flex w-[10%]"></div><div className="flex w-[40%]">
                          <Label
                            label={'品種：' + operation.CROP_BREED}
                            className="justify-end col-span-2 px-2"
                          >
                          </Label>
                        </div>
                      </div>
                      <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
                        <div className="flex w-[10%]"></div><div className="flex w-[40%]">
                          <Label
                            label={'工作：' + operation.CO_OPERATIONNAME}
                            className="justify-end col-span-2 px-2"
                          >
                          </Label>
                        </div>
                        {operation.OPERATION_BG !== "GREEN" && (
                          <><div className="flex w-[10%]"></div><div className="flex w-[40%]">
                            <Button label='填寫工作' className="justify-end col-span-2 px-2" onClick={() => goWork(operation)} />
                          </div></>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === '2' && (
              <div className="w-full border border-blue-500 p-2">
                <div className="">
                  {alerts.map((alert, index) => (
                    <div
                      key={index}
                      className={`${alert.COLOR === "RED"
                          ? "bg-[#C1EADC]"
                          : alert.COLOR === "YELLOW"
                            ? "bg-yellow-500"
                            : alert.COLOR === "GREEN"
                              ? "bg-green-500"
                              : "bg-slate-100"
                        } m-2 `}>
                      <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
                        <div className="flex w-[10%]"></div><div className="flex w-[40%]">
                          <Label
                            label={alert.DATE}
                            className="justify-end col-span-2 px-2"
                          >
                          </Label>
                        </div>
                        <div className="flex w-[10%]"></div><div className="flex w-[40%]">
                          {alert.TYPE === 'THOPPERALERT' && alert.READYN !== '已讀取' && (
                            <Button label={alert.READYN} className="justify-end col-span-2 px-2" onClick={readThopperAlert(alert)} />
                          )}
                          {alert.TYPE === 'BLASTALERT' && alert.READYN !== '已讀取' && (
                            <Button label={alert.READYN} className="justify-end col-span-2 px-2" onClick={readBlastAlert(alert)} />
                          )}
                          {alert.READYN === '已讀取' && (
                            <Label
                              label={alert.READYN}
                              className="justify-end col-span-2 px-2"
                            >
                            </Label>
                          )}
                        </div>
                      </div>
                      <div className="w-full flex flex-col lg:flex-row lg:justify-start gap-2">
                        <div className="flex w-[100%] break-words">
                          <div className="font-semibold justify-end col-span-2 px-2">
                            {alert.MSG}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </MainPage>
        </div>
      )}
      {showModal && (
        <Modal
          show={showModal}
          setShow={setShowModal}
          submit={fetchSearchData}
          title="查詢視窗"
        >
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農場名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.FLM_FARMID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='FLM_FARMID'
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
              <Label label={'農地名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.FLM_LANDID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='FLM_LANDID'
                      title='--請選擇--'
                      field={field}
                      data={farmlandColumns}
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
    </div>
  );
};
export default MD;
