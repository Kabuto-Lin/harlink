import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState, useEffect } from 'react';

/**
 * IOT 感測器卡片元件
 * @param {object} icon - 包含 emoji 和 FontAwesome 的圖示物件 { emoji: '🌡️', fa: faIcon }
 * @param {string} name - 感測器名稱
 * @param {string|number} value - 感測器數值
 * @param {string} unit - 單位
 */
const SensorCard = ({ icon, name, value, unit }) => {
  const [useEmoji, setUseEmoji] = useState(true);

  useEffect(() => {
    // 檢測瀏覽器是否支援 emoji
    const testEmoji = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setUseEmoji(false);
        return;
      }

      ctx.textBaseline = 'top';
      ctx.font = '32px Arial';
      ctx.fillText('😀', 0, 0);

      // 如果 emoji 無法渲染，會是空白或方框
      const imageData = ctx.getImageData(16, 16, 1, 1).data;
      const isEmpty = imageData[0] === 0 && imageData[1] === 0 && imageData[2] === 0;

      setUseEmoji(!isEmpty);
    };

    testEmoji();
  }, []);

  // 如果 icon 是物件（包含 emoji 和 fa），則根據 useEmoji 決定使用哪個
  const displayIcon = typeof icon === 'object' && icon !== null ? icon : { emoji: icon, fa: null };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-3 rounded-lg border-l-4 border-[#4a8a6e] hover:translate-x-1 transition-transform duration-300">
      <div className="flex items-center mb-2">
        {useEmoji && displayIcon.emoji ? (
          <span className="text-2xl mr-2">{displayIcon.emoji}</span>
        ) : displayIcon.fa ? (
          <FontAwesomeIcon icon={displayIcon.fa} className="text-[#4a8a6e] text-xl mr-2" />
        ) : (
          <span className="text-2xl mr-2">{displayIcon.emoji || '📊'}</span>
        )}
        <span className="font-bold text-[#2d5a4a] text-base">{name}</span>
      </div>
      <div className="text-xl font-bold text-[#4a8a6e]">
        {value !== null && value !== undefined ? value : '--'}
        {unit}
      </div>
    </div>
  );
};

export default SensorCard;
