import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import ExplorePage from './pages/ExplorePage';
import MapViewPage from './pages/MapViewPage';
import LocationManagerPage from './pages/LocationManagerPage';
import MoodMatchPage from './pages/MoodMatchPage';
import FavoritesPage from './pages/FavoritesPage';
import ProfilePage from './pages/ProfilePage';
import './index.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-inter">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={
              <>
                <Navbar />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <LandingPage />
                </motion.div>
              </>
            } />
            
            <Route path="/auth" element={
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <AuthPage />
              </motion.div>
            } />

            {/* Protected Routes */}
            <Route path="/explore" element={
              <PrivateRoute>
                <>
                  <Navbar />
                  <ExplorePage />
                  <Footer />
                </>
              </PrivateRoute>
            } />

            <Route path="/map-view" element={
              <PrivateRoute>
                <>
                  <Navbar />
                  <MapViewPage />
                </>
              </PrivateRoute>
            } />

            <Route path="/location-manager" element={
              <PrivateRoute>
                <>
                  <Navbar />
                  <LocationManagerPage />
                  <Footer />
                </>
              </PrivateRoute>
            } />

            <Route path="/mood-match" element={
              <PrivateRoute>
                <>
                  <Navbar />
                  <MoodMatchPage />
                  <Footer />
                </>
              </PrivateRoute>
            } />

            <Route path="/favorites" element={
              <PrivateRoute>
                <>
                  <Navbar />
                  <FavoritesPage />
                  <Footer />
                </>
              </PrivateRoute>
            } />

            <Route path="/profile" element={
              <PrivateRoute>
                <>
                  <Navbar />
                  <ProfilePage />
                  <Footer />
                </>
              </PrivateRoute>
            } />
          </Routes>
        </AnimatePresence>
      </div>
    </Router>
  );
}

export default App;