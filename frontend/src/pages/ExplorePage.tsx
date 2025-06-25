import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Heart, 
  Clock,
  Users,
  Camera,
  Settings,
  Plus
} from 'lucide-react';

const ExplorePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'

  const filters = [
    { id: 'all', label: 'All Sites' },
    { id: 'museums', label: 'Museums' },
    { id: 'monuments', label: 'Monuments' },
    { id: 'temples', label: 'Temples' },
    { id: 'heritage', label: 'Heritage Sites' },
    { id: 'galleries', label: 'Art Galleries' }
  ];

  const culturalSites = [
    {
      id: 1,
      name: 'Brandenburg Gate',
      location: 'Berlin, Germany',
      type: 'monuments',
      rating: 4.8,
      reviews: 2847,
      distance: '2.3 km',
      image: 'https://images.pexels.com/photos/1363876/pexels-photo-1363876.jpeg',
      description: 'Iconic neoclassical monument and symbol of German reunification.',
      openHours: '24/7',
      isFavorite: false
    },
    {
      id: 2,
      name: 'Pergamon Museum',
      location: 'Berlin, Germany',
      type: 'museums',
      rating: 4.7,
      reviews: 1923,
      distance: '3.1 km',
      image: 'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg',
      description: 'World-renowned museum showcasing ancient architectural masterpieces.',
      openHours: '10:00 - 18:00',
      isFavorite: true
    },
    {
      id: 3,
      name: 'Museum Island',
      location: 'Berlin, Germany', 
      type: 'heritage',
      rating: 4.9,
      reviews: 3241,
      distance: '2.8 km',
      image: 'https://images.pexels.com/photos/2901216/pexels-photo-2901216.jpeg',
      description: 'UNESCO World Heritage site with five world-famous museums.',
      openHours: '10:00 - 18:00',
      isFavorite: false
    },
    {
      id: 4,
      name: 'East Side Gallery',
      location: 'Berlin, Germany',
      type: 'galleries',
      rating: 4.6,
      reviews: 1567,
      distance: '4.2 km',
      image: 'https://images.pexels.com/photos/1363876/pexels-photo-1363876.jpeg',
      description: 'Longest remaining section of the Berlin Wall, now an open-air gallery.',
      openHours: '24/7',
      isFavorite: false
    },
    {
      id: 5,
      name: 'Neues Museum',
      location: 'Berlin, Germany',
      type: 'museums',
      rating: 4.7,
      reviews: 2156,
      distance: '2.9 km',
      image: 'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg',
      description: 'Home to the famous bust of Nefertiti and Egyptian collections.',
      openHours: '10:00 - 18:00',
      isFavorite: true
    },
    {
      id: 6,
      name: 'Berlin Cathedral',
      location: 'Berlin, Germany',
      type: 'temples',
      rating: 4.5,
      reviews: 1834,
      distance: '2.6 km',
      image: 'https://images.pexels.com/photos/2901216/pexels-photo-2901216.jpeg',
      description: 'Magnificent baroque cathedral with stunning dome views.',
      openHours: '09:00 - 20:00',
      isFavorite: false
    }
  ];

  const filteredSites = culturalSites.filter(site => {
    const matchesSearch = site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         site.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || site.type === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const toggleFavorite = (siteId: number) => {
    // In a real app, this would update the backend
    console.log('Toggling favorite for site:', siteId);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                Explore Cultural Sites
              </h1>
              <p className="text-lg text-gray-600">
                Discover authentic heritage sites and cultural landmarks near you
              </p>
            </div>
            <Link
              to="/location-manager"
              className="hidden md:flex items-center space-x-2 bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Settings className="w-5 h-5" />
              <span>Manage Sites</span>
            </Link>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search cultural sites, museums, monuments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Filter Tabs and Manage Button */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <motion.button
                  key={filter.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedFilter === filter.id
                      ? 'bg-emerald-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600'
                  }`}
                >
                  {filter.label}
                </motion.button>
              ))}
            </div>
            
            {/* Mobile Manage Button */}
            <Link
              to="/location-manager"
              className="md:hidden flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Manage</span>
            </Link>
          </div>
        </motion.div>

        {/* Results Count */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex items-center justify-between mb-6"
        >
          <p className="text-gray-600">
            Found <span className="font-semibold text-emerald-600">{filteredSites.length}</span> cultural sites
          </p>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">Sorted by distance</span>
          </div>
        </motion.div>

        {/* Sites Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredSites.map((site, index) => (
            <motion.div
              key={site.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="card overflow-hidden cursor-pointer group relative"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={site.image}
                  alt={site.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Favorite Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(site.id);
                  }}
                  className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                    site.isFavorite
                      ? 'bg-red-500 text-white'
                      : 'bg-white/80 text-gray-600 hover:bg-white'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${site.isFavorite ? 'fill-current' : ''}`} />
                </motion.button>

                {/* Distance Badge */}
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-gray-800">
                  <MapPin className="w-3 h-3 inline mr-1" />
                  {site.distance}
                </div>

                {/* Hover Action - Fixed positioning */}
                <div className="absolute inset-x-0 bottom-0 bg-emerald-600 text-white text-center py-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
                  <span className="font-medium">View Details</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-xl font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors duration-200">
                    {site.name}
                  </h3>
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="font-medium">{site.rating}</span>
                  </div>
                </div>

                <p className="text-gray-600 mb-2">{site.location}</p>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{site.description}</p>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{site.openHours}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{site.reviews} reviews</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredSites.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Camera className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No sites found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search or filters to find more cultural sites.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFilter('all');
                }}
                className="btn-primary"
              >
                Clear Filters
              </button>
              <Link to="/location-manager" className="btn-secondary">
                Add New Sites
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ExplorePage;