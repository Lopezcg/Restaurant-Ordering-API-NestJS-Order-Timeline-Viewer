export interface ModifierOption {
  id: string;
  name: string;
  priceCents: number;
}

export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  min: number;
  max: number;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  priceCents: number;
  modifierGroups: ModifierGroup[];
}

export interface Category {
  id: string;
  name: string;
  items: MenuItem[];
}
