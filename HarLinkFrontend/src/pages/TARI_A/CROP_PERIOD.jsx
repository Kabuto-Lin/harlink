import { useEffect, useState, useCallback } from "react"
import { globalFilter,isEmptyObject, filterBeCheckedData, buildCombineData , buildDetailData, getDataIndex, getNewData} from "../../CustomHook/func"
import { fetchData } from "../../CustomHook/api"
import {swalErrorMsg, swalFailedMsg, swalSuccessMsg} from "../../CustomHook/alert"
import { faCode, faPlus, faMinus, faTrashCan, faFileCsv, faMagnifyingGlass, } from '@fortawesome/free-solid-svg-icons'
import { useForm, FormProvider, useFieldArray, Controller } from "react-hook-form" ;
import MainPage from "../../common/MainPage"
import Toolbar from "../../common/Toolbar"
import Button from "../../components/Button"
import Table from "../../components/Table"
import Input from "../../components/Input"
import Dropdown from '../../components/Dropdown';
//import Label from "../../common/Label"
import Search from "../../common/Search"
import Modal from "../../components/Modal"
import Swal from "sweetalert2"
import {Tab, TabContent} from "../../components/Tab" ;
import {renderPrintButtons, usePrintHandler} from "../../common/PrintButtonConfig";
import {renderToolbar} from "../../common/ToolbarButtons";
import { useDispatch } from "react-redux"
import { setLoading } from "../../store"

const CROP_PERIOD  = () => {
 const initMDataValue = {
  COMM_NO: '',
  COMM_NA: '',
  CROP_ID: '',
 }
 const masterColumns = [
  /**主檔列表 */
  { header:"checkbox", template:"checkbox" },
  { header: '作物名稱', field: 'CROP_NAME', width:'w-[200px]' },
]



const token = localStorage.getItem("token")
const progApi = "apiCROP_PERIOD"
const title = '作物期作設定';
 const [initData, setInitData] = useState(); // API拿回的initData
 const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
 const [detailData, setDetailData] = useState([])  // D檔拿來渲染畫面的data
 const [detailData2, setDetailData2] = useState([])  // D檔拿來渲染畫面的data  給 Tab 2 用
 const [tempValue, setTempValue] = useState([]) // API拿回的，所有M檔資料
 const [oldDetailValue, setOldDetailValue] = useState([])//old detailData
 const [tempDetailValue, setTempDetailValue] = useState([]) // 儲存前detail資料，傳進Table當作一個暫存資料的變數
 const [dropDownValue, setDropDownValue] = useState([]) //dropDown資料
 const [opData, setopData] = useState({}); //dropDown資料
 const [notification, setNotification] = useState(false) //儲存狀態提示
 const [changePage, setChangePage] = useState(false) //跳轉頁面
 const [isEdit, setIsEdit] = useState(false)//0
 const selectedRow = tempValue?.filter(item=>item.isChecked) //選取的row
 const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
 const [showPrintModal, setShowPrintModal] = useState(false); //是否顯示列印彈窗
 const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁
 const dispatch = useDispatch() // redux
 const [selectedRowId, setSelectedRowId] = useState(0); // Table內選中的Row
 const isFirst = (selectedRowId === 0) ; // 判斷是否為第一筆資料，禁用上一筆、第一筆按鈕
 const isLast =  (selectedRowId === tempValue.length - 1) || tempValue.length === 0; // 判斷是否為最後一筆資料或無資料，禁用下一筆、最後一筆按鈕
 const [isAddMData, setIsAddMData] = useState(false) // 判斷是否為新增M檔

/**明細檔列表 */
const detailColumns = [
  { header: "checkbox", template: "checkbox",width:'min-w-[150px]' },
  { header: '功能', template:"actions",width:'min-w-[150px]' },
  { header: '期作代碼', field: 'PERIOD_ID',template:"input", width:'min-w-[80px]',maxLength:10,disabled:isEdit ,condition:'noEditButInsertField',required:true},//isEdit
  { header: '期作名稱', field: 'PERIOD_NAME',template:"input", width:'min-w-[100px]',maxLength:20 ,required:true},
  { header: '排序', field: 'SORT',template:"input", width:'min-w-[100px]' ,maxLength:5 },
  { header: '顯示否', field: 'DISPLAY_YN',template:"checkbox_YN", width:'min-w-[100px]'  },
]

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
    "PAGE": "1",
    "CROP_ID": ""
  }

 const createHandleClick = usePrintHandler(initSearchData, progApi, token, setShowPrintModal); // 自定義Hook 用於列印事件按鈕

 const initFilterConditions = { // 搜尋條件初始值
  CROP_ID: '2',

 } 
  
 const methods = useForm({
   defaultValues: {
    searchData: initFilterConditions, // 搜尋時輸入的條件
    editRow:  // 使用者輸入/改動的M檔資料
        { 
          COMM_NO: '',
          COMM_NA: '',
        },
      masterData: [], // API拿回的M檔資料
      detailData: [], // 明細資料
      tabDetail2: [], // tab 2 的明細資料
   },
 });
 const { control, handleSubmit, reset, watch, formState: {isDirty}, setValue } = methods;

//  const { fields, append, remove } = useFieldArray();
 const detailDataHook = useFieldArray({
   control,
   name: 'detailData',
 });

 const tabDetailHook2 = useFieldArray({
  control,
  name: "tabDetail2", // Tab 2
});

//#region 打API取初始化資料

  // 取M檔的資料 (masterData)
  const fetchSearchData = useCallback(async () => {
    try {
    const data = {
      "pageSize": "150",
      "currentPage": 1,
      "sortFields": [],
      "sortDirections": [],
      "reportKind": 0,
      "COMM_NO": "",
      "COMM_NA": "null",
      "SYS_ID": null,
      "prog_No": "",
      "prog_Id": "",
      "i18n": "zh-tw",
    }
    
    const searchData = await fetchData(`${progApi}/Search`, 'POST', data )
    
    setSearchData(searchData)

    let newData = searchData.masterData.map(item => {
      return {...item, isChecked: false}
    })
    
    setTempValue(newData) //設定M檔資料
    methods.setValue('masterData', newData)

    } catch (err) {
    console.log(err.message);
    swalErrorMsg()
    }
  }, [methods]);

  useEffect(() => {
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

  // 取dropDown data
  const fetchInitData = async () => {
    try {
    const initData = await fetchData(`${progApi}/Init`, 'GET')
    setInitData(initData)
    let dropDownValue4 = initData.opData['COMSYS_ID'];
    let dropDownValue2 = initData.opData['CROP_ID_DL'];
      let dropDownValue3 = initData.opData['CROP_ID_QL'];

      setopData(initData.opData);
      let dropDownValue = initData.opData['CROP_ID_DL'];

    setDropDownValue((!dropDownValue2 || dropDownValue2.length === 0) ? mockDropDownData : dropDownValue2)

    } catch (err) {
    console.log(err.message);
    swalErrorMsg();
    }
  };

    fetchInitData();
    fetchSearchData();
  }, [methods, fetchSearchData]);

  useEffect(() => {
    const userClickedRow =`tabDetail2[${selectedRowId}]` ;
    setValue(userClickedRow, methods.watch(userClickedRow))
  }, [methods, selectedRowId, setValue]);

 /* row雙點擊事件 打API取MD 的 "Data */
 // TODO: rowData可以複製傳進表格當作新資料編輯後再POST出去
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

  try{
    const detailData = await fetchData(`${progApi}/Detail`, 'POST', combineData)
console.log('detailData', detailData)
    const detailDataWithCheck = detailData[0].map(item => ({
      ...item,
      isChecked: false,
    }));

    // Table 重新渲染
    setDetailData(detailDataWithCheck)
    setDetailData2(detailDataWithCheck)
    setOldDetailValue(detailDataWithCheck)

    const neweditRow = structuredClone(rowData)

    // 渲染畫面資料
    methods.reset({
      // editRow: {
      //   COMM_NO: rowData.COMM_NO,
      //   COMM_NA: rowData.COMM_NA,
      // },
      editRow: neweditRow,
      //editRow: structuredClone(rowData),
      masterData: tempValue,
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
 const filteredData = globalFilter(searchData?.masterData, "");

 /* reset Value */
 const clearValue = () => {
  // setMData(initMDataValue)
  setTempDetailValue([])
  setOldDetailValue([])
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
 const onRowClick = (rowData) => {
  // console.log('rowData>>',rowData);
  setSelectedRowId(rowData.ROWSEQ_O)
 }

 /* M檔新增按鈕*/
 const addNewData = () => {
  setChangePage(true);
//M檔預設值

setIsAddMData(true);
  reset({
    ...initMDataValue,
    editRow:{ 
      CROP_ID: '',//新增後初始值
    },
    masterData: tempValue,
    detailData: [], // 初始化時默認空數組
    tabDetail2: [],
  })
 }

 /* M檔刪除按鈕 並呼叫deleteData API 當前res異常，可正常刪除，但這支API的res會顯示錯誤 */
  const onMultiDelete = async (rowData) => {
    const selectedRows = filterBeCheckedData(rowData.masterData, tempValue);

    if (selectedRows.length === 0) {
      Swal.fire({
        title: "未選取任何資料",
        icon: "warning",
        timer: 2500,
        confirmButtonText: "確定",
        confirmButtonColor: '#3b82f6',
      });
      return;
    }else{
      Swal.fire({
        title: "確認刪除資料?",
        icon: "warning",
        showDenyButton: true,
        denyButtonText: `取消`,
        denyButtonColor: "gray",
        confirmButtonText: "確定",
        confirmButtonColor: "#3b82f6",
      }).then(async (result) => {
        if (result.isDenied) {
            return
        } else if (result.isConfirmed) {
            // buildCombineData參考參數：(data, initData, actionType, oldDataRowID, newDetailData, selectedRows)
            const combinedData = buildCombineData([], [], 'Del', "", [], selectedRows);

            try {
              dispatch(setLoading(true));  
              const deleteData = await fetchData(`${progApi}/Delete`, 'POST', combinedData);
              deleteData && swalSuccessMsg();    
              fetchSearchData();

            } catch (err) {
              console.error(err);
              swalFailedMsg(err);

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
 // ? 列印功能-等待API完成
/**  printType: { PREVIEW: 0, PDF: 1, XLS: 2, ODS: 3, DOC: 4, ODT: 5 }, */
 const printEvent = createHandleClick(handleSubmit);

 /* M檔測試按鈕 */
 const mDataTest = () => {
  console.log(methods)
  console.log('Data', methods.getValues());
  // console.log('masterData', methods.getValues("masterData"));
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
        ...initMDataValue,
        masterData: tempValue,
        detailData: [], // 初始化時默認空數組
        tabDetail2: [],  
      }) 
    }

    setCurrentPage(1); // 重置頁碼
  }
     
 /* 儲存資料 並呼叫insert API */
 const onSave = async (data) => {
    console.log('onSave 資料:', data);
    const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData,); // 新增也用'Edit'
    try {
      
      dispatch(setLoading(true));
      const insertData = await fetchData(`${progApi}/Insert`, 'POST',  combineData);
      insertData && swalSuccessMsg();
      goBack();
      fetchSearchData();
    } catch (err) {
      

      console.log(err);
      swalFailedMsg(err); 
    }
    finally {
      dispatch(setLoading(false));  
    }

  };

 /* 修改資料 並呼叫edit API */
 const onEdit = async (data) => {
  console.log('onEdit data', data)
  const newDetailData = buildDetailData(data, initData, oldDetailValue, true);
  const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);

  try {
    dispatch(setLoading(true));
    const editData = await fetchData(`${progApi}/Edit`, 'POST', combineData);
    editData && swalSuccessMsg(); 
    goBack(data); // 返回上一頁
    fetchSearchData(); // 重新取數據

  } catch (err) {
    console.log(err);
    swalFailedMsg(err); 

  } finally {
    dispatch(setLoading(false));  
  }
};

  /* M檔還原按鈕*/
  const onReset = () => {
    if(isAddMData)  {
      reset({
        ...initMDataValue,
        masterData: tempValue,
        editRow:{ 
          COMM_NO: '',
          COMM_NA: '',
        },
        detailData: [], // 初始化時默認空數組
        tabDetail2: [],
      })
   }else{
      //重設資料
      reset({ 
        ...methods.getValues(), // 保留原先的值 
        masterData: tempValue,
        editRow: tempValue[selectedRowId],
        detailData: detailData,
        tabDetail2: detailData2,
      })
   }
  }
 
 /* 顯示 上、下一筆 最前、最後筆資料 */
 const goFunction = async(where) => {
  const currentRowIndex = selectedRowId
  const rowIndex = getDataIndex(currentRowIndex, tempValue.length, where)
  const newData = getNewData(rowIndex, tempValue)
  console.log('newData', newData)

  const combineData = buildCombineData(newData, initData, 'Search') // 後三個參數可省略

  try{
    const detailData = await fetchData(`${progApi}/Detail`, 'POST', combineData)
    console.log('detailData', detailData)

    methods.reset({
      // editRow: {
      //   COMM_NO: newCOMM_NO,
      //   COMM_NA: newCOMM_NA,
      // },
      editRow: newData,
      //editRow: newData,
      masterData: tempValue,
      detailData: detailData[0],
      tabDetail2: detailData[0] //無api暫時先用一樣ㄉ資料
    });

    setSelectedRowId((rowIndex === -1) ? tempValue.length - 1 : rowIndex)
    setDetailData(detailData[0])
    setDetailData2(detailData[0])
    setOldDetailValue(detailData[0])
    setCurrentPage(1) // 重新設定分頁器的頁碼

  }catch(err){
    console.log(err)
  }
 }
//#endregion

  /* 刪除M檔table單行資料 */
  const onDelete = (rowData, rowIndex, event) => {
    event.stopPropagation();
    event.preventDefault(); 
    onMultiDelete(rowData)
  }

//#region detail Page function
    /* 新增new detail data */
  const onAddNewDetail = (tableData, append) => {

    // 取得最後一個具有 ROWSEQ_O 屬性的項目的 index
    const lastIndex = tableData.reduceRight((lastIdx, item, idx) => {
      if (typeof item.ROWSEQ_O === 'number' && !isNaN(item.ROWSEQ_O)) {
        return lastIdx === -1 ? idx : lastIdx;
      }
      return lastIdx;
    }, -1);

    // 如果找到了有效的 ROWSEQ_O，則使用它來計算新的 ROWSEQ_O
    const maxRowSeq = lastIndex !== -1 ? tableData[lastIndex].ROWSEQ_O : -1;

    append({ CROP_ID:methods.getValues().editRow.CROP_ID,DISPLAY_YN:'Y',SORT:'', CODE_NO: maxRowSeq +1, CODE_TXT: '', PARA_CHR1: '', PARA_CHR2: '', MEMO: '' , isChecked: false, ROWSEQ_O: maxRowSeq +1 || 0 })
  }
 //#endregion 


  //#region Toolbar template
 const startTemplate = (
  <div className="flex gap-2">
   {/* <Button leftIcon={faPlus} label="新增" className=" " onClick={addNewData} /> */}
   {/* <Button leftIcon={faTrashCan} label="刪除" className=" " onClick={handleSubmit((data)=>onMultiDelete(data))}/> */}
   <Button leftIcon={faMagnifyingGlass} label="查詢" className=" " onClick={openModal} />
   {/* <Button leftIcon={faFileCsv} label="列印" className=" " onClick={() => setShowPrintModal(true)}/> */}
  </div>
 )
 const centerTemplate = (
  <div className="flex gap-2">
   <Button leftIcon={faCode} label="測試" onClick={mDataTest} />
  </div>
 )
 //#endregion 
 const CHG_DL = (id) => {
  console.log(`Selected item with id ${id}`);
};

const CHG_CROP_ID_DL = (selectedId) => {
  // 根據選擇的 ID 過濾 NAME 的值
const selectedItem = opData['CROP_ID_DL'].find(item => item.KEY === selectedId);
if (selectedItem) {
  //setFilteredName(selectedItem.DESC);
  setValue('editRow.CROP_NAME', selectedItem.DESC); // 將過濾後的值存到 editRow.NAME
  console.log(`Selected editRow.CROP_NAME ${selectedItem.DESC}`);

}
};


 
 return (
  <FormProvider {...methods} >
    <div className="relative flex justify-end">
    <div className=" absolute top-0 w-full">
    <MainPage toolbar={<Toolbar title="作物期作設定" start={startTemplate}   />}>
      {!changePage && searchData?.masterData && tempValue &&
      <div className='overflow-y-auto'>

        <Table
          tableName="masterData"
          columns={masterColumns}
          data={tempValue}
          setData={setTempValue}
          setNotification={setNotification}
          handleDoubleClick={onDoubleClick}
          handleClick={onRowClick}
          handleDelete={onDelete}
          setValue={methods.setValue}
          methods={methods}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          selectedRowId={selectedRowId}
          isShowButtonPanel={false}
        />

      </div>
      }
    </MainPage>
    </div>
    {changePage &&
      <div className=" absolute top-0 w-full "> 
        <MainPage toolbar={
            renderToolbar({title, isEdit, isDelete: true, isFirst, isLast, goBack, goFunction, notification, handleSubmit, onSave, onEdit, })
          }
        >  {/**作物 */}
             <div className="w-full grid grid-cols-6 gap-2 gap-x-20 my-8">
             <div className="col-start-3 col-end-5 flex">
            <Label
              id="txtCROP_ID"
              label="作物ID"
              value={methods.getValues('editRow.CROP_ID')}
              text="內容不可空白"
              className="justify-end col-span-2 px-2"
              required={true}
            >
            <Controller
                name={`editRow.CROP_ID`}
                control={control}
                render={({ field }) => (
                  // <Input
                  // id="CROP_ID"
                  // field={field}
                  // type="text"
                  // className="col-span-4"
                  // placeholder="CROP_ID"
                  // value={field.value}
                  // />

                  <Dropdown
                  id='CROP_ID'
                  title='--請選擇--'
                  field={field}
                  data={opData['CROP_ID_DL']}
                  position='bottom-left'
                  onSelect={CHG_CROP_ID_DL}
                  className='w-full z-20'
                  disabled={isEdit}
                />


                )}
              />
            </Label>
            </div>

          </div>
          <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
            {/* <div className="flex gap-2">
              <Button leftIcon={faPlus} label="新增" className="" onClick={onAddNewDetail}/>
              <Button leftIcon={faMinus} label="刪除" className="" onClick={handleSubmit((data)=>onDeleteMultiDetail(data))}/>
              <Button leftIcon={faCode} label="D測試" className="" onClick={handleSubmit((data)=>detailTest(data))}/>
            </div> */}
            <div className='h-[50vh] overflow-y-auto'>
              <Tab>
                <TabContent title="Tab 1">
                  <Table
                    tableName="detailData"
                    columns={detailColumns}
                    // data={tempDetailValue}
                    // setData={setTempDetailValue}
                    data={methods.watch('detailData')}
                    setData={(newData) => methods.setValue('detailData', newData)}
                    dropDownValue={dropDownValue}
                    setNotification={setNotification}
                    methods={methods}
                    useFieldArrayMethods={detailDataHook} //React Hook Form useFieldArray methods
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    handleAddDetail={onAddNewDetail}
                  />
                </TabContent>

              </Tab>
            </div>
          </div>
        </MainPage>
      </div>
    }
    <Search 
      showModal={showModal} 
      setShowModal={setShowModal} 
      progApi={progApi}
      initFilterConditions={initFilterConditions}
      setTempValue={setTempValue}
      handleSubmit={handleSubmit}
      methods={methods}
    >    
      <div className="flex flex-col">
      <div className="flex py-3">
        <Label
        label={'作物品種'}
        className=" col-span-2 px-2"
        >
        <Controller
          name={`searchData.CROP_ID`}
          control={control}
          render={({ field }) => (
            // <Input
            //   type="text"
            //   className="col-span-4"
            //   placeholder=""
            //   field={field}
            //   value={field.value}
            // />
              <Dropdown
                  id='CROP_ID'
                  title='--請選擇--'
                  field={field}
                  data={opData['CROP_ID_QL']}
                  position='bottom-left py-2'
                  onSelect={CHG_DL}
                  className='w-3/6'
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
export default CROP_PERIOD