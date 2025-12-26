import { NextResponse } from 'next/server'
import { 
  addPairToWatchlistList,
  removePairFromWatchlistList,
  getUserByAddress 
} from '@/lib/services/userService'

export async function POST(request) {
  try {
    const { address, listId, pairData } = await request.json()
    
    if (!address || !listId || !pairData) {
      return NextResponse.json(
        { error: 'Address, list ID, and pair data are required' },
        { status: 400 }
      )
    }
    
    await addPairToWatchlistList(address, listId, pairData)
    const user = await getUserByAddress(address)
    
    return NextResponse.json({ 
      success: true,
      user 
    })
  } catch (error) {
    console.error('Error adding pair to watchlist list:', error)
    return NextResponse.json(
      { error: 'Failed to add pair to watchlist list' },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  try {
    const { address, listId, pairAddress } = await request.json()
    
    if (!address || !listId || !pairAddress) {
      return NextResponse.json(
        { error: 'Address, list ID, and pair address are required' },
        { status: 400 }
      )
    }
    
    await removePairFromWatchlistList(address, listId, pairAddress)
    const user = await getUserByAddress(address)
    
    return NextResponse.json({ 
      success: true,
      user 
    })
  } catch (error) {
    console.error('Error removing pair from watchlist list:', error)
    return NextResponse.json(
      { error: 'Failed to remove pair from watchlist list' },
      { status: 500 }
    )
  }
}
