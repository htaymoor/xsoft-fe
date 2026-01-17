import React from 'react';

interface Product {
  id: number;
  name: string;
  sku?: string;
  barcode?: string;
  selling_price: number;
  stock_quantity: number;
  category?: {
    id: number;
    name: string;
  };
}

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  onAddToCart: (productId: number, quantity?: number) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, loading, onAddToCart }) => {
  if (loading) {
    return (
      <div className="flex-1 p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border p-4 animate-pulse">
              <div className="h-32 bg-gray-200 rounded mb-3"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      {products.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-6xl text-gray-300 mb-4">📦</div>
            <h3 className="text-xl font-medium text-gray-600 mb-2">No products found</h3>
            <p className="text-gray-500">Try adjusting your search or category filter</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onAddToCart(product.id)}
            >
              <div className="p-4">
                <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                  <span className="text-2xl">📦</span>
                </div>
                <h3 className="font-medium text-gray-900 text-sm mb-1 truncate">
                  {product.name}
                </h3>
                {product.sku && (
                  <p className="text-xs text-gray-500 mb-2">SKU: {product.sku}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-green-600">
                    ${product.selling_price.toFixed(2)}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    product.stock_quantity > 10
                      ? 'bg-green-100 text-green-800'
                      : product.stock_quantity > 0
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {product.stock_quantity > 0 ? `${product.stock_quantity} left` : 'Out of stock'}
                  </span>
                </div>
                {product.category && (
                  <p className="text-xs text-gray-500 mt-2">{product.category.name}</p>
                )}
              </div>
              <div className="px-4 pb-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(product.id);
                  }}
                  disabled={product.stock_quantity === 0}
                  className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                >
                  {product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;