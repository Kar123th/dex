import { NextResponse } from 'next/server'
import { 
  createWatchlistList, 
  deleteWatchlistList,
  renameWatchlistList,
  getUserByAddress 
} from '@/lib/services/userService'

export async function POST(request) {
  try {
    const { address, listName } = await request.json()
    
    if (!address || !listName) {
      return NextResponse.json(
        { error: 'Address and list name are required' },
        { status: 400 }
      )
    }
    
    const newList = await createWatchlistList(address, listName)
    const user = await getUserByAddress(address)
    
    return NextResponse.json({ 
      success: true, 
      list: newList,
      user 
    })
  } catch (error) {
    console.error('Error creating watchlist list:', error)
    return NextResponse.json(
      { error: 'Failed to create watchlist list' },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  try {
    const { address, listId } = await request.json()
    
    if (!address || !listId) {
      return NextResponse.json(
        { error: 'Address and list ID are required' },
        { status: 400 }
      )
    }
    
    await deleteWatchlistList(address, listId)
    const user = await getUserByAddress(address)
    
    return NextResponse.json({ 
      success: true,
      user 
    })
  } catch (error) {
    console.error('Error deleting watchlist list:', error)
    return NextResponse.json(
      { error: 'Failed to delete watchlist list' },
      { status: 500 }
    )
  }
}

export async function PATCH(request) {
  try {
    const { address, listId, newName } = await request.json()
    
    if (!address || !listId || !newName) {
      return NextResponse.json(
        { error: 'Address, list ID, and new name are required' },
        { status: 400 }
      )
    }
    
    await renameWatchlistList(address, listId, newName)
    const user = await getUserByAddress(address)
    
    return NextResponse.json({ 
      success: true,
      user 
    })
  } catch (error) {
    console.error('Error renaming watchlist list:', error)
    return NextResponse.json(
      { error: 'Failed to rename watchlist list' },
      { status: 500 }
    )
  }
}
