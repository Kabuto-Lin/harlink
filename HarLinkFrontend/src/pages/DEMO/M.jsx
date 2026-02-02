import { useEffect, useState, useCallback } from 'react';
import {
  isEmptyObject,
  filterBeCheckedData,
  buildCombineData,
  buildDetailData,
  getDataIndex,
  getNewData,
} from '../../CustomHook/func';
import { fetchData } from '../../CustomHook/api';
import { swalErrorMsg, swalFailedMsg, swalSuccessMsg } from '../../CustomHook/alert';
import {
  faCode,
  faPlus,
  faTrashCan,
  faFileCsv,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import MainPage from '../../common/MainPage';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Table from '../../components/Table';
import Input from '../../components/Input';
// import Label from '../../common/Label';
import Search from '../../common/Search';
import Modal from '../../components/Modal';
import Swal from 'sweetalert2';
import { renderPrintButtons, usePrintHandler } from '../../common/PrintButtonConfig';
import { renderToolbar } from '../../common/ToolbarButtons';
import { useDispatch } from 'react-redux';
import { setLoading } from '../../store';
import { getAccessToken } from '../../CustomHook/func';

const M = () => {
  const initMDataValue = {
    COMM_NO: '',
    COMM_NA: '',
  };
  const masterColumns = [
    { header: 'checkbox', template: 'checkbox' },
    {
      header: '功能',
      template: 'actions',
      width: 'min-w-[50px]',
      actions: ['onDelete', 'onCopy', 'onDownload', 'onView', 'onCustom'],
    },
    { header: 'NO', field: 'COMM_NO', width: 'w-[120px]' },
    { header: 'NA', field: 'COMM_NA', width: 'min-w-[180px]' },
    { header: '更新時間', field: 'UPD_DATE', width: 'min-w-[150px]' },
    { header: '建立時間', field: 'CRT_DATE', width: 'min-w-[150px]' },
    {
      header: '自定義',
      field: 'CRT_NO',
      width: 'w-[200px]',
      template: 'custom',
      customRender: (row) => <div className="my-2 text-center">自定義內容</div>,
    }, // 自定義渲染邏輯
  ];

  const customActions = {
    onDelete: {
      handler: (row) => {
        console.log('處理刪除操作:', row);
        // 處理刪除操作
      },
    },
    onCopy: {
      handler: (row) => {
        console.log('處理複製操作:', row);
        // 處理複製操作
      },
    },
    onDownload: {
      handler: (row) => {
        console.log('處理下載操作:', row);
        // 處理下載操作
      },
    },
    onView: {
      handler: (row) => {
        console.log('處理瀏覽操作:', row);
        // 處理瀏覽操作
      },
    },
    onCustom: {
      label: '自訂義按鈕',
      handler: (row) => {
        console.log('Custom action on row:', row);
        // 處理自訂義操作
      },
    },
  };

  const token = getAccessToken();
  const progApi = 'apiSYSCOMMI';
  const title = ' RHF新版M檔';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，所有M檔資料
  const [dropDownValue, setDropDownValue] = useState([]); //dropDown資料
  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const [showModal, setShowModal] = useState(false); //是否顯示搜尋彈窗
  const [showPrintModal, setShowPrintModal] = useState(false); //是否顯示列印彈窗
  const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁
  const [selectedRowId, setSelectedRowId] = useState(0); // Table內選中的Row
  const isFirst = selectedRowId === 0; // 判斷是否為第一筆資料，禁用上一筆、第一筆按鈕
  const isLast = selectedRowId === tempValue.length - 1 || tempValue.length === 0; // 判斷是否為最後一筆資料或無資料，禁用下一筆、最後一筆按鈕
  const dispatch = useDispatch(); // redux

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

  const createHandleClick = usePrintHandler(
    initSearchData,
    progApi,
    token,
    null,
    0,
    setShowPrintModal,
  ); // 自定義Hook 用於列印事件按鈕

  const initFilterConditions = {
    // 搜尋條件初始值
    COMM_NO: '',
    COMM_NA: '',
  };

  const methods = useForm({
    defaultValues: {
      searchTerm: initFilterConditions, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editMData: {
        COMM_NO: '',
        COMM_NA: '',
      },
      masterData: [], // API拿回的M檔資料
    },
  });
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty },
    setValue,
  } = methods;

  //#region 打API取初始化資料

  // 取M檔的資料 (masterData)
  const fetchSearchData = async (searchTerm = {}) => {
    try {
      const data = {
        ...initData?.searchData,
        i18n: 'zh-tw',
        ...(searchTerm && Object.keys(searchTerm).length > 0 ? searchTerm : ''),
      };

      const searchData = await fetchData(`${progApi}/Search`, 'POST', data);
      console.log('searchData', searchData);
      setSearchData(searchData);

      let newData = searchData.masterData.map((item) => {
        return { ...item, isChecked: false };
      });

      setTempValue(newData); //設定M檔資料
      methods.setValue('masterData', newData);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };

  useEffect(() => {
    // 取init data
    const fetchInitData = async () => {
      try {
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);
        let dropDownValue = initData.opData['COMSYS_ID'];
        setDropDownValue(dropDownValue);

        let newData = initData.masterData.map((item) => {
          return { ...item, isChecked: false };
        });

        setTempValue(newData); //設定M檔資料
        methods.reset({
          ...methods.getValues(),
          masterData: newData,
        });
      } catch (err) {
        console.log(err.message);
        swalErrorMsg();
      }
    };

    fetchInitData();
  }, [methods]);

  useEffect(() => {
    const userClickedRow = `tabDetail2[${selectedRowId}]`;
    setValue(userClickedRow, methods.watch(userClickedRow));
  }, [methods, selectedRowId, setValue]);

  /* row雙點擊事件 打API取MD 的 "Data */
  const onDoubleClick = async (rowData) => {
    console.log('rowData>>', rowData);
    setSelectedRowId(rowData.ROWSEQ_O);

    setChangePage(true);
    setIsEdit(true);

    try {
      const newEditMData = structuredClone(rowData);

      // 渲染畫面資料
      methods.reset({
        ...methods.getValues(),
        editMData: newEditMData,
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  //#endregion

  //#region Public function

  const goBackAndResetData = (data) => {
    //如果需要重置表單數據/重置isDirty，則傳入data參數
    setChangePage(false);
    setIsEdit(false);
    setNotification(false);

    if (data) {
      reset({
        ...methods.getValues(),
        editMData: data,
      });
    } else {
      reset({
        ...methods.getValues(),
        detailData: [], // 清除表單資料
        tabDetail2: [], // 清除表單資料
      });
    }
    const searchTerm = methods.getValues('searchTerm');
    fetchSearchData(searchTerm);
    setCurrentPage(1); // 重置頁碼
  };

  let hasValue = !isEmptyObject(methods.formState.dirtyFields);

  /* 監聽資料是否有修改 */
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
    setSelectedRowId(rowData.ROWSEQ_O);
  };

  /* M檔新增按鈕*/
  const addNewData = () => {
    setChangePage(true);
    reset({
      ...initMDataValue,
      masterData: tempValue,
      detailData: [], // 初始化時默認空數組
      tabDetail2: [],
    });
  };

  /* M檔刪除按鈕 並呼叫deleteData API 當前res異常，可正常刪除，但這支API的res會顯示錯誤 */
  const onMultiDelete = async (rowData) => {
    const selectedOldRow = [
      {
        // 沒有checkBox時，刪除選取的Row
        oldRow: rowData.masterData[selectedRowId] || rowData.editMData,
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
            const deleteData = await fetchData(`${progApi}/Delete`, 'POST', combinedData);
            deleteData && swalSuccessMsg();
            fetchSearchData();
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

  /**M檔列印事件*/
  const printEvent = createHandleClick(handleSubmit);

  /* M檔測試按鈕 */
  const mDataTest = () => {
    console.log(methods);
    console.log('Data', methods.getValues());
  };
  //#region edit Page function

  /* 返回按鈕 */
  const goBack = () => {
    if (notification) {
      // 判斷是否有異動資料未存
      Swal.fire({
        title: '資料尚未儲存',
        text: '異動資料尚未儲存，確定要返回嗎？',
        icon: 'warning',
        showCancelButton: true, // 顯示取消按鈕
        confirmButtonText: '確定',
        cancelButtonText: '取消',
        confirmButtonColor: '#3b82f6',
      }).then((result) => {
        if (result.isConfirmed) {
          // 執行返回邏輯
          goBackAndResetData();
        } else {
          return;
        }
      });
    } else {
      goBackAndResetData();
    }
  };

  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    console.log('onSave 資料:', data);
    console.log('selectedRowId', selectedRowId);
    const newDetailData = buildDetailData(data, initData); //後面兩個參數oldDetailValue、isEdit可不填，預設為空
    const combineData = buildCombineData(data, initData, 'add', selectedRowId, newDetailData);
    try {
      dispatch(setLoading(true));
      const insertData = await fetchData(`${progApi}/Insert`, 'POST', combineData);
      insertData && swalSuccessMsg();
      goBackAndResetData();
    } catch (err) {
      console.log(err);
      swalFailedMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  /* 修改資料 並呼叫edit API */
  const onEdit = async (data) => {
    console.log('onEdit data', data);
    const newDetailData = buildDetailData(data, initData, [], true);
    const combineData = buildCombineData(data, initData, 'Edit', selectedRowId, newDetailData);

    try {
      dispatch(setLoading(true));
      const editData = await fetchData(`${progApi}/Edit`, 'POST', combineData);
      editData && swalSuccessMsg();
      goBackAndResetData(data); // 返回上一頁
    } catch (err) {
      console.log(err);
      swalFailedMsg();
    } finally {
      dispatch(setLoading(false));
    }
  };

  /* M檔還原按鈕*/
  const onReset = () => {
    //重設資料
    reset({
      ...methods.getValues(), // 保留原先的值
      editMData: tempValue[selectedRowId],
    });
  };

  /* 顯示 上、下一筆 最前、最後筆資料 */
  const goFunction = async (where) => {
    const currentRowIndex = selectedRowId;
    const rowIndex = getDataIndex(currentRowIndex, tempValue.length, where);
    const newData = getNewData(rowIndex, tempValue);
    console.log('newData', newData);

    const combineData = buildCombineData(newData, initData, 'Search'); // 後三個參數可省略

    try {
      const detailData = await fetchData(`${progApi}/Detail`, 'POST', combineData);
      console.log('detailData', detailData);

      methods.reset({
        editMData: newData,
        masterData: tempValue,
        detailData: detailData[0],
        tabDetail2: detailData[0], //無api暫時先用一樣ㄉ資料
      });

      setSelectedRowId(rowIndex === -1 ? tempValue.length - 1 : rowIndex);
      setCurrentPage(1); // 重新設定分頁器的頁碼
    } catch (err) {
      console.log(err);
    }
  };
  //#endregion

  /* 刪除M檔table單行資料 */
  const onDelete = (rowData, rowIndex, event) => {
    // event.stopPropagation();
    // event.preventDefault();
    onMultiDelete(rowData);
  };

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button leftIcon={faPlus} label="新增" className=" " onClick={addNewData} />
      <Button
        leftIcon={faTrashCan}
        label="刪除"
        className=" "
        onClick={handleSubmit((data) => onMultiDelete(data))}
      />
      <Button leftIcon={faMagnifyingGlass} label="搜尋" className=" " onClick={openModal} />
      <Button
        leftIcon={faFileCsv}
        label="列印"
        className=" "
        onClick={() => setShowPrintModal(true)}
      />
    </div>
  );
  const centerTemplate = (
    <div className="flex gap-2">
      <Button leftIcon={faCode} label="測試" onClick={mDataTest} />
    </div>
  );
  //#endregion

  return (
    <FormProvider {...methods}>
      <div className="relative flex justify-end">
        <div className=" absolute top-0 w-full">
          <MainPage
            toolbar={<Toolbar title=" RHF新版M檔" start={startTemplate} center={centerTemplate} />}
          >
            {!changePage && tempValue && (
              <div className="overflow-y-auto">
                <Table
                  tableName="masterData"
                  columns={masterColumns}
                  data={methods.getValues('masterData')}
                  // setData={methods.setValue()}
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
                  customActions={customActions}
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
              <div className="w-full flex justify-evenly gap-2">
                <div className="flex">
                  <Label
                    id="COMM_NO"
                    label="COMM_NO"
                    value={methods.getValues('editMData.COMM_NO')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editMData.COMM_NO`}
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="COMM_NO"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="COMM_NO"
                          value={field.value}
                        />
                      )}
                    />
                  </Label>
                </div>
                <div className="flex">
                  <Label
                    id="COMM_NA"
                    label="COMM_NA"
                    value={methods.getValues('editMData.COMM_NA')}
                    text="內容不可空白"
                    className="justify-end col-span-2 px-2"
                    required={true}
                  >
                    <Controller
                      name={`editMData.COMM_NA`}
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="COMM_NA"
                          field={field}
                          type="text"
                          className="col-span-4"
                          placeholder="COMM_NA"
                          value={field.value}
                        />
                      )}
                    />
                  </Label>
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
          >
            <div className="flex flex-col">
              <div className="flex py-3">
                <Label label={'COMM_NO'} className=" col-span-2 px-2">
                  <Controller
                    name={`searchTerm.COMM_NO`}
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
                <Label label={'COMM_NA'} className=" col-span-2 px-2">
                  <Controller
                    name={`searchTerm.COMM_NA`}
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
        )}

        {showPrintModal && (
          <Modal
            show={showPrintModal}
            setShow={setShowPrintModal}
            title="請選擇列印種類"
            footer="false"
          >
            <div className="flex gap-2">
              {/* 列印按鈕， printType: { PREVIEW: 0, PDF: 1, XLS: 2, ODS: 3, DOC: 4, ODT: 5 }, */}
              {renderPrintButtons([0, 1, 2, 3, 4, 5], printEvent)}
            </div>
          </Modal>
        )}
      </div>
    </FormProvider>
  );
};
export default M;
