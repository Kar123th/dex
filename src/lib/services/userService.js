import clientPromise from '../mongodb';
import { createNewUser } from '../models/User';

/**
 * Get user by wallet address
 */
export async function getUserByAddress(address) {
  if (!address) return null;
  
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const user = await users.findOne({ 
    address: address.toLowerCase() 
  });
  
  // Ensure watchlistLists field exists for backward compatibility
  if (user && !user.watchlistLists) {
    await users.updateOne(
      { address: address.toLowerCase() },
      { $set: { watchlistLists: [] } }
    );
    user.watchlistLists = [];
  }
  
  return user;
}

/**
 * Create or update user on sign-in
 */
export async function createOrUpdateUser(address) {
  if (!address) throw new Error('Address is required');
  
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const existingUser = await users.findOne({ 
    address: address.toLowerCase() 
  });
  
  if (existingUser) {
    
    // Ensure watchlistLists field exists (migration for existing users)
    const updateFields = { 
      $set: { 
        'profile.lastLogin': new Date(),
      },
      $inc: { 
        'metadata.totalLogins': 1 
      },
      $push: {
        activityHistory: {
          $each: [{
            action: 'login',
            details: { address },
            timestamp: new Date(),
          }],
          $slice: -100 // Keep only last 100 activities
        }
      }
    };
    
    if (!existingUser.watchlistLists) {
      updateFields.$set.watchlistLists = [];
    }
    
    await users.updateOne(
      { address: address.toLowerCase() },
      updateFields
    );
    
    const updatedUser = await users.findOne({ address: address.toLowerCase() });



    
    return updatedUser;
  } else {
    // Create new user
    const newUser = createNewUser(address);
    await users.insertOne(newUser);
    return newUser;
  }
}

/**
 * Add item to user's watchlist
 */
export async function addToWatchlist(address, item) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const watchlistItem = {
    chainId: item.chainId,
    pairAddress: item.pairAddress,
    tokenSymbol: item.tokenSymbol,
    tokenName: item.tokenName,
    addedAt: new Date(),
    notes: item.notes || null,
  };
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $push: { 
        watchlist: watchlistItem,
        activityHistory: {
          $each: [{
            action: 'watchlist_add',
            details: { tokenSymbol: item.tokenSymbol },
            timestamp: new Date(),
          }],
          $slice: -100
        }
      }
    }
  );
  
  return watchlistItem;
}

/**
 * Remove item from watchlist
 */
export async function removeFromWatchlist(address, pairAddress) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $pull: { 
        watchlist: { pairAddress } 
      } 
    }
  );
}

/**
 * Create alert for user
 */
export async function createAlert(address, alert) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const newAlert = {
    id: alertId,
    chainId: alert.chainId,
    pairAddress: alert.pairAddress,
    tokenSymbol: alert.tokenSymbol,
    type: alert.type,
    condition: alert.condition,
    isActive: true,
    triggered: false,
    triggeredAt: null,
    notificationMethod: alert.notificationMethod || 'browser',
    createdAt: new Date(),
    lastChecked: null,
  };
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $push: { 
        alerts: newAlert,
        activityHistory: {
          $each: [{
            action: 'alert_create',
            details: { type: alert.type, tokenSymbol: alert.tokenSymbol },
            timestamp: new Date(),
          }],
          $slice: -100
        }
      }
    }
  );
  
  return newAlert;
}

/**
 * Update alert
 */
export async function updateAlert(address, alertId, updates) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const updateFields = {};
  Object.keys(updates).forEach(key => {
    updateFields[`alerts.$.${key}`] = updates[key];
  });
  
  await users.updateOne(
    { 
      address: address.toLowerCase(),
      'alerts.id': alertId 
    },
    { $set: updateFields }
  );
}

/**
 * Delete alert
 */
export async function deleteAlert(address, alertId) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $pull: { 
        alerts: { id: alertId } 
      } 
    }
  );
}

/**
 * Add portfolio item
 */
export async function addToPortfolio(address, item) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const portfolioItem = {
    chainId: item.chainId,
    tokenAddress: item.tokenAddress,
    tokenSymbol: item.tokenSymbol,
    tokenName: item.tokenName,
    amount: item.amount,
    averageBuyPrice: item.averageBuyPrice,
    totalInvested: item.totalInvested,
    transactions: item.transactions || [],
    addedAt: new Date(),
    updatedAt: new Date(),
  };
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $push: { 
        portfolio: portfolioItem,
        activityHistory: {
          $each: [{
            action: 'portfolio_add',
            details: { tokenSymbol: item.tokenSymbol },
            timestamp: new Date(),
          }],
          $slice: -100
        }
      }
    }
  );
  
  return portfolioItem;
}

/**
 * Update portfolio item
 */
export async function updatePortfolioItem(address, tokenAddress, updates) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const updateFields = {
    'portfolio.$.updatedAt': new Date(),
  };
  
  Object.keys(updates).forEach(key => {
    updateFields[`portfolio.$.${key}`] = updates[key];
  });
  
  await users.updateOne(
    { 
      address: address.toLowerCase(),
      'portfolio.tokenAddress': tokenAddress 
    },
    { $set: updateFields }
  );
}

/**
 * Update user preferences
 */
export async function updateUserPreferences(address, preferences) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const updateFields = {};
  Object.keys(preferences).forEach(key => {
    updateFields[`preferences.${key}`] = preferences[key];
  });
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { $set: updateFields }
  );
}

/**
 * Add tracked wallet
 */
export async function addTrackedWallet(address, wallet) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const trackedWallet = {
    name: wallet.name,
    address: wallet.address,
    chain: wallet.chain || 'solana',
    addedAt: new Date(),
  };
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $push: { 
        'metadata.trackedWallets': trackedWallet
      }
    }
  );
  
  return trackedWallet;
}

/**
 * Remove tracked wallet
 */
export async function removeTrackedWallet(address, walletAddress) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $pull: { 
        'metadata.trackedWallets': { address: walletAddress } 
      } 
    }
  );
}

/**
 * Create a new watchlist list
 */
export async function createWatchlistList(address, listName) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const newList = {
    id: `list_${Date.now()}`,
    name: listName,
    pairs: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $push: { 
        watchlistLists: newList
      }
    }
  );
  
  return newList;
}

/**
 * Delete a watchlist list
 */
export async function deleteWatchlistList(address, listId) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  await users.updateOne(
    { address: address.toLowerCase() },
    { 
      $pull: { 
        watchlistLists: { id: listId } 
      } 
    }
  );
}

/**
 * Rename a watchlist list
 */
export async function renameWatchlistList(address, listId, newName) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  await users.updateOne(
    { address: address.toLowerCase(), 'watchlistLists.id': listId },
    { 
      $set: { 
        'watchlistLists.$.name': newName,
        'watchlistLists.$.updatedAt': new Date()
      } 
    }
  );
}

/**
 * Add a pair to a watchlist list
 */
export async function addPairToWatchlistList(address, listId, pairData) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  const pair = {
    chainId: pairData.chainId,
    pairAddress: pairData.pairAddress,
    tokenSymbol: pairData.tokenSymbol,
    tokenName: pairData.tokenName,
    addedAt: new Date(),
  };
  
  await users.updateOne(
    { address: address.toLowerCase(), 'watchlistLists.id': listId },
    { 
      $push: { 
        'watchlistLists.$.pairs': pair
      },
      $set: {
        'watchlistLists.$.updatedAt': new Date()
      }
    }
  );
  
  return pair;
}

/**
 * Remove a pair from a watchlist list
 */
export async function removePairFromWatchlistList(address, listId, pairAddress) {
  const client = await clientPromise;
  const db = client.db('dextracker');
  const users = db.collection('users');
  
  await users.updateOne(
    { address: address.toLowerCase(), 'watchlistLists.id': listId },
    { 
      $pull: { 
        'watchlistLists.$.pairs': { pairAddress } 
      },
      $set: {
        'watchlistLists.$.updatedAt': new Date()
      }
    }
  );
}
