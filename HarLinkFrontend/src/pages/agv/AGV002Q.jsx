import { useForm, Controller } from 'react-hook-form';
import { useState, useEffect } from 'react';
import {
  faCode,
  faMagnifyingGlass,
  faTemperatureHalf,
  faDroplet,
  faBolt,
  faFlask,
  faSun,
  faChartLine,
} from '@fortawesome/free-solid-svg-icons';
import { fetchData } from '../../CustomHook/api';
import { swalErrorMsg } from '../../CustomHook/alert';
import Swal from 'sweetalert2';
import GreenhouseTooltip from '../../components/GreenhouseTooltip';
import SensorCard from '../../components/SensorCard';
import MainPage from '../../common/MainPage';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Label from '../../components/Label';
import Dropdown from '../../components/Dropdown';
import { validationRules } from '../../CustomHook/func';

const progApi = 'AGV002Q';
const title = '溫室地圖';
const Maturity_status = [
  { key: '綠色', color: 'bg-[#28a745]', border: 'border-[#28a745]' },
  { key: '綠轉橘', color: 'bg-[#fd7e14]', border: 'border-[#fd7e14]' },
  { key: '橘轉紅', color: 'bg-[#dc3545]', border: 'border-[#dc3545]' },
  { key: '紅色', color: 'bg-[#a71d2a]', border: 'border-[#a71d2a]' },
  { key: '廢果', color: 'bg-gray-400', border: 'border-gray-400' },
];

// 根據感測器名稱自動匹配 icon (emoji 優先，FontAwesome 作為後備)
const getSensorIcon = (sensorName) => {
  const iconMap = {
    溫度: { emoji: '🌡️', fa: faTemperatureHalf },
    濕度: { emoji: '💧', fa: faDroplet },
    電: { emoji: '⚡', fa: faBolt },
    酸鹼: { emoji: '🧪', fa: faFlask },
    光照: { emoji: '☀️', fa: faSun },
  };

  // 嘗試從感測器名稱中找到匹配的關鍵字
  for (const [keyword, icon] of Object.entries(iconMap)) {
    if (sensorName.includes(keyword)) {
      return icon;
    }
  }

  // 預設icon
  return { emoji: '📊', fa: faChartLine };
};

/**
 * 日期格式轉換
 * @param {string} dateString - ISO 格式的日期時間字串 (如 "2025-09-10T01:25:59")
 * @returns {string} 格式化後的日期字串 (如 "2025-09-10 01:25")
 */
const formatDate = (dateString) => {
  if (!dateString) return '--';

  // 直接從 T 截斷，取前面的日期 + 後面的時分（5 個字元）
  const parts = dateString.split('T');
  if (parts.length === 2) {
    return `${parts[0]} ${parts[1].substring(0, 5)}`;
  }

  return '--';
};

const Q = () => {
  const [initData, setInitData] = useState(); // 初始化Data
  const [iotData, setIotData] = useState([]); // IOT感測器資料
  const [masterData, setMasterData] = useState({
    area: [], // 溫室地圖主資料
    areaDetail: [], // 溫室地圖格子詳細資料
  });
  const [analyticalReport, setAnalyticalReport] = useState({
    maturityData: [], // 成熟度資料
    yieldData: [], // 產量資料
  });
  const [mapGridData, setMapGridData] = useState([]); // 地圖格子資料
  const [hoverCell, setHoverCell] = useState({ row: null, col: null }); // 地圖格子hover狀態
  const [tooltipVisible, setTooltipVisible] = useState(false); // Tooltip顯示狀態
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [currentSearchData, setCurrentSearchData] = useState(null); // 儲存當前搜尋條件

  const initFilterConditions = {
    // 搜尋條件初始值
    LDS_FARMID: '1',
    LDS_LANDID: '156',
    LDS_CMP: 'yumei',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
    },
  });

  const { control, handleSubmit } = methods;

  //#region 打API取初始化資料

  // 搜尋功能
  const onSearchModalSubmit = async () => {
    try {
      const requestData = {
        ...initFilterConditions,
        ...methods.getValues('searchTerm'),
      };

      // 儲存當前搜尋條件，供定時器使用
      setCurrentSearchData(requestData);

      // 取得溫室地圖資料
      const areaRes = await fetchData(`${progApi}/Area`, 'POST', requestData);

      // 取得每格詳細資料
      const areaDetailRes = await fetchData(`${progApi}/Area-Detail`, 'POST', requestData);

      // 取得成熟度資料
      const maturityRes = await fetchData(`${progApi}/Maturity`, 'POST', requestData);

      // 取得產量資料
      const yieldRes = await fetchData(`${progApi}/Yield`, 'POST', requestData);

      // 取得 IOT 感測器資料
      const sensorDataRes = await fetchData(`${progApi}/Sensordata`, 'POST', requestData);

      // 檢查資料是否異常
      const dataChecks = [
        { name: '溫室地圖資料', data: areaRes.data },
        { name: '溫室地圖格子詳細資料', data: areaDetailRes.data },
        { name: '成熟度資料', data: maturityRes.data },
        { name: '產量資料', data: yieldRes.data },
        { name: 'IOT 感測器資料', data: sensorDataRes.data },
      ];

      const emptyDataList = dataChecks
        .filter((check) => !check.data || check.data.length === 0)
        .map((check) => check.name);

      if (emptyDataList.length > 0) {
        Swal.fire({
          title: '⚠️ 資料來源異常',
          html: `以下資料異常(或空值)：<br/><br/>${emptyDataList.map((name) => `• ${name}`).join('<br/>')}`,
          icon: 'warning',
          timer: 10000,
          confirmButtonText: '確定',
          confirmButtonColor: '#2d5a4a',
        });
      }

      // 更新所有 state
      setIotData(sensorDataRes.data || []);
      setMasterData({
        area: areaRes.data || [],
        areaDetail: areaDetailRes.data || [],
      });
      setAnalyticalReport({
        maturityData: maturityRes.data?.[0] || [],
        yieldData: yieldRes.data?.[0] || [],
      });
    } catch (err) {
      console.log('❌ Error in fetchSearchData:', err.message);
      swalErrorMsg();
    }
  };

  // 取init data
  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);
      } catch (err) {
        console.log('❌ Error in fetchInitData:', err.message);
      }
    };

    fetchInitData();
  }, []);

  // 每隔五分鐘更新 IOT 感測器資料
  useEffect(() => {
    // 如果沒有搜尋過，不啟動定時器
    if (!currentSearchData) return;

    const fetchSensorData = async () => {
      try {
        const sensorDataRes = await fetchData(`${progApi}/Sensordata`, 'POST', currentSearchData);
        setIotData(sensorDataRes.data || []);
        console.log('🔄 IOT 感測器資料已更新', new Date().toLocaleString('zh-TW'));
      } catch (err) {
        console.log('❌ Error in fetchSensorData:', err.message);
      }
    };

    // 設置定時器：每 5 分鐘（300000 毫秒）執行一次
    const intervalId = setInterval(fetchSensorData, 5 * 60 * 1000);

    // 清理函數：組件卸載時清除定時器
    return () => {
      clearInterval(intervalId);
      console.log('⏹️ IOT 感測器定時更新已停止');
    };
  }, [currentSearchData]);

  // 依API動態生成地圖格子
  useEffect(() => {
    // 取得第一筆主資料來確定格子數量
    const master = masterData?.area?.[0];
    if (!master) {
      setMapGridData([]);
      return;
    }

    const width = Number(master.LDS_WIDTHGRID) || 0; // 排數
    const length = Number(master.LDS_LENGTHGRID) || 0; // 每排格數

    // 依排數與格數分組
    const grid = Array.from({ length: width }, (_, rowIdx) => {
      return Array.from({ length }, (_, colIdx) => {
        const areaId = `${rowIdx + 1}-${colIdx + 1}`;

        // 從 areaDetail 中找出該格的詳細資料（API 返回的是完整資料，包含基本資料和成熟度）
        const areaInfo = masterData.areaDetail.find((a) => a.ABS_AREAID === areaId);

        return {
          // 使用大寫 key，對應 API 資料結構
          ABS_AREAID: areaInfo?.ABS_AREAID || areaId,
          ABS_AREANAME: areaInfo?.ABS_AREANAME || areaId,
          ABS_CMP: areaInfo?.ABS_CMP || '',
          ABS_FARMID: areaInfo?.ABS_FARMID || '',
          ABS_LANDID: areaInfo?.ABS_LANDID || '',
          IMGDATE: formatDate(areaInfo?.IMGDATE) || '--',

          // 直接使用中文 key
          綠色: areaInfo?.['綠色'] ?? 0,
          綠轉橘: areaInfo?.['綠轉橘'] ?? 0,
          橘轉紅: areaInfo?.['橘轉紅'] ?? 0,
          紅色: areaInfo?.['紅色'] ?? 0,
          廢果: areaInfo?.['廢果'] ?? 0,
        };
      });
    });

    setMapGridData(grid);
  }, [masterData]);

  /* M檔案搜尋按鈕，觸發彈窗 */
  const openModal = () => {
    setShowModal(true);
  };

  /* M檔測試按鈕 */
  const mDataTest = () => {
    console.log('搜尋條件', methods.getValues('searchTerm'));
    console.log('analyticalReport', analyticalReport);
  };

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button
        leftIcon={faMagnifyingGlass}
        label="搜尋"
        className="bg-[#2d5a4a]"
        onClick={openModal}
      />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Button leftIcon={faCode} label="測試" onClick={mDataTest} /> */}
    </div>
  );
  //#endregion

  return (
    <div className="relative flex flex-col h-screen">
      <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} />}>
        {/* 頂部標題 */}
        <div className="bg-gradient-to-r from-[#2d5a4a] to-[#4a8a6e] text-white flex items-center justify-center py-6 shadow-lg">
          <h1 className="text-4xl font-bold text-shadow-md">🍅 番茄溫室監控戰情室</h1>
        </div>
        {/* 溫室地圖主UI區塊 */}
        <div className="flex flex-col lg:flex-row w-full h-full bg-white">
          {/* IOT環境監測區塊 */}
          <div className="w-full lg:w-[250px] bg-white p-4 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r overflow-y-auto">
            <div className="text-xl font-bold text-[#2d5a4a] text-center border-b-2 border-[#4a8a6e] pb-2">
              📊 IOT 環境監測
            </div>
            {/* IOT 感測器資料 */}
            <div className="flex flex-col gap-2">
              {iotData && iotData.length > 0 ? (
                iotData.map((sensor, idx) => (
                  <SensorCard
                    key={idx}
                    icon={getSensorIcon(sensor.SG_SENSORNICKNAME || '')}
                    name={sensor.SG_SENSORNICKNAME || '未知感測器'}
                    value={sensor.SD_SENSORDATA ?? '--'}
                    unit={sensor.KS_KSIUNIT ? sensor.KS_KSIUNIT.trim() : ''}
                  />
                ))
              ) : (
                <div className="text-center text-gray-400 py-4 text-sm">暫無感測器資料</div>
              )}
            </div>
          </div>
          {/* 溫室地圖區域 */}
          <div className="w-full lg:min-w-[500px] min-h-[450px] flex-1 flex flex-col items-center justify-start bg-white p-5 overflow-y-auto">
            <div className="w-full mb-4 text-xl font-bold text-[#2d5a4a]">🏡 溫室地圖</div>
            <div className="flex flex-col gap-3 w-full">
              {mapGridData.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <p className="text-3xl">📍 請先搜尋溫室資料</p>
                  <p className=" mt-2">點擊上方「搜尋」按鈕選擇農場與溫室</p>
                </div>
              ) : (
                mapGridData.map((row, rowIdx) => (
                  <div key={rowIdx} className="flex gap-2 items-center">
                    <div className="w-16 text-right text-gray-700 font-bold text-base">
                      第{rowIdx + 1}排
                    </div>
                    <div className="flex-1 flex gap-1 items-center">
                      {row.map((cell, colIdx) => (
                        <div
                          key={colIdx}
                          className="relative flex-1 h-11 bg-[#28a745] rounded-xl flex items-center justify-center cursor-pointer hover:shadow-lg transition-shadow border border-[#b2dfdb]"
                          onMouseEnter={() => {
                            setHoverCell({ row: rowIdx, col: colIdx });
                            setTooltipVisible(true);
                          }}
                          onMouseLeave={() => {
                            setTooltipVisible(false);
                          }}
                        >
                          <span className="text-white font-bold">{cell.ABS_AREANAME}</span>
                          {/* Tooltip元件，僅hover時顯示 */}
                          {tooltipVisible &&
                            hoverCell.row === rowIdx &&
                            hoverCell.col === colIdx && (
                              <GreenhouseTooltip data={cell} visible={tooltipVisible} />
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          {/* 右側分析報告區塊 */}
          <div className="w-full lg:w-[350px] bg-white p-8 flex flex-col gap-6 border-t lg:border-t-0 lg:border-l overflow-y-auto">
            <div className="text-2xl font-bold text-[#2d5a4a] text-center border-b-2 border-[#4a8a6e] pb-3">
              📊 分析報告
            </div>

            {/* 產量預估 */}
            <div>
              <div className="font-bold text-[#2d5a4a] mb-3 text-lg">📈 產量預估</div>
              <div className="bg-gray-50 rounded-lg border-2 border-[#4a8a6e] p-4">
                <div className="text-center">
                  <div className="text-xl text-gray-600 mb-1">預計總採收量</div>
                  <div className="text-3xl font-bold text-[#2d5a4a]">
                    {analyticalReport?.yieldData?.PRED_DAY1 ?? '--'} 公斤
                  </div>
                </div>
              </div>
            </div>

            {/* 成熟度分析 */}
            <div>
              <div className="font-bold text-[#2d5a4a] mb-3 text-lg">🍅 成熟度分析</div>
              <div className="grid grid-cols-2 gap-3">
                {Maturity_status.map((item, idx) => {
                  const value = analyticalReport?.maturityData?.[item.key] ?? 0;

                  return (
                    <div
                      key={idx}
                      className={`bg-gray-50 rounded-lg border-2 ${item.border} p-3 text-center`}
                    >
                      <div className="text-4xl font-bold text-[#2d5a4a]">{value}</div>
                      <div className="text-xl text-gray-600 flex items-center justify-center gap-1 mt-1">
                        <span className={`w-4 h-4 rounded-full ${item.color}`}></span>
                        {item.key}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </MainPage>
      {showModal && (
        <Modal
          show={showModal}
          setShow={setShowModal}
          title="查詢視窗"
          submit={handleSubmit(onSearchModalSubmit)}
        >
          <div className="flex flex-col">
            <div className="flex py-3">
              <Label label={'農場名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.LDS_FARMID`}
                  control={control}
                  rules={validationRules({ required: true })}
                  render={({ field }) => (
                    <Dropdown
                      title="--請選擇--"
                      field={field}
                      data={initData?.opData?.['farm_QL'] ?? []} // 從 initData.opData.farm_QL 取得農場選項
                      position="bottom-left"
                      className="w-full z-20"
                      addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
            </div>
            <div className="flex py-3">
              <Label label={'溫室名稱'} className=" col-span-2 px-2">
                <Controller
                  name={`searchTerm.LDS_LANDID`}
                  control={control}
                  rules={validationRules({ required: true })}
                  render={({ field }) => (
                    <Dropdown
                      title="--請選擇--"
                      field={field}
                      data={initData?.opData?.['land_QL'] ?? []} // 從 initData.opData.land_QL 取得溫室選項
                      position="bottom-left"
                      className="w-full z-20"
                      addInputWithFilter={true}
                    />
                  )}
                />
              </Label>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Q;
