import clientPromise from '@/lib/mongodb'

/**
 * Database service for trading pairs
 */
export class PairsService {
  constructor() {
    this.dbName = 'dextracker'
    this.collectionName = 'pairs'
  }

  async getClient() {
    const client = await clientPromise
    return client.db(this.dbName)
  }

  /**
   * Save trading pairs to database
   * @param {Array} pairs - Array of trading pair objects
   * @param {string} chainId - Chain identifier (solana, ethereum, etc.)
   */
  async savePairs(pairs, chainId) {
    try {
      const db = await this.getClient()
      const collection = db.collection(this.collectionName)

      const documents = pairs.map(pair => ({
        ...pair,
        chainId,
        updatedAt: new Date(),
        createdAt: new Date()
      }))

      // Use upsert to update existing pairs or insert new ones
      const bulkOps = documents.map(doc => ({
        updateOne: {
          filter: { 
            'token.symbol': doc.token.symbol, 
            chainId: doc.chainId,
            dexId: doc.dexId 
          },
          update: { 
            $set: { 
              ...doc, 
              updatedAt: new Date() 
            },
            $setOnInsert: { 
              createdAt: new Date() 
            }
          },
          upsert: true
        }
      }))

      const result = await collection.bulkWrite(bulkOps)
      console.log(`Saved ${result.upsertedCount} new pairs, updated ${result.modifiedCount} existing pairs`)
      
      return result
    } catch (error) {
      console.error('Error saving pairs to database:', error)
      throw error
    }
  }

  /**
   * Get trading pairs from database
   * @param {string} chainId - Chain identifier
   * @param {number} limit - Number of pairs to return
   * @param {number} skip - Number of pairs to skip (for pagination)
   */
  async getPairs(chainId, limit = 50, skip = 0) {
    try {
      const db = await this.getClient()
      const collection = db.collection(this.collectionName)

      const pairs = await collection
        .find({ chainId })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray()

      const total = await collection.countDocuments({ chainId })

      return {
        pairs,
        total,
        hasMore: skip + limit < total
      }
    } catch (error) {
      console.error('Error fetching pairs from database:', error)
      throw error
    }
  }

  /**
   * Search trading pairs by symbol or name
   * @param {string} query - Search query
   * @param {string} chainId - Chain identifier
   */
  async searchPairs(query, chainId) {
    try {
      const db = await this.getClient()
      const collection = db.collection(this.collectionName)

      const searchRegex = new RegExp(query, 'i')
      
      const pairs = await collection
        .find({
          chainId,
          $or: [
            { 'token.symbol': searchRegex },
            { 'token.name': searchRegex }
          ]
        })
        .sort({ updatedAt: -1 })
        .limit(20)
        .toArray()

      return pairs
    } catch (error) {
      console.error('Error searching pairs in database:', error)
      throw error
    }
  }

  /**
   * Get trending pairs based on volume or price changes
   * @param {string} chainId - Chain identifier
   * @param {string} sortBy - Sort criteria ('volume', 'priceChange24h', etc.)
   */
  async getTrendingPairs(chainId, sortBy = 'volume', limit = 30) {
    try {
      const db = await this.getClient()
      const collection = db.collection(this.collectionName)

      let sortCriteria = {}
      
      switch (sortBy) {
        case 'volume':
          sortCriteria = { 'volume': -1 }
          break
        case 'priceChange24h':
          sortCriteria = { 'priceChange24h': -1 }
          break
        case 'liquidity':
          sortCriteria = { 'liquidity': -1 }
          break
        default:
          sortCriteria = { updatedAt: -1 }
      }

      const pairs = await collection
        .find({ chainId })
        .sort(sortCriteria)
        .limit(limit)
        .toArray()

      return pairs
    } catch (error) {
      console.error('Error fetching trending pairs:', error)
      throw error
    }
  }

  /**
   * Delete old pairs (cleanup job)
   * @param {number} olderThanHours - Delete pairs older than X hours
   */
  async deleteOldPairs(olderThanHours = 24) {
    try {
      const db = await this.getClient()
      const collection = db.collection(this.collectionName)

      const cutoffDate = new Date(Date.now() - (olderThanHours * 60 * 60 * 1000))
      
      const result = await collection.deleteMany({
        updatedAt: { $lt: cutoffDate }
      })

      console.log(`Deleted ${result.deletedCount} old pairs`)
      return result
    } catch (error) {
      console.error('Error deleting old pairs:', error)
      throw error
    }
  }
}
