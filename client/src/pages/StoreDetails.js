import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { storeAPI } from '../services/api';
import { Store, Star, MapPin, User, Calendar, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const StoreDetails = () => {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [userRating, setUserRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    fetchStoreDetails();
    fetchUserRating();
  }, [id]);

  const fetchStoreDetails = async () => {
    try {
      const data = await storeAPI.getStore(id);
      setStore(data);
    } catch (error) {
      toast.error('Failed to fetch store details');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRating = async () => {
    try {
      const data = await storeAPI.getUserRating(id);
      setUserRating(data.rating);
      if (data.rating) {
        setSelectedRating(data.rating);
      }
    } catch (error) {
      // User might not have rated this store yet
      console.log('No user rating found');
    }
  };

  const handleRatingSubmit = async () => {
    if (!selectedRating) {
      toast.error('Please select a rating');
      return;
    }

    setRatingLoading(true);
    try {
      await storeAPI.submitRating(id, selectedRating);
      toast.success(userRating ? 'Rating updated successfully!' : 'Rating submitted successfully!');
      setUserRating(selectedRating);
      // Refresh store details to update average rating
      fetchStoreDetails();
    } catch (error) {
      toast.error(error.message || 'Failed to submit rating');
    } finally {
      setRatingLoading(false);
    }
  };

  const handleRatingRemove = async () => {
    setRatingLoading(true);
    try {
      await storeAPI.removeRating(id);
      toast.success('Rating removed successfully!');
      setUserRating(null);
      setSelectedRating(0);
      // Refresh store details to update average rating
      fetchStoreDetails();
    } catch (error) {
      toast.error(error.message || 'Failed to remove rating');
    } finally {
      setRatingLoading(false);
    }
  };

  const renderStars = (rating, interactive = false, size = 'h-5 w-5') => {
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      let starClass = `${size} `;
      
      if (interactive) {
        if (i <= hoverRating || i <= selectedRating) {
          starClass += 'text-yellow-400 fill-current cursor-pointer';
        } else {
          starClass += 'text-gray-300 cursor-pointer';
        }
      } else {
        if (i <= Math.floor(rating)) {
          starClass += 'text-yellow-400 fill-current';
        } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
          starClass += 'text-yellow-400 fill-current';
        } else {
          starClass += 'text-gray-300';
        }
      }
      
      stars.push(
        <Star
          key={i}
          className={starClass}
          onMouseEnter={() => interactive && setHoverRating(i)}
          onMouseLeave={() => interactive && setHoverRating(0)}
          onClick={() => interactive && setSelectedRating(i)}
        />
      );
    }
    
    return (
      <div className="flex items-center space-x-1">
        {stars}
        {!interactive && rating && (
          <span className="ml-2 text-sm text-gray-600">
            ({rating.toFixed(1)})
          </span>
        )}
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

  if (!store) {
    return (
      <div className="text-center py-12">
        <Store className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Store not found</h3>
        <p className="mt-1 text-sm text-gray-500">
          The store you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{store.name}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Store details and ratings
        </p>
      </div>

      {/* Store Information */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Store Information</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Store className="h-5 w-5 text-primary-600" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Store Name</p>
                  <p className="text-base text-gray-900">{store.name}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Address</p>
                  <p className="text-base text-gray-900">{store.address}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Owner</p>
                  <p className="text-base text-gray-900">{store.owner_name || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Registered</p>
                  <p className="text-base text-gray-900">
                    {new Date(store.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <h4 className="text-lg font-medium text-gray-900 mb-2">Overall Rating</h4>
                <div className="flex justify-center mb-2">
                  {renderStars(store.average_rating)}
                </div>
                <p className="text-sm text-gray-600">
                  Based on {store.total_ratings || 0} rating{store.total_ratings !== 1 ? 's' : ''}
                </p>
              </div>

              {store.owner_name && (
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    This store is owned by <strong>{store.owner_name}</strong>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rating Section */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">
            {userRating ? 'Update Your Rating' : 'Rate This Store'}
          </h3>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select your rating (1-5 stars)
              </label>
              <div className="flex items-center space-x-2">
                {renderStars(selectedRating, true, 'h-8 w-8')}
                <span className="ml-3 text-lg font-medium text-gray-900">
                  {selectedRating > 0 ? `${selectedRating} star${selectedRating !== 1 ? 's' : ''}` : 'No rating selected'}
                </span>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleRatingSubmit}
                disabled={ratingLoading || !selectedRating}
                className="btn btn-primary"
              >
                {ratingLoading ? (
                  <LoadingSpinner size="sm" />
                ) : userRating ? (
                  'Update Rating'
                ) : (
                  'Submit Rating'
                )}
              </button>

              {userRating && (
                <button
                  onClick={handleRatingRemove}
                  disabled={ratingLoading}
                  className="btn btn-danger"
                >
                  {ratingLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    'Remove Rating'
                  )}
                </button>
              )}
            </div>

            {userRating && (
              <div className="p-3 bg-green-50 rounded-md">
                <p className="text-sm text-green-800">
                  You have rated this store {userRating} star{userRating !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rating Guidelines */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Rating Guidelines</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { stars: 1, description: 'Poor - Very dissatisfied' },
              { stars: 2, description: 'Fair - Somewhat dissatisfied' },
              { stars: 3, description: 'Good - Satisfied' },
              { stars: 4, description: 'Very Good - Very satisfied' },
              { stars: 5, description: 'Excellent - Extremely satisfied' },
            ].map((guideline) => (
              <div key={guideline.stars} className="text-center p-3 border border-gray-200 rounded-lg">
                <div className="flex justify-center mb-2">
                  {renderStars(guideline.stars)}
                </div>
                <p className="text-xs text-gray-600">{guideline.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreDetails;
