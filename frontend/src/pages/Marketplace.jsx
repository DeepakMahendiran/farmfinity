import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icons in Leaflet when built with bundlers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Create custom icons for differentiation
const consumerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const farmerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Map helper to re-center
function RecenterMap({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView([coords.lat, coords.lng], 13);
    }
  }, [coords]);
  return null;
}

// Multilingual translations for the Marketplace
const translations = {
  'ta-IN': {
    title: "நேரடி விவசாய சந்தை",
    subtitle: "உங்களுக்கு அருகில் உள்ள புதிய தயாரிப்புகள், நேரடியாக பண்ணையிலிருந்து.",
    filtersTitle: "தயாரிப்புகளை வடிகட்டவும்",
    radiusLabel: "தேடல் ஆரம் (கிமீ)",
    searchPlaceholder: "பயிர்களைத் தேடுங்கள்...",
    allCategories: "அனைத்து பிரிவுகள்",
    maxPricePlaceholder: "அதிகபட்ச விலை (₹)",
    relocateBtn: "📍 இருப்பிடத்தைக் கண்டறி",
    relocateBtnLoading: "கண்டறியப்படுகிறது...",
    applyBtn: "வடிகட்டு",
    availableProducts: "கிடைக்கும் தயாரிப்புகள்",
    noProducts: "தயாரிப்புகள் எதுவும் இல்லை",
    noProductsDesc: "தேடல் ஆரத்தை அதிகரிக்கவும் அல்லது பிரிவுகளை மாற்றவும்.",
    yourLocation: "உங்கள் இருப்பிடம்",
    kmAway: "கிமீ தொலைவில்",
    left: "மீதமுள்ளது",
    outOfStock: "கையிருப்பில் இல்லை",
    addToCart: "வண்டியில் சேர்",
    added: "சேர்க்கப்பட்டது",
    loginAlert: "கார்ட்டில் சேர்க்க தயவுசெய்து நுகர்வோராக உள்நுழையவும்",
    consumerOnlyAlert: "நுகர்வோர்கள் மட்டுமே தயாரிப்புகளை வாங்க முடியும்",
    categories: {
      'VEGETABLES': 'காயறிகள்',
      'FRUITS': 'பழங்கள்',
      'GRAINS': 'தானியங்கள்',
      'PULSES': 'பருப்பு வகைகள்',
      'DAIRY': 'பால் பொருட்கள்',
      'ORGANIC': 'இயற்கை பொருட்கள்'
    }
  },
  'hi-IN': {
    title: "सीधा किसान मार्केटप्लेस",
    subtitle: "आपके पास उपलब्ध ताज़ा उत्पाद, सीधे स्रोत से।",
    filtersTitle: "उत्पाद फ़िल्टर करें",
    radiusLabel: "खोज दायरा (किमी)",
    searchPlaceholder: "फसलें खोजें...",
    allCategories: "सभी श्रेणियां",
    maxPricePlaceholder: "अधिकतम मूल्य (₹)",
    relocateBtn: "📍 स्थान खोजें",
    relocateBtnLoading: "खोज रहे हैं...",
    applyBtn: "लागू करें",
    availableProducts: "उपलब्ध उत्पाद",
    noProducts: "कोई उत्पाद नहीं मिला",
    noProductsDesc: "खोज त्रिज्या बढ़ाने या श्रेणी फ़िल्टर बदलने का प्रयास करें।",
    yourLocation: "आपका स्थान",
    kmAway: "किमी दूर",
    left: "शेष",
    outOfStock: "स्टॉक से बाहर",
    addToCart: "कार्ट में जोड़ें",
    added: "जोड़ा गया",
    loginAlert: "कार्ट में आइटम जोड़ने के लिए कृपया उपभोक्ता के रूप में लॉगिन करें",
    consumerOnlyAlert: "केवल उपभोक्ता ही उत्पाद खरीद सकते हैं",
    categories: {
      'VEGETABLES': 'सब्जियां',
      'FRUITS': 'फल',
      'GRAINS': 'अनाज',
      'PULSES': 'दालें',
      'DAIRY': 'डेयरी',
      'ORGANIC': 'जैविक'
    }
  },
  'te-IN': {
    title: "ప్రత్యక్ష రైతు మార్కెట్",
    subtitle: "మీకు సమీపంలో ఉన్న తాజా పంటలు, నేరుగా పొలం నుండి.",
    filtersTitle: "పంటలను వడపోత చేయండి",
    radiusLabel: "శోధన పరిధి (కిమీ)",
    searchPlaceholder: "పంటల కోసం వెతకండి...",
    allCategories: "అన్ని విభాగాలు",
    maxPricePlaceholder: "గరిష్ట ధర (₹)",
    relocateBtn: "📍 లొకేషన్ గుర్తించు",
    relocateBtnLoading: "గుర్తిస్తోంది...",
    applyBtn: "అప్లై చేయి",
    availableProducts: "అందుబాటులో ఉన్న పంటలు",
    noProducts: "పంటలు ఏవీ లభించలేదు",
    noProductsDesc: "శోధన పరిధిని పెంచండి లేదా వేరే విభాగం ఎంచుకోండి.",
    yourLocation: "మీ లొకేషన్",
    kmAway: "కిమీ దూరంలో",
    left: "మిగిలి ఉంది",
    outOfStock: "స్టాక్ లేదు",
    addToCart: "కార్ట్‌కు జోడించు",
    added: "జోడించబడింది",
    loginAlert: "కార్ట్‌కు జోడించడానికి దయచేసి వినియోగదారుడిగా లాగిన్ అవ్వండి",
    consumerOnlyAlert: "వినియోగదారులు మాత్రమే పంటలను కొనగలరు",
    categories: {
      'VEGETABLES': 'కూరగాయలు',
      'FRUITS': 'పండ్లు',
      'GRAINS': 'ధాన్యాలు',
      'PULSES': 'పప్పుధాన్యాలు',
      'DAIRY': 'పాల ఉత్పత్తులు',
      'ORGANIC': 'సేంద్రీయ ఉత్పత్తులు'
    }
  },
  'kn-IN': {
    title: "ನೇರ ರೈತ ಮಾರುಕಟ್ಟೆ",
    subtitle: "ನಿಮ್ಮ ಹತ್ತಿರವಿರುವ ತಾಜಾ ಉತ್ಪನ್ನಗಳು, ನೇರವಾಗಿ ಜಮೀನಿನಿಂದ.",
    filtersTitle: "ಉತ್ಪನ್ನಗಳನ್ನು ಫಿಲ್ಟರ್ ಮಾಡಿ",
    radiusLabel: "ಹುಡುಕಾಟದ ದೂರ (ಕಿಮೀ)",
    searchPlaceholder: "ಬೆಳೆಗಳನ್ನು ಹುಡುಕಿ...",
    allCategories: "ಎಲ್ಲಾ ವಿಭಾಗಗಳು",
    maxPricePlaceholder: "ಗರಿಷ್ಠ ಬೆಲೆ (₹)",
    relocateBtn: "📍 ಸ್ಥಳ ಗುರುತಿಸಿ",
    relocateBtnLoading: "ಗುರುತಿಸಲಾಗುತ್ತಿದೆ...",
    applyBtn: "ಅನ್ವಯಿಸು",
    availableProducts: "ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳು",
    noProducts: "ಯಾವುದೇ ಬೆಳೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
    noProductsDesc: "ಹುಡುಕಾಟದ ವ್ಯಾಪ್ತಿಯನ್ನು ಹೆಚ್ಚಿಸಿ ಅಥವಾ ಬೇರೆ ವಿಭಾಗವನ್ನು ಪ್ರಯತ್ನಿಸಿ.",
    yourLocation: "ನಿಮ್ಮ ಸ್ಥಳ",
    kmAway: "ಕಿಮೀ ದೂರದಲ್ಲಿ",
    left: "ಉಳಿದಿದೆ",
    outOfStock: "ಖಾಲಿಯಾಗಿದೆ",
    addToCart: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ",
    added: "ಸೇರಿಸಲಾಗಿದೆ",
    loginAlert: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲು ದಯವಿಟ್ಟು ಗ್ರಾಹಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ",
    consumerOnlyAlert: "ಕೇವಲ ಗ್ರಾಹಕರು ಮಾತ್ರ ಬೆಳೆಗಳನ್ನು ಖರೀದಿಸಬಹುದು",
    categories: {
      'VEGETABLES': 'ತರಕಾರಿಗಳು',
      'FRUITS': 'ಹಣ್ಣುಗಳು',
      'GRAINS': 'ಧಾನ್ಯಗಳು',
      'PULSES': 'ಬೇಳೆಕಾಳುಗಳು',
      'DAIRY': 'ಹಾಲಿನ ಉತ್ಪನ್ನಗಳು',
      'ORGANIC': 'ಸಾವಯವ'
    }
  },
  'ml-IN': {
    title: "നേരിട്ടുള്ള കർഷക വിപണി",
    subtitle: "നിങ്ങൾക്ക് സമീപമുള്ള പുതിയ വിളകൾ, നേരിട്ട് ഉറവിടത്തിൽ നിന്ന്.",
    filtersTitle: "ഫിൽട്ടർ ചെയ്യുക",
    radiusLabel: "തിരച്ചിൽ പരിധി (കിമീ)",
    searchPlaceholder: "വിളകൾ തിരയുക...",
    allCategories: "എല്ലാ വിഭാഗങ്ങളും",
    maxPricePlaceholder: "പരമാവധി വില (₹)",
    relocateBtn: "📍 സ്ഥലം കണ്ടെത്തുക",
    relocateBtnLoading: "കണ്ടെത്തുന്നു...",
    applyBtn: "അപ്ലൈ ചെയ്യുക",
    availableProducts: "ലഭ്യമായ ഉൽപ്പന്നങ്ങൾ",
    noProducts: "വിളകൾ ഒന്നും കണ്ടെത്തിയില്ല",
    noProductsDesc: "ദൂരം കൂട്ടുകയോ വിഭാഗം മാറ്റുകയോ ചെയ്യുക.",
    yourLocation: "നിങ്ങളുടെ സ്ഥലം",
    kmAway: "കിമീ അകലെ",
    left: "ബാക്കിയുണ്ട്",
    outOfStock: "സ്റ്റോക്കില്ല",
    addToCart: "കാർട്ടിലേക്ക് ചേർക്കുക",
    added: "ചേർത്തു",
    loginAlert: "കാർട്ടിലേക്ക് ചേർക്കാൻ ദയവായി ഉപഭോക്താവായി ലോഗിൻ ചെയ്യുക",
    consumerOnlyAlert: "ഉപഭോക്താക്കൾക്ക് മാത്രമേ വിളകൾ വാങ്ങാൻ സാധിക്കൂ",
    categories: {
      'VEGETABLES': 'പച്ചക്കറികൾ',
      'FRUITS': 'പഴങ്ങൾ',
      'GRAINS': 'ധാന്യങ്ങൾ',
      'PULSES': 'പരിപ്പുവർഗ്ഗങ്ങൾ',
      'DAIRY': 'പാൽ ഉൽപ്പന്നങ്ങൾ',
      'ORGANIC': 'ഓർഗാനിക്'
    }
  },
  'en-US': {
    title: "Direct Farmer Marketplace",
    subtitle: "Fresh products located near you, straight from source.",
    filtersTitle: "Filter Products",
    radiusLabel: "Search Radius (km)",
    searchPlaceholder: "Search crops...",
    allCategories: "All Categories",
    maxPricePlaceholder: "Max Price (₹)",
    relocateBtn: "📍 Relocate",
    relocateBtnLoading: "Detecting...",
    applyBtn: "Apply",
    availableProducts: "Products Available",
    noProducts: "No Products Found",
    noProductsDesc: "Try increasing your search radius or modifying category filters.",
    yourLocation: "Your Location",
    kmAway: "km away",
    left: "left",
    outOfStock: "Out of stock",
    addToCart: "Add To Cart",
    added: "Added",
    loginAlert: "Please login as a consumer to add items to your cart",
    consumerOnlyAlert: "Only consumers can buy products",
    categories: {
      'VEGETABLES': 'Vegetables',
      'FRUITS': 'Fruits',
      'GRAINS': 'Grains',
      'PULSES': 'Pulses',
      'DAIRY': 'Dairy',
      'ORGANIC': 'Organic'
    }
  }
};

export default function Marketplace() {
  const { user, language } = useAuth();
  const { addToCart } = useCart();

  const t = translations[language] || translations['en-US'];

  const [products, setProducts] = useState([]);
  const [categories] = useState(['VEGETABLES', 'FRUITS', 'GRAINS', 'PULSES', 'DAIRY', 'ORGANIC']);
  
  // Search parameters
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxDistance, setMaxDistance] = useState(25); // Default 25km radius
  
  // Geolocation states (Default to Coimbatore, Tamil Nadu coords)
  const [lat, setLat] = useState(11.0168);
  const [lng, setLng] = useState(76.9558);
  const [locLoading, setLocLoading] = useState(false);
  const [cartFeedback, setCartFeedback] = useState({});

  const detectLocation = () => {
    if (navigator.geolocation) {
      setLocLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLng(position.coords.longitude);
          setLocLoading(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocLoading(false);
        }
      );
    }
  };

  useEffect(() => {
    if (user && user.latitude && user.longitude) {
      setLat(user.latitude);
      setLng(user.longitude);
    } else {
      detectLocation();
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      let url = `/products?lat=${lat}&lng=${lng}&maxDistance=${maxDistance}`;
      if (query) url += `&query=${encodeURIComponent(query)}`;
      if (selectedCategory) url += `&category=${selectedCategory}`;
      if (maxPrice) url += `&maxPrice=${maxPrice}`;

      const res = await axios.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [lat, lng, maxDistance, selectedCategory, maxPrice]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleAddToCartClick = async (productId, e) => {
    e.preventDefault();
    if (!user) {
      alert(t.loginAlert);
      return;
    }
    if (user.role !== 'ROLE_CONSUMER') {
      alert(t.consumerOnlyAlert);
      return;
    }
    const res = await addToCart(productId, 1.0);
    if (res.success) {
      setCartFeedback(prev => ({ ...prev, [productId]: 'Added!' }));
      setTimeout(() => {
        setCartFeedback(prev => ({ ...prev, [productId]: null }));
      }, 2000);
    } else {
      alert(res.message);
    }
  };

  // Find unique farmers from product list to map markers
  const farmersMap = {};
  products.forEach(p => {
    if (p.farmerId && p.farmerLat && p.farmerLng) {
      farmersMap[p.farmerId] = {
        id: p.farmerId,
        name: p.farmerName,
        lat: p.farmerLat,
        lng: p.farmerLng,
        phone: p.farmerPhone,
        address: p.farmerAddress,
        distance: p.distance
      };
    }
  });
  const farmersList = Object.values(farmersMap);

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row mb-4">
        <div className="col">
          <h1 className="fw-bold mb-1">{t.title}</h1>
          <p className="text-muted">{t.subtitle}</p>
        </div>
      </div>

      {/* Map & Filters Layout */}
      <div className="row g-4 mb-5">
        {/* Leaflet map container */}
        <div className="col-lg-8">
          <div style={{ height: '350px', width: '100%' }} className="rounded-4 overflow-hidden border">
            <MapContainer center={[lat, lng]} zoom={11} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {/* User Marker */}
              <Marker position={[lat, lng]} icon={consumerIcon}>
                <Popup>
                  <strong>{t.yourLocation}</strong>
                </Popup>
              </Marker>
              
              {/* Farmer Pins */}
              {farmersList.map(f => (
                <Marker key={f.id} position={[f.lat, f.lng]} icon={farmerIcon}>
                  <Popup>
                    <div>
                      <h6 className="fw-bold text-success mb-1">{f.name}</h6>
                      <p className="mb-1 text-muted small">{f.address}</p>
                      <span className="badge bg-secondary mb-1">{f.distance} {t.kmAway}</span>
                      <div><a href={`tel:${f.phone}`} className="small text-decoration-none">📞 {f.phone}</a></div>
                    </div>
                  </Popup>
                </Marker>
              ))}
              <RecenterMap coords={{ lat, lng }} />
            </MapContainer>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="col-lg-4">
          <div className="card glass-panel border-0 p-4 h-100 shadow-sm">
            <h5 className="fw-bold text-success mb-3">{t.filtersTitle}</h5>
            
            <form onSubmit={handleSearchSubmit}>
              {/* Distance radius */}
              <div className="mb-3">
                <label className="form-label small fw-bold">{t.radiusLabel}</label>
                <div className="d-flex align-items-center gap-2">
                  <input type="range" className="form-range flex-grow-1 accent-success" min="1" max="100" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} />
                  <span className="badge bg-success px-2 py-1">{maxDistance} km</span>
                </div>
              </div>

              {/* Keyword Search */}
              <div className="mb-3">
                <input type="text" className="form-control" placeholder={t.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>

              {/* Category selector */}
              <div className="mb-3">
                <select className="form-select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  <option value="">{t.allCategories}</option>
                  {categories.map(c => <option key={c} value={c}>{t.categories[c] || c}</option>)}
                </select>
              </div>

              {/* Max price filter */}
              <div className="mb-3">
                <input type="number" className="form-control" placeholder={t.maxPricePlaceholder} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-secondary w-50 rounded-pill" onClick={detectLocation}>
                  {locLoading ? t.relocateBtnLoading : t.relocateBtn}
                </button>
                <button type="submit" className="btn btn-success w-50 rounded-pill fw-bold">{t.applyBtn}</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Marketplace Grid */}
      <h3 className="fw-bold mb-4 text-success">{t.availableProducts}</h3>
      
      {products.length === 0 ? (
        <div className="text-center py-5 glass-panel bg-white">
          <span className="fs-1">🌾</span>
          <h4 className="mt-3 fw-bold">{t.noProducts}</h4>
          <p className="text-muted">{t.noProductsDesc}</p>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4">
          {products.map(p => {
            const hasImage = p.images && p.images.length > 0;
            const imgUrl = hasImage ? p.images[0].imageUrl : "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
            
            return (
              <div className="col" key={p.id}>
                <div className="card product-card-premium h-100 bg-white">
                  <Link to={`/products/${p.id}`} className="text-decoration-none text-dark">
                    <div className="position-relative" style={{ height: '200px', overflow: 'hidden' }}>
                      <img 
                        src={imgUrl} 
                        className="w-100 h-100 object-fit-cover" 
                        alt={p.name} 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
                        }}
                      />
                      <span className="position-absolute top-2 start-2 badge bg-success">{t.categories[p.category] || p.category}</span>
                      {p.distance !== null && (
                        <span className="position-absolute bottom-2 end-2 badge bg-dark bg-opacity-75">📍 {p.distance} {t.kmAway}</span>
                      )}
                    </div>
                  </Link>

                  <div className="card-body d-flex flex-column p-3">
                    <h5 className="card-title fw-bold mb-1">{p.name}</h5>
                    <div className="d-flex align-items-center gap-1 mb-2">
                      <span className="text-success small fw-semibold">{p.farmerName}</span>
                      {p.farmerVerified && <i className="bi bi-patch-check-fill text-primary" title="Verified Farmer"></i>}
                    </div>
                    
                    <p className="card-text text-muted small mb-3 text-truncate-2" style={{ height: '40px', overflow: 'hidden' }}>
                      {p.description}
                    </p>

                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                          <span className="fs-5 fw-bold text-success">₹{p.pricePerUnit}</span>
                          <span className="text-muted small">/{p.unit}</span>
                        </div>
                        <span className={`small ${p.stockQuantity > 0 ? 'text-success' : 'text-danger'}`}>
                          {p.stockQuantity > 0 ? `${p.stockQuantity} ${p.unit} ${t.left}` : t.outOfStock}
                        </span>
                      </div>

                      <button 
                        className={`btn w-100 rounded-pill fw-bold ${cartFeedback[p.id] ? 'btn-success' : 'btn-outline-success'}`}
                        disabled={p.stockQuantity <= 0}
                        onClick={(e) => handleAddToCartClick(p.id, e)}
                      >
                        {cartFeedback[p.id] ? (
                          <>{t.added}</>
                        ) : (
                          <><i className="bi bi-cart-plus me-1"></i> {t.addToCart}</>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
