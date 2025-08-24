import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Home, Store, Star, User, BarChart3 } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  const stats = [
    {
      name: 'Welcome',
      value: user?.name || 'User',
      icon: Home,
      color: 'bg-blue-500',
    },
    {
      name: 'Role',
      value: user?.role?.replace('_', ' ') || 'User',
      icon: User,
      color: 'bg-green-500',
    },
    {
      name: 'Email',
      value: user?.email || 'N/A',
      icon: User,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome to your Store Rating Platform dashboard
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className={`flex-shrink-0 ${stat.color} rounded-md p-3`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
              <div className="flex-shrink-0">
                <Store className="h-6 w-6 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <a href="/stores" className="focus:outline-none">
                  <span className="absolute inset-0" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-900">Browse Stores</p>
                  <p className="text-sm text-gray-500">View and rate stores</p>
                </a>
              </div>
            </div>

            <div className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
              <div className="flex-shrink-0">
                <Star className="h-6 w-6 text-yellow-500" />
              </div>
              <div className="flex-1 min-w-0">
                <a href="/profile" className="focus:outline-none">
                  <span className="absolute inset-0" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-900">My Profile</p>
                  <p className="text-sm text-gray-500">Update your information</p>
                </a>
              </div>
            </div>

            {user?.role === 'store_owner' && (
              <div className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                <div className="flex-shrink-0">
                  <BarChart3 className="h-6 w-6 text-green-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <a href="/store-owner" className="focus:outline-none">
                    <span className="absolute inset-0" aria-hidden="true" />
                    <p className="text-sm font-medium text-gray-900">Store Dashboard</p>
                    <p className="text-sm text-gray-500">Manage your stores</p>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Getting Started</h3>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-800">1</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Explore Stores</p>
                <p className="text-sm text-gray-500">
                  Browse through the list of stores and find ones you'd like to rate
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-800">2</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Submit Ratings</p>
                <p className="text-sm text-gray-500">
                  Rate stores from 1 to 5 stars based on your experience
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-800">3</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Update Profile</p>
                <p className="text-sm text-gray-500">
                  Keep your profile information up to date
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
