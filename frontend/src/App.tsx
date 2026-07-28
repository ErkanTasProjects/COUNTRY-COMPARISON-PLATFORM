import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import ComparePage from './pages/ComparePage';
import SearchPage from './pages/SearchPage';
import PricingPage from './pages/PricingPage';
import GamesPage from './pages/GamesPage';
import LeaderboardPage from './pages/LeaderboardPage';
import BattlePage from './pages/BattlePage';
import GlobePage from './pages/GlobePage';
import ArenaPage from './pages/ArenaPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="home" element={<HomePage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="map" element={<Navigate to="/globe" replace />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="games" element={<GamesPage />} />
          <Route path="battle" element={<BattlePage />} />
          <Route path="arena" element={<ArenaPage />} />
          <Route path="globe" element={<GlobePage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
