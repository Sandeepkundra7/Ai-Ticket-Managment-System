// Admin service — talks to the Spring Boot backend via authService,
// ticketService, knowledgeBaseService, and /api/settings.

import { authService } from './authService';
import { ticketService } from './ticketService';
import { knowledgeBaseService } from './knowledgeBaseService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';
const TOKEN_KEY = 'supportpilot_token';

async function settingsRequest(options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API_URL}/settings`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.message || 'Settings request failed.');
  }
  return data;
}

export const adminService = {
  // Dashboard
  getDashboardStats: async () => {
    const tickets = await ticketService.getAllTickets();
    const users = await authService.getAllUsers();

    const openTickets = tickets.filter((t) => t.status === 'open').length;
    const resolvedTickets = tickets.filter((t) => t.status === 'resolved').length;
    const slaBreached = tickets.filter((t) => t.status === 'open' && t.priority === 'High').length;
    const aiResolved = tickets.filter((t) => t.status === 'resolved' && t.aiClassified).length;

    return {
      totalTickets: tickets.length,
      openTickets,
      resolvedTickets,
      slaBreached,
      totalUsers: users.length,
      aiResolved,
    };
  },

  getRecentTickets: async () => {
    const tickets = await ticketService.getAllTickets();
    const users = await authService.getAllUsers();
    const userNameById = new Map(users.map((u) => [u.id, u.name]));

    return [...tickets]
      .sort((a, b) => new Date(b.createdAtISO || b.createdAt) - new Date(a.createdAtISO || a.createdAt))
      .slice(0, 5)
      .map((t) => ({
        ...t,
        raisedBy: t.raisedBy || userNameById.get(t.userId) || 'Unknown',
      }));
  },

  // User Management
  getAllUsers: async () => authService.getAllUsers(),

  createUser: async (userData) => authService.createUser(userData),

  updateUser: async (userId, userData) => authService.updateUser(userId, userData),

  deleteUser: async (userId) => authService.deleteUser(userId),

  toggleUserStatus: async (userId) => authService.toggleUserStatus(userId),

  // Ticket Monitoring
  getAllTickets: async () => ticketService.getAllTickets(),

  reassignTicket: async (ticketId, agentId) => ticketService.reassignTicket(ticketId, agentId),

  escalateTicket: async (ticketId) => ticketService.escalateTicket(ticketId),

  // Reports
  getReports: async (filters = {}) => {
    const tickets = await ticketService.getAllTickets();
    const byCategory = {};
    tickets.forEach((t) => {
      const key = t.category || 'Uncategorized';
      byCategory[key] = (byCategory[key] || 0) + 1;
    });
    return {
      filters,
      totalTickets: tickets.length,
      resolved: tickets.filter((t) => t.status === 'resolved').length,
      byCategory,
    };
  },

  // Knowledge Base (delegates to the shared service also used by Employee/Support)
  getKnowledgeBaseArticles: async () => knowledgeBaseService.getArticles(),

  createKnowledgeBaseArticle: async (articleData) => knowledgeBaseService.createArticle(articleData),

  updateKnowledgeBaseArticle: async (articleId, articleData) =>
    knowledgeBaseService.updateArticle(articleId, articleData),

  deleteKnowledgeBaseArticle: async (articleId) => knowledgeBaseService.deleteArticle(articleId),

  // System Settings
  getSystemSettings: async () => settingsRequest(),

  updateSystemSettings: async (settingsData) => settingsRequest({
    method: 'PUT',
    body: JSON.stringify(settingsData),
  }),

  // Profile
  getAdminProfile: async () => {
    const stored = localStorage.getItem('supportpilot_user');
    if (!stored) throw new Error('No session');
    return JSON.parse(stored);
  },

  updateAdminProfile: async (profileData) => {
    const stored = JSON.parse(localStorage.getItem('supportpilot_user') || 'null');
    if (!stored) throw new Error('No session');
    return authService.updateProfile(stored.id, profileData);
  },
};

export default adminService;
