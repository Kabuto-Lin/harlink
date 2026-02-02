function Marquee({ data, currentIndex, setCurrentIndex, onClick = () => {} }) {
  const [isPaused, setIsPaused] = useState(false); // 跑馬燈是否暫停轉動

  //跑馬燈鼠标事件：暂停/恢复
  const handleMouseEnter = () => setIsPaused(true);
  const handleMouseLeave = () => setIsPaused(false);

  // 跑馬燈轉動邏輯
  useEffect(() => {
    if (!isPaused) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
      }, 5000);

      return () => clearInterval(interval); // 清理定时器
    }
  }, [data.length, isPaused]);

  return (
    <div
      className="overflow-hidden h-6 relative w-[300px]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="absolute transition-transform duration-1000 ease-in-out"
        style={{
          transform: `translateY(-${currentIndex * 50}%)`,
        }}
      >
        {data?.map((item) => (
          <div
            key={item.NEWS_NO}
            className="h-6 flex items-center text-[#43341B] text-xl ml-4 cursor-pointer"
            onClick={onClick}
          >
            [{item.NEWS_DATE}] {item.NEWS_TITLE}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Marquee;
