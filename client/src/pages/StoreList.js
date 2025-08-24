import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storeAPI } from '../services/api';
import { Search, Store, Star, MapPin, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const StoreList = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    fetchStores();
  }, [searchTerm, sortBy, sortOrder]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const params = {};
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      
      if (sortBy) {
        params.sortBy = sortBy;
      }
      
      if (sortOrder) {
        params.sortOrder = sortOrder;
      }
      
      const data = await storeAPI.getStores(params);
      setStores(data);
    } catch (error) {
      toast.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const renderStars = (rating) => {
    if (!rating) return <span className="text-gray-400">No ratings</span>;
    
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
      );
    }
    
    if (hasHalfStar) {
      stars.push(
        <Star key="half" className="h-4 w-4 text-yellow-400 fill-current" />
      );
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />
      );
    }
    
    return (
      <div className="flex items-center space-x-1">
        {stars}
        <span className="ml-1 text-sm text-gray-600">({rating.toFixed(1)})</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
        <p className="mt-1 text-sm text-gray-500">
          Browse and search through all registered stores
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label htmlFor="search" className="sr-only">
                  Search stores
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="search"
                    type="text"
                    className="input pl-10"
                    placeholder="Search by store name or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary whitespace-nowrap"
              >
                Search
              </button>
            </div>
          </form>

          {/* Sort Options */}
          <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <div className="flex space-x-2">
              {[
                { key: 'name', label: 'Name' },
                { key: 'average_rating', label: 'Rating' },
                { key: 'total_ratings', label: 'Total Ratings' },
                { key: 'created_at', label: 'Date Added' },
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => handleSort(option.key)}
                  className={`px-3 py-1 text-sm rounded-md ${
                    sortBy === option.key
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {option.label}
                  {sortBy === option.key && (
                    <span className="ml-1">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Store List */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              {stores.length} Store{stores.length !== 1 ? 's' : ''} Found
            </h3>
            {searchTerm && (
              <span className="text-sm text-gray-500">
                Results for "{searchTerm}"
              </span>
            )}
          </div>
        </div>
        <div className="card-body">
          {stores.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((store) => (
                <div key={store.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Store className="h-5 w-5 text-primary-600" />
                        <h4 className="text-lg font-medium text-gray-900">
                          {store.name}
                        </h4>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-3 text-sm text-gray-500">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">{store.address}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Rating:</span>
                          {renderStars(store.average_rating)}
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Total Ratings:</span>
                          <span className="text-sm text-gray-600">
                            {store.total_ratings || 0}
                          </span>
                        </div>
                        
                        {store.owner_name && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">Owner:</span>
                            <span className="text-sm text-gray-600">
                              {store.owner_name}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <Link
                      to={`/stores/${store.id}`}
                      className="btn btn-primary w-full text-center"
                    >
                      View Details & Rate
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Store className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {searchTerm ? 'No stores found' : 'No stores available'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm
                  ? `No stores match your search for "${searchTerm}"`
                  : 'There are no stores registered on the platform yet.'
                }
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-4 btn btn-secondary"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoreList;
