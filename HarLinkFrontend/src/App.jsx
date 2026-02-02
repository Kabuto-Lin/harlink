import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';

// 使用 React.lazy 動態加載元件
const Login = lazy(() => import('./pages/Login'));
const LineLogin = lazy(() => import('./pages/LineLogin'));
const Forget = lazy(() => import('./pages/Forget'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Home = lazy(() => import('./pages/Home'));
const M = lazy(() => import('./pages/DEMO/M'));
const MD_old = lazy(() => import('./pages/DEMO/MD_old'));
const R = lazy(() => import('./pages/DEMO/R'));
const Q = lazy(() => import('./pages/DEMO/Q'));
const T = lazy(() => import('./pages/DEMO/T'));
const K = lazy(() => import('./pages/K'));
const MD = lazy(() => import('./pages/DEMO/MD'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/linelogin" element={<LineLogin />} />
        <Route path="/forget" element={<Forget />} />
        <Route path="/" element={<Home />}>
          <Route path="m" element={<M />} />
          <Route path="md" element={<MD />} />
          <Route path="r" element={<R />} />
          <Route path="q" element={<Q />} />
          <Route path="t" element={<T />} />
          <Route path="k" element={<K />} />
          <Route index element={<MD />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;
