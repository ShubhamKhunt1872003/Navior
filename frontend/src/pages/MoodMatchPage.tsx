import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
  Star
} from 'lucide-react';

const MoodMatchPage = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isMatching, setIsMatching] = useState(false);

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

  const matchedSites = [
    {
      id: 1,
      name: 'Berlin Cathedral',
      location: 'Berlin, Germany',
      rating: 4.7,
      image: 'https://images.pexels.com/photos/2901216/pexels-photo-2901216.jpeg',
      matchReason: 'Perfect for spiritual reflection and architectural appreciation',
      mood: 'spiritual'
    },
    {
      id: 2,
      name: 'Museum Island',
      location: 'Berlin, Germany',
      rating: 4.9,
      image: 'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg',
      matchReason: 'Ideal for curious minds seeking knowledge and discovery',
      mood: 'curious'
    },
    {
      id: 3,
      name: 'East Side Gallery',
      location: 'Berlin, Germany',
      rating: 4.6,
      image: 'https://images.pexels.com/photos/1363876/pexels-photo-1363876.jpeg',
      matchReason: 'Great for artistic souls and creative inspiration',
      mood: 'artistic'
    }
  ];

  const handleMoodSelect = async (moodId: string) => {
    setSelectedMood(moodId);
    setIsMatching(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsMatching(false);
  };

  const selectedMoodData = moods.find(mood => mood.id === selectedMood);
  const filteredSites = selectedMood ? matchedSites.filter(site => site.mood === selectedMood) : [];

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
              <div className="spinner mx-auto"></div>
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
                  }}
                  className="btn-secondary"
                >
                  Change Mood
                </motion.button>
              </div>
            </div>

            {/* Matched Sites */}
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Perfect Matches for Your Mood
            </h2>
            
            {filteredSites.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredSites.map((site, index) => (
                  <motion.div
                    key={site.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    whileHover={{ y: -10 }}
                    className="card overflow-hidden cursor-pointer group"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={site.image}
                        alt={site.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Match Badge */}
                      <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Perfect Match
                      </div>
                    </div>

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

                      <div className="flex items-center text-gray-600 mb-3">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span className="text-sm">{site.location}</span>
                      </div>

                      <p className="text-sm text-gray-600 mb-4">
                        {site.matchReason}
                      </p>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-primary w-full"
                      >
                        Explore This Site
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No matches found
                </h3>
                <p className="text-gray-600 mb-6">
                  We couldn't find sites matching your current mood. Try a different mood or check back later.
                </p>
                <button
                  onClick={() => setSelectedMood(null)}
                  className="btn-primary"
                >
                  Try Another Mood
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MoodMatchPage;