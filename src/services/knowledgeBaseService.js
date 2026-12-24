// Knowledge Base service — backed by the Spring Boot /api/kb endpoints.
// Falls back to client-side scoring for suggested articles if the AI endpoint
// returns no matches.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';
const TOKEN_KEY = 'supportpilot_token';

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API_URL}${path}`, {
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
    const err = new Error(data?.message || 'Knowledge base request failed.');
    err.response = { status: res.status, data };
    throw err;
  }
  return data;
}

function scoreArticle(article, ticket) {
  let score = 0;
  const ticketText = `${ticket.title || ticket.subject || ''} ${ticket.description || ''}`.toLowerCase();
  const articleText = `${article.title || ''} ${article.content || ''}`.toLowerCase();

  if (ticket.category && article.category && ticket.category.toLowerCase() === article.category.toLowerCase()) {
    score += 3;
  }

  const words = new Set(
    ticketText
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3)
  );
  words.forEach((word) => {
    if (articleText.includes(word)) score += 1;
  });

  return score;
}

export const knowledgeBaseService = {
  getArticles: async () => {
    const articles = await request('/kb');
    return Array.isArray(articles) ? articles : [];
  },

  createArticle: async (articleData) => request('/kb', {
    method: 'POST',
    body: JSON.stringify(articleData),
  }),

  updateArticle: async (articleId, articleData) => request(`/kb/${articleId}`, {
    method: 'PUT',
    body: JSON.stringify(articleData),
  }),

  deleteArticle: async (articleId) => request(`/kb/${articleId}`, {
    method: 'DELETE',
  }),

  getSuggestedArticles: async (ticket, limit = 3) => {
    if (!ticket) return [];
    if (ticket.id) {
      try {
        const suggested = await request(`/kb/suggest?ticketId=${encodeURIComponent(ticket.id)}&limit=${limit}`);
        if (Array.isArray(suggested) && suggested.length > 0) return suggested;
      } catch {
        // Fall through to keyword scoring.
      }
    }
    try {
      const articles = await knowledgeBaseService.getArticles();
      return articles
        .map((article) => ({ article, score: scoreArticle(article, ticket) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ article }) => article);
    } catch {
      return [];
    }
  },
};

export default knowledgeBaseService;
