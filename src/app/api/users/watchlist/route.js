import { addToWatchlist, removeFromWatchlist } from '@/lib/services/userService';

export async function POST(request) {
  try {
    const { address, item } = await request.json();
    
    if (!address || !item) {
      return Response.json({ error: 'Address and item are required' }, { status: 400 });
    }
    
    const watchlistItem = await addToWatchlist(address, item);
    
    return Response.json({ 
      success: true, 
      item: watchlistItem 
    });
  } catch (error) {
    console.error('Watchlist add error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const pairAddress = searchParams.get('pairAddress');
    
    if (!address || !pairAddress) {
      return Response.json({ error: 'Address and pairAddress are required' }, { status: 400 });
    }
    
    await removeFromWatchlist(address, pairAddress);
    
    return Response.json({ success: true });
  } catch (error) {
    console.error('Watchlist remove error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
