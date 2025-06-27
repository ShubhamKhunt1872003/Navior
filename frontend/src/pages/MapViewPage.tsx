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
  ArrowLeft,
  Layers,
  X,
  ExternalLink,
  Globe,
  Phone,
  Utensils,
  Wifi,
  Car,
  CreditCard,
  Loader,
  AlertCircle,
  Grid3X3,
  Map as MapIcon,
  ChevronLeft,
  ChevronRight,
  Menu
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

const MapViewPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [selectedSite, setSelectedSite] = useState<Place | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([50.8278, 12.9214]); // Chemnitz center
  const [mapZoom, setMapZoom] = useState(12);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [allFilterCounts, setAllFilterCounts] = useState<Record<string, number>>({});
  const itemsPerPage = 10;

  const filters = [
    { id: '', label: 'All Sites', color: 'bg-gray-500' },
    { id: 'museum', label: 'Museums', color: 'bg-blue-500' },
    { id: 'artwork', label: 'Artwork', color: 'bg-purple-500' },
    { id: 'bench', label: 'Bench', color: 'bg-green-500' },
    { id: 'clock', label: 'Clock', color: 'bg-orange-500' },
    { id: 'gallery', label: 'Art Galleries', color: 'bg-pink-500' },
    { id: 'restaurant', label: 'Restaurants', color: 'bg-red-500' },
    { id: 'theatre', label: 'Theatre', color: 'bg-indigo-500' },
    { id: 'attraction', label: 'Attractions', color: 'bg-teal-500' }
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

  // Fetch all places for map markers (without pagination)
  const fetchAllPlacesForMap = async (search = '', category = '') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return [];

      // Fetch all places for map display
      const response = await getPlaces(token, 1, 1000, search, category);
      return response.data.data;
    } catch (err) {
      console.error('Error fetching map places:', err);
      return [];
    }
  };

  // Fetch filter counts (total counts for each category)
  const fetchFilterCounts = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const counts: Record<string, number> = {};
      
      // Get total count for all sites
      const allResponse = await getPlaces(token, 1, 1, '', '');
      counts[''] = allResponse.data.total;

      // Get counts for each filter category
      for (const filter of filters.slice(1)) {
        const response = await getPlaces(token, 1, 1, '', filter.id);
        counts[filter.id] = response.data.total;
      }

      setAllFilterCounts(counts);
    } catch (err) {
      console.error('Error fetching filter counts:', err);
    }
  };

  // Fetch places for sidebar list (with pagination)
  const fetchPlacesForList = async (page = 1, search = '', category = '') => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await getPlaces(token, page, itemsPerPage, search, category);
      const { total, page: currentPage, totalPages, data } = response.data;

      setPlaces(data);
      setTotalPages(totalPages);
      setTotalResults(total);
      setCurrentPage(currentPage);

      // Also fetch all places for map display
      const allPlaces = await fetchAllPlacesForMap(search, category);
      
      // Auto-center map if we have places
      if (allPlaces.length > 0) {
        const avgLat = allPlaces.reduce((sum, place) => sum + place.coordinates.latitude, 0) / allPlaces.length;
        const avgLng = allPlaces.reduce((sum, place) => sum + place.coordinates.longitude, 0) / allPlaces.length;
        setMapCenter([avgLat, avgLng]);
      }

      // Store all places for map markers
      setAllMapPlaces(allPlaces);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching places:', err);
    } finally {
      setLoading(false);
    }
  };

  // State for all map places (separate from paginated list)
  const [allMapPlaces, setAllMapPlaces] = useState<Place[]>([]);

  // Initial load
  useEffect(() => {
    fetchFilterCounts();
    fetchPlacesForList(1, searchQuery, selectedFilter);
  }, []);

  // When filters or search change
  useEffect(() => {
    if (!loading) {
      setCurrentPage(1);
      fetchPlacesForList(1, searchQuery, selectedFilter);
    }
  }, [searchQuery, selectedFilter]);

  // When page changes
  useEffect(() => {
    if (currentPage > 1 && !loading) {
      fetchPlacesForList(currentPage, searchQuery, selectedFilter);
    }
  }, [currentPage]);

  const toggleFavorite = async (placeId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');

      const place = places.find(p => p._id === placeId) || allMapPlaces.find(p => p._id === placeId);
      if (!place) return;

      // Optimistic UI update for both lists
      setPlaces(prev => prev.map(p => 
        p._id === placeId ? { ...p, isFavorite: !p.isFavorite } : p
      ));
      setAllMapPlaces(prev => prev.map(p => 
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
      setAllMapPlaces(prev => prev.map(p => 
        p._id === placeId ? { ...p, isFavorite: !p.isFavorite } : p
      ));
      if (selectedSite && selectedSite._id === placeId) {
        setSelectedSite(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
      }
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

  // Create custom marker icon based on type
  const createCustomIcon = (type: string) => {
    const filter = filters.find(f => f.id === type);
    const color = filter?.color || 'bg-gray-500';
    
    return L.divIcon({
      html: `<div class="w-6 h-6 ${color} rounded-full border-2 border-white shadow-lg"></div>`,
      className: 'custom-marker',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  // Pagination functions
  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white shadow-lg z-10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Link 
                to="/explore" 
                className="flex items-center space-x-1 sm:space-x-2 text-emerald-600 hover:text-emerald-700 transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-medium text-sm sm:text-base hidden sm:inline">Back to Grid View</span>
                <span className="font-medium text-sm sm:hidden">Back</span>
              </Link>
              <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800">Map View</h1>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSidebar(!showSidebar)}
                className="flex items-center space-x-1 sm:space-x-2 bg-emerald-600 text-white px-2 sm:px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors duration-200"
              >
                <Menu className="w-4 h-4" />
                <span className="hidden sm:inline">{showSidebar ? 'Hide' : 'Show'} Filters</span>
              </motion.button>
              
              <Link
                to="/explore"
                className="flex items-center space-x-1 sm:space-x-2 bg-gray-100 text-gray-700 px-2 sm:px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200"
              >
                <Grid3X3 className="w-4 h-4" />
                <span className="hidden sm:inline">Grid View</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 flex relative">
        {/* Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <motion.div
              initial={{ x: -400 }}
              animate={{ x: 0 }}
              exit={{ x: -400 }}
              transition={{ duration: 0.3 }}
              className="w-full sm:w-96 bg-white shadow-lg z-20 flex flex-col absolute sm:relative h-full"
            >
              {/* Search and Filters */}
              <div className="p-4 sm:p-6 border-b border-gray-200">
                {/* Mobile close button */}
                <div className="flex items-center justify-between mb-4 sm:hidden">
                  <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSidebar(false)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Search Bar */}
                <div className="relative mb-4 sm:mb-6">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                  <input
                    type="text"
                    placeholder="Search cultural sites..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 sm:pl-10 pr-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 text-sm sm:text-base"
                  />
                </div>

                {/* Filter Buttons */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Filter by Type</h3>
                  <div className="space-y-1 sm:space-y-2">
                    {filters.map((filter) => (
                      <motion.button
                        key={filter.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedFilter(filter.id)}
                        className={`w-full flex items-center space-x-2 sm:space-x-3 px-2 sm:px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          selectedFilter === filter.id
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <div className={`w-3 h-3 ${filter.color} rounded-full flex-shrink-0`}></div>
                        <span className="flex-1 text-left">{filter.label}</span>
                        <span className="text-xs text-gray-500">
                          {allFilterCounts[filter.id] || 0}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Results List */}
              <div className="flex-1 overflow-y-auto">
                {loading && (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-6 h-6 text-emerald-600 animate-spin" />
                  </div>
                )}

                {error && (
                  <div className="p-4 m-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <span className="text-sm text-red-600">{error}</span>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => fetchPlacesForList(currentPage, searchQuery, selectedFilter)}
                      className="mt-2 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors duration-200"
                    >
                      Try Again
                    </motion.button>
                  </div>
                )}

                {!loading && !error && (
                  <div className="p-3 sm:p-4 space-y-3">
                    <div className="text-sm text-gray-600 mb-4">
                      {totalResults} sites found (Page {currentPage} of {totalPages})
                    </div>
                    
                    {places.map((place) => (
                      <motion.div
                        key={place._id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => {
                          setSelectedSite(place);
                          setMapCenter([place.coordinates.latitude, place.coordinates.longitude]);
                          setMapZoom(16);
                          // Close sidebar on mobile after selection
                          if (window.innerWidth < 640) {
                            setShowSidebar(false);
                          }
                        }}
                        className={`p-3 sm:p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                          selectedSite?._id === place._id
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br ${getGradientColor(place?.name || place.type)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                            <span className="text-white font-bold text-sm sm:text-lg">
                              {getPlaceInitial(place?.name || place.type)}
                            </span>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <h4 className="font-semibold text-gray-800 truncate text-sm sm:text-base">
                                {place?.name || 'Unnamed Site'}
                              </h4>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(place._id);
                                }}
                                className={`ml-2 p-1 rounded-full transition-colors duration-200 ${
                                  place.isFavorite
                                    ? 'text-red-500'
                                    : 'text-gray-400 hover:text-red-500'
                                }`}
                              >
                                <Heart className={`w-3 h-3 sm:w-4 sm:h-4 ${place.isFavorite ? 'fill-current' : ''}`} />
                              </motion.button>
                            </div>
                            
                            <p className="text-xs sm:text-sm text-gray-600 flex items-center mt-1">
                              <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                              <span className="truncate">{getLocationString(place.location)}</span>
                            </p>
                            
                            <div className="flex items-center justify-between mt-2">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                filters.find(f => f.id === place.type)?.color || 'bg-gray-500'
                              } text-white`}>
                                {place.type.charAt(0).toUpperCase() + place.type.slice(1)}
                              </span>
                              
                              {place?.opening_hours && (
                                <div className="flex items-center text-xs text-gray-500">
                                  <Clock className="w-3 h-3 mr-1" />
                                  <span className="truncate max-w-16 sm:max-w-20">
                                    {place?.opening_hours?.split(',')[0] || 'Not specified'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                    {places.length === 0 && (
                      <div className="text-center py-8">
                        <MapIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-800 mb-2">No sites found</h3>
                        <p className="text-gray-600 text-sm">Try adjusting your search or filters.</p>
                      </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center space-x-2 pt-4 border-t border-gray-200">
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
                          <ChevronLeft className="w-4 h-4" />
                        </motion.button>

                        <span className="text-sm text-gray-600">
                          {currentPage} of {totalPages}
                        </span>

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
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map Container */}
        <div className="flex-1 relative">
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
            
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {allMapPlaces.map((place) => (
              <Marker
                key={place._id}
                position={[place.coordinates.latitude, place.coordinates.longitude]}
                icon={createCustomIcon(place.type)}
                eventHandlers={{
                  click: () => {
                    setSelectedSite(place);
                  }
                }}
              >
                <Popup closeButton={false} className="custom-popup">
                  <div className="p-3 sm:p-4 min-w-90 sm:min-w-80 max-w-sm">
                    {/* Header */}
                    <div className="flex items-start space-x-3 mb-4">
                      <div className={`w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br ${getGradientColor(place?.name || place.type)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white font-bold text-lg sm:text-xl">
                          {getPlaceInitial(place?.name || place.type)}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h3 className="font-bold text-gray-800 text-base sm:text-lg leading-tight ">
                            {place?.name || 'Unnamed Site'}
                          </h3>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(place._id);
                            }}
                            className={`ml-2 p-1 rounded-full transition-colors duration-200 ${
                              place.isFavorite
                                ? 'text-red-500'
                                : 'text-gray-400 hover:text-red-500'
                            }`}
                          >
                            <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${place.isFavorite ? 'fill-current' : ''}`} />
                          </motion.button>
                        </div>
                        
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            filters.find(f => f.id === place.type)?.color || 'bg-gray-500'
                          } text-white`}>
                            {place.type.charAt(0).toUpperCase() + place.type.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Address */}
                    <div className="flex items-start space-x-2 mb-3">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{formatAddress(place.location)}</span>
                    </div>

                    {/* Opening Hours */}
                    {place?.opening_hours && (
                      <div className="flex items-center space-x-2 mb-3">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{place?.opening_hours}</span>
                      </div>
                    )}

                    {/* Features */}
                    {getPlaceFeatures(place).length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1">
                          {getPlaceFeatures(place).slice(0, 4).map((feature, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-medium"
                            >
                              {feature}
                            </span>
                          ))}
                          {getPlaceFeatures(place).length > 4 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                              +{getPlaceFeatures(place).length - 4} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Contact Info */}
                    <div className="space-y-2 mb-4">
                      {place?.contact?.phone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <a 
                            href={`tel:${place.contact.phone}`}
                            className="text-sm text-emerald-600 hover:text-emerald-700"
                          >
                            {place.contact.phone}
                          </a>
                        </div>
                      )}
                      
                      {place?.contact?.website && (
                        <div className="flex items-center space-x-2">
                          <Globe className="w-4 h-4 text-gray-400" />
                          <a 
                            href={place.contact.website.startsWith('http') ? place.contact.website : `https://${place.contact.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                          >
                            <span>{place.contact.website}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          const url = `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.latitude},${place.coordinates.longitude}`;
                          window.open(url, '_blank');
                        }}
                        className="flex-1 bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors duration-200"
                      >
                        Directions
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          if (navigator.share) {
                            navigator.share({
                              title: place?.name || 'Cultural Site',
                              text: `Check out ${place?.name || 'this cultural site'}`,
                              url: `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.latitude},${place.coordinates.longitude}`
                            });
                          }
                        }}
                        className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors duration-200"
                      >
                        Share
                      </motion.button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Map Legend */}
          <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-3 sm:p-4 z-10 max-w-40 sm:max-w-none">
            <h4 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2">Legend</h4>
            <div className="space-y-1">
              {filters.slice(1).map((filter) => (
                <div key={filter.id} className="flex items-center space-x-2">
                  <div className={`w-3 h-3 ${filter.color} rounded-full flex-shrink-0`}></div>
                  <span className="text-xs text-gray-600 truncate">{filter.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Results Counter */}
          <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg px-3 sm:px-4 py-2 z-10">
            <div className="flex items-center space-x-2">
              <MapIcon className="w-4 h-4 text-emerald-600" />
              <span className="text-xs sm:text-sm font-medium text-gray-800">
                {allMapPlaces.length} sites
              </span>
            </div>
          </div>

          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-30">
              <div className="text-center">
                <Loader className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-600">Loading cultural sites...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapViewPage;