import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, 
  MapPin, 
  Star, 
  Clock, 
  Trash2, 
  ExternalLink,
  Calendar,
  Camera
} from 'lucide-react';

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([
    {
      id: 1,
      name: 'Brandenburg Gate',
      location: 'Berlin, Germany',
      type: 'Monument',
      rating: 4.8,
      image: 'https://images.pexels.com/photos/1363876/pexels-photo-1363876.jpeg',
      savedDate: '2024-01-15',
      description: 'Iconic neoclassical monument and symbol of German reunification.',
      openHours: '24/7',
      lastVisited: null
    },
    {
      id: 2,
      name: 'Pergamon Museum',
      location: 'Berlin, Germany',
      type: 'Museum',
      rating: 4.7,
      image: 'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg',
      savedDate: '2024-01-12',
      description: 'World-renowned museum showcasing ancient architectural masterpieces.',
      openHours: '10:00 - 18:00',
      lastVisited: '2024-01-20'
    },
    {
      id: 3,
      name: 'Neues Museum',
      location: 'Berlin, Germany',
      type: 'Museum',
      rating: 4.7,
      image: 'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg',
      savedDate: '2024-01-10',
      description: 'Home to the famous bust of Nefertiti and Egyptian collections.',
      openHours: '10:00 - 18:00',
      lastVisited: null
    },
    {
      id: 4,
      name: 'East Side Gallery',
      location: 'Berlin, Germany',
      type: 'Art Gallery',
      rating: 4.6,
      image: 'https://images.pexels.com/photos/1363876/pexels-photo-1363876.jpeg',
      savedDate: '2024-01-08',
      description: 'Longest remaining section of the Berlin Wall, now an open-air gallery.',
      openHours: '24/7',
      lastVisited: '2024-01-18'
    }
  ]);

  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All Favorites' },
    { id: 'museums', label: 'Museums' },
    { id: 'monuments', label: 'Monuments' },
    { id: 'galleries', label: 'Art Galleries' },
    { id: 'visited', label: 'Visited' },
    { id: 'planned', label: 'To Visit' }
  ];

  const filteredFavorites = favorites.filter(item => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'visited') return item.lastVisited !== null;
    if (selectedFilter === 'planned') return item.lastVisited === null;
    return item.type.toLowerCase().includes(selectedFilter.slice(0, -1));
  });

  const removeFavorite = (id: number) => {
    setFavorites(favorites.filter(item => item.id !== id));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">
                  {favorites.filter(f => f.lastVisited).length}
                </div>
                <div className="text-sm text-gray-500">Visited</div>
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
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="card overflow-hidden group cursor-pointer"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Status Badge */}
                  <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium ${
                    item.lastVisited 
                      ? 'bg-green-500 text-white' 
                      : 'bg-blue-500 text-white'
                  }`}>
                    {item.lastVisited ? 'Visited' : 'To Visit'}
                  </div>

                  {/* Remove Button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFavorite(item.id);
                    }}
                    className="absolute top-4 right-4 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors duration-200">
                      {item.name}
                    </h3>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="font-medium">{item.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{item.location}</span>
                  </div>

                  <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium mb-3">
                    {item.type}
                  </span>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>{item.openHours}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>Saved on {formatDate(item.savedDate)}</span>
                    </div>
                    {item.lastVisited && (
                      <div className="flex items-center text-sm text-green-600">
                        <Camera className="w-4 h-4 mr-2" />
                        <span>Visited on {formatDate(item.lastVisited)}</span>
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