import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { 
  MapPin, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Save, 
  X, 
  ArrowLeft,
  Clock,
  Star,
  Camera,
  Globe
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

interface CulturalSite {
  id: number;
  name: string;
  description: string;
  type: string;
  coordinates: [number, number];
  address: string;
  openHours: string;
  rating: number;
  image: string;
  createdDate: string;
  lastModified: string;
}

const LocationManagerPage = () => {
  const [sites, setSites] = useState<CulturalSite[]>([
    {
      id: 1,
      name: 'Brandenburg Gate',
      description: 'Iconic neoclassical monument and symbol of German reunification.',
      type: 'Monument',
      coordinates: [52.5163, 13.3777],
      address: 'Pariser Platz, 10117 Berlin, Germany',
      openHours: '24/7',
      rating: 4.8,
      image: 'https://images.pexels.com/photos/1363876/pexels-photo-1363876.jpeg',
      createdDate: '2024-01-15',
      lastModified: '2024-01-15'
    },
    {
      id: 2,
      name: 'Museum Island',
      description: 'UNESCO World Heritage site with five world-famous museums.',
      type: 'Museum',
      coordinates: [52.5211, 13.3983],
      address: 'Museum Island, 10178 Berlin, Germany',
      openHours: '10:00 - 18:00',
      rating: 4.9,
      image: 'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg',
      createdDate: '2024-01-12',
      lastModified: '2024-01-20'
    }
  ]);

  const [mapCenter, setMapCenter] = useState<[number, number]>([52.5200, 13.4050]);
  const [mapZoom, setMapZoom] = useState(12);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCoordinates, setSelectedCoordinates] = useState<[number, number] | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'Museum',
    address: '',
    openHours: '',
    rating: 4.0,
    image: ''
  });

  const mapRef = useRef<any>(null);

  const siteTypes = [
    'Museum', 'Monument', 'Temple', 'Art Gallery', 'Heritage Site', 
    'Cultural Center', 'Historic Building', 'Archaeological Site'
  ];

  const filteredSites = sites.filter(site =>
    site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    site.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    site.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Component for handling map clicks
  const MapClickHandler = () => {
    useMapEvents({
      click: (e) => {
        const { lat, lng } = e.latlng;
        setSelectedCoordinates([lat, lng]);
        setShowForm(true);
        setEditingId(null);
        resetForm();
      }
    });
    return null;
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'Museum',
      address: '',
      openHours: '',
      rating: 4.0,
      image: ''
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCoordinates) return;

    const now = new Date().toISOString().split('T')[0];
    
    if (editingId) {
      // Update existing site
      setSites(prev => prev.map(site => 
        site.id === editingId 
          ? { 
              ...site, 
              ...formData, 
              coordinates: selectedCoordinates,
              lastModified: now 
            }
          : site
      ));
    } else {
      // Add new site
      const newSite: CulturalSite = {
        id: Date.now(),
        ...formData,
        coordinates: selectedCoordinates,
        createdDate: now,
        lastModified: now
      };
      setSites(prev => [...prev, newSite]);
    }

    setShowForm(false);
    setEditingId(null);
    setSelectedCoordinates(null);
    resetForm();
  };

  const handleEdit = (site: CulturalSite) => {
    setFormData({
      name: site.name,
      description: site.description,
      type: site.type,
      address: site.address,
      openHours: site.openHours,
      rating: site.rating,
      image: site.image
    });
    setSelectedCoordinates(site.coordinates);
    setEditingId(site.id);
    setShowForm(true);
    
    // Center map on the site being edited
    setMapCenter(site.coordinates);
    setMapZoom(15);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this cultural site?')) {
      setSites(prev => prev.filter(site => site.id !== id));
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setSelectedCoordinates(null);
    resetForm();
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
              <Link 
                to="/explore" 
                className="inline-flex items-center space-x-2 text-emerald-600 hover:text-emerald-700 mb-4 transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Explore</span>
              </Link>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                Manage Cultural Sites
              </h1>
              <p className="text-lg text-gray-600">
                Click on the map to add new cultural sites or manage existing ones
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">{sites.length}</div>
                <div className="text-sm text-gray-500">Total Sites</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Map Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Interactive Map</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>Click anywhere to add a new site</span>
            </div>
          </div>
          
          <div className="h-96 rounded-xl overflow-hidden border border-gray-200 location-manager-map">
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: '100%', width: '100%', zIndex: 1 }}
              ref={mapRef}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickHandler />
              
              {/* Existing sites markers */}
              {sites.map((site) => (
                <Marker key={site.id} position={site.coordinates}>
                  <Popup closeButton={true} autoClose={false} className="custom-popup">
                    <div className="p-2 min-w-48" style={{ zIndex: 1003 }}>
                      <h3 className="font-semibold text-gray-800 mb-1">{site.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{site.description}</p>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">
                          {site.type}
                        </span>
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                          <span className="text-xs font-medium">{site.rating}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(site);
                          }}
                          className="flex items-center space-x-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors duration-200"
                        >
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(site.id);
                          }}
                          className="flex items-center space-x-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition-colors duration-200"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
              
              {/* Selected coordinates marker */}
              {selectedCoordinates && (
                <Marker position={selectedCoordinates}>
                  <Popup closeButton={true} autoClose={false}>
                    <div className="p-2" style={{ zIndex: 1003 }}>
                      <p className="text-sm font-medium text-emerald-600">
                        {editingId ? 'Editing location' : 'New site location'}
                      </p>
                      <p className="text-xs text-gray-500">
                        Lat: {selectedCoordinates[0].toFixed(6)}<br />
                        Lng: {selectedCoordinates[1].toFixed(6)}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </motion.div>

        {/* Form Modal */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center form-modal p-4"
            style={{ zIndex: 9999 }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              style={{ zIndex: 10000 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-semibold text-gray-800">
                  {editingId ? 'Edit Cultural Site' : 'Add New Cultural Site'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">Site Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter site name"
                      className="form-input"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="form-label">Type *</label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="form-input"
                      required
                    >
                      {siteTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the cultural significance and features"
                    rows={3}
                    className="form-input resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Address *</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Full address of the site"
                    className="form-input"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">Opening Hours</label>
                    <input
                      type="text"
                      name="openHours"
                      value={formData.openHours}
                      onChange={handleInputChange}
                      placeholder="e.g., 09:00 - 18:00"
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="form-label">Rating</label>
                    <input
                      type="number"
                      name="rating"
                      value={formData.rating}
                      onChange={handleInputChange}
                      min="1"
                      max="5"
                      step="0.1"
                      className="form-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                    className="form-input"
                  />
                </div>

                {selectedCoordinates && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-2">Location Coordinates</h4>
                    <p className="text-sm text-gray-600">
                      Latitude: {selectedCoordinates[0].toFixed(6)}<br />
                      Longitude: {selectedCoordinates[1].toFixed(6)}
                    </p>
                  </div>
                )}

                <div className="flex items-center space-x-4 pt-6 border-t border-gray-200">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingId ? 'Update Site' : 'Add Site'}</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleCancel}
                    className="btn-secondary"
                  >
                    Cancel
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Sites Table */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">Your Cultural Sites</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search sites..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Site
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Modified
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSites.map((site, index) => (
                  <motion.tr
                    key={site.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden mr-4">
                          {site.image ? (
                            <img
                              src={site.image}
                              alt={site.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {site.name}
                          </div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {site.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        {site.type}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{site.address}</div>
                      <div className="text-xs text-gray-500">
                        {site.coordinates[0].toFixed(4)}, {site.coordinates[1].toFixed(4)}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{site.rating}</span>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(site.lastModified)}
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleEdit(site)}
                          className="text-emerald-600 hover:text-emerald-700 p-1"
                          title="Edit Site"
                        >
                          <Edit className="w-4 h-4" />
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDelete(site.id)}
                          className="text-red-600 hover:text-red-700 p-1"
                          title="Delete Site"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredSites.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery ? 'No sites found' : 'No cultural sites yet'}
              </h3>
              <p className="text-gray-500 mb-6">
                {searchQuery 
                  ? 'Try adjusting your search criteria.' 
                  : 'Click on the map above to add your first cultural site.'
                }
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="btn-secondary"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LocationManagerPage;