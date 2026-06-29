import React from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

// Multilingual translations for Shopping Cart
const translations = {
  'ta-IN': {
    emptyHeader: "உங்கள் வண்டி காலியாக உள்ளது",
    emptyDesc: "புதிய இயற்கை தயாரிப்புகளைக் கண்டறிய சந்தையை உலாவுங்கள்.",
    goToMarket: "சந்தைக்குச் செல்லவும்",
    cartHeader: "கூடை / வண்டி",
    listTitle: "பொருட்களின் பட்டியல்",
    clearAll: "அனைத்தையும் நீக்கு",
    product: "தயாரிப்பு",
    price: "விலை",
    quantity: "அளவு",
    total: "மொத்தம்",
    action: "செயல்",
    by: "வழங்குபவர்:",
    summary: "சுருக்கம்",
    subtotal: "கூட்டுத்தொகை",
    deliveryFee: "விநியோக கட்டணம்",
    calcAtCheckout: "பணம் செலுத்தும் போது கணக்கிடப்படும்",
    estimatedTotal: "மதிப்பிடப்பட்ட மொத்தம்",
    proceed: "பணம் செலுத்த செல்லவும்",
    continue: "தொடர்ந்து வாங்கவும்"
  },
  'hi-IN': {
    emptyHeader: "आपकी कार्ट खाली है",
    emptyDesc: "ताजे जैविक उत्पादों की खोज के लिए मार्केटप्लेस ब्राउज़ करें।",
    goToMarket: "मार्केटप्लेस पर जाएं",
    cartHeader: "शॉपिंग कार्ट",
    listTitle: "सामग्री सूची",
    clearAll: "सभी साफ़ करें",
    product: "उत्पाद",
    price: "कीमत",
    quantity: "मात्रा",
    total: "कुल",
    action: "कार्रवाई",
    by: "द्वारा:",
    summary: "सारांश",
    subtotal: "उप-योग",
    deliveryFee: "वितरण शुल्क",
    calcAtCheckout: "चेकआउट पर गिना जाएगा",
    estimatedTotal: "अनुमानित कुल",
    proceed: "चेकआउट के लिए आगे बढ़ें",
    continue: "खरीदारी जारी रखें"
  },
  'te-IN': {
    emptyHeader: "మీ కార్ట్ ఖాళీగా ఉంది",
    emptyDesc: "తాజా సేంద్రీయ ఉత్పత్తులను కనుగొనడానికి మార్కెట్‌ను బ్రౌజ్ చేయండి.",
    goToMarket: "మార్కెట్‌కు వెళ్ళండి",
    cartHeader: "షాపింగ్ కార్ట్",
    listTitle: "వస్తువుల జాబితా",
    clearAll: "అన్నీ తొలగించు",
    product: "పంట",
    price: "ధర",
    quantity: "పరిమాణం",
    total: "మొత్తం",
    action: "చర్య",
    by: "రైతు:",
    summary: "సారాంశం",
    subtotal: "ఉప-మొత్తం",
    deliveryFee: "డెలివరీ ఛార్జ్",
    calcAtCheckout: "చెక్అవుట్ వద్ద లెక్కించబడుతుంది",
    estimatedTotal: "అంచనా మొత్తం",
    proceed: "చెక్అవుట్ చేయండి",
    continue: "షాపింగ్ కొనసాగించండి"
  },
  'kn-IN': {
    emptyHeader: "ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ",
    emptyDesc: "ತಾಜಾ ಸಾವಯವ ಉತ್ಪನ್ನಗಳನ್ನು ಅನ್ವೇಷಿಸಲು ಮಾರುಕಟ್ಟೆಯನ್ನು ವೀಕ್ಷಿಸಿ.",
    goToMarket: "ಮಾರುಕಟ್ಟೆಗೆ ಹೋಗಿ",
    cartHeader: "ಶಾಪಿಂಗ್ ಕಾರ್ಟ್",
    listTitle: "ಪಟ್ಟಿ",
    clearAll: "ಎಲ್ಲವನ್ನೂ ಅಳಿಸು",
    product: "ಉತ್ಪನ್ನ",
    price: "ಬೆಲೆ",
    quantity: "ಪ್ರಮಾಣ",
    total: "ಒಟ್ಟು",
    action: "ಕ್ರಮ",
    by: "ರೈತ:",
    summary: "ಸಾರಾಂಶ",
    subtotal: "ಉಪ-ಮೊತ್ತ",
    deliveryFee: "ಡೆಲಿವರಿ ಶುಲ್ಕ",
    calcAtCheckout: "ಚೆಕ್ಔಟ್ನಲ್ಲಿ ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ",
    estimatedTotal: "ಅಂದಾಜು ಒಟ್ಟು",
    proceed: "ಚೆಕ್ಔಟ್ಗೆ ಮುಂದುವರಿಯಿರಿ",
    continue: "ಖರೀದಿ ಮುಂದುವರಿಸಿ"
  },
  'ml-IN': {
    emptyHeader: "നിങ്ങളുടെ കാർട്ട് ശൂന്യമാണ്",
    emptyDesc: "ജൈവ ഉൽപ്പന്നങ്ങൾ കണ്ടെത്താൻ വിപണി സന്ദർശിക്കുക.",
    goToMarket: "വിപണിയിലേക്ക് പോകുക",
    cartHeader: "ഷോപ്പിംഗ് കാർട്ട്",
    listTitle: "ഉൽപ്പന്നങ്ങളുടെ പട്ടിക",
    clearAll: "എല്ലാം ഒഴിവാക്കുക",
    product: "ഉൽപ്പന്നം",
    price: "വില",
    quantity: "അളവ്",
    total: "ആകെ",
    action: "നടപടി",
    by: "ഉത്പാദകൻ:",
    summary: "ആകെ വിവരങ്ങൾ",
    subtotal: "ഉപതുക",
    deliveryFee: "ഡെലിവറി ചാർജ്ജ്",
    calcAtCheckout: "ചെക്ക്ഔട്ടിൽ കണക്കാക്കും",
    estimatedTotal: "ആകെ കണക്കാക്കുന്ന തുക",
    proceed: "ചെക്ക്ഔട്ടിലേക്ക് പോകുക",
    continue: "ഷോപ്പിംഗ് തുടരുക"
  },
  'en-US': {
    emptyHeader: "Your Cart is Empty",
    emptyDesc: "Browse the marketplace to discover fresh organic products.",
    goToMarket: "Go to Marketplace",
    cartHeader: "Shopping Cart",
    listTitle: "Items List",
    clearAll: "Clear All",
    product: "Product",
    price: "Price",
    quantity: "Quantity",
    total: "Total",
    action: "Action",
    by: "By:",
    summary: "Summary",
    subtotal: "Subtotal",
    deliveryFee: "Delivery Fee",
    calcAtCheckout: "Calculated at checkout",
    estimatedTotal: "Estimated Total",
    proceed: "Proceed to Checkout",
    continue: "Continue Shopping"
  }
};

export default function Cart() {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { language } = useAuth();

  const t = translations[language] || translations['en-US'];

  const handleQtyChange = (itemId, currentQty, amount) => {
    const newQty = currentQty + amount;
    if (newQty > 0) {
      updateQuantity(itemId, newQty);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container py-5 text-center animate-fade-in">
        <div className="p-5 glass-panel bg-white rounded-4">
          <span className="fs-1">🛒</span>
          <h2 className="fw-bold mt-3">{t.emptyHeader}</h2>
          <p className="text-muted">{t.emptyDesc}</p>
          <Link to="/marketplace" className="btn btn-success rounded-pill px-4 fw-bold mt-2">{t.goToMarket}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5 animate-fade-in">
      <h1 className="fw-bold text-success mb-4">{t.cartHeader}</h1>

      <div className="row g-4">
        {/* Cart items list */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4 bg-white rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold m-0">{t.listTitle} ({cartItems.length})</h5>
              <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={clearCart}>{t.clearAll}</button>
            </div>

            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>{t.product}</th>
                    <th>{t.price}</th>
                    <th className="text-center">{t.quantity}</th>
                    <th className="text-end">{t.total}</th>
                    <th className="text-center">{t.action}</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map(item => {
                    const hasImage = item.product.images && item.product.images.length > 0;
                    const imgUrl = hasImage ? item.product.images[0].imageUrl : "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
                    
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center gap-3">
                            <img 
                              src={imgUrl} 
                              className="rounded object-fit-cover" 
                              style={{ width: '50px', height: '50px' }} 
                              alt={item.product.name} 
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
                              }}
                            />
                            <div>
                              <strong className="text-dark d-block">{item.product.name}</strong>
                              <span className="text-success small">{t.by} {item.product.farmer.name}</span>
                            </div>
                          </div>
                        </td>
                        <td>₹{item.product.pricePerUnit}/{item.product.unit}</td>
                        <td>
                          <div className="d-flex justify-content-center align-items-center gap-2">
                            <button className="btn btn-sm btn-outline-success rounded-circle" onClick={() => handleQtyChange(item.id, item.quantity, -1.0)}>-</button>
                            <span className="fw-semibold px-2">{item.quantity}</span>
                            <button className="btn btn-sm btn-outline-success rounded-circle" onClick={() => handleQtyChange(item.id, item.quantity, 1.0)}>+</button>
                          </div>
                        </td>
                        <td className="text-end fw-bold text-success">₹{(item.product.pricePerUnit * item.quantity).toFixed(2)}</td>
                        <td className="text-center">
                          <button className="btn btn-sm btn-outline-danger border-0" onClick={() => removeFromCart(item.id)}>
                            <i className="bi bi-trash3-fill"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="col-lg-4">
          <div className="card glass-panel border-0 p-4 shadow-sm h-100">
            <h5 className="fw-bold text-success mb-4">{t.summary}</h5>
            <div className="d-flex justify-content-between mb-2 small text-muted">
              <span>{t.subtotal}</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between mb-3 small text-muted">
              <span>{t.deliveryFee}</span>
              <span>{t.calcAtCheckout}</span>
            </div>
            <hr />
            <div className="d-flex justify-content-between mb-4">
              <strong className="fs-5">{t.estimatedTotal}</strong>
              <strong className="fs-5 text-success">₹{cartTotal.toFixed(2)}</strong>
            </div>

            <Link to="/checkout" className="btn btn-success btn-primary-custom w-100 rounded-pill py-2 text-center fw-bold">
              {t.proceed}
            </Link>
            <Link to="/marketplace" className="btn btn-link text-success text-center w-100 mt-2 small text-decoration-none">
              {t.continue}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
