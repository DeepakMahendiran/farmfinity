import React, { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Multilingual translations for Checkout
const translations = {
  'ta-IN': {
    empty: "செக்அவுட் செய்ய கார்ட்டில் பொருட்கள் எதுவும் இல்லை",
    header: "பணம் செலுத்துதல்",
    subHeader: "விநியோகம் & கட்டண விருப்பங்கள்",
    deliveryMethod: "விநியோக முறை",
    pickupRadio: "🙋 வாடிக்கையாளர் நேரடியாக பெறுதல்",
    pickupDesc: "விவசாயியிடமிருந்து உங்கள் விளைபொருட்களை நேரடியாக சேகரிக்கவும். (₹0 விநியோக கட்டணம்)",
    deliveryRadio: "🚚 விவசாயியால் நேரடியாக விநியோகம்",
    deliveryDesc: "விவசாயி உங்கள் முகவரிக்கு புதிய பயிர்களை வழங்குவார். (₹50 விநியோக கட்டணம்)",
    deliveryAddressHeader: "விநியோக முகவரி",
    streetAddress: "தெரு முகவரி",
    lat: "அட்சரேகை (GPS)",
    lng: "தீர்க்கரேகை (GPS)",
    paymentGateway: "கட்டண நுழைவாயிலைத் தேர்ந்தெடுக்கவும்",
    razorpay: "Razorpay / Google Pay / அட்டைகள்",
    instantBadge: "உடனடி தீர்வு",
    upi: "UPI நேரடி (PhonePe, Paytm, BHIM)",
    processing: "பரிவர்த்தனை செயலாக்கப்படுகிறது...",
    pay: "செலுத்துக ₹",
    reviewOrder: "ஆர்டரை மதிப்பாய்வு செய்யவும்",
    itemsTotal: "பொருட்களின் மொத்தம்",
    deliveryFee: "விநியோக கட்டணம்",
    grandTotal: "பெரு மொத்தம்",
    modalTitle: "பாதுகாப்பான கட்டணம்",
    modalSub: "பார்ம்பினிட்டி பரிவர்த்தனை",
    modalSandbox: "மாதிரி கட்டண பரிசோதனை சூழல்",
    orderId: "ஆர்டர் ஐடி",
    amountDue: "செலுத்த வேண்டிய மொத்த தொகை",
    modalClick: "கிரெடிட் கார்டு / UPI சரிபார்ப்பு ஒப்புதலை உருவகப்படுத்த கீழே கிளிக் செய்யவும்.",
    cancel: "கட்டணத்தை ரத்துசெய்",
    approve: "சரிபார்த்து அங்கீகரிக்கவும்",
    successAlert: "கட்டணம் வெற்றிகரமாக முடிந்தது! ஆர்டர்கள் உருவாக்கப்பட்டன.",
    failedAlert: "கட்டணம் செலுத்துதல் தோல்வியடைந்தது",
    createFailAlert: "பரிவர்த்தனை ஆர்டரை உருவாக்கத் தவறிவிட்டது"
  },
  'hi-IN': {
    empty: "चेकआउट करने के लिए कार्ट में कोई सामान नहीं है",
    header: "चेकआउट",
    subHeader: "वितरण और भुगतान के विकल्प",
    deliveryMethod: "वितरण विधि",
    pickupRadio: "🙋 ग्राहक पिकअप",
    pickupDesc: "किसान से सीधे अपनी उपज एकत्र करें। (₹0 वितरण शुल्क)",
    deliveryRadio: "🚚 किसान द्वारा स्व-वितरण",
    deliveryDesc: "किसान आपके पते पर ताजी फसलें पहुंचाएगा। (₹50 फ्लैट शुल्क)",
    deliveryAddressHeader: "वितरण का पता",
    streetAddress: "सड़क का पता",
    lat: "अक्षांश (GPS)",
    lng: "देशांतर (GPS)",
    paymentGateway: "भुगतान गेटवे चुनें",
    razorpay: "Razorpay / Google Pay / कार्ड",
    instantBadge: "त्वरित निपटान",
    upi: "UPI डायरेक्ट (PhonePe, Paytm, BHIM)",
    processing: "लेनदेन संसाधित किया जा रहा है...",
    pay: "भुगतान करें ₹",
    reviewOrder: "आर्डर की समीक्षा करें",
    itemsTotal: "सामग्री का कुल",
    deliveryFee: "वितरण शुल्क",
    grandTotal: "कुल योग",
    modalTitle: "रेज़रपे सुरक्षित चेकआउट",
    modalSub: "फार्मफिनिटी लेनदेन",
    modalSandbox: "सिम्युलेटेड भुगतान सैंडबॉक्स वातावरण",
    orderId: "आर्डर आईडी",
    amountDue: "देय कुल राशि",
    modalClick: "क्रेडिट कार्ड / UPI सत्यापन अनुमोदन सिमुलेट करने के लिए नीचे क्लिक करें।",
    cancel: "भुगतान रद्द करें",
    approve: "सत्यापित और स्वीकृत करें",
    successAlert: "भुगतान सफल! आर्डर तैयार हैं।",
    failedAlert: "भुगतान विफलता",
    createFailAlert: "लेनदेन आर्डर बनाने में विफल"
  },
  'te-IN': {
    empty: "చెక్అవుట్ చేయడానికి కార్ట్‌లో ఏ వస్తువులూ లేవు",
    header: "చెక్అవుట్",
    subHeader: "డెలివరీ & చెల్లింపు ఎంపికలు",
    deliveryMethod: "డెలివరీ విధానం",
    pickupRadio: "🙋 స్వయంగా తీసుకెళ్లడం",
    pickupDesc: "రైతు నుండి నేరుగా మీ పంటలను తీసుకోండి. (₹0 డెలివరీ ఛార్జ్)",
    deliveryRadio: "🚚 రైతు ద్వారా డెలివరీ",
    deliveryDesc: "రైతు మీ చిరునామాకు తాజా పంటలను డెలివరీ చేస్తారు. (₹50 డెలివరీ ఛార్జ్)",
    deliveryAddressHeader: "డెలివరీ చిరునామా",
    streetAddress: "చిరునామా",
    lat: "అక్షాంశం (GPS)",
    lng: "రేఖాంశం (GPS)",
    paymentGateway: "చెల్లింపు పద్ధతిని ఎంచుకోండి",
    razorpay: "Razorpay / Google Pay / కార్డులు",
    instantBadge: "తక్షణ సెటిల్మెంట్",
    upi: "UPI డైరెక్ట్ (PhonePe, Paytm, BHIM)",
    processing: "లావాదేవీ జరుగుతోంది...",
    pay: "చెల్లించండి ₹",
    reviewOrder: "ఆర్డర్ సమీక్షించండి",
    itemsTotal: "వస్తువుల మొత్తం",
    deliveryFee: "డెలివరీ ఛార్జ్",
    grandTotal: "మొత్తం బిల్లు",
    modalTitle: "సురక్షిత చెల్లింపు",
    modalSub: "ఫార్మ్‌ఫినిటీ లావాదేవీ",
    modalSandbox: "డెమో పేమెంట్ మోడ్",
    orderId: "ఆర్డర్ ఐడి",
    amountDue: "చెల్లించాల్సిన మొత్తం",
    modalClick: "క్రెడిట్ కార్డ్ / UPI వెరిఫికేషన్ ఆమోదించడానికి క్రింద క్లిక్ చేయండి.",
    cancel: "ರದ್ದು చేయి",
    approve: "ధృవీకరించు & ఆమోదించు",
    successAlert: "చెల్లింపు విజయవంతమైంది! ఆర్డర్ సృష్టించబడింది.",
    failedAlert: "చెల్లింపు విఫలమైంది",
    createFailAlert: "లావాదేవీ ఆర్డర్ సృష్టించడంలో విఫలమైంది"
  },
  'kn-IN': {
    empty: "ಚೆಕ್ಔಟ್ ಮಾಡಲು ಕಾರ್ಟ್ನಲ್ಲಿ ಯಾವುದೇ ವಸ್ತುಗಳಿಲ್ಲ",
    header: "ಚೆಕ್ಔಟ್",
    subHeader: "ಡೆಲಿವರಿ ಮತ್ತು ಪಾವತಿ ಆಯ್ಕೆಗಳು",
    deliveryMethod: "ಡೆಲಿವರಿ ವಿಧಾನ",
    pickupRadio: "🙋 ಸ್ವತಃ ಪಡೆದುಕೊಳ್ಳುವುದು",
    pickupDesc: "ರೈತರಿಂದ ನೇರವಾಗಿ ಉತ್ಪನ್ನಗಳನ್ನು ಪಡೆದುಕೊಳ್ಳಿ. (₹0 ಡೆಲಿವರಿ ಶುಲ್ಕ)",
    deliveryRadio: "🚚 ರೈತರಿಂದ ಡೆಲಿವರಿ",
    deliveryDesc: "ರೈತರು ನಿಮ್ಮ ವಿಳಾಸಕ್ಕೆ ತಾಜಾ ಉತ್ಪನ್ನಗಳನ್ನು ತಲುಪಿಸುತ್ತಾರೆ. (₹50 ಸ್ಥಿರ ಶುಲ್ಕ)",
    deliveryAddressHeader: "ಡೆಲಿವರಿ ವಿಳಾಸ",
    streetAddress: "ವಿಳಾಸ",
    lat: "ಅಕ್ಷಾಂಶ (GPS)",
    lng: "ರೇಖಾಂಶ (GPS)",
    paymentGateway: "ಪಾವತಿ ಗೇಟ್‌ವೇ ಆಯ್ಕೆಮಾಡಿ",
    razorpay: "Razorpay / Google Pay / ಕಾರ್ಡ್‌ಗಳು",
    instantBadge: "ತ್ವರಿತ ಪಾವತಿ",
    upi: "UPI ಡೈರೆಕ್ಟ್ (PhonePe, Paytm, BHIM)",
    processing: "ಪಾವತಿ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...",
    pay: "ಪಾವತಿಸಿ ₹",
    reviewOrder: "ಆರ್ಡರ್ ಪರಿಶೀಲಿಸಿ",
    itemsTotal: "ವಸ್ತುಗಳ ಒಟ್ಟು ಮೊತ್ತ",
    deliveryFee: "ಡೆಲಿವರಿ ಶುಲ್ಕ",
    grandTotal: "ಒಟ್ಟು ಮೊತ್ತ",
    modalTitle: "ಸುರಕ್ಷಿತ ಪಾವತಿ ಗೇಟ್‌ವೇ",
    modalSub: "ಫಾರ್ಮ್‌ಫಿನಿಟಿ ಪಾವತಿ",
    modalSandbox: "ಸಿಮ್ಯುಲೇಟೆಡ್ ಪಾವತಿ ಪರಿಸರ",
    orderId: "ಆರ್ಡರ್ ಐಡಿ",
    amountDue: "ಪಾವತಿಸಬೇಕಾದ ಒಟ್ಟು ಮೊತ್ತ",
    modalClick: "ಪಾವತಿ ಅನುಮೋದನೆಯನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಲು ಕೆಳಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ.",
    cancel: "ಪಾವತಿ ರದ್ದುಮಾಡಿ",
    approve: "ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅನುಮೋದಿಸಿ",
    successAlert: "ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿದೆ! ಆರ್ಡರ್ ರಚಿಸಲಾಗಿದೆ.",
    failedAlert: "ಪಾವತಿ ವಿಫಲವಾಗಿದೆ",
    createFailAlert: "ಪಾವತಿ ಆರ್ಡರ್ ರಚಿಸಲು ವಿಫಲವಾಗಿದೆ"
  },
  'ml-IN': {
    empty: "ചെക്ക്ഔട്ട് ചെയ്യാൻ കാർട്ടിൽ ഉൽപ്പന്നങ്ങളൊന്നുമില്ല",
    header: "ചെക്ക്ഔട്ട്",
    subHeader: "ഡെലിവറി & പേയ്‌മെന്റ് ഓപ്ഷനുകൾ",
    deliveryMethod: "ഡെലിവറി രീതി",
    pickupRadio: "🙋 ഉപഭോക്താവ് നേരിട്ട് എടുക്കൽ",
    pickupDesc: "കർഷകനിൽ നിന്ന് നേരിട്ട് ഉൽപ്പന്നങ്ങൾ കൈപ്പറ്റുക. (₹0 ഡെലിവറി നിരക്ക്)",
    deliveryRadio: "🚚 കർഷകന്റെ നേരിട്ടുള്ള ഡെലിവറി",
    deliveryDesc: "കർഷകൻ നിങ്ങളുടെ വിലാസത്തിൽ പുതിയ ഉൽപ്പന്നങ്ങൾ എത്തിക്കും. (₹50 നിരക്ക്)",
    deliveryAddressHeader: "ഡെലിവറി വിലാസം",
    streetAddress: "വിലാസം",
    lat: "അക്ഷാംശം (GPS)",
    lng: "രേഖാംശം (GPS)",
    paymentGateway: "പേയ്‌മെന്റ് ഗേറ്റ്‌വേ തിരഞ്ഞെടുക്കുക",
    razorpay: "Razorpay / Google Pay / കാർഡുകൾ",
    instantBadge: "പെട്ടെന്നുള്ള സെറ്റിൽമെന്റ്",
    upi: "UPI ഡയറക്ട് (PhonePe, Paytm, BHIM)",
    processing: "പേയ്‌മെന്റ് നടക്കുന്നു...",
    pay: "പണം അടയ്ക്കുക ₹",
    reviewOrder: "ആർഡർ പരിശോധിക്കുക",
    itemsTotal: "ഉൽപ്പന്നങ്ങളുടെ തുക",
    deliveryFee: "ഡെലിവറി നിരക്ക്",
    grandTotal: "ആകെ തുക",
    modalTitle: "സുരക്ഷിത പേയ്‌മെന്റ് ഗേറ്റ്‌വേ",
    modalSub: "ഫാംഫിниറ്റി ഇടപാട്",
    modalSandbox: "സിമുലേറ്റഡ് പേയ്‌മെന്റ് പരിസ്ഥിതി",
    orderId: "ഓർഡർ ഐഡി",
    amountDue: "അടയ്ക്കേണ്ട ആകെ തുക",
    modalClick: "പേയ്‌മെന്റ് സിമുലേഷൻ പൂർത്തിയാക്കാൻ താഴെ ക്ലിക്ക് ചെയ്യുക.",
    cancel: "പേയ്‌മെന്റ് റദ്ദാക്കുക",
    approve: "സ്ഥിരീകരിച്ച് അനുമതി നൽകുക",
    successAlert: "പേയ്‌മെന്റ് വിജയം! ഓർഡറുകൾ നിർമ്മിച്ചു.",
    failedAlert: "പേയ്‌മെന്റ് പരാജയം",
    createFailAlert: "ഇടപാട് ഓർഡർ നിർമ്മിക്കാൻ കഴിഞ്ഞില്ല"
  },
  'en-US': {
    empty: "No items in cart to checkout",
    header: "Checkout",
    subHeader: "Delivery & Payment Options",
    deliveryMethod: "Delivery Method",
    pickupRadio: "🙋 Customer Pickup",
    pickupDesc: "Collect your produce directly from the farmer. (₹0 delivery fee)",
    deliveryRadio: "🚚 Self-Delivery by Farmer",
    deliveryDesc: "Farmer will deliver fresh crops to your address. (₹50 flat fee)",
    deliveryAddressHeader: "Delivery Address",
    streetAddress: "Street Address",
    lat: "Latitude (GPS)",
    lng: "Longitude (GPS)",
    paymentGateway: "Select Payment Gateway",
    razorpay: "Razorpay / Google Pay / Cards",
    instantBadge: "Instant Settlement",
    upi: "UPI direct (PhonePe, Paytm, BHIM)",
    processing: "Processing transaction...",
    pay: "Pay ₹",
    reviewOrder: "Review Order",
    itemsTotal: "Items Total",
    deliveryFee: "Delivery Fee",
    grandTotal: "Grand Total",
    modalTitle: "RAZORPAY SECURE CHECKOUT",
    modalSub: "Farmfinity Transaction",
    modalSandbox: "Simulated Payment Sandbox Environment",
    orderId: "ORDER ID",
    amountDue: "TOTAL AMOUNT DUE",
    modalClick: "Click below to simulate credit card / UPI verification approval callback.",
    cancel: "Cancel Payment",
    approve: "Verify & Approve",
    successAlert: "Payment successful! Orders created.",
    failedAlert: "Payment placement failed",
    createFailAlert: "Failed to create transaction order"
  }
};

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, language } = useAuth();
  const navigate = useNavigate();

  const t = translations[language] || translations['en-US'];

  const [deliveryMethod, setDeliveryMethod] = useState('CUSTOMER_PICKUP'); // CUSTOMER_PICKUP or SELF_DELIVERY
  const [address, setAddress] = useState(user?.address || '');
  const [lat, setLat] = useState(user?.latitude || 11.0168);
  const [lng, setLng] = useState(user?.longitude || 76.9558);
  const [paymentGateway, setPaymentGateway] = useState('razorpay'); // razorpay, upi

  // Payment states
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);

  const deliveryFee = deliveryMethod === 'SELF_DELIVERY' ? 50 : 0;
  const grandTotal = cartTotal + deliveryFee;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setPaymentLoading(true);
    try {
      // Step 1: Create transaction order in backend
      const res = await axios.post(`/payments/create-order?amount=${grandTotal}`);
      setPaymentOrder(res.data);
      setPaymentLoading(false);
      setShowPaymentModal(true);
    } catch (err) {
      console.error(err);
      alert(t.createFailAlert);
      setPaymentLoading(false);
    }
  };

  const handleSimulatePaymentSuccess = async () => {
    setShowPaymentModal(false);
    setPaymentLoading(true);

    try {
      // Step 2: Confirm signature verification
      await axios.post(`/payments/verify?orderId=${paymentOrder.id}&paymentId=pay_sim_${Date.now()}&signature=sig_sim_${Date.now()}`);

      // Step 3: Place order on database
      const orderRes = await axios.post('/orders', {
        deliveryMethod,
        deliveryAddress: address,
        deliveryLat: parseFloat(lat),
        deliveryLng: parseFloat(lng),
        paymentId: paymentOrder.id,
        paymentStatus: 'PAID'
      });

      // Clear local cart context cache
      clearCart();
      
      alert(t.successAlert);
      
      // Navigate to order history or tracking page for first created order
      if (orderRes.data && orderRes.data.length > 0) {
        navigate(`/orders/tracking/${orderRes.data[0].id}`);
      } else {
        navigate('/consumer/dashboard');
      }
    } catch (err) {
      console.error(err);
      alert(t.failedAlert);
    } finally {
      setPaymentLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4>{t.empty}</h4>
      </div>
    );
  }

  return (
    <div className="container py-5 animate-fade-in">
      <h1 className="fw-bold text-success mb-4">{t.header}</h1>

      <div className="row g-4">
        {/* Checkout Details Form */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4 bg-white rounded-4">
            <h5 className="fw-bold text-success mb-4">{t.subHeader}</h5>

            <form onSubmit={handleCheckoutSubmit}>
              {/* Delivery method toggles */}
              <div className="mb-4">
                <label className="form-label small fw-bold">{t.deliveryMethod}</label>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className={`card p-3 border-2 h-100 cursor-pointer ${deliveryMethod === 'CUSTOMER_PICKUP' ? 'border-success bg-success bg-opacity-5' : ''}`} onClick={() => setDeliveryMethod('CUSTOMER_PICKUP')} style={{ cursor: 'pointer' }}>
                      <div className="form-check">
                        <input className="form-check-input" type="radio" checked={deliveryMethod === 'CUSTOMER_PICKUP'} readOnly />
                        <label className="form-check-label fw-bold">{t.pickupRadio}</label>
                      </div>
                      <p className="text-muted small mb-0 mt-1 ms-4">{t.pickupDesc}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className={`card p-3 border-2 h-100 cursor-pointer ${deliveryMethod === 'SELF_DELIVERY' ? 'border-success bg-success bg-opacity-5' : ''}`} onClick={() => setDeliveryMethod('SELF_DELIVERY')} style={{ cursor: 'pointer' }}>
                      <div className="form-check">
                        <input className="form-check-input" type="radio" checked={deliveryMethod === 'SELF_DELIVERY'} readOnly />
                        <label className="form-check-label fw-bold">{t.deliveryRadio}</label>
                      </div>
                      <p className="text-muted small mb-0 mt-1 ms-4">{t.deliveryDesc}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Address Details */}
              {deliveryMethod === 'SELF_DELIVERY' && (
                <div className="mb-4 animate-fade-in">
                  <h6 className="fw-bold mb-3">{t.deliveryAddressHeader}</h6>
                  <div className="mb-3">
                    <label className="form-label small text-muted">{t.streetAddress}</label>
                    <textarea className="form-control" rows="2" value={address} onChange={(e) => setAddress(e.target.value)} required></textarea>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small text-muted">{t.lat}</label>
                      <input type="number" step="0.0001" className="form-control" value={lat} onChange={(e) => setLat(e.target.value)} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small text-muted">{t.lng}</label>
                      <input type="number" step="0.0001" className="form-control" value={lng} onChange={(e) => setLng(e.target.value)} required />
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Methods */}
              <div className="mb-4">
                <label className="form-label small fw-bold">{t.paymentGateway}</label>
                <div className="d-flex flex-column gap-2">
                  <div className="form-check border p-3 rounded d-flex align-items-center gap-3">
                    <input className="form-check-input ms-1" type="radio" checked={paymentGateway === 'razorpay'} onChange={() => setPaymentGateway('razorpay')} id="pay_razorpay" />
                    <label className="form-check-label d-flex align-items-center gap-2" htmlFor="pay_razorpay">
                      <strong>{t.razorpay}</strong>
                      <span className="badge bg-primary small">{t.instantBadge}</span>
                    </label>
                  </div>
                  <div className="form-check border p-3 rounded d-flex align-items-center gap-3">
                    <input className="form-check-input ms-1" type="radio" checked={paymentGateway === 'upi'} onChange={() => setPaymentGateway('upi')} id="pay_upi" />
                    <label className="form-check-label" htmlFor="pay_upi">
                      <strong>{t.upi}</strong>
                    </label>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-success btn-primary-custom w-100 rounded-pill py-2 fw-bold" disabled={paymentLoading}>
                {paymentLoading ? t.processing : `${t.pay}${grandTotal.toFixed(2)}`}
              </button>
            </form>
          </div>
        </div>

        {/* Order review side card */}
        <div className="col-lg-4">
          <div className="card glass-panel border-0 p-4 shadow-sm">
            <h5 className="fw-bold text-success mb-3">{t.reviewOrder}</h5>
            <div className="d-flex flex-column gap-3 mb-4" style={{ maxHeight: '250px', overflowY: 'auto' }}>
              {cartItems.map(item => (
                <div className="d-flex justify-content-between align-items-center small" key={item.id}>
                  <div>
                    <strong className="text-dark">{item.product.name}</strong>
                    <div className="text-muted">{item.quantity} {item.product.unit} &times; ₹{item.product.pricePerUnit}</div>
                  </div>
                  <span className="fw-bold text-success">₹{(item.product.pricePerUnit * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <hr />
            <div className="d-flex justify-content-between mb-2 small text-muted">
              <span>{t.itemsTotal}</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between mb-2 small text-muted">
              <span>{t.deliveryFee}</span>
              <span>₹{deliveryFee}</span>
            </div>
            <div className="d-flex justify-content-between mb-0 mt-3">
              <strong className="fs-5">{t.grandTotal}</strong>
              <strong className="fs-5 text-success">₹{grandTotal.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Razorpay Payment Gateway Modal */}
      {showPaymentModal && paymentOrder && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="bg-dark text-white p-4 d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="m-0 text-muted small">{t.modalTitle}</h6>
                  <h4 className="m-0 fw-bold">{t.modalSub}</h4>
                </div>
                <span className="fs-3">💳</span>
              </div>
              <div className="modal-body p-4 bg-light text-center">
                <p className="text-muted small">{t.modalSandbox}</p>
                <div className="bg-white p-3 rounded border mb-4">
                  <div className="small text-muted mb-1">{t.orderId}</div>
                  <strong className="text-dark d-block mb-3">{paymentOrder.id}</strong>
                  <div className="small text-muted mb-1">{t.amountDue}</div>
                  <strong className="text-success fs-3">₹{grandTotal.toFixed(2)}</strong>
                </div>

                <p className="small text-muted mb-4">{t.modalClick}</p>

                <div className="d-flex gap-3 justify-content-center">
                  <button className="btn btn-danger rounded-pill px-4" onClick={() => setShowPaymentModal(false)}>{t.cancel}</button>
                  <button className="btn btn-success rounded-pill px-4 fw-bold" onClick={handleSimulatePaymentSuccess}>{t.approve}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
