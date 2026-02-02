import { useSelector } from 'react-redux';

const Layout = ({ header, aside, main, footer }) => {
  const aSideIsOpen = useSelector((state) => state.aSide.value); // 側邊menu 状态
  const isLoading = useSelector((state) => state.loading.value); // 畫面loading 状态

  return (
    <div className="flex flex-col w-screen h-screen relative scrollbar">
      <section className="w-full h-20 bg-slate-400 fixed top-0 left-0 z-20">{header}</section>
      {isLoading ? (
        <div className="loading123 cursor-wait fixed inset-0 flex items-center justify-center z-[9999] bg-[rgba(0,0,0,0.4)] duration-200">
          <svg
            className="w-8 h-8 text-[2rem] inline-block animate-[spin_2s_linear_infinite]"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6.99701 14C5.85441 13.999 4.72939 13.7186 3.72012 13.1832C2.71084 12.6478 1.84795 11.8737 1.20673 10.9284C0.565504 9.98305 0.165424 8.89526 0.041387 7.75989C-0.0826496 6.62453 0.073125 5.47607 0.495122 4.4147C0.917119 3.35333 1.59252 2.4113 2.46241 1.67077C3.33229 0.930247 4.37024 0.413729 5.4857 0.166275C6.60117 -0.0811796 7.76026 -0.0520535 8.86188 0.251112C9.9635 0.554278 10.9742 1.12227 11.8057 1.90555C11.915 2.01493 11.9764 2.16319 11.9764 2.31778C11.9764 2.47236 11.915 2.62062 11.8057 2.73C11.7521 2.78503 11.688 2.82877 11.6171 2.85864C11.5463 2.8885 11.4702 2.90389 11.3933 2.90389C11.3165 2.90389 11.2404 2.8885 11.1695 2.85864C11.0987 2.82877 11.0346 2.78503 10.9809 2.73C9.9998 1.81273 8.73246 1.26138 7.39226 1.16876C6.05206 1.07615 4.72086 1.44794 3.62279 2.22152C2.52471 2.99511 1.72683 4.12325 1.36345 5.41602C1.00008 6.70879 1.09342 8.08723 1.62775 9.31926C2.16209 10.5513 3.10478 11.5617 4.29713 12.1803C5.48947 12.7989 6.85865 12.988 8.17414 12.7157C9.48963 12.4435 10.6711 11.7264 11.5196 10.6854C12.3681 9.64432 12.8319 8.34282 12.8328 7C12.8328 6.84529 12.8943 6.69692 13.0038 6.58752C13.1132 6.47812 13.2616 6.41667 13.4164 6.41667C13.5712 6.41667 13.7196 6.47812 13.8291 6.58752C13.9385 6.69692 14 6.84529 14 7C14 8.85651 13.2622 10.637 11.9489 11.9497C10.6356 13.2625 8.85432 14 6.99701 14Z"
              fill="currentColor"
            ></path>
          </svg>
        </div>
      ) : null}

      <section className="mt-20 flex flex-1 relative">
        <section className={`relative ${aSideIsOpen ? 'w-auto' : 'w-0'} bg-slate-300 `}>
          {aside}
        </section>
        {/* MAIN section start*/}
        <section className="flex-1 bg-slate-200 p-8 overflow-auto" id="main_section">
          {main}
        </section>
        {/* MAIN section end*/}
      </section>
      {footer && <section className="footer h-16 bg-slate-400">{footer}</section>}
    </div>
  );
};
export default Layout;
