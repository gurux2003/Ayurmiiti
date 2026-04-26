import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingCart, Star } from 'lucide-react';
import { getProducts } from '../api';

const ProductSection = ({ onAddToCart, settings = {} }) => {
  const [products, setProducts] = useState([]);
  const storeName = settings.storeName || 'Ayurmitti';

  // Load products from shared API
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const productsData = await getProducts();
        if (productsData && productsData.length > 0) {
          setProducts(productsData);
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      }
    };

    // Initial load
    loadProducts();

    // Listen for product updates
    const handleProductUpdate = (event) => {
      setProducts(event.detail);
    };

    window.addEventListener('products-updated', handleProductUpdate);

    const handleStorage = (event) => {
      if (event.key === 'ayurmitti-products') {
        loadProducts();
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('products-updated', handleProductUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const hasLoadedProducts = products.length > 0;
  const activeProducts = useMemo(
    () => products.filter((product) => product.status !== 'inactive'),
    [products]
  );

  const showEmptyState = hasLoadedProducts && activeProducts.length === 0;

  const productsToShow = activeProducts.length > 0 ? activeProducts : [];

  if (showEmptyState) {
    return (
      <section id="product" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center bg-gradient-to-br from-sand/30 to-white rounded-3xl border border-sand/40 p-10 md:p-16">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gold/15 flex items-center justify-center">
              <ShoppingCart className="w-8 h-8 text-gold" />
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-brown mb-4">
              No active products right now
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
              The shop is currently waiting for a product to be marked active. If you are the store owner, enable at least
              one product in the admin panel to make it available here.
            </p>
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-sand/60 text-brown font-medium">
              {storeName} will show products here once they are published
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="product" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-green-800 mb-4">
            {storeName} Products
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed">
            Browse our products and add them to your cart.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {productsToShow.map((product) => {
            const price = Number(product.price) || 0;
            const originalPrice = Number(product.originalPrice) || 0;
            const stock = Number(product.stock) || 0;
            const isOutOfStock = stock <= 0;
            const hasDiscount = originalPrice > price;
            const savings = hasDiscount ? originalPrice - price : 0;

            return (
              <div key={product.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="relative aspect-square bg-gradient-to-br from-sand to-brown/20 p-4">
                  <div className="w-full h-full bg-white/50 rounded-xl backdrop-blur-sm overflow-hidden">
                    <img
                      src={product.image || '/product-image.jpeg'}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  {product.label && (
                    <div className="absolute left-4 top-4 bg-white/90 text-brown text-xs font-semibold px-3 py-1 rounded-full">
                      {product.label}
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-green-800 leading-tight">
                      {product.name}
                    </h3>
                    <span className="text-xs text-gray-500">#{product.id}</span>
                  </div>

                  {product.description && (
                    <p className="text-sm text-gray-600 mt-2">
                      {product.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-end justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-green-800">₹{price}</span>
                        {hasDiscount && (
                          <span className="text-sm text-gray-400 line-through">₹{originalPrice}</span>
                        )}
                      </div>
                      {hasDiscount && (
                        <div className="mt-1 text-xs font-medium text-green-700">Save ₹{savings}</div>
                      )}
                      <div className={`mt-1 text-xs ${isOutOfStock ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        {isOutOfStock ? 'Out of stock' : `${stock} in stock`}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (isOutOfStock) return;
                        onAddToCart({
                          id: product.id,
                          name: product.name,
                          price,
                          quantity: 1,
                          image: product.image || '/product-image.jpeg'
                        });
                      }}
                      disabled={isOutOfStock}
                      className={`btn-primary px-5 py-3 text-sm flex items-center justify-center gap-2 ${isOutOfStock ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                      <ShoppingCart size={18} />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductSection;
