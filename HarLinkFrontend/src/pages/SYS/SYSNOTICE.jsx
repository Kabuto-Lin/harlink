// 程式名稱: 系統通知
// 系統代號: SYSNOTICE
// 作    者: SHENG LUN
// 異動記錄:
// Date         PG          Memo
// ----------   ----------  -------------------------
import { useState, useEffect } from 'react';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Table from '../../components/Table';
import { useForm, Controller } from 'react-hook-form';
import {
  faFileSignature,
  faUserFriends,
  faBell,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons';
import { swalErrorMsg } from '../../CustomHook/alert';
import { fetchData } from '../../CustomHook/api';
import { useDispatch, useSelector } from 'react-redux';
//import { setPage, fetchNotifications } from '../../store';
import { doQuOther, newDeltaQuOther } from '../../CustomHook/cust';
import { getUserData } from '../../CustomHook/func';
//import SignalRService from '../../CustomHook/SignalRService';

const SYSNOTICE = () => {
  const progApi = 'SYSNOTICE';
  const title = '系統通知';
  const masterColumns = [
    {
      header: '狀態',
      field: 'READYN',
      width: 'max-w-[40px]',
      template: 'custom',
      customRender: (row) => (<div className="text-center">{row['READYN']==='y'?'已讀':'未讀'}</div>),
    },
    {
      header: '日期',
      field: 'CRT_DATE',
      width: 'max-w-[80px]',
      template: 'custom',
      customRender: (row) => (
        <div className="text-center">
            {row['CRT_DATE']?row['CRT_DATE'].toString().split('T')[0]:''}
        </div>
        ),
    },
    {
      header: '類型',
      field: 'ALERTKIND',
      width: 'max-w-[80px]',
      template: 'custom',
      customRender: (row) => (
        <div className="text-center">
            {row['ALERTKIND']===1?'葉稻熱病':(row['ALERTKIND']===2?'褐飛蝨':'IOT')}
        </div>),
    },
    { header: '標題', field: 'NOTICETITLE', width: 'max-w-[150px]' },
    {
      header: '內容',
      field: 'NOTICEMESSAGE',
      width: 'min-w-[450px]',
      template: 'custom',
      customRender: (row) => (
        <div className="text-center">
            {row['NOTICEMESSAGE']?row['NOTICEMESSAGE'].toString().replace('\\n',''):""}
        </div>),
    },
  ];

  const [selectedRowId, setSelectedRowId] = useState(0); // Table內選中的Row
  const [statusYN, setStatusYN] = useState('n');
  const [searchData, setSearchData] = useState([]); // API拿回的整包資料
  const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁
  const methods = useForm({
    defaultValues: {
      radioOption: 'n', // 預設值
    },
  });
  const { handleSubmit, control } = methods;
  const [itemsPerPage, setItemsPerPage] = useState(10); // 預設表格每頁顯示筆數

  const dispatch = useDispatch(); // redux

  const fetchDataAsync = async (data) => {
    try {
      if (data === undefined) data = methods.getValues('radioOption'); // radioOption的值
      if (data === ' ') data = ''; // radioOption的值
      setStatusYN(data);
      const datas = {
        READYN: data,
      };
      const searchData = await fetchData('SYSNOTICE/Search', 'POST', datas);
      setSearchData(searchData.masterData);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };

  /* 全域搜尋 */
  const handleSearch = (data) => {
    // 這個data是搜尋欄的值
    fetchDataAsync(data.radioOption);
  };

  const fetchLineLoginAsync = async () => {
    try {
      const res = await fetchData('LineLogin/Index', 'GET');
      window.location.href = res.Result;
      console.log(res.Result);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };
  
  useEffect(() => {
    fetchDataAsync('n');
  }, []);

  // 開啟Modal
  const onDoubleClick = async (row) => {
    const result = await fetchData(`${progApi}/Read?NOTICEID=` + row.NOTICEID, 'GET');
      Swal.fire({
        title: '已讀成功',
        icon: 'success',
        timer: 2500,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    fetchDataAsync(statusYN);
  };

  // 控制分頁數量
  const handlePageChange = (page, newItemsPerPage) => {
    setCurrentPage(page);
    setItemsPerPage(newItemsPerPage);
    if (setSelectedRowId) {
      setSelectedRowId((page - 1) * newItemsPerPage);
    }
  };

  return (
    <div className="w-full h-full bg-white p-5">
      <Toolbar title={title} />
      <div className="flex gap-4 w-full flex-col">
        <div className="flex">
          <div className="flex gap-4 leading-10 ml-4">
            <Controller
              name="radioOption"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <>
                  <label>
                    <input
                      type="radio"
                      id="radio0"
                      checked={field.value === ' '}
                      onChange={() => field.onChange(' ')}
                      value=" "
                    />
                    全部
                  </label>
                  <label>
                    <input
                      type="radio"
                      id="radio1"
                      checked={field.value === 'n'}
                      onChange={() => field.onChange('n')}
                      value="n"
                    />
                    未讀
                  </label>
                  <label>
                    <input
                      type="radio"
                      id="radio2"
                      checked={field.value === 'y'}
                      onChange={() => field.onChange('y')}
                      value="y"
                    />
                    已讀
                  </label>
                </>
              )}
            />
          </div>
          <Button
            leftIcon={faMagnifyingGlass}
            label="查詢"
            className="mx-4"
            onClick={handleSubmit((data) => handleSearch(data))}
          />
          <Button
            label="Line綁定"
            className="mx-4"
            onClick={() => fetchLineLoginAsync()}
          />
        </div>
        <div>
          {/* <div className=" bg-white"> */}
          <div className="overflow-y-auto">
            <Table
              methods={methods}
              columns={masterColumns}
              data={searchData}
              setValue={setSearchData}
              handleDoubleClick={onDoubleClick}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              isShowButtonPanel={false}
              itemsPerPage={itemsPerPage}
              handlePageChange={handlePageChange}
            />
          </div>
          {/* </div> */}
        </div>
      </div>
    </div>
  );
};
export default SYSNOTICE;
