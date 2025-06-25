import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  MapPin, 
  Calendar, 
  Clock, 
  Send, 
  Instagram, 
  Facebook,
  Star,
  Heart,
  MessageCircle
} from 'lucide-react';

const CompanionPage = () => {
  const [searchData, setSearchData] = useState({
    destination: '',
    date: '',
    time: ''
  });

  const companions = [
    {
      id: 1,
      name: 'Sarah Chen',
      mood: 'Curious',
      avatar: 'S',
      location: 'Berlin, Germany',
      rating: 4.9,
      reviews: 23,
      interests: ['Museums', 'History', 'Photography'],
      instagramUrl: 'https://instagram.com/sarahchen',
      facebookUrl: 'https://facebook.com/sarahchen',
      bio: 'Art history enthusiast who loves discovering hidden cultural gems and sharing stories.',
      languages: ['English', 'German', 'Mandarin'],
      joinedDate: 'March 2023',
      completedTrips: 12
    },
    {
      id: 2,
      name: 'Marco Rodriguez',
      mood: 'Adventurous',
      avatar: 'M',
      location: 'Barcelona, Spain',
      rating: 4.8,
      reviews: 31,
      interests: ['Architecture', 'Local Culture', 'Food'],
      instagramUrl: 'https://instagram.com/marcorodriguez',
      facebookUrl: 'https://facebook.com/marcorodriguez',
      bio: 'Local guide passionate about sharing authentic cultural experiences and meeting new people.',
      languages: ['Spanish', 'English', 'Catalan'],
      joinedDate: 'January 2023',
      completedTrips: 18
    },
    {
      id: 3,
      name: 'Aisha Patel',
      mood: 'Reflective',
      avatar: 'A',
      location: 'London, UK',
      rating: 4.7,
      reviews: 19,
      interests: ['Temples', 'Meditation', 'Philosophy'],
      instagramUrl: 'https://instagram.com/aishapatel',
      facebookUrl: 'https://facebook.com/aishapatel',
      bio: 'Mindful traveler seeking meaningful connections and spiritual cultural experiences.',
      languages: ['English', 'Hindi', 'French'],
      joinedDate: 'June 2023',
      completedTrips: 8
    },
    {
      id: 4,
      name: 'Erik Nielsen',
      mood: 'Artistic',
      avatar: 'E',
      location: 'Copenhagen, Denmark',
      rating: 4.9,
      reviews: 27,
      interests: ['Art Galleries', 'Design', 'Street Art'],
      instagramUrl: 'https://instagram.com/eriknielsen',
      facebookUrl: '',
      bio: 'Creative soul who finds inspiration in every corner. Love contemporary art and design.',
      languages: ['Danish', 'English', 'Swedish'],
      joinedDate: 'February 2023',
      completedTrips: 15
    }
  ];

  const moodColors = {
    'Curious': 'bg-blue-100 text-blue-800',
    'Adventurous': 'bg-green-100 text-green-800',
    'Reflective': 'bg-orange-100 text-orange-800',
    'Artistic': 'bg-purple-100 text-purple-800',
    'Social': 'bg-pink-100 text-pink-800',
    'Relaxed': 'bg-yellow-100 text-yellow-800'
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchData({ ...searchData, [e.target.name]: e.target.value });
  };

  const handleSendRequest = (companionId: number) => {
    console.log('Sending request to companion:', companionId);
    // In a real app, this would send a connection request
  };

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
            <Users className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Find Your Cultural Companion
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect with like-minded travelers who share your passion for cultural exploration. 
            Share experiences, learn together, and create lasting memories.
          </p>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            Plan Your Cultural Adventure
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="form-label">Destination</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="destination"
                  value={searchData.destination}
                  onChange={handleInputChange}
                  placeholder="Where do you want to explore?"
                  className="form-input pl-12"
                />
              </div>
            </div>
            
            <div>
              <label className="form-label">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="date"
                  name="date"
                  value={searchData.date}
                  onChange={handleInputChange}
                  className="form-input pl-12"
                />
              </div>
            </div>
            
            <div>
              <label className="form-label">Time</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="time"
                  name="time"
                  value={searchData.time}
                  onChange={handleInputChange}
                  className="form-input pl-12"
                />
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full mt-6"
          >
            Find Companions
          </motion.button>
        </motion.div>

        {/* Companions List */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-8">
            Available Cultural Companions
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {companions.map((companion, index) => (
              <motion.div
                key={companion.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="card p-8"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="avatar text-xl">
                      {companion.avatar}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">
                        {companion.name}
                      </h3>
                      <p className="text-gray-600 flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {companion.location}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium">{companion.rating}</span>
                      <span className="text-sm text-gray-500">({companion.reviews})</span>
                    </div>
                  </div>
                </div>

                {/* Mood Badge */}
                <div className="mb-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${moodColors[companion.mood as keyof typeof moodColors]}`}>
                    {companion.mood}
                  </span>
                </div>

                {/* Bio */}
                <p className="text-gray-600 mb-4">
                  {companion.bio}
                </p>

                {/* Interests */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Interests:</h4>
                  <div className="flex flex-wrap gap-2">
                    {companion.interests.map((interest) => (
                      <span
                        key={interest}
                        className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-sm"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Languages */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Languages:</h4>
                  <p className="text-sm text-gray-600">
                    {companion.languages.join(', ')}
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-emerald-600">
                      {companion.completedTrips}
                    </div>
                    <div className="text-sm text-gray-600">Trips</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-emerald-600">
                      {companion.joinedDate}
                    </div>
                    <div className="text-sm text-gray-600">Joined</div>
                  </div>
                </div>

                {/* Social Links & Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {companion.instagramUrl && (
                      <motion.a
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        href={companion.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg flex items-center justify-center text-white hover:shadow-lg transition-shadow duration-200"
                      >
                        <Instagram className="w-5 h-5" />
                      </motion.a>
                    )}
                    {companion.facebookUrl && (
                      <motion.a
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        href={companion.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white hover:shadow-lg transition-shadow duration-200"
                      >
                        <Facebook className="w-5 h-5" />
                      </motion.a>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors duration-200"
                    >
                      <MessageCircle className="w-5 h-5" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSendRequest(companion.id)}
                      className="btn-primary flex items-center space-x-2 px-4 py-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Send Request</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-16 p-8 bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl text-white"
        >
          <h3 className="text-2xl font-bold mb-4">
            Can't Find the Perfect Companion?
          </h3>
          <p className="text-emerald-100 mb-6">
            Create your own cultural adventure and let others join you!
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-emerald-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-200"
          >
            Create Your Trip
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default CompanionPage;