import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import AutoImport from 'unplugin-auto-import/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    AutoImport({
      imports: [
        'react', // 自動載入 React API，例如 useState, useEffect
        {
          'react-hook-form': ['useForm', 'Controller', 'useFieldArray'], // 自動載入 react-hook-form 的 API
        },
        {
          'react-redux': ['useDispatch', 'useSelector'], // 自動載入 react-redux 的 API
        },
        {
          sweetalert2: [['default', 'Swal']], // 將 default 導入重命名為 Swal
        },
        {
          '@fortawesome/react-fontawesome': ['FontAwesomeIcon'],
          '@fortawesome/free-solid-svg-icons': [
            // 需要的圖標
            'faUser',
            'faTrashCan',
            'faGear',
            'faBackwardStep',
            'faChevronLeft',
            'faChevronRight',
            'faForwardStep',
            'faFloppyDisk',
            'faRotateLeft',
            'faPenToSquare',
            'faCircleArrowLeft',
            'faTriangleExclamation',
            'faFileExcel',
            'faEye',
            'faFilePdf',
            'faCode',
            'faPlus',
            'faMinus',
            'faTimes',
            'faCopy',
            'faTrashCan',
            'faFileCsv',
            'faMagnifyingGlass',
            'faUpload',
          ],
        },
      ],
      dirs: [
        './src/components',
        './src/store',
        './src/common',
        './src/CustomHook/api.js',
        './src/CustomHook/alert.js',
        './src/CustomHook/cust.js',
      ], // 自動載入指定目錄下的檔案，用於模組化的組件、自定義 hooks 或工具函式。
      eslintrc: {
        enabled: true, // 自動生成 ESLint 配置檔
      },
      defaultExportByFilename: true,
    }),
  ],
  build: {
    minify: false, // 禁用壓縮
    sourcemap: true, // 啟用 Source Map
  },
});
