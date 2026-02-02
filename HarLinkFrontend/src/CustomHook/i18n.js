import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import intervalPlural from 'i18next-intervalplural-postprocessor';
import backend from 'i18next-http-backend';

i18n
  .use(backend) //從後端撈語言包
  .use(initReactI18next) //初始化i18n
  .use(intervalPlural) //客製特定變數
  .init({
    backend: {
      //網頁載入時去下載語言檔的位置
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    lng: 'zh', //預設語言
    fallbackLng: 'en', //當其他語言包讀不到時，讀取"en"的語言包
    interpolation: {
      escapeValue: false, //跳脫字元，防止xss攻擊，react已預防，設定false即可
    },
  });
