import React, { useState, useEffect } from 'react';
import { storeOwnerAPI } from '../services/api';
import { Store, Star, Users, TrendingUp, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const StoreOwnerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await storeOwnerAPI.getDashboard();
      setDashboardData(data);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Stores',
      value: dashboardData?.overallStats?.total_stores || 0,
      icon: Store,
      color: 'bg-blue-500',
    },
    {
      name: 'Overall Rating',
      value: dashboardData?.overallStats?.overall_average_rating 
        ? dashboardData.overallStats.overall_average_rating.toFixed(1)
        : 'N/A',
      icon: Star,
      color: 'bg-yellow-500',
    },
    {
      name: 'Total Ratings',
      value: dashboardData?.overallStats?.total_ratings || 0,
      icon: Star,
      color: 'bg-green-500',
    },
    {
      name: 'Unique Raters',
      value: dashboardData?.overallStats?.total_unique_raters || 0,
      icon: Users,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Store Owner Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your stores and their performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* My Stores */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">My Stores</h3>
        </div>
        <div className="card-body">
          {dashboardData?.stores && dashboardData.stores.length > 0 ? (
            <div className="space-y-4">
              {dashboardData.stores.map((store) => (
                <div key={store.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-medium text-gray-900">{store.name}</h4>
                      <p className="text-sm text-gray-500">{store.address}</p>
                      <div className="mt-2 flex items-center space-x-4">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 mr-1" />
                          <span className="text-sm text-gray-600">
                            {store.average_rating ? store.average_rating.toFixed(1) : 'No ratings'}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">
                          {store.total_ratings} ratings
                        </span>
                        <span className="text-sm text-gray-500">
                          {store.unique_raters} unique raters
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={`/store-owner/stores/${store.id}`}
                        className="btn btn-primary text-sm"
                      >
                        View Details
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Store className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No stores found</h3>
              <p className="mt-1 text-sm text-gray-500">
                You don't have any stores registered yet. Contact an administrator to add stores.
              </p>
            </div>
          )}
        </div>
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
                  <p className="text-sm font-medium text-gray-900">Browse All Stores</p>
                  <p className="text-sm text-gray-500">View and rate other stores</p>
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

            <div className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
              <div className="flex-shrink-0">
                <Users className="h-6 w-6 text-green-500" />
              </div>
              <div className="flex-1 min-w-0">
                <a href="/dashboard" className="focus:outline-none">
                  <span className="absolute inset-0" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-900">Main Dashboard</p>
                  <p className="text-sm text-gray-500">Return to main dashboard</p>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Performance Summary</h3>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Average Store Rating</span>
              <span className="text-lg font-semibold text-gray-900">
                {dashboardData?.overallStats?.overall_average_rating 
                  ? `${dashboardData.overallStats.overall_average_rating.toFixed(1)}/5`
                  : 'No ratings yet'
                }
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Total Customer Feedback</span>
              <span className="text-lg font-semibold text-gray-900">
                {dashboardData?.overallStats?.total_ratings || 0} ratings
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Customer Reach</span>
              <span className="text-lg font-semibold text-gray-900">
                {dashboardData?.overallStats?.total_unique_raters || 0} unique customers
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Last Updated</span>
              <span className="text-sm text-gray-900">
                {new Date().toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;
