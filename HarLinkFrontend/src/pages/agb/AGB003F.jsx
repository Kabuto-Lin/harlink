// 程式名稱: 農地維護
// 系統代號: AGB003F
// 作    者: SHENG LUN
// 異動記錄:
// Date         PG          Memo
// ----------   ----------  -------------------------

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
import { faCheck, faXmark, faMound } from '@fortawesome/free-solid-svg-icons';

const MD = () => {
  const initMDataValue = {
    FLM_CITYID: '',
    FLM_CITYNAME: '',
    FLM_CMP: '',
    FLM_COUNTRYID: '',
    FLM_COUNTRYNAME: null,
    FLM_CULTUREAREA: '',
    FLM_DISPLAYYN: true,
    FLM_FAMERNO: '',
    FLM_FARMERNAME: '',
    FLM_FARMID: '',
    FLM_FARMNAME: '',
    FLM_LANDID: null,
    FLM_LANDNAME: '',
    FLM_LANDNO: '',
    FLM_LANDNO1: '',
    FLM_LAT: '',
    FLM_LON: '',
    FLM_SECTION: '',
    FLM_TAFTLANDID: null
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    { header: '農場名稱', field: 'FLM_FARMNAME', width: 'min-w-[180px]' },
    { header: '農地別名', field: 'FLM_LANDNAME', width: 'min-w-[180px]' },
    { header: '農地負責人', field: 'FLM_FARMERNAME', width: 'min-w-[180px]' },
    { header: '縣市名稱', field: 'FLM_CITYNAME', width: 'min-w-[150px]' },
    { header: '鄉鎮名稱', field: 'FLM_COUNTRYNAME', width: 'min-w-[150px]' },
    { header: '地段', field: 'FLM_SECTIONNAME', width: 'min-w-[150px]' },
    { header: '地號', field: 'FLM_LANDNO', width: 'min-w-[150px]' },
    { header: '農地面積', field: 'FLM_CULTUREAREA', width: 'min-w-[150px]' },
  ];

  const progApi = 'AGB003F';
  const title = '農地維護';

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
  const [showImportModal, setShowImportModal] = useState(false); //是否匯入列印彈窗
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
  const [townColumns, setTownColumns] = useState([]); 
  const [sectionColumns, setSectionColumns] = useState([]); 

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
      header: '田區名稱',
      field: 'FLR_REGIONNAME',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: '田區面積(平方公尺)',
      field: 'FLR_REGIONIDAREA',
      template: 'input',
      width: 'min-w-[200px]',
    },
    {
      header: '是否履歷田區',
      field: 'FLR_TAFTREGIONID',
      width: 'min-w-[150px]',
      template: 'custom',
      customRender: (row) => (<div className="text-center">{row['FLR_TAFTREGIONID']&&row['FLR_TAFTREGIONID']!==''?'是':'否'}</div>),
    },
  ]);

  useEffect(() => {
    console.log("Columns:", columns); // 檢查是否有 handleParentChange
  }, [columns]);


  const [polygonData, setPolygonData] = useState([]);
  useEffect(() => {
    console.log("polygonData:", polygonData); // 檢查是否有 handleParentChange
  }, [polygonData]);

  const getAGTTAFTFARMLANDD = async () => {
    try {
      dispatch(setLoading(true));
      let editedMData = getValues('editedMData');
      let editedDetail = getValues('editedDetail');
      let editedDetail2 = JSON.parse(JSON.stringify(editedDetail));
      if (editedMData.FLM_TAFTLANDID && editedMData.FLM_TAFTLANDID !== '') {
        const initData = await fetchData(`${progApi}/GET_AGTTAFTFARMLANDD?TAFTLANDID=` + editedMData.FLM_TAFTLANDID, 'GET');
        
        let ROWSEQ_O = 0;
        let i = 0;
        if (editedDetail) {
          for (let k in editedDetail) {
            ROWSEQ_O = editedDetail[k].ROWSEQ_O;
          }
        }
        if (initData.opData['AGTTAFTFARMLANDD']) {
          for (let k in initData.opData['AGTTAFTFARMLANDD']) {
            let has = false;
            for (let j in editedDetail2) {
              if (editedDetail2[j].FLR_TAFTREGIONID === initData.opData['AGTTAFTFARMLANDD'][k].TFLD_LANDREGIONNO) {
                has = true;
                break;
              }
            }
            if (!has) {
              ROWSEQ_O++;
              i++;
              let row = {
                FLR_REGIONID: '',
                FLR_REGIONNAME: initData.opData['AGTTAFTFARMLANDD'][k].TFLD_REGIONNAME,
                FLR_REGIONIDAREA: initData.opData['AGTTAFTFARMLANDD'][k].TFLD_REGIONAREA,
                FLR_TAFTREGIONID: initData.opData['AGTTAFTFARMLANDD'][k].TFLD_LANDREGIONNO,
                ROWSEQ_O: ROWSEQ_O
              }
              editedDetail.push(row);
            }
          }
        }    
    
        if (i === 0) {
          swalFailedMsg('產銷履歷中無此農地的履歷田區資料');
        }    
        setValue('editedDetail', editedDetail);
      } else {
        swalFailedMsg('請選擇對應履歷農地');
      }
    } catch (err) {
      console.log(err);
      swalFailedMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  const customButtons = [
    {
      key: 'agttaftfarmlandd',
      label: '載入履歷田區',
      leftIcon: '',
      className: '',
      onClick: (rowData) => {
        getAGTTAFTFARMLANDD();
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
    FLM_FARMID: '',
    FLM_CROPID: '',
    FLM_CROPNAME: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editedMData: {
        FLM_FARMID: '',
        FLM_CROPID: '',
        FLM_CROPNAME: '',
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
        if (initData.opData['CITY_DL']) {
          setCityColumns(initData.opData['CITY_DL']);
        }
        setTownColumns([]);
        setSectionColumns([]);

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
    rowData.FLM_FARMID = rowData.FLM_FARMID.toString();
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    const currentEmptyRow = getValues('emptyRow');
    currentEmptyRow[0].emptyRow.FLM_CROPNAME = rowData.FLM_CROPNAME;
    setValue('emptyRow', currentEmptyRow); 
    
    setMarkerPosition({ lat: rowData.FLM_LAT, lng: rowData.FLM_LON });
    setMapCenter({ lat: rowData.FLM_LAT, lng: rowData.FLM_LON });

    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + rowData.FLM_FARMID + `&CITY_ID=` + rowData.FLM_CITYID + `&TOWN_ID=` + rowData.FLM_COUNTRYID, 'GET');
    setInitData(initData);
    if (initData.opData['FARMID_DL']) {
      setFarmColumns(initData.opData['FARMID_DL']);
    }
    if (initData.opData['CITY_DL']) {
      setCityColumns(initData.opData['CITY_DL']);
    }
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['TOWN_DL']) {
      setTownColumns(initData.opData['TOWN_DL']);
    }
    if (initData.opData['SECTION_DL']) {
      setSectionColumns(initData.opData['SECTION_DL']);
    }

    const combineData = {
      masterRow: {
        oldRow: rowData,
        newRow: null,
      },
    };

    setChangePage(true);
    setIsEdit(true);

    let polygonData = [];
    setPolygonData([]);
    const initPolygonsData = await fetchData(`${progApi}/Polygons?LAND_ID=` + rowData.FLM_LANDID, 'GET');
    if (initPolygonsData.opData['Polygons']) {
      let responseRing = initPolygonsData.opData['Polygons'];
      let polygonCoords = [];
      for (let k in responseRing) {
        let polygonCoord = {
          lat: Number(responseRing[k].FLD_LAT),
          lng: Number(responseRing[k].FLD_LON),
        };
        polygonCoords.push(polygonCoord);
      }
      let data = {
        polygonCoords: polygonCoords,
        strokeColor: '#ff0000',
        fillColor: '#ff0000'
      };
      polygonData.push(data);
      setPolygonData(polygonData);
    }

    try {
      const allDetails = await fetchData(`${progApi}/detail`, 'POST', combineData);
      const editedDetail = addCheckedProperty(allDetails);

      const newEditMData = structuredClone(rowData);
      const newEditedDetail = structuredClone(editedDetail);
      // console.log('API DATA', newEditedDetail[0]);
      newEditMData.FLM_DISPLAYYN = (newEditMData.FLM_DISPLAYYN === 'Y');
      newEditMData.FLM_LANDNO1 = newEditMData.FLM_LANDNO.split("-")[0];
      if (newEditMData.FLM_LANDNO.split("-").length > 1) {
        newEditMData.FLM_LANDNO2 = newEditMData.FLM_LANDNO.split("-")[1];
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

  const [CROP_ID, setCROP_ID] = useState(''); 
  const [FARM_ID, setFARM_ID] = useState(0); 

  const handleFarmChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?FARM_ID=` + item.KEY, 'GET');
    setInitData(initData);
    if (initData.opData['FAMER_DL']) {
      setFamerColumns(initData.opData['FAMER_DL']);
    }
    if (initData.opData['FARMLAND_DL']) {
      setFarmlandColumns(initData.opData['FARMLAND_DL']);
    }
    if (initData.opData['TAFTFARMER_DL']) {
      setTAFTFamerColumns(initData.opData['TAFTFARMER_DL']);
    }
    if (initData.opData['TAFTFARMLAND_DL']) {
      setTAFTFarmlandColumns(initData.opData['TAFTFARMLAND_DL']);
    }
  }

  const [city, setCity] = useState(''); 
  const handleCityChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?CITY_ID=` + item.KEY, 'GET');
    setInitData(initData);
    if (initData.opData['TOWN_DL']) {
      setTownColumns(initData.opData['TOWN_DL']);
    }
    if (item.KEY && item.KEY !== '') {
      setCity(item.DESC);
      let editedMData = getValues('editedMData');
      editedMData.FLM_ADDR = item.DESC;
      setValue('editedMData', editedMData);
    } else {
      setCity('');
      let editedMData = getValues('editedMData');
      editedMData.FLM_ADDR = '';
      setValue('editedMData', editedMData);
    }
  }

  const handleTownChange = async (item) => {
    const initData = await fetchData(`${progApi}/DL?TOWN_ID=` + item.KEY, 'GET');
    setInitData(initData);
    if (initData.opData['SECTION_DL']) {
      setSectionColumns(initData.opData['SECTION_DL']);
    }
    let editedMData = getValues('editedMData');
    editedMData.FLM_ADDR = city + item.DESC;
    setValue('editedMData', editedMData);
  }

  const mapQueryClick = async () => {
    try {
      dispatch(setLoading(true));
      let editedMData = getValues('editedMData');
      let response = await fetchData(`GIS/GetGeo?LandLocation=` + editedMData.FLM_ADDR+editedMData.FLM_LANDNAME, 'GET');
      if (response && response.SUCCESS === true) {
        editedMData.FLM_LAT = response.LAT;
        editedMData.FLM_LON = response.LON;
        handleMap(response.LAT, response.LON);
        
      } else {
        Swal.fire({
          title: response?.MSG || '操作失敗',
          icon: 'warning',
          timer: 2500,
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
        });
        throw new Error(response?.MSG || '操作失敗');
      }
    } catch (error) {
        console.error('Error fetching country list:', error);
    } finally {
      dispatch(setLoading(false));
    }
  }

  const PolygonLayer = forwardRef(({ polygons = [] }, ref) => {
    const map = useMap();
    const mapsLibrary = useMapsLibrary("geometry");
    const [polygonInstances, setPolygonInstances] = useState([]);
  
    useEffect(() => {
      if (!map || !mapsLibrary || polygons.length === 0) return;
  
      // 清除舊的 Polygon
      polygonInstances.forEach(polygon => polygon.setMap(null));
  
      // 建立新的 Polygons
      const newPolygons = polygons.map(({ landid, polygonCoords, strokeColor = '#ff0000', fillColor = '#ff0000' }) => {
        const polygon = new window.google.maps.Polygon({
          paths: polygonCoords,
          strokeColor: strokeColor,
          strokeOpacity: 1,
          strokeWeight: 3,
          fillColor: fillColor,
          fillOpacity: 0.3,
        });
  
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

  const mapQueryClick2 = async () => {
    try {
      dispatch(setLoading(true));
      let editedMData = getValues('editedMData');
      let cityName = "";
      let townName = "";
      let sectionName = "";
      let cityColumns = [];
      const initData = await fetchData(`${progApi}/Init`, 'GET');
      if (initData.opData['CITY_DL']) {
        cityColumns = initData.opData['CITY_DL'];
      }
      for (let k in cityColumns) {
          if (editedMData.FLM_CITYID === cityColumns[k].KEY) {
              cityName = cityColumns[k].DESC;
              break;
          }
      }
      if (editedMData.FLM_CITYID) {
          const initData = await fetchData(`${progApi}/DL?CITY_ID=` + editedMData.FLM_CITYID, 'GET');
          if (initData.opData['TOWN_DL']) {
            try {
                let _townColumns = initData.opData['TOWN_DL'];
                for (let k in _townColumns) {
                    if (editedMData.FLM_COUNTRYID === _townColumns[k].KEY) {
                        townName = _townColumns[k].DESC;
                        break;
                    }
                }
                if (editedMData.FLM_COUNTRYID) {
                    const initData = await fetchData(`${progApi}/DL?TOWN_ID=` + editedMData.FLM_COUNTRYID, 'GET');
                    if (initData.opData['SECTION_DL']) {
                      let _sectionColumns = initData.opData['SECTION_DL'];
                      try {
                          for (let k in _sectionColumns) {
                              if (editedMData.FLM_SECTION === _sectionColumns[k].KEY) {
                                  sectionName = _sectionColumns[k].DESC;
                                  break;
                              }
                          }                        
                      } catch (error) {
                          console.error('Error fetching country list:', error);
                      }
                    }
                }
            } catch (error) {
                console.error('Error fetching country list:', error);
            }
          }
      }
      let landno = "";
      if (editedMData.FLM_LANDNO1) {
        landno += editedMData.FLM_LANDNO1;
      }
      if (editedMData.FLM_LANDNO2) {
        landno += '-' + editedMData.FLM_LANDNO2;
      }
      if (landno && landno !== "") {
        landno += '地號';
      }
      let addr = cityName + townName + sectionName + landno;
      let response = await fetchData(`GIS/GetLandAddress?LandAddress=` + addr, 'GET');
      if (response && response.SUCCESS === true && response.LandAddress) {
        let polygonData = [];
        setPolygonData([]);
        let responseRing = await fetchData(`GIS/GetLocationRing?LandAddress=` + response.LandAddress + `&SpatialRefZone=本島&SpatialRefOutput=4326`, 'GET');
        if (responseRing && responseRing.SUCCESS === true) {
          let polygonCoords = [];
          for (let k in responseRing.RESULT) {
            for (let j in responseRing.RESULT[k].POLYGONS) {
              let polygonCoord = {
                lat: Number(responseRing.RESULT[k].POLYGONS[j].lat),
                lng: Number(responseRing.RESULT[k].POLYGONS[j].lon),
              };
              polygonCoords.push(polygonCoord);
            }
            let data = {
              polygonCoords: polygonCoords,
              strokeColor: '#ff0000',
              fillColor: '#ff0000'
            };
            polygonData.push(data);
          }
          setPolygonData(polygonData);
        } else {
          Swal.fire({
            title: response?.MSG || '操作失敗',
            icon: 'warning',
            timer: 2500,
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
          });
          throw new Error(response?.MSG || '操作失敗');
        } 
      } else {
        Swal.fire({
          title: response?.MSG || '操作失敗',
          icon: 'warning',
          timer: 2500,
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
        });
        throw new Error(response?.MSG || '操作失敗');
      }
    } catch (error) {
        console.error('Error fetching country list:', error);
    } finally {
      dispatch(setLoading(false));
    }
  }

  const mapQueryForSave = async () => {
    try {
      let editedMData = getValues('editedMData');
      let cityName = "";
      let townName = "";
      let sectionName = "";
      let cityColumns = [];
      const initData = await fetchData(`${progApi}/Init`, 'GET');
      if (initData.opData['CITY_DL']) {
        cityColumns = initData.opData['CITY_DL'];
      }
      for (let k in cityColumns) {
          if (editedMData.FLM_CITYID === cityColumns[k].KEY) {
              cityName = cityColumns[k].DESC;
              break;
          }
      }
      if (editedMData.FLM_CITYID) {
          const initData = await fetchData(`${progApi}/DL?CITY_ID=` + editedMData.FLM_CITYID, 'GET');
          if (initData.opData['TOWN_DL']) {
            try {
                let _townColumns = initData.opData['TOWN_DL'];
                for (let k in _townColumns) {
                    if (editedMData.FLM_COUNTRYID === _townColumns[k].KEY) {
                        townName = _townColumns[k].DESC;
                        break;
                    }
                }
                if (editedMData.FLM_COUNTRYID) {
                    const initData = await fetchData(`${progApi}/DL?TOWN_ID=` + editedMData.FLM_COUNTRYID, 'GET');
                    if (initData.opData['SECTION_DL']) {
                      let _sectionColumns = initData.opData['SECTION_DL'];
                      try {
                          for (let k in _sectionColumns) {
                              if (editedMData.FLM_SECTION === _sectionColumns[k].KEY) {
                                  sectionName = _sectionColumns[k].DESC;
                                  break;
                              }
                          }                        
                      } catch (error) {
                          console.error('Error fetching country list:', error);
                      }
                    }
                }
            } catch (error) {
                console.error('Error fetching country list:', error);
            }
          }
      }
      let landno = "";
      if (editedMData.FLM_LANDNO1) {
        landno += editedMData.FLM_LANDNO1;
      }
      if (editedMData.FLM_LANDNO2) {
        landno += '-' + editedMData.FLM_LANDNO2;
      }
      if (landno && landno !== "") {
        landno += '地號';
      }
      let addr = cityName + townName + sectionName + landno;
      let response = await fetchData(`GIS/GetLandAddress?LandAddress=` + addr, 'GET');
      if (response && response.SUCCESS === true && response.LandAddress) {
        let polygonData = [];
        setPolygonData([]);
        let responseRing = await fetchData(`GIS/GetLocationRing?LandAddress=` + response.LandAddress + `&SpatialRefZone=本島&SpatialRefOutput=4326`, 'GET');
        if (responseRing && responseRing.SUCCESS === true) {
          let polygonCoords = [];
          for (let k in responseRing.RESULT) {
            for (let j in responseRing.RESULT[k].POLYGONS) {
              let polygonCoord = {
                lat: Number(responseRing.RESULT[k].POLYGONS[j].lat),
                lng: Number(responseRing.RESULT[k].POLYGONS[j].lon),
              };
              polygonCoords.push(polygonCoord);
            }
            let data = {
              polygonCoords: polygonCoords,
              strokeColor: '#ff0000',
              fillColor: '#ff0000'
            };
            polygonData.push(data);
          }
          setPolygonData(polygonData);
        } else {
          console.error(responseRing?.MSG || '操作失敗');
          return responseRing?.MSG || '操作失敗';
        } 
      } else {
        console.error(response?.MSG || '操作失敗');
        return response?.MSG || '操作失敗';
      }
    } catch (error) {
        console.error('Error fetching country list:', error);
        return '操作失敗';
    }
    return 'Y';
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
    setPolygonData([]);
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
  const openImportModal = () => {
    setShowImportModal(true);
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
    handleGoBack(goBackAndResetData, notification);
  };

  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    //! 新增頁面新增後，畫面要停留在新增頁，顯示新增的資料

    console.log('onSave 資料:', data);
    let msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }
    try {
      dispatch(setLoading(true));
      if (!(polygonData && polygonData.length > 0)) {
        msg = await mapQueryForSave();
      }
      if ((polygonData && polygonData.length > 0)) {
        data.editedMData.FLM_POLYGONS = JSON.stringify(polygonData[0].polygonCoords);
      }
      const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
      const combineData = buildCombineData(data, initData, 'add', selectedRowId, newDetailData);
      const insertData = await fetchData(`${progApi}/Insert`, 'POST', combineData);

      if (insertData) {
        if (msg === 'Y') {
          Swal.fire({
            title: '已取得多邊形座標',
            icon: 'success',
            timer: 5000,
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
          }).then(() => {
            swalSuccessMsg();
          });
        } else if (msg !== '') {
          Swal.fire({
            title: '無法取得多邊形座標',
            icon: 'warning',
            timer: 5000,
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
          }).then(() => {
            swalSuccessMsg();
          });
        } else {
          swalSuccessMsg();
        }
      }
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
    let msg = verify();
    if (msg !== '') {
      swalFailedMsg(msg);
      return 0;
    }

    try {
      dispatch(setLoading(true));
      if (!(polygonData && polygonData.length > 0)) {
        msg = await mapQueryForSave();
      }
      if ((polygonData && polygonData.length > 0)) {
        data.editedMData.FLM_POLYGONS = JSON.stringify(polygonData[0].polygonCoords);
      }
      const oldDetailValue = methods.getValues('detail')[0];
      const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
      const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);
      const editData = await fetchData(`${progApi}/Edit`, 'POST', combineData);
      if (editData) {
        if (msg === 'Y') {
          Swal.fire({
            title: '已取得多邊形座標',
            icon: 'success',
            timer: 5000,
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
          }).then(() => {
            swalSuccessMsg();
          });
        } else if (msg !== '') {
          Swal.fire({
            title: '無法取得多邊形座標',
            icon: 'warning',
            timer: 5000,
            confirmButtonText: '確定',
            confirmButtonColor: '#3b82f6',
          }).then(() => {
            swalSuccessMsg();
          });
        } else {
          swalSuccessMsg();
        }
      }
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
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className="" onClick={openModal} />
      <Button leftIcon={faPlus} label="匯入" className="" onClick={openImportModal} />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Button leftIcon={faCode} label="測試" onClick={mDataTest} /> */}
    </div>
  );
  //#endregion

  const fileInputRef = useRef(null);

  const uploadFile = async () => {
      const file = fileInputRef.current.files[0];
      const formData = new FormData();
      formData.append("file", file);

      try {
        dispatch(setLoading(true));
        const response = await fetchDataUpload2(`${progApi}/Import`, formData);
        if (response && response.message && response.message != '') {
          swalFailedMsg(response.message);
        } else {
          swalSuccessMsg();
          console.log("成功:", response);
        }
        fetchSearchData();
      } catch (error) {
        swalFailedMsg();
        console.error("錯誤:", error);
      } finally {
        dispatch(setLoading(false));
      }
  };

  const verify = () => {
    let editedMData = getValues('editedMData');
    let editedDetail = getValues('editedDetail');
    if (editedMData.FLM_FARMID === '') {
      return '農場不可空白';
    }
    if (editedMData.FLM_FAMERNO === '') {
      return '負責人不可空白';
    }
    if (editedMData.FLM_LANDNAME === '') {
      return '農地別名不可空白';
    }
    if (editedMData.FLM_SECTION === '') {
      return '縣市不可空白';
    }
    if (editedMData.FLM_COUNTRYID === '') {
      return '鄉鎮市區不可空白';
    }
    if (editedMData.FLM_SECTION === '') {
      return '地段不可空白';
    }
    if (editedMData.FLM_LANDNO1 === '') {
      return '地號不可空白';
    }
    if (editedMData.FLM_CULTUREAREA === '') {
      return '面積不可空白';
    }
    if (!(!isNaN(editedMData.FLM_CULTUREAREA) && Number.isInteger(Number(editedMData.FLM_CULTUREAREA)))) {
      return '面積(平方公尺)需為整數';
    } 
    if (editedMData.FLM_LAT === '') {
      return '緯度不可空白';
    }
    if (!(!isNaN(editedMData.FLM_LAT) && !Number.isInteger(Number(editedMData.FLM_LAT)) && editedMData.FLM_LAT.toString().includes('.'))) {
      return '緯度需為數字';
    }
    if (editedMData.FLM_LON === '') {
      return '經度不可空白';
    }
    if (!(!isNaN(editedMData.FLM_LON) && !Number.isInteger(Number(editedMData.FLM_LON)) && editedMData.FLM_LON.toString().includes('.'))) {
      return '經度需為數字';
    }
    let tatolCULTUREAREA = 0;
    for (let k in editedDetail) {
      if (!(!isNaN(editedDetail[k].FLR_REGIONIDAREA) && Number.isInteger(Number(editedDetail[k].FLR_REGIONIDAREA)))) {
        return '田區面積(平方公尺)需為整數';
      } 
      tatolCULTUREAREA = tatolCULTUREAREA + Number(editedDetail[k].FLR_REGIONIDAREA);
      for (let j in editedDetail) {
        if (k !== j && editedDetail[k].FLR_REGIONNAME === editedDetail[j].FLR_REGIONNAME) {
          return '田區名稱不可重複';
        } 
      }
    }
    if (Number(editedMData.FLM_CULTUREAREA) < tatolCULTUREAREA) {
      return '田區面積(平方公尺)總和不可大於面積(平方公尺)';
    } 
    return '';
  };

  const mapContainerStyle = {
    width: "100%",
    height: "600px",
  };

  const [mapCenter, setMapCenter] = useState({
    lat: 24.2104058,
    lng: 120.762045,
  });
  
  const [markerPosition, setMarkerPosition] = useState(null);

  const handleMapClick = useCallback(async (event) => {
    handleMap(event.detail.latLng.lat, event.detail.latLng.lng);
  }, []);

  const handleMap = async (lat, lng) => {
    dispatch(setLoading(true));
    try{
      let editedMData = getValues('editedMData');
      lat = Math.floor(lat * 1000000) / 1000000;
      lng = Math.floor(lng * 1000000) / 1000000;
      setMarkerPosition({ lat: lat, lng: lng });
      editedMData.FLM_LAT = lat;
      editedMData.FLM_LON = lng;

      let response = await fetchData(`GIS/GetLandLocation?geo=` + lng.toString() + "," + lat.toString(), 'GET');
      if (response && response.SUCCESS === true) {
          editedMData.FLM_LANDNO = response.LAND_NUMBERS;
          editedMData.FLM_LANDNO1 = response.LAND_NUMBERS.split("-")[0];
          if (response.LAND_NUMBERS.split("-").length > 1) {
            editedMData.FLM_LANDNO2 = response.LAND_NUMBERS.split("-")[1];
          }
          let cityId = "";
          let townId = "";
          let cityColumns = [];
          const initData = await fetchData(`${progApi}/Init`, 'GET');
          if (initData.opData['CITY_DL']) {
            cityColumns = initData.opData['CITY_DL'];
          }
          for (let k in cityColumns) {
              if (cityColumns[k].DESC.trim(' ') === response.CITY.trim(' ')) {
                  editedMData.FLM_CITYID = cityColumns[k].KEY;
                  cityId = cityColumns[k].KEY;
                  break;
              }
          }
          if (cityId) {
              const initData = await fetchData(`${progApi}/DL?CITY_ID=` + cityId, 'GET');
              setInitData(initData);
              if (initData.opData['TOWN_DL']) {
                let _townColumns = initData.opData['TOWN_DL'];
                setTownColumns(_townColumns);
                try {
                    for (let k in _townColumns) {
                        if (_townColumns[k].DESC.trim(' ') === response.COUNTRY.trim(' ')) {
                            editedMData.FLM_COUNTRYID = _townColumns[k].KEY;
                            townId = _townColumns[k].KEY;
                            break;
                        }
                    }
                    if (townId) {
                        const initData = await fetchData(`${progApi}/DL?TOWN_ID=` + townId, 'GET');
                        setInitData(initData);
                        if (initData.opData['SECTION_DL']) {
                          let _sectionColumns = initData.opData['SECTION_DL'];
                          setSectionColumns(_sectionColumns);
                          try {
                              for (let k in _sectionColumns) {
                                  if (_sectionColumns[k].DESC.trim(' ') === response.LAND_SECTION.trim(' ')) {
                                      editedMData.FLM_SECTION = _sectionColumns[k].KEY;
                                      break;
                                  }
                              }
                              
                          } catch (error) {
                              console.error('Error fetching country list:', error);
                          }
                        }
                    } else {
                      setSectionColumns([]);
                    }
                } catch (error) {
                    console.error('Error fetching country list:', error);
                }
              }
          } else {
            setTownColumns([]);
          }
      } else {
          throw new Error(response?.MSG || '操作失敗');
      }  
      setValue('editedMData', editedMData);   
    }catch(err){
      console.error(err);
    }finally{
      dispatch(setLoading(false));
    }   
  };

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
       <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} icon={faMound} iconColor="text-green-600" />}>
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
  {/* 第一列：農場 與 顯示否 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_FARMID"
      label="農場"
      value={watch('editedMData.FLM_FARMID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_FARMID"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_FARMID"
            title="--請選擇--"
            field={field}
            data={farmColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
            handleParentChange={handleFarmChange}
            disabled={isEdit}
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-1">
    <Label
      id="FLM_DISPLAYYN"
      label="顯示否"
      value={watch('editedMData.FLM_DISPLAYYN')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
    >
      <Controller
        name="editedMData.FLM_DISPLAYYN"
        control={control}
        render={({ field }) => (
          <Input
            id="FLM_DISPLAYYN"
            field={field}
            type="checkbox"
            className="my-2"
          />
        )}
      />
    </Label>
  </div>

  {/* 第二列：負責人 與 對應履歷農友 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_FAMERNO"
      label="負責人"
      value={watch('editedMData.FLM_FAMERNO')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_FAMERNO"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_FAMERNO"
            title="--請選擇--"
            field={field}
            data={famerColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-1">
    <Label
      id="FLM_TAFTLANDID"
      label="對應履歷農友"
      value={watch('editedMData.FLM_TAFTLANDID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
    >
      <Controller
        name="editedMData.FLM_TAFTLANDID"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_TAFTLANDID"
            title="--請選擇--"
            field={field}
            data={TAFTFamerColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
            disabled={true}
          />
        )}
      />
    </Label>
  </div>

  {/* 第三列：農地別名 與 對應履歷農地 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_LANDNAME"
      label="農地別名"
      value={watch('editedMData.FLM_LANDNAME')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_LANDNAME"
        control={control}
        render={({ field }) => (
          <Input
            id="FLM_LANDNAME"
            field={field}
            type="text"
            className="w-full"
            placeholder="農地別名"
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-1">
    <Label
      id="FLM_TAFTLANDID"
      label="對應履歷農地"
      value={watch('editedMData.FLM_TAFTLANDID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
    >
      <Controller
        name="editedMData.FLM_TAFTLANDID"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_TAFTLANDID"
            title="--請選擇--"
            field={field}
            data={TAFTFarmlandColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
          />
        )}
      />
    </Label>
  </div>

  {/* 第四列：縣市 與 鄉鎮市區 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_CITYID"
      label="縣市"
      value={watch('editedMData.FLM_CITYID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_CITYID"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_CITYID"
            title="--請選擇--"
            field={field}
            data={cityColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
            handleParentChange={handleCityChange}
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-1">
    <Label
      id="FLM_COUNTRYID"
      label="鄉鎮市區"
      value={watch('editedMData.FLM_COUNTRYID')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_COUNTRYID"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_COUNTRYID"
            title="--請選擇--"
            field={field}
            data={townColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
            handleParentChange={handleTownChange}
          />
        )}
      />
    </Label>
  </div>

  {/* 第五列：詳細地址 與 操作按鈕 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_ADDR"
      label="詳細地址"
      value={watch('editedMData.FLM_ADDR')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
    >
      <Controller
        name="editedMData.FLM_ADDR"
        control={control}
        render={({ field }) => (
          <Input
            id="FLM_ADDR"
            field={field}
            type="text"
            className="w-full"
            placeholder="詳細地址"
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-2">
    <Button leftIcon={faMagnifyingGlass} label="取地段" onClick={mapQueryClick} />
    <Button leftIcon={faMagnifyingGlass} label="取多邊形座標" onClick={mapQueryClick2} />
  </div>

  {/* 第六列：地段 與 地號 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_SECTION"
      label="地段"
      value={watch('editedMData.FLM_SECTION')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_SECTION"
        control={control}
        render={({ field }) => (
          <Dropdown
            id="FLM_SECTION"
            title="--請選擇--"
            field={field}
            data={sectionColumns}
            position="bottom-left"
            className="w-full z-20"
            addInputWithFilter={true}
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-2">
    <Label
      id="FLM_LANDNO"
      label="地號"
      value={watch('editedMData.FLM_LANDNO1')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <div className="flex space-x-2">
        <Controller
          name="editedMData.FLM_LANDNO1"
          control={control}
          render={({ field }) => (
            <Input id="FLM_LANDNO1" field={field} type="text" className="w-1/2" placeholder="地號" />
          )}
        />
        <span>-</span>
        <Controller
          name="editedMData.FLM_LANDNO2"
          control={control}
          render={({ field }) => (
            <Input id="FLM_LANDNO2" field={field} type="text" className="w-1/2" placeholder="地號" />
          )}
        />
      </div>
    </Label>
  </div>

  {/* 第七列：面積 與 經緯度 */}
  <div className="flex items-center space-x-1">
    <Label
      id="FLM_CULTUREAREA"
      label="面積(平方公尺)"
      value={watch('editedMData.FLM_CULTUREAREA')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_CULTUREAREA"
        control={control}
        render={({ field }) => (
          <Input
            id="FLM_CULTUREAREA"
            field={field}
            type="text"
            className="w-full"
            placeholder="面積(平方公尺)"
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-1">
    <Label
      id="FLM_LAT"
      label="緯度"
      value={watch('editedMData.FLM_LAT')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_LAT"
        control={control}
        render={({ field }) => (
          <Input
            id="FLM_LAT"
            field={field}
            type="text"
            className="w-full"
            placeholder="緯度"
          />
        )}
      />
    </Label>
  </div>

  <div className="flex items-center space-x-1">
    <Label
      id="FLM_LON"
      label="經度"
      value={watch('editedMData.FLM_LON')}
      text="內容不可空白"
      className="px-2 mr-4 flex-shrink-0 min-w-[128px]"
      required={true}
    >
      <Controller
        name="editedMData.FLM_LON"
        control={control}
        render={({ field }) => (
          <Input
            id="FLM_LON"
            field={field}
            type="text"
            className="w-full"
            placeholder="經度"
          />
        )}
      />
    </Label>
  </div>
</div>

            
            <div className="pt-4 w-full flex flex-col lg:flex-row lg:justify-start gap-2">
              <APIProvider apiKey={import.meta.env.VITE_GOOGLEMAPS}>
                  <Map
                      style={mapContainerStyle}
                      defaultCenter={mapCenter}
                      defaultZoom={13}
                      onClick={handleMapClick}>
                      {markerPosition && (
                          <Marker position={markerPosition} />
                      )}
                      <PolygonLayer polygons={polygonData} />
                  </Map>
              </APIProvider>
            </div>

            <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className="">
                <BTable
                  name="editedDetail"
                  columns={columns}
                  setColumns={setColumns}
                  emptyRow={getValues('emptyRow')[0]?.emptyRow}
                  methods={methods}
                  useFieldArrayMethods={detailDataHook} //React Hook Form useFieldArray methods
                  currentPage={currentPageMap.detailCurrentPage}
                  // setCurrentPage={(page) => setCurrentPage('editedDetail', page)}
                  itemsPerPage={itemsPerPageMap.detailItemsPerPage}
                  handlePageChange={(newPage, newItemsPerPage) =>
                    handlePageChange('detail', newPage, newItemsPerPage)
                  }
                  customButtons={customButtons}
                  isShowDelButton={false}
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
                  name={`searchTerm.FLM_LANDID`}
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      id='FLM_LANDID'
                      title='--請選擇--'
                      field={field}
                      data={farmlandColumns}
                      position='bottom-left'
                      className='w-full z-10'
                      addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
            </div>
            <div className="flex flex-col">
              <div className="flex py-3">
                <Label label={'負責人'} className=" col-span-2 px-2">
                  <Controller
                    name={`searchTerm.FLM_FAMERNO`}
                    control={control}
                    render={({ field }) => (
                      <Dropdown
                        id='FLM_FAMERNO'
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
          </div>
        </Search>
      )}

      {showImportModal && (
        <Modal
          show={showImportModal}
          setShow={setShowImportModal}
          title="選擇檔案(限定副檔名.xlsx)"
          footer="false"
        >
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
            />
          </div>
          <div className="flex gap-2">
            <a 
              href='/land.xlsx' 
              download='農地匯入範例.xlsx' 
              className={`flex text-primary`}
            >
              範例下載
            </a>
          </div>
          <div className="flex gap-2">
            <Button
              className="bg-blue-500 text-white w-30 mt-5"
              label={'確認'}
              leftIcon={faCheck}
              onClick={uploadFile}
            />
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
