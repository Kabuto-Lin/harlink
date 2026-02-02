import { useEffect, useState } from 'react';
import MainPage from '../../common/MainPage';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Table from '../../components/Table';
import { globalFilter } from '../../CustomHook/func';
import Input from '../../components/Input';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { fetchData } from '../../CustomHook/api';
import { Controller, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';

const Q = ({ setShow, className }) => {
  const masterColumns = [
    { header: 'NO', field: 'COMM_NO', width: 'w-[120px]' },
    { header: 'NA', field: 'COMM_NA', width: 'min-w-[180px]' },
    { header: '更新時間', field: 'UPD_DATE', width: 'min-w-[150px]' },
    { header: '建立時間', field: 'CRT_DATE', width: 'min-w-[150px]' },
  ];

  const [searchData, setSearchData] = useState();
  const [tempValue, setTempValue] = useState([]); //儲存前M檔資料
  // const [globalFilterValue, setGlobalFilterValue] = useState("") //全域搜尋關鍵字
  const selectedRow = tempValue?.filter((item) => item.isChecked); //選取的row
  const methods = useForm({ defaultValues: { PASS_NO: '' } });
  const { handleSubmit, reset, formState, control } = methods;
  const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁

  // 清除搜尋欄內容
  useEffect(() => {
    if (formState.isSubmitSuccessful) {
      reset({ PASS_NO: '' });
    }
  }, [formState, reset]);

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
        const searchData = await fetchData('apiSYSCOMMI/Search', 'POST', data);
        setSearchData(searchData);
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

  /* 全域搜尋 */
  // const filteredData = globalFilter(searchData?.masterData, globalFilterValue);

  /* 接到searchData後 setTempValue */
  useEffect(() => {
    const tempData = searchData?.masterData.map((item) => {
      return { ...item, id: crypto.randomUUID() };
    });
    setTempValue(tempData);
  }, [searchData]);

  /* row點擊事件 */
  const onClick = (rowData) => {
    console.log('rowData>>', rowData);
    console.log('rowData ID>>', rowData.id);
  };

  /* 全域搜尋 */
  const handleSearch = (data) => {
    // 這個data是搜尋欄的值

    const filteredData = globalFilter(searchData?.masterData, data['PASS_NO']);

    const tempData = filteredData?.map((item) => {
      return { ...item, id: crypto.randomUUID() };
    });

    setTempValue(tempData);
  };

  // 當使用T檔打開Q檔時用到
  const onDoubleClick = (row) => {
    localStorage.setItem('checkRow', JSON.stringify(row));
    setShow && setShow(false);
  };

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button
        leftIcon={faMagnifyingGlass}
        label="搜尋"
        className="w-[104px]"
        onClick={handleSubmit(handleSearch)}
      />
      <Controller
        name="PASS_NO"
        control={control}
        render={({ field }) => (
          <Input
            type="text"
            className="col-span-4"
            field={field}
            placeholder="Search..."
            clearButton
            label="PASS_NO"
          />
        )}
      />
    </div>
  );
  //#endregion

  return (
    <div className={`relative flex justify-end ${className}`}>
      <div className=" absolute top-0 w-full">
        <MainPage toolbar={<Toolbar title=" Q檔" start={startTemplate} />}>
          {searchData && tempValue && (
            <div className="overflow-y-auto">
              <Table
                methods={methods}
                columns={masterColumns}
                data={tempValue}
                setValue={setTempValue}
                handleDoubleClick={onDoubleClick}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
              />
            </div>
          )}
        </MainPage>
      </div>
    </div>
  );
};
export default Q;
