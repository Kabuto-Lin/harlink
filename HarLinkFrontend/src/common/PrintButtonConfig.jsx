import { faFileExcel, faEye, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import Button from '../components/Button';
import { fetchData } from '../CustomHook/api';
import Swal from 'sweetalert2';
import { swalFailedMsg } from '../CustomHook/alert';
import { handlePreview, handleDownloadFile } from '../CustomHook/func';
import { BASEURL } from '../CustomHook/api';
import { useDispatch } from 'react-redux';
import { setLoading } from '../store';
import { useCallback } from 'react';

const buttonConfig = Object.freeze([
  {
    id: 10,
    text: '預覽',
    btnName: 'preview',
    action: 0,
    icon: faEye,
  },
  {
    id: 11,
    text: '另存Pdf',
    btnName: 'exportXls',
    action: 1,
    icon: faFilePdf,
  },
  {
    id: 12,
    text: '匯出Excel',
    btnName: 'exportXls',
    action: 2,
    icon: faFileExcel,
  },
  {
    id: 13,
    text: '匯出Ods',
    btnName: 'exportODS',
    action: 3,
    icon: faFileExcel,
  },
  {
    id: 14,
    text: '匯出Doc',
    btnName: 'exportDOC',
    action: 4,
    icon: faFileExcel,
  },
  {
    id: 15,
    text: '匯出Odt',
    btnName: 'exportODT',
    action: 5,
    icon: faFileExcel,
  },
]);

/**自訂義Hook 處理列印api */
export const usePrintHandler = (initSearchData, progApi, setShowPrintModal) => {
  const dispatch = useDispatch();
  return useCallback(
    (handleSubmit, action) => {
      const handlePrint = async () => {
        const PrintConditions = {
          ...initSearchData,
          reportKind: action, // 使用動態的 action 值來設置 reportKind
        };

        try {
          dispatch(setLoading(true));

          const printData = await fetchData(`${progApi}/Print`, 'POST', PrintConditions);
          console.log(printData);

          const pdfUrl = `${BASEURL}PrintServer/ReportViewer?RptTitle=${printData.RptTitle}&&RptFileName=${printData.RptFileName}`;
          const url = `${BASEURL}PrintServer/DownloadFile?SaveName=${printData.RptTitle}&&FileName=${printData.RptFileName}`;

          // handlePreview(pdfUrl);

          if (action === 0) {
            //'PREVIEW'
            handlePreview(pdfUrl);
          } else {
            handleDownloadFile(url, printData.RptTitle, swalFailedMsg);
          }

          setShowPrintModal(false);
        } catch (err) {
          console.error('Error printing the file:', err.message);

          Swal.fire({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000,
            icon: 'warning',
            title: '操作失敗，請稍後重試。',
          });
        } finally {
          dispatch(setLoading(false));
        }
      };
      return handleSubmit(handlePrint);
    },
    [dispatch, initSearchData, progApi, setShowPrintModal],
  );
  // // 根据action Type產生對應按钮事件
  // const createHandleClick = (handleSubmit) => {
  //   return function(action) {  // 返回一个新的函数，接收 action 作为参数
  //     return handleSubmit((data) => {  // 返回一个新的函数，透過 RHF 的 handleSubmit() 傳遞data
  //       handlePrint(data, action); // 调用 handlePrint，传入相关参数
  //     });
  //   };
  // };

  // return createHandleClick
};

// 根据 action type 渲染對應的按钮
export const renderPrintButtons = (printActions, handleClick) => {
  return printActions.map((action) => {
    // 根据 action 字段来匹配按钮
    const config = buttonConfig.find((btn) => btn.action === action);

    // 如果找不到匹配的按钮配置，返回 null
    if (!config) {
      console.warn(`未找到与 action ${action} 对应的按钮配置`);
      return null;
    }

    return (
      <Button
        key={config.id}
        className="bg-blue-500 text-white w-30 mt-5"
        label={config.text}
        leftIcon={config.icon}
        onClick={handleClick(action)}
      />
    );
  });
};
