import ExcelJS from 'exceljs';

export async function exportCSV(fileName, columns, data) {
  // 過濾表頭
  const filteredColumns = columns.filter((column) => column.field);
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Data');
  // 帶入headers
  const headers = filteredColumns.map((column) => column.header);
  worksheet.addRow(headers);

  // 帶入data
  data.forEach((item) => {
    const rowData = filteredColumns.map((column) => item[column.field] || '');
    worksheet.addRow(rowData);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
