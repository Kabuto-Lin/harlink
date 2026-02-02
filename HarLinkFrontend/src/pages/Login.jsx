import { useState, useRef, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faLock,
  faEye,
  faEyeSlash,
  faRotateRight,
  faShield,
} from '@fortawesome/free-solid-svg-icons';
import Input from '../components/Input';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { getToken, BASEURL } from '../CustomHook/api';
import { getAccessToken } from '../CustomHook/func';
import { Controller, useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useDispatch } from 'react-redux';
import { setPage } from '../store';
import bgImage from '../assets/login-bg.jpg';
import logoTitle from '../assets/login-title.png';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = getAccessToken();
  const [isShowPassword, setIsShowPassword] = useState(false);
  const baseCaptchaUrl = `${BASEURL}Auth/GetCaptcha`; // 驗證碼圖片的URL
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

  const refreshCaptcha = useCallback(async () => {
    try {
      const response = await fetch(baseCaptchaUrl);
      const contentDisposition = response.headers.get('Content-Disposition');
      let sessionId;

      if (contentDisposition) {
        // 從Content-Disposition中分解出sessionId
        const filenameMatch = contentDisposition.match(/filename\*?=['"]?([^;'"]+)['"]?/);
        filenameMatch && (sessionId = filenameMatch[1]);
      }

      if (sessionId) {
        // 使用 Blob 和 URL.createObjectURL 來創建一個唯一的 URL
        const blob = await response.blob();
        const imageUrl = URL.createObjectURL(blob);

        setCaptchaData({
          url: imageUrl,
          sessionId: sessionId,
        });
      } else {
        console.error('No valid session ID found in Content-Disposition');
      }
    } catch (error) {
      console.error('Error fetching captcha:', error);
    }
  }, []);

  useEffect(() => {
    refreshCaptcha(); // 頁面初次載入時獲取驗證碼

    // 清理函數
    return () => {
      if (captchaData.url) {
        URL.revokeObjectURL(captchaData.url);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshCaptcha]);

  const fetchToken = async (data) => {
    try {
      const result = await getToken(data);
      localStorage.setItem('userData', JSON.stringify(result));
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        icon: 'success',
        title: '登入成功',
      });
      navigate('/'); //跳轉頁面
      dispatch(setPage({ url_path: 'agd', url: 'AGD001Q' })); //渲染指定頁面(首頁)
    } catch (err) {
      console.error('Error fetching token:', err.message);
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        icon: 'warning',
        title: '登錄失敗，請檢查您的帳號、密碼或驗證碼。',
      });
    }
  };

  //登入
  const onSubmit = (data) => {
    if (captchaData.sessionId) {
      fetchToken({ ...data, sessionId: captchaData.sessionId });
    } else {
      console.error('No valid session ID available');
    }
  };

  const renderErrorMsg = (key, className) => {
    return (
      errors[key]?.type === 'required' && (
        <p className={`absolute text-red-500 py-2 z-10 text-sm ${className}`}>必填欄位</p>
      )
    );
  };

  //當使用者按下Enter跳到下一個欄位
  const handleKeyDown = (event) => {
    if (event && event.key === 'Enter') {
      const inputs = document.querySelectorAll('input');
      const currentInput = event.target;
      const currentIndex = Array.from(inputs).indexOf(currentInput);
      const nextIndex = currentIndex + 1;

      if (nextIndex < inputs.length) {
        const nextInput = inputs[nextIndex];
        nextInput.focus();

        if (nextIndex === 2 && buttonRef.current) {
          buttonRef.current.focus();
        }
      }
    }
  };

  return (
    <div className="flex w-screen h-screen bg-cover bg-center select-none relative overflow-hidden" style={{ backgroundImage: `url(${bgImage})` }}>
      {/* 背景裝飾元素 */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 right-16 w-96 h-96 bg-white/3 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-white/8 rounded-full blur-2xl"></div>

        {/* 幾何圖形裝飾 */}
        <div className="absolute top-1/3 left-20 w-4 h-4 bg-white/20 rounded-full animate-pulse"></div>
        <div className="absolute top-1/2 right-32 w-3 h-3 bg-white/30 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/3 left-1/3 w-2 h-2 bg-white/25 rounded-full animate-pulse delay-500"></div>
        <div className="absolute top-20 right-20 w-6 h-6 bg-white/15 rounded-full animate-pulse delay-1500"></div>
      </div>

      {/* 中央登入卡片 */}
      <div className="relative z-10 m-auto w-full max-w-md sm:max-w-lg lg:max-w-xl px-6">
        {/* logotitle 圖片等寬容器 */}
        <div className="w-full mb-6">
          <img
            src={logoTitle}
            alt="系統標題"
            className="w-full h-auto object-contain"
          />
        </div>
        <div className="bg-white/50 backdrop-blur-md rounded-3xl shadow-lg p-10 border border-white/10">
          {/* 頭部區域 */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">登入</h1>
          </div>

          {/* 表單區域 */}
          <div className="space-y-6">

            {/* 帳號輸入 */}
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center z-10">
                  <FontAwesomeIcon icon={faUser} className="text-[#1E88A8] text-lg" />
                </span>
                <Controller
                  name="PNO"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <Input
                      id="PNO"
                      type="text"
                      field={field}
                      placeholder="請輸入您的帳號"
                      className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-[#1E88A8] focus:outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                      label="PNO"
                      required
                      handleKeyDown={handleKeyDown}
                      clearButton={false}
                    />
                  )}
                />
                {renderErrorMsg('PNO', 'right-3 -bottom-6')}
              </div>
            </div>

            {/* 密碼輸入 */}
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center z-10">
                  <FontAwesomeIcon icon={faLock} className="text-[#1E88A8] text-lg" />
                </span>
                <Controller
                  name="PWD"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <Input
                      id="PWD"
                      type={isShowPassword ? 'text' : 'password'}
                      field={field}
                      placeholder="請輸入您的密碼"
                      className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-xl focus:border-[#1E88A8] focus:outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                      label="PWD"
                      required
                      handleKeyDown={handleKeyDown}
                      clearButton={false}
                    />
                  )}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-[#1E88A8] transition-colors z-10"
                  onMouseDown={() => setIsShowPassword(true)}
                  onMouseUp={() => setIsShowPassword(false)}
                  onMouseLeave={() => setIsShowPassword(false)}
                >
                  <FontAwesomeIcon icon={isShowPassword ? faEye : faEyeSlash} />
                </button>
                {renderErrorMsg('PWD', 'right-3 -bottom-6')}
              </div>
            </div>

            {/* 驗證碼輸入 */}
            <div className="space-y-2">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Controller
                    name="CODE"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <Input
                        id="CODE"
                        type="text"
                        field={field}
                        placeholder="請輸入驗證碼"
                        className="w-full px-4 h-12 border-2 border-gray-200 rounded-xl focus:border-[#1E88A8] focus:outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                        label="CODE"
                        required
                        clearButton={false}
                        handleKeyDown={(e) => {
                          handleKeyDown;
                          if (e.key === 'Enter') {
                            handleSubmit(onSubmit)();
                          }
                        }}
                      />
                    )}
                  />
                  {renderErrorMsg('CODE', 'right-3 -bottom-6')}
                </div>

                <div className="flex items-center gap-2 h-12">
                  <div className="relative h-full">
                    <img
                      src={captchaData.url}
                      className="w-32 h-full border-2 border-gray-200 rounded-xl object-cover bg-white"
                      alt="驗證碼"
                    />
                  </div>
                  <button
                    type="button"
                    className="p-3 bg-white text-[#1E88A8] border-2 border-gray-200 hover:bg-[#1E88A8] hover:text-white hover:border-[#1E88A8] rounded-xl transition-all duration-200 shadow-sm"
                    onClick={refreshCaptcha}
                    title="重新整理驗證碼"
                  >
                    <FontAwesomeIcon icon={faRotateRight} />
                  </button>
                </div>
              </div>
            </div>

            {/* 登入按鈕 */}
            <div className="pt-4">
              <Button
                ref={buttonRef}
                className="w-full py-4 bg-[#1E88A8] text-white font-semibold text-lg rounded-xl hover:bg-[#1a7a96] active:bg-[#166b83] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                onClick={handleSubmit(onSubmit)}
                label="登入系統"
              />
            </div>

            {/* 底部連結 */}
            <div className="text-center pt-4 border-t border-gray-200">
              <button
                className="text-[#1E88A8] hover:text-[#1a7a96] text-sm font-medium transition-colors duration-200 hover:underline"
                onClick={() => navigate('/forget')}
              >
                忘記密碼？點此找回
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;