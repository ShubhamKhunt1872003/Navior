import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, 
  MapPin, 
  Star, 
  Clock, 
  Trash2, 
  ExternalLink,
  Calendar,
  Camera,
  Loader,
  AlertCircle,
  Filter
} from 'lucide-react';
import { getPlaces, removeFavorite } from '../api/placeApi';
import { Place } from '../types/Place';

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All Favorites' },
    { id: 'museum', label: 'Museums' },
    { id: 'artwork', label: 'Artwork' },
    { id: 'bench', label: 'Bench' },
    { id: 'clock', label: 'Clock' },
    { id: 'gallery', label: 'Art Galleries' },
    { id: 'restaurant', label: 'Restaurants' },
    { id: 'theatre', label: 'Theatre' },
    { id: 'attraction', label: 'Attractions' }
  ];

  const fetchFavorites = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Use the same getPlaces API but with favorites=true
      const response = await getPlaces(token, 1, 100, '', '', true);
      setFavorites(response.data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const filteredFavorites = favorites.filter(item => {
    if (selectedFilter === 'all') return true;
    return item.type === selectedFilter;
  });

  const handleRemoveFavorite = async (placeId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');

      // Optimistic UI update
      setFavorites(prev => prev.filter(item => item._id !== placeId));

      // API call to remove favorite
      await removeFavorite(token, placeId);

      // Optional: Refresh data to ensure sync
      // await fetchFavorites();
    } catch (err) {
      console.error('Error removing favorite:', err);
      // Revert on error
      fetchFavorites();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Color gradients for letter avatars
  const gradientColors = [
    'from-blue-500 to-blue-600',
    'from-emerald-500 to-emerald-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-orange-500 to-orange-600',
    'from-red-500 to-red-600',
    'from-indigo-500 to-indigo-600',
    'from-teal-500 to-teal-600',
    'from-cyan-500 to-cyan-600',
    'from-amber-500 to-amber-600'
  ];

  const getGradientColor = (name: string) => {
    const index = name.charCodeAt(0) % gradientColors.length;
    return gradientColors[index];
  };

  const getPlaceInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const getLocationString = (location: Place['location']) => {
    return location.city || 'Location not specified';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your favorites...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-800">Error Loading Favorites</h3>
              <p className="text-red-600">{error}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={fetchFavorites}
            className="mt-4 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors duration-200"
          >
            Try Again
          </motion.button>
        </div>
      </div>
    );
  }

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
                My Favorites
              </h1>
              <p className="text-lg text-gray-600">
                Your curated collection of cultural sites and experiences
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">{favorites.length}</div>
                <div className="text-sm text-gray-500">Saved Sites</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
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
        </motion.div>

        {/* Results Count */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-6"
        >
          <p className="text-gray-600">
            Showing <span className="font-semibold text-emerald-600">{filteredFavorites.length}</span> favorite sites
          </p>
        </motion.div>

        {/* Favorites Grid */}
        {filteredFavorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFavorites.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="card overflow-hidden group cursor-pointer"
              >
                {/* Letter Avatar Header */}
                <div className="relative h-48 overflow-hidden">
                  <div className={`w-full h-full bg-gradient-to-br ${getGradientColor(item?.name || item.type)} flex items-center justify-center`}>
                    <div className="text-center text-white">
                      <div className="text-6xl font-bold mb-2">
                        {getPlaceInitial(item?.name || item.type)}
                      </div>
                      <div className="text-sm font-medium opacity-90 px-4">
                        {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Remove Button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFavorite(item._id);
                    }}
                    className="absolute top-4 right-4 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors duration-200">
                      {item?.name || 'Unnamed Site'}
                    </h3>
                  </div>

                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{getLocationString(item.location)}</span>
                  </div>

                  <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium mb-3 capitalize">
                    {item.type}
                  </span>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    {item.opening_hours && (
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>{item.opening_hours}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center space-x-2 text-emerald-600 hover:text-emerald-700 transition-colors duration-200"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span className="text-sm font-medium">View Details</span>
                    </motion.button>
                    
                    <Heart className="w-5 h-5 text-red-500 fill-current" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {selectedFilter === 'all' ? 'No favorites yet' : 'No sites found'}
            </h3>
            <p className="text-gray-600 mb-6">
              {selectedFilter === 'all' 
                ? 'Start exploring cultural sites and save the ones you love!'
                : 'Try adjusting your filter to see more of your favorite sites.'
              }
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              {selectedFilter !== 'all' && (
                <button
                  onClick={() => setSelectedFilter('all')}
                  className="btn-secondary"
                >
                  Show All Favorites
                </button>
              )}
              <motion.a
                href="/explore"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary"
              >
                Explore Cultural Sites
              </motion.a>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;