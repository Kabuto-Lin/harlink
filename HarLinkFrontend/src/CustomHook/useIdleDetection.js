import { useState, useEffect, useCallback, useRef } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { logout, fetchData } from './api';

export const useIdleDetection = ({
  // 預設值
  IDLE_WARNING_TIME = 25 * 60 * 1000, // 閒置25分鐘後發出警示
  TOTAL_IDLE_TIME = 30 * 60 * 1000, // 閒置30分鐘後登出
} = {}) => {
  const [isIdle, setIsIdle] = useState(false);
  const logoutTimerRef = useRef(null); // 用useRef替代useState存儲timer
  const navigate = useNavigate();
  const remainingTime = TOTAL_IDLE_TIME - IDLE_WARNING_TIME; // 計算提醒後的剩餘時間

  // 自動登出函數
  const autoLogout = useCallback(async () => {
    try {
      const res = await logout();
      localStorage.removeItem('token');
      await Swal.fire({
        title: res.message,
        icon: res.isSuccess ? 'success' : 'warning',
        timer: 2000,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      // 無論登出API成功與否，都導回登入頁，因為localStorage 的 Token已刪除
      navigate('/login');
      console.log('logout');
    }
  }, [navigate]);

  // 刷新token函數
  const refreshToken = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const myRefreshToken = localStorage.getItem('refreshToken');
      const data = { accessToken: token, refreshToken: myRefreshToken };

      console.log('打API刷新Token');
      const res = await fetchData('Auth/Refresh', 'POST', data);

      if (res.isSuccess) {
        localStorage.setItem('token', res.Result.accessToken);
        localStorage.setItem('refreshToken', res.Result.refreshToken);

        await Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          icon: 'success',
          title: '延時成功',
        });
        return true;
      } else {
        await Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          icon: 'error',
          title: '延時失敗，即將登出',
        });
        return false;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }, []);

  // 啟動登出計時器
  const startLogoutTimer = useCallback(() => {
    // 清除現有的計時器
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
    }

    // 設置新的計時器
    logoutTimerRef.current = setTimeout(async () => {
      const warningResult = await Swal.fire({
        title: '自動登出提示',
        text: `您已閒置一段時間，若${remainingTime / 60 / 1000}分鐘內沒有活動，系統將自動登出。`,
        icon: 'warning',
        timer: remainingTime,
        confirmButtonText: '確定延時',
        confirmButtonColor: '#3b82f6',
      });

      // 用戶點擊了 "確定" 按鈕
      if (warningResult.isConfirmed) {
        setIsIdle(false); // 重置閒置狀態(活動中)
        await refreshToken(); // 刷新token
        startLogoutTimer(); // 重新啟動計時器
      } else {
        autoLogout(); // 執行自動登出
        console.log('自動登出');
      }
    }, IDLE_WARNING_TIME);
  }, [IDLE_WARNING_TIME, remainingTime, refreshToken, autoLogout]);

  // 重置計時器
  const resetTimer = useCallback(async () => {
    // 如果處於閒置狀態且有用戶活動
    if (isIdle) {
      const refreshSuccess = await refreshToken();
      if (!refreshSuccess) {
        await autoLogout();
        return;
      }
      setIsIdle(false); // 重置閒置狀態
    }
    startLogoutTimer(); // 重置計時器
  }, [isIdle, refreshToken, autoLogout, startLogoutTimer]);

  // 使用 useEffect 添加和清理事件監聽器
  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

    // 事件處理函數
    const handleUserActivity = () => {
      resetTimer();
    };

    // 添加事件監聽
    events.forEach((event) => {
      window.addEventListener(event, handleUserActivity);
    });

    // 初始化計時器
    startLogoutTimer();

    // 清理函數
    return () => {
      if (logoutTimerRef.current) {
        clearTimeout(logoutTimerRef.current);
      }
      events.forEach((event) => {
        window.removeEventListener(event, handleUserActivity);
      });
    };
  }, [resetTimer, startLogoutTimer]);

  return { isIdle };
};
