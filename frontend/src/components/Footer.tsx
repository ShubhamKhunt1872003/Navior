import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Mail, Phone, Globe, Home, Compass, Sparkles, Heart, User } from 'lucide-react';

const Footer = () => {
  const quickLinks = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/explore', label: 'Explore', icon: Compass },
    { path: '/mood-match', label: 'MoodMatch', icon: Sparkles },
    { path: '/favorites', label: 'Favorites', icon: Heart }
  ];

  const userLinks = [
    { path: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Description - No changes */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">Navior</span>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
            Discover cultural landmarks and explore the world through local heritage and authentic experiences. Immerse yourself in diverse traditions, vibrant histories, and hidden gems rooted in the heart of Chemnitz.   
            </p>
            <div className="flex space-x-4">
              <motion.a
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                href="/"
                className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center hover:bg-emerald-600 transition-colors duration-200"
              >
                <Globe className="w-5 h-5 text-white" />
              </motion.a>
            </div>
          </div>

          {/* Quick Links - Now with proper links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((item) => (
                <li key={item.path}>
                  <motion.a
                    whileHover={{ x: 5 }}
                    href={item.path}
                    className="text-gray-300 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>

          {/* User Links - Now with proper links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">User</h3>
            <ul className="space-y-2">
              {userLinks.map((item) => (
                <li key={item.path}>
                  <motion.a
                    whileHover={{ x: 5 }}
                    href={item.path}
                    className="text-gray-300 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © 2025 Navior. All rights reserved. Made with ❤️ for cultural explorers.
          </p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;