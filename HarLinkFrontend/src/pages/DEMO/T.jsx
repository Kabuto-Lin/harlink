import { useState, useEffect } from 'react';
import Input from '../../components/Input';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import Dropdown from '../../components/Dropdown';
import Toolbar from '../../common/Toolbar';
import Modal from '../../components/Modal';
import Q from './Q';
import Button from '../../components/Button';
import { fetchData } from '../../CustomHook/api';
import { Controller, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import InputWithModel from '../../components/InputWithModel';
import { DatePicker, TimePicker, DateRangePicker } from '../../components/Calendar';

const T = () => {
  const tableInitData = {
    PASS_NO: '',
    PASS_NA: '',
  };

  const dropDownData = [
    {
      KEY: 'AI',
      DESC: 'AI-AI智慧協作',
    },
    {
      KEY: 'BASIC',
      DESC: 'BASIC-基本資料維護',
    },
    {
      KEY: 'CARE',
      DESC: 'CARE-智能關懷提醒',
    },
    {
      KEY: 'SAL',
      DESC: 'SAL-藥局產品自動推薦系統',
    },
  ];

  const [tableData, setTableData] = useState(tableInitData);
  const [showModal, setShowModal] = useState(false); //彈窗
  const token = localStorage.getItem('token');
  const {
    watch,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
  } = useForm({
    defaultValues: {
      PASS_NO: '',
      PASS_NA: '',
      opData: '',
      date: '',
    },
  });
  const [batchData, setBatchData] = useState();

  const openModal = () => {
    setShowModal(true);
  };

  useEffect(() => {
    const checkRow = localStorage.getItem('checkRow');
    const rowData = JSON.parse(checkRow);
    console.log(rowData);
    rowData && (setValue('PASS_NO', rowData.COMM_NO), setValue('PASS_NA', rowData.COMM_NA));
  }, [showModal]);

  const handleInputChange = (key) => (value) => {
    setTableData((prevData) => ({
      ...prevData,
      [key]: value,
    }));
  };

  const submit = async (data) => {
    // console.log('data', data)
    try {
      let newData = {
        pageSize: '150',
        currentPage: 1,
        sortFields: [],
        sortDirections: [],
        reportKind: 0,
        PASS_NO: data.PASS_NO,
        PASS_NA: data.PASS_NA,
        PASS_WD: '',
        NEWPASS_WD: '',
        prog_No: '',
        prog_Id: '',
        i18n: 'zh-tw',
      };

      const batchData = await fetchData('apiCOFAA029F/BatchOk', 'POST', token, newData);
      setBatchData(batchData);
      setTableData(tableInitData);
      localStorage.removeItem('checkRow');

      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        icon: 'success',
        title: '執行成功。',
      });
    } catch (err) {
      console.log(err.message);
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 4000,
        icon: 'warning',
        title: '送出失敗，請稍後再試。',
      });
    }
  };

  const handleSelect = (id) => {
    console.log(`Selected item with id ${id}`);
  };

  return (
    <div className="w-full h-full bg-white p-5">
      <Toolbar title=" T檔" className="px-6" />

      <div className="flex flex-col justify-around w-4/5 mx-auto px-4 py-6 gap-4">
        <div className="flex gap-2">
          <label htmlFor="PASS_NO" className="font-bold w-1/3 text-center leading-9">
            類別代碼
          </label>
          <Controller
            name="PASS_NO"
            control={control}
            render={({ field }) => (
              <InputWithModel
                id="PASS_NO"
                className="w-1/2"
                type="text"
                field={field}
                placeholder="請輸入類別代碼"
                handleClick={openModal}
              />
            )}
          />
        </div>

        <div className="flex gap-2">
          <label htmlFor="PASS_NA" className="font-bold w-1/3 text-center leading-9">
            類別名稱
          </label>
          <div className="w-3/6 relative">
            <Controller
              name="PASS_NA"
              control={control}
              render={({ field }) => (
                <Input id="PASS_NA" field={field} className="w-full" type="text" label="PASS_NA" />
              )}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <label htmlFor="store" className="font-bold w-1/3 text-center leading-10">
            系統別
          </label>
          <Controller
            name="opData"
            control={control}
            render={({ field }) => (
              <Dropdown
                id="opData"
                title="請選擇"
                field={field}
                data={dropDownData}
                position="bottom-left"
                onSelect={handleSelect}
                className="w-3/6"
              />
            )}
          />
        </div>

        <div className="flex gap-2">
          <label htmlFor="date" className="font-bold w-1/3 text-center leading-10">
            日期
          </label>
          <div className="w-3/6 relative">
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  field={field}
                  value={field.value}
                  setValue={() => {}}
                  onChange={(date) => field.onChange(date)}
                  className="w-full"
                  placeholder="請選擇日期"
                />
              )}
            />
          </div>
        </div>
        <Button
          leftIcon={faCheck}
          label="開始"
          className="bg-primary  text-white mx-auto mt-8 w-40"
          onClick={handleSubmit((data) => submit(data))}
        />
      </div>
      <Modal show={showModal} setShow={setShowModal} title="請查詢條件" footer="false">
        {/* <div className="relative w-[1000px] h-[600px] "> */}
        <Q setShow={setShowModal} className="relative w-[1000px] h-[600px] overflow-y: auto;" />
        {/* </div> */}
      </Modal>
    </div>
  );
};
export default T;
