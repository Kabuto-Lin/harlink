/* 
  程式名稱: SYSNEWS020 - 系統公佈欄畫面
  系統代號: SYS
  作    者: 俊宏
  異動記錄:
  Date        PG         Memo
  ---------   ---------  -------------------------

*/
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

const SYSNEWS020 = () => {
  const progNo = 'SYSNEWS020';
  const title = '系統公佈欄';
  const masterColumns = [
    { header: '狀態', field: 'ISREAD', width: 'w-[100px]' },
    { header: '公告日期', field: 'NEWS_DATE', width: 'min-w-[150px]' },
    { header: '標題', field: 'NEWS_TITLE', width: 'min-w-[150px]' },
    { header: '內容', field: 'NEWS_CONTENT', width: 'min-w-[200px]' },
    { header: '管理員', field: 'CRT_USERNA', width: 'min-w-[150px]' },
  ];

  const [searchData, setSearchData] = useState([]); // API拿回的整包資料
  const [currentPage, setCurrentPage] = useState(1); //設定切換資料時分頁回到第1頁
  const methods = useForm({
    defaultValues: {
      radioOption: '0', // 預設值
    },
  });
  const { handleSubmit, control } = methods;
  const [itemsPerPage, setItemsPerPage] = useState(10); // 預設表格每頁顯示筆數

  const dispatch = useDispatch(); // redux
  const notice = useSelector((state) => state.notifications.notice); //通知的數量

  const jumpPage = [
    {
      url: 'ESIGN0070F',
      url_path: 'ESIGN',
    },
    {
      url: 'ESIGN0080F',
      url_path: 'ESIGN',
    },
    {
      url: 'ESIGN0090F',
      url_path: 'ESIGN',
    },
  ];

  const fetchDataAsync = async (data) => {
    try {
      //建立SignalR
      const signalRService = new SignalRService(
        getUserData()?.PNO?.toUpperCase() || '',
        dispatch,
      );
      signalRService.startConnection();

      // console.log('data:', data);
      if (data === undefined) data = methods.getValues('radioOption'); // radioOption的值
      if (data === ' ') data = ''; // radioOption的值

      const datas = {
        ISREAD: data,
      };
      const searchData = await fetchData('apiSYSNEWS020/Search', 'POST', datas);
      setSearchData(searchData.masterData);
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };

  useEffect(() => {
    //•	取得案件數量
    //dispatch(fetchNotifications());
    fetchDataAsync();
  }, []);

  /* 全域搜尋 */
  const handleSearch = (data) => {
    // 這個data是搜尋欄的值
    fetchDataAsync(data.radioOption);
  };

  // 開啟Modal
  const onDoubleClick = (row) => {
    // console.log(row);
    localStorage.setItem('checkRow', JSON.stringify(row));
    // setShow && setShow(false)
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
      <Toolbar title="待辦事項" className="px-6" />
      <div className="flex flex-col items-start mx-auto px-4 py-4 gap-4">
        <div className="flex gap-2">
          <Button
            leftIcon={faFileSignature}
            label={`未審核 ${notice.UnReviewed}`}
            className=""
            onClick={() => dispatch(setPage(jumpPage[0]))}
          />
          <Button
            leftIcon={faUserFriends}
            label={`會辦 ${notice.WillDo}`}
            className=""
            onClick={() => dispatch(setPage(jumpPage[1]))}
          />
          <Button
            leftIcon={faBell}
            label={`通知 ${notice.Notify}`}
            className=""
            onClick={() => dispatch(setPage(jumpPage[2]))}
          />
        </div>
      </div>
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
                      checked={field.value === '0'}
                      onChange={() => field.onChange('0')}
                      value="0"
                    />
                    未讀
                  </label>
                  <label>
                    <input
                      type="radio"
                      id="radio2"
                      checked={field.value === '1'}
                      onChange={() => field.onChange('1')}
                      value="1"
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
export default SYSNEWS020;
