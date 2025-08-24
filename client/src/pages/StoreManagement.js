import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/api';
import { Store, Plus, Edit, Trash2, Search, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import AddStore from '../components/AddStore';

const StoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showAddStore, setShowAddStore] = useState(false);

  useEffect(() => {
    fetchStores();
  }, [searchTerm, filters, sortBy, sortOrder]);

  const fetchStores = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      
      if (Object.keys(filters).length > 0) {
        params.filters = filters;
      }
      
      if (sortBy) {
        params.sortBy = sortBy;
      }
      
      if (sortOrder) {
        params.sortOrder = sortOrder;
      }
      
      const data = await adminAPI.getStores(params);
      setStores(data);
    } catch (error) {
      toast.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters, sortBy, sortOrder]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const handleFilterChange = (field, value) => {
    if (value) {
      setFilters(prev => ({ ...prev, [field]: value }));
    } else {
      setFilters(prev => {
        const newFilters = { ...prev };
        delete newFilters[field];
        return newFilters;
      });
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
  };

  const handleStoreAdded = () => {
    fetchStores();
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
        <h1 className="text-2xl font-bold text-gray-900">Store Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage platform stores and their information
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Search & Filters</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="search" className="form-label">Search</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="search"
                    type="text"
                    className="input pl-10"
                    placeholder="Search stores..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="nameFilter" className="form-label">Name</label>
                <input
                  id="nameFilter"
                  type="text"
                  className="input"
                  placeholder="Filter by name..."
                  value={filters.name || ''}
                  onChange={(e) => handleFilterChange('name', e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="emailFilter" className="form-label">Email</label>
                <input
                  id="emailFilter"
                  type="email"
                  className="input"
                  placeholder="Filter by email..."
                  value={filters.email || ''}
                  onChange={(e) => handleFilterChange('email', e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="addressFilter" className="form-label">Address</label>
                <input
                  id="addressFilter"
                  type="text"
                  className="input"
                  placeholder="Filter by address..."
                  value={filters.address || ''}
                  onChange={(e) => handleFilterChange('address', e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="btn btn-primary"
              >
                Apply Filters
              </button>
              
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-secondary"
              >
                Clear All
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Stores Table */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              {stores.length} Store{stores.length !== 1 ? 's' : ''} Found
            </h3>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddStore(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Store
            </button>
          </div>
        </div>
        <div className="card-body">
          {stores.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('name')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Store Name</span>
                        {sortBy === 'name' && (
                          <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('email')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Email</span>
                        {sortBy === 'email' && (
                          <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="table-header-cell">Address</th>
                    <th className="table-header-cell">Owner</th>
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('average_rating')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Rating</span>
                        {sortBy === 'average_rating' && (
                          <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('total_ratings')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Total Ratings</span>
                        {sortBy === 'total_ratings' && (
                          <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('created_at')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Created</span>
                        {sortBy === 'created_at' && (
                          <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="table-header-cell">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {stores.map((store) => (
                    <tr key={store.id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                            <Store className="h-5 w-5 text-green-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {store.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">{store.email}</div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {store.address}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {store.owner_name || 'N/A'}
                        </div>
                        {store.owner_email && (
                          <div className="text-xs text-gray-500">
                            {store.owner_email}
                          </div>
                        )}
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {renderStars(store.average_rating)}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {store.total_ratings || 0}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {new Date(store.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center space-x-2">
                          <button className="text-primary-600 hover:text-primary-900">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Store className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {Object.keys(filters).length > 0 || searchTerm ? 'No stores found' : 'No stores available'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {Object.keys(filters).length > 0 || searchTerm
                  ? 'No stores match your current filters and search criteria.'
                  : 'There are no stores registered on the platform yet.'
                }
              </p>
              {(Object.keys(filters).length > 0 || searchTerm) && (
                <button
                  onClick={clearFilters}
                  className="mt-4 btn btn-secondary"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Store Modal */}
      <AddStore
        isOpen={showAddStore}
        onClose={() => setShowAddStore(false)}
        onStoreAdded={handleStoreAdded}
      />
    </div>
  );
};

export default StoreManagement;
