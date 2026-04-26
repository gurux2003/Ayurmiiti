import React, { useEffect, useState } from 'react';
import { X, ShoppingBag, MapPin, CreditCard, Truck, CheckCircle } from 'lucide-react';
import { saveOrders, sendOrderConfirmationEmail } from '../api';
import { getPublicConfigString } from '../config';

const InputField = React.memo(function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = true,
  placeholder
}) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-green-600 focus:ring-2 focus:ring-green-600/20 outline-none transition-all"
      />
    </div>
  );
});

const defaultFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  paymentMethod: 'cod'
};

const Checkout = ({ isOpen, onClose, items, total, freeShippingThreshold = 500, storeName = 'Ayurmitti', onOrderPlaced }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(defaultFormData);
  const [isPlaced, setIsPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setIsPlaced(false);
      setFormData(defaultFormData);
      setPlacedOrderId('');
      setIsPlacingOrder(false);
      setCheckoutError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isPlaced) {
      return;
    }

    const timer = setTimeout(() => {
      onClose();
    }, 2200);

    return () => clearTimeout(timer);
  }, [isPlaced, onClose]);

  if (!isOpen) return null;

  const threshold = Number(freeShippingThreshold) || 500;
  const shippingCost = total >= threshold ? 0 : 50;
  const finalTotal = total + shippingCost;

  const verifyOnlinePayment = async (paymentResponse, orderDraftId) => {
    const verifyUrl =
      getPublicConfigString('RAZORPAY_VERIFY_URL', '') ||
      String(import.meta.env.VITE_RAZORPAY_VERIFY_URL || '').trim();

    if (!verifyUrl) {
      throw new Error('Online payment verification is not configured. Set RAZORPAY_VERIFY_URL in config.js');
    }

    const verifyResponse = await fetch(verifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        orderId: orderDraftId,
        amount: finalTotal,
        razorpayPaymentId: paymentResponse.razorpay_payment_id,
        razorpayOrderId: paymentResponse.razorpay_order_id,
        razorpaySignature: paymentResponse.razorpay_signature
      })
    });

    if (!verifyResponse.ok) {
      throw new Error('Payment verification request failed');
    }

    const verifyData = await verifyResponse.json();
    const isVerified =
      verifyData?.verified === true ||
      verifyData?.success === true ||
      verifyData?.status === 'verified';

    if (!isVerified) {
      throw new Error(verifyData?.message || 'Payment verification failed');
    }
  };

  const persistOrder = (newOrder) => {
    const orders = JSON.parse(localStorage.getItem('ayurmitti-orders') || '[]');
    saveOrders([...orders, newOrder]);

    // Email is best-effort: order placement should not fail if email fails.
    sendOrderConfirmationEmail(newOrder, storeName)
      .then(() => console.log('Order confirmation email queued.'))
      .catch((error) => console.warn('Order confirmation email failed:', error));

    if (onOrderPlaced) {
      onOrderPlaced(newOrder);
    }
    setPlacedOrderId(newOrder.id);
    setIsPlaced(true);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    }
  };

  const handlePlaceOrder = () => {
    setCheckoutError('');

    if (formData.paymentMethod === 'online') {
      const razorpayKey =
        getPublicConfigString('RAZORPAY_KEY_ID', '') ||
        String(import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();

      if (!razorpayKey || razorpayKey.includes('your_key')) {
        setCheckoutError('Please set RAZORPAY_KEY_ID in config.js');
        return;
      }

      if (!verifyUrl) {
        setCheckoutError('Please set RAZORPAY_VERIFY_URL in config.js to enable secure payment verification');
        return;
      }

      const orderId = `ORD${Date.now()}`;
      setIsPlacingOrder(true);

      const options = {
        key: razorpayKey,
        amount: finalTotal * 100,
        currency: 'INR',
        name: storeName,
        description: `Order for ${formData.firstName} ${formData.lastName}`,
        image: '/logo.png',
        handler: async function (response) {
          try {
            await verifyOnlinePayment(response, orderId);

            const newOrder = {
              id: orderId,
              customer: `${formData.firstName} ${formData.lastName}`,
              email: formData.email,
              phone: formData.phone,
              address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,
              amount: finalTotal,
              status: 'paid',
              date: new Date().toISOString().split('T')[0],
              items: items,
              paymentId: response.razorpay_payment_id,
              paymentMethod: 'online',
              paymentVerified: true
            };

            persistOrder(newOrder);
          } catch (error) {
            setCheckoutError(error.message || 'Payment verification failed. Please contact support.');
          } finally {
            setIsPlacingOrder(false);
          }
        },
        modal: {
          ondismiss: () => setIsPlacingOrder(false)
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#3395ff'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setCheckoutError(response?.error?.description || 'Payment failed. Please try again.');
        setIsPlacingOrder(false);
      });
      rzp.open();
      return;
    }

    const codOrder = {
      id: `ORD${Date.now()}`,
      customer: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,
      amount: finalTotal,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      items: items,
      paymentMethod: 'cod'
    };

    persistOrder(codOrder);
  };

  if (isPlaced) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
        <div className="relative min-h-screen flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for your order. Your confirmation has been recorded successfully.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600">Order ID</p>
              <p className="text-lg font-semibold text-gray-900">{placedOrderId}</p>
            </div>
            <p className="text-sm text-gray-500 mb-4">Closing this window in a moment.</p>
            <button
              onClick={onClose}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>

      {/* Checkout Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-2xl font-serif font-bold text-brown">
              {step === 1 ? 'Shipping Details' : 'Payment'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={24} className="text-gray-600" />
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center px-6 py-4 bg-gray-50">
            <div className={`flex items-center ${step >= 1 ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 1 ? 'bg-green-600 text-white' : 'bg-gray-300'}`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">Shipping</span>
            </div>
            <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-green-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 2 ? 'bg-green-600 text-white' : 'bg-gray-300'}`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">Payment</span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row">
            {/* Form Section */}
            <div className="flex-1 p-6">
              <form onSubmit={handleSubmit}>
                {step === 1 ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField label="First Name" name="firstName" placeholder="John" value={formData.firstName} onChange={handleInputChange} />
                      <InputField label="Last Name" name="lastName" placeholder="Doe" value={formData.lastName} onChange={handleInputChange} />
                    </div>
                    <InputField label="Email" name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleInputChange} />
                    <InputField label="Phone" name="phone" type="tel" placeholder="+91 98765 43210" value={formData.phone} onChange={handleInputChange} />
                    <InputField label="Address" name="address" placeholder="123 Main Street" value={formData.address} onChange={handleInputChange} />
                    <div className="grid grid-cols-2 gap-4">
                      <InputField label="City" name="city" placeholder="Jaipur" value={formData.city} onChange={handleInputChange} />
                      <InputField label="State" name="state" placeholder="Rajasthan" value={formData.state} onChange={handleInputChange} />
                    </div>
                    <InputField label="PIN Code" name="pincode" placeholder="302001" value={formData.pincode} onChange={handleInputChange} />
                  </>
                ) : (
                  <>
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Payment Method</h3>
                      {checkoutError && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                          {checkoutError}
                        </div>
                      )}
                      
                      {/* Payment Method Selection */}
                      <div className="space-y-3 mb-6">
                        <label className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${formData.paymentMethod === 'online' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="online"
                            checked={formData.paymentMethod === 'online'}
                            onChange={handleInputChange}
                            className="w-5 h-5 text-green-600"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <CreditCard size={20} className="text-blue-600" />
                              <span className="font-medium">Online Payment</span>
                            </div>
                            <p className="text-sm text-gray-500">Pay securely with Razorpay (UPI, Card, NetBanking)</p>
                          </div>
                        </label>
                        
                        <label className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${formData.paymentMethod === 'cod' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="cod"
                            checked={formData.paymentMethod === 'cod'}
                            onChange={handleInputChange}
                            className="w-5 h-5 text-green-600"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Truck size={20} className="text-orange-600" />
                              <span className="font-medium">Cash on Delivery</span>
                            </div>
                            <p className="text-sm text-gray-500">Pay when your order is delivered</p>
                          </div>
                        </label>
                      </div>
                      
                      {/* Online Payment - Razorpay */}
                      {formData.paymentMethod === 'online' && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                          <p className="text-sm text-blue-800 mb-2">
                            <strong>Secure Online Payment</strong>
                          </p>
                          <p className="text-xs text-blue-600">
                            All major payment methods accepted: UPI, Credit/Debit Card, Net Banking
                          </p>
                        </div>
                      )}
                      
                      {/* COD Info */}
                      {formData.paymentMethod === 'cod' && (
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                          <p className="text-sm text-orange-800 mb-2">
                            <strong>Cash on Delivery</strong>
                          </p>
                          <p className="text-xs text-orange-600">
                            Pay ₹{finalTotal} in cash when your order is delivered to your doorstep.
                          </p>
                        </div>
                      )}
                      
                      {/* Place Order Button */}
                      <button
                        type="button"
                        onClick={handlePlaceOrder}
                        disabled={isPlacingOrder}
                        className={`w-full py-4 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                          formData.paymentMethod === 'online' 
                            ? 'bg-[#3395ff] text-white hover:bg-[#2a7fd9]' 
                            : 'bg-orange-600 text-white hover:bg-orange-700'
                        } ${isPlacingOrder ? 'opacity-70 cursor-not-allowed' : ''}`}
                      >
                        {formData.paymentMethod === 'online' ? (
                          <>
                            <CreditCard size={20} />
                            {isPlacingOrder ? 'Processing...' : `Pay ₹${finalTotal} Online`}
                          </>
                        ) : (
                          <>
                            <Truck size={20} />
                            {isPlacingOrder ? 'Placing Order...' : `Place COD Order (₹${finalTotal})`}
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}

                <div className="flex gap-4 mt-6">
                  {step === 2 && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-gray-400 transition-colors"
                    >
                      Back
                    </button>
                  )}
                  {step === 1 && (
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                      Continue to Payment
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Order Summary */}
            <div className="lg:w-80 bg-gray-50 p-6 border-l">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
              
              {/* Items */}
              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-16 bg-sand rounded-lg flex items-center justify-center flex-shrink-0">
                      <ShoppingBag className="w-6 h-6 text-brown" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-semibold text-gold">₹{item.price * item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{total}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span>Total</span>
                  <span className="text-green-700">₹{finalTotal}</span>
                </div>
              </div>

              {/* Delivery Address Preview */}
              {step === 2 && formData.address && (
                <div className="mt-4 p-3 bg-white rounded-lg border">
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Deliver to:</p>
                      <p className="text-sm text-gray-600">
                        {formData.firstName} {formData.lastName}<br />
                        {formData.address}, {formData.city}<br />
                        {formData.state} - {formData.pincode}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
