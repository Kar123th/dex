/**
 * User Model Schema
 * Represents a user profile with their preferences and data
 */

export const UserSchema = {
  // Unique wallet address (primary identifier)
  address: String,
  
  // Profile information
  profile: {
    username: String,          // Optional username
    email: String,             // Optional email
    avatar: String,            // Profile picture URL
    bio: String,              // User bio
    createdAt: Date,          // Account creation timestamp
    lastLogin: Date,          // Last login timestamp
  },
  
  // Watchlist - Array of token/pair addresses user is watching
  watchlist: [{
    chainId: String,          // 'sui', 'solana', 'ethereum', etc.
    pairAddress: String,      // Token pair address
    tokenSymbol: String,      // Token symbol (e.g., 'SUI', 'SOL')
    tokenName: String,        // Token full name
    addedAt: Date,            // When added to watchlist
    notes: String,            // Optional user notes
  }],

  // Custom Watchlist Lists
  watchlistLists: [{
    id: String,               // Unique list ID
    name: String,             // List name
    pairs: [{
      chainId: String,
      pairAddress: String,
      tokenSymbol: String,
      tokenName: String,
      addedAt: Date,
    }],
    createdAt: Date,
    updatedAt: Date,
  }],
  
  // Alerts - Price and activity alerts
  alerts: [{
    id: String,               // Unique alert ID
    chainId: String,
    pairAddress: String,
    tokenSymbol: String,
    type: String,             // 'price_above', 'price_below', 'volume_spike', 'price_change'
    condition: {
      operator: String,       // '>', '<', '>=', '<=', '=='
      value: Number,          // Target value
      percentage: Number,     // For percentage-based alerts
    },
    isActive: Boolean,        // Alert enabled/disabled
    triggered: Boolean,       // Has alert been triggered
    triggeredAt: Date,        // When alert was triggered
    notificationMethod: String, // 'browser', 'email', 'telegram'
    createdAt: Date,
    lastChecked: Date,
  }],
  
  // Portfolio - User's token holdings
  portfolio: [{
    chainId: String,
    tokenAddress: String,
    tokenSymbol: String,
    tokenName: String,
    amount: Number,           // Quantity held
    averageBuyPrice: Number,  // Average purchase price
    totalInvested: Number,    // Total amount invested
    transactions: [{
      type: String,           // 'buy', 'sell', 'transfer'
      amount: Number,
      price: Number,
      timestamp: Date,
      txHash: String,
    }],
    addedAt: Date,
    updatedAt: Date,
  }],
  
  // User preferences
  preferences: {
    defaultChain: String,     // Default chain on login
    theme: String,            // 'dark', 'light'
    currency: String,         // 'USD', 'EUR', etc.
    notifications: {
      browser: Boolean,
      email: Boolean,
      telegram: Boolean,
    },
    displaySettings: {
      showSmallBalances: Boolean,
      defaultTimeframe: String, // '5m', '1h', '24h'
      chartType: String,        // 'candlestick', 'line'
    },
  },
  
  // Activity history
  activityHistory: [{
    action: String,           // 'login', 'watchlist_add', 'alert_create', etc.
    details: Object,          // Additional action details
    timestamp: Date,
  }],
  
  // Metadata
  metadata: {
    totalLogins: Number,
    isPremium: Boolean,
    premiumExpiresAt: Date,
    referralCode: String,
    referredBy: String,
  },
};

/**
 * Create a new user document
 */
export function createNewUser(address) {
  return {
    address: address.toLowerCase(),
    profile: {
      username: null,
      email: null,
      avatar: null,
      bio: null,
      createdAt: new Date(),
      lastLogin: new Date(),
    },
    watchlist: [],
    watchlistLists: [],
    alerts: [],
    portfolio: [],
    preferences: {
      defaultChain: 'sui',
      theme: 'dark',
      currency: 'USD',
      notifications: {
        browser: true,
        email: false,
        telegram: false,
      },
      displaySettings: {
        showSmallBalances: true,
        defaultTimeframe: '24h',
        chartType: 'candlestick',
      },
    },
    activityHistory: [{
      action: 'account_created',
      details: { address },
      timestamp: new Date(),
    }],
    metadata: {
      totalLogins: 1,
      isPremium: false,
      premiumExpiresAt: null,
      referralCode: generateReferralCode(address),
      referredBy: null,
    },
  };
}

/**
 * Generate a unique referral code from address
 */
function generateReferralCode(address) {
  const hash = address.slice(2, 10).toUpperCase();
  return `DXT-${hash}`;
}
