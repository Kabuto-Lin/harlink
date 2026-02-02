import { useState, useEffect } from 'react';
import Input from '../../components/Input';
import Dropdown from '../../components/Dropdown';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import { fetchData, BASEURL } from '../../CustomHook/api';
import { faFilePdf, faEye } from '@fortawesome/free-solid-svg-icons';
import { useForm, Controller } from 'react-hook-form';
import { handlePreview, handleDownloadFile } from '../../CustomHook/func';
import { swalFailedMsg } from '../../CustomHook/alert';
import Swal from 'sweetalert2';
import { useDispatch } from 'react-redux';
import { setLoading } from '../../store';
import RadioGroup from '../../components/Radio';

const R = () => {
  const initSearchData = {
    pageSize: 150,
    currentPage: 1,
    sortFields: null,
    sortDirections: null,
    reportKind: 0, //動作: 預覽/下載PDF...
    FUND: '000',
    YEAR: '11306',
    FLAG: '1',
    ALL: '1',
    PAGE: '1',
  };

  const progApi = 'apiSYSCOMMI';
  const printType = { PREVIEW: 0, PDF: 1, XLS: 2, ODS: 3, DOC: 4, ODT: 5 };
  const token = localStorage.getItem('token');
  const [dropDownData, setDropDownData] = useState([]);
  const dispatch = useDispatch(); // redux
  const { setValue, handleSubmit, control } = useForm({
    defaultValues: {
      FUND: '',
      YEAR: '11306',
      sex: '0',
    },
  });

  const itemsRadio = [
    //Radio的選項
    {
      text: '男',
      value: '1',
      disabled: false,
    },
    {
      text: '女',
      value: '0',
      disabled: false,
    },
  ];

  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const initData = await fetchData(`${progApi}/Init`, 'GET');
        setDropDownData(initData.opData['COMSYS_ID']);
      } catch (err) {
        console.error('Error fetching initial data:', err.message);
        Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          icon: 'warning',
          title: err.message,
        });
      }
    };

    if (token) {
      fetchInitData();
    }
  }, [token, setDropDownData]);

  const handlePrint = async (data, type) => {
    const updatedSearchData = {
      ...initSearchData,
      ...data,
      reportKind: printType[type],
    };

    try {
      dispatch(setLoading(true));
      const printData = await fetchData(`${progApi}/Print`, 'POST', updatedSearchData);
      console.log(printData);

      const url = `${BASEURL}PrintServer/DownloadFile?SaveName=${printData.RptTitle}&&FileName=${printData.RptFileName}`;

      if (type === 'PREVIEW') {
        handlePreview(url);
      } else {
        handleDownloadFile(url, printData.RptTitle, swalFailedMsg);
      }
    } catch (err) {
      console.error('Error printing the file:', err.message);
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        icon: 'warning',
        title: '操作失敗，請稍後重試。',
      });
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="w-full h-full bg-white p-5">
      <Toolbar title=" R檔" className="px-6" />

      <div className="flex flex-col items-center w-4/5 mx-auto px-4 py-6 gap-4">
        <div className="w-2/3">
          <div className="flex gap-2 w-full">
            <label htmlFor="fund" className="font-bold w-1/3 text-center leading-10">
              基金別
            </label>
            {dropDownData.length > 0 && (
              <Controller
                name={`FUND`}
                control={control}
                render={({ field }) => (
                  <Dropdown
                    id="fund"
                    field={field}
                    title="請選擇"
                    data={dropDownData}
                    position="bottom-left"
                    // onSelect={handleSelect}
                    className="w-full"
                    label="FUND"
                    setValue={setValue}
                    addInputWithFilter={true}
                  />
                )}
              />
            )}
          </div>
          <div className="flex gap-2 w-full mt-5">
            <label htmlFor="year" className="font-bold w-1/3 text-center leading-10">
              年度
            </label>
            <Controller
              name={`YEAR`}
              control={control}
              render={({ field }) => (
                <Input
                  id="year"
                  className="w-full"
                  type="text"
                  field={field}
                  placeholder="11306"
                  label="YEAR"
                />
              )}
            />
          </div>
          <div className="flex gap-2 w-full mt-5 ">
            <Controller
              name="sex"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <>
                  <label htmlFor="sex" className="font-bold w-1/3 text-center leading-10 ">
                    性別
                  </label>
                  <RadioGroup className="w-full" items={itemsRadio} field={field} />
                </>
              )}
            />
          </div>
        </div>

        <div className="flex">
          <Button
            className="bg-primary text-white mt-8 w-40 mx-5"
            label="預覽"
            leftIcon={faEye}
            onClick={handleSubmit((data) => handlePrint(data, 'PREVIEW'))}
          />
          <Button
            className="bg-primary text-white mt-8 w-40 mx-5"
            label="另存PDF"
            leftIcon={faFilePdf}
            onClick={handleSubmit((data) => {
              handlePrint(data, 'PDF');
            })}
          />
          <Button
            className="bg-primary text-white mt-8 w-40 mx-5"
            label="測試"
            leftIcon={faFilePdf}
            onClick={handleSubmit((data) => console.log(data))}
          />
        </div>
      </div>
    </div>
  );
};
export default R;
