import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const useStoreAccessToken = () => {
  const navigate = useNavigate()
  const [accessToken, setAccessToken] = useState(localStorage.getItem("accessToken"))

  const removeAccessToken = () => {
    localStorage.removeItem("accessToken")
    setAccessToken("")
  }

  const useSetAccessToken = (result) => {
    useEffect(() => {
      if (result.isSuccess) {
        const newAccessToken = result?.data?.Result.accessToken;
        localStorage.setItem("accessToken", newAccessToken);
        setAccessToken(newAccessToken)
        navigate("/")
      } else if (result.isError) {
        alert("登入失敗")
      }
    }, [result]);
  }
  return { accessToken, removeAccessToken, useSetAccessToken };
};

export default useStoreAccessToken;
