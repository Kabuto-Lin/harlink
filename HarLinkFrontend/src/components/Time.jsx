import { useEffect, useState } from 'react';

const Time = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [name, setName] = useState('');

  useEffect(() => {  
    const fetchInitData = async () => {
      const authData = await fetchData(`Auth/GetName`, 'GET');
      setName(authData.Result);
    }
    
    fetchInitData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const year = currentTime.getFullYear();
  const month = String(currentTime.getMonth() + 1).padStart(2, '0');
  const day = String(currentTime.getDate()).padStart(2, '0');
  const hours = String(currentTime.getHours()).padStart(2, '0');
  const minutes = String(currentTime.getMinutes()).padStart(2, '0');
  const seconds = String(currentTime.getSeconds()).padStart(2, '0');
  const formattedTime = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
  return <div className="h-full m-auto text-[#43341B] text-md">{formattedTime} {name}</div>;
};
export default Time;
