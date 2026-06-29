import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../contexts/AuthContext';

// Icons setup
const courierIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const farmerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const homeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

// Multilingual translations for Order Tracking
const translations = {
  'ta-IN': {
    loading: "ஆர்டர் விவரங்கள் ஏற்றப்படுகின்றன...",
    notFound: "ஆர்டர் கண்டறியப்படவில்லை.",
    back: "டாஷ்போர்டிற்குச் செல்லவும்",
    trackOrder: "ஆர்டரைக் கண்காணிக்கவும் #",
    subheader: "விநியோக நிலை மற்றும் நேரடி கூரியர் கண்காணிப்பு",
    mapHeader: "விநியோக பாதை கண்காணிப்பு",
    farmerLoc: "விவசாயி இருப்பிடம்",
    destination: "செல்ல வேண்டிய இடம்",
    courier: "விநியோக கூரியர்",
    eta: "வருகை நேரம்:",
    mins: "நிமிடங்கள்",
    progress: "முன்னேற்றம்",
    coordsNotLoaded: "இருப்பிடம் இன்னும் ஏற்றப்படவில்லை",
    orderDetails: "ஆர்டர் விவரங்கள்",
    farmer: "விவசாயி",
    deliveryMethod: "விநியோக முறை",
    deliveryAddress: "விநியோக முகவரி",
    itemsPurchased: "வாங்கப்பட்ட பொருட்கள்",
    grandTotal: "பெரு மொத்தம்",
    payment: "கட்டணம்",
    statuses: {
      'PENDING': 'காத்திருக்கிறது',
      'ACCEPTED': 'ஏற்கப்பட்டது',
      'PACKED': 'பேக் செய்யப்பட்டது',
      'OUT_FOR_DELIVERY': 'விநியோகத்திற்கு வெளியே உள்ளது',
      'DELIVERED': 'வழங்கப்பட்டது'
    }
  },
  'hi-IN': {
    loading: "ऑर्डर विवरण लोड हो रहा है...",
    notFound: "ऑर्डर नहीं मिला।",
    back: "डैशबोर्ड पर वापस जाएं",
    trackOrder: "ऑर्डर ट्रैक करें #",
    subheader: "वितरण स्थिति और लाइव कूरियर ट्रैकिंग",
    mapHeader: "वितरण मार्ग ट्रैकिंग",
    farmerLoc: "किसान का स्थान",
    destination: "गंतव्य",
    courier: "वितरण कूरियर",
    eta: "आगमन समय:",
    mins: "मिनट",
    progress: "प्रगति",
    coordsNotLoaded: "निर्देशांक अभी लोड नहीं हुए हैं",
    orderDetails: "ऑर्डर विवरण",
    farmer: "किसान",
    deliveryMethod: "वितरण विधि",
    deliveryAddress: "वितरण का पता",
    itemsPurchased: "खरीदी गई सामग्रियां",
    grandTotal: "कुल योग",
    payment: "भुगतान",
    statuses: {
      'PENDING': 'लंबित',
      'ACCEPTED': 'स्वीकृत',
      'PACKED': 'पैक किया गया',
      'OUT_FOR_DELIVERY': 'वितरण के लिए बाहर',
      'DELIVERED': 'वितरित'
    }
  },
  'te-IN': {
    loading: "ఆర్డర్ వివరాలు లోడ్ అవుతున్నాయి...",
    notFound: "ఆర్డర్ లభించలేదు.",
    back: "తిరిగి డ్యాష్‌బోర్డ్‌కు",
    trackOrder: "ఆర్డర్ ట్రాక్ చేయండి #",
    subheader: "డెలివరీ స్థితి మరియు లైవ్ కొరియర్ ట్రాకింగ్",
    mapHeader: "డెలివరీ మార్గం ట్రాకింగ్",
    farmerLoc: "రైతు స్థానం",
    destination: "గమ్యస్థానం",
    courier: "డెలివరీ కొరియర్",
    eta: "చేరే సమయం:",
    mins: "నిమిషాలు",
    progress: "పురోగతి",
    coordsNotLoaded: "స్థాన వివరాలు ఇంకా లోడ్ కాలేదు",
    orderDetails: "ఆర్డర్ వివరాలు",
    farmer: "రైతు",
    deliveryMethod: "డెలివరీ పద్ధతి",
    deliveryAddress: "డెలివరీ చిరునామా",
    itemsPurchased: "కొనుగోలు చేసిన వస్తువులు",
    grandTotal: "మొత్తం బిల్లు",
    payment: "చెల్లింపు",
    statuses: {
      'PENDING': 'వేచి ఉంది',
      'ACCEPTED': 'అంగీకరించబడింది',
      'PACKED': 'ప్యాక్ చేయబడింది',
      'OUT_FOR_DELIVERY': 'డెలివరీ కోసం బయలుదేరింది',
      'DELIVERED': 'డెలివరీ చేయబడింది'
    }
  },
  'kn-IN': {
    loading: "ಆರ್ಡರ್ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    notFound: "ಆರ್ಡರ್ ಕಂಡುಬಂದಿಲ್ಲ.",
    back: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ",
    trackOrder: "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ #",
    subheader: "ಡೆಲಿವರಿ ಸ್ಥಿತಿ ಮತ್ತು ಲೈವ್ ಕೊರಿಯರ್ ಟ್ರ್ಯಾಕಿಂಗ್",
    mapHeader: "ಡೆಲಿವರಿ ಮಾರ್ಗ ಟ್ರ್ಯಾಕಿಂಗ್",
    farmerLoc: "ರೈತರ ಸ್ಥಳ",
    destination: "ತಲುಪಬೇಕಾದ ಸ್ಥಳ",
    courier: "ಡೆಲಿವರಿ ಕೊರಿಯರ್",
    eta: "ತಲುಪುವ ಸಮಯ:",
    mins: "ನಿಮಿಷಗಳು",
    progress: "ಪ್ರಗತಿ",
    coordsNotLoaded: "ಸ್ಥಳದ ವಿವರಗಳು ಇನ್ನು ಲೋಡ್ ಆಗಿಲ್ಲ",
    orderDetails: "ಆರ್ಡರ್ ವಿವರಗಳು",
    farmer: "ರೈತ",
    deliveryMethod: "ಡೆಲಿವರಿ ವಿಧಾನ",
    deliveryAddress: "ಡೆಲಿವರಿ ವಿಳಾಸ",
    itemsPurchased: "ಖರೀದಿಸಿದ ಉತ್ಪನ್ನಗಳು",
    grandTotal: "ಒಟ್ಟು ಮೊತ್ತ",
    payment: "ಪಾವತಿ",
    statuses: {
      'PENDING': 'ಬಾಕಿ ಇದೆ',
      'ACCEPTED': 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
      'PACKED': 'ಪ್ಯಾಕ್ ಮಾಡಲಾಗಿದೆ',
      'OUT_FOR_DELIVERY': 'ಡೆಲಿವರಿಗೆ ಹೊರಟಿದೆ',
      'DELIVERED': 'ತಲುಪಿಸಲಾಗಿದೆ'
    }
  },
  'ml-IN': {
    loading: "ഓർഡർ വിവരങ്ങൾ ലോഡ് ചെയ്യുന്നു...",
    notFound: "ഓർഡർ കണ്ടെത്തിയില്ല.",
    back: "തിരിച്ച് ഡാഷ്‌ബോർഡിലേക്ക്",
    trackOrder: "ഓർഡർ ട്രാക്ക് ചെയ്യുക #",
    subheader: "ഡെലിവറി നിലയും ലൈവ് കൊറിയർ ട്രാക്കിംഗും",
    mapHeader: "ഡെലിവറി വഴി ട്രാക്കിംഗ്",
    farmerLoc: "കർഷകന്റെ സ്ഥലം",
    destination: "എത്തിക്കേണ്ട സ്ഥലം",
    courier: "ഡെലിവറി കൊറിയർ",
    eta: "എത്തിച്ചേരുന്ന സമയം:",
    mins: "മിനിറ്റുകൾ",
    progress: "പുരോഗതി",
    coordsNotLoaded: "വിലാസ വിവരങ്ങൾ ലഭ്യമായിട്ടില്ല",
    orderDetails: "ഓർഡർ വിവരങ്ങൾ",
    farmer: "കർഷകൻ",
    deliveryMethod: "ഡെലിവറി രീതി",
    deliveryAddress: "ഡെലിവറി വിലാസം",
    itemsPurchased: "വാങ്ങിയ ഉൽപ്പന്നങ്ങൾ",
    grandTotal: "ആകെ തുക",
    payment: "പേയ്‌മെന്റ്",
    statuses: {
      'PENDING': 'തീരുമാനമായിട്ടില്ല',
      'ACCEPTED': 'സ്വീകരിച്ചു',
      'PACKED': 'പാക്ക് ചെയ്തു',
      'OUT_FOR_DELIVERY': 'ഡെലിവറിക്ക് പോയിരിക്കുന്നു',
      'DELIVERED': 'ലഭിച്ചു'
    }
  },
  'en-US': {
    loading: "Loading order details...",
    notFound: "Order not found.",
    back: "Back to Dashboard",
    trackOrder: "Track Order #",
    subheader: "Fulfillment status and live carrier tracking",
    mapHeader: "Delivery Route Tracking",
    farmerLoc: "Farmer Location",
    destination: "Destination",
    courier: "Delivery Courier",
    eta: "ETA:",
    mins: "mins",
    progress: "progress",
    coordsNotLoaded: "Coordinates not loaded yet",
    orderDetails: "Order Details",
    farmer: "FARMER",
    deliveryMethod: "DELIVERY METHOD",
    deliveryAddress: "DELIVERY ADDRESS",
    itemsPurchased: "Items purchased",
    grandTotal: "Grand Total",
    payment: "Payment",
    statuses: {
      'PENDING': 'PENDING',
      'ACCEPTED': 'ACCEPTED',
      'PACKED': 'PACKED',
      'OUT_FOR_DELIVERY': 'OUT FOR DELIVERY',
      'DELIVERED': 'DELIVERED'
    }
  }
};

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const { language } = useAuth();

  const t = translations[language] || translations['en-US'];

  const fetchOrderData = async () => {
    try {
      const orderRes = await axios.get(`/orders/${id}`);
      setOrder(orderRes.data);

      const trackingRes = await axios.get(`/orders/${id}/tracking`);
      setTracking(trackingRes.data);
    } catch (err) {
      console.error("Tracking details load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderData();
    // Poll every 5s for tracking simulation
    const interval = setInterval(fetchOrderData, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) return <div className="text-center py-5">{t.loading}</div>;
  if (!order) return <div className="text-center py-5">{t.notFound}</div>;

  const milestones = ['PENDING', 'ACCEPTED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  const currentStatusIndex = milestones.indexOf(order.status);

  // Map settings
  const hasMapCoords = tracking && tracking.farmerLocation && tracking.destinationLocation;

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row mb-4">
        <div className="col">
          <Link to="/consumer/dashboard" className="text-success text-decoration-none small">
            <i className="bi bi-arrow-left"></i> {t.back}
          </Link>
          <h1 className="fw-bold mt-2">{t.trackOrder}{order.id}</h1>
          <p className="text-muted">{t.subheader}</p>
        </div>
      </div>

      {/* Progress timeline bar */}
      <div className="card border-0 shadow-sm p-4 mb-4 bg-white rounded-4">
        <div className="d-flex justify-content-between text-center mb-2">
          {milestones.map((milestone, idx) => (
            <div key={milestone} className="col">
              <span className={`badge px-2 py-1 ${idx <= currentStatusIndex ? 'bg-success' : 'bg-secondary bg-opacity-25 text-muted'}`}>
                {t.statuses[milestone] || milestone.replace(/_/g, ' ')}
              </span>
            </div>
          ))}
        </div>
        <div className="progress" style={{ height: '8px' }}>
          <div 
            className="progress-bar bg-success progress-bar-striped progress-bar-animated" 
            role="progressbar" 
            style={{ width: `${(Math.max(0, currentStatusIndex) / (milestones.length - 1)) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="row g-4">
        {/* Map panel */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-3 bg-white rounded-4 h-100">
            <h5 className="fw-bold text-success mb-3">{t.mapHeader}</h5>
            
            {hasMapCoords ? (
              <div style={{ height: '400px', width: '100%' }} className="rounded overflow-hidden">
                <MapContainer 
                  center={[tracking.currentLocation.lat, tracking.currentLocation.lng]} 
                  zoom={12} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  
                  {/* Farmer marker */}
                  <Marker position={[tracking.farmerLocation.lat, tracking.farmerLocation.lng]} icon={farmerIcon}>
                    <Popup><strong>{t.farmerLoc}</strong><br/>{order.farmer.name}</Popup>
                  </Marker>
                  
                  {/* Destination marker */}
                  <Marker position={[tracking.destinationLocation.lat, tracking.destinationLocation.lng]} icon={homeIcon}>
                    <Popup><strong>{t.destination}</strong><br/>{order.deliveryAddress}</Popup>
                  </Marker>

                  {/* Courier (Moving) marker */}
                  <Marker position={[tracking.currentLocation.lat, tracking.currentLocation.lng]} icon={courierIcon}>
                    <Popup>
                      <strong>{t.courier}</strong>
                      <br/>{t.eta} {tracking.etaMinutes} {t.mins} ({Math.round(tracking.progressPercentage)}% {t.progress})
                    </Popup>
                  </Marker>

                  {/* Route Polyline */}
                  <Polyline 
                    positions={[
                      [tracking.farmerLocation.lat, tracking.farmerLocation.lng],
                      [tracking.destinationLocation.lat, tracking.destinationLocation.lng]
                    ]} 
                    color="green" 
                    dashArray="5, 10"
                  />
                </MapContainer>
              </div>
            ) : (
              <div className="text-center py-5 text-muted">{t.coordsNotLoaded}</div>
            )}
          </div>
        </div>

        {/* Order Info Side Panel */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 bg-white rounded-4 h-100">
            <h5 className="fw-bold text-success mb-3">{t.orderDetails}</h5>
            <div className="mb-3">
              <span className="small text-muted d-block">{t.farmer}</span>
              <strong>{order.farmer.name}</strong>
              <div className="small text-muted">{order.farmer.phone}</div>
            </div>
            
            <div className="mb-3">
              <span className="small text-muted d-block">{t.deliveryMethod}</span>
              <strong className="text-success">{order.deliveryMethod.replace(/_/g, ' ')}</strong>
            </div>

            <div className="mb-3">
              <span className="small text-muted d-block">{t.deliveryAddress}</span>
              <div className="small text-dark fw-medium">{order.deliveryAddress}</div>
            </div>

            <hr />

            <h6 className="fw-bold mb-3 text-success">{t.itemsPurchased}</h6>
            <div className="d-flex flex-column gap-2 mb-4">
              {order.items.map(item => (
                <div key={item.id} className="d-flex justify-content-between align-items-center small">
                  <span>{item.product.name} ({item.quantity} {item.product.unit})</span>
                  <span className="fw-semibold">₹{(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-between border-top pt-2">
              <strong>{t.grandTotal}</strong>
              <strong className="text-success fs-5">₹{order.totalAmount.toFixed(2)}</strong>
            </div>

            <div className="mt-3">
              <span className="badge w-100 py-2 bg-success bg-opacity-10 text-success fw-bold">
                💳 {t.payment} {order.paymentStatus}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
