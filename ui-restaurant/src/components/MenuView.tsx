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

interface MenuViewProps {
  apiUrl: string;
}

export default function MenuView({ apiUrl }: MenuViewProps) {
  const [menu, setMenu] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${apiUrl}/menu`);
      if (!response.ok) throw new Error('Failed to fetch menu');
      const data = await response.json();
      setMenu(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  if (loading) return <div className="loading">Loading menu...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="menu-view">
      <h2>Our Menu</h2>
      {menu.map(category => (
        <div key={category.id} className="category">
          <h3>{category.name}</h3>
          <div className="menu-items">
            {category.items.map(item => (
              <div key={item.id} className="menu-item">
                <div className="item-header">
                  <h4>{item.name}</h4>
                  <span className="price">{formatPrice(item.priceCents)}</span>
                </div>
                {item.modifierGroups && item.modifierGroups.length > 0 && (
                  <div className="modifiers">
                    {item.modifierGroups.map(group => (
                      <div key={group.id} className="modifier-group">
                        <p className="modifier-group-name">
                          {group.name} 
                          {group.required && <span className="required">*</span>}
                          {!group.required && ` (optional)`}
                          {group.max > 1 && ` - Choose up to ${group.max}`}
                        </p>
                        <ul className="modifier-options">
                          {group.options.map(option => (
                            <li key={option.id}>
                              {option.name}
                              {option.priceCents > 0 && (
                                <span className="option-price"> +{formatPrice(option.priceCents)}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}