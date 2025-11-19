import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, Search, Filter, Heart, Star } from 'lucide-react';

// API Base URL
const API_URL = 'http://localhost:8080/api';

// Main App Component
export default function ClothesShop() {
  const [page, setPage] = useState('home');
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setUser({ token });
    }
    fetchProducts();
  }, []);

  const fetchProducts = async (filters = {}) => {
    try {
      const queryParams = new URLSearchParams();
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.gender) queryParams.append('gender', filters.gender);
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
      if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);

      const response = await fetch(`${API_URL}/products/search?${queryParams}`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const addToCart = (product, size) => {
    setCart([...cart, { ...product, size, cartId: Date.now() }]);
  };

  const removeFromCart = (cartId) => {
    setCart(cart.filter(item => item.cartId !== cartId));
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setPage('home');
  };

  return (
      <div className="min-h-screen bg-gray-50">
        <Header user={user} cart={cart} setPage={setPage} logout={logout} />

        <main className="max-w-7xl mx-auto px-4 py-8">
          {page === 'home' && <HomePage products={products} setSelectedProduct={setSelectedProduct} setPage={setPage} fetchProducts={fetchProducts} />}
          {page === 'product' && <ProductPage product={selectedProduct} addToCart={addToCart} setPage={setPage} />}
          {page === 'cart' && <CartPage cart={cart} removeFromCart={removeFromCart} setPage={setPage} user={user} />}
          {page === 'login' && <LoginPage setUser={setUser} setPage={setPage} />}
          {page === 'register' && <RegisterPage setPage={setPage} />}
          {page === 'checkout' && <CheckoutPage cart={cart} setCart={setCart} setPage={setPage} />}
        </main>
      </div>
  );
}

// Header Component
function Header({ user, cart, setPage, logout }) {
  return (
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold text-gray-900 cursor-pointer" onClick={() => setPage('home')}>
                dshop
              </h1>
              <nav className="hidden md:flex space-x-6">
                <button onClick={() => setPage('home')} className="text-gray-700 hover:text-gray-900">Shop</button>
                <button className="text-gray-700 hover:text-gray-900">Men</button>
                <button className="text-gray-700 hover:text-gray-900">Women</button>
                <button className="text-gray-700 hover:text-gray-900">Sale</button>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              {user ? (
                  <>
                    <button onClick={logout} className="text-gray-700 hover:text-gray-900">Logout</button>
                    <button onClick={() => setPage('cart')} className="relative p-2 text-gray-700 hover:text-gray-900">
                      <ShoppingCart size={24} />
                      {cart.length > 0 && (
                          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                      )}
                    </button>
                  </>
              ) : (
                  <>
                    <button onClick={() => setPage('login')} className="text-gray-700 hover:text-gray-900">Login</button>
                    <button onClick={() => setPage('register')} className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800">
                      Sign Up
                    </button>
                  </>
              )}
            </div>
          </div>
        </div>
      </header>
  );
}

// Home Page with Products
function HomePage({ products, setSelectedProduct, setPage, fetchProducts }) {
  const [filters, setFilters] = useState({ search: '', category: '', gender: '', minPrice: '', maxPrice: '' });
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    fetchProducts(filters);
  };

  const viewProduct = (product) => {
    setSelectedProduct(product);
    setPage('product');
  };

  return (
      <div>
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-12 mb-8 text-white">
          <h2 className="text-4xl font-bold mb-4">New Collection 2025</h2>
          <p className="text-xl mb-6">Discover the latest trends in fashion</p>
          <button className="bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100">
            Shop Now
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Search products..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              <Filter size={20} />
              Filters
            </button>

            <button onClick={handleSearch} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Search
            </button>
          </div>

          {showFilters && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <select
                    className="border border-gray-300 rounded-lg px-4 py-2"
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">All Categories</option>
                  <option value="SHIRTS">Shirts</option>
                  <option value="PANTS">Pants</option>
                  <option value="DRESSES">Dresses</option>
                  <option value="JACKETS">Jackets</option>
                  <option value="SHOES">Shoes</option>
                  <option value="ACCESSORIES">Accessories</option>
                </select>

                <select
                    className="border border-gray-300 rounded-lg px-4 py-2"
                    value={filters.gender}
                    onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                >
                  <option value="">All Genders</option>
                  <option value="MEN">Men</option>
                  <option value="WOMEN">Women</option>
                  <option value="UNISEX">Unisex</option>
                </select>

                <input
                    type="number"
                    placeholder="Min Price"
                    className="border border-gray-300 rounded-lg px-4 py-2"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                />

                <input
                    type="number"
                    placeholder="Max Price"
                    className="border border-gray-300 rounded-lg px-4 py-2"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                />
              </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
              <div key={product.id} className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer" onClick={() => viewProduct(product)}>
                <div className="relative">
                  <div className="h-64 bg-gray-200 rounded-t-lg flex items-center justify-center">
                    <span className="text-gray-400 text-sm">Product Image</span>
                  </div>
                  <button className="absolute top-2 right-2 p-2 bg-white rounded-full shadow hover:bg-gray-50">
                    <Heart size={20} />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{product.brand}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">${product.price}</span>
                    <div className="flex items-center gap-1">
                      <Star size={16} className="fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600">4.5</span>
                    </div>
                  </div>
                </div>
              </div>
          ))}
        </div>

        {products.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">No products found. Try adjusting your filters.</p>
            </div>
        )}
      </div>
  );
}

// Product Detail Page
function ProductPage({ product, addToCart, setPage }) {
  const [selectedSize, setSelectedSize] = useState('');

  if (!product) return null;

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    addToCart(product, selectedSize);
    alert('Added to cart!');
  };

  return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <button onClick={() => setPage('home')} className="text-blue-600 hover:underline mb-4">
          ← Back to products
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="h-96 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-gray-400">Product Image</span>
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-4">{product.brand}</p>

            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                    <Star key={i} size={20} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-gray-600">(124 reviews)</span>
            </div>

            <div className="text-3xl font-bold text-gray-900 mb-6">${product.price}</div>

            <p className="text-gray-700 mb-6">{product.description}</p>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Size</label>
              <div className="flex gap-2">
                {['XS', 'S', 'M', 'L', 'XL'].map(size => (
                    <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 border rounded-lg ${
                            selectedSize === size
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'border-gray-300 hover:border-gray-900'
                        }`}
                    >
                      {size}
                    </button>
                ))}
              </div>
            </div>

            <button
                onClick={handleAddToCart}
                className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 font-semibold"
            >
              Add to Cart
            </button>

            <div className="mt-6 space-y-2 text-sm text-gray-600">
              <p>• Free shipping on orders over $100</p>
              <p>• 30-day return policy</p>
              <p>• Secure payment</p>
            </div>
          </div>
        </div>
      </div>
  );
}

// Cart Page
function CartPage({ cart, removeFromCart, setPage, user }) {
  const total = cart.reduce((sum, item) => sum + parseFloat(item.price), 0);

  const handleCheckout = () => {
    if (!user) {
      alert('Please login to checkout');
      setPage('login');
      return;
    }
    setPage('checkout');
  };

  return (
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-6">Shopping Cart</h2>

        {cart.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <ShoppingCart size={64} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">Your cart is empty</p>
              <button onClick={() => setPage('home')} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                Continue Shopping
              </button>
            </div>
        ) : (
            <>
              <div className="bg-white rounded-lg shadow mb-6">
                {cart.map(item => (
                    <div key={item.cartId} className="flex items-center gap-4 p-4 border-b last:border-b-0">
                      <div className="w-24 h-24 bg-gray-200 rounded flex-shrink-0"></div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-sm text-gray-600">Size: {item.size}</p>
                        <p className="text-sm text-gray-600">Brand: {item.brand}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">${item.price}</p>
                        <button
                            onClick={() => removeFromCart(item.cartId)}
                            className="text-red-600 hover:text-red-700 text-sm mt-2"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                ))}
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between mb-4">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-4">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold">Free</span>
                </div>
                <div className="border-t pt-4 flex justify-between mb-6">
                  <span className="text-lg font-bold">Total</span>
                  <span className="text-lg font-bold">${total.toFixed(2)}</span>
                </div>
                <button
                    onClick={handleCheckout}
                    className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 font-semibold"
                >
                  Proceed to Checkout
                </button>
              </div>
            </>
        )}
      </div>
  );
}

// Login Page
function LoginPage({ setUser, setPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        setUser({ token: data.token });
        setPage('home');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    }
  };

  return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>

          {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                  type="email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                  type="password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
              />
            </div>

            <button
                type="submit"
                className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 font-semibold mb-4"
            >
              Login
            </button>
          </form>

          <p className="text-center text-gray-600">
            Don't have an account?{' '}
            <button onClick={() => setPage('register')} className="text-blue-600 hover:underline">
              Register
            </button>
          </p>
        </div>
      </div>
  );
}

// Register Page
// Обновленная страница регистрации с вводом кода
function RegisterPage({ setPage }) {
  const [step, setStep] = useState(1); // Шаг 1: регистрация, Шаг 2: верификация
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: ''
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setError('');
        setStep(2); // Переходим к вводу кода
      } else {
        setError(data.message || 'Ошибка регистрации');
      }
    } catch (error) {
      setError('Ошибка сети. Попробуйте снова.');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          code: verificationCode
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setError('');
        setTimeout(() => setPage('login'), 2000);
      } else {
        setError(data.message || 'Неверный код');
      }
    } catch (error) {
      setError('Ошибка сети. Попробуйте снова.');
    }
  };

  const handleResendCode = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/resend-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setError('');
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Ошибка сети. Попробуйте снова.');
    }
  };

  return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6 text-center">
            {step === 1 ? 'Создать аккаунт' : 'Подтверждение Email'}
          </h2>

          {message && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                {message}
              </div>
          )}

          {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
          )}

          {step === 1 ? (
              <form onSubmit={handleRegister}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Имя</label>
                  <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Фамилия</label>
                  <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email (Gmail)</label>
                  <input
                      type="email"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Пароль</label>
                  <input
                      type="password"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Подтвердите пароль</label>
                  <input
                      type="password"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                  />
                </div>

                <button
                    type="submit"
                    className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 font-semibold mb-4"
                >
                  Зарегистрироваться
                </button>
              </form>
          ) : (
              <form onSubmit={handleVerify}>
                <p className="text-gray-600 mb-4">
                  Мы отправили 6-значный код на <strong>{formData.email}</strong>
                </p>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Код верификации</label>
                  <input
                      type="text"
                      maxLength="6"
                      placeholder="000000"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-center text-2xl tracking-widest focus:ring-2 focus:ring-blue-500"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                      required
                  />
                </div>

                <button
                    type="submit"
                    className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 font-semibold mb-4"
                >
                  Подтвердить
                </button>

                <button
                    type="button"
                    onClick={handleResendCode}
                    className="w-full text-blue-600 hover:underline text-sm"
                >
                  Отправить код повторно
                </button>
              </form>
          )}

          <p className="text-center text-gray-600 mt-4">
            Уже есть аккаунт?{' '}
            <button onClick={() => setPage('login')} className="text-blue-600 hover:underline">
              Войти
            </button>
          </p>
        </div>
      </div>
  );
}

// Checkout Page
function CheckoutPage({ cart, setCart, setPage }) {
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    address: '',
    city: '',
    zip: '',
    country: ''
  });
  const [processing, setProcessing] = useState(false);

  const total = cart.reduce((sum, item) => sum + parseFloat(item.price), 0);

  const handlePayment = async (e) => {
    e.preventDefault();
    setProcessing(true);

    setTimeout(() => {
      alert('Payment Successful! Order placed.');
      setCart([]);
      setPage('home');
      setProcessing(false);
    }, 2000);
  };

  return (
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-6">Checkout</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <form onSubmit={handlePayment} className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold mb-4">Payment Information</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    value={formData.cardNumber}
                    onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                    required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                <input
                    type="text"
                    placeholder="John Doe"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    value={formData.cardName}
                    onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
                    required
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                  <input
                      type="text"
                      placeholder="MM/YY"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                  <input
                      type="text"
                      placeholder="123"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      value={formData.cvv}
                      onChange={(e) => setFormData({ ...formData, cvv: e.target.value })}
                      required
                  />
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-4 mt-6">Shipping Address</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code</label>
                  <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      value={formData.zip}
                      onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                      required
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    required
                />
              </div>

              <button
                  type="submit"
                  disabled={processing}
                  className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 font-semibold disabled:bg-gray-400"
              >
                {processing ? 'Processing...' : 'Complete Purchase'}
              </button>
            </form>
          </div>

          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="text-xl font-semibold mb-4">Order Summary</h3>

              <div className="space-y-3 mb-4">
                {cart.map(item => (
                    <div key={item.cartId} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.name} (Size: {item.size})</span>
                      <span className="font-semibold">${item.price}</span>
                    </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-semibold">${(total * 0.1).toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="text-lg font-bold">Total</span>
                  <span className="text-lg font-bold">${(total * 1.1).toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800 font-semibold mb-2">Secure Payment</p>
                <p className="text-xs text-blue-600">Your payment information is encrypted and secure.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}