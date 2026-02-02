//import { useGetInitDataQuery, useQueryTokenQuery } from "../store/api/ksiSlice";

const useGetToken = () => {
  const {data:tokenData } = useQueryTokenQuery()
  const token = tokenData?.Result?.accessToken
  const {data:initData} = useGetInitDataQuery({token:token, progNo:"apiSYSCOMMI"} || "")
  const removeToken = () => {
    localStorage.removeItem("token")
  }

  return { token ,removeToken, initData};
};

export default useGetToken;
