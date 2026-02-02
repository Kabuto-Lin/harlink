// import { useState, useEffect } from 'react';
// import { useForm, Controller, useWatch } from 'react-hook-form'; // 表單處理
// import Label from '../../components/Label'; //標籤元件
// import LineChart from '../../components/LineChart'; //折線圖元件
// import Button from '../../components/Button'; //按鈕元件
// import Modal from '../../components/Modal'; //彈窗元件
// import Toolbar from '../../common/Toolbar'; //工具列元件
// import Dropdown from '../../components/Dropdown'; //下拉選單元件
// import CollapsiblePanel from '../../components/CollapsiblePanel'; //可摺疊面板元件
// import { faExclamationTriangle, faSearch } from '@fortawesome/free-solid-svg-icons'; // 警告圖示 搜尋圖示

// const progApi = '/api/YMA002';

// // Mock fetchData 函數（實際專案中應該從 API utils 引入）
// const fetchData = async (url, method = 'GET', data = null) => {
//   console.log(`Fetching: ${url} with method: ${method}`, data);
//   // 模擬 API 延遲
//   await new Promise((resolve) => setTimeout(resolve, 500));

//   // 根據不同的 endpoint 返回模擬數據
//   if (url.includes('/Init')) {
//     return {
//       yma_farm: [],
//       yma_crop: [],
//       yma_month: [],
//       yma_sensorkind: [],
//       yma_Greenhouse: [],
//     };
//   }

//   return {};
// };

// // Mock swalErrorMsg 函數（實際專案中應該從 utils 引入）
// const swalErrorMsg = (message = '發生錯誤，請稍後再試') => {
//   alert(message);
// };

// const Mock_apiData = {
//   // mouth: 09,
//   interval: '1 hr', // 資料區間1小時
//   environments: [
//     {
//       greenhouse_name: '1-2', //溫室名稱
//       greenhouse_id: '1572',
//       metrics: [
//         // 各項指標詳細資料
//         {
//           type: 'TEMP', // 感測器類別
//           unit: '°C', // 單位
//           high: 35.1,
//           low: 22.26,
//           avg: 28.565,
//           isanomaly: 2, // 異常狀況
//           spc: [
//             { time: '2025/09/01 00:00', sensor_value: 37, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:05', sensor_value: 36.8, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:10', sensor_value: 36.5, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:15', sensor_value: 36.7, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:20', sensor_value: 50, spc_high: 45, spc_low: 20 },
//           ],
//         },
//         {
//           type: 'HUMD',
//           unit: '%',
//           high: 90,
//           low: 40,
//           avg: 72,
//           isanomaly: 1, // 異常狀況
//           spc: [
//             { time: '2025/09/01 00:00', sensor_value: 70, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:05', sensor_value: 72, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:10', sensor_value: 74, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:15', sensor_value: 71, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:20', sensor_value: 69, spc_high: 90, spc_low: 40 },
//           ],
//         },
//       ],
//     },

//     {
//       greenhouse_name: '1-5',
//       greenhouse_id: '1574',
//       metrics: [
//         {
//           type: 'TEMP', // 感測器類別
//           unit: '°C', // 單位
//           high: 35.1,
//           low: 22.26,
//           avg: 28.565,
//           isanomaly: 0, // 異常狀況
//           spc: [
//             { time: '2025/09/01 00:00', sensor_value: 25, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:05', sensor_value: 36.8, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:10', sensor_value: 37, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:15', sensor_value: 30, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:20', sensor_value: 30, spc_high: 45, spc_low: 20 },
//           ],
//         },
//         {
//           type: 'HUMD',
//           unit: '%',
//           high: 90,
//           low: 40,
//           avg: 72,
//           isanomaly: 0, // 異常狀況
//           spc: [
//             { time: '2025/09/01 00:00', sensor_value: 55, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:05', sensor_value: 72, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:10', sensor_value: 60, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:15', sensor_value: 71, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:20', sensor_value: 69, spc_high: 90, spc_low: 40 },
//           ],
//         },
//       ],
//     },

//     {
//       greenhouse_name: '1-13',
//       greenhouse_id: '1632',
//       metrics: [
//         {
//           type: 'TEMP', // 感測器類別
//           unit: '°C', // 單位
//           high: 35.1,
//           low: 22.26,
//           avg: 28.565,
//           isanomaly: 2, // 異常狀況
//           spc: [
//             { time: '2025/09/01 00:00', sensor_value: 25, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:05', sensor_value: 36.8, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:10', sensor_value: 37, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:15', sensor_value: 30, spc_high: 45, spc_low: 20 },
//             { time: '2025/09/01 00:20', sensor_value: 50, spc_high: 45, spc_low: 20 },
//           ],
//         },
//         {
//           type: 'HUMD',
//           unit: '%',
//           high: 90,
//           low: 40,
//           avg: 72,
//           isanomaly: 0, // 異常狀況
//           spc: [
//             { time: '2025/09/01 00:00', sensor_value: 55, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:05', sensor_value: 72, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:10', sensor_value: 39, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:15', sensor_value: 71, spc_high: 90, spc_low: 40 },
//             { time: '2025/09/01 00:20', sensor_value: 69, spc_high: 90, spc_low: 40 },
//           ],
//         },
//       ],
//     },
//   ],
// };

// // Mock_Sensor_Error_apiData 格式：sensor_type為外層，每個sensor_type有多個溫室，每個溫室有多天，每天有多筆異常資料
// const Mock_Sensor_Error_apiData = {
//   type: 'TEMP',
//   unit: '°C',
//   greenhouses: [
//     {
//       greenhouse_id: '1572',
//       greenhouse_name: '1-2',
//       dates: [
//         {
//           date: '2025-09-01',
//           abnormal: 2,
//           items: [
//             {
//               time: '2025-09-01 00:20:00',
//               value: 50,
//               limit: 45,
//               memo: '超過上限(45)',
//             },
//             {
//               time: '2025-09-01 00:00:00',
//               value: 37,
//               limit: 35.1,
//               memo: '超過上限(35.1)',
//             },
//           ],
//         },
//         {
//           date: '2025-09-02',
//           abnormal: 1,
//           items: [
//             {
//               time: '2025-09-02 01:00:00',
//               value: 46,
//               limit: 45,
//               memo: '超過上限(45)',
//             },
//           ],
//         },
//       ],
//     },
//     {
//       greenhouse_id: '1632',
//       greenhouse_name: '1-13',
//       dates: [
//         {
//           date: '2025-09-01',
//           abnormal: 2,
//           items: [
//             {
//               time: '2025-09-01 00:20:00',
//               value: 50,
//               limit: 45,
//               memo: '超過上限(45)',
//             },
//             {
//               time: '2025-09-01 00:05:00',
//               value: 36.8,
//               limit: 35.1,
//               memo: '超過上限(35.1)',
//             },
//           ],
//         },
//       ],
//     },
//   ],
// };

// // Mock_GreenHouse_Error_apiData 格式：單一溫室的異常資料，包含多個 sensor_type，每個 sensor_type 有多天異常資料
// const Mock_GreenHouse_Error_apiData = {
//   greenhouse_name: '1-2',
//   greenhouse_id: '1572',
//   sensor_types: [
//     {
//       type: 'TEMP',
//       unit: '°C',
//       dates: [
//         {
//           date: '2025-09-01',
//           abnormal: 2,
//           items: [
//             {
//               time: '2025-09-01 00:20:00',
//               value: 50,
//               limit: 30,
//               memo: '超過上限(30)',
//             },
//             {
//               time: '2025-09-01 00:00:00',
//               value: 45,
//               limit: 28,
//               memo: '超過上限(28)',
//             },
//           ],
//         },
//         {
//           date: '2025-09-02',
//           abnormal: 1,
//           items: [
//             {
//               time: '2025-09-02 01:00:00',
//               value: 48,
//               limit: 30,
//               memo: '超過上限(30)',
//             },
//           ],
//         },
//       ],
//     },
//     {
//       type: 'HUMD',
//       unit: '%',
//       dates: [
//         {
//           date: '2025-09-01',
//           abnormal: 2,
//           items: [
//             {
//               time: '2025-09-01 00:20:00',
//               value: 95,
//               limit: 90,
//               memo: '超過上限(90)',
//             },
//             {
//               time: '2025-09-01 00:15:00',
//               value: 92,
//               limit: 90,
//               memo: '超過上限(90)',
//             },
//           ],
//         },
//       ],
//     },
//   ],
// };

// // 下拉假資料
// const view_model_Mock_Dropdown_Data = [
//   { KEY: '01', DESC: '農場' },
//   { KEY: '02', DESC: '溫室' },
// ];

// const sensorkind_Mock_Dropdown_Data = [
//   { KEY: '001', sensorkind: 'TEMP', DESC: '溫度' },
//   { KEY: '006', sensorkind: 'HUMD', DESC: '濕度' },
//   { KEY: '096', sensorkind: 'SoilTEMP', DESC: '土壤溫度' },
//   { KEY: '101', sensorkind: 'SoilTens', DESC: '土壤水分' },
//   { KEY: '106', sensorkind: 'SoilEC', DESC: '土壤電導度' },
// ];

// const landid_Mock_Dropdown_Data = [
//   { KEY: '1572', DESC: '溫室1-2' },
//   { KEY: '1574', DESC: '溫室1-5' },
//   { KEY: '1632', DESC: '溫室1-13' },
// ];

// const Mock_Dropdown_Data = [
//   { KEY: '01', DESC: '顯示文字' },
//   { KEY: '02', DESC: 'Show word' },
// ];

// const getObjByKey = (data, key) => {
//   const found = data.find((item) => item.sensorkind === key || item.KEY === key);
//   if (found) {
//     return found;
//   } else {
//     console.error(`函式getObjByKey: 找不到 KEY='${key}' 對應的 物件`);
//     return null;
//   }
// };

// // 感測器顏色對照表
// const sensorColorMap = {
//   TEMP: '#43a047', // 溫度
//   HUMD: '#1976d2', // 濕度
//   SoilTEMP: '#ff9800', // 土壤溫度
//   SoilTens: '#740606', // 土壤水分
//   SoilEC: '#00897b', // 土壤電導度
// };

// const YMA002Q = () => {
//   const [initData, setInitData] = useState(); // API拿回的initData
//   const [searchData, setSearchData] = useState(); // API拿回的searchData
//   const [showModal, setShowModal] = useState(false); // 異常訊息的彈窗
//   const [modalData, setModalData] = useState([]); // 異常訊息的彈窗內容資料
//   const [clickedChartInfo, setClickedChartInfo] = useState({
//     label: '',
//     unit: '',
//   });
//   const { setValue, control, handleSubmit } = useForm({
//     defaultValues: {
//       userId: '登入者帳號', // 假設從登入資訊取得
//       CMP: '登入者公司別', // 假設從登入資訊取得
//       view_model: '01', // 檢視模式
//       SSS_FARMID: '', // 農場代號
//       SSS_CROPID: '', // 作物代號
//       SSS_MONTH: '', // 種植月份
//       sensorkind: '001', // 感測器類型
//       landid: '', // 溫室
//     },
//   });

//   useEffect(() => {
//     // 取init, opData data
//     const fetchInitData = async () => {
//       try {
//         const initDataResult = await fetchData(`${progApi}/Init`, 'GET');
//         setInitData(initDataResult);
//         // yma_farm: [], //農場名稱 呼叫opData.ymafarm_QL
//         // yma_crop: [], //作物 呼叫opData.ymacrop_QL
//         // yma_month: [], //月份 呼叫opData.ymamonth_QL
//         // yma_sensorkind: [], //感測器類型 呼叫opData.ymasensorkind_QL
//         // yma_Greenhouse: [], //溫室 呼叫opData.ymaland_DL
//       } catch (err) {
//         console.log(err?.message || err);
//         swalErrorMsg();
//       }
//     };

//     fetchInitData();
//   }, []);

//   const onSearch = async (data) => {
//     console.log('onSearch', data);
//     try {
//       // ! 這奇怪的Endpoint ?
//       const searchDataResult = await fetchData(`${progApi}/yma02_spc_data/search`, 'POST', data);
//       setSearchData(searchDataResult);
//     } catch (err) {
//       console.log(err?.message || err);
//       swalErrorMsg();
//     }
//   };

//   // 點擊圖表上的異常按鈕
//   const onGetModalData = async () => {
//     try {
//       const modalDataResult = await fetchData(`${progApi}/yma02_abnormal_data/search`, 'GET');
//       setModalData(modalDataResult);
//       setShowModal(true);
//     } catch (err) {
//       console.log(err?.message || err);
//       swalErrorMsg();
//     }
//   };

//   // 取得 view_model 欄位值
//   const viewModelValue = useWatch({ control, name: 'view_model' });
//   console.log('viewModelValue', viewModelValue);
//   // 取得感測器類型、溫室選擇
//   const sensorkind = useWatch({ control, name: 'sensorkind' });
//   const sensor = getObjByKey(sensorkind_Mock_Dropdown_Data, sensorkind);
//   const sensorTypeValue = sensor?.sensorkind;
//   const sensorName = sensor?.DESC;
//   const greenhouseValue = useWatch({ control, name: 'landid' });

//   return (
//     <div className="w-full h-full bg-white p-5">
//       <Toolbar title="感測資料SPC戰情室" className="px-6" />
//       <div className="mb-5">即時監控農場感測器數據，快速識別異常狀況</div>
//       <form className="flex flex-col gap-4 max-w-md w-full">
//         {/* 檢視模式 */}
//         <div className="flex flex-col w-full items-start md:flex-row md:items-center md:gap-4">
//           <Label id="view_model" label="檢視模式" className="mb-1 md:mb-0 md:w-40" />
//           <div className="w-full md:w-[340px]">
//             <Controller
//               name="view_model"
//               control={control}
//               render={({ field }) => (
//                 <Dropdown
//                   id="view_model"
//                   title="--請選擇--"
//                   data={view_model_Mock_Dropdown_Data}
//                   field={field}
//                   selectedId={field.value}
//                   position="bottom-left"
//                   className="w-full"
//                   setValue={setValue}
//                 />
//               )}
//             />
//           </div>
//         </div>
//         {/* 農場名稱 */}
//         <div className="flex flex-col w-full items-start md:flex-row md:items-center md:gap-4">
//           <Label id="SSS_FARMID" label="農場" className="mb-1 md:mb-0 md:w-40" />
//           <div className="w-full md:w-[340px]">
//             <Controller
//               name="SSS_FARMID"
//               control={control}
//               render={({ field }) => (
//                 <Dropdown
//                   id="SSS_FARMID"
//                   title="請選擇"
//                   data={Mock_Dropdown_Data}
//                   field={field}
//                   selectedId={field.value}
//                   position="bottom-left"
//                   className="w-full"
//                   setValue={setValue}
//                 />
//               )}
//             />
//           </div>
//         </div>
//         {/* 作物 */}
//         <div className="flex flex-col w-full items-start md:flex-row md:items-center md:gap-4">
//           <Label id="SSS_CROPID" label="作物" className="mb-1 md:mb-0 md:w-40" />
//           <div className="w-full md:w-[340px]">
//             <Controller
//               name="SSS_CROPID"
//               control={control}
//               render={({ field }) => (
//                 <Dropdown
//                   id="SSS_CROPID"
//                   title="--請選擇--"
//                   data={Mock_Dropdown_Data}
//                   field={field}
//                   selectedId={field.value}
//                   position="bottom-left"
//                   className="w-full"
//                   setValue={setValue}
//                 />
//               )}
//             />
//           </div>
//         </div>
//         {/* 月份 */}
//         <div className="flex flex-col w-full items-start md:flex-row md:items-center md:gap-4">
//           <Label id="SSS_MONTH" label="月份" className="mb-1 md:mb-0 md:w-40" />
//           <div className="w-full md:w-[340px]">
//             <Controller
//               name="SSS_MONTH"
//               control={control}
//               render={({ field }) => (
//                 <Dropdown
//                   id="SSS_MONTH"
//                   title="--請選擇--"
//                   data={Mock_Dropdown_Data}
//                   field={field}
//                   selectedId={field.value}
//                   position="bottom-left"
//                   className="w-full"
//                   setValue={setValue}
//                 />
//               )}
//             />
//           </div>
//         </div>
//         {/* 動態顯示：感測器類型或溫室 */}
//         {viewModelValue === '01' && (
//           <div className="flex flex-col w-full items-start md:flex-row md:items-center md:gap-4">
//             <Label id="sensorkind" label="感測器類型" className="mb-1 md:mb-0 md:w-40" />
//             <div className="w-full md:w-[340px]">
//               <Controller
//                 name="sensorkind"
//                 control={control}
//                 render={({ field }) => (
//                   <Dropdown
//                     id="sensorkind"
//                     title="--請選擇--"
//                     data={sensorkind_Mock_Dropdown_Data}
//                     field={field}
//                     selectedId={field.value}
//                     position="bottom-left"
//                     className="w-full"
//                     setValue={setValue}
//                   />
//                 )}
//               />
//             </div>
//           </div>
//         )}
//         {viewModelValue === '02' && (
//           <div className="flex flex-col w-full items-start md:flex-row md:items-center md:gap-4">
//             <Label id="landid" label="溫室" className="mb-1 md:mb-0 md:w-40" />
//             <div className="w-full md:w-[340px]">
//               <Controller
//                 name="landid"
//                 control={control}
//                 render={({ field }) => (
//                   <Dropdown
//                     id="landid"
//                     title="--請選擇--"
//                     data={landid_Mock_Dropdown_Data}
//                     field={field}
//                     selectedId={field.value}
//                     position="bottom-left"
//                     className="w-full"
//                     setValue={setValue}
//                   />
//                 )}
//               />
//             </div>
//           </div>
//         )}
//         <Button
//           leftIcon={faSearch}
//           label="查詢"
//           className="px-6 py-2 rounded shadow w-full md:w-32"
//           onClick={handleSubmit(onSearch)}
//         />
//       </form>
//       <div className="flex flex-col border-t-2 border-slate-300 mt-10 pt-5 gap-2">
//         {/* 圖表區塊 */}
//         {/* 農場模式：依感測器類型渲染圖表 */}
//         {viewModelValue === '01' && (
//           <div className="flex flex-wrap -mx-2">
//             {Mock_apiData?.environments.map((gh) => {
//               // 判斷是否有異常
//               const anomalyMetrics = gh.metrics.filter((m) => m.isanomaly > 0);
//               const metric = gh.metrics.find((m) => m.type === sensorTypeValue) || gh.metrics[0];
//               return (
//                 <div key={gh.greenhouse_id} className="w-full lg:w-1/2 2xl:w-1/3 mb-8 px-2">
//                   <div className="flex items-center justify-between mb-2">
//                     <span className="font-bold">
//                       溫室-{gh.greenhouse_name}-{sensorName}感測器
//                     </span>
//                     {anomalyMetrics.length > 0 && (
//                       <Button
//                         leftIcon={faExclamationTriangle}
//                         label={`異常(${anomalyMetrics.reduce((sum, m) => sum + m.isanomaly, 0)})`}
//                         className="bg-red-600 text-white px-3 py-1 rounded shadow font-bold"
//                         onClick={async () => {
//                           try {
//                             // ! 取得 error data (API路由待確認)
//                             const apiModalData = await fetchData(
//                               `${progApi}/yma02_abnormal_data/search`,
//                               'GET',
//                             );
//                             // setModalData(apiModalData); apiModalData 替代下面的 Mock_Sensor_Error_apiData
//                             const greenhouseErrorData = Mock_Sensor_Error_apiData?.greenhouses.find(
//                               (g) => g.greenhouse_id === gh.greenhouse_id,
//                             );

//                             // 建構符合農場模式期待的資料結構
//                             const errorData = {
//                               type: metric.type,
//                               unit: metric.unit,
//                               ...greenhouseErrorData,
//                             };

//                             // 設定被點擊的圖表資訊
//                             setClickedChartInfo({
//                               label: sensorName || '感測器',
//                               unit: metric.unit || '',
//                             });
//                             setModalData(errorData);
//                             setShowModal(true);
//                           } catch (err) {
//                             console.error(err);
//                             swalErrorMsg();
//                           }
//                         }}
//                       />
//                     )}
//                   </div>
//                   <LineChart
//                     data={metric.spc}
//                     label={sensorName}
//                     unit={metric.unit}
//                     color={sensorColorMap[metric.type] || '#1976d2'}
//                   />
//                 </div>
//               );
//             })}
//           </div>
//         )}
//         {/* 溫室模式：渲染目標溫室所有圖表 */}
//         {viewModelValue === '02' &&
//           (() => {
//             const greenhouse =
//               Mock_apiData?.environments.find((gh) => gh.greenhouse_id === greenhouseValue) ||
//               Mock_apiData?.environments[0];

//             return (
//               <>
//                 <div className="flex items-center justify-between mb-2">
//                   <span className="font-bold">
//                     溫室-{greenhouse.greenhouse_name} ({greenhouse.greenhouse_id})
//                   </span>
//                 </div>
//                 <div className="flex flex-wrap -mx-2">
//                   {greenhouse.metrics.map((metric) => {
//                     const sensorName = getObjByKey(
//                       sensorkind_Mock_Dropdown_Data,
//                       metric.type,
//                     )?.DESC;
//                     return (
//                       <div key={metric.type} className="w-full lg:w-1/2 2xl:w-1/3 mb-8 px-2">
//                         <div className="flex items-center justify-between mb-2">
//                           <span className="font-bold">{sensorName}感測器</span>
//                           {metric.isanomaly > 0 && (
//                             <Button
//                               leftIcon={faExclamationTriangle}
//                               label={`異常(${metric.isanomaly})`}
//                               className="bg-red-600 text-white px-3 py-1 rounded shadow font-bold"
//                               onClick={async () => {
//                                 try {
//                                   // ! 取得 error data (API路由待確認)
//                                   const apiModalData = await fetchData(
//                                     `${progApi}/yma02_abnormal_data/search`,
//                                     'GET',
//                                   );
//                                   // apiModalData 替代下面的 Mock_GreenHouse_Error_apiData
//                                   const errorData = Mock_GreenHouse_Error_apiData.sensor_types.find(
//                                     (sensor) => sensor.type === metric.type,
//                                   );
//                                   console.log('errorData', errorData);
//                                   if (errorData) {
//                                     setClickedChartInfo({
//                                       label: sensorName,
//                                       unit: metric.unit,
//                                     });
//                                     setModalData(errorData);
//                                     setShowModal(true);
//                                   } else {
//                                     console.error(
//                                       `No error data found for sensor type: ${metric.type}`,
//                                     );
//                                   }
//                                 } catch (err) {
//                                   console.error(err);
//                                   swalErrorMsg();
//                                 }
//                               }}
//                             />
//                           )}
//                         </div>
//                         <LineChart
//                           data={metric.spc}
//                           label={sensorName}
//                           unit={metric.unit}
//                           color={sensorColorMap[metric.type] || '#1976d2'}
//                         />
//                       </div>
//                     );
//                   })}
//                 </div>
//               </>
//             );
//           })()}
//       </div>

//       {/* 彈窗顯示異常明細 */}
//       {showModal && (
//         <Modal
//           show={showModal}
//           setShow={setShowModal}
//           title={`${clickedChartInfo.label}${clickedChartInfo.unit ? ` (${clickedChartInfo.unit})` : ''} 異常資料明細`}
//           className="max-w-3xl w-full"
//           footer={true}
//         >
//           <>
//             {/* 農場模式：顯示單一感測器的異常資料 */}
//             {viewModelValue === '01' &&
//               modalData?.dates?.map((dateObj) => (
//                 <CollapsiblePanel
//                   key={dateObj.date}
//                   color="red"
//                   contentClassName="py-4 px-2"
//                   title={
//                     <div className="flex flex-col">
//                       <div className="font-semibold text-red-700">{dateObj.date}</div>
//                       <div className="text-sm text-red-600">異常筆數：{dateObj.abnormal}</div>
//                     </div>
//                   }
//                 >
//                   {dateObj.items && dateObj.items.length > 0 && (
//                     <div className="space-y-2">
//                       {dateObj.items.map((item, idx) => (
//                         <div
//                           key={idx}
//                           className="flex justify-between items-center p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors duration-150"
//                         >
//                           <div className="text-sm text-gray-700">{item.time}</div>
//                           <div className="text-sm font-medium text-gray-900">
//                             數值: {item.value}
//                           </div>
//                           <div className="text-sm text-red-600 min-w-[100px]">{item.memo}</div>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </CollapsiblePanel>
//               ))}
//             {/* 溫室模式：顯示目標溫室所有感測器的異常資料 */}
//             {viewModelValue === '02' && (
//               <div className="flex flex-col gap-4">
//                 {modalData.dates.map((dateObj) => (
//                   <CollapsiblePanel
//                     key={dateObj.date}
//                     color="red"
//                     contentClassName="py-4 px-2"
//                     title={
//                       <div className="flex flex-col">
//                         <div className="font-semibold text-red-700">{dateObj.date}</div>
//                         <div className="text-sm text-red-600">異常筆數：{dateObj.abnormal}</div>
//                       </div>
//                     }
//                   >
//                     {dateObj.items && dateObj.items.length > 0 && (
//                       <div className="space-y-2">
//                         {dateObj.items.map((item, idx) => (
//                           <div
//                             key={idx}
//                             className="flex justify-between items-center p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors duration-150"
//                           >
//                             <div className="text-sm text-gray-700">{item.time}</div>
//                             <div className="text-sm font-medium text-gray-900">
//                               數值: {item.value}
//                             </div>
//                             <div className="text-sm text-red-600 min-w-[100px]">{item.memo}</div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </CollapsiblePanel>
//                 ))}
//               </div>
//             )}
//           </>
//         </Modal>
//       )}
//     </div>
//   );
// };

// export default YMA002Q;
