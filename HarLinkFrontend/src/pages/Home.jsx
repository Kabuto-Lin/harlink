import { Outlet } from 'react-router-dom';
import Layout from '../common/Layout';
import Navbar from '../common/Navbar';
import Tree from '../components/Tree';
import { fetchData } from '../CustomHook/api';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { useSelector } from 'react-redux';
import { getAccessToken } from '../CustomHook/func';

const Home = () => {
  const token = getAccessToken();
  const [treeNodes, setTreeNodes] = useState([]);
  const [PageComponent, setPageComponent] = useState(null);
  const { currentPage, reloadKey } = useSelector((state) => state.page);
  const { url, url_path } = currentPage;
  const componentName = useSelector((state) => state.page.currentPage.url);

  // 使用 Vite 的 glob import
  const modules = import.meta.glob('../pages/**/*.jsx');

  useEffect(() => {
    const fetchInitData = async () => {
      if (!token) {
        window.location.assign('/Login');
      }

      try {
        const initData = await fetchData(`apiIndex/LoadMenu`, 'GET');
        setTreeNodes(initData);
      } catch (err) {
        console.log(err.message);
        Swal.fire({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3500,
          icon: 'warning',
          title: '清單資料異常，請重新登入，或聯絡系統管理員處理。',
        });
      }
    };
    fetchInitData();
  }, [token]);

  /** 控制渲染主畫面 */
  useEffect(() => {
    if (!componentName) return;

    const loadComponent = async () => {
      try {
        // 構建完整的檔案路徑
        const filePath = `./${url_path}/${url}.jsx`;

        // 檢查模組是否存在
        if (modules[filePath]) {
          const module = await modules[filePath]();
          setPageComponent(() => module.default);
        } else {
          console.error(`Component not found: ${filePath}`);
          setPageComponent(() => () => <div>Page Component not found</div>);
        }
      } catch (error) {
        console.error('Failed to load component:', error);
        setPageComponent(() => () => <div>Page Component not found</div>);
      }
    };

    loadComponent();
  }, [url, url_path, reloadKey, componentName]);

  const renderContent = () => {
    if (!PageComponent) {
      return <div>Loading...</div>;
    }
    return <PageComponent key={reloadKey} />;
  };

  return (
    <Layout
      header={<Navbar label="國興資訊" />}
      aside={treeNodes && <Tree value={treeNodes} filterable filterPlaceholder="關鍵字查詢" />}
      main={renderContent()}
    />
  );
};

export default Home;
