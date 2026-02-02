/**
 * 主頁面組件
 * @param {React.Component} toolbar 工具列組件
 * @param {React.Component} children 子組件
 */
const MainPage = ({ toolbar, children }) => {
  return (
    <div className={`relative w-full max-h-screen min-h-[530px] bg-white `}>
      <div className="px-4 py-6 border-b-2 border-solid border-slate-300">{toolbar}</div>
      <div className="px-4 py-6 bg-white">{children}</div>
    </div>
  );
};
export default MainPage;
