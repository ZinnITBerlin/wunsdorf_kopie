import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'de';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  formatNumber: (num: number | string) => string;
  formatFloor: (floor: string | number) => string;
  getBuildingName: (name: string) => string;
  getBuildingCardDescription: (description: string) => string;
  getBuildingDetailDescription: () => string;
}

const translations = {
  en: {
    // Header
    'header.buyer': 'Buyer',
    'header.admin': 'Admin',
    'header.viewer': 'Viewer',

    // Footer
    'footer.contact': 'CONTACT US',

    // Login Page
    'login.title': 'Construction Portal',
    'login.subtitle': 'Track your apartment progress',
    'login.emailLabel': 'Email Address',
    'login.emailPlaceholder': 'your.email@example.com',
    'login.passwordLabel': 'Password',
    'login.passwordPlaceholder': 'Enter your password',
    'login.signIn': 'Sign In',
    'login.signingIn': 'Signing in...',
    'login.invalidCredentials': 'Invalid email or password',
    'login.poweredBy': 'Powered by',

    // Buyer Dashboard
    'buyer.welcome': 'Welcome to Your Portal',
    'buyer.subtitle': 'Track the construction progress of your new home in real-time',
    'buyer.viewProgress': 'View Construction Progress',
    'buyer.viewApartment': 'View Your Apartment',
    'buyer.propertyDetails': 'Property Details',
    'buyer.building': 'Building',
    'buyer.apartment': 'Apartment',
    'buyer.floor': 'Floor',
    'buyer.bedrooms': 'Bedrooms',
    'buyer.rooms': 'Rooms',
    'buyer.area': 'Area',
    'buyer.projectTitle': 'Project Zossen/ Wünsdorf: New Construction Houses 11 – 15',
    'buyer.projectAddress': 'Martin-Luther-Straße/ An den Birken in 15806 Zossen',
    'buyer.projectDesc1': 'Directly at the gates of Berlin in the Teltow-Fläming district of Brandenburg lies an idyllic and residential hidden gem: Wünsdorf. This part of the city of Zossen combines quiet and idyllic living with modern infrastructure and good transport connections to the nearby capital.',
    'buyer.projectDesc2': 'The people living here enjoy a high quality of life in a natural atmosphere. Framed by lakes and wildly romantic pine forests, Wünsdorf offers what many people can only dream of: a retreat full of serenity and relaxation.',
    'buyer.projectDesc3': 'With every breath you feel the harmony between the nearby city and untouched nature. As an ideal retreat for freedom-loving people whose well-being is the top priority, Wünsdorf offers enormous potential for a residential investment.',
    'buyer.projectDesc4': 'This also applies to the 5 new multi-family houses, whose provisional designation is "Houses 11-15".',
    'buyer.noApartments': 'No Apartments Available',
    'buyer.noApartmentsDesc': 'No apartments have been added to the system yet.',
    'buyer.projectViewAlt': 'Project View',
    'buyer.selectBuilding': 'Select a Building',
    'buyer.selectBuildingDesc': 'Choose a building to view its apartments',
    'buyer.viewApartments': 'View Apartments',
    'buyer.selectApartmentDesc': 'Choose an apartment to view its details',
    'buyer.backToBuildings': 'Back to Buildings',
    'buyer.viewDetails': 'View Details',

    // Admin Dashboard
    'admin.title': 'Admin Dashboard',
    'admin.subtitle': 'Manage construction photos and user access',
    'admin.uploadPhotos': 'Upload Photos',
    'admin.managePhotos': 'Manage Photos',
    'admin.users': 'Users',
    'admin.uploadTitle': 'Upload Construction Photos',
    'admin.uploadType': 'Upload Type',
    'admin.buildingProgress': 'Building Progress',
    'admin.apartmentRoom': 'Apartment Room',
    'admin.selectBuilding': 'Select a building',
    'admin.selectApartment': 'Select an apartment',
    'admin.selectRoom': 'Select a room',
    'admin.caption': 'Caption (Optional)',
    'admin.captionPlaceholder': 'Add a description for these photos...',
    'admin.photos': 'Photos',
    'admin.uploading': 'Uploading...',
    'admin.uploadButton': 'Upload Photos',
    'admin.deleteConfirm': 'Are you sure you want to delete this photo?',
    'admin.deleteSuccess': 'Photo deleted successfully',
    'admin.deleteError': 'Error deleting photo',
    'admin.uploadSuccess': 'Successfully uploaded',
    'admin.uploadError': 'Error uploading photos. Please try again.',
    'admin.selectFile': 'Please select at least one photo',
    'admin.noPhotos': 'No photos uploaded yet.',
    'admin.delete': 'Delete',
    'admin.name': 'Name',
    'admin.email': 'Email',
    'admin.role': 'Role',
    'admin.created': 'Created',
    'admin.addUser': 'Add User',
    'admin.createNewUser': 'Create New User',
    'admin.fullName': 'Full Name',
    'admin.password': 'Password',
    'admin.selectBuildingFirst': 'Select a building first...',
    'admin.assignApartments': 'Assign Apartments',
    'admin.creating': 'Creating...',
    'admin.createUser': 'Create User',
    'admin.buyer': 'Buyer',
    'admin.viewer': 'Viewer',
    'admin.adminRole': 'Admin',
    'admin.apartmentsColumn': 'Apartments',
    'admin.editUser': 'Edit User',
    'admin.updating': 'Updating...',
    'admin.updateUser': 'Update User',
    'admin.actions': 'Actions',
    'admin.editUserTitle': 'Edit user',
    'admin.deleteUserTitle': 'Delete user',
    'admin.userCreatedSuccess': 'User created successfully!',
    'admin.userCreatedError': 'Failed to create user',
    'admin.userUpdatedSuccess': 'User updated successfully!',
    'admin.userUpdatedError': 'Failed to update user',
    'admin.deleteUserConfirm': 'Are you sure you want to delete user',
    'admin.deleteUserConfirmSuffix': 'This action cannot be undone.',
    'admin.userDeletedSuccess': 'User deleted successfully!',
    'admin.userDeletedError': 'Failed to delete user',
    'admin.statusUpdateError': 'Failed to update apartment status',

    // Validation
    'validation.invalidEmail': 'Please enter a valid email address',
    'validation.passwordMinLength': 'At least 8 characters',
    'validation.passwordUppercase': 'At least one uppercase letter',
    'validation.passwordLowercase': 'At least one lowercase letter',
    'validation.passwordNumber': 'At least one number',
    'validation.passwordSpecialChar': 'At least one special character (!@#$%^&*...)',
    'validation.passwordRequirements': 'Password requirements:',
    'validation.passwordStrengthWeak': 'Weak',
    'validation.passwordStrengthMedium': 'Medium',
    'validation.passwordStrengthStrong': 'Strong',
    'validation.passwordStrength': 'Password strength:',

    // Viewer Dashboard
    'viewer.title': 'Viewer Dashboard',
    'viewer.subtitle': 'View all project data and progress',
    'viewer.buildings': 'Buildings',
    'viewer.apartments': 'Apartments',
    'viewer.users': 'Users',
    'viewer.buildingsPhotos': 'Buildings & Photos',
    'viewer.number': 'WE No.',
    'viewer.floor': 'Floor',
    'viewer.rooms': 'Rooms',
    'viewer.area': 'Area',
    'viewer.status': 'Status',
    'viewer.available': 'available',
    'viewer.sold': 'sold',
    'viewer.reserved': 'reserved',
    'viewer.noPhotos': 'No photos yet',
    'viewer.name': 'Name',
    'viewer.email': 'Email',
    'viewer.role': 'Role',
    'viewer.created': 'Created',

    // Building Progress
    'building.title': 'Construction Progress',
    'building.overview': 'Building Overview',
    'building.gallery': 'Photo Gallery',
    'building.noPhotos': 'No construction photos available yet',
    'building.backToDashboard': 'Back to Dashboard',
    'building.apartments': 'Apartments',
    'building.viewAlt': 'Building View',
    'building.progressAlt': 'Construction progress',

    // Apartment Detail
    'apartment.title': 'Your Apartment',
    'apartment.details': 'Apartment Details',
    'apartment.number': 'Number',
    'apartment.overview': 'Overview',
    'apartment.rooms': 'Room Progress',
    'apartment.noRooms': 'No room photos available yet',
    'apartment.backToBuilding': 'Back to Building Progress',
    'apartment.viewAlt': 'Apartment View',
    'apartment.progressAlt': 'Construction progress',
    'apartment.disclaimer': 'The floor plan is a symbolic, not-to-scale illustration provided solely to give a general impression of the property. It may differ from the current planning status. The shown furnishings are not included in the offer. Stated areas may vary from the actual conditions. The notarial purchase contract is exclusively binding. Subject to errors, modifications, and prior sale.',
  },
  de: {
    // Header
    'header.buyer': 'Käufer',
    'header.admin': 'Admin',
    'header.viewer': 'Besucher',

    // Footer
    'footer.contact': 'KONTAKTIEREN SIE UNS',

    // Login Page
    'login.title': 'Bauportal',
    'login.subtitle': 'Verfolgen Sie den Fortschritt Ihrer Wohnung',
    'login.emailLabel': 'E-Mail-Adresse',
    'login.emailPlaceholder': 'ihre.email@beispiel.de',
    'login.passwordLabel': 'Passwort',
    'login.passwordPlaceholder': 'Geben Sie Ihr Passwort ein',
    'login.signIn': 'Anmelden',
    'login.signingIn': 'Anmelden...',
    'login.invalidCredentials': 'Ungültige E-Mail oder Passwort',
    'login.poweredBy': 'Bereitgestellt von',

    // Buyer Dashboard
    'buyer.welcome': 'Willkommen in Ihrem Portal',
    'buyer.subtitle': 'Verfolgen Sie den Baufortschritt Ihres neuen Zuhauses in Echtzeit',
    'buyer.viewProgress': 'Baufortschritt ansehen',
    'buyer.viewApartment': 'Ihre Wohnung ansehen',
    'buyer.propertyDetails': 'Immobiliendetails',
    'buyer.building': 'Gebäude',
    'buyer.apartment': 'Wohnung',
    'buyer.floor': 'Etage',
    'buyer.bedrooms': 'Schlafzimmer',
    'buyer.rooms': 'Zimmer',
    'buyer.area': 'Wohnfläche',
    'buyer.projectTitle': 'Projekt Zossen/ Wünsdorf: Neubau Häuser 11 – 15',
    'buyer.projectAddress': 'Martin-Luther-Straße/ An den Birken in 15806 Zossen',
    'buyer.projectDesc1': 'Direkt vor den Toren Berlins im Landkreis Teltow-Fläming Brandenburg liegt idyllisch und wohnlich ein unentdecktes Juwel: Wünsdorf. Dieser Ortsteil der Stadt Zossen verbindet ruhiges und idyllisches Wohnen mit moderner Infrastruktur und guter Verkehrsanbindung an die nahe Hauptstadt.',
    'buyer.projectDesc2': 'Die hier lebenden Menschen erfreuen sich an einer hohen Lebensqualität in naturnaher Atmosphäre. Eingerahmt von Seen und wildromantischem Kiefernwald ermöglicht Wünsdorf, wovon viele Menschen lediglich zu träumen vermögen: einen Rückzugsort voller Gelassenheit und Erholung.',
    'buyer.projectDesc3': 'Mit jedem Atemzug spüren Sie die Harmonie zwischen nahe gelegener Stadt und unbelasteter Natur. Als idealer Rückzugsort für freiheitsliebende Menschen, deren Wohlbefinden oberste Priorität hat, bietet Wünsdorf enormes Potential für ein Wohninvestment.',
    'buyer.projectDesc4': 'So auch für die 5 Neubau-Mehrfamilienhäuser, deren vorläufige Bezeichnung „Häuser 11-15" lautet.',
    'buyer.noApartments': 'Keine Wohnungen verfügbar',
    'buyer.noApartmentsDesc': 'Es wurden noch keine Wohnungen zum System hinzugefügt.',
    'buyer.projectViewAlt': 'Projektansicht',
    'buyer.selectBuilding': 'Wählen Sie ein Gebäude',
    'buyer.selectBuildingDesc': 'Wählen Sie ein Gebäude, um die Wohnungen anzuzeigen',
    'buyer.viewApartments': 'Wohnungen ansehen',
    'buyer.selectApartmentDesc': 'Wählen Sie eine Wohnung, um deren Details anzuzeigen',
    'buyer.backToBuildings': 'Zurück zu den Gebäuden',
    'buyer.viewDetails': 'Details ansehen',

    // Admin Dashboard
    'admin.title': 'Admin Dashboard',
    'admin.subtitle': 'Verwalten Sie Baufotos und Benutzerzugriff',
    'admin.uploadPhotos': 'Fotos hochladen',
    'admin.managePhotos': 'Fotos verwalten',
    'admin.users': 'Benutzer',
    'admin.uploadTitle': 'Baufotos hochladen',
    'admin.uploadType': 'Upload-Typ',
    'admin.buildingProgress': 'Gebäudefortschritt',
    'admin.apartmentRoom': 'Wohnungsraum',
    'admin.selectBuilding': 'Wählen Sie ein Gebäude',
    'admin.selectApartment': 'Wählen Sie eine Wohnung',
    'admin.selectRoom': 'Wählen Sie einen Raum',
    'admin.caption': 'Beschriftung (Optional)',
    'admin.captionPlaceholder': 'Fügen Sie eine Beschreibung für diese Fotos hinzu...',
    'admin.photos': 'Fotos',
    'admin.uploading': 'Hochladen...',
    'admin.uploadButton': 'Fotos hochladen',
    'admin.deleteConfirm': 'Möchten Sie dieses Foto wirklich löschen?',
    'admin.deleteSuccess': 'Foto erfolgreich gelöscht',
    'admin.deleteError': 'Fehler beim Löschen des Fotos',
    'admin.uploadSuccess': 'Erfolgreich hochgeladen',
    'admin.uploadError': 'Fehler beim Hochladen der Fotos. Bitte versuchen Sie es erneut.',
    'admin.selectFile': 'Bitte wählen Sie mindestens ein Foto aus',
    'admin.noPhotos': 'Noch keine Fotos hochgeladen.',
    'admin.delete': 'Löschen',
    'admin.name': 'Name',
    'admin.email': 'E-Mail',
    'admin.role': 'Rolle',
    'admin.created': 'Erstellt',
    'admin.addUser': 'Benutzer hinzufügen',
    'admin.createNewUser': 'Neuen Benutzer erstellen',
    'admin.fullName': 'Vollständiger Name',
    'admin.password': 'Passwort',
    'admin.selectBuildingFirst': 'Wählen Sie zuerst ein Gebäude...',
    'admin.assignApartments': 'Wohnungen zuweisen',
    'admin.creating': 'Erstellen...',
    'admin.createUser': 'Benutzer erstellen',
    'admin.apartmentsColumn': 'Wohnungen',
    'admin.buyer': 'Käufer',
    'admin.viewer': 'Besucher',
    'admin.adminRole': 'Admin',
    'admin.editUser': 'Benutzer bearbeiten',
    'admin.updating': 'Aktualisieren...',
    'admin.updateUser': 'Benutzer aktualisieren',
    'admin.actions': 'Aktionen',
    'admin.editUserTitle': 'Benutzer bearbeiten',
    'admin.deleteUserTitle': 'Benutzer löschen',
    'admin.userCreatedSuccess': 'Benutzer erfolgreich erstellt!',
    'admin.userCreatedError': 'Fehler beim Erstellen des Benutzers',
    'admin.userUpdatedSuccess': 'Benutzer erfolgreich aktualisiert!',
    'admin.userUpdatedError': 'Fehler beim Aktualisieren des Benutzers',
    'admin.deleteUserConfirm': 'Möchten Sie den Benutzer wirklich löschen',
    'admin.deleteUserConfirmSuffix': 'Diese Aktion kann nicht rückgängig gemacht werden.',
    'admin.userDeletedSuccess': 'Benutzer erfolgreich gelöscht!',
    'admin.userDeletedError': 'Fehler beim Löschen des Benutzers',
    'admin.statusUpdateError': 'Fehler beim Aktualisieren des Wohnungsstatus',

    // Validation
    'validation.invalidEmail': 'Bitte geben Sie eine gültige E-Mail-Adresse ein',
    'validation.passwordMinLength': 'Mindestens 8 Zeichen',
    'validation.passwordUppercase': 'Mindestens ein Großbuchstabe',
    'validation.passwordLowercase': 'Mindestens ein Kleinbuchstabe',
    'validation.passwordNumber': 'Mindestens eine Zahl',
    'validation.passwordSpecialChar': 'Mindestens ein Sonderzeichen (!@#$%^&*...)',
    'validation.passwordRequirements': 'Passwort-Anforderungen:',
    'validation.passwordStrengthWeak': 'Schwach',
    'validation.passwordStrengthMedium': 'Mittel',
    'validation.passwordStrengthStrong': 'Stark',
    'validation.passwordStrength': 'Passwortstärke:',

    // Viewer Dashboard
    'viewer.title': 'Besucher Dashboard',
    'viewer.subtitle': 'Ansicht aller Projektdaten und Fortschritt',
    'viewer.buildings': 'Gebäude',
    'viewer.apartments': 'Wohnungen',
    'viewer.users': 'Benutzer',
    'viewer.buildingsPhotos': 'Gebäude & Fotos',
    'viewer.apartmentsTab': 'Wohnungen',
    'viewer.usersTab': 'Benutzer',
    'viewer.number': 'WE-Nr',
    'viewer.floor': 'Etage',
    'viewer.rooms': 'Zimmer',
    'viewer.area': 'Wohnfläche',
    'viewer.status': 'Status',
    'viewer.available': 'verfügbar',
    'viewer.sold': 'verkauft',
    'viewer.reserved': 'reserviert',
    'viewer.noPhotos': 'Noch keine Fotos',
    'viewer.name': 'Name',
    'viewer.email': 'E-Mail',
    'viewer.role': 'Rolle',
    'viewer.created': 'Erstellt',

    // Building Progress
    'building.title': 'Baufortschritt',
    'building.overview': 'Gebäudeübersicht',
    'building.gallery': 'Fotogalerie',
    'building.noPhotos': 'Noch keine Baufotos verfügbar',
    'building.backToDashboard': 'Zurück zum Dashboard',
    'building.apartments': 'Wohnungen',
    'building.viewAlt': 'Gebäudeansicht',
    'building.progressAlt': 'Baufortschritt',
    'building.description': '10 Wohneinheiten im Erd-, Ober- und Dachgeschoss',

    // Apartment Detail
    'apartment.title': 'Ihre Wohnung',
    'apartment.details': 'Wohnungsdetails',
    'apartment.number': 'WE-Nr',
    'apartment.overview': 'Übersicht',
    'apartment.rooms': 'Raumfortschritt',
    'apartment.noRooms': 'Noch keine Raumfotos verfügbar',
    'apartment.backToBuilding': 'Zurück zum Gebäudefortschritt',
    'apartment.viewAlt': 'Wohnungsansicht',
    'apartment.progressAlt': 'Baufortschritt',
    'apartment.disclaimer': 'Der abgebildete Grundriss ist lediglich eine symbolhafte, nicht maßstabsgetreue Illustration, die dazu dient, sich einen Eindruck von der Immobilie zu verschaffen. Er kann vom aktuellen Stand der Planung abweichen. Die Möblierung ist nicht Gegenstand des Angebotes. Die Flächenangaben können ebenfalls vom aktuellen Stand abweichen. Maßgeblich sind die Angaben im notariellen Kaufvertrag. Irrtümer und Änderungen sowie Zwischenverkauf vorbehalten.',

    // Room names
    'room.corridor': 'Flur',
    'room.bathroom': 'Badezimmer',
    'room.livingDiningKitchen': 'Wohnen/ Essen/ Küche',
    'room.bedroom1': 'Schlafzimmer 1',
    'room.bedroom2': 'Schlafzimmer 2',
    'room.balconyTerrace': 'Balkon/Terrasse',

    // Floor names
    'floor.ground': 'EG',
    'floor.upper': 'OG',
    'floor.attic': 'DG',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved === 'en' || saved === 'de') ? saved : 'de';
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key;
  };

  const formatNumber = (num: number | string): string => {
    const numValue = typeof num === 'string' ? parseFloat(num) : num;
    if (isNaN(numValue)) return String(num);

    if (language === 'de') {
      return numValue.toFixed(2).replace('.', ',');
    }
    return numValue.toFixed(2);
  };

  const formatFloor = (floor: string | number): string => {
    const floorStr = String(floor).toLowerCase();

    if (language === 'de') {
      if (floorStr === '0' || floorStr === 'ground' || floorStr === 'eg') return 'EG';
      if (floorStr === '1' || floorStr === 'upper' || floorStr === 'og') return 'OG';
      if (floorStr === '2' || floorStr === 'attic' || floorStr === 'dg') return 'DG';
      return String(floor);
    }

    if (floorStr === '0' || floorStr === 'ground' || floorStr === 'eg') return 'Ground Floor';
    if (floorStr === '1' || floorStr === 'upper' || floorStr === 'og') return 'Upper Floor';
    if (floorStr === '2' || floorStr === 'attic' || floorStr === 'dg') return 'Top Floor';
    return String(floor);
  };

  const getBuildingName = (name: string): string => {
    if (language === 'en') {
      return name.replace('Haus', 'House');
    }
    return name;
  };

  const getBuildingCardDescription = (description: string): string => {
    if (language === 'en') {
      const match = description.match(/WE (\d+) bis (\d+)/);
      if (match) {
        const [, start, end] = match;
        return `Ground floor, upper floor, top floor (WE ${start}-${end})`;
      }
    }
    return description;
  };

  const getBuildingDetailDescription = (): string => {
    if (language === 'de') {
      return '10 Wohneinheiten im Erd-, Ober- und Dachgeschoss';
    }
    return '10 residential units on ground floor, upper floor and top floor';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, formatNumber, formatFloor, getBuildingName, getBuildingCardDescription, getBuildingDetailDescription }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
