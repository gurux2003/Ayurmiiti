import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TrustSection from './components/TrustSection';
import ProductSection from './components/ProductSection';
import BenefitsSection from './components/BenefitsSection';
import HowToUse from './components/HowToUse';
import Ingredients from './components/Ingredients';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import { getSettings } from './api';

const MainApp = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'Ayurmitti',
    email: 'info@ayurmitti.com',
    phone: '+91 9636910582',
    address: 'Rajasthan, India',
    freeShippingThreshold: 500
  });

  useEffect(() => {
    const savedCart = localStorage.getItem('ayurmitti-cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      const savedSettings = await getSettings();
      if (isMounted) {
        setStoreSettings(savedSettings);
      }
    };

    loadSettings();

    const handleSettingsUpdate = (event) => {
      setStoreSettings(event.detail);
    };

    window.addEventListener('settings-updated', handleSettingsUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('settings-updated', handleSettingsUpdate);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('ayurmitti-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const handleAddToCart = (product) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + product.quantity }
            : item
        );
      } else {
        return [...prevItems, product];
      }
    });
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveItem = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  const handleOrderPlaced = () => {
    setCartItems([]);
    setIsCartOpen(false);
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white">
      <Navbar cartCount={cartCount} onCartClick={() => setIsCartOpen(true)} settings={storeSettings} />
      <main>
        <Hero settings={storeSettings} />
        <TrustSection />
        <ProductSection onAddToCart={handleAddToCart} settings={storeSettings} />
        <BenefitsSection />
        <HowToUse settings={storeSettings} />
        <Ingredients settings={storeSettings} />
        <FAQ settings={storeSettings} />
      </main>
      <Footer settings={storeSettings} />
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        total={calculateTotal()}
        freeShippingThreshold={storeSettings.freeShippingThreshold}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />
      <Checkout
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        total={calculateTotal()}
        freeShippingThreshold={storeSettings.freeShippingThreshold}
        storeName={storeSettings.storeName}
        onOrderPlaced={handleOrderPlaced}
      />
    </div>
  );
};

export default MainApp;
