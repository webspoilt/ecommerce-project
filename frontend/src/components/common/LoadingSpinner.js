import React from 'react';

const LoadingSpinner = ({ 
  size = 'medium', 
  color = 'indigo', 
  className = '',
  text = 'Loading...',
  fullPage = false
}) => {
  const sizeClasses = {
    small: 'h-4 w-4',
    medium: 'h-8 w-8',
    large: 'h-12 w-12',
    xlarge: 'h-16 w-16'
  };
  
  const colorClasses = {
    indigo: 'border-indigo-600',
    white: 'border-white',
    gray: 'border-gray-600',
    red: 'border-red-600',
    green: 'border-green-600',
    blue: 'border-blue-600'
  };
  
  const spinnerClass = `
    inline-block animate-spin rounded-full border-2 border-solid border-current border-r-transparent
    ${sizeClasses[size]} 
    ${colorClasses[color]}
    ${className}
  `;
  
  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
        <div className="text-center">
          <div className={spinnerClass}></div>
          {text && (
            <p className="mt-4 text-gray-600 text-sm">{text}</p>
          )}
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex items-center justify-center">
      <div className={spinnerClass}></div>
      {text && (
        <span className="ml-3 text-gray-600 text-sm">{text}</span>
      )}
    </div>
  );
};

// Specialized spinner components
export const PageLoadingSpinner = ({ text = 'Loading...' }) => (
  <LoadingSpinner 
    size="large" 
    color="indigo" 
    text={text}
    fullPage={true}
  />
);

export const InlineLoadingSpinner = ({ text, color = 'indigo' }) => (
  <LoadingSpinner 
    size="small" 
    color={color} 
    text={text}
    fullPage={false}
  />
);

export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <div className="w-full h-48 bg-gray-200 animate-pulse"></div>
    <div className="p-4">
      <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
      <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3 mb-2"></div>
      <div className="h-6 bg-gray-200 rounded animate-pulse w-1/3"></div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <ProductCardSkeleton key={index} />
    ))}
  </div>
);

export const TableRowSkeleton = ({ columns = 4 }) => (
  <tr>
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index} className="px-6 py-4 whitespace-nowrap">
        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
      </td>
    ))}
  </tr>
);

export const OrderCardSkeleton = () => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div className="flex justify-between items-start mb-4">
      <div className="space-y-2">
        <div className="h-5 bg-gray-200 rounded animate-pulse w-32"></div>
        <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
      </div>
      <div className="h-6 bg-gray-200 rounded animate-pulse w-20"></div>
    </div>
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
    </div>
  </div>
);

export default LoadingSpinner;