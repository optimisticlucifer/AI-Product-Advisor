import { generateId } from '../utils/helpers';
class ConversationContextManager {
  constructor() {
    this.messages = [];
    this.userPreferences = {};
    this.sessionId = generateId();
    this.startTime = new Date();
    this.maxHistoryLength = 20;
  }
  addMessage(role, content, metadata = {}) {
    if (!role || !content) {
      throw new Error('Role and content are required');
    }
    const message = {
      id: generateId(),
      role: role.toLowerCase(),
      content: content.trim(),
      timestamp: new Date(),
      metadata: {
        ...metadata,
        sessionId: this.sessionId
      }
    };
    this.messages.push(message);
    if (this.messages.length > this.maxHistoryLength) {
      this.messages = this.messages.slice(-this.maxHistoryLength);
    }
    this._extractPreferences(message);
    return message;
  }
  getHistory(limit = null) {
    const history = limit ? this.messages.slice(-limit) : this.messages;
    return history.map(msg => ({
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp
    }));
  }
  getFormattedHistory(limit = 6) {
    return this.getHistory(limit).map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }
  addUserQuery(query) {
    return this.addMessage('user', query, {
      type: 'query',
      queryLength: query.length
    });
  }
  addAssistantResponse(recommendations, context = '') {
    const responseContent = this._formatAssistantResponse(recommendations, context);
    return this.addMessage('assistant', responseContent, {
      type: 'recommendation',
      recommendationCount: recommendations.length,
      context: context
    });
  }
  updatePreferences(preferences) {
    this.userPreferences = {
      ...this.userPreferences,
      ...preferences,
      lastUpdated: new Date()
    };
  }
  getPreferences() {
    return { ...this.userPreferences };
  }
  isFollowUpQuery(query) {
    if (this.messages.length === 0) {
      return false;
    }
    const queryLower = query.toLowerCase();
    const followUpIndicators = [
      'what about',
      'how about',
      'any other',
      'something else',
      'different',
      'alternative',
      'cheaper',
      'more expensive',
      'better',
      'similar',
      'like that',
      'those',
      'them',
      'it',
      'this one',
      'that one'
    ];
    return followUpIndicators.some(indicator => queryLower.includes(indicator));
  }
  getContextSummary() {
    if (this.messages.length === 0) {
      return 'New conversation started.';
    }
    const userQueries = this.messages.filter(msg => msg.role === 'user');
    const preferences = this.getPreferences();
    let summary = `Conversation with ${userQueries.length} user queries. `;
    if (Object.keys(preferences).length > 0) {
      summary += `User preferences: ${JSON.stringify(preferences)}. `;
    }
    const lastQuery = userQueries[userQueries.length - 1];
    if (lastQuery) {
      summary += `Last query: "${lastQuery.content.substring(0, 100)}..."`;
    }
    return summary;
  }
  clearHistory() {
    this.messages = [];
    this.userPreferences = {};
    this.sessionId = generateId();
    this.startTime = new Date();
  }
  getStats() {
    const userMessages = this.messages.filter(msg => msg.role === 'user');
    const assistantMessages = this.messages.filter(msg => msg.role === 'assistant');
    return {
      sessionId: this.sessionId,
      startTime: this.startTime,
      duration: Date.now() - this.startTime.getTime(),
      totalMessages: this.messages.length,
      userMessages: userMessages.length,
      assistantMessages: assistantMessages.length,
      preferences: Object.keys(this.userPreferences).length,
      lastActivity: this.messages.length > 0 ? this.messages[this.messages.length - 1].timestamp : null
    };
  }
  _extractPreferences(message) {
    if (message.role !== 'user') return;
    const content = message.content.toLowerCase();
    const preferences = {};
    const budgetMatches = content.match(/under (\d+)|below (\d+)|less than (\d+)|budget.*?(\d+)/);
    if (budgetMatches) {
      const budget = parseInt(budgetMatches.find(match => match && !isNaN(parseInt(match))));
      if (budget) {
        preferences.maxBudget = budget;
      }
    }
    const conditions = [
      'pain', 'stress', 'relaxation', 'massage', 'therapy', 'wellness',
      'health', 'fitness', 'recovery', 'sleep', 'anxiety'
    ];
    const mentionedConditions = conditions.filter(condition => content.includes(condition));
    if (mentionedConditions.length > 0) {
      preferences.interests = [
        ...(this.userPreferences.interests || []),
        ...mentionedConditions
      ].filter((item, index, arr) => arr.indexOf(item) === index);
    }
    const brandMatches = content.match(/prefer (\w+)|like (\w+) brand|(\w+) products/);
    if (brandMatches) {
      const brand = brandMatches.find(match => match && match.length > 2);
      if (brand) {
        preferences.preferredBrands = [
          ...(this.userPreferences.preferredBrands || []),
          brand
        ].filter((item, index, arr) => arr.indexOf(item) === index);
      }
    }
    if (Object.keys(preferences).length > 0) {
      this.updatePreferences(preferences);
    }
  }
  _formatAssistantResponse(recommendations, context) {
    if (!recommendations || recommendations.length === 0) {
      return 'I couldn\'t find any suitable recommendations for your query.';
    }
    const productNames = recommendations.map(rec => rec.product.product_name).join(', ');
    let response = `I recommended ${recommendations.length} products: ${productNames}.`;
    if (context) {
      response += ` Context: ${context}`;
    }
    return response;
  }
}
export const conversationManager = new ConversationContextManager();
export { ConversationContextManager };
export const createConversationContext = () => {
  return new ConversationContextManager();
};
export const processQueryWithContext = (query, context = conversationManager) => {
  const isFollowUp = context.isFollowUpQuery(query);
  const preferences = context.getPreferences();
  const history = context.getFormattedHistory();
  context.addUserQuery(query);
  return {
    query,
    isFollowUp,
    preferences,
    history,
    contextSummary: context.getContextSummary(),
    stats: context.getStats()
  };
};
export const processResponseWithContext = (recommendations, aiContext, context = conversationManager) => {
  context.addAssistantResponse(recommendations, aiContext);
  if (aiContext) {
    try {
      const contextLower = aiContext.toLowerCase();
      const preferences = {};
      if (contextLower.includes('budget') || contextLower.includes('price')) {
        preferences.budgetConscious = true;
      }
      if (contextLower.includes('premium') || contextLower.includes('high-end')) {
        preferences.prefersPremium = true;
      }
      if (Object.keys(preferences).length > 0) {
        context.updatePreferences(preferences);
      }
    } catch (error) {
      console.warn('Error processing AI context for preferences:', error);
    }
  }
  return {
    recommendations,
    aiContext,
    updatedPreferences: context.getPreferences(),
    stats: context.getStats()
  };
};