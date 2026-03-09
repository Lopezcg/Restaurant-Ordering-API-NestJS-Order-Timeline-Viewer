import { useState, useEffect } from 'react';

interface Order {
  id: string;
  status: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
}

interface OrderItem {
  itemId: string;
  name: string;
  priceCents: number;
  modifierGroups?: any[];
}

interface OrderStatusProps {
  apiUrl: string;
  orderId: string;
}

export default function OrderStatus({ apiUrl, orderId }: OrderStatusProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 2000); // Poll every 2 seconds
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`${apiUrl}/orders/${orderId}`);
      if (!response.ok) throw new Error('Failed to fetch order');
      const data = await response.json();
      setOrder(data);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order');
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '#ff9800';
      case 'confirmed': return '#2196f3';
      case 'preparing': return '#9c27b0';
      case 'ready': return '#4caf50';
      default: return '#757575';
    }
  };

  const getStatusEmoji = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '⏳';
      case 'confirmed': return '✅';
      case 'preparing': return '👨‍🍳';
      case 'ready': return '🎉';
      default: return '📦';
    }
  };

  if (loading && !order) return <div className="loading">Loading order...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!order) return <div className="error">Order not found</div>;

  return (
    <div className="order-status">
      <div className="status-header">
        <h2>Order #{orderId.slice(0, 8)}</h2>
        <div 
          className="status-badge" 
          style={{ backgroundColor: getStatusColor(order.status) }}
        >
          {getStatusEmoji(order.status)} {order.status.toUpperCase()}
        </div>
      </div>

      <div className="order-details">
        <h3>Order Items</h3>
        <div className="order-items">
          {order.items.map((item, index) => (
            <div key={index} className="order-item">
              <div className="item-info">
                <strong>{item.name}</strong>
                <span className="item-price">{formatPrice(item.priceCents)}</span>
              </div>
              {item.modifierGroups && item.modifierGroups.length > 0 && (
                <ul className="item-modifiers">
                  {item.modifierGroups.map((group: any, i: number) => (
                    <li key={i}>
                      {group.name}: {group.selectedOptions.map((opt: any) => opt.name).join(', ')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="order-summary">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>{formatPrice(order.subtotalCents)}</span>
          </div>
          <div className="summary-row">
            <span>Tax:</span>
            <span>{formatPrice(order.taxCents)}</span>
          </div>
          <div className="summary-row total">
            <span><strong>Total:</strong></span>
            <span><strong>{formatPrice(order.totalCents)}</strong></span>
          </div>
        </div>

        <div className="order-meta">
          <p><small>Created: {new Date(order.createdAt).toLocaleString()}</small></p>
        </div>
      </div>
    </div>
  );
}