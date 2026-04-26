import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  Users, 
  Settings, 
  LogOut,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Save,
  X,
  Menu
} from 'lucide-react';
import AdminLogin from './AdminLogin';
import { getOrders, getProducts, getSettings, saveOrders, saveProducts, saveSettings as persistSettings, sendShippingUpdateEmail } from '../api';

const AdminDashboard = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [trackingUrlInput, setTrackingUrlInput] = useState('');
  const [shippingEmailSent, setShippingEmailSent] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Product modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    price: '',
    originalPrice: '',
    stock: '',
    status: 'active',
    label: '',
    image: '',
    description: ''
  });
  const [isImageDragOver, setIsImageDragOver] = useState(false);

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Customer search
  const [customerSearch, setCustomerSearch] = useState('');

  // Settings
  const [settingsForm, setSettingsForm] = useState({
    storeName: '',
    email: '',
    phone: '',
    address: '',
    freeShippingThreshold: 0
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    const loggedIn = sessionStorage.getItem('ayurmitti-admin-logged-in');
    if (loggedIn === 'true') setIsLoggedIn(true);
    loadData();

    const handleOrdersUpdated = (event) => setOrders([...event.detail].reverse());
    const handleProductsUpdated = (event) => setProducts(event.detail);
    const handleSettingsUpdated = (event) => setSettingsForm(event.detail);

    window.addEventListener('orders-updated', handleOrdersUpdated);
    window.addEventListener('products-updated', handleProductsUpdated);
    window.addEventListener('settings-updated', handleSettingsUpdated);

    return () => {
      window.removeEventListener('orders-updated', handleOrdersUpdated);
      window.removeEventListener('products-updated', handleProductsUpdated);
      window.removeEventListener('settings-updated', handleSettingsUpdated);
    };
  }, []);

  useEffect(() => {
    if (!selectedOrder) {
      setTrackingIdInput('');
      setTrackingUrlInput('');
      setShippingEmailSent(false);
      return;
    }

    setTrackingIdInput(selectedOrder.trackingId || selectedOrder.deliveryId || '');
    setTrackingUrlInput(selectedOrder.trackingUrl || '');
    setShippingEmailSent(false);
  }, [selectedOrder]);

  const loadData = async () => {
    const [savedOrders, savedProducts, savedSettings] = await Promise.all([
      getOrders(),
      getProducts(),
      getSettings()
    ]);

    setOrders([...savedOrders].reverse());
    setProducts(savedProducts);
    setSettingsForm(savedSettings);
  };

  const handleLogin = () => setIsLoggedIn(true);
  const handleLogout = () => {
    sessionStorage.removeItem('ayurmitti-admin-logged-in');
    setIsLoggedIn(false);
  };

  // Stats
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.amount || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const lowStock = products.filter(p => p.stock < 20).length;

  // Filtered orders
  const filteredOrders = orders.filter(order => {
    const matches = (order.customer?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                   (order.id?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                   (order.email?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    return matches && (filterStatus === 'all' || order.status === filterStatus);
  });

  const updateOrderStatus = (orderId, status) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    setOrders(updated);
    saveOrders([...updated].reverse());
  };

  const updateOrderShipping = async ({ orderId, trackingId, trackingUrl, emailCustomer }) => {
    const normalizedTrackingId = String(trackingId || '').trim();
    const normalizedTrackingUrl = String(trackingUrl || '').trim();

    const updated = orders.map((order) => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        trackingId: normalizedTrackingId,
        trackingUrl: normalizedTrackingUrl
      };
    });

    const updatedOrder = updated.find((order) => order.id === orderId);
    setOrders(updated);
    saveOrders([...updated].reverse());
    setSelectedOrder(updatedOrder);

    if (!emailCustomer) {
      return;
    }

    if (!updatedOrder?.email) {
      alert('Customer email is missing for this order.');
      return;
    }

    if (!normalizedTrackingId) {
      alert('Please enter a Delivery/Tracking ID first.');
      return;
    }

    try {
      await sendShippingUpdateEmail(updatedOrder, settingsForm.storeName || 'Ayurmitti');
      setShippingEmailSent(true);
      setTimeout(() => setShippingEmailSent(false), 2000);
    } catch (error) {
      alert(error?.message || 'Failed to send shipping email.');
    }
  };

  const deleteOrder = (orderId) => {
    const updated = orders.filter(o => o.id !== orderId);
    setOrders(updated);
    saveOrders([...updated].reverse());
    setDeleteConfirm(null);
  };

  const saveProduct = () => {
    const product = {
      ...productForm,
      price: parseInt(productForm.price) || 0,
      originalPrice: parseInt(productForm.originalPrice) || 0,
      stock: parseInt(productForm.stock) || 0,
      image: (productForm.image || '').trim(),
      description: (productForm.description || '').trim(),
      label: (productForm.label || '').trim(),
      name: (productForm.name || '').trim()
    };
    if (!product.id) product.id = `prod_${Date.now()}`;

    const updated = editingProduct 
      ? products.map(p => p.id === editingProduct.id ? product : p)
      : [...products, product];
    
    saveProducts(updated);
    setProducts(updated);
    setShowProductModal(false);
    setEditingProduct(null);
    setProductForm({ id: '', name: '', price: '', originalPrice: '', stock: '', status: 'active', label: '', image: '', description: '' });
  };

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });

  const handleProductImageFile = async (file) => {
    if (!file) return;

    if (!file.type?.startsWith('image/')) {
      alert('Please upload an image file (PNG/JPG/WebP).');
      return;
    }

    // localStorage is small (~5MB). Keep uploads reasonably sized.
    const maxBytes = 900 * 1024; // 900KB
    if (file.size > maxBytes) {
      alert('Image is too large. Please use an image under 900KB.');
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setProductForm((prev) => ({ ...prev, image: dataUrl }));
    } catch {
      alert('Could not load that image. Try a different file.');
    }
  };

  const deleteProduct = (id) => {
    const updated = products.filter(p => p.id !== id);
    saveProducts(updated);
    setProducts(updated);
    setDeleteConfirm(null);
  };

  const openProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        id: product.id || '',
        name: product.name || '',
        price: product.price || '',
        originalPrice: product.originalPrice || '',
        stock: product.stock || '',
        status: product.status || 'active',
        label: product.label || '',
        image: product.image || '',
        description: product.description || ''
      });
    } else {
      setEditingProduct(null);
      setProductForm({ id: '', name: '', price: '', originalPrice: '', stock: '', status: 'active', label: '', image: '', description: '' });
    }
    setShowProductModal(true);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await persistSettings(settingsForm);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      paid: 'bg-green-100 text-green-800 border-green-200',
      shipped: 'bg-purple-100 text-purple-800 border-purple-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      active: 'bg-green-100 text-green-800 border-green-200',
      inactive: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return styles[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  // Customers data
  const customerMap = {};
  orders.forEach(order => {
    if (order.email) {
      if (!customerMap[order.email]) {
        customerMap[order.email] = { 
          name: order.customer, 
          email: order.email, 
          phone: order.phone || 'N/A', 
          address: order.address || 'N/A',
          orders: 1, 
          spent: order.amount || 0 
        };
      } else {
        customerMap[order.email].orders++;
        customerMap[order.email].spent += order.amount || 0;
      }
    }
  });
  const customers = Object.values(customerMap).filter(c => 
    c.name?.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.email?.toLowerCase().includes(customerSearch.toLowerCase())
  );

  if (!isLoggedIn) return <AdminLogin onLogin={handleLogin} />;

  const Sidebar = ({ mobile = false }) => (
    <div className={`${mobile ? '' : 'w-64'} bg-white shadow-lg flex flex-col h-full`}>
      <div className="p-6 border-b">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Ayurmitti"
            className="h-12 w-auto object-contain"
          />
          <div>
            <h1 className="font-bold text-gray-900">Ayurmitti</h1>
            <p className="text-xs text-gray-500">Admin Panel</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrders },
          { id: 'products', label: 'Products', icon: Package, badge: lowStock },
          { id: 'customers', label: 'Customers', icon: Users },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              if (mobile) setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === item.id ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium flex-1 text-left">{item.label}</span>
            {item.badge > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white shadow-sm border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Ayurmitti"
            className="h-9 w-auto object-contain"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Logout
          </button>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)}></div>
          <div className="absolute left-0 top-0 bottom-0 w-64">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-semibold text-gray-900 capitalize">{activeTab}</h2>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-700 font-semibold text-sm md:text-base">A</span>
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block">Admin</span>
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-8">
          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Total Orders</p>
                      <p className="text-2xl md:text-3xl font-bold text-gray-900">{totalOrders}</p>
                    </div>
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 md:w-7 md:h-7 text-blue-600" />
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Revenue</p>
                      <p className="text-2xl md:text-3xl font-bold text-gray-900">₹{totalRevenue}</p>
                    </div>
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-green-100 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-5 h-5 md:w-7 md:h-7 text-green-600" />
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Pending</p>
                      <p className="text-2xl md:text-3xl font-bold text-gray-900">{pendingOrders}</p>
                    </div>
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <Clock className="w-5 h-5 md:w-7 md:h-7 text-yellow-600" />
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Low Stock</p>
                      <p className="text-2xl md:text-3xl font-bold text-gray-900">{lowStock}</p>
                    </div>
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-red-100 rounded-xl flex items-center justify-center">
                      <Package className="w-5 h-5 md:w-7 md:h-7 text-red-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 md:p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <h3 className="text-base md:text-lg font-semibold text-gray-900">Recent Orders</h3>
                  <button onClick={() => setActiveTab('orders')} className="text-green-600 hover:text-green-700 text-sm font-medium">
                    View All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.slice(0, 5).map(order => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium">{order.id}</td>
                        <td className="px-6 py-4 text-sm">{order.customer}</td>
                        <td className="px-6 py-4 text-sm font-medium">₹{order.amount}</td>
                        <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs border ${getStatusBadge(order.status)}`}>{order.status}</span></td>
                        <td className="px-6 py-4 text-sm text-gray-500">{order.date}</td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No orders yet</td></tr>
                    )}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4 md:space-y-6">
              <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="paid">Paid</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px]">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOrders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium">{order.id}</td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm font-medium">{order.customer}</p>
                            <p className="text-xs text-gray-500">{order.email}</p>
                            {order.address && <p className="text-xs text-gray-400 truncate max-w-[200px]">{order.address}</p>}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium">₹{order.amount}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs border ${getStatusBadge(order.status)}`}>{order.status}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => setSelectedOrder(order)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Eye size={18} /></button>
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className="text-xs px-2 py-1 border border-gray-300 rounded"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="paid">Paid</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <button onClick={() => setDeleteConfirm({ type: 'order', id: order.id, name: order.id })} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No orders found</td></tr>
                    )}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-4 md:space-y-6">
              <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                <button onClick={() => openProductModal()} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
                  <Plus size={20} /> Add Product
                </button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map(product => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <Package className="w-6 h-6 text-gray-400" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{product.name}</p>
                              <p className="text-xs text-gray-500">{product.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium">₹{product.price}</td>
                        <td className="px-6 py-4 text-sm"><span className={product.stock < 20 ? 'text-red-600 font-medium' : ''}>{product.stock} units</span></td>
                        <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs border ${getStatusBadge(product.status)}`}>{product.status}</span></td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => openProductModal(product)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={18} /></button>
                            <button onClick={() => setDeleteConfirm({ type: 'product', id: product.id, name: product.name })} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="space-y-4 md:space-y-6">
              <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search customers..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Orders</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {customers.map(customer => (
                      <tr key={customer.email} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <span className="text-green-700 font-semibold">{customer.name?.charAt(0)}</span>
                            </div>
                            <p className="text-sm font-medium">{customer.name}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm">{customer.phone}</td>
                        <td className="px-6 py-4 text-sm">{customer.email}</td>
                        <td className="px-6 py-4 text-sm max-w-[200px] truncate" title={customer.address}>{customer.address}</td>
                        <td className="px-6 py-4 text-sm font-medium">{customer.orders}</td>
                        <td className="px-6 py-4 text-sm font-medium">₹{customer.spent}</td>
                      </tr>
                    ))}
                    {customers.length === 0 && (
                      <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No customers yet</td></tr>
                    )}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Store Settings</h3>
                  {settingsSaved && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
                      <CheckCircle size={18} />
                      <span className="text-sm font-medium">Settings saved!</span>
                    </div>
                  )}
                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                      <input
                        type="text"
                        value={settingsForm.storeName}
                        onChange={(e) => setSettingsForm({...settingsForm, storeName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Email</label>
                      <input
                        type="email"
                        value={settingsForm.email}
                        onChange={(e) => setSettingsForm({...settingsForm, email: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Phone</label>
                      <input
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({...settingsForm, phone: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <textarea
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({...settingsForm, address: e.target.value})}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Free Shipping Threshold (₹)</label>
                      <input
                        type="number"
                        value={settingsForm.freeShippingThreshold}
                        onChange={(e) => setSettingsForm({...settingsForm, freeShippingThreshold: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div className="pt-4">
                      <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
                        <Save size={18} /> Save Settings
                      </button>
                    </div>
                  </form>
                </div>

                {/* Data Management */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h3>
                  <p className="text-sm text-gray-500 mb-4">Clear all stored data including orders, products, and settings.</p>
                  <button 
                    onClick={() => {
                      if (confirm('Are you sure? This will delete ALL data including orders, products, and settings. This cannot be undone!')) {
                        localStorage.removeItem('ayurmitti-orders');
                        localStorage.removeItem('ayurmitti-products');
                        localStorage.removeItem('ayurmitti-settings');
                        localStorage.removeItem('ayurmitti-cart');
                        setOrders([]);
                        setProducts([]);
                        alert('All data cleared successfully!');
                      }
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                  >
                    <Trash2 size={18} /> Clear All Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedOrder(null)}></div>
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-semibold">Order Details</h3>
                  <p className="text-sm text-gray-500">{selectedOrder.id}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 text-gray-400 hover:text-gray-600"><X size={24} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-sm text-gray-500">Customer</p><p className="font-medium">{selectedOrder.customer}</p></div>
                  <div><p className="text-sm text-gray-500">Date</p><p className="font-medium">{selectedOrder.date}</p></div>
                  <div><p className="text-sm text-gray-500">Email</p><p className="font-medium">{selectedOrder.email || 'N/A'}</p></div>
                  <div><p className="text-sm text-gray-500">Phone</p><p className="font-medium">{selectedOrder.phone || 'N/A'}</p></div>
                </div>
                {selectedOrder.address && <div><p className="text-sm text-gray-500">Address</p><p className="font-medium">{selectedOrder.address}</p></div>}
                <div className="border-t pt-4">
                  <p className="text-sm font-medium mb-2">Items</p>
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-2 px-3 bg-gray-50 rounded-lg mb-1">
                      <span>{item.name} × {item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 flex justify-between items-center">
                  <span className="text-lg font-medium">Total</span>
                  <span className="text-2xl font-bold text-green-600">₹{selectedOrder.amount}</span>
                </div>
                {selectedOrder.paymentId && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm text-green-800"><strong>Payment ID:</strong> {selectedOrder.paymentId}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <p className="text-sm font-medium mb-3">Delivery / Tracking</p>
                  {shippingEmailSent && (
                    <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
                      <CheckCircle size={18} />
                      <span className="text-sm font-medium">Shipping email sent!</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Delivery / Tracking ID"
                      value={trackingIdInput}
                      onChange={(e) => setTrackingIdInput(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Tracking link (optional)"
                      value={trackingUrlInput}
                      onChange={(e) => setTrackingUrlInput(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 mt-3">
                    <button
                      type="button"
                      onClick={() => updateOrderShipping({
                        orderId: selectedOrder.id,
                        trackingId: trackingIdInput,
                        trackingUrl: trackingUrlInput,
                        emailCustomer: false
                      })}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => updateOrderShipping({
                        orderId: selectedOrder.id,
                        trackingId: trackingIdInput,
                        trackingUrl: trackingUrlInput,
                        emailCustomer: true
                      })}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Save & Email Customer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowProductModal(false)}></div>
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6">
              <h3 className="text-xl font-semibold mb-6">{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="ID" value={productForm.id} onChange={(e) => setProductForm({...productForm, id: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <input type="text" placeholder="Name" value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" placeholder="Price" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <input type="number" placeholder="Original Price" value={productForm.originalPrice} onChange={(e) => setProductForm({...productForm, originalPrice: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" placeholder="Stock" value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <select value={productForm.status} onChange={(e) => setProductForm({...productForm, status: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <input type="text" placeholder="Label (optional)" value={productForm.label} onChange={(e) => setProductForm({...productForm, label: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Product Image</p>
                  <div
                    className={`w-full rounded-lg border-2 border-dashed px-4 py-4 transition-colors ${
                      isImageDragOver ? 'border-green-500 bg-green-50' : 'border-gray-300'
                    }`}
                    onDragEnter={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsImageDragOver(true);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsImageDragOver(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsImageDragOver(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsImageDragOver(false);
                      const file = e.dataTransfer?.files?.[0];
                      handleProductImageFile(file);
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm text-gray-600">
                        Drag & drop an image here, or
                      </div>
                      <label className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-gray-900 text-white text-sm cursor-pointer hover:bg-gray-800">
                        Choose file
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleProductImageFile(e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    <div className="mt-3 text-xs text-gray-500">
                      Max size: 900KB. Stored locally in this browser.
                    </div>
                  </div>

                  {productForm.image && (
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                        <img src={productForm.image} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      <button
                        type="button"
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                        onClick={() => setProductForm((prev) => ({ ...prev, image: '' }))}
                      >
                        Remove image
                      </button>
                    </div>
                  )}
                </div>
                <textarea
                  placeholder="Description (optional)"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setShowProductModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg">Cancel</button>
                  <button onClick={saveProduct} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg">Save</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteConfirm(null)}></div>
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Delete {deleteConfirm.type === 'order' ? 'Order' : 'Product'}</h3>
              <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete {deleteConfirm.name}?</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg">Cancel</button>
                <button 
                  onClick={() => deleteConfirm.type === 'order' ? deleteOrder(deleteConfirm.id) : deleteProduct(deleteConfirm.id)} 
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
