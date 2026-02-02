import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import Input from '../components/Input';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { fetchData } from '../CustomHook/api';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import bgImage from '../assets/login-bg.jpg';

const Forget = () => {
  const initData = {
    name: 'Forget',
    oldRow: {
      PASS_NO: '', //account
      EMAIL: '',
      CODE: ' ',
    },
  };
  const navigate = useNavigate();
  const [userData, setUserData] = useState(initData);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const fetchPassword = async (data) => {
    try {
      const res = await fetchData(`apiForget/QuOther`, 'POST', data);
      alert(res.MSG);

      if (res.ok) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          icon: 'success',
          title: '重設成功',
        });
        navigate('/login'); //跳轉登入頁
      } else {
        setUserData(initData);
      }
    } catch (err) {
      console.error('Error fetching token:', err.message);
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        icon: 'warning',
        title: '重設失敗，請聯絡系統管理員協助處理。',
      });
    }
  };

  const renderErrorMsg = (key, className) => {
    if (errors[key]) {
      if (errors[key]?.type === 'required') {
        return (
          <p className={`absolute text-red-600 py-2 z-10 right-10 top-0.5 ${className}`}>
            必填欄位
          </p>
        );
      }
      if (errors[key]?.type === 'pattern') {
        return (
          <p className={`absolute text-red-600 py-2 z-10 right-10 top-0.5 ${className}`}>
            格式錯誤
          </p>
        );
      }
    }
    return null;
  };

  const onSubmit = (data) => {
    fetchPassword(data);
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

      {/* 中央忘記密碼卡片 */}
      <div className="relative z-10 m-auto w-full max-w-md sm:max-w-lg lg:max-w-xl px-6">
        <div className="bg-white/50 backdrop-blur-md rounded-3xl shadow-lg p-10 border border-white/10">

          {/* 頭部區域 */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">忘記密碼</h1>
            <p className="text-gray-600 text-sm">國興資訊智慧平台</p>
          </div>

          {/* 說明文字 */}
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm leading-relaxed">
              請輸入帳號與註冊時所輸入的Email信箱，系統將發送修改密碼連結至原本Email信箱中，若仍然有問題請聯絡系統管理員協助處理。
            </p>
          </div>

          {/* 表單區域 */}
          <div className="space-y-6">

            {/* 帳號輸入 */}
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center z-10">
                  <FontAwesomeIcon icon={faUser} className="text-[#1E88A8] text-lg" />
                </span>
                <Input
                  id="PASS_NO"
                  type="text"
                  placeholder="請輸入您的帳號"
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-[#1E88A8] focus:outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                  register={register}
                  label="PASS_NO"
                  required
                />
                {renderErrorMsg('PASS_NO', 'right-3 -bottom-6')}
              </div>
            </div>

            {/* Email輸入 */}
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center z-10">
                  <FontAwesomeIcon icon={faEnvelope} className="text-[#1E88A8] text-lg" />
                </span>
                <Input
                  id="EMAIL"
                  type="email"
                  placeholder="請輸入註冊時的Email"
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-[#1E88A8] focus:outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                  register={register}
                  label="EMAIL"
                  required
                  pattern={{
                    value: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/,
                    message: '信箱格式錯誤',
                  }}
                />
                {renderErrorMsg('EMAIL', 'right-3 -bottom-6')}
              </div>
            </div>

            {/* 按鈕區域 */}
            <div className="space-y-4 pt-4">
              <Button
                className="w-full py-4 bg-[#1E88A8] text-white font-semibold text-lg rounded-xl hover:bg-[#1a7a96] active:bg-[#166b83] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                onClick={handleSubmit(onSubmit)}
                label="繼續"
              />
              <Button
                className="w-full py-4 bg-[#1E88A8] text-white font-semibold text-lg rounded-xl hover:bg-[#1a7a96] active:bg-[#166b83] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                onClick={() => navigate('/login')}
                label="返回"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Forget;
