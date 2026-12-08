import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  SEED_USERS,
  SEED_PROFESSIONALS,
  SEED_INCOMING_REQUESTS,
  SEED_SENT_REQUESTS,
  SEED_CHATS,
  DEFAULT_AVATAR_SVG
} from '../data/seedData';
import { findSubCategoryByName } from '../data/categories';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  USERS: 'infs_users_v1',
  INCOMING: 'infs_incoming_v1',
  SENT: 'infs_sent_v1',
  CHATS: 'infs_chats_v1'
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function nowTimestamp() {
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 5);
  return `${date} ${time}`;
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(() => loadJson(STORAGE_KEYS.USERS, SEED_USERS));
  const [incomingRequests, setIncomingRequests] = useState(() =>
    loadJson(STORAGE_KEYS.INCOMING, SEED_INCOMING_REQUESTS)
  );
  const [sentRequests, setSentRequests] = useState(() =>
    loadJson(STORAGE_KEYS.SENT, SEED_SENT_REQUESTS)
  );
  const [chats, setChats] = useState(() => loadJson(STORAGE_KEYS.CHATS, SEED_CHATS));
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('authToken') || '');

  useEffect(() => {
    saveJson(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.INCOMING, incomingRequests);
  }, [incomingRequests]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.SENT, sentRequests);
  }, [sentRequests]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.CHATS, chats);
  }, [chats]);

  // Listen for auth-changed events (used by Selenium test session resets and Google popup auth)
  useEffect(() => {
    const syncAuth = () => {
      setAuthToken(localStorage.getItem('authToken') || '');
      setUsers(loadJson(STORAGE_KEYS.USERS, SEED_USERS));
    };
    window.addEventListener('auth-changed', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('auth-changed', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const currentUser = useMemo(() => {
    if (!authToken) return null;
    return users.find((u) => u.email.toLowerCase() === authToken.toLowerCase() || u.id === authToken) || null;
  }, [authToken, users]);

  const setSession = useCallback((user) => {
    if (user) {
      localStorage.setItem('authToken', user.email);
      localStorage.setItem('authRole', user.role || 'seeker');
      setAuthToken(user.email);
    } else {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authRole');
      setAuthToken('');
    }
    window.dispatchEvent(new Event('auth-changed'));
  }, []);

  const signIn = useCallback(
    (email, password) => {
      const normalized = (email || '').trim().toLowerCase();
      const matched = users.find((u) => u.email.toLowerCase() === normalized);
      if (!matched || matched.password !== password) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      setSession(matched);
      return { ok: true, user: matched };
    },
    [users, setSession]
  );

  const signInWithGoogle = useCallback(
    (email, displayName) => {
      const normalized = (email || '').trim().toLowerCase();
      if (!normalized) return { ok: false, error: 'Email is required.' };
      let existing = users.find((u) => u.email.toLowerCase() === normalized);
      if (!existing) {
        const prefix = normalized.split('@')[0];
        existing = {
          id: `user-${Date.now()}`,
          numericId: users.length + 10,
          email: normalized,
          password: '',
          greetingName: prefix,
          displayName: displayName || prefix,
          role: 'seeker',
          gender: '',
          countryCode: 'LK',
          country: 'Sri Lanka',
          city: 'Colombo',
          bio: '',
          avatarUrl: DEFAULT_AVATAR_SVG((displayName || prefix).slice(0, 2).toUpperCase(), '#2563eb'),
          specialties: [],
          tags: [],
          experienceYears: '',
          hourlyRate: '',
          rateCurrency: 'LKR',
          serviceRadiusKm: '15',
          primaryWorkArea: '',
          preferredSurroundingAreas: '',
          serviceLocation: null,
          lastWorks: [],
          preferredWorks: [],
          acceptedSeekerTerms: true,
          acceptedProfessionalTerms: false
        };
        const nextUsers = [...users, existing];
        saveJson(STORAGE_KEYS.USERS, nextUsers);
        setUsers(nextUsers);
      }
      setSession(existing);
      return { ok: true, user: existing };
    },
    [users, setSession]
  );

  const signOut = useCallback(() => {
    setSession(null);
  }, [setSession]);

  const isEmailRegistered = useCallback(
    (email) => {
      const normalized = (email || '').trim().toLowerCase();
      return users.some((u) => u.email.toLowerCase() === normalized);
    },
    [users]
  );

  const registerAccount = useCallback(
    (payload) => {
      const normalized = (payload.email || '').trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const prefix = normalized.split('@')[0];
      const specialties = [];
      if (payload.category && payload.subCategory) {
        const found = findSubCategoryByName(payload.category, payload.subCategory);
        specialties.push({
          category: payload.category,
          subCategory: payload.subCategory,
          subCategoryId: found ? found.subCategory.id : ''
        });
      }
      const newUser = {
        id: `user-${Date.now()}`,
        numericId: users.length + 10,
        email: normalized,
        password: payload.password,
        greetingName: payload.displayName?.trim() || prefix,
        displayName: payload.displayName?.trim() || prefix,
        role: payload.role || 'seeker',
        gender: payload.gender || '',
        countryCode: payload.countryCode || 'LK',
        country: payload.country || 'Sri Lanka',
        city: payload.city || '',
        bio: payload.bio || '',
        avatarUrl:
          payload.avatarUrl ||
          DEFAULT_AVATAR_SVG((payload.displayName || prefix).slice(0, 2).toUpperCase(), '#2563eb'),
        specialties,
        tags: [],
        experienceYears: payload.experienceYears || '',
        hourlyRate: payload.hourlyRate || '',
        rateCurrency: payload.rateCurrency || 'LKR',
        serviceRadiusKm: payload.serviceRadiusKm || '15',
        primaryWorkArea: payload.primaryWorkArea || '',
        preferredSurroundingAreas: payload.preferredSurroundingAreas || '',
        serviceLocation: payload.serviceLocation || null,
        lastWorks: [],
        preferredWorks: [],
        acceptedSeekerTerms: true,
        acceptedProfessionalTerms: payload.role === 'both' || payload.role === 'professional'
      };
      const nextUsers = [...users, newUser];
      saveJson(STORAGE_KEYS.USERS, nextUsers);
      setUsers(nextUsers);
      setSession(newUser);
      return { ok: true, user: newUser };
    },
    [users, setSession]
  );

  const updateCurrentUserProfile = useCallback(
    (updates) => {
      if (!currentUser) return { ok: false, error: 'You must be signed in.' };
      const updatedUser = { ...currentUser, ...updates };
      const nextUsers = users.map((u) => (u.id === currentUser.id ? updatedUser : u));
      saveJson(STORAGE_KEYS.USERS, nextUsers);
      setUsers(nextUsers);
      if (updates.role) {
        localStorage.setItem('authRole', updates.role);
      }
      return { ok: true, user: updatedUser };
    },
    [currentUser, users]
  );

  const sendMessageRequest = useCallback(
    ({ professional, purpose, service, message }) => {
      const req = {
        id: `sent-${Date.now()}`,
        date: todayIso(),
        recipientId: professional.id,
        recipientUserId: professional.userId || 300,
        recipientName: professional.displayName,
        purpose,
        service,
        message: message.trim(),
        status: 'pending',
        chatId: null
      };
      setSentRequests((prev) => [req, ...prev]);
      return req;
    },
    []
  );

  const approveIncomingRequest = useCallback((requestId) => {
    setIncomingRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const chatId = req.chatId || `chat-${req.seekerUserId || Date.now()}`;
        setChats((prevChats) => {
          if (prevChats.some((c) => c.id === chatId)) return prevChats;
          const initials = (req.seekerName || 'US')
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          return [
            {
              id: chatId,
              peerUserId: req.seekerUserId || Math.floor(300 + Math.random() * 500),
              peerName: req.seekerName,
              peerSubtitle: req.service || req.purpose,
              avatarUrl: DEFAULT_AVATAR_SVG(initials, '#2563eb'),
              messages: [
                {
                  id: `m-${Date.now()}`,
                  sender: 'peer',
                  text: req.message,
                  timestamp: nowTimestamp()
                }
              ]
            },
            ...prevChats
          ];
        });
        return { ...req, status: 'approved', chatId };
      })
    );
  }, []);

  const rejectIncomingRequest = useCallback((requestId) => {
    setIncomingRequests((prev) =>
      prev.map((req) => (req.id === requestId ? { ...req, status: 'rejected' } : req))
    );
  }, []);

  const sendChatMessage = useCallback((chatId, text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text: trimmed,
                  timestamp: nowTimestamp()
                }
              ]
            }
          : c
      )
    );
  }, []);

  // Build searchable professional catalog (Seeded professionals + any registered professional/both users)
  const professionals = useMemo(() => {
    const seededEmails = new Set(SEED_PROFESSIONALS.map((p) => p.email.toLowerCase()));
    const userPros = users
      .filter((u) => (u.role === 'professional' || u.role === 'both') && !seededEmails.has(u.email.toLowerCase()))
      .filter((u) => u.specialties && u.specialties.length > 0 && u.id !== 'user-1')
      .map((u) => {
        const primary = u.specialties[0];
        return {
          id: u.id,
          userId: u.numericId || 400,
          email: u.email,
          displayName: u.displayName,
          role: u.role,
          gender: u.gender,
          countryCode: u.countryCode || 'LK',
          country: u.country || 'Sri Lanka',
          city: u.city || u.primaryWorkArea || 'Colombo',
          primaryWorkArea: u.primaryWorkArea || u.city || 'Colombo',
          preferredSurroundingAreas: u.preferredSurroundingAreas || '',
          category: primary.category,
          subCategory: primary.subCategory,
          subCategoryId: primary.subCategoryId || '',
          specialties: u.specialties,
          experienceYears: Number(u.experienceYears) || 1,
          hourlyRate: Number(u.hourlyRate) || 0,
          rateCurrency: u.rateCurrency || 'LKR',
          rating: 4.8,
          reviewCount: 1,
          serviceRadiusKm: Number(u.serviceRadiusKm) || 15,
          serviceLocation: u.serviceLocation || { lat: 6.9271, lng: 79.8612 },
          tags: u.tags || [],
          bio: u.bio || '',
          avatarUrl: u.avatarUrl,
          lastWorks: u.lastWorks || [],
          preferredWorks: u.preferredWorks || []
        };
      });
    return [...SEED_PROFESSIONALS, ...userPros];
  }, [users]);

  const value = {
    users,
    currentUser,
    professionals,
    incomingRequests,
    sentRequests,
    chats,
    signIn,
    signInWithGoogle,
    signOut,
    isEmailRegistered,
    registerAccount,
    updateCurrentUserProfile,
    sendMessageRequest,
    approveIncomingRequest,
    rejectIncomingRequest,
    sendChatMessage
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
