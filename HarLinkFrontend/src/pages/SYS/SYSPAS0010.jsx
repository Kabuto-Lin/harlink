import { useEffect, useState, useCallback } from "react"
import { globalFilter,isEmptyObject, filterBeCheckedData, buildCombineData , buildDetailData, getDataIndex, getNewData} from "../../CustomHook/func"
import { fetchData } from "../../CustomHook/api"
import {swalErrorMsg, swalFailedMsg, swalSuccessMsg} from "../../CustomHook/alert"
import { faCode, faPlus, faMinus, faTrashCan, faFileCsv, faMagnifyingGlass, } from '@fortawesome/free-solid-svg-icons'
import { useForm, FormProvider, useFieldArray, Controller, useWatch } from "react-hook-form" ;
import MainPage from "../../common/MainPage"
import Toolbar from "../../common/Toolbar"
import Button from "../../components/Button"
import Table from "../../components/Table"
import Input from "../../components/Input"
//import Label from "../../common/Label"
import Search from "../../common/Search"
import Modal from "../../components/Modal"
import Swal from "sweetalert2"
import {Tab, TabContent} from "../../components/Tab" ;
import {renderPrintButtons, usePrintHandler} from "../../common/PrintButtonConfig";
import {renderToolbar} from "../../common/ToolbarButtons";
import { useDispatch } from "react-redux"
import { setLoading } from "../../store"


const SYSPAS010 = () => {

  const masterColumns = [
    /**主檔列表 */
    { header:"checkbox", template:"checkbox" },
    // { header: '功能',template:"actions",width:'min-w-[50px]' },
    { header: 'NO', field: 'PASS_NO', width:'w-[120px]' },
    { header: 'NA', field: 'PASS_NA', width:'min-w-[180px]'},
    { header: '更新時間', field: 'UPD_DATE', width:'min-w-[150px]'},
    { header: '建立時間', field: 'CRT_DATE', width:'min-w-[150px]'}
  ]
  /**明細檔列表 */
  const detailColumns = [
    { header: "checkbox", template: "checkbox" },
    { header: '功能', template:"actions",width:'min-w-[50px]' },
    { header: 'PASS_NO', field: 'PASS_NO',template:"input", width:'min-w-[150px]' },
    { header: 'UPD', field: 'UPD',template:"input", width:'min-w-[150px]' },
    { header: 'INS', field: 'INS', template:"check", width:'w-[150px]'},
    { header: 'DEL', field: 'DEL',template:"check", width:'min-w-[150px]' },
    { header: 'QUR', field: 'QUR',template:"check", width:'min-w-[150px]' },
    { header: 'PRT', field: 'PRT',template:"check", width:'min-w-[150px]' },
    { header: 'SAVEAS', field: 'SAVEAS',template:"check", width:'min-w-[150px]' },
    { header: '備註', field: 'MEMO',template:"input", width:'min-w-[200px]' },
  ]

  const token = localStorage.getItem("token")
  const progApi = "apiSYSPAS010"
  const title = ' 使用者資料維護';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，M檔資料，搜尋會用到
  const [detailsData, setDetailsData] = useState([])  // D檔拿來渲染畫面的data
  const [detailData, setDetailData] = useState([])  // D檔拿來渲染畫面的data
  const [detailData2, setDetailData2] = useState([])  // D檔拿來渲染畫面的data  給 Tab 2 用
  const [oldRowData, setoldRowData] = useState([]) // API拿回的，所有M檔資料
  const [newRowData, setnewRowData] = useState({})//當前操作的M檔值
  const [oldDetailValue, setOldDetailValue] = useState([])//old detailData
  //const [tempDetailValue, setTempDetailValue] = useState([]) // 儲存前detail資料，傳進Table當作一個暫存資料的變數
  const [dropDownValue, setDropDownValue] = useState([]) //dropDown資料
  const [notification, setNotification] = useState(false) //儲存狀態提示
  const [changePage, setChangePage] = useState(false) //跳轉頁面
  const [isEdit, setIsEdit] = useState(false)//isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [showPrintModal, setShowPrintModal] = useState(false); //是否顯示列印彈窗
  const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁
  const dispatch = useDispatch() // redux
  const [selectedRowId, setSelectedRowId] = useState(0); // Table內選中的Row
  const isFirst = (selectedRowId === 0) ; // 判斷是否為第一筆資料，禁用上一筆、第一筆按鈕
  const isLast = selectedRowId === tempValue.length - 1 || tempValue.length === 0; // 判斷是否為最後一筆資料或無資料，禁用下一筆、最後一筆按鈕
  const [isAddMData, setIsAddMData] = useState(false) // 判斷是否為新增M檔

  const initSearchData = {
    "pageSize": 150,
    "currentPage": 1,
    "sortFields": null,
    "sortDirections": null,
    "reportKind": 0, //動作: 預覽/下載PDF...
    "FUND": "000", // TODO: 列印API其他要求參數
    "YEAR": "11306",
    "FLAG": "1",
    "ALL": "1",
    "PAGE": "1"
  }

  const createHandleClick = usePrintHandler(initSearchData, progApi, token, setShowPrintModal); // 自定義Hook 用於列印事件按鈕

  const initFilterConditions = { // 搜尋條件初始值
    PASS_NO: '',
    PASS_NA: '',
  }

  const methods = useForm({
    defaultValues: {
      searchData: initFilterConditions, // 搜尋時輸入的條件
      editRow: {}, //當前操作的M檔值
      masterData: [], // 初始化時默認空數組
      detailsData: [],
      detailData: [],
      tabDetail2: [], // tab 2 的資料
    },
  });
  const { control, handleSubmit, reset, watch, formState: {isDirty}, setValue } = methods;

  //  const { fields, append, remove } = useFieldArray({
  const detailsDataHook = useFieldArray({
    control,
    name: 'detailsData',
  });

  const detailDataHook = useFieldArray({
    control,
    name: 'detailData',
  });

  const tabDetailHook2 = useFieldArray({
    control,
    name: "tabDetail2", // Tab 2
  });

  //#region 取初始化資料
  const fetchSearchData = useCallback(async () => {
    try{
      const data = {
        "pageSize": "150",
        "currentPage": 1,
        "sortFields": [],
        "sortDirections": [],
        "reportKind": 0,
        "COMM_NO": "",
        "COMM_NA": null,
        "SYS_ID": null,
        "prog_No": "",
        "prog_Id": "",
        "i18n": "zh-tw"
      }
      const searchData = await fetchData(`${progApi}/Search`, 'POST', data )
      setSearchData(searchData);

      let oldData = searchData.masterData.map(item => {
        return {...item, isChecked: false}
      })


      setTempValue(newData); //設定M檔資料
      methods.setValue('masterData', newData);
    }
    catch(err){
      console.log(err)
      swalErrorMsg()
    }
  }, [methods]);

  const mockDropDownData = [ // 假資料: 如果API壞掉時的下拉選單預設值
    {
      "KEY": "error",
      "DESC": "API獲取異常，請檢查"
    },
    {
      "KEY": "noData",
      "DESC": "查無資料"
    },
  ]
  // 取下拉資料
  const fetchInitData = async () => {
    try {
      const initData = await fetchData(`${progApi}/Init`, 'GET')

      setInitData(initData)
      let dropDownValue = initData.opData['COMSYS_ID'];
      setDropDownValue((!dropDownValue || dropDownValue.length === 0) ? mockDropDownData : dropDownValue)
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };
  useEffect(() => {
    fetchInitData();
    fetchSearchData();
  }, [methods, fetchSearchData]);
  // #endregion

  //#endregion

  useEffect(() => {
    const userClickedRow = `tabDetail2[${selectedRowId}]`;
    const currentValue = methods.watch(userClickedRow);
    if (currentValue !== methods.getValues(userClickedRow)) {
      setValue(userClickedRow, currentValue);
    }
  }, [methods, selectedRowId, setValue]);

  //#region row雙點擊事件

  /* row雙點擊事件 */
  const onDoubleClick = async (rowData) => {
    console.log('rowData>>',rowData);
    setSelectedRowId(rowData.ROWSEQ_O)

    const combineData = {
      "searchData": initData.searchData,
      "prog_No": "",
      "prog_Id": "",
      "userId": "",
      "type": "",
      "masterRow": {
        "oldRow": rowData,
        "newRow": null
      },
      "masterRows": [],
      "details": []
    }
    setChangePage(true)
    setIsEdit(true)

    methods.setValue('editRow', rowData)
    console.log('PASS_NO', methods.getValues('editRow.PASS_NO'));
    try{
      /**取原明細資料 */
      const detailsData = await fetchData(`${progApi}/Detail`, 'POST', combineData)
      console.log('detailsData', detailsData)
      const detailsDataWithCheck = [];
      for(let i = 0; i < detailsData.length; i++){
        detailsDataWithCheck.push(detailsData[i].map(item => ({
          ...item,
          isChecked: false,
        })));
      }
      console.log('detailsDataWithCheck', detailsDataWithCheck)
      const detailDataWithCheck = detailsData[0].map(item => ({
        ...item,
        isChecked: false,
      }));
      console.log('detailDataWithCheck', detailDataWithCheck)
      // Table 重新渲染
      setDetailsData(detailsDataWithCheck)
      setDetailData(detailDataWithCheck)
      setDetailData2(detailDataWithCheck)
      setOldDetailValue(detailDataWithCheck)

      // 渲染畫面資料
      methods.reset({
        masterData: oldRowData,
        detailsData: detailsDataWithCheck,
        detailData: detailDataWithCheck,
        tabDetail2: detailDataWithCheck,
      })

    }catch(err){
      console.log(err)
      swalErrorMsg()
    }
  }
  //#endregion

  //#region Public function

  /* 全域搜尋 */
  // const filteredData = globalFilter(searchData?.masterData, "");

  /* reset Value */
  const clearValue = () => {
    methods.setValue('detail', []);

    //setnewRowData({})
    // setnewRowData(initnewRowDataValue)
    //setTempDetailValue([])
    //setOldDetailValue([])
  }

  let hasValue = !isEmptyObject(methods.formState.dirtyFields)

  /* 監聽detail是否有修改 */
  useEffect(() => {
    // console.log('dirtyFields', methods.formState.dirtyFields)
    // console.log('useEffect setNotification')

    if(hasValue && isDirty){
      setNotification(true);
    }else{
      setNotification(false);
    }
  }, [hasValue, isDirty, reset]);
  //#endregion

  /* row點擊事件 */
  // const onClick = (rowData) => {
    //     console.log('rowData>>',rowData);
  //     console.log('rowData ID>>',rowData.id);
  // }

  /* M檔新增按鈕*/
  const addNewData = () => {
    setChangePage(true);

setIsAddMData(true);
    reset({
      // COMM_NO: '',
      // COMM_NA: '',
      // ...initnewRowDataValue,
      masterData: oldRowData,
      detailsData: initData.details, // 初始化時默認空數組
      detailData: [], // 初始化時默認空數組
      // detailData: [{ CODE_NO: '', CODE_TXT: '', MEMO: '', PARA_CHR1: '', PARA_CHR2: '' }], // 初始化時默認空數組
      tabDetail2: [],
      // tabDetail2: [{ CODE_NO: '', CODE_TXT: '', MEMO: '', PARA_CHR1: '', PARA_CHR2: '' }],
    })
  }

  /* M檔刪除按鈕 並呼叫deleteData API 當前res異常，可正常刪除，但這支API的res會顯示錯誤 */
  const onMultiDelete = async (rowData) => {
    const selectedRows = filterBeCheckedData(rowData.masterData, oldRowData);

    if (selectedRows.length === 0) {
      Swal.fire({
        title: "未選取任何資料",
        icon: "warning",
        timer: 2500,
        confirmButtonText: "確定",
        confirmButtonColor: '#3b82f6',
      });
      return;
    }

    // buildCombineData參考參數：(data, initData, actionType, newRowData, newDetailData, selectedRows)
    const combinedData = buildCombineData([], [], 'Del', [], [], selectedRows);

    try {
      dispatch(setLoading(true));
      const deleteData = await fetchData(`${progApi}/Delete`, 'POST', combinedData);
      deleteData && swalSuccessMsg();
      fetchSearchData();

    } catch (err) {
      console.error(err);
      swalFailedMsg();

    } finally {
      dispatch(setLoading(false));
    }
  };

  /* M檔案搜尋按鈕，觸發彈窗 */
  const openModal = () => {
    setShowModal(true);
  };

  /**M檔列印按鈕*/
  // ? 列印功能-等待API完成
  /**  printType: { PREVIEW: 0, PDF: 1, XLS: 2, ODS: 3, DOC: 4, ODT: 5 }, */
  const printEvent = createHandleClick(handleSubmit);

  /* M檔測試按鈕 */
  const newRowDataTest = () => {
    console.log(methods)
    console.log('Data', methods.getValues());
    // console.log('masterData', methods.getValues("masterData"));
    // console.log('newRowData', newRowData);
    // console.log('detailData', methods.getValues("detailsData"));
    // console.log('selectedRow', selectedRow)
    // const [selectedItem] = selectedRow;
    // console.log('selectedItem', selectedItem)
  }

  //#region edit Page function

  /* 返回按鈕 */
  const goBack = (data = null) => {
    setChangePage(false);
    setIsEdit(false);
    clearValue();
    setNotification(false);
    setIsAddMData(false);
    //如果需要重置表單數據/重置isDirty，則傳入data參數
    if (data) {
      reset(data);

    }else{
      reset({
        masterData: oldRowData,
        detailsData: [], // 初始化時默認空數組
        detailData: [], // 初始化時默認空數組
        tabDetail2: [],
      })
    }

    setCurrentPage(1); // 重置頁碼
  }
  //#region 儲存資料
  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    console.log('onSave 資料:', data);
    const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
    const combineData = buildCombineData(data, initData, 'Edit', newRowData, newDetailData,); // 新增也用'Edit'
    try {
      dispatch(setLoading(true));
      const insertData = await fetchData(`${progApi}/Insert`, 'POST', combineData);
      insertData && swalSuccessMsg();
      goBack();
      fetchSearchData();
    } catch (err) {
      console.log(err);
      swalFailedMsg();
    }
    finally {
      dispatch(setLoading(false));
    }

  };
  //#endregion

  //#region 修改資料
  /* 修改資料 並呼叫edit API */
  const onEdit = async (data) => {
    console.log('onEdit data', data)
    const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
    const combineData = buildCombineData(data, initData, 'Edit', newRowData, newDetailData);

    try {
      dispatch(setLoading(true));
      const editData = await fetchData(`${progApi}/Edit`, 'POST', combineData);
      editData && swalSuccessMsg();
      goBack(data); // 返回上一頁
      fetchSearchData(); // 重新取數據

    } catch (err) {
      console.log(err);
      swalFailedMsg();

    } finally {
      dispatch(setLoading(false));
    }
  };
  //#endregion

  /* M檔還原按鈕*/
  const onReset = () => {
    //重設資料
    reset({
      masterData: oldRowData,
      detailData: detailData,
      tabDetail2: detailData2,
    })
  }

  /* 顯示 上、下一筆 最前、最後筆資料 */
  const goFunction = async(where) => {
    const currentRowIndex = selectedRowId
    const rowIndex = getDataIndex(currentRowIndex, oldRowData.length, where)
    const { newData, newCOMM_NO, newCOMM_NA } = getNewData(rowIndex, oldRowData)
    console.log('newData', newData)
    // setnewRowData({
    //     COMM_NO: newCOMM_NO,
    //     COMM_NA: newCOMM_NA,
    // })
    setnewRowData(newData)
    const combineData = buildCombineData(newData, initData, 'Search') // 後三個參數可省略

    try{
      const detailData = await fetchData(`${progApi}/Detail`, 'POST', combineData)

      methods.reset({
        // PASS_NO: newPASS_NO,
        // COMM_NA: newCOMM_NA,
        masterData: oldRowData,
        detailsData: detailData,
        detailData: detailData[0],
        tabDetail2: detailData[1] //無api暫時先用一樣ㄉ資料
      });

      setSelectedRowId((rowIndex === -1) ? oldRowData.length - 1 : rowIndex)
      setDetailData(detailData[0])
      setDetailData2(detailData[0])
      setOldDetailValue(detailData[0])
      setCurrentPage(1) // 重新設定分頁器的頁碼

    }catch(err){
      console.log(err)
    }
  }
  //#endregion

  //#region 明細新增
  const onAddNewDetail = () => {
    const tableData = methods.getValues().detailData;
    console.log('tableData', tableData)
    // detailDataHook.append({ CODE_NO: '', CODE_TXT: '', PARA_CHR1: '', PARA_CHR2: '', MEMO: '' , ROWSEQ_O: tableData.length || 0 })
    // tabDetailHook2.append({ CODE_NO: '', CODE_TXT: '', PARA_CHR1: '', PARA_CHR2: '', MEMO: '' , ROWSEQ_O: tableData.length || 0 })
  }
  //#endregion

  //#region 明細刪除
  /* 刪除M檔table多行資料 */
  const onDeleteMultiDetail = (data) => {
    console.log('data', data.detailData)

    const tableData = methods.getValues().detailData;
    const updatedData = tableData.filter(item => !item.isChecked);
    methods.setValue("detailData", updatedData);

    // Step 5: 確認 tableData 已更新
    console.log("getValues", methods.getValues().detailData);
  };
  //#endregion

  /* detail測試按鈕 */
  const detailTest = (data) => {
    console.log(data)
    const RHFData = methods.watch()
    console.log('data', RHFData)
    // console.log(methods)
    // console.log('dirtyFields', methods.formState.dirtyFields.detailData)
    // console.log(methods.getValues())
    console.log('selectedRowId', selectedRowId)
  }

  /* 刪除M檔table單行資料 */
  const onDelete = (rowData, rowIndex, event) => {
    event.stopPropagation();
    event.preventDefault();
    onMultiDelete(rowData)
  }

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
    <Button leftIcon={faPlus} label="新增" className=" " onClick={addNewData} />
    <Button leftIcon={faTrashCan} label="刪除" className=" " onClick={handleSubmit((data)=>onMultiDelete(data))}/>
    <Button leftIcon={faMagnifyingGlass} label="搜尋" className=" " onClick={openModal} />
    <Button leftIcon={faFileCsv} label="列印" className=" " onClick={() => setShowPrintModal(true)}/>
    </div>
  )
  const centerTemplate = (
    <div className="flex gap-2">
    <Button leftIcon={faCode} label="測試" onClick={newRowDataTest} />
    </div>
  )
  //#endregion

  return (
    <FormProvider {...methods} >
    <div className="relative flex justify-end">
    <div className=" absolute top-0 w-full">
    <MainPage toolbar={<Toolbar title={title} start={startTemplate} center={centerTemplate} />}>
    {!changePage && searchData?.masterData && oldRowData &&
      <div className='overflow-y-auto'>

      <Table
      name="masterData"
      columns={masterColumns}
      data={oldRowData}
      //setData={setoldRowData}
      setNotification={setNotification}
      handleDoubleClick={onDoubleClick}
      handleDelete={onDelete}
      setValue={methods.setValue}
      methods={methods}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      />

      </div>
    }
    </MainPage>
    </div>
    {changePage &&
      <div className=" absolute top-0 w-full ">
      <MainPage toolbar={
            renderToolbar({title, isEdit, isDelete: true, isFirst, isLast, goBack, goFunction, notification, handleSubmit, onReset, onSave, onEdit, onDelete,})
          }
      >
      <div className="w-full flex justify-evenly gap-2">
      {/**帳號 */}
      <div className="flex">
      <Label
      id="PASS_NO"
      label="帳號"
      value={methods.getValues('editRow.PASS_NO')}
      text="內容不可空白"
      className="justify-end col-span-2 px-2"
      required={true}
      >
      <Controller
      name={`editRow.PASS_NO`}
      control={control}
      render={({ field }) => (
        <Input
        id="PASS_NO"
        field={field}
        type="text"
        className="col-span-4"
        placeholder="PASS_NO"
        value={newRowData.PASS_NO || ''}
        setValue={setValue}
        />
      )}
      />
      </Label>
      </div>
      {/**密碼 */}
      <div className="flex">
      <Label
      id="PASS_WD"
      label="密碼"
      value={methods.getValues('editRow.PASS_WD')}
      text="內容不可空白"
      className="justify-end col-span-2 px-2"
      required={true}
      >
      <Controller
      name={`editRow.PASS_WD`}
      control={control}
      render={({ field }) => (
        <Input
        id="PASS_WD"
        field={field}
        type="text"
        className="col-span-4"
        placeholder="PASS_WD"
        value={newRowData.PASS_WD || ''}
        setValue={setValue}
        />
      )}
      />
      </Label>
      </div>
      </div>

      <div className="w-full flex justify-evenly gap-2 my-6">
      {/**名稱 */}
      <div className="flex">
      <Label
      id="PASS_NA"
      label="名稱"
      value={methods.getValues('editRow.PASS_NA')}
      text="內容不可空白"
      className="justify-end col-span-2 px-2"
      required={true}
      >
      <Controller
      name={`editRow.PASS_NA`}
      control={control}
      render={({ field }) => (
        <Input
        id="PASS_NA"
        field={field}
        type="text"
        className="col-span-4"
        placeholder="PASS_NA"
        value={newRowData.PASS_NA || ''}
        setValue={setValue}
        />
      )}
      />
      </Label>
      </div>
      {/**英文名稱 */}
      <div className="flex">
      <Label
      id="PASS_ENG"
      label="英文名稱"
      value={methods.getValues('editRow.PASS_ENG')}
      text="內容不可空白"
      className="justify-end col-span-2 px-2"
      required={false}
      >
      <Controller
      name={`editRow.PASS_ENG`}
      control={control}
      render={({ field }) => (
        <Input
        id="PASS_ENG"
        field={field}
        type="text"
        className="col-span-4"
        placeholder="英文名稱"
        value={newRowData.PASS_ENG || ''}
        setValue={setValue}
        />
      )}
      />

      </Label>
      </div>
      </div>
      <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
      <div className="flex gap-2">
      <Button leftIcon={faPlus} label="新增" className="" onClick={onAddNewDetail}/>
      <Button leftIcon={faMinus} label="刪除" className="" onClick={handleSubmit((data)=>onDeleteMultiDetail(data))}/>
      <Button leftIcon={faCode} label="測試" className="" onClick={handleSubmit((data)=>detailTest(data))}/>
      </div>
      <div className='h-[50vh] overflow-y-auto'>
      <Tab>
      <TabContent title="Tab 1">
      <Table
      name="detailData"
      columns={detailColumns}
      data={tempDetailValue}
      //setData={setTempDetailValue}
      dropDownValue={dropDownValue}
      setNotification={setNotification}
      methods={methods}
      fields={detailDataHook.fields}
      remove={detailDataHook.remove}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      />

      </TabContent>
      <TabContent title="Tab 2">
      <Table
      name="tabDetail2"
      columns={detailColumns}
      data={tempDetailValue}
      //setData={setTempDetailValue}
      dropDownValue={dropDownValue}
      setNotification={setNotification}
      methods={methods}
      fields={tabDetailHook2.fields}
      remove={tabDetailHook2.remove}
      currentPage={0}
      transformMode={true}
      showPagination={false}
      selectedRowId={selectedRowId}
      setSelectedRowId={setSelectedRowId}
      />
      <div className="w-full grid grid-cols-6 gap-2 gap-x-20 my-8">
      <div className="col-start-2 col-end-4 flex">
      <Label
      id="CODE_NO"
      label="代碼NO"
      value={detailData2[selectedRowId]?.CODE_NO}
      className="justify-end col-span-2 px-2 "
      >
      <Controller
      name={`tabDetail2[${selectedRowId}].CODE_NO`}
      control={control}
      render={({ field }) => (
        <Input
        id="CODE_NO"
        field={field}
        type="text"
        className="col-span-4"
        placeholder="CODE_NO"
        value={field.value || ''}
        setValue={setValue}
        />
      )}
      />
      </Label>
      </div>
      <div className="col-start-4 col-end-6 flex">
      <Label
      id="CODE_TXT"
      label="代碼名稱"
      value={detailData2[selectedRowId]?.CODE_TXT}
      className="justify-end col-span-2 px-2"
      >
      <Controller
      name={`tabDetail2[${selectedRowId}].CODE_TXT`}
      control={control}
      render={({ field }) => (
        <Input
        id="CODE_TXT"
        type="text"
        className="col-span-4"
        placeholder="CODE_TXT"
        field={field}
        value={field.value || ''}
        setValue={setValue}
        />
      )}
      />

      </Label>
      </div>
      <div className="col-start-2 col-end-4 flex">
      <Label
      id="PARA_CHR1"
      label="PARA_CHR1"
      value={detailData2[selectedRowId]?.PARA_CHR1}
      className="justify-end col-span-2 px-2"
      >
      <Controller
      name={`tabDetail2[${selectedRowId}].PARA_CHR1`}
      control={control}
      render={({ field }) => (
        <Input
        id="PARA_CHR1"
        type="text"
        className="col-span-4"
        placeholder="PARA_CHR1"
        field={field}
        value={field.value || ""}
        setValue={setValue}
        />
      )}
      />

      </Label>
      </div>
      <div className="col-start-4 col-end-6 flex">
      <Label
      id="PARA_CHR2"
      label="PARA_CHR2"
      value={detailData2[selectedRowId]?.PARA_CHR2}
      className="justify-end col-span-2 px-2"
      >
      <Controller
      name={`tabDetail2[${selectedRowId}].PARA_CHR2`}
      control={control}
      render={({ field }) => (
        <Input
        id="PARA_CHR2"
        type="text"
        className="col-span-4"
        placeholder="COMM_NA"
        field={field}
        value={field.value || ''}
        setValue={setValue}
        />
      )}
      />

      </Label>
      </div>
      <div className="col-start-2 col-end-6 flex">
      <Label
      id="MEMO"
      label="備註"
      value={detailData2[selectedRowId]?.MEMO}
      className="justify-end col-span-2 px-2"
      >
      <Controller
      name={`tabDetail2[${selectedRowId}].MEMO`}
      control={control}
      render={({ field }) => (
        <Input
        id="MEMO"
        type="text"
        className="col-span-4"
        placeholder="MEMO"
        field={field}
        value={field.value || ''}
        setValue={setValue}
        />
      )}
      />

      </Label>
      </div>
      </div>
      </TabContent>
      </Tab>
      </div>
      </div>
      </MainPage>
      </div>
    }
    <Search
   Search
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
    <Label
    label={'COMM_NO'}
    className=" col-span-2 px-2"
    value='COMM_NO'
    >
    <Controller
    name={`COMM_NO`}
    control={control}
    render={({ field }) => (
      <Input
      type="text"
      className="col-span-4"
      placeholder=""
      field={field}
      value={field.value}
      />
    )}
    />
    </Label>
    </div>
    <div className="flex py-3">
    <Label
    label={'COMM_NA'}
    className=" col-span-2 px-2"
    value='COMM_NA'
    >
    <Controller
    name={`COMM_NA`}
    control={control}
    render={({ field }) => (
      <Input
      type="text"
      className="col-span-4"
      placeholder=""
      field={field}
      value={field.value}
      />
    )}
    />
    </Label>
    </div>
    </div>
    </Search>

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
    </div>
    </FormProvider>
  )
}
export default SYSPAS010
