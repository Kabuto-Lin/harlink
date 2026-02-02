// import { useState, useEffect, useCallback } from 'react';
// import { useForm, Controller, useWatch } from 'react-hook-form';
// import Label from '../../components/Label';
// import LineChart from '../../components/LineChart';
// import Button from '../../components/Button';
// import Modal from '../../components/Modal';
// import Toolbar from '../../common/Toolbar';
// import Dropdown from '../../components/Dropdown';
// import CollapsiblePanel from '../../components/CollapsiblePanel';
// import { faExclamationTriangle, faSearch, faChartLine } from '@fortawesome/free-solid-svg-icons';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

// import { swalErrorMsg } from '../../CustomHook/alert';

// const progApi = 'YMA002';

// const fetchData = async (url, method = 'GET', data = null) => {
//   const headers = { 'Content-Type': 'application/json' };
//   const config = {
//     method,
//     headers,
//     body: data ? JSON.stringify(data) : null,
//   };

//   try {
//     const backendUrl = `https://localhost:7153/api/${url}`;
//     // console.log('正在呼叫 API:', backendUrl);

//     const response = await fetch(backendUrl, config);

//     if (!response.ok) {
//       throw new Error(`API Error: ${response.status} ${response.statusText}`);
//     }

//     return await response.json();
//   } catch (error) {
//     console.error('Fetch Error:', error);
//     return null;
//   }
// };

// const sensorColorMap = {
//   TEMP: '#43a047',
//   HUMD: '#1976d2',
//   SoilTEMP: '#ff9800',
//   SoilTens: '#740606',
//   SoilEC: '#00897b',
// };

// // 從 KEY 或 感測器代碼 找對應物件
// const getObjByKey = (data = [], key) => {
//   if (!key) return null;
//   const found = data.find(
//     (item) => item.KEY === key || item.sensorkind === key || item.type === key,
//   );
//   if (found) {
//     return found;
//   } else {
//     return null;
//   }
// };

// // 保險：把 Dropdown 的值統一轉成「字串 KEY」
// const ensureKey = (value) => {
//   if (value == null) return '';
//   if (typeof value === 'object') {
//     return value.KEY != null ? String(value.KEY) : '';
//   }
//   return String(value);
// };

// const YMA002Q = () => {
//   const [initData, setInitData] = useState(null);
//   const [searchData, setSearchData] = useState(null);
//   const [showModal, setShowModal] = useState(false);
//   const [modalData, setModalData] = useState(null);
//   const [clickedChartInfo, setClickedChartInfo] = useState({
//     label: '',
//     unit: '',
//   });

//   const { setValue, control, handleSubmit, getValues } = useForm({
//     defaultValues: {
//       userId: '',
//       CMP: 'yumei',
//       view_model: '',
//       SSS_FARMID: '',
//       SSS_CROPID: '',
//       SSS_YEAR: '2025',
//       SSS_MONTH: '12',
//       sensorkind: 'TEMP',
//       landid: '',
//     },
//   });

//   // 監聽所有欄位變化 (用於自動查詢)
//   const watchedValues = useWatch({ control });

//   // 取得特定欄位值 (用於 UI 判斷)
//   const viewModelValue = watchedValues.view_model;
//   const sensorkind = watchedValues.sensorkind;
//   const greenhouseValue = watchedValues.landid;

//   const sensorMeta = getObjByKey(initData?.yma_sensorkind || [], sensorkind);
//   const sensorTypeValue = sensorMeta?.sensorkind || sensorMeta?.KEY || sensorkind;
//   const sensorName = sensorMeta?.DESC || sensorTypeValue;

//   // 1. Init：取得下拉選單資料
//   useEffect(() => {
//     const fetchInitData = async () => {
//       try {
//         const initDataResult = await fetchData(`${progApi}/OpData?CMP=yumei`, 'GET');
//         console.log('OpData 回應:', initDataResult);
//         setInitData(initDataResult);
//         setValue('SSS_YEAR', '2025');

//         // 預設帶第一筆
//         if (initDataResult?.yma_viewtype?.length) {
//           setValue('view_model', initDataResult.yma_viewtype[0].KEY);
//         }
//         if (initDataResult?.yma_farm?.length) {
//           // 預設優先帶有資料的 FARMID(341)
//           const prefer = initDataResult.yma_farm.find((x) => String(x.KEY) === '341');
//           setValue('SSS_FARMID', (prefer || initDataResult.yma_farm[0]).KEY);
//         }
//         if (initDataResult?.yma_crop?.length) {
//           setValue('SSS_CROPID', initDataResult.yma_crop[0].KEY);
//         }
//         if (initDataResult?.yma_month?.length) {
//           if (!getValues('SSS_MONTH')) {
//             setValue('SSS_MONTH', initDataResult.yma_month[0].KEY);
//           }
//         }
//         if (initDataResult?.yma_sensorkind?.length) {
//           if (!getValues('sensorkind')) {
//             setValue('sensorkind', initDataResult.yma_sensorkind[0].KEY);
//           }
//         }
//         if (initDataResult?.yma_greenhouse?.length) {
//           setValue('landid', initDataResult.yma_greenhouse[0].KEY);
//         }
//       } catch (err) {
//         console.error('OpData 錯誤:', err);
//         swalErrorMsg();
//       }
//     };

//     fetchInitData();
//   }, [setValue]);

//   // 2. 查詢主程式 (使用 useCallback 避免依賴問題)
//   const onSearch = useCallback(async (data) => {
//     try {
//       // 確保必要的欄位都有值才查
//       if (!data.view_model || !data.SSS_FARMID || !data.SSS_MONTH) {
//         return;
//       }

//       const payload = {
//         CMP: data.CMP || 'yumei',
//         userId: data.userId || '',
//         view_model: ensureKey(data.view_model),
//         SSS_FARMID: ensureKey(data.SSS_FARMID),
//         SSS_CROPID: ensureKey(data.SSS_CROPID),
//         SSS_YEAR: '2025',
//         SSS_MONTH: ensureKey(data.SSS_MONTH),
//         sensorkind: ensureKey(data.sensorkind),
//         landid: ensureKey(data.landid),
//       };

//       console.log('自動查詢參數:', payload);

//       // 清空舊資料以顯示載入感 (可選)
//       // setSearchData(null);

//       const searchDataResult = await fetchData(`${progApi}/SearchSpcData`, 'POST', payload);
//       setSearchData(searchDataResult);
//     } catch (err) {
//       console.error('查詢錯誤:', err);
//       // 自動查詢時不一定要彈出錯誤視窗，避免干擾體驗
//     }
//   }, []);

//   // 3. 🔥 自動觸發查詢 (Auto-Trigger)
//   useEffect(() => {
//     // 只有當下拉選單資料載入完成，且必要的表單值存在時才觸發
//     if (initData && watchedValues.view_model && watchedValues.SSS_FARMID) {
//       // 設定一個小的延遲 (Debounce)，避免使用者快速切換選單時觸發多次 API
//       const timer = setTimeout(() => {
//         onSearch(watchedValues);
//       }, 300); // 0.3秒後執行

//       return () => clearTimeout(timer);
//     }
//   }, [
//     initData,
//     onSearch,
//     // 監聽以下欄位，一變動就觸發
//     watchedValues.view_model,
//     watchedValues.SSS_FARMID,
//     watchedValues.SSS_MONTH,
//     watchedValues.sensorkind,
//     watchedValues.landid,
//     watchedValues.SSS_CROPID,
//   ]);

//   // === 異常按鈕處理邏輯 (保持不變) ===
//   const openFarmAbnormalModal = async (greenhouse, metric) => {
//     try {
//       const formValues = getValues();
//       const payload = {
//         CMP: formValues.CMP || 'yumei',
//         SSS_FARMID: ensureKey(formValues.SSS_FARMID),
//         SSS_YEAR: ensureKey(formValues.SSS_YEAR),
//         SSS_MONTH: ensureKey(formValues.SSS_MONTH),
//         greenhouse_ids: [greenhouse.greenhouse_id],
//       };

//       const apiResult = await fetchData(`${progApi}/SearchAbnormalData`, 'POST', payload);

//       if (!apiResult || apiResult.length === 0) {
//         swalErrorMsg('查無異常資料');
//         return;
//       }

//       const sensorAbnormal = apiResult.find((x) => x.type === metric.type);
//       if (!sensorAbnormal) {
//         swalErrorMsg(`查無此感測器(${metric.type})的異常資料`);
//         return;
//       }

//       const greenhouseErrorData = sensorAbnormal.greenhouses.find(
//         (g) => g.greenhouse_id === greenhouse.greenhouse_id,
//       );

//       if (!greenhouseErrorData) {
//         swalErrorMsg(`查無此溫室(${greenhouse.greenhouse_name})的異常資料`);
//         return;
//       }

//       const errorData = {
//         type: sensorAbnormal.type,
//         unit: sensorAbnormal.unit,
//         greenhouse_name: greenhouseErrorData.greenhouse_name,
//         greenhouse_id: greenhouseErrorData.greenhouse_id,
//         count: greenhouseErrorData.err_count,
//         dates: greenhouseErrorData.dates || [],
//       };

//       setClickedChartInfo({
//         label: sensorName || metric.type || '感測器',
//         unit: metric.unit || '',
//       });
//       setModalData(errorData);
//       setShowModal(true);
//     } catch (err) {
//       console.error('農場異常查詢錯誤:', err);
//       swalErrorMsg();
//     }
//   };

//   const openGreenhouseAbnormalModal = async (greenhouse, metric) => {
//     try {
//       const formValues = getValues();
//       const payload = {
//         CMP: formValues.CMP || 'yumei',
//         SSS_FARMID: ensureKey(formValues.SSS_FARMID),
//         SSS_YEAR: ensureKey(formValues.SSS_YEAR),
//         SSS_MONTH: ensureKey(formValues.SSS_MONTH),
//         greenhouse_id: greenhouse.greenhouse_id,
//       };

//       const apiResult = await fetchData(`${progApi}/SearchGreenHouseAbnormalData`, 'POST', payload);

//       if (!apiResult || apiResult.length === 0) {
//         swalErrorMsg('查無異常資料');
//         return;
//       }

//       const ghData =
//         apiResult.find((g) => g.greenhouse_id === greenhouse.greenhouse_id) || apiResult[0];

//       if (!ghData) {
//         swalErrorMsg('查無此溫室的異常資料');
//         return;
//       }

//       const sensorTypeData = ghData.sensor_types.find((s) => s.type === metric.type);
//       if (!sensorTypeData) {
//         swalErrorMsg(`查無此感測器(${metric.type})的異常資料`);
//         return;
//       }

//       const errorData = {
//         type: sensorTypeData.type,
//         unit: sensorTypeData.unit,
//         count: sensorTypeData.count,
//         dates: sensorTypeData.dates || [],
//         greenhouse_name: ghData.greenhouse_name,
//         greenhouse_id: ghData.greenhouse_id,
//       };

//       const sensMeta = getObjByKey(initData?.yma_sensorkind || [], metric.type);
//       const name = sensMeta?.DESC || metric.type;

//       setClickedChartInfo({
//         label: name,
//         unit: metric.unit,
//       });
//       setModalData(errorData);
//       setShowModal(true);
//     } catch (err) {
//       console.error('溫室異常查詢錯誤:', err);
//       swalErrorMsg();
//     }
//   };

//   const environments = searchData?.environments || [];

//   return (
//     <div className="w-full h-full bg-white p-5">
//       <Toolbar title="感測資料SPC戰情室" className="px-6" />
//       <div className="mb-5">即時監控農場感測器數據，快速識別異常狀況</div>

//       {/* 查詢條件區 */}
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
//                   data={initData?.yma_viewtype || []}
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
//                   data={initData?.yma_farm || []}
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
//                   data={initData?.yma_crop || []}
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
//                   data={initData?.yma_month || []}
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
//         {viewModelValue === 'farm' && (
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
//                     data={initData?.yma_sensorkind || []}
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

//         {viewModelValue === 'greenhouse' && (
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
//                     data={initData?.yma_greenhouse || []}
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

//         {/* 查詢按鈕 (即使有自動查詢，保留按鈕讓使用者可以手動重整) */}
//         <Button
//           leftIcon={faSearch}
//           label="查詢"
//           className="px-6 py-2 rounded shadow w-full md:w-32"
//           onClick={handleSubmit(onSearch)}
//         />
//       </form>

//       {/* 圖表區塊 */}
//       <div className="flex flex-col border-t-2 border-slate-300 mt-10 pt-5 gap-2">
//         {/* 狀態：資料載入中或無資料 */}
//         {!searchData && (
//           <div className="w-full flex flex-col items-center justify-center py-20 text-gray-400 bg-gray-50 border-2 border-dashed rounded">
//             <FontAwesomeIcon icon={faChartLine} className="text-4xl mb-3" />
//             <div className="text-lg font-medium">載入中 / 請等待資料更新...</div>
//           </div>
//         )}

//         {/* 狀態：已查詢但無資料 */}
//         {searchData && environments.length === 0 && (
//           <div className="w-full flex flex-col items-center justify-center py-20 text-gray-500 bg-gray-50 border-2 border-dashed rounded">
//             <div className="text-lg font-bold mb-1">查無 SPC 數據</div>
//             <div className="text-sm">請確認您選擇的月份 / 農場 是否有資料</div>
//           </div>
//         )}

//         {/* 狀態：有資料 - 農場模式 */}
//         {searchData && viewModelValue === 'farm' && (
//           <div className="flex flex-wrap -mx-2">
//             {environments.map((gh) => {
//               if (!gh.metrics || gh.metrics.length === 0) return null;

//               return gh.metrics.map((metric, idx) => {
//                 const sensMeta = getObjByKey(initData?.yma_sensorkind || [], metric.type);
//                 const displayName = sensMeta?.DESC || metric.type;

//                 return (
//                   <div
//                     key={`${gh.greenhouse_id}-${metric.type}-${idx}`}
//                     className="w-full lg:w-1/2 2xl:w-1/3 mb-8 px-2"
//                   >
//                     <div className="flex items-center justify-between mb-2">
//                       <span className="font-bold">
//                         溫室-{gh.greenhouse_name}-{displayName}感測器
//                       </span>
//                       {metric.isanomaly > 0 && (
//                         <Button
//                           leftIcon={faExclamationTriangle}
//                           label={`異常(${metric.isanomaly})`}
//                           className="bg-red-600 text-white px-3 py-1 rounded shadow font-bold"
//                           onClick={() => openFarmAbnormalModal(gh, metric)}
//                         />
//                       )}
//                     </div>
//                     <LineChart
//                       data={metric.spc}
//                       label={displayName}
//                       unit={metric.unit}
//                       color={sensorColorMap[metric.type] || '#1976d2'}
//                     />
//                   </div>
//                 );
//               });
//             })}
//           </div>
//         )}

//         {/* 狀態：有資料 - 溫室模式 */}
//         {searchData &&
//           viewModelValue === 'greenhouse' &&
//           (() => {
//             const greenhouse =
//               environments.find((gh) => String(gh.greenhouse_id) === String(greenhouseValue)) ||
//               environments[0];
//             if (!greenhouse) return null;

//             return (
//               <>
//                 <div className="flex items-center justify-between mb-2">
//                   <span className="font-bold">
//                     溫室-{greenhouse.greenhouse_name} ({greenhouse.greenhouse_id})
//                   </span>
//                 </div>
//                 <div className="flex flex-wrap -mx-2">
//                   {greenhouse.metrics.map((metric) => {
//                     const sensMeta = getObjByKey(initData?.yma_sensorkind || [], metric.type);
//                     const sensorNameForGh = sensMeta?.DESC || metric.type;

//                     return (
//                       <div key={metric.type} className="w-full lg:w-1/2 2xl:w-1/3 mb-8 px-2">
//                         <div className="flex items-center justify-between mb-2">
//                           <span className="font-bold">{sensorNameForGh}感測器</span>
//                           {metric.isanomaly > 0 && (
//                             <Button
//                               leftIcon={faExclamationTriangle}
//                               label={`異常(${metric.isanomaly})`}
//                               className="bg-red-600 text-white px-3 py-1 rounded shadow font-bold"
//                               onClick={() => openGreenhouseAbnormalModal(greenhouse, metric)}
//                             />
//                           )}
//                         </div>
//                         <LineChart
//                           data={metric.spc}
//                           label={sensorNameForGh}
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

//       {/* 異常明細 Modal  */}
//       {showModal && modalData && (
//         <Modal
//           show={showModal}
//           setShow={setShowModal}
//           title={`${clickedChartInfo.label} 異常資料明細`}
//           className="max-w-3xl w-full"
//           footer={true}
//         >
//           <>
//             <div className="mb-4 p-2 bg-red-100 text-red-700 font-bold rounded">
//               {modalData.greenhouse_name} - 總異常筆數：{modalData.count}
//             </div>
//             {modalData.dates &&
//               modalData.dates.map((dateObj) => (
//                 <CollapsiblePanel
//                   key={dateObj.date}
//                   color="red"
//                   contentClassName="py-4 px-2"
//                   title={
//                     <div className="flex flex-col">
//                       <div className="font-semibold text-red-700">{dateObj.date}</div>
//                       <div className="text-sm text-red-600">
//                         異常筆數：{dateObj.abnormal || dateObj.items?.length}
//                       </div>
//                     </div>
//                   }
//                 >
//                   {dateObj.items && dateObj.items.length > 0 && (
//                     <div className="space-y-2">
//                       {dateObj.items.map((item, idx) => (
//                         <div
//                           key={idx}
//                           className="flex justify-between items-center p-3 bg-gray-50 rounded hover:bg-gray-100 border-b"
//                         >
//                           <div className="text-sm text-gray-700 font-mono">{item.time}</div>
//                           <div className="flex items-center gap-4">
//                             <div className="text-sm font-bold text-gray-900">
//                               數值: {item.value} {modalData.unit}
//                             </div>
//                             <div className="text-sm text-red-600 font-medium px-2 py-0.5 bg-red-50 rounded border border-red-200">
//                               {item.memo}
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </CollapsiblePanel>
//               ))}
//           </>
//         </Modal>
//       )}
//     </div>
//   );
// };

// export default YMA002Q;
