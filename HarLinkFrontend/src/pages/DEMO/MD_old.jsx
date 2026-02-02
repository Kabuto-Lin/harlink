import { useEffect, useState } from 'react';
import Toolbar from '../../common/Toolbar';
import Button from '../../components/Button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
// import {
//   useAddDataMutation,
//   useAddDetailDataMutation,
//   useDeleteDataMutation,
//   useDeleteDetailDataMutation,
//   useEditDataMutation,
//   useEditDetailDataMutation,
//   useGetDataQuery,
//   useGetDetailDataQuery,
// } from '../../store/api/apiSlice';
import { exportCSV } from '../../CustomHook/CSV';
import MainPage from '../../common/MainPage';
import DataTableHZ from '../../components/DatatableHZ';

const MD = () => {
  //M檔資料初始化
  const initData = {
    name: '',
    country: '',
    company: '',
    representative: '',
    id: '',
  };
  //M檔columns
  const columns = [
    { selectionMode: 'multiple' },
    {
      field: 'name',
      header: 'Name',
      sortable: true,
      filter: true,
      style: { minWidth: '50px' },
    },
    {
      field: 'country',
      header: 'Country',
      sortable: true,
      style: { minWidth: '150px' },
    },
    {
      field: 'company',
      header: 'Company',
      sortable: true,
      style: { minWidth: '150px' },
    },
    {
      field: 'representative',
      header: 'Representative',
      style: { minWidth: '150px' },
    },
  ];
  //detail columns
  const detailColumns = [
    {
      deletable: true,
      width: '50px',
      filter: true,
      frozenable: true,
      rowFrozen: true,
    },
    {
      field: 'columN_1',
      header: 'Name',
      sortable: true,
      filter: true,
      editable: true,
      width: '120px',
      frozenable: true,
      alignFrozen: 'left',
      metaData: {
        type: 'text',
      },
    },
    {
      field: 'columN_2',
      header: '性別',
      sortable: true,
      filter: true,
      editable: true,
      frozenable: true,
      alignFrozen: 'left',
      width: '120px',
      editMode: 'radio',
      metaData: {
        items: [
          {
            text: '男',
            value: '男',
          },
          {
            text: '女',
            value: '女',
          },
          {
            text: '無',
            value: '無',
          },
        ],
      },
    },
    {
      field: 'columN_3',
      header: '生日',
      sortable: true,
      filter: true,
      editable: true,
      width: '120px',
      metaData: {
        type: 'text',
      },
    },
  ];
  const [detailId, setDetailId] = useState(''); //detail Id state
  const [selectedDatas, setSelectedDatas] = useState(null); //多選資料 state
  const [globalFilter, setGlobalFilter] = useState(''); //全域搜尋 state
  const [page, setPage] = useState(false); //切換頁面 state
  const [editOldData, setEditOldData] = useState(null); //未編輯前M檔data
  const [editOldDetailData, setEditOldDetailData] = useState([]); //未編輯前detail data
  const [newData, setNewData] = useState(initData); //M檔Data state
  const [error, setError] = useState(false); //錯誤狀態控制
  const [rows, setRows] = useState([]); //detail 資料 state
  const [detailsColumns, setDetailsColumns] = useState([...detailColumns]); //detail columns state
  const [clientPageSize, setClientPageSize] = useState(5); //分頁器 state
  const [clientSortOrder, setClientSortOrder] = useState(''); //排序state
  const [clientSortField, setClientSortField] = useState(''); //table field state

  const { data, isSuccess } = useGetDataQuery(); //取得M檔data API
  const [addData] = useAddDataMutation(); //新增M檔 API
  const [editData] = useEditDataMutation(); //編輯M檔 API
  const [deleteData] = useDeleteDataMutation(); //刪除M檔 API
  const { data: detailData } = useGetDetailDataQuery(detailId); //取得detail data API
  const [addDetailData] = useAddDetailDataMutation(); //新增detail data API
  const [editDetailData] = useEditDetailDataMutation(); //編輯detail data API
  const [deleteDetailData] = useDeleteDetailDataMutation(); //刪除detail data API

  //#region Public function
  //建立id
  const createId = () => {
    let id = '';
    let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 5; i++) {
      id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
  };
  //匯出CSV
  const downloadCSV = () => {
    const fileName = '自定義檔案名稱';
    exportCSV(fileName, columns, data);
  };
  //#endregion

  //跳轉頁面功能
  const handleTogglePage = (value) => {
    setPage(value);
  };

  //刪除複選資料
  const deleteSelectedDatas = () => {
    if (selectedDatas && selectedDatas.length > 0) {
      let _products = data.filter((val) => !selectedDatas.includes(val));
      // console.log(_products);
    } else {
      alert('請選擇刪除項目');
    }
    setSelectedDatas(null);
  };
  //M檔data input change function
  const handleInputChange = (key) => (e) => {
    const value = e.target.value;
    setNewData((prevData) => ({
      ...prevData,
      [key]: value,
    }));
  };
  //提交
  const submit = () => {
    //修改data
    if (newData.id) {
      let isConfirm = confirm(`確認修改?`);
      const newEditData = {
        id: newData.id,
        data: rows.map((item) => {
          if (!item.id) {
            return { ...item, id: createId() };
          } else {
            return item;
          }
        }),
      };
      if (isConfirm) {
        if (editOldData === newData && editOldDetailData === rows) {
          alert('沒有修改');
        } else {
          editData({ id: newData.id, data: newData });
          editDetailData({ id: newData.id, data: newEditData });
          setNewData(initData);
          setRows([]);
          alert('修改成功');
          handleTogglePage('');
        }
      }
    } else {
      //新增data
      let newId = createId();
      let isConfirm = confirm(`確認送出?`);
      if (isConfirm) {
        const newDetailsData = {
          id: newId,
          data: rows.map((item) => ({
            ...item,
            id: createId(),
          })),
        };
        const preData = { ...newData, id: newId };
        if (
          typeof preData.name === 'string' &&
          preData.name.length > 0 &&
          typeof preData.country === 'string' &&
          preData.country.length > 0 &&
          typeof preData.company === 'string' &&
          preData.company.length > 0
        ) {
          addData(preData);
          addDetailData(newDetailsData);
          setNewData(initData);
          setRows([]);
          alert('新增成功');
          handleTogglePage('');
          setError(false);
          return true;
        } else {
          setError(true);
        }
      }
      return false;
    }
  };

  //#region Datatable的函式
  //修改每頁筆數
  const handleClientPageSizeChange = (pageSize) => {
    setClientPageSize(pageSize);
  };
  //排序
  const handleClientSort = (sortField, sortOrder) => {
    setClientSortField(sortField);
    setClientSortOrder(sortOrder);
  };
  //刪除單筆detail
  const onDelete = (data) => {
    if (confirm('確定要刪除資料?')) {
      const tempRows = rows.filter((x) => !Object.is(x, data));
      setRows([...tempRows]);
    }
  };
  //新增detail row
  const onAdd = (data, rowIndex) => {
    const newRows = [...rows];
    newRows.splice(rowIndex, 0, data);
    setRows(newRows);
  };
  //開啟cell編輯狀態
  const onEditCellComplete = (value, field, rowIndex) => {
    const newRows = [...rows];
    newRows[rowIndex] = {
      ...newRows[rowIndex],
      [field]: value,
    };
    setRows(newRows);
  };
  //#endregion

  //開啟編輯頁
  const handleEditPage = (item) => {
    setEditOldData(item);
    setDetailId(item.id);
    handleTogglePage('detailPage');
    setNewData(item);
    setRows(detailData?.data);
  };
  //重新取detail的值
  useEffect(() => {
    setRows(detailData?.data);
    setEditOldDetailData(detailData?.data);
  }, [detailData]);

  //跳轉至Detail Page
  const handleToggleDetailPage = () => {
    handleTogglePage('detailPage');
    setRows([]);
  };
  //返回Main Page
  const handleToggleMainPage = () => {
    handleTogglePage('');
    setError(false);
    setRows([]);
    setNewData(initData);
  };

  //刪除M檔單筆資料
  const handleDeleteData = (item) => {
    if (confirm(`確定要刪除${item.name}?`)) {
      deleteData(item.id);
      deleteDetailData(item.id);
    }
  };

  //#region Toolbar template
  const startTemplate = (
    <div className="flex gap-2">
      <Button label="新增" className="bg-[#0EC95A] text-white " onClick={handleToggleDetailPage} />
      <Button label="刪除" className=" bg-red-500 text-white" />
      <div>
        <input
          type="text"
          className="bg-slate-200 p-2 outline-none border-2 focus:border-blue-300 rounded"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search..."
        />
      </div>
    </div>
  );
  const endTemplate = (
    <>
      <Button label="ExportCSV" className="bg-blue-600 text-white" onClick={downloadCSV} />
    </>
  );
  //#endregion

  //#region Detail Toolbar template
  const detailStartTemplate = (
    <div className="flex gap-2">
      <Button label="儲存" className="bg-[#0EC95A]  text-white" onClick={submit} />
    </div>
  );
  const detailEndTemplate = (
    <>
      <Button label="返回" className="bg-blue-600 text-white" onClick={handleToggleMainPage} />
    </>
  );
  //#endregion

  //#region Column 單筆資料修改、刪除按鈕 Template
  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex gap-2">
        <Button
          label={<i className="pi pi-pencil" style={{ fontSize: '10px' }}></i>}
          className="w-10 h-10 bg-blue-400 text-white rounded-full"
          onClick={() => handleEditPage(rowData)}
        />
        <Button
          label="x"
          className="w-10 h-10 bg-red-400 text-white rounded-full"
          severity="danger"
          onClick={() => handleDeleteData(rowData)}
        />
      </div>
    );
  };
  //#endregion

  return (
    <div className="relative">
      <MainPage toolbar={<Toolbar start={startTemplate} center="我是MD檔" end={endTemplate} />}>
        {isSuccess && (
          <DataTable
            value={data}
            selection={selectedDatas}
            onSelectionChange={(e) => setSelectedDatas(e.value)}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 25]}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="第 {first} 到 {last} 筆  共{totalRecords} 筆"
            globalFilter={globalFilter}
          >
            {columns.map((col, index) => (
              <Column key={index} {...col} />
            ))}
            <Column body={actionBodyTemplate} style={{ minWidth: '8rem' }}></Column>
          </DataTable>
        )}
      </MainPage>

      {page === 'detailPage' && (
        <div className="absolute top-0 left-0 w-full h-full">
          <MainPage toolbar={<Toolbar start={detailStartTemplate} end={detailEndTemplate} />}>
            <div className="grid grid-cols-2 px-4 py-2 gap-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className={`font-semibold ${error ? 'text-red-500' : ''}`}>
                  NAME
                </label>
                <input
                  className={`${error ? 'border-red-500' : ''} border-2 border-slate-300 outline-none max-w-80 px-2 py-1 rounded focus:border-blue-400`}
                  id="name"
                  type="text"
                  value={newData.name}
                  onChange={handleInputChange('name')}
                />
                <small className="text-red-500 h-5">{error ? '必填' : ' '}</small>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="country" className={`font-semibold ${error ? 'text-red-500' : ''}`}>
                  COUNRTY
                </label>
                <input
                  className={`${error ? 'border-red-500' : ''} border-2 border-slate-300 outline-none max-w-80 px-2 py-1 rounded focus:border-blue-400`}
                  id="country"
                  type="text"
                  value={newData.country}
                  onChange={handleInputChange('country')}
                />
                <small className="text-red-500 h-5">{error ? '必填' : ' '}</small>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="company" className={`font-semibold ${error ? 'text-red-500' : ''}`}>
                  COMPANY
                </label>
                <input
                  className={`${error ? 'border-red-500' : ''} border-2 border-slate-300 outline-none max-w-80 px-2 py-1 rounded focus:border-blue-400`}
                  id="company"
                  type="text"
                  value={newData.company}
                  onChange={handleInputChange('company')}
                />
                <small className="text-red-500 h-5">{error ? '必填' : ' '}</small>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="representative" className="font-semibold">
                  REPRESENTATIVE
                </label>
                <input
                  className="border-2 border-slate-300 outline-none max-w-80 px-2 py-1 rounded focus:border-blue-400"
                  id="representative"
                  type="text"
                  value={newData.representative}
                  onChange={handleInputChange('representative')}
                />
              </div>
            </div>
            <div className="px-4">
              <DataTableHZ
                columns={detailsColumns}
                value={rows}
                paginator
                rowsPerPageOptions={[5, 20, 50]}
                pageSize={clientPageSize}
                onPageSizeChange={handleClientPageSizeChange}
                reorderRows
                onRowReorder={(dragIndex, dropIndex, rows) => {
                  setRows(rows);
                }}
                reorderColumns
                onColReorder={(dragIndex, dropIndex, cols) => {
                  setDetailsColumns(cols);
                }}
                sortOrder={clientSortOrder}
                sortField={clientSortField}
                onSort={handleClientSort}
                dataKey={'id'}
                onDelete={onDelete}
                insertMode="inline"
                onAdd={onAdd}
                onCellEditComplete={onEditCellComplete}
                tableStyle={{ borderWidth: '2px', borderStyle: 'solid', borderColor: 'black' }}
                rowClassName={(rowData) => {
                  if (rowData['name'] == 3) {
                    return 'text-red-400';
                  }
                }}
              />
            </div>
          </MainPage>
        </div>
      )}
    </div>
  );
};
export default MD;
