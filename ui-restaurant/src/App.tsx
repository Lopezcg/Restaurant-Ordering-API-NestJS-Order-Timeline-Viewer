import { useState, useEffect } from 'react'
import './App.css'
import MenuView from './components/MenuView'
import OrderBuilder from './components/OrderBuilder'
import OrderStatus from './components/OrderStatus'
import Timeline from './components/Timeline'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [currentView, setCurrentView] = useState<'menu' | 'order' | 'status'>('menu');
  const [orderId, setOrderId] = useState<string | null>(null);

  const handleOrderCreated = (id: string) => {
    setOrderId(id);
    setCurrentView('status');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🍽️ Restaurant Order System</h1>
        <nav className="nav-tabs">
          <button 
            className={currentView === 'menu' ? 'active' : ''}
            onClick={() => setCurrentView('menu')}
          >
            Menu
          </button>
          <button 
            className={currentView === 'order' ? 'active' : ''}
            onClick={() => setCurrentView('order')}
          >
            New Order
          </button>
          {orderId && (
            <button 
              className={currentView === 'status' ? 'active' : ''}
              onClick={() => setCurrentView('status')}
            >
              Order Status
            </button>
          )}
        </nav>
      </header>

      <main className="app-main">
        {currentView === 'menu' && <MenuView apiUrl={API_BASE_URL} />}
        {currentView === 'order' && (
          <OrderBuilder 
            apiUrl={API_BASE_URL} 
            onOrderCreated={handleOrderCreated}
          />
        )}
        {currentView === 'status' && orderId && (
          <div className="status-container">
            <OrderStatus apiUrl={API_BASE_URL} orderId={orderId} />
            <Timeline apiUrl={API_BASE_URL} orderId={orderId} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
