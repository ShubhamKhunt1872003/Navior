import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Instagram, 
  Facebook, 
  Edit, 
  Save, 
  X, 
  Camera,
  MapPin,
  Calendar,
  Heart,
  Users,
  Star,
  Settings,
  Trash2
} from 'lucide-react';
 import {getProfile, updateProfile} from '../api/profileApi';
 import SnackbarAlert from '../components/SnackbarAlert';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showSessionConfirm, setShowSessionConfirm] = useState(false);
  const [profileData, setProfileData] = useState({
    full_name: '',
    email: '',
    mood: '',
    instagram: '',
    facebook: '',
    current_location: { latitude: 0, longitude: 0 },
    joinedDate: '',
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning',
  });

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Get token from localStorage
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!token) {
          throw new Error('No authentication token found');
        }
        let response = await getProfile(token);
        response = response.data;
        setProfileData({
          full_name: response.data.full_name || '',
          email: response.data.email || '',
          mood: response.data.mood || 'Curious',
          instagram: response.data.instagram || '',
          facebook: response.data.facebook || '',
          current_location: response.data.current_location || { latitude: 0, longitude: 0 },
          joinedDate: response.data.createdAt || new Date().toISOString(),

        });
        setEditData({
          full_name: response.data.full_name || '',
          email: response.data.email || '',
          mood: response.data.mood || 'Curious',
          instagram: response.data.instagram || '',
          facebook: response.data.facebook || '',
          current_location: response.data.current_location || { latitude: 0, longitude: 0 },
          joinedDate: response.data.createdAt || new Date().toISOString()
        });
         showSnackbar('Successfully loaded profile data', 'success');
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        showSnackbar('Failed to load profile data', 'error');
      }
    };

    fetchProfile();
  }, [token]);
  
  const [editData, setEditData] = useState(profileData);

  const moods = [
    'Curious', 'Adventurous', 'Reflective', 'Artistic', 
    'Social', 'Relaxed', 'Energetic', 'Spiritual'
  ];

  const userStats = {
    favoriteSites: 12,
    visitedSites: 8,
    companions: 15,
    averageRating: 4.8,
    totalTrips: 23
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      if (!token) {
        throw new Error('No authentication token found');
      }
      await updateProfile(editData, token);
      setProfileData(editData);
      setIsEditing(false);
      showSnackbar('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Failed to update profile:', error);
      showSnackbar('Failed to update profile', 'error');
    }
  };

  const handleCancel = () => {
    setEditData(profileData);
    setIsEditing(false);
  };

  const handleLogoutAccount = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate("/auth")// or your login route
    setShowSessionConfirm(false);
    // In a real app, this would handle account deletion
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

    const [locationName, setLocationName] = useState('Loading location...');

  useEffect(() => {
    const fetchLocationName = async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${profileData.current_location.latitude}&lon=${profileData.current_location.longitude}&zoom=10`
        );
        const data = await response.json();
        
        // Extract the most relevant location name
        const address = data.address;
        const name = address.city || address.town || address.village || 
                    address.county || address.state || address.country;
        
        setLocationName(name || 'Location not found');
      } catch (error) {
        console.error('Error fetching location:', error);
        setLocationName('Error loading location');
      }
    };

    if (profileData.current_location.latitude && profileData.current_location.longitude) {
      fetchLocationName();
    }
  }, [profileData.current_location.latitude, profileData.current_location.longitude]);

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
       <SnackbarAlert
          open={snackbar.open}
          message={snackbar.message}
          severity={snackbar.severity}
          onClose={handleCloseSnackbar}
        />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Profile Settings
          </h1>
          <p className="text-lg text-gray-600">
            Manage your account and preferences
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="card p-8"
            >
              {/* Profile Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <div className="avatar text-2xl w-20 h-20">
                      {getInitials(profileData.full_name)}
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      {profileData.full_name}
                    </h2>
                    <p className="text-gray-600 flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="truncate">{locationName}</span>
                    </p>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <Calendar className="w-4 h-4 mr-1" />
                      Joined {new Date(profileData.joinedDate).toLocaleDateString('en-US', { 
                        month: 'long', year: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEditing(!isEditing)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    isEditing 
                      ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' 
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {isEditing ? (
                    <>
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </>
                  ) : (
                    <>
                      <Edit className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </>
                  )}
                </motion.button>
              </div>

              {/* Profile Form */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      name="full_name"
                      value={isEditing ? editData.full_name : profileData.full_name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`form-input ${!isEditing ? 'bg-gray-50' : ''}`}
                    />
                  </div>
                  
                  <div>
                    <label className="form-label">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={isEditing ? editData.email : profileData.email}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className={`form-input pl-12 ${!isEditing ? 'bg-gray-50' : ''}`}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-1">
                  <div>
                    <label className="form-label">Current Mood</label>
                    <select
                      name="mood"
                      value={isEditing ? editData.mood : profileData.mood}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`form-input ${!isEditing ? 'bg-gray-50' : ''}`}
                    >
                      {moods.map(mood => (
                        <option key={mood} value={mood}>{mood}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">Instagram Profile (Optional)</label>
                    <div className="relative">
                      <Instagram className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="url"
                        name="instagram"
                        value={isEditing ? editData.instagram : profileData.instagram}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="https://instagram.com/yourusername"
                        className={`form-input pl-12 ${!isEditing ? 'bg-gray-50' : ''}`}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="form-label">Facebook Profile (Optional)</label>
                    <div className="relative">
                      <Facebook className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="url"
                        name="facebook"
                        value={isEditing ? editData.facebook : profileData.facebook}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="https://facebook.com/yourusername"
                        className={`form-input pl-12 ${!isEditing ? 'bg-gray-50' : ''}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Save/Cancel Buttons */}
                {isEditing && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center space-x-4 pt-6 border-t border-gray-200"
                  >
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleSave}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCancel}
                      className="btn-secondary"
                    >
                      Cancel
                    </motion.button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            {/* User Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card p-6"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Star className="w-5 h-5 mr-2 text-emerald-600" />
                Your Stats
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span className="text-sm text-gray-600">Favorite Sites</span>
                  </div>
                  <span className="font-semibold text-emerald-600">{userStats.favoriteSites}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-600">Sites Visited</span>
                  </div>
                  <span className="font-semibold text-emerald-600">{userStats.visitedSites}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-purple-500" />
                    <span className="text-sm text-gray-600">Companions</span>
                  </div>
                  <span className="font-semibold text-emerald-600">{userStats.companions}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-gray-600">Average Rating</span>
                  </div>
                  <span className="font-semibold text-emerald-600">{userStats.averageRating}</span>
                </div>
              </div>
            </motion.div>

            {/* Logout Zone */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="card p-6 border-orange-200"
            >
              <h3 className="text-lg font-semibold text-orange-600 mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Session
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Ready to leave? You can log out and come back anytime.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowSessionConfirm(true)}
                className="w-full bg-orange-50 text-orange-600 px-4 py-3 rounded-lg font-medium hover:bg-orange-100 transition-colors duration-200"
              >
                Log Out
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showSessionConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Logout Account
                </h3>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to leave your session? 
                </p>
                <div className="flex items-center space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowSessionConfirm(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLogoutAccount}
                    className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors duration-200"
                  >
                    Logout
                  </motion.button>
                </div>
              </div>
            </motion.div>
            
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;