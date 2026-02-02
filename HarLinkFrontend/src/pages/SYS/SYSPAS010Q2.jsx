/* 
  程式名稱: SYSPAS010Q2 - 程式代碼查詢
  系統代號: SYS
  作    者: 俊宏
  異動記錄:
  Date        PG         Memo
  ---------   ---------  -------------------------

*/
import { useEffect, useState, useContext } from 'react';
import MainPage from '../../common/MainPage';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Table from '../../components/Table';
import Input from '../../components/Input';
import { QuModalContext } from '../../components/QuModal';
import {
  faMagnifyingGlass,
  faCircleXmark,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons';
import { Controller, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { fetchData } from '../../CustomHook/api';

const SYSPAS010Q2 = () => {
  const progApi = 'apiSYSPAS010Q2';
  const title = '系統公佈欄';
  //彈窗需要的變數
  const {
    setShow,
    sender,
    initialValue,
    quModalCallbackedEvent,
    isMultiSelect = false,
    optionalControls,
  } = useContext(QuModalContext) || {};

  const masterColumns = [
    !isMultiSelect
      ? {
          header: '選取',
          template: 'actions',
          width: 'min-w-[50px]',
          actions: ['onExport'],
        }
      : { header: '選取', template: 'checkbox', width: 'min-w-[50px]' },
    { header: '上目錄', field: 'UP_PROG_NA', width: 'w-[150px]' },
    { header: '程式代碼', field: 'PROG_NO', width: 'w-[100px]' },
    { header: '程式名稱', field: 'PROG_NA', width: 'w-[250px]' },
    { header: '系統代碼', field: 'SYS_ID', width: 'w-[100px]' },
    { header: '系統別', field: 'SYS_ID_C', width: 'w-[200px]' },
  ];

  const [searchData, setSearchData] = useState([]);
  const methods = useForm({
    defaultValues: {
      ID: '',
      PROG_NOA: '',
      PROG_NA: '',
      SYS_ID: '',
      opData: '',
      masterData: [],
    },
  });
  const { handleSubmit, getValues, setValue, reset, formState, control } =
    methods;
  const [currentPage, setCurrentPage] = useState(1);

  const customActions = {
    onExport: {
      handler: (row) => {
        // 處理自訂義動作
        quModalCallbackedEvent({ sender: sender, row: row });
        setShow && setShow(false);
      },
    },
  };

  // 清除搜尋欄內容
  useEffect(() => {
    if (formState.isSubmitSuccessful) {
      reset();
    }
  }, [formState, reset]);

  // 初始加載數據
  useEffect(() => {
    const fetchDataAsync = async () => {
      try {
        const data = await fetchData(`${progApi}/Search`, 'POST', {});
        setSearchData(data.masterData);
        reset((prevData) => ({
          ...prevData,
          masterData: data.masterData,
          opData: data.opData,
        }));
      } catch (err) {
        console.log(err.message);
        Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 4000,
          icon: 'warning',
          title: '資料異常，請聯絡系統管理員協助處理。',
        });
      }
    };
    fetchDataAsync();
  }, []);

  // 搜尋事件
  const handleSearch = async (data) => {
    try {
      const searchData = await fetchData(`${progApi}/Search`, 'POST', data);
      reset((prevData) => ({ ...prevData, masterData: searchData.masterData }));
      setSearchData(searchData.masterData);
    } catch (err) {
      console.error('搜尋時發生錯誤:', err.message);
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 4000,
        icon: 'warning',
        title: '搜尋時發生錯誤，請聯絡系統管理員協助處理。',
      });
    }
  };
  // 設定表格資料
  useEffect(() => {
    const tempData =
      searchData.length > 0
        ? searchData.map((item) => ({
            ...item,
          }))
        : [];
    setValue('masterData', tempData);
  }, [searchData]);

  // 表格行點擊事件
  const onClick = (row) => {
    if (isMultiSelect) {
      const temp = getValues('masterData').map((item) => {
        if (item.id === row.id) {
          item.isChecked = !item.isChecked;
        }
        return item;
      });
      setValue('masterData', temp);
    }
  };
  // 表格行雙擊事件
  const onDoubleClick = (row) => {
    if (!isMultiSelect) {
      quModalCallbackedEvent({ sender: sender, row: row });
      setShow && setShow(false);
    }
  };

  //#region Toolbar template
  const startTemplate = (
    <Button
      leftIcon={faMagnifyingGlass}
      label="搜尋"
      className="w-[104px]"
      onClick={handleSubmit(handleSearch)}
    />
  );

  const endIndexTemplate = (
    <div className="flex flex-row">
      {isMultiSelect ? (
        <Button
          leftIcon={faCircleCheck}
          label="確定"
          className="w-[104px] mr-2"
          onClick={handleSubmit((data) => {
            quModalCallbackedEvent({
              sender: sender,
              row: data.masterData.filter((item) => item.isChecked),
            });
            setShow(false);
          })}
        />
      ) : (
        <></>
      )}
      <Button
        leftIcon={faCircleXmark}
        label="離開"
        className="w-[104px]"
        onClick={() => setShow(false)}
      />
    </div>
  );

  //#endregion
  return (
    <div className={`relative flex justify-center`}>
      <div>
        <MainPage
          toolbar={
            <Toolbar
              title={title}
              start={startTemplate}
              end={endIndexTemplate}
            />
          }
        >
          <div className="flex flex-wrap gap-4 mb-5">
            <div className="flex items-center gap-2 flex-1">
              <label
                htmlFor="ID"
                className="w-auto text-right whitespace-nowrap"
              >
                程式ID
              </label>
              <Controller
                name="ID"
                control={control}
                render={({ field }) => (
                  <Input
                    id="ID"
                    type="text"
                    className="w-full"
                    field={field}
                    placeholder="請輸入程式ID"
                    clearButton
                  />
                )}
              />
            </div>
            <div className="flex items-center gap-2 flex-1">
              <label
                htmlFor="PROG_NOA"
                className="w-auto text-right whitespace-nowrap"
              >
                程式代碼
              </label>
              <Controller
                name="PROG_NOA"
                control={control}
                render={({ field }) => (
                  <Input
                    id="PROG_NOA"
                    type="text"
                    className="w-full"
                    field={field}
                    placeholder="請輸入程式代碼"
                    clearButton
                  />
                )}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mb-5">
            <div className="flex items-center gap-2 flex-1">
              <label
                htmlFor="PROG_NA"
                className="w-auto text-right whitespace-nowrap"
              >
                程式名稱
              </label>
              <Controller
                name="PROG_NA"
                control={control}
                render={({ field }) => (
                  <Input
                    id="PROG_NA"
                    type="text"
                    className="w-full"
                    field={field}
                    placeholder="請輸入程式名稱"
                    clearButton
                  />
                )}
              />
            </div>
            <div className="flex items-center gap-2 flex-1">
              <label
                htmlFor="SYS_ID"
                className="w-auto text-right whitespace-nowrap"
              >
                系統代碼
              </label>
              <Controller
                name="SYS_ID"
                control={control}
                render={({ field }) => (
                  <Input
                    id="SYS_ID"
                    type="text"
                    className="w-full"
                    field={field}
                    placeholder="請輸入系統代碼"
                    clearButton
                  />
                )}
              />
            </div>
          </div>
          {/* {searchData && tempValue.length > 0 && ( */}
          <div className="overflow-y-auto">
            <Table
              tableName="masterData"
              methods={methods}
              columns={masterColumns}
              data={getValues('masterData')}
              handleClick={onClick}
              handleDoubleClick={onDoubleClick}
              currentPage={0}
              setCurrentPage={setCurrentPage}
              isShowButtonPanel={false}
              showPagination={false}
              customActions={customActions}
            />
          </div>
          {/* )} */}
        </MainPage>
      </div>
    </div>
  );
};

export default SYSPAS010Q2;
