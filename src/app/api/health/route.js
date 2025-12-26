import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'

export const runtime = 'nodejs';

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db('dextracker')
    
    // Test the connection
    await db.admin().ping()
    
    // Get database stats
    const stats = await db.stats()
    
    return NextResponse.json({
      success: true,
      message: 'MongoDB connection successful',
      database: 'dextracker',
      collections: stats.collections,
      dataSize: stats.dataSize,
      storageSize: stats.storageSize
    })
    
  } catch (error) {
    console.error('MongoDB connection error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'MongoDB connection failed',
        message: error.message 
      },
      { status: 500 }
    )
  }
}
