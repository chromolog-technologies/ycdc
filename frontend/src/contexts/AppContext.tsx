import { createContext, useContext, type ReactNode } from 'react';
import type { AppContextValue } from '../types';

const appContextValue: AppContextValue = {
  brandName: 'YCDC',
  fullName: 'Yogiraj Centre for Dermatology & Cosmetology',
  phone: '+918884254545',
  whatsapp: '+918884254545',
  email: 'care.ycdcblr@gmail.com',
  workingHours: 'Mon - Sat: 9:00 AM - 7:00 PM (Sunday: Open till 2:00 PM)',
  branches: [
    {
      id: 'trivandrum',
      name: 'Pattom, Trivandrum',
      city: 'Trivandrum',
      address: 'Opp. Vydyuthi Bhavan, Pattom, Thiruvananthapuram, Kerala - 695004',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Yogiraj+Centre+for+Dermatology+Cosmetology+Pattom+Thiruvananthapuram'
    },
    {
      id: 'bangalore',
      name: 'Whitefield, Bangalore',
      city: 'Bangalore',
      address: '2nd Floor, ACE Odyssey, Doddanekkundi Industrial Area, Graphite India Main Road, Mahadevapura, Bengaluru, Karnataka - 560048',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=YCDC+ACE+Odyssey+Graphite+India+Main+Road+Mahadevapura+Bengaluru+560048'
    }
  ],
  socialLinks: {
    instagram: 'https://www.instagram.com/ycdc_india/',
    drNiranjanaInstagram: 'https://www.instagram.com/drniranjanaraj/',
    youtube: 'https://www.youtube.com/@YCDC_INDIA'
  }
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <AppContext.Provider value={appContextValue}>
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }

  return context;
}
