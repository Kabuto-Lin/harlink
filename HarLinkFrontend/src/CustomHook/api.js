export const BASEURL = import.meta.env.VITE_BASEURL;
import { getAccessToken, getRefreshToken } from '../CustomHook/func';
import Swal from 'sweetalert2';

export const getToken = async (loginData) => {
  const authorization = import.meta.env.VITE_TOKEN_AUTH;
  const url = `${BASEURL}Auth/Login`;

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${authorization}`,
    },
    body: JSON.stringify(loginData),
  };

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const responseData = await response.json();
    return responseData.Result;
  } catch (error) {
    throw new Error(`Failed to fetch data: ${error.message}`);
  }
};

const logoutAndRedirect = async () => {
  try {
    Swal.fire({
      text: '連線異常，請重新登入。',
      icon: 'info',
      timer: 2000,
      showConfirmButton: false,
    }).then(async () => {
      await logout(); // 調用登出API
    });
  } catch (error) {
    console.error('Logout failed', error);
  } finally {
    localStorage.removeItem('userData');
    window.location.assign('/login');
  }
};

export const fetchData = async (endpoint, method = 'POST', data, NewHeaders = null) => {
  const url = `${BASEURL}${endpoint}`;
  const userData = localStorage.getItem('userData');
  const token = userData ? JSON.parse(userData).accessToken : null;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  //debugger
  const headers = NewHeaders ? { ...defaultHeaders, ...NewHeaders } : defaultHeaders;

  const options = {
    method,
    headers,
    ...(method !== 'GET' && { body: JSON.stringify(data) }),
  };

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      if (response.status === 401) {
        // 如果是 401，直接登出並跳轉到登錄頁
        await logoutAndRedirect();

        // 拋出錯誤以阻止後續處理
        throw new Error('授權失敗，請重新登入');
      }

      // 嘗試解析錯誤訊息
      const errorResponse = await response.text(); // 獲取錯誤訊息
      console.error('errorResponse', errorResponse);
      throw new Error(errorResponse); // 拋出完整的錯誤資料到外部 `catch`
    }

    // 解析JSON，如果格式錯誤則回傳錯誤
    const responseData = await response.json().catch(() => {
      return response;
    });

    return responseData;
  } catch (error) {
    // 檢查錯誤訊息是否包含 "主鍵值不可重覆"
    if (error.message.includes('主鍵值不可重覆')) {
      throw {
        error: true,
        message: '資料重複，請檢查後再存檔',
      };
    }

    throw error;
  }
};

export const fetchDataUpload2 = async (endpoint, formData, NewHeaders = null) => {
  const url = `${BASEURL}${endpoint}`;
  const userData = localStorage.getItem('userData');
  const token = userData ? JSON.parse(userData).accessToken : null;
  const defaultHeaders = {
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  //debugger
  const headers = NewHeaders ? { ...defaultHeaders, ...NewHeaders } : defaultHeaders;

  const options = {
    method: 'POST',
    headers,
    body: formData,
  };

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      if (response.status === 401) {
        // 如果是 401，直接登出並跳轉到登錄頁
        await logoutAndRedirect();

        // 拋出錯誤以阻止後續處理
        throw new Error('授權失敗，請重新登入');
      }

      // 嘗試解析錯誤訊息
      const errorResponse = await response.text(); // 獲取錯誤訊息
      console.error('errorResponse', errorResponse);
      throw new Error(errorResponse); // 拋出完整的錯誤資料到外部 `catch`
    }

    // 解析JSON，如果格式錯誤則回傳錯誤
    const responseData = await response.json().catch(() => {
      return response;
    });

    return responseData;
  } catch (error) {
    // 檢查錯誤訊息是否包含 "主鍵值不可重覆"
    if (error.message.includes('主鍵值不可重覆')) {
      throw {
        error: true,
        message: '資料重複，請檢查後再存檔',
      };
    }

    throw error;
  }
};

export const fetchDataUpload = async (formData, NewHeaders = null) => {
  const url = `${BASEURL}Upload`;
  const userData = localStorage.getItem('userData');
  const token = userData ? JSON.parse(userData).accessToken : null;
  const defaultHeaders = {
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  //debugger
  const headers = NewHeaders ? { ...defaultHeaders, ...NewHeaders } : defaultHeaders;

  const options = {
    method: 'POST',
    headers,
    body: formData,
  };

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      if (response.status === 401) {
        // 如果是 401，直接登出並跳轉到登錄頁
        await logoutAndRedirect();

        // 拋出錯誤以阻止後續處理
        throw new Error('授權失敗，請重新登入');
      }

      // 嘗試解析錯誤訊息
      const errorResponse = await response.text(); // 獲取錯誤訊息
      console.error('errorResponse', errorResponse);
      throw new Error(errorResponse); // 拋出完整的錯誤資料到外部 `catch`
    }

    // 解析JSON，如果格式錯誤則回傳錯誤
    const responseData = await response.json().catch(() => {
      return response;
    });

    return responseData;
  } catch (error) {
    // 檢查錯誤訊息是否包含 "主鍵值不可重覆"
    if (error.message.includes('主鍵值不可重覆')) {
      throw {
        error: true,
        message: '資料重複，請檢查後再存檔',
      };
    }

    throw error;
  }
};

export const logout = async () => {
  const url = `${BASEURL}Auth/Logout`;
  const token = JSON.parse(localStorage.getItem('userData')).accessToken;
  const options = {
    method: 'GET',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  };

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const responseData = await response.json();
    return responseData;
  } catch (error) {
    throw new Error(`Failed to fetch data: ${error.message}`);
  }
};
