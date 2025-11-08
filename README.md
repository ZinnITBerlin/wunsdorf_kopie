# Wünsdorf Green Living Apartments - Construction Portal

A modern construction progress tracking portal for the Wünsdorf Green Living Apartments project in Zossen, Germany.

## Features

- **Bilingual Support**: Full German and English language support
- **Buyer Dashboard**: View construction progress and apartment details
- **Admin Dashboard**: Upload and manage construction photos
- **Building Progress**: Track progress across 5 buildings (Houses 11-15)
- **Apartment Details**: View detailed progress for all 50 apartments
- **Real-time Updates**: Progress photos organized by building and room category

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage for construction photos
- **Icons**: Lucide React

## Project Structure

```
├── src/
│   ├── components/         # React components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── BuyerDashboard.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── BuildingProgress.tsx
│   │   └── ApartmentDetail.tsx
│   ├── contexts/          # React contexts
│   │   ├── LanguageContext.tsx
│   │   └── AuthContext.tsx
│   ├── lib/               # Utilities and configurations
│   │   ├── supabase.ts
│   │   └── database.types.ts
│   └── App.tsx
├── supabase/
│   └── migrations/        # Database migrations
└── public/                # Static assets
```

## Database Schema

### Tables
- **buildings**: 5 residential buildings
- **apartments**: 50 apartments across all buildings
- **photos**: Construction progress photos
- **room_categories**: Predefined room types
- **profiles**: User profiles and roles

### Row Level Security (RLS)
- Public access for viewing buildings, apartments, and photos
- Admin-only access for data modifications
- Secure authentication and authorization

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd construction-portal
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file with your Supabase credentials:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Project Information

**Location**: Martin-Luther-Straße / An den Birken, 15806 Zossen, Germany

**Description**: Wünsdorf is a hidden gem located directly at the gates of Berlin in the Teltow-Fläming district of Brandenburg. This residential development combines quiet and idyllic living with modern infrastructure and excellent transport connections to the nearby capital.

**Buildings**: 5 new multi-family houses (Houses 11-15)
**Total Apartments**: 50 units

## Features by Role

### Buyer View
- View assigned building and apartment
- Track construction progress with photos
- Access building-level and apartment-level updates
- View room-by-room progress

### Admin View
- Upload construction photos
- Organize photos by building, apartment, and room
- Manage user access
- View all apartments and buildings

## Languages

The portal supports two languages:
- **German (DE)**: Default language
- **English (EN)**: Full translation available

Switch languages using the globe icon in the header.

## License

This project is proprietary and confidential.

## Contact

For more information about the Wünsdorf Green Living Apartments project, please contact the development team.
