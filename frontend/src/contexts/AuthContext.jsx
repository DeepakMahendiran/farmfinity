import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

// Configure axios base url to ease requests
axios.defaults.baseURL = '/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify/load profile
      axios.get('/users/profile')
        .then(res => {
          setUser(res.data);
          if (res.data.language) {
            setLanguage(res.data.language);
            localStorage.setItem('user_lang', res.data.language);
            localStorage.setItem('farmer_lang', res.data.language);
            localStorage.setItem('consumer_lang', res.data.language);
          }
        })
        .catch(err => {
          console.error("Session expired:", err);
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await axios.post('/auth/login', { email, password });
      const { token: jwtToken, id, name, role, phone, address, latitude, longitude, isVerified, language } = res.data;
      localStorage.setItem('token', jwtToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
      setToken(jwtToken);
      if (language) {
        if (role === 'ROLE_FARMER') {
          localStorage.setItem('farmer_lang', language);
        } else if (role === 'ROLE_CONSUMER') {
          localStorage.setItem('consumer_lang', language);
        }
      }
      setUser({ id, email, name, role, phone, address, latitude, longitude, isVerified, language });
      return { success: true, role };
    } catch (err) {
      console.error("Login error details:", err);
      return {
        success: false,
        message: err.response?.data?.message || err.message || "Invalid credentials. Please try again."
      };
    }
  };

  const register = async (signUpData) => {
    try {
      await axios.post('/auth/register', signUpData);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Registration failed. Try again."
      };
    }
  };

  const [language, setLanguage] = useState(
    localStorage.getItem('user_lang') || 
    localStorage.getItem('farmer_lang') || 
    localStorage.getItem('consumer_lang') || 
    'ta-IN' // Default to Tamil
  );

  const changeLanguage = async (langCode) => {
    setLanguage(langCode);
    localStorage.setItem('user_lang', langCode);
    localStorage.setItem('farmer_lang', langCode);
    localStorage.setItem('consumer_lang', langCode);

    if (token) {
      try {
        const res = await axios.put('/users/profile', { language: langCode });
        setUser(res.data);
      } catch (err) {
        console.error("Failed to update language on backend profile:", err);
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await axios.put('/users/profile', profileData);
      setUser(res.data);
      if (res.data.language) {
        setLanguage(res.data.language);
        localStorage.setItem('user_lang', res.data.language);
        localStorage.setItem('farmer_lang', res.data.language);
        localStorage.setItem('consumer_lang', res.data.language);
      }
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Update profile failed." };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, language, changeLanguage }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
