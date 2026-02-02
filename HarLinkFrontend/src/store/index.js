import { createSlice, configureStore, combineReducers } from '@reduxjs/toolkit';

// 側邊menu的開關
const aSideSlice = createSlice({
  name: 'aSideSlice',
  initialState: {
    value: false,
  },
  reducers: {
    // Aside 開關 的 action
    aSideOpen: (state) => {
      state.value = !state.value;
    },
  },
});

// Loading畫面的開關
const loadingSlice = createSlice({
  name: 'loadingSlice',
  initialState: {
    value: false,
  },
  reducers: {
    setLoading: (state, action) => {
      // state.value = !state.value;
      state.value = action.payload; // 通过 action.payload 设置 true 或 false
    },
  },
});

// 渲染頁面元件的 action
const pageSlice = createSlice({
  name: 'pageSlice',
  initialState: {
    currentPage: {
      // 預設的顯示畫面
      url: 'AGF001F',
      url_path: 'agf',
      // url: 'MD',
      // url_path: 'DEMO',
    },
    reloadKey: 0,
  },
  reducers: {
    setPage: (state, action) => {
      state.currentPage = action.payload; // 通过 action.payload 设置狀態
      state.reloadKey = Date.now();
    },
  },
});

// export actions
export const { aSideOpen } = aSideSlice.actions;
export const { setLoading } = loadingSlice.actions;
export const { setPage } = pageSlice.actions;

// combine reducers
const rootReducer = combineReducers({
  aSide: aSideSlice.reducer,
  loading: loadingSlice.reducer,
  page: pageSlice.reducer,
});

// configure store
const store = configureStore({
  reducer: rootReducer,
});

export default store;
