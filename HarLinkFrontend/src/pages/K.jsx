import { useEffect, useState } from 'react';
import MainPage from '../common/MainPage';
import Toolbar from '../common/Toolbar';
import Button from '../components/Button';
import Table from '../components/Table';
import { globalFilter } from '../CustomHook/func';
import Input from '../components/Input';
// import {
//   useDeleteDataMutation,
//   useDetailDataMutation,
//   useEditDataMutation,
//   useInsertDataMutation,
//   useSearchDataQuery,
// } from '../store/api/ksiSlice';
import useGetToken from '../CustomHook/useGetToken';
import {
  faCode,
  faPlus,
  faTrashCan,
  faFileCsv,
  faRotateLeft,
  faFloppyDisk,
  faCircleArrowLeft,
  faPenToSquare,
  faMagnifyingGlass,
  faBackwardStep,
  faChevronLeft,
  faChevronRight,
  faForwardStep,
} from '@fortawesome/free-solid-svg-icons';
//import Label from '../common/Label';
import Search from '../common/Search';
//import NewPagination from '../components/NewPagination';
import { getToken, fetchData } from '../CustomHook/api';

const K = () => {
  const initMDataValue = {
    COMM_NO: '',
    COMM_NA: '',
  };
  const initdetailValue = {
    PARA_CHR1: '',
    PARA_CHR2: '',
    CODE_TXT: '',
    CODE_NO: '',
    MEMO: '',
  };
  const masterColumns = [
    // { header:"checkbox", template:"checkbox" },
    // { header: '功能',template:"actions",width:'min-w-[50px]' },
    { header: 'NO', field: 'COMM_NO', width: 'w-[120px]' },
    { header: 'NA', field: 'COMM_NA', width: 'min-w-[180px]' },
    { header: '更新時間', field: 'UPD_DATE', width: 'min-w-[150px]' },
    { header: '建立時間', field: 'CRT_DATE', width: 'min-w-[150px]' },
  ];
  const detailColumns = [
    // { header: "checkbox", template: "checkbox" },
    { header: '功能', template: 'actions', width: 'min-w-[50px]' },
    { header: '代碼NO', field: 'CODE_NO', template: 'input', width: 'min-w-[150px]' },
    { header: '代碼名稱', field: 'CODE_TXT', template: 'input', width: 'min-w-[150px]' },
    { header: 'PARA_CHR1', field: 'PARA_CHR1', template: 'money', width: 'w-[150px]' },
    { header: 'PARA_CHR2', field: 'PARA_CHR2', template: 'dropDown', width: 'min-w-[150px]' },
    { header: '備註', field: 'MEMO', template: 'input', width: 'min-w-[200px]' },
  ];

  // const {token, removeToken, initData} = useGetToken() //Token Custom hook
  const [token, setToken] = useState();
  const [initData, setInitData] = useState();
  const [searchData, setSearchData] = useState({});
  const [insertData, setInsertData] = useState(); //新增Data API
  // const [editData, editDataResult ] = useEditDataMutation() //修改Data API
  // const [deleteData, deleteDataResult] = useDeleteDataMutation()//刪除Data API
  // const [detailData, detailResult] = useDetailDataMutation()
  const [detailData, setDetailData] = useState([]);
  const [tempValue, setTempValue] = useState([]); //儲存前M檔資料
  const [oldMData, setOldMData] = useState(initMDataValue); //old MData
  const [mData, setMData] = useState(initMDataValue); //M檔值
  const [oldDetailValue, setOldDetailValue] = useState([]); //old detailData
  const [tempDetailValue, setTempDetailValue] = useState([]); //儲存前M檔detail資料
  const [dropDownValue, setDropDownValue] = useState([]); //dropDown資料
  const [globalFilterValue, setGlobalFilterValue] = useState(''); //彈窗全域搜尋關鍵字
  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //搜尋彈窗
  const initFilterConditions = {
    // 搜尋條件初始值
    COMM_NO: '',
    COMM_NA: '',
  };
  const [searchInputWords, setSearchInputWords] = useState(initFilterConditions); // 輸入的搜尋條件

  const handleSearchInputChange = (key) => (e) => {
    setSearchInputWords((prevData) => ({
      ...prevData,
      [key]: e,
    }));
  };

  useEffect(() => {
    const fetchDataAsync = async () => {
      try {
        const token = await getToken();
        setToken(token);

        const initData = await fetchData('apiSYSCOMMI/Init', 'GET', token);
        setInitData(initData);
        setDropDownValue(initData.opData['COMSYS_ID']);

        // const loadMenu = await fetchData('apiIndex/LoadMenu', 'GET', token)
        // console.log(loadMenu)
      } catch (err) {
        console.log(err.message);
      }
    };

    fetchDataAsync();
  }, []);

  useEffect(() => {
    const fetchDataAsync = async () => {
      try {
        const data = {
          pageSize: '150',
          currentPage: 1,
          sortFields: [],
          sortDirections: [],
          reportKind: 0,
          COMM_NO: '',
          COMM_NA: null,
          SYS_ID: null,
          prog_No: '',
          prog_Id: '',
          i18n: 'zh-tw',
        };
        const searchData = await fetchData('apiSYSCOMMI/Search', 'POST', token, data);
        console.log('searchData', searchData);
        setSearchData(searchData);
      } catch (err) {
        console.log(err.message);
      }
    };

    fetchDataAsync();
  }, [token]);

  //#region Public function

  /* 建立時間 */
  const createTime = () => {
    const currentDate = new Date();
    const formattedDate = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${currentDate.getDate().toString().padStart(2, '0')}`;
    return formattedDate;
  };
  //#endregion

  /* 全域搜尋 */
  const filteredData = globalFilter(searchData?.masterData, globalFilterValue);

  /* row點擊事件 */
  const onClick = (rowData) => {
    // alert("ㄟ嘿~")
    console.log('rowData>>', rowData);
    console.log('rowData ID>>', rowData.id);
  };

  /* row雙點擊事件 ok*/
  const onDoubleClick = async (rowData) => {
    const conbineData = {
      searchData: initData.searchData,
      prog_No: '',
      prog_Id: '',
      userId: '',
      type: '',
      masterRow: {
        oldRow: {
          ...initData?.emptyRow,
          COMM_NO: rowData.COMM_NO,
          COMM_NA: rowData.COMM_NA,
        },
        newRow: null,
      },
      masterRows: [],
      details: [],
    };
    setChangePage(true);
    setIsEdit(true);
    setOldMData({
      COMM_NO: rowData.COMM_NO,
      COMM_NA: rowData.COMM_NA,
    });
    setMData({
      COMM_NO: rowData.COMM_NO,
      COMM_NA: rowData.COMM_NA,
    });

    const detailData = await fetchData('apiSYSCOMMI/Detail', 'POST', token, conbineData);
    setDetailData(detailData[0]);
  };

  /* 取消查詢 */
  // const onCancelFilter = () => {
  //   setTempValue(searchResult.data?.masterData);
  // }
  /* 取消修改 */
  // const onCancel = () => {
  //   setTempValue(searchResult.data?.masterData);
  // }

  /* 刪除detail單筆資料 ok*/
  const onDelete = (rowData, rowIndex, event) => {
    event.stopPropagation();
    event.preventDefault();
    const preDetailData = [...tempDetailValue].filter((item) => item !== rowData);
    setTempDetailValue(preDetailData);
  };
  /* M檔新增按鈕 ok*/
  const addNewData = () => {
    setChangePage(true);
  };
  /* M檔刪除data 並呼叫deleteData API ok */
  const onMultiDelete = async () => {
    const [selectedItem] = selectedRow;
    const combinedData = {
      searchData: initData.searchData,
      prog_No: '',
      prog_Id: '',
      userId: '',
      type: 'DEL_D_ALL',
      masterRow: {
        oldRow: selectedItem,
        newRow: null,
      },
      masterRows: [],
      details: [],
    };
    const deleteData = await fetchData('apiSYSCOMMI/Delete', 'POST', token, combinedData);
    console.log(deleteData);
  };
  /* 儲存資料 並呼叫insert API ok*/
  const onSave = async () => {
    const newDetailData = tempDetailValue.map((item) => {
      return {
        oldRow: null,
        newRow: {
          ...initData.details[0].emptyRow,
          PARA_CHR1: item.PARA_CHR1,
          PARA_CHR2: item.PARA_CHR2,
          CODE_TXT: item.CODE_TXT,
          MEMO: item.MEMO,
          CODE_NO: item.CODE_NO,
        },
      };
    });
    const conbineData = {
      searchData: initData.searchData,
      prog_No: '',
      prog_Id: '',
      userId: '',
      type: '',
      masterRow: {
        oldRow: null,
        newRow: {
          ...initData.emptyRow,
          COMM_NO: mData.COMM_NO,
          COMM_NA: mData.COMM_NA,
        },
      },
      masterRows: [],
      details: [
        {
          id: '0',
          rows: newDetailData,
        },
      ],
    };

    const insertData = await fetchData('apiSYSCOMMI/Insert', 'POST', token, conbineData, true);
    setInsertData(insertData);
    resetValue();
    goBack();
  };

  /* 修改資料 並呼叫edit API */
  const onEdit = async () => {
    setChangePage(false);
    setIsEdit(false);
    const newDetailData = tempDetailValue.map((item) => {
      return {
        oldRow:
          [...oldDetailValue].filter((x) => x.ROWSEQ_O === item.ROWSEQ_O).length == 0
            ? null
            : [...oldDetailValue].filter((x) => x.ROWSEQ_O === item.ROWSEQ_O)[0],
        newRow: {
          ...initData.details[0].emptyRow,
          CODE_NO: item.CODE_NO,
          CODE_TXT: item.CODE_TXT,
          PARA_CHR1: item.PARA_CHR1,
          PARA_CHR2: item.PARA_CHR2,
          MEMO: item.MEMO,
        },
      };
    });
    if (oldDetailValue.length > 0) {
      for (let i = 0; i < oldDetailValue.length; i++) {
        const oldData = oldDetailValue[i];
        const findData = [...tempDetailValue].filter((item) => item.ROWSEQ_O === oldData.ROWSEQ_O);
        if (findData.length == 0) {
          const deleteData = {
            oldRow: oldData,
            newRow: null,
          };
          newDetailData.push(deleteData);
        }
      }
    }
    const conbineData = {
      searchData: initData.searchData,
      prog_No: 'SYSCOMMI',
      prog_Id: '',
      userId: '',
      type: '',
      masterRow: {
        oldRow: {
          ...initData.emptyRow,
          COMM_NO: oldMData.COMM_NO,
          COMM_NA: oldMData.COMM_NA,
        },
        newRow: {
          ...initData.emptyRow,
          COMM_NO: mData.COMM_NO,
          COMM_NA: mData.COMM_NA,
        },
      },
      masterRows: [],
      details: [
        {
          id: '0',
          rows: newDetailData,
        },
      ],
    };

    const editData = await fetchData('apiSYSCOMMI/Edit', 'POST', token, conbineData, true);
    console.log(editData);
    resetValue();
  };
  /* 還原 ok*/
  const onClear = () => {
    setMData(oldMData);
    setTempDetailValue(oldDetailValue);
  };
  /* reset Value */
  const resetValue = () => {
    setMData(initMDataValue);
    setOldMData(initMDataValue);
    setTempDetailValue([]);
    setOldDetailValue([]);
  };
  /* detail返回按鈕 ok*/
  const goBack = () => {
    setChangePage(false);
    setIsEdit(false);
    resetValue();
    setNotification(false);
  };
  /* 新增new detail data ok*/
  const onAddNewDetail = () => {
    const newEntry = {
      ...initdetailValue,
      id: crypto.randomUUID(),
    };
    setTempDetailValue([...tempDetailValue, newEntry]);
  };

  /* M檔測試按鈕 */
  const mDataTest = (initData) => {
    console.log('token:', token);
    console.log('searchData>>', searchData);
    console.log('data>>', searchData?.masterData);
    console.log('opData.COMSYS_ID >>', initData.opData['COMSYS_ID']);
  };

  /* detail測試按鈕 */
  const detailTest = () => {
    console.log('oldMData>>', oldMData);
    console.log('mData>>', mData);
    console.log('oldDetailValue>>', oldDetailValue);
    console.log('tempDetailValue>>', tempDetailValue);
  };

  /* M檔data input change */
  const handleInputChange = (key) => (e) => {
    setMData((prevData) => ({
      ...prevData,
      [key]: e,
    }));
  };
  /* 刪除Token */
  const remove = () => {
    removeToken();
  };

  /* 搜尋彈窗 */
  const openModal = () => {
    // setShowModal((prev) => !prev);
    setShowModal(true);
  };

  /* 全域搜尋 */
  // const tempData = filteredData?.map(item => {
  //   return {...item, id:crypto.randomUUID()}
  // })
  // setTempValue(tempData);
  // setGlobalFilterValue('');

  /* 顯示 上、下一筆 最前、最後筆資料 */
  const goFunction = async (where, initData) => {
    const currentRowIndex = filteredData?.findIndex(
      (obj) => obj['COMM_NA'] === mData['COMM_NA'] && obj['COMM_NO'] === mData['COMM_NO'],
    );
    let rowIndex = 0;

    switch (where) {
      case 'next':
        rowIndex = currentRowIndex >= filteredData.length ? -1 : currentRowIndex + 1;
        break;

      case 'back':
        rowIndex = currentRowIndex <= 0 ? 0 : currentRowIndex - 1;
        break;

      case 'first':
        rowIndex = 0;
        break;

      case 'last':
        rowIndex = -1;
        break;

      default:
        break;
    }

    const newCOMM_NO = filteredData[rowIndex]?.COMM_NO || filteredData.at(-1).COMM_NO;
    const newCOMM_NA = filteredData[rowIndex]?.COMM_NA || filteredData.at(-1).COMM_NA;

    setMData({
      COMM_NO: newCOMM_NO,
      COMM_NA: newCOMM_NA,
    });
    const conbineData = {
      searchData: initData.searchData,
      prog_No: '',
      prog_Id: '',
      userId: '',
      type: '',
      masterRow: {
        oldRow: {
          ...initData?.emptyRow,
          COMM_NO: newCOMM_NO,
          COMM_NA: newCOMM_NA,
        },
        newRow: null,
      },
      masterRows: [],
      details: [],
    };

    const detailData = await fetchData('apiSYSCOMMI/Detail', 'POST', token, conbineData);
    console.log('detailData', detailData[0]);

    setOldMData({
      COMM_NO: newCOMM_NO,
      COMM_NA: newCOMM_NA,
    });
  };

  /* 接到searchData後 setTempValue */
  useEffect(() => {
    const tempData = filteredData?.map((item) => {
      return { ...item, id: crypto.randomUUID() };
    });
    setTempValue(tempData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchData]);

  /* 接到detailData後 setTempDetailValue */
  useEffect(() => {
    if (detailData) {
      const tempDetailDatas = detailData?.map((item) => {
        return { ...item, id: crypto.randomUUID() };
      });
      setOldDetailValue(tempDetailDatas);
      setTempDetailValue(tempDetailDatas);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailData]);

  /* 監聽detail是否有修改 */
  useEffect(() => {
    const newDetailValue = tempDetailValue.map((item) => {
      const { isChecked, ...rest } = item;
      return rest;
    });
    if (
      JSON.stringify(mData) === JSON.stringify(oldMData) &&
      JSON.stringify(newDetailValue) === JSON.stringify(oldDetailValue)
    ) {
      setNotification(false);
    } else {
      setNotification(true);
    }
  }, [mData, oldMData, tempDetailValue, oldDetailValue]);

  /* API status Insert*/
  // useEffect(() => {
  //   if (insertData?.curRow) {
  //     alert('新增成功:');
  //     resetValue()
  //   } else {
  //     alert('新增失敗:');
  //   }
  // }, [insertData])

  // /* API status Edit*/
  // useEffect(() => {
  //   if (editDataResult.isSuccess) {
  //     alert('修改成功:');
  //     resetValue()
  //   } else if(editDataResult.isError){
  //     alert(`修改失敗:`);
  //     console.log('error:',editDataResult.error.data.
  //     ExceptionMessage);
  //   }
  // }, [editDataResult.isSuccess, editDataResult.isError])

  // /* API status Delete*/
  // useEffect(() => {
  //   if (deleteDataResult.isSuccess) {
  //     alert('刪除成功:');
  //   } else if(deleteDataResult.isError){
  //     alert('刪除失敗:');
  //   }
  // },[deleteDataResult.isSuccess,deleteDataResult.isError])

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button
        leftIcon={faPlus}
        label="新增"
        className="bg-blue-500 text-white "
        onClick={addNewData}
      />
      <Button
        leftIcon={faTrashCan}
        label="刪除"
        className=" bg-blue-500 text-white"
        onClick={onMultiDelete}
      />
      <Button
        leftIcon={faMagnifyingGlass}
        label="搜尋"
        className="bg-blue-500 text-white "
        onClick={openModal}
      />
      {/* <Button label="儲存" className="bg-blue-500  text-white " notification={notification} />
      <Button label="取消" className="bg-cyan-500  text-white " onClick={onCancel}/> */}
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      {/* <Input type="text" value={globalFilterValue} setValue={setGlobalFilterValue} placeholder="搜尋所有資料..." className="focus:border-blue-500"/> */}
      <Button
        leftIcon={faCode}
        label="測試按鈕"
        className="bg-blue-500 text-white "
        onClick={mDataTest}
      />
      <Button
        leftIcon={faTrashCan}
        label="刪Token"
        className="bg-blue-500 text-white "
        onClick={remove}
      />
    </div>
  );
  const endTemplate = (
    <>
      <Button leftIcon={faFileCsv} label="ExportCSV" className="bg-blue-500 text-white" />
    </>
  );
  //#endregion

  //#region Change Page Toolbar template
  const changePageStartTemplate = (
    <div className="flex gap-2">
      {isEdit ? (
        <Button
          leftIcon={faPenToSquare}
          label="修改"
          className="bg-blue-500  text-white w-[104px]"
          notification={notification}
          onClick={onEdit}
        />
      ) : (
        <Button
          leftIcon={faFloppyDisk}
          label="儲存"
          className="bg-blue-500  text-white w-[104px]"
          notification={notification}
          onClick={onSave}
        />
      )}
      <Button
        leftIcon={faRotateLeft}
        label="還原"
        className="bg-blue-500  text-white w-[104px]"
        onClick={onClear}
      />
    </div>
  );
  const changePageEndTemplate = (
    <>
      <Button
        leftIcon={faCircleArrowLeft}
        label="返回"
        className="bg-blue-500 text-white w-[104px]"
        onClick={goBack}
      />
    </>
  );
  //#endregion

  //#region 上一則、下一則、最前、最後按鈕
  const backAndNextStartTemplate = (
    <div className="flex gap-2 mt-2 ">
      <Button
        leftIcon={faBackwardStep}
        className="bg-blue-500 text-white w-[104px]"
        onClick={() => {
          goFunction('first');
        }}
      />
      <Button
        leftIcon={faChevronLeft}
        className="bg-blue-500 text-white w-[104px]"
        onClick={() => {
          goFunction('back');
        }}
      />
    </div>
  );
  const backAndNextEndTemplate = (
    <div className="flex gap-2 mt-2 ">
      <Button
        leftIcon={faChevronRight}
        className="bg-blue-500 text-white w-[104px]"
        onClick={() => {
          goFunction('next');
        }}
      />
      <Button
        leftIcon={faForwardStep}
        className="bg-blue-500 text-white w-[104px]"
        onClick={() => {
          goFunction('last');
        }}
      />
    </div>
  );
  //#endregion

  return (
    <div className="relative flex justify-end">
      <div className=" absolute top-0 w-full">
        <MainPage
          toolbar={
            <Toolbar
              title=" K檔(新版MD檔)"
              start={startTemplate}
              center={centerTemplate}
              end={endTemplate}
            />
          }
        >
          {!changePage && searchData?.masterData && tempValue && (
            <div className="overflow-y-auto">
              <NewPagination items={searchData?.masterData} itemsPerPageOptions={[5, 10, 15]}>
                <Table
                  columns={masterColumns}
                  data={searchData?.masterData}
                  tempValue={tempValue}
                  setTempValue={setTempValue}
                  setNotification={setNotification}
                  handleDoubleClick={onDoubleClick}
                  isPaginationShow={true}
                  // handleClick={onClick}
                />
              </NewPagination>
            </div>
          )}
        </MainPage>
      </div>
      {changePage && (
        <div className=" absolute top-0 w-full">
          <MainPage
            toolbar={
              <>
                <Toolbar title=" K檔" start={changePageStartTemplate} end={changePageEndTemplate} />
                <Toolbar start={backAndNextStartTemplate} end={backAndNextEndTemplate} />
              </>
            }
          >
            <div className="w-full flex justify-evenly gap-2">
              <div className="flex">
                <Label
                  id="COMM_NO"
                  label="COMM_NO"
                  value={mData.COMM_NO}
                  text="內容不可空白"
                  className="justify-end col-span-2 px-2"
                >
                  <Input
                    id="COMM_NO"
                    type="text"
                    className="col-span-4"
                    placeholder="COMM_NO"
                    value={mData.COMM_NO}
                    setValue={handleInputChange('COMM_NO')}
                  />
                </Label>
              </div>
              <div className="flex">
                <Label
                  id="COMM_NA"
                  label="COMM_NA"
                  value={mData.COMM_NA}
                  text="內容不可空白"
                  className="justify-end col-span-2 px-2"
                >
                  <Input
                    id="COMM_NA"
                    type="text"
                    className="col-span-4"
                    placeholder="COMM_NA"
                    value={mData.COMM_NA}
                    setValue={handleInputChange('COMM_NA')}
                  />
                </Label>
              </div>
            </div>
            <div className="flex flex-col border-t-2 border-slate-300 mt-5 pt-5 gap-2">
              <div className="flex  gap-2">
                <Button
                  leftIcon={faPlus}
                  label="新增"
                  className="bg-blue-500  text-white "
                  onClick={onAddNewDetail}
                />
                <Button
                  leftIcon={faCode}
                  label="測試"
                  className="bg-blue-500  text-white "
                  onClick={detailTest}
                />
              </div>
              <div className="h-[50vh] overflow-y-auto">
                <Table
                  columns={detailColumns}
                  data={detailData || []}
                  tempValue={tempDetailValue}
                  setTempValue={setTempDetailValue}
                  dropDownValue={dropDownValue}
                  setNotification={setNotification}
                  handleDelete={onDelete}
                />
              </div>
            </div>
          </MainPage>
        </div>
      )}
      <Search
        showModal={showModal}
        setShowModal={setShowModal}
        data={searchData?.masterData}
        initFilterConditions={initFilterConditions}
        setTempValue={setTempValue}
        searchInputWords={searchInputWords}
        setSearchInputWords={setSearchInputWords}
      >
        <div className="flex flex-col">
          <div className="flex py-3">
            <Label label={'COMM_NO'} className=" col-span-2 px-2" value="COMM_NO">
              <Input
                type="text"
                className="col-span-4"
                placeholder=""
                value={searchInputWords.COMM_NO}
                setValue={handleSearchInputChange('COMM_NO')}
              />
            </Label>
          </div>
          <div className="flex py-3">
            <Label label={'COMM_NA'} className=" col-span-2 px-2" value="COMM_NA">
              <Input
                type="text"
                className="col-span-4"
                placeholder=""
                value={searchInputWords.COMM_NA}
                setValue={handleSearchInputChange('COMM_NA')}
              />
            </Label>
          </div>
        </div>
      </Search>
    </div>
  );
};
export default K;
