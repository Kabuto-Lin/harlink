import Time from '../components/Time';
import { useNavigate } from 'react-router-dom';
import Menu from '../components/Menu';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faXmark,
  faBars,
  faGear,
  faBell,
  faCircleUser,
  faFileSignature,
  faUserFriends,
  faArrowRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';
import { useDispatch, useSelector } from 'react-redux';
import { aSideOpen, setPage } from '../store';
import { logout } from '../CustomHook/api';
import Swal from 'sweetalert2';
import { useIdleDetection } from '../CustomHook/useIdleDetection';
import Button from '../components/Button';
import { useState, useEffect } from 'react';
import { fetchData } from '../CustomHook/api';
import { swalErrorMsg } from '../CustomHook/alert';
import Modal from '../components/Modal';
import { getUserData } from '../CustomHook/func';
import logo from '../assets/logo.png';
import Marquee from '../common/Marquee';
import navbarBg from '../assets/title.jpg';

const UserIcon = <FontAwesomeIcon icon={faCircleUser} className="left text-4xl" />;
const MenuIcon = <FontAwesomeIcon icon={faBars} className="left" />;
const CloseMenuIcon = <FontAwesomeIcon icon={faXmark} className="text-4xl" />;
const NotReviewedIcon = <FontAwesomeIcon icon={faFileSignature} className="text-gray-500" />; //公告
const SmallNoticeIcon = <FontAwesomeIcon icon={faBell} className="text-gray-500 pr-1 pt-1" />; // 通知
const logOutIcon = (
  <FontAwesomeIcon icon={faArrowRightFromBracket} className="text-gray-500 pr-0.5" />
); // 登出

const Navbar = ({ label }) => {
  useIdleDetection(); // 偵測用戶是否閒置，hook 內部已經處理了副作用
  const dispatch = useDispatch();
  const aSideState = useSelector((state) => state.aSide); //側欄打開時的狀態
  const navigate = useNavigate();
  const [userData, setUserData] = useState({}); //使用者資料
  const [version, setVersion] = useState({}); //版本
  const [news, setNews] = useState([]); //公告
  const [newsModal, setNewModal] = useState(false); //公告Modal
  const [currentIndex, setCurrentIndex] = useState(0); // 跑馬燈當前顯示的index

  useEffect(() => {
    const fetchInitData = async () => {
      try {
        // 跑馬燈假資料
        const mockNewsData = [
          {
            NEWS_NO: 1.0,
            ISREAD: '1',
            NEWS_DATE: '1140108',
            NEWS_TITLE: '跑馬燈測試',
            NEWS_CONTENT: '測試資料',
            CRT_USERNA: '國興測試',
          },
          {
            NEWS_NO: 4.0,
            ISREAD: '',
            NEWS_DATE: '1130416',
            NEWS_TITLE: '系統公告測試',
            NEWS_CONTENT: '測試測試',
            CRT_USERNA: '國興測試',
          },
        ];

        // !•	取得公告資料，理論上要打API，現在先用假資料
        setNews(mockNewsData);

        // •	取得使用者資料
        setUserData(getUserData());
      } catch (err) {
        console.log(err.message);
        swalErrorMsg();
      }
    };

    fetchInitData();
  }, []);

  const items = {
    label: '',
    items: [
      {
        label: '公告',
        icon: NotReviewedIcon,
        type: 'url',
        url: {
          url: 'SYSNOTICE',
          url_path: 'SYS',
        },
      },
      {
        label: '通知',
        icon: SmallNoticeIcon,
        type: 'func',
        function: () => onNotice(),
      },
      {
        label: '農情查詢',
        icon: SmallNoticeIcon,
        type: 'func',
        function: () => onAGD001Q(),
      },
      {
        label: '溫室資訊',
        icon: SmallNoticeIcon,
        type: 'func',
        function: () => onAGS004Q(),
      },
      {
        label: '登出',
        icon: logOutIcon,
        type: 'func',
        function: () => onLogout(),
      },
    ],
  };

  const onNotice = async () => {
    dispatch(setPage({ url_path: 'SYS', url: 'SYSNOTICE' }));
  };

  const onAGS004Q = async () => {
    dispatch(setPage({ url_path: 'ags', url: 'AGS004Q' }));
  };

  const onAGD001Q = async () => {
      dispatch(setPage({ url_path: 'agd', url: 'AGD001Q' }));
  };

  const onLogout = async () => {
    try {
      const res = await logout();
      localStorage.removeItem('userData');
      Swal.fire({
        title: res.message,
        icon: 'success',
        timer: 2000,
        confirmButtonText: '確定',
        confirmButtonColor: '#3b82f6',
      });
    } catch (err) {
      console.error(err);
    } finally {
      navigate('/Login');
    }
  };

  /**另一種按鈕選單模板 */
  const UserInfo = () => {
    return (
      <div className="text-center mt-8 w-[300px] leading-10 ">
        <FontAwesomeIcon icon={faCircleUser} className="text-7xl text-primary mb-2" />
        <div
          className="text-black text-sm cursor-pointer"
          onClick={() => {
            dispatch(setPage({ url_path: 'SYS', url: 'ESIGNPERSON' }));
          }}
        >
          {userData.PNA || '帳號名稱'}
        </div>
        <div className="text-black">{userData.DPD_NA || '上級部門'}</div>
        <Button
          className="mx-auto leading-auto leading-[initial] mb-2 "
          onClick={() => onLogout()}
          leftIcon={faArrowRightFromBracket}
          label="登出"
        />
        <hr />
        <div>
          <span className="text-gray-300">版本號 {version.Msg}</span>
        </div>
      </div>
    );
  };

  return (
    <div
      className="flex h-full justify-between items-center bg-[#1E88A8] bg-no-repeat bg-cover px-6 select-none"
      style={{ backgroundImage: `url(${navbarBg})` }}
    >
      {/* 左邊區域 */}
      <div className="flex items-center">
        <span
          className="flex items-center bg-transparent text-white text-3xl font-bold py-2 pr-4 gap-2 cursor-pointer"
          onClick={() => {
            dispatch(aSideOpen());
          }}
        >
          {/* 漢堡選單 */}
          {aSideState.value ? CloseMenuIcon : MenuIcon}
        </span>
        <div
          className="flex items-center  cursor-pointer"
          onClick={() => {
            dispatch(setPage({ url_path: 'DEMO', url: 'MD' }));
          }}
        >
          {/* <div>
            <img src={logo} alt="logo" className="h-[50px] mr-2" />
          </div> */}
          {/* <span className="text-white font-bold text-2xl hover:text-blue-200 transition duration-150 ease-in-out">
            {label}
          </span> */}
        </div>


      </div>
      {/* 中間區域：跑馬燈 */}
      <div className="flex-1 flex justify-center">
        <Marquee
          data={news}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
          onClick={setNewModal}
          className="max-w-xl"
        />
      </div>
      {/* 右邊區域 */}
      <div className="flex gap-3">
        <Time />
        <Menu label={items.label} icon={UserIcon} value={items.items} position="right" />
        {/* <Menu icon={UserIcon} value={[]} position="right">
          <UserInfo />
        </Menu> */}
      </div>

      {newsModal && (
        <Modal
          show={newsModal}
          setShow={setNewModal}
          title={news[currentIndex].NEWS_TITLE}
          footer="false"
        >
          <div className="leading-10 max-w-[80vw]">
            <div>公告日期: {news[currentIndex].NEWS_DATE}</div>
            <span>{news[currentIndex].NEWS_CONTENT}</span>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default Navbar;
