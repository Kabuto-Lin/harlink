/**
 * GreenhouseTooltip 溫室地圖格子 Tooltip 元件
 * @param {Object} props
 * @param {Object} props.data - 格子資料，包含各顏色果實數量（使用中文key，來自API）
 * @param {boolean} props.visible - 是否顯示 Tooltip
 */
const COLOR_LIST = [
  { key: '綠色', label: '綠色', color: '#28a745' },
  { key: '綠轉橘', label: '綠轉橘', color: '#fd7e14' },
  { key: '橘轉紅', label: '橘轉紅', color: '#ffc107' },
  { key: '紅色', label: '紅色', color: '#dc3545' },
  { key: '廢果', label: '廢果', color: '#6c757d' },
];

const GreenhouseTooltip = ({ data, visible }) => {
  if (!visible || !data) return null;
  console.log('first', data)
  return (
    <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white border-2 border-[#c8e6c9] rounded-lg shadow-xl px-4 py-3 z-50 min-w-[200px] text-sm whitespace-nowrap">
      <div className="mb-2 font-bold text-[#235c36] text-base border-b pb-1">
        {data.ABS_AREANAME || data.ABS_AREAID}
      </div>
      <div className="flex flex-col gap-1 mb-2">
        {COLOR_LIST.map((item) => (
          <div key={item.key} className="flex items-center gap-2 font-semibold text-[#235c36]">
            <span
              className="w-5 h-5 rounded-full inline-block border-2 border-white shadow-sm"
              style={{ background: item.color }}
            ></span>
            <span className="text-gray-700">{item.label}</span>
            <span className="font-bold ml-auto">{data[item.key] ?? 0}顆</span>
          </div>
        ))}
      </div>
      <div className="pt-2 font-bold text-gray-600 text-sm border-t pb-1">
        {data.IMGDATE ? `更新時間: ${data.IMGDATE}` : '更新時間: --'}
      </div>
    </div>
  );
};

export default GreenhouseTooltip;
