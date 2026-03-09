import { useState, useEffect } from 'react';

interface MenuItem {
  id: string;
  name: string;
  priceCents: number;
  modifierGroups?: ModifierGroup[];
}

interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  min: number;
  max: number;
  options: ModifierOption[];
}

interface ModifierOption {
  id: string;
  name: string;
  priceCents: number;
}

interface Category {
  id: string;
  name: string;
  items: MenuItem[];
}

interface SelectedModifier {
  groupId: string;
  selectedOptions: { optionId: string }[];
}

interface OrderItem {
  itemId: string;
  modifierGroups: SelectedModifier[];
}

interface OrderBuilderProps {
  apiUrl: string;
  onOrderCreated: (orderId: string) => void;
}

export default function OrderBuilder({ apiUrl, onOrderCreated }: OrderBuilderProps) {
  const [menu, setMenu] = useState<Category[]>([]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<Map<string, Set<string>>>(new Map());
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await fetch(`${apiUrl}/menu`);
      if (!response.ok) throw new Error('Failed to fetch menu');
      const data = await response.json();
      setMenu(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load menu');
    }
  };

  const selectItem = (item: MenuItem) => {
    setSelectedItem(item);
    setSelectedModifiers(new Map());
    setError(null);
  };

  const toggleModifier = (groupId: string, optionId: string, maxSelections: number) => {
    setSelectedModifiers(prev => {
      const newMap = new Map(prev);
      const current = new Set(newMap.get(groupId) || new Set<string>());
      
      if (current.has(optionId)) {
        current.delete(optionId);
      } else {
        if (maxSelections === 1) {
          current.clear();
          current.add(optionId);
        } else if (current.size < maxSelections) {
          current.add(optionId);
        }
      }
      
      newMap.set(groupId, current);
      return newMap;
    });
  };

  const addToCart = () => {
    if (!selectedItem) return;

    // Validate required modifiers
    for (const group of selectedItem.modifierGroups || []) {
      const selected = selectedModifiers.get(group.id);
      if (group.required && (!selected || selected.size < group.min)) {
        setError(`Please select ${group.name}`);
        return;
      }
    }

    const orderItem: OrderItem = {
      itemId: selectedItem.id,
      modifierGroups: Array.from(selectedModifiers.entries()).map(([groupId, options]) => ({
        groupId,
        selectedOptions: Array.from(options).map(optionId => ({ optionId }))
      })).filter(g => g.selectedOptions.length > 0)
    };

    setCart([...cart, orderItem]);
    setSelectedItem(null);
    setSelectedModifiers(new Map());
    setError(null);
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      setError('Cart is empty');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${apiUrl}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': `ui-${Date.now()}-${Math.random()}`
        },
        body: JSON.stringify({ items: cart })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create order');
      }

      const data = await response.json();
      onOrderCreated(data.orderId);
      setCart([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  const getItemName = (itemId: string): string => {
    for (const category of menu) {
      const item = category.items.find(i => i.id === itemId);
      if (item) return item.name;
    }
    return itemId;
  };

  return (
    <div className="order-builder">
      <h2>Create New Order</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="builder-container">
        <div className="item-selector">
          <h3>Select Items</h3>
          {menu.map(category => (
            <div key={category.id} className="category-section">
              <h4>{category.name}</h4>
              {category.items.map(item => (
                <button
                  key={item.id}
                  className={`item-button ${selectedItem?.id === item.id ? 'selected' : ''}`}
                  onClick={() => selectItem(item)}
                >
                  {item.name} - {formatPrice(item.priceCents)}
                </button>
              ))}
            </div>
          ))}
        </div>

        {selectedItem && (
          <div className="modifier-selector">
            <h3>Customize: {selectedItem.name}</h3>
            {selectedItem.modifierGroups?.map(group => (
              <div key={group.id} className="modifier-group-section">
                <h4>
                  {group.name}
                  {group.required && <span className="required"> *</span>}
                  {group.max > 1 && <span className="hint"> (Choose up to {group.max})</span>}
                </h4>
                <div className="modifier-options">
                  {group.options.map(option => {
                    const isSelected = selectedModifiers.get(group.id)?.has(option.id);
                    return (
                      <button
                        key={option.id}
                        className={`modifier-option ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleModifier(group.id, option.id, group.max)}
                      >
                        <span>{option.name}</span>
                        {option.priceCents > 0 && (
                          <span className="option-price"> +{formatPrice(option.priceCents)}</span>
                        )}
                        {isSelected && <span className="checkmark"> ✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <button className="add-to-cart-btn" onClick={addToCart}>
              Add to Cart
            </button>
          </div>
        )}

        <div className="cart">
          <h3>Cart ({cart.length})</h3>
          {cart.length === 0 ? (
            <p className="empty-cart">No items in cart</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item, index) => (
                  <div key={index} className="cart-item">
                    <strong>{getItemName(item.itemId)}</strong>
                    {item.modifierGroups.length > 0 && (
                      <ul className="cart-modifiers">
                        {item.modifierGroups.map((group, i) => (
                          <li key={i}>
                            {group.selectedOptions.map(opt => opt.optionId).join(', ')}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
              <button 
                className="place-order-btn" 
                onClick={placeOrder}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}