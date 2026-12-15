import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppleNav } from './components';
import HomePage from './pages/HomePage';
import Ch2Page from './pages/ch2/Ch2Page';
import Ch3Page from './pages/ch3/Ch3Page';
import Ch4Page from './pages/ch4/Ch4Page';
import Ch5Page from './pages/ch5/Ch5Page';
import Ch7Page from './pages/ch7/Ch7Page';
import Ch8Page from './pages/ch8/Ch8Page';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppleNav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/ch2" element={<Ch2Page />} />
        <Route path="/ch3" element={<Ch3Page />} />
        <Route path="/ch4" element={<Ch4Page />} />
        <Route path="/ch5" element={<Ch5Page />} />
        <Route path="/ch7" element={<Ch7Page />} />
        <Route path="/ch8" element={<Ch8Page />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
