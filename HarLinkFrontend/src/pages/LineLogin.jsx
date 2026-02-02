import { useState, useRef, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faLock,
  faEye,
  faEyeSlash,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons';
import Input from '../components/Input';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { getToken, BASEURL, fetchData } from '../CustomHook/api';
import { getAccessToken } from '../CustomHook/func';
import { Controller, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useDispatch } from 'react-redux';
import { setPage } from '../store';
import { useSearchParams } from "react-router-dom";

const LineLogin = () => {
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = getAccessToken();
  const [isShowPassword, setIsShowPassword] = useState(false);
  const baseUrl = `LineLogin/Login`;
  const [captchaData, setCaptchaData] = useState({ url: '', sessionId: null });
  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    mode: 'onBlur',
    defaultValues: { PNO: 'ksi', PWD: '0000', CODE: '', sessionId: '' },
  });
  const buttonRef = useRef(null); // 用於獲取登入按鈕的引用

  const refreshLineLogin = useCallback(async () => {
    try {
      const response = await fetchData(baseUrl + '?code=' + code + '&state='+ state, 'GET');
      if (response && response.isSuccess) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          icon: 'success',
          title: '綁定成功',
        });
      } else {
        Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          icon: 'error',
          title: '綁定失敗',
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      navigate('/'); //跳轉頁面
      dispatch(setPage({ url_path: 'SYS', url: 'SYSNOTICE' })); //渲染指定頁面
    }
  }, []);

  useEffect(() => {
    refreshLineLogin(); // 頁面初次載入時獲取驗證碼
  }, [refreshLineLogin]);

  return (
    <div className="flex w-screen h-screen bg-gradient-to-br from-[#0396FF] via-[#76fef1] to-[#013a63] select-none">
      <div className="w-[500px] m-auto p-6 rounded-lg backdrop-blur-md gap-4 shadow-[0_10px_20px_3px_rgba(0,0,0,0.4)]">
        <div className="flex flex-col items-center max-w-72 m-auto gap-6">
          <h1 className="text-3xl">Line綁定</h1>
          <div className="w-full h-full gap-2 justify-items-start">
            <div className="relative h-full col-span-4">
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default LineLogin;
