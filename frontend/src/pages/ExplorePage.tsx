import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { getPlaces, addFavorite, removeFavorite } from '../api/placeApi';
import { Place } from '../types/Place';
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
  Plus,
  X,
  ExternalLink,
  Calendar,
  Globe,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader,
  AlertCircle,
  Wifi,
  Car,
  CreditCard,
  Utensils,
  Map as MapIcon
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

const ExplorePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [selectedSite, setSelectedSite] = useState<Place | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [favoriteAnimation, setFavoriteAnimation] = useState<string | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true); // Start with loading true
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const filters = [
    { id: '', label: 'All Sites' },
    { id: 'museum', label: 'Museums' },
    { id: 'artwork', label: 'Artwork' },
    { id: 'bench', label: 'Bench' },
    { id: 'clock', label: 'Clock' },
    { id: 'gallery', label: 'Art Galleries' },
    { id: 'restaurant', label: 'Restaurants' },
    { id: 'theatre', label: 'Theatre' },
    { id: 'attraction', label: 'Attractions' }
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

  // fetch places function 
  const fetchPlaces = async (page = 1, search = '', category = '') => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await getPlaces(token, page, itemsPerPage, search, category);
      const { total, page: currentPage, limit, totalPages, data } = response.data;

      setPlaces(data);
      setTotalPages(totalPages);
      setTotalResults(total);
      setCurrentPage(currentPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching places:', err);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchPlaces(1, searchQuery, selectedFilter);
  }, []); // Empty dependency array to run only once on mount

  // When filters or search change
  useEffect(() => {
    if (!loading) { // Don't run on initial load
      fetchPlaces(1, searchQuery, selectedFilter);
    }
  }, [searchQuery, selectedFilter]);

  // When page changes
  useEffect(() => {
    if (currentPage > 1 && !loading) {
      fetchPlaces(currentPage, searchQuery, selectedFilter);
    }
  }, [currentPage]);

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

      // API call
      if (place.isFavorite) {
        await removeFavorite(token, placeId);
      } else {
        await addFavorite(token, placeId);
      }

      // Optional: Refresh data to ensure sync
      //await fetchPlaces(currentPage, searchQuery, selectedFilter);
    } catch (err) {
      console.error('Error toggling favorite:', err);
      // Revert on error
      setPlaces(prev => prev.map(p => 
        p._id === placeId ? { ...p, isFavorite: !p.isFavorite } : p
      ));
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

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  const goToFirstPage = () => setCurrentPage(1);
  const goToLastPage = () => setCurrentPage(totalPages);
  const goToPrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));

  // Reset to first page when filter changes
  const handleFilterChange = (filterId: string) => {
    setSelectedFilter(filterId);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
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
              to="/map-view"
              className="hidden md:flex items-center space-x-2 bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <MapIcon className="w-5 h-5" />
              <span>Map View</span>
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
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Filter Tabs and Map View Button */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <motion.button
                  key={filter.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleFilterChange(filter.id)}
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
            
            {/* Mobile Map View Button */}
            <Link
              to="/map-view"
              className="md:hidden flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200"
            >
              <MapIcon className="w-4 h-4" />
              <span>Map View</span>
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
            Found <span className="font-semibold text-emerald-600">{totalResults}</span> cultural sites
            {totalResults > itemsPerPage && (
              <span className="text-sm text-gray-500 ml-2">
                (Page {currentPage} of {totalPages})
              </span>
            )}
          </p>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">Sorted by relevance</span>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading cultural sites...</p>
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
              onClick={() => fetchPlaces(currentPage, searchQuery, selectedFilter)}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200"
            >
              Try Again
            </motion.button>
          </motion.div>
        )}

        {/* Sites Grid */}
        {!loading && !error && (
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
                    {/*<div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="font-medium">4.5</span>
                    </div>*/}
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
                    {/* Opening Hours with Tooltip */}
                    <div 
                      className="flex items-center space-x-1 max-w-[120px]"
                      title={place?.opening_hours || 'Not specified'}
                    >
                      <Clock className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">
                        {place?.opening_hours?.split(',')[0] || 'Not specified'}
                      </span>
                    </div>

                    {/* Phone Contact with Call Functionality */}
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
              // Show current page, first page, last page, and pages around current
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
              <Camera className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No sites found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search or filters to find more cultural sites.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFilter('');
                }}
                className="btn-primary"
              >
                Clear Filters
              </button>
              {/*<Link to="/location-manager" className="btn-secondary">
                Add New Sites
              </Link>*/}
            </div>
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

                {/* Title Overlay */}
                <div className="absolute bottom-4 left-4 text-white">
                  <h2 className="text-3xl font-bold mb-2">{selectedSite?.name || 'Unnamed Site'}</h2>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{getLocationString(selectedSite.location)}</span>
                    </div>
                    {/*<div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span>4.5</span>
                      <span className="text-sm opacity-80">(125 reviews)</span>
                    </div>*/}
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
                              text: `Check out ${selectedSite?.name || 'this cultural site'} - a ${selectedSite.type} in ${getLocationString(selectedSite.location)}`,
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

export default ExplorePage;