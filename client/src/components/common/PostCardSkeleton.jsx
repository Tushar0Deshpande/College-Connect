import React from 'react';

// This component creates that cool "glowing" placeholder effect
const PostCardSkeleton = () => {
    return (
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg animate-pulse">
            <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-gray-700 mr-4"></div>
                <div>
                    <div className="h-4 w-24 bg-gray-700 rounded"></div>
                    <div className="h-3 w-16 bg-gray-700 rounded mt-2"></div>
                </div>
            </div>
            <div className="space-y-3">
                <div className="h-4 bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-5/6"></div>
            </div>
            <div className="flex items-center mt-4 space-x-6">
                <div className="h-6 w-12 bg-gray-700 rounded-full"></div>
                <div className="h-6 w-12 bg-gray-700 rounded-full"></div>
            </div>
        </div>
    );
};

export default PostCardSkeleton;