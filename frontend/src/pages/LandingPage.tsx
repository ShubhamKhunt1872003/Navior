import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { getPlaces, addFavorite, removeFavorite } from '../api/placeApi';
import { getDistanceAndTime, RouteData } from '../api/routeApi';
import { Place } from '../types/Place';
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
  Camera,
  Navigation,
  Car,
  MapIcon,
  Loader,
  AlertCircle,
  Phone,
  ExternalLink,
  X,
  Route as RouteIcon,
  Timer,
  Wifi,
  CreditCard,
  Utensils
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

// Custom marker icons
const createStartIcon = () => L.divIcon({
  html: '<div class="w-6 h-6 bg-green-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center"><div class="w-2 h-2 bg-white rounded-full"></div></div>',
  className: 'custom-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const createDestinationIcon = () => L.divIcon({
  html: '<div class="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center"><div class="w-2 h-2 bg-white rounded-full"></div></div>',
  className: 'custom-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const createPlaceIcon = (type: string) => {
  const colors = {
    museum: 'bg-blue-500',
    artwork: 'bg-purple-500',
    bench: 'bg-green-500',
    clock: 'bg-orange-500',
    gallery: 'bg-pink-500',
    restaurant: 'bg-red-500',
    theatre: 'bg-indigo-500',
    attraction: 'bg-teal-500'
  };
  
  const color = colors[type as keyof typeof colors] || 'bg-gray-500';
  
  return L.divIcon({
    html: `<div class="w-6 h-6 ${color} rounded-full border-2 border-white shadow-lg"></div>`,
    className: 'custom-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const LandingPage = () => {
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([50.8278, 12.9214]); // Chemnitz
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<[number, number] | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [searchSuggestions, setSearchSuggestions] = useState<Place[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [favoriteAnimation, setFavoriteAnimation] = useState<string | null>(null);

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

  // Auto-detect user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setCurrentLocation(coords);
          setMapCenter(coords);
        },
        (error) => {
          console.log('Geolocation error:', error);
          // Keep default Chemnitz coordinates
        }
      );
    }
  }, []);

  // Search for places
  const searchPlaces = async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setSearchSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setSearchLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        // For demo purposes, show some mock suggestions
        setSearchSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      const response = await getPlaces(token, 1, 5, query, '');
      setSearchSuggestions(response.data.data);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Search error:', error);
      setSearchSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setSearchLoading(false);
    }
  };

  // Handle destination selection
  const selectDestination = (place: Place) => {
    setDestination(place.name || place.type);
    setDestinationCoords([place.coordinates.latitude, place.coordinates.longitude]);
    setSelectedPlace(place);
    setShowSuggestions(false);
    
    // Auto-center map to show both start and destination
    if (currentLocation) {
      const bounds = L.latLngBounds([
        currentLocation,
        [place.coordinates.latitude, place.coordinates.longitude]
      ]);
      // Calculate center
      const center = bounds.getCenter();
      setMapCenter([center.lat, center.lng]);
    } else {
      setMapCenter([place.coordinates.latitude, place.coordinates.longitude]);
    }
  };

  // Find route and get distance/time
  const findRoute = async () => {
    if (!currentLocation || !destinationCoords) {
      setError('Please set both start and destination locations');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Please login to find routes');
      }

      const response = await getDistanceAndTime(
        token,
        currentLocation[0],
        currentLocation[1],
        destinationCoords[0],
        destinationCoords[1]
      );
      console.log('Route data:', response.data.data);

      setRouteData(response.data.data);
    } catch (error) {
      console.error('Route finding error:', error);
      setError(error instanceof Error ? error.message : 'Failed to find route');
    } finally {
      setLoading(false);
    }
  };

  // Handle place click
  const handlePlaceClick = (place: Place) => {
    setSelectedPlace(place);
    setShowPlaceModal(true);
  };

  // Toggle favorite
  const toggleFavorite = async (placeId: string) => {
    setFavoriteAnimation(placeId);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');

      const place = selectedPlace;
      if (!place || place._id !== placeId) return;

      // Optimistic UI update
      setSelectedPlace(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);

      // API call
      if (place.isFavorite) {
        await removeFavorite(token, placeId);
      } else {
        await addFavorite(token, placeId);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      // Revert on error
      setSelectedPlace(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    } finally {
      setTimeout(() => setFavoriteAnimation(null), 600);
    }
  };

  // Format time
  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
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

  return (
    <div className="min-h-screen bg-gray-50">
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
              <span className="text-emerald-200">Plan Your Journey</span>
            </h1>
            <p className="text-xl text-emerald-100 mb-8 max-w-3xl mx-auto">
              Find cultural landmarks, plan your route with distance and time calculations, and connect with 
              fellow explorers for an unforgettable cultural experience.
            </p>

            {/* Route Planning Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto mb-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="form-label">From</label>
                  <div className="relative">
                    <Navigation className="input-icon" />
                    <input
                      type="text"
                      placeholder="Current Location"
                      value="Current Location"
                      readOnly
                      className="form-input pl-12 bg-gray-100"
                    />
                  </div>
                </div>
                <div className="relative">
                  <label className="form-label">To</label>
                  <div className="relative">
                    <Search className="input-icon" />
                    <input
                      type="text"
                      placeholder="Search cultural sites..."
                      value={destination}
                      onChange={(e) => {
                        setDestination(e.target.value);
                        searchPlaces(e.target.value);
                      }}
                      className="form-input pl-12"
                    />
                    {searchLoading && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Loader className="w-4 h-4 text-gray-400 animate-spin" />
                      </div>
                    )}
                  </div>
                  
                  {/* Search Suggestions */}
                  {showSuggestions && searchSuggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 max-h-60 overflow-y-auto"
                    >
                      {searchSuggestions.map((place) => (
                        <motion.button
                          key={place._id}
                          whileHover={{ backgroundColor: '#f0fdf4' }}
                          onClick={() => selectDestination(place)}
                          className="w-full text-left px-4 py-3 hover:bg-emerald-50 border-b border-gray-100 last:border-b-0"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                              <MapPin className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">{place.name || place.type}</div>
                              <div className="text-sm text-gray-500">{place.location.city}</div>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2"
                >
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-red-600">{error}</span>
                </motion.div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={findRoute}
                disabled={loading || !currentLocation || !destinationCoords}
                className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <RouteIcon className="w-5 h-5" />
                    <span>Calculate Distance & Time</span>
                  </>
                )}
              </motion.button>

              {/* Route Information */}
              {routeData && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 bg-emerald-50 rounded-lg"
                >
                  <h3 className="font-semibold text-emerald-800 mb-3">Route Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600">
                        {routeData.directRoute.distance.kilometers}km
                      </div>
                      <div className="text-sm text-emerald-700">Distance</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-600">
                        {formatTime(routeData.directRoute.drivingTime)}
                      </div>
                      <div className="text-sm text-emerald-700">Driving Time</div>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <div className="text-lg font-medium text-emerald-600">
                      {formatTime(routeData.directRoute.walkingTime)} walking time
                    </div>
                  </div>
                </motion.div>
              )}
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
                
                {/* Start Location Marker */}
                {currentLocation && (
                  <Marker position={currentLocation} icon={createStartIcon()}>
                    <Popup>
                      <div className="p-2">
                        <h3 className="font-semibold text-gray-800 mb-1">Start Location</h3>
                        <p className="text-sm text-gray-600">{startLocation || 'Current Location'}</p>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Destination Marker with Place Details */}
                {destinationCoords && selectedPlace && (
                  <Marker 
                    position={destinationCoords} 
                    icon={createPlaceIcon(selectedPlace.type)}
                    eventHandlers={{
                      click: () => handlePlaceClick(selectedPlace)
                    }}
                  >
                    <Popup>
                      <div className="p-3 min-w-72">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-800 mb-1">
                              {selectedPlace.name || 'Unnamed Site'}
                            </h3>
                            <span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-800 rounded text-xs font-medium capitalize">
                              {selectedPlace.type}
                            </span>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(selectedPlace._id);
                            }}
                            className={`p-1 rounded-full transition-colors duration-200 ${
                              selectedPlace.isFavorite
                                ? 'text-red-500'
                                : 'text-gray-400 hover:text-red-500'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${selectedPlace.isFavorite ? 'fill-current' : ''}`} />
                          </motion.button>
                        </div>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span>{getLocationString(selectedPlace.location)}</span>
                          </div>
                          
                          {selectedPlace.opening_hours && (
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span>{selectedPlace.opening_hours}</span>
                            </div>
                          )}

                          {getPlaceFeatures(selectedPlace).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {getPlaceFeatures(selectedPlace).slice(0, 3).map((feature, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium"
                                >
                                  {feature}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handlePlaceClick(selectedPlace)}
                          className="w-full bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors duration-200 mt-3"
                        >
                          View Full Details
                        </motion.button>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Route Line */}
                {currentLocation && destinationCoords && (
                  <Polyline
                    positions={[currentLocation, destinationCoords]}
                    color="#059669"
                    weight={4}
                    opacity={0.7}
                  />
                )}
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
              <Link to="/mood-match" className="btn-secondary">
                Try Mood Match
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
                <Link to="/explore" className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-8 py-4 rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl text-lg">
                  Start Exploring Today
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Place Details Modal */}
      <AnimatePresence>
        {showPlaceModal && selectedPlace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowPlaceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="relative p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      {selectedPlace.name || 'Unnamed Site'}
                    </h2>
                    <div className="flex items-center space-x-3">
                      <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium capitalize">
                        {selectedPlace.type}
                      </span>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{getLocationString(selectedPlace.location)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleFavorite(selectedPlace._id)}
                      className={`p-2 rounded-full transition-colors duration-200 ${
                        selectedPlace.isFavorite
                          ? 'text-red-500 bg-red-50'
                          : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${selectedPlace.isFavorite ? 'fill-current' : ''} ${
                        favoriteAnimation === selectedPlace._id ? 'animate-bounce' : ''
                      }`} />
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowPlaceModal(false)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    >
                      <X className="w-6 h-6" />
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Description */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">About</h3>
                      <p className="text-gray-600 leading-relaxed">
                        {selectedPlace.name || 'This site'} is a {selectedPlace.type} located in {getLocationString(selectedPlace.location)}.
                        {selectedPlace.features?.cuisine && ` Specializing in ${selectedPlace.features.cuisine} cuisine.`}
                        {selectedPlace.artwork_details?.artist_name && ` Features artwork by ${selectedPlace.artwork_details.artist_name}.`}
                      </p>
                    </div>

                    {/* Features */}
                    {getPlaceFeatures(selectedPlace).length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">Features & Amenities</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {getPlaceFeatures(selectedPlace).map((feature, index) => (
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
                    )}

                    {/* Contact Info */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">Contact Information</h3>
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3">
                          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium text-gray-800">Address</div>
                            <div className="text-sm text-gray-600">{formatAddress(selectedPlace.location)}</div>
                          </div>
                        </div>
                        
                        {selectedPlace.contact?.phone && (
                          <div className="flex items-center space-x-3">
                            <Phone className="w-5 h-5 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium text-gray-800">Phone</div>
                              <a 
                                href={`tel:${selectedPlace.contact.phone}`}
                                className="text-sm text-emerald-600 hover:text-emerald-700"
                              >
                                {selectedPlace.contact.phone}
                              </a>
                            </div>
                          </div>
                        )}

                        {selectedPlace.contact?.website && (
                          <div className="flex items-center space-x-3">
                            <Globe className="w-5 h-5 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium text-gray-800">Website</div>
                              <a 
                                href={selectedPlace.contact.website.startsWith('http') 
                                  ? selectedPlace.contact.website 
                                  : `https://${selectedPlace.contact.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                              >
                                <span>{selectedPlace.contact.website}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        )}

                        {selectedPlace.opening_hours && (
                          <div className="flex items-center space-x-3">
                            <Clock className="w-5 h-5 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium text-gray-800">Opening Hours</div>
                              <div className="text-sm text-gray-600">{selectedPlace.opening_hours}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    {/* Payment Methods */}
                    {(selectedPlace.payment_methods?.cash || selectedPlace.payment_methods?.credit_cards) && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">Payment Methods</h3>
                        <div className="space-y-2">
                          {selectedPlace.payment_methods?.cash === 'yes' && (
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              <span className="text-sm text-gray-600">Cash accepted</span>
                            </div>
                          )}
                          {selectedPlace.payment_methods?.credit_cards === 'yes' && (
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
                          const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedPlace.coordinates.latitude},${selectedPlace.coordinates.longitude}`;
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
                              title: selectedPlace.name || 'Cultural Site',
                              text: `Check out ${selectedPlace.name || 'this cultural site'} - a ${selectedPlace.type} in ${getLocationString(selectedPlace.location)}`,
                              url: `https://www.google.com/maps/dir/?api=1&destination=${selectedPlace.coordinates.latitude},${selectedPlace.coordinates.longitude}`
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

export default LandingPage;