/* 
  程式名稱: SYSPAS020 - 使用者密碼變更
  系統代號: SYS
  作    者: 俊宏
  異動記錄:
  Date        PG         Memo
  ---------   ---------  -------------------------

*/
import { useState, useEffect } from 'react';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { swalErrorMsg } from '../../CustomHook/alert';
import { fetchData } from '../../CustomHook/api';
import Swal from 'sweetalert2';
import { getAccessToken, validationRules } from '../../CustomHook/func';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setPage } from '../../store';
const SYSPAS020 = () => {
  const progApi = 'apiSYSPAS020';
  const title = '使用者密碼變更';
  const token = getAccessToken();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const methods = useForm({
    mode: 'onBlur', // 設置驗證模式為 onBlur
    defaultValues: {
      PASS_NO: '',
      PASS_NA: '',
      OLDPASS_WD: '',
      NEWPASS_WD: null,
      NEWPASS_WD_CHECK: null,
      pageSize: 150,
      currentPage: 1,
      sortFields: null,
      sortDirections: null,
      reportKind: 0,
    },
  });
  const {
    handleSubmit,
    control,
    formState: { isDirty, errors },
  } = methods;

  const submit = async (data) => {
    // console.log('data', data)
    try {
      var message = '';
      if (data.NEWPASS_WD.length < 8) {
        message += '密碼長度必須大於8';
        return;
      }
      if (data.NEWPASS_WD != data.NEWPASS_WD_CHECK) {
        message = +'新密碼兩次輸入不一樣！';
        return;
      }
      if (data.NEWPASS_WD == data.OLDPASS_WD && data.NEWPASS_WD == data.NEWPASS_WD_CHECK) {
        message += '[新密碼]與[原密碼]不可相同！';
        return;
      }

      if (message != '') {
        Swal.fire({
          title: message,
          icon: 'warning',
          timer: 2500,
          confirmButtonText: '確定',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      const newData = {
        name: 'SYSPASMI',
        oldRow: {
          PASS_NO: data.PASS_NO,
          NEWPASS_WD: data.NEWPASS_WD,
          OLDPASS_WD: data.OLDPASS_WD,
        },
      };

      const batchData = await fetchData(`${progApi}/QuUpdate`, 'POST', newData);

      Swal.fire({
        title: '密碼變更成功',
        text: '系統即將登出，請稍候...',
        icon: 'success',
        timer: 3000,
        timerProgressBar: true,
        allowOutsideClick: false,
        allowEscapeKey: false,
        allowEnterKey: false,
        backdrop: true,
        confirmButtonText: '立即登出',
        confirmButtonColor: '#3b82f6',
        didClose: () => {
          onLogout();
        },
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

  const fetchInitData = async () => {
    try {
      const result = await fetchData(`${progApi}/Init`, 'GET');
      if (result?.searchData) {
        // 遍歷 result.searchData 並設置每個 field 的值
        Object.entries(result.searchData).forEach(([key, value]) => {
          methods.setValue(key, value);
        });
      }
    } catch (err) {
      console.log(err.message);
      swalErrorMsg();
    }
  };

  /* 欄位驗證使用 */
  useEffect(() => {
    if (Object.keys(errors || {}).length > 0) {
      collectErrors(errors);
    }
  }, [errors.OLDPASS_WD, errors.NEWPASS_WD, errors.NEWPASS_WD_CHECK]);
  const collectErrors = (errors) => {
    const errorMessages = [];
    for (const key in errors) {
      if (errors[key]) {
        const label = document.querySelector(`label[for="${key}"]`);
        const labelName =
          label.lastChild.nodeType === Node.TEXT_NODE ? label.lastChild.textContent.trim() : '';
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

  useEffect(() => {
    fetchInitData();
  }, []);
  const onLogout = async () => {
    // const res = await logout();
    localStorage.removeItem('userData');
    // Swal.fire({
    //   title: res.message,
    //   icon: "success",
    //   timer: 2000,
    //   confirmButtonText: "確定",
    //   confirmButtonColor: "#3b82f6",
    // });
    navigate('/login');
    dispatch(setPage({ url_path: 'SYS', url: 'SYSNEWS020' }));
  };
  return (
    <FormProvider {...methods}>
      <div className="w-full h-full bg-white p-5">
        <Toolbar title={title} className="px-6" />

        <div className="flex flex-col justify-around w-2/5 mx-auto px-4 py-6 gap-4">
          <div className="flex gap-2">
            <label htmlFor="PASS_NO" className="font-bold w-1/3 leading-9 text-right text-red-500">
              帳號
            </label>
            <div className="w-3/6 relative">
              <Controller
                name="PASS_NO"
                control={control}
                render={({ field }) => (
                  <Input
                    id="PASS_NO"
                    field={field}
                    className="w-full"
                    type="text"
                    label="PASS_NO"
                    disabled={true}
                    clearButton={false}
                  />
                )}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <label htmlFor="PASS_NA" className="font-bold w-1/3 leading-9 text-right">
              使用者名稱
            </label>
            <div className="w-3/6 relative">
              <Controller
                name="PASS_NA"
                control={control}
                render={({ field }) => (
                  <Input
                    id="PASS_NA"
                    field={field}
                    className="w-full"
                    type="text"
                    label="PASS_NA"
                    disabled={true}
                    clearButton={false}
                  />
                )}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <label htmlFor="OLDPASS_WD" className="font-bold w-1/3 leading-9 text-right">
              原始密碼
            </label>
            <div className="w-3/6 relative">
              <Controller
                name="OLDPASS_WD"
                control={control}
                rules={validationRules(1, 20, true, false, false, false, false, true)}
                render={({ field }) => (
                  <Input
                    id="OLDPASS_WD"
                    field={field}
                    type="password"
                    label="OLDPASS_WD"
                    className={`w-full col-span-4 w-1/2 ${
                      errors?.OLDPASS_WD ? 'border-red-500' : ''
                    }`}
                    value={field.value}
                    onBlur={() => {
                      field.onBlur();
                    }}
                    maxLength={20}
                  />
                )}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <label htmlFor="NEWPASS_WD" className="font-bold w-1/3 leading-9 text-right">
              新密碼
            </label>
            <div className="w-3/6 relative">
              <Controller
                name="NEWPASS_WD"
                control={control}
                rules={validationRules(1, 20, true, false, false, false, false, true)}
                render={({ field }) => (
                  <Input
                    id="NEWPASS_WD"
                    field={field}
                    type="password"
                    label="NEWPASS_WD"
                    className={`w-full col-span-4 w-1/2 ${
                      errors?.NEWPASS_WD ? 'border-red-500' : ''
                    }`}
                    value={field.value}
                    onBlur={() => {
                      field.onBlur();
                    }}
                    maxLength={20}
                  />
                )}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <label htmlFor="NEWPASS_WD_CHECK" className="font-bold w-1/3 leading-9 text-right">
              密碼確認
            </label>
            <div className="w-3/6 relative">
              <Controller
                name="NEWPASS_WD_CHECK"
                control={control}
                rules={validationRules(1, 20, true, false, false, false, false, true)}
                render={({ field }) => (
                  <Input
                    id="NEWPASS_WD_CHECK"
                    field={field}
                    type="password"
                    label="NEWPASS_WD_CHECK"
                    className={`w-full col-span-4 w-1/2 ${
                      errors?.NEWPASS_WD_CHECK ? 'border-red-500' : ''
                    }`}
                    value={field.value}
                    onBlur={() => {
                      field.onBlur();
                    }}
                    maxLength={20}
                  />
                )}
              />
            </div>
          </div>
          <Button
            leftIcon={faCheck}
            label="變更"
            className="bg-blue-500  text-white mx-auto mt-8 w-40"
            onClick={handleSubmit((data) => submit(data))}
          />
        </div>
      </div>
    </FormProvider>
  );
};
export default SYSPAS020;
