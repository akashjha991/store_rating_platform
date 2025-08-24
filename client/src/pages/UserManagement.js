import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { Users, Plus, Edit, Trash2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, filters, sortBy, sortOrder]);

  const fetchUsers = async () => {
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
      
      const data = await adminAPI.getUsers(params);
      setUsers(data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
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

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'system_admin':
        return 'badge-primary';
      case 'store_owner':
        return 'badge-success';
      case 'normal_user':
        return 'badge-secondary';
      default:
        return 'badge-secondary';
    }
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
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage platform users and their roles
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
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="roleFilter" className="form-label">Role</label>
                <select
                  id="roleFilter"
                  className="input"
                  value={filters.role || ''}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                >
                  <option value="">All Roles</option>
                  <option value="system_admin">System Admin</option>
                  <option value="store_owner">Store Owner</option>
                  <option value="normal_user">Normal User</option>
                </select>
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

      {/* Users Table */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              {users.length} User{users.length !== 1 ? 's' : ''} Found
            </h3>
            <button className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </button>
          </div>
        </div>
        <div className="card-body">
          {users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('name')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Name</span>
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
                    <th className="table-header-cell">
                      <button
                        onClick={() => handleSort('role')}
                        className="flex items-center space-x-1 hover:text-gray-700"
                      >
                        <span>Role</span>
                        {sortBy === 'role' && (
                          <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="table-header-cell">Rating</th>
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
                  {users.map((user) => (
                    <tr key={user.id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <Users className="h-5 w-5 text-primary-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">{user.email}</div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {user.address}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={`badge ${getRoleBadgeColor(user.role)}`}>
                          {user.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {user.rating ? `${user.rating.toFixed(1)}/5` : 'N/A'}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-gray-900">
                          {new Date(user.created_at).toLocaleDateString()}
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
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {Object.keys(filters).length > 0 || searchTerm ? 'No users found' : 'No users available'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {Object.keys(filters).length > 0 || searchTerm
                  ? 'No users match your current filters and search criteria.'
                  : 'There are no users registered on the platform yet.'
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
    </div>
  );
};

export default UserManagement;
