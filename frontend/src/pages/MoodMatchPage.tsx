import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getPlacesByMood } from '../api/moodApi';
import { addFavorite, removeFavorite } from '../api/placeApi';
import { Place } from '../types/Place';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { 
  Sparkles, 
  Mountain, 
  Coffee, 
  Music, 
  Book, 
  Camera, 
  Heart, 
  Sunset,
  MapPin,
  Star,
  Clock,
  Phone,
  Globe,
  ExternalLink,
  X,
  Wifi,
  Car,
  CreditCard,
  Utensils,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader,
  AlertCircle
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

const MoodMatchPage = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [selectedSite, setSelectedSite] = useState<Place | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [favoriteAnimation, setFavoriteAnimation] = useState<string | null>(null);
  const itemsPerPage = 6;

  const moods = [
    {
      id: 'curious',
      label: 'Curious',
      icon: Book,
      color: 'bg-blue-500',
      gradient: 'from-blue-400 to-blue-600',
      description: 'Ready to learn and discover new things'
    },
    {
      id: 'adventurous',
      label: 'Adventurous',
      icon: Mountain,
      color: 'bg-green-500',
      gradient: 'from-green-400 to-green-600',
      description: 'Seeking exciting and bold experiences'
    },
    {
      id: 'reflective',
      label: 'Reflective',
      icon: Sunset,
      color: 'bg-orange-500',
      gradient: 'from-orange-400 to-orange-600',
      description: 'Looking for peaceful, contemplative moments'
    },
    {
      id: 'social',
      label: 'Social',
      icon: Heart,
      color: 'bg-pink-500',
      gradient: 'from-pink-400 to-pink-600',
      description: 'Want to connect with others and share experiences'
    },
    {
      id: 'artistic',
      label: 'Artistic',
      icon: Camera,
      color: 'bg-purple-500',
      gradient: 'from-purple-400 to-purple-600',
      description: 'Inspired by creativity and visual beauty'
    },
    {
      id: 'relaxed',
      label: 'Relaxed',
      icon: Coffee,
      color: 'bg-yellow-500',
      gradient: 'from-yellow-400 to-yellow-600',
      description: 'Seeking calm and stress-free activities'
    },
    {
      id: 'energetic',
      label: 'Energetic',
      icon: Music,
      color: 'bg-red-500',
      gradient: 'from-red-400 to-red-600',
      description: 'Full of energy and ready for dynamic experiences'
    },
    {
      id: 'spiritual',
      label: 'Spiritual',
      icon: Sparkles,
      color: 'bg-indigo-500',
      gradient: 'from-indigo-400 to-indigo-600',
      description: 'Seeking deeper meaning and connection'
    }
  ];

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

  // Get gradient color based on place name
  const getGradientColor = (name: string) => {
    const index = name.charCodeAt(0) % gradientColors.length;
    return gradientColors[index];
  };

  // Get first letter of place name
  const getPlaceInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  // Format address from location object
  const formatAddress = (location: Place['location']) => {
    const parts = [
      location.house_number,
      location.street,
      location.postcode,
      location.city
    ].filter(Boolean);
    return parts.join(', ') || 'Address not available';
  };

  // Get full location string
  const getLocationString = (location: Place['location']) => {
    return location.city || 'Location not specified';
  };

  // Get available features for a place
  const getPlaceFeatures = (place: Place) => {
    const features = [];
    
    if (place.features?.wheelchair_accessible === 'yes') features.push('Wheelchair Accessible');
    if (place.features?.internet_access === 'yes' || place.features?.internet_access === 'wlan') features.push('WiFi');
    if (place.features?.outdoor_seating === 'yes') features.push('Outdoor Seating');
    if (place.features?.takeaway === 'yes') features.push('Takeaway');
    
    // Safely check payment methods
    if (place.payment_methods?.credit_cards === 'yes') features.push('Credit Cards');
    if (place.payment_methods?.cash === 'yes') features.push('Cash');
    
    // Safely check diet options
    if (place.features?.diet?.vegetarian === 'yes') features.push('Vegetarian');
    if (place.features?.diet?.vegan === 'yes') features.push('Vegan');
    
    return features;
  };

  // Get feature icons
  const getFeatureIcon = (feature: string) => {
    switch (feature.toLowerCase()) {
      case 'wifi':
      case 'internet_access':
        return <Wifi className="w-4 h-4" />;
      case 'parking':
        return <Car className="w-4 h-4" />;
      case 'credit_cards':
        return <CreditCard className="w-4 h-4" />;
      case 'restaurant':
      case 'cuisine':
        return <Utensils className="w-4 h-4" />;
      default:
        return <Star className="w-4 h-4" />;
    }
  };

  // Fetch places by mood
  const fetchPlacesByMood = async (mood: string, page = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await getPlacesByMood(token, mood, page, itemsPerPage);
      const { total, page: currentPage, totalPages, data } = response.data;

      setPlaces(data);
      setTotalPages(totalPages);
      setTotalResults(total);
      setCurrentPage(currentPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching places by mood:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodSelect = async (moodId: string) => {
    setSelectedMood(moodId);
    setIsMatching(true);
    setCurrentPage(1);
    
    // Simulate loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsMatching(false);
    
    // Fetch places for the selected mood
    await fetchPlacesByMood(moodId, 1);
  };

  // Pagination functions
  const goToPage = (page: number) => {
    setCurrentPage(page);
    if (selectedMood) {
      fetchPlacesByMood(selectedMood, page);
    }
  };

  const goToFirstPage = () => goToPage(1);
  const goToLastPage = () => goToPage(totalPages);
  const goToPrevPage = () => goToPage(Math.max(currentPage - 1, 1));
  const goToNextPage = () => goToPage(Math.min(currentPage + 1, totalPages));

  const toggleFavorite = async (placeId: string) => {
    setFavoriteAnimation(placeId);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');

      const place = places.find(p => p._id === placeId);
      if (!place) return;

      // Optimistic UI update
      setPlaces(prev => prev.map(p => 
        p._id === placeId ? { ...p, isFavorite: !p.isFavorite } : p
      ));

      // Update selected site if it's the same place
      if (selectedSite && selectedSite._id === placeId) {
        setSelectedSite(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
      }

      // API call
      if (place.isFavorite) {
        await removeFavorite(token, placeId);
      } else {
        await addFavorite(token, placeId);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      // Revert on error
      setPlaces(prev => prev.map(p => 
        p._id === placeId ? { ...p, isFavorite: !p.isFavorite } : p
      ));
      if (selectedSite && selectedSite._id === placeId) {
        setSelectedSite(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
      }
    } finally {
      setTimeout(() => setFavoriteAnimation(null), 600);
    }
  };

  const openSiteModal = (place: Place) => {
    setSelectedSite(place);
    setShowModal(true);
  };

  const closeSiteModal = () => {
    setShowModal(false);
    setSelectedSite(null);
  };

  const selectedMoodData = moods.find(mood => mood.id === selectedMood);

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            MoodMatch Discovery
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Tell us how you're feeling, and we'll find the perfect cultural experiences 
            that match your current mood and energy.
          </p>
        </motion.div>

        {/* Mood Selection */}
        {!selectedMood && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="text-2xl font-semibold text-gray-800 text-center mb-8">
              How are you feeling today?
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {moods.map((mood, index) => {
                const Icon = mood.icon;
                return (
                  <motion.button
                    key={mood.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMoodSelect(mood.id)}
                    className="card p-6 text-center hover:shadow-2xl transition-all duration-300 group"
                  >
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mood.gradient} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {mood.label}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {mood.description}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {isMatching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Finding your perfect matches...
            </h3>
            <p className="text-gray-600">
              We're analyzing cultural sites that match your {selectedMoodData?.label.toLowerCase()} mood
            </p>
            <div className="mt-6">
              <Loader className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
            </div>
          </motion.div>
        )}

        {/* Results */}
        {selectedMood && !isMatching && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Selected Mood Display */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedMoodData?.gradient} flex items-center justify-center`}>
                    {selectedMoodData && (
                      <selectedMoodData.icon className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-800">
                      Feeling {selectedMoodData?.label}
                    </h3>
                    <p className="text-gray-600">
                      {selectedMoodData?.description}
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedMood(null);
                    setIsMatching(false);
                    setPlaces([]);
                    setCurrentPage(1);
                  }}
                  className="btn-secondary"
                >
                  Change Mood
                </motion.button>
              </div>
            </div>

            {/* Results Count */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex items-center justify-between mb-6"
            >
              <p className="text-gray-600">
                Found <span className="font-semibold text-emerald-600">{totalResults}</span> perfect matches for your mood
                {totalResults > itemsPerPage && (
                  <span className="text-sm text-gray-500 ml-2">
                    (Page {currentPage} of {totalPages})
                  </span>
                )}
              </p>
            </motion.div>

            {/* Loading State for Places */}
            {loading && (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <Loader className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
                  <p className="text-gray-600">Loading mood-matched sites...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8"
              >
                <div className="flex items-center space-x-3">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-800">Error Loading Sites</h3>
                    <p className="text-red-600">{error}</p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectedMood && fetchPlacesByMood(selectedMood, currentPage)}
                  className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
                >
                  Try Again
                </motion.button>
              </motion.div>
            )}

            {/* Matched Sites Grid */}
            {!loading && !error && places.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                {places.map((place, index) => (
                  <motion.div
                    key={place._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    whileHover={{ y: -10 }}
                    className="card overflow-hidden cursor-pointer group relative"
                  >
                    {/* Letter Avatar Header */}
                    <div className="relative h-48 overflow-hidden">
                      <div className={`w-full h-full bg-gradient-to-br ${getGradientColor(place?.name || place.type)} flex items-center justify-center`}>
                        <div className="text-center text-white">
                          <div className="text-6xl font-bold mb-2">
                            {getPlaceInitial(place?.name || place.type)}
                          </div>
                          <div className="text-sm font-medium opacity-90 px-4">
                            {place.type.charAt(0).toUpperCase() + place.type.slice(1)}
                          </div>
                        </div>
                      </div>
                      
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Perfect Match Badge */}
                      <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Perfect Match
                      </div>
                      
                      {/* Favorite Button */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(place._id);
                        }}
                        className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                          place.isFavorite
                            ? 'bg-red-500 text-white'
                            : 'bg-white/80 text-gray-600 hover:bg-white'
                        }`}
                      >
                        <Heart 
                          className={`w-5 h-5 ${place.isFavorite ? 'fill-current' : ''} ${
                            favoriteAnimation === place._id ? 'animate-bounce' : ''
                          }`} 
                        />
                      </motion.button>

                      {/* Coordinates Badge */}
                      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-gray-800">
                        <MapPin className="w-3 h-3 inline mr-1" />
                        {place.coordinates.latitude.toFixed(3)}, {place.coordinates.longitude.toFixed(3)}
                      </div>

                      {/* Hover Action - View Details */}
                      <div 
                        onClick={() => openSiteModal(place)}
                        className="absolute inset-x-0 bottom-0 bg-emerald-600 text-white text-center py-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10 cursor-pointer"
                      >
                        <span className="font-medium">View Details</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-xl font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors duration-200 line-clamp-1">
                          {place?.name || 'Unnamed Site'}
                        </h3>
                      </div>

                      <p className="text-gray-600 mb-2 flex items-center">
                        <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{getLocationString(place.location)}</span>
                      </p>

                      {/* Features */}
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1">
                          {getPlaceFeatures(place).slice(0, 3).map((feature, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-medium"
                            >
                              {feature}
                            </span>
                          ))}
                          {getPlaceFeatures(place).length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                              +{getPlaceFeatures(place).length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-500">
                        {/* Opening Hours */}
                        <div 
                          className="flex items-center space-x-1 max-w-[120px]"
                          title={place?.opening_hours || 'Not specified'}
                        >
                          <Clock className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">
                            {place?.opening_hours?.split(',')[0] || 'Not specified'}
                          </span>
                        </div>

                        {/* Phone Contact */}
                        {place?.contact?.phone && (
                          <a 
                            href={`tel:${place.contact.phone}`}
                            className="flex items-center space-x-1 hover:text-emerald-600 transition-colors"
                            title={`Call ${place.contact.phone}`}
                          >
                            <Phone className="w-4 h-4" />
                            <span>Contact</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && !error && totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex items-center justify-center space-x-2 mb-8"
              >
                {/* First Page */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToFirstPage}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentPage === 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  <ChevronsLeft className="w-5 h-5" />
                </motion.button>

                {/* Previous Page */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentPage === 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>

                {/* Page Numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  const showPage = page === 1 || 
                                  page === totalPages || 
                                  (page >= currentPage - 1 && page <= currentPage + 1);
                  
                  if (!showPage && page === currentPage - 2) {
                    return <span key={page} className="px-2 text-gray-400">...</span>;
                  }
                  if (!showPage && page === currentPage + 2) {
                    return <span key={page} className="px-2 text-gray-400">...</span>;
                  }
                  if (!showPage) return null;

                  return (
                    <motion.button
                      key={page}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => goToPage(page)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                        currentPage === page
                          ? 'bg-emerald-600 text-white shadow-lg'
                          : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      {page}
                    </motion.button>
                  );
                })}

                {/* Next Page */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentPage === totalPages
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>

                {/* Last Page */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToLastPage}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    currentPage === totalPages
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  <ChevronsRight className="w-5 h-5" />
                </motion.button>
              </motion.div>
            )}

            {/* Empty State */}
            {!loading && !error && places.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center py-16"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No matches found for your mood
                </h3>
                <p className="text-gray-600 mb-6">
                  We couldn't find cultural sites matching your {selectedMoodData?.label.toLowerCase()} mood. Try a different mood or check back later.
                </p>
                <button
                  onClick={() => {
                    setSelectedMood(null);
                    setPlaces([]);
                    setCurrentPage(1);
                  }}
                  className="btn-primary"
                >
                  Try Another Mood
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>

      {/* Site Details Modal */}
      <AnimatePresence>
        {showModal && selectedSite && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={closeSiteModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="relative">
                <div className={`w-full h-64 bg-gradient-to-br ${getGradientColor(selectedSite?.name || selectedSite.type)} flex items-center justify-center`}>
                  <div className="text-center text-white">
                    <div className="text-8xl font-bold mb-4">
                      {getPlaceInitial(selectedSite?.name || selectedSite.type)}
                    </div>
                    <div className="text-lg font-medium opacity-90">
                      {selectedSite.type.charAt(0).toUpperCase() + selectedSite.type.slice(1)}
                    </div>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                
                {/* Close Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={closeSiteModal}
                  className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-white/30 transition-colors duration-200"
                >
                  <X className="w-6 h-6" />
                </motion.button>

                {/* Favorite Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => toggleFavorite(selectedSite._id)}
                  className={`absolute top-4 right-16 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                    selectedSite.isFavorite
                      ? 'bg-red-500 text-white'
                      : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${selectedSite.isFavorite ? 'fill-current' : ''}`} />
                </motion.button>

                {/* Perfect Match Badge */}
                <div className="absolute top-4 left-4 bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                  Perfect Match for {selectedMoodData?.label}
                </div>

                {/* Title Overlay */}
                <div className="absolute bottom-4 left-4 text-white">
                  <h2 className="text-3xl font-bold mb-2">{selectedSite?.name || 'Unnamed Site'}</h2>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{getLocationString(selectedSite.location)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Main Content */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Description */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-3">About</h3>
                      <p className="text-gray-600 leading-relaxed">
                        {selectedSite?.name || 'This site'} is a {selectedSite.type} located in {getLocationString(selectedSite.location)}. 
                        This location perfectly matches your {selectedMoodData?.label.toLowerCase()} mood.
                        {selectedSite?.features?.cuisine && ` Specializing in ${selectedSite?.features?.cuisine} cuisine.`}
                        {selectedSite?.artwork_details?.artist_name && ` Features artwork by ${selectedSite?.artwork_details.artist_name}.`}
                      </p>
                    </div>

                    {/* Features */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-3">Features & Amenities</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {getPlaceFeatures(selectedSite).map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-2 p-3 bg-emerald-50 rounded-lg"
                          >
                            {getFeatureIcon(feature)}
                            <span className="text-sm font-medium text-emerald-700">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Map */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-3">Location</h3>
                      <div className="h-64 rounded-lg overflow-hidden">
                        <MapContainer
                          center={[selectedSite.coordinates.latitude, selectedSite.coordinates.longitude]}
                          zoom={15}
                          style={{ height: '100%', width: '100%' }}
                        >
                          <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          />
                          <Marker position={[selectedSite.coordinates.latitude, selectedSite.coordinates.longitude]}>
                            <Popup>
                              <div className="p-2">
                                <h4 className="font-semibold">{selectedSite?.name || 'Cultural Site'}</h4>
                                <p className="text-sm text-gray-600">{formatAddress(selectedSite.location)}</p>
                              </div>
                            </Popup>
                          </Marker>
                        </MapContainer>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-6">
                    {/* Mood Match Info */}
                    <div className="bg-emerald-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-emerald-800 mb-4 flex items-center">
                        <Sparkles className="w-5 h-5 mr-2" />
                        Mood Match
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${selectedMoodData?.gradient} flex items-center justify-center`}>
                            {selectedMoodData && (
                              <selectedMoodData.icon className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-emerald-800">Your Mood</div>
                            <div className="text-sm text-emerald-600">{selectedMoodData?.label}</div>
                          </div>
                        </div>
                        <p className="text-sm text-emerald-700">
                          This {selectedSite.type} is perfect for when you're feeling {selectedMoodData?.label.toLowerCase()}.
                        </p>
                      </div>
                    </div>

                    {/* Quick Info */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Info</h3>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <Clock className="w-5 h-5 text-gray-400" />
                          <div>
                            <div className="text-sm font-medium text-gray-800">Opening Hours</div>
                            <div className="text-sm text-gray-600">{selectedSite?.opening_hours || 'Not specified'}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <MapPin className="w-5 h-5 text-gray-400" />
                          <div>
                            <div className="text-sm font-medium text-gray-800">Type</div>
                            <div className="text-sm text-gray-600 capitalize">{selectedSite.type}</div>
                          </div>
                        </div>
                        
                        {selectedSite?.features?.cuisine && (
                          <div className="flex items-center space-x-3">
                            <Utensils className="w-5 h-5 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium text-gray-800">Cuisine</div>
                              <div className="text-sm text-gray-600 capitalize">{selectedSite?.features.cuisine}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contact Info */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Contact</h3>
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3">
                          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium text-gray-800">Address</div>
                            <div className="text-sm text-gray-600">{formatAddress(selectedSite.location)}</div>
                          </div>
                        </div>
                        
                        {selectedSite?.contact?.phone && (
                          <div className="flex items-center space-x-3">
                            <Phone className="w-5 h-5 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium text-gray-800">Phone</div>
                              <div className="text-sm text-gray-600">{selectedSite.contact.phone}</div>
                            </div>
                          </div>
                        )}

                        {selectedSite?.contact?.website && (
                          <div className="flex items-center space-x-3">
                            <Globe className="w-5 h-5 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium text-gray-800">Website</div>
                              <a 
                                href={selectedSite.contact.website.startsWith('http') 
                                  ? selectedSite.contact.website 
                                  : `https://${selectedSite.contact.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                              >
                                <span>{selectedSite.contact.website}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment Methods */}
                    {(selectedSite?.payment_methods?.cash || selectedSite?.payment_methods?.credit_cards) && (
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Methods</h3>
                        <div className="space-y-2">
                          {selectedSite?.payment_methods?.cash === 'yes' && (
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              <span className="text-sm text-gray-600">Cash accepted</span>
                            </div>
                          )}
                          {selectedSite?.payment_methods?.credit_cards === 'yes' && (
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              <span className="text-sm text-gray-600">Credit cards accepted</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-primary w-full"
                        onClick={() => {
                          const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedSite.coordinates.latitude},${selectedSite.coordinates.longitude}`;
                          window.open(url, '_blank');
                        }}
                      >
                        Get Directions
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-secondary w-full"
                        onClick={() => {
                          if (navigator.share) {
                            navigator.share({
                              title: selectedSite?.name || 'Cultural Site',
                              text: `Check out ${selectedSite?.name || 'this cultural site'} - perfect for when you're feeling ${selectedMoodData?.label.toLowerCase()}!`,
                              url: `https://www.google.com/maps/dir/?api=1&destination=${selectedSite.coordinates.latitude},${selectedSite.coordinates.longitude}`
                            });
                          }
                        }}
                      >
                        Share Location
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MoodMatchPage;