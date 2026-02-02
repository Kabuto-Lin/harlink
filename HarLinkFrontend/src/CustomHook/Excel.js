import ExcelJs from 'exceljs';

/**
 * 匯出EXCEL
 * @param {string} _filename 檔案名稱
 * @param {object[]} _datas 匯出資料內容
 */
function ExportExcel(_filename, _datas) {
  const workbook = new ExcelJs.Workbook();
  const sheet = workbook.addWorksheet(_filename);

  for (let index = 0; index < _datas.length; index++) {
    const data = _datas[index];
    const cell = sheet.getCell(data.cell); //取得位置CELL
    if (data.text != null) cell.value = data.text; //賦予值
    if (data.alignment != null) cell.alignment = data.alignment; //賦予對齊方式
    if (data.font != null) cell.font = data.font; //賦予自行
    if (data.border != null) cell.border = data.border; //賦予格線
    if (data.mergeCells != null) sheet.mergeCells(data.mergeCells); //合併儲存格
    if (data.numFmt != null) cell.numFmt = data.numFmt; //數字格式
  }

  // 表格裡面的資料都填寫完成之後，訂出下載的callback function
  // 異步的等待他處理完之後，創建url與連結，觸發下載
  workbook.xlsx.writeBuffer().then((content) => {
    const link = document.createElement('a');
    const blobData = new Blob([content], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    link.download = _filename + '.xlsx';
    link.href = URL.createObjectURL(blobData);
    link.click();
  });
}

export default ExportExcel;
