import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { 
  MapPin, 
  Search, 
  Users, 
  Heart, 
  ArrowRight, 
  Star,
  Clock,
  Globe,
  Sparkles,
  Camera
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LandingPage = () => {
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([52.5200, 13.4050]); // Berlin

  const features = [
    {
      icon: MapPin,
      title: 'Cultural Discovery',
      description: 'Explore authentic local heritage sites and hidden cultural gems',
      color: 'from-emerald-600 to-emerald-700'
    },
    {
      icon: Users,
      title: 'Find Companions',
      description: 'Connect with like-minded travelers who share your interests',
      color: 'from-purple-600 to-pink-600'
    },
    {
      icon: Heart,
      title: 'Personalized Experience',
      description: 'Get recommendations based on your mood and preferences',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Globe,
      title: 'Global Network',
      description: 'Access cultural sites and companions worldwide',
      color: 'from-blue-600 to-indigo-600'
    }
  ];

  const culturalSites = [
    {
      id: 1,
      name: 'Brandenburg Gate',
      position: [52.5163, 13.3777] as [number, number],
      description: 'Iconic neoclassical monument and symbol of German reunification.',
      rating: 4.8
    },
    {
      id: 2,
      name: 'Museum Island',
      position: [52.5211, 13.3983] as [number, number],
      description: 'UNESCO World Heritage site with five world-famous museums.',
      rating: 4.9
    },
    {
      id: 3,
      name: 'Berlin Cathedral',
      position: [52.5190, 13.4009] as [number, number],
      description: 'Magnificent baroque cathedral with stunning dome views.',
      rating: 4.7
    },
    {
      id: 4,
      name: 'East Side Gallery',
      position: [52.5058, 13.4394] as [number, number],
      description: 'Longest remaining section of the Berlin Wall, now an open-air gallery.',
      rating: 4.6
    }
  ];

  useEffect(() => {
    // Get user's location if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
        },
        () => {
          // Keep default Berlin coordinates if geolocation fails
        }
      );
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="bg-white shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-800">Navior</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/auth" className="btn-secondary">
                Login
              </Link>
              <Link to="/auth" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative py-16 gradient-hero">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Discover Culture,<br />
              <span className="text-emerald-200">Connect with Explorers</span>
            </h1>
            <p className="text-xl text-emerald-100 mb-8 max-w-3xl mx-auto">
              Explore authentic cultural landmarks and connect with like-minded travelers 
              who share your passion for heritage and discovery.
            </p>

            {/* Search Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto mb-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">From</label>
                  <div className="relative">
                    <MapPin className="input-icon" />
                    <input
                      type="text"
                      placeholder="Your current location"
                      value={startLocation}
                      onChange={(e) => setStartLocation(e.target.value)}
                      className="form-input pl-12"
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">To</label>
                  <div className="relative">
                    <Search className="input-icon" />
                    <input
                      type="text"
                      placeholder="Where do you want to explore?"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="form-input pl-12"
                    />
                  </div>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full mt-6 flex items-center justify-center space-x-2"
              >
                <span>Start Exploring</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>

            {/* Interactive Map */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="hero-map-container mx-auto max-w-6xl"
            >
              <MapContainer
                center={mapCenter}
                zoom={12}
                style={{ height: '100%', width: '100%' }}
                className="rounded-2xl"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {culturalSites.map((site) => (
                  <Marker key={site.id} position={site.position}>
                    <Popup>
                      <div className="p-2">
                        <h3 className="font-semibold text-gray-800 mb-1">{site.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{site.description}</p>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm font-medium">{site.rating}</span>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mt-12"
            >
              <Link to="/explore" className="btn-secondary">
                Explore Cultural Sites
              </Link>
              <Link to="/companion" className="btn-secondary">
                Find Travel Companions
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Floating Elements */}
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/4 left-1/4 w-3 h-3 bg-emerald-300 rounded-full opacity-60"
        />
        <motion.div
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute top-1/3 right-1/3 w-2 h-2 bg-white rounded-full opacity-40"
        />
        <motion.div
          animate={{ y: [0, -25, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-1/3 left-1/6 w-4 h-4 bg-emerald-200 rounded-full opacity-50"
        />
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-gray-800 mb-6">
              Why Choose Navior?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We make cultural exploration seamless and social, connecting you with 
              both heritage sites and fellow explorers.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -10 }}
                  className="card p-8 text-center"
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">
              Ready to Start Your Cultural Journey?
            </h2>
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
              Join our community of cultural explorers and discover amazing heritage sites 
              with companions who share your passion.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link to="/auth" className="btn-primary text-lg px-8 py-4">
                  Start Exploring Today
                </Link>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link to="/mood-match" className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-8 py-4 rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl text-lg">
                  Try MoodMatch
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;