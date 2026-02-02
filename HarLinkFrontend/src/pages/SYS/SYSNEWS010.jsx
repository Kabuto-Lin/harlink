/* 
  程式名稱: SYSNEWS010 - 系統公佈欄維護
  系統代號: ESIGN
  作    者: 
  異動記錄:
  Date        PG         Memo
  ---------   ---------  -------------------------

*/
import { useEffect, useState, useCallback } from 'react';
import {
  isEmptyObject,
  filterBeCheckedData,
  buildCombineData,
  getDataIndex,
  getNewData,
  handleGoBack,
} from '../../CustomHook/func';
import { fetchData } from '../../CustomHook/api';
import {
  swalErrorMsg,
  swalFailedMsg,
  swalSuccessMsg,
} from '../../CustomHook/alert';
import { faPlus, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import MainPage from '../../common/MainPage';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Table from '../../components/Table';
import Input from '../../components/Input';
//import Label from '../../common/Label';
import RadioGroup from '../../components/Radio';
import Swal from 'sweetalert2';
import DatePicker from 'react-datepicker';
import { format } from 'date-fns'; // 引入日期格式化函數
import 'react-datepicker/dist/react-datepicker.css';

import { renderToolbar } from '../../common/ToolbarButtons';
import { useDispatch } from 'react-redux';
import { setLoading } from '../../store';

const SYSNEWS010 = () => {
  const initMDataValue = {
    NEWS_TITLE: '',
    NEWS_CONTENT: '',
    NEWS_DATE: '',
    NEWS_BDATE: '',
    NEWS_EDATE: '',
    NEWS_WEIGHT: 100,
    NEWS_ISOVER: '0',
  };

  const itemsRadio = [
    //查詢Radio的選項
    {
      text: '否',
      value: '0',
    },
    {
      text: '下架',
      value: '1',
    },
  ];
  const overflowStyle = (data, height = 100) => (
    <div
      style={{ maxWidth: `${height}px` }}
      className="overflow-hidden text-ellipsis whitespace-nowrap text-center"
    >
      {data}
    </div>
  );
  const masterColumns = [
    { header: '編號', field: 'NEWS_NO', width: 'w-[100px]' },
    {
      header: '標題',
      field: 'NEWS_TITLE',
      width: 'w-[300px]',
      template: 'custom',
      customRender: (row) => overflowStyle(row.NEWS_TITLE, 300),
    },
    {
      header: '內容',
      field: 'NEWS_CONTENT',
      width: 'w-[100px]',
      template: 'custom',
      customRender: (row) => overflowStyle(row.NEWS_CONTENT),
    },
    {
      header: '開始日期',
      field: 'NEWS_BDATE',
      width: 'w-[100px]',
      template: 'custom',
      customRender: (row) => overflowStyle(row.NEWS_BDATE),
    },
    {
      header: '結束日期',
      field: 'NEWS_EDATE',
      width: 'w-[100px]',
      template: 'custom',
      customRender: (row) => overflowStyle(row.NEWS_EDATE),
    },
    { header: '權重', field: 'NEWS_WEIGHT', width: 'w-[100px]' },
    {
      header: '下架',
      field: 'NEWS_ISOVER',
      width: 'w-[100px]',
      template: 'custom',
      customRender: (row) => (
        <div className="text-center ml-[-5px]">
          {row?.NEWS_ISOVER == 0 ? '否' : '下架'}
        </div>
      ),
    },
    { header: '異動者代碼', field: 'MOD_USER', width: 'w-[100px]' },
    {
      header: '異動日期',
      field: 'MOD_DTE',
      width: 'w-[100px]',
      template: 'custom',
      customRender: (row) => overflowStyle(row.MOD_DTE),
    },
    { header: '建檔者代碼', field: 'CRT_USER', width: 'w-[100px]' },
    {
      header: '建檔日期',
      field: 'CRT_DTE',
      width: 'w-[100px]',
      template: 'custom',
      customRender: (row) => overflowStyle(row.CRT_DTE),
    },
  ];

  const progApi = 'apiSYSNEWS010';
  const title = '系統公佈欄維護';

  const [initData, setInitData] = useState(); // API拿回的initData
  const [searchData, setSearchData] = useState({}); // API拿回的整包資料，含M檔
  const [tempValue, setTempValue] = useState([]); // API拿回的，所有M檔資料
  const [notification, setNotification] = useState(false); //儲存狀態提示
  const [changePage, setChangePage] = useState(false); //跳轉頁面
  const [isEdit, setIsEdit] = useState(false); //isShow修改按鈕
  const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁
  const dispatch = useDispatch(); // redux
  const [selectedRowId, setSelectedRowId] = useState(0); // Table內選中的Row
  const isFirst = selectedRowId === 0; // 判斷是否為第一筆資料，禁用上一筆、第一筆按鈕
  const isLast =
    selectedRowId === tempValue.length - 1 || tempValue.length === 0; // 判斷是否為最後一筆資料或無資料，禁用下一筆、最後一筆按鈕
  const [isAddMData, setIsAddMData] = useState(false); // 判斷是否為新增M檔
  const [itemsPerPage, setItemsPerPage] = useState(10); // 預設表格每頁顯示筆數

  const methods = useForm({
    mode: 'onBlur', // 設置驗證模式為 onBlur
    defaultValues: {
      searchTerm: {}, // 搜尋時輸入的條件
      // 使用者輸入/改動的M檔資料
      editMData: initMDataValue,
      masterData: [], // API拿回的M檔資料
    },
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
    setValue,
  } = methods;

  //#region 打API取初始化資料

  // 取M檔的資料 (masterData)
  const fetchSearchData = useCallback(
    async (searchTerm = {}) => {
      try {
        const data = {
          prog_No: '',
          prog_Id: '',
          pageSize: '150',
          currentPage: 1,
          sortFields: [],
          sortDirections: [],
          reportKind: 0,
          i18n: 'zh-tw',
          ...(searchTerm && Object.keys(searchTerm).length > 0
            ? searchTerm
            : ''),
        };
        const searchData = await fetchData(`${progApi}/Search`, 'POST', data);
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
    },
    [methods],
  );

  useEffect(() => {
    // init data
    const fetchInitData = async () => {
      try {
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setInitData(initData);
        // let dropDownValue = initData.opData["COMSYS_ID"];
        // setDropDownValue(
        //   !dropDownValue || dropDownValue.length === 0
        //     ? mockDropDownData
        //     : dropDownValue
        // );
        let newData = initData.masterData.map((item) => {
          return { ...item, isChecked: false };
        });

        setTempValue(newData); //設定M檔資料
        methods.setValue('masterData', newData);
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
  // TODO: rowData可以複製傳進表格當作新資料編輯後再POST出去
  const onDoubleClick = async (rowData) => {
    setSelectedRowId(rowData.ROWSEQ_O);

    setChangePage(true);
    setIsEdit(true);

    try {
      const newEditMData = structuredClone(rowData);

      // 渲染畫面資料
      methods.reset({
        ...methods.getValues(),
        editMData: newEditMData,
        masterData: tempValue,
      });
    } catch (err) {
      console.log(err);
      swalErrorMsg();
    }
  };
  //#endregion

  //#region Public function

  /* reset Value */

  let hasValue = !isEmptyObject(methods.formState.dirtyFields);

  /* 監聽detail是否有修改 */
  useEffect(() => {
    // console.log('dirtyFields', methods.formState.dirtyFields)
    // console.log('useEffect setNotification')

    if (hasValue && isDirty) {
      setNotification(true);
    } else {
      setNotification(false);
    }
  }, [hasValue, isDirty, reset]);
  //#endregion

  /* 欄位驗證使用 */
  useEffect(() => {
    if (Object.keys(errors.editMData || {}).length > 0) {
      collectErrors(errors.editMData);
    }
  }, [
    errors.editMData,
    errors.editMData?.FORMINFO_FORMNO,
    errors.editMData?.FORMINFO_FORMNAME,
  ]);
  const collectErrors = (errors) => {
    const errorMessages = [];
    for (const key in errors) {
      if (errors[key]) {
        const label = document.querySelector(`label[for="${key}"]`);
        const labelName =
          label.lastChild.nodeType === Node.TEXT_NODE
            ? label.lastChild.textContent.trim()
            : '';
        const errorMessage = `${labelName} 錯誤: ${errors[key].message}`; // 包含欄位名稱的錯誤訊息
        errorMessages.push(errorMessage);
        // 使用 SweetAlert2 的吐司顯示錯誤訊息
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: errorMessage,
          showConfirmButton: false,
          timer: 5000,
          timerProgressBar: true,
        });
      }
    }
    return errorMessages;
  };

  /* row點擊事件 */
  const onRowClick = (rowData) => {
    // console.log('rowData>>',rowData);
    setSelectedRowId(rowData.ROWSEQ_O);
  };

  /* M檔新增按鈕*/
  const addNewData = () => {
    setChangePage(true);
    setIsAddMData(true);
    reset({
      masterData: tempValue,
      editMData: initMDataValue,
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
          const combinedData = buildCombineData(
            [],
            [],
            'Del',
            '',
            [],
            selectedRows,
          );
          try {
            dispatch(setLoading(true));
            const deleteData = await fetchData(
              `${progApi}/Delete`,
              'POST',
              combinedData,
            );
            deleteData && swalSuccessMsg();
            goBackAndResetData();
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
  //#region edit Page function

  /* 返回按鈕 */
  const goBackAndResetData = (data = null) => {
    setChangePage(false);
    setIsEdit(false);
    setNotification(false);
    setIsAddMData(false);

    //如果需要重置表單數據/重置isDirty，則傳入data參數
    if (data) {
      reset({
        ...methods.getValues(),
        editMData: data,
      });
    } else {
      reset({
        ...methods.getValues(),
        editMData: initMDataValue,
      });
    }
    // const searchTerm = methods.getValues('searchTerm');
    // fetchSearchData(searchTerm);
  };

  /* 返回按鈕 */
  const goBack = () => {
    handleGoBack(goBackAndResetData, notification);
  };

  /* 儲存資料 並呼叫insert API */
  const onSave = async (data) => {
    //資料處理
    const processedData = {
      ...data,
      editMData: {
        ...data.editMData,
        NEWS_BDATE: data.editMData.NEWS_BDATE.replace('T', ' '),
        NEWS_EDATE: data.editMData.NEWS_EDATE.replace('T', ' '),
      },
    };

    const combineData = buildCombineData(
      processedData,
      initData,
      'add',
      selectedRowId,
    );
    try {
      dispatch(setLoading(true));
      const insertData = await fetchData(
        `${progApi}/Insert`,
        'POST',
        combineData,
      );
      insertData && swalSuccessMsg();
      goBackAndResetData();
      fetchSearchData();
    } catch (err) {
      console.log(err);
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
    //資料處理
    const processedData = {
      ...data,
      editMData: {
        ...data.editMData,
        NEWS_BDATE: data.editMData.NEWS_BDATE.replace('T', ' '),
        NEWS_EDATE: data.editMData.NEWS_EDATE.replace('T', ' '),
      },
    };
    const combineData = buildCombineData(
      processedData,
      initData,
      'Edit',
      selectedRowId,
    );

    try {
      dispatch(setLoading(true));
      const editData = await fetchData(`${progApi}/Edit`, 'POST', combineData);
      editData && swalSuccessMsg();
      goBackAndResetData(data); // 返回上一頁
      fetchSearchData(); // 重新取數據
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

  /* M檔還原按鈕*/
  const onReset = () => {
    if (isAddMData) {
      reset({
        masterData: tempValue,
        editMData: initMDataValue,
      });
    } else {
      //重設資料
      reset({
        ...methods.getValues(), // 保留原先的值
        masterData: tempValue,
        editMData: tempValue[selectedRowId],
      });
    }
  };

  /* 顯示 上、下一筆 最前、最後筆資料 */
  const goFunction = async (where) => {
    const doSwitch = async () => {
      setIsAddMData(false);
      const currentRowIndex = selectedRowId;
      const rowIndex = getDataIndex(currentRowIndex, tempValue.length, where);
      const newData = getNewData(rowIndex, tempValue);
      const newPage = Math.floor(rowIndex / itemsPerPage) + 1;
      // const combineData = buildCombineData(newData, initData, "Search"); // 後三個參數可省略

      try {
        methods.reset({
          ...methods.getValues(),
          editMData: newData,
          masterData: tempValue,
        });

        setSelectedRowId(rowIndex === -1 ? tempValue.length - 1 : rowIndex);
        setCurrentPage(newPage);
      } catch (err) {
        console.log(err);
      }
    };

    handleGoBack(doSwitch, notification);
  };
  //#endregion

  /* 刪除M檔table單行資料 */
  const onDelete = (rowData) => {
    // event.stopPropagation();
    // event.preventDefault();
    onMultiDelete(rowData);
  };

  //#region detail Page function
  //#endregion

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button
        leftIcon={faPlus}
        label="新增"
        className=" "
        onClick={addNewData}
      />
      <Button
        leftIcon={faTrashCan}
        label="刪除"
        className=" "
        onClick={handleSubmit((data) => onMultiDelete(data))}
      />
    </div>
  );
  //#endregion

  // 控制分頁數量
  const handlePageChange = (page, newItemsPerPage) => {
    setCurrentPage(page);
    setItemsPerPage(newItemsPerPage);
    if (setSelectedRowId) {
      setSelectedRowId((page - 1) * newItemsPerPage);
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="relative flex justify-end">
        <div className=" absolute top-0 w-full">
          <MainPage toolbar={<Toolbar title={title} start={startTemplate} />}>
            {!changePage && tempValue && (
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
                itemsPerPage={itemsPerPage}
                handlePageChange={handlePageChange}
              />
            )}
          </MainPage>
        </div>
        {changePage && (
          <div className="absolute top-0 w-full">
            <MainPage
              toolbar={renderToolbar({
                title,
                isEdit,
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
                isAddMData,
              })}
            >
              <div className="flex justify-center">
                <div className="flex flex-col space-y-4 w-[80%]">
                  <div className="flex space-x-4">
                    <Label
                      id="NEWS_NO"
                      label="編號"
                      value={methods.watch('editMData.NEWS_NO')}
                    >
                      <Controller
                        name={`editMData.NEWS_NO`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="NEWS_NO"
                            field={field}
                            type="text"
                            value={field.value}
                            onBlur={() => {
                              field.onBlur();
                            }}
                            disabled={true}
                            clearButton={!isEdit}
                            maxLength={10}
                          />
                        )}
                      />
                    </Label>
                    <Label
                      id="NEWS_DATE"
                      label="公告日期"
                      value={methods.watch('editMData.NEWS_DATE')}
                    >
                      <Controller
                        name={`editMData.NEWS_DATE`}
                        control={control}
                        render={({
                          field: { onChange, onBlur, value, ref },
                        }) => (
                          <DatePicker
                            className="col-span-4 w-full border-2 px-2 py-1 rounded"
                            selected={
                              value
                                ? new Date(
                                    parseInt(value.slice(0, 3)) + 1911, // 西元年
                                    parseInt(value.slice(3, 5)) - 1, // 月份 (0-11)
                                    parseInt(value.slice(5, 7)), // 日期
                                  )
                                : null
                            }
                            onChange={(date) => {
                              const year = date.getFullYear() - 1911;
                              const month = String(
                                date.getMonth() + 1,
                              ).padStart(2, '0');
                              const day = String(date.getDate()).padStart(
                                2,
                                '0',
                              );
                              const formattedDate = `${year}${month}${day}`;
                              onChange(formattedDate); // 儲存格式 1130416
                            }}
                            onBlur={onBlur} // 失焦處理
                            dateFormat="yyyy/MM/dd" // 顯示格式
                            placeholderText="請選擇日期 (YYYY/MM/DD)"
                            ref={ref}
                          />
                        )}
                      />
                    </Label>
                  </div>
                  <div className="flex space-x-4">
                    <Label
                      id="NEWS_ISOVER"
                      label="手動下架"
                      className={''}
                      value={methods.watch('editMData.NEWS_ISOVER')}
                    >
                      <Controller
                        name={`editMData.NEWS_ISOVER`}
                        control={control}
                        render={({ field }) => (
                          <RadioGroup
                            className="col-span-2"
                            items={itemsRadio}
                            field={field}
                          />
                        )}
                      />
                    </Label>
                  </div>
                  <div className="flex space-x-4">
                    <Label
                      id="NEWS_TITLE"
                      label="標題"
                      value={methods.watch('editMData.NEWS_TITLE')}
                      text="編號不可空白"
                    >
                      <Controller
                        name={`editMData.NEWS_TITLE`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="NEWS_TITLE"
                            field={field}
                            type="text"
                            className={`col-span-4 w-1/2`}
                            value={field.value}
                            onBlur={() => {
                              field.onBlur();
                            }}
                            clearButton={!isEdit}
                            maxLength={40}
                          />
                        )}
                      />
                    </Label>
                    <Label
                      id="NEWS_WEIGHT"
                      label="權重(0~255)"
                      value={methods.watch('editMData.NEWS_WEIGHT')}
                    >
                      <Controller
                        name={`editMData.NEWS_WEIGHT`}
                        control={control}
                        render={({ field }) => (
                          <input
                            type="number"
                            className="col-span-4 w-full border-2 border-gray-400 px-2 py-1 rounded outline-none cursor-pointer focus:border-blue-400 focus:shadow-md"
                            {...field}
                            max={255}
                            min={0}
                            placeholder="0~255 (預設值:100)"
                          />
                        )}
                      />
                    </Label>
                  </div>
                  <div className="flex space-x-4">
                    <Label
                      id="NEWS_CONTENT"
                      label="內容"
                      value={methods.watch('editMData.NEWS_CONTENT')}
                      text="編號不可空白"
                    >
                      <Controller
                        name={`editMData.NEWS_CONTENT`}
                        control={control}
                        render={({ field }) => (
                          <textarea
                            id="NEWS_CONTENT"
                            {...field}
                            type="text"
                            className="w-full border-2 border-gray-400"
                            rows="10"
                            value={field.value !== undefined ? field.value : ''}
                          />
                        )}
                      />
                    </Label>
                  </div>
                  <div className="flex space-x-4">
                    <Label
                      id="NEWS_BDATE"
                      label="開始時間"
                      value={methods.watch('editMData.NEWS_BDATE')}
                      text="編號不可空白"
                    >
                      <Controller
                        name={`editMData.NEWS_BDATE`}
                        control={control}
                        render={({
                          field: { onChange, onBlur, value, ref },
                        }) => (
                          <DatePicker
                            className="col-span-4 w-full border-2 px-2 py-1 rounded"
                            selected={value ? new Date(value) : null} // 解析日期字串
                            onChange={(date) => {
                              onChange(format(date, "yyyy-MM-dd'T'HH:mm:ss"));
                            }}
                            onBlur={onBlur} // 失焦處理
                            timeInputLabel="Time:"
                            dateFormat="yyyy/MM/dd HH:mm:ss" // 顯示格式
                            placeholderText="請選擇日期 (YYYY-MM-DD)"
                            showTimeInput // 顯示時間選擇
                            ref={ref}
                          />
                        )}
                      />
                    </Label>
                    <Label
                      id="NEWS_EDATE"
                      label="結束時間"
                      value={methods.watch('editMData.NEWS_EDATE')}
                      text="公告日期不可空白"
                    >
                      <Controller
                        name={`editMData.NEWS_EDATE`}
                        control={control}
                        render={({
                          field: { onChange, onBlur, value, ref },
                        }) => (
                          <DatePicker
                            className="col-span-4 w-full border-2 px-2 py-1 rounded"
                            selected={value ? new Date(value) : null} // 解析日期字串
                            onChange={(date) => {
                              onChange(format(date, "yyyy-MM-dd'T'HH:mm:ss"));
                            }}
                            onBlur={onBlur} // 失焦處理
                            timeInputLabel="Time:"
                            dateFormat="yyyy/MM/dd HH:mm:ss" // 顯示格式
                            placeholderText="請選擇日期 (YYYY-MM-DD)"
                            showTimeInput // 顯示時間選擇
                            ref={ref}
                          />
                        )}
                      />
                    </Label>
                  </div>
                </div>
              </div>
            </MainPage>
          </div>
        )}
      </div>
    </FormProvider>
  );
};
export default SYSNEWS010;
