import { createOrUpdateUser, getUserByAddress } from '@/lib/services/userService';

export async function POST(request) {
  try {
    const { address } = await request.json();
    
    if (!address) {
      return Response.json({ error: 'Address is required' }, { status: 400 });
    }
    
    const user = await createOrUpdateUser(address);
    
    return Response.json({ 
      success: true, 
      user: {
        address: user.address,
        profile: user.profile,
        watchlist: user.watchlist,
        watchlistLists: user.watchlistLists,
        alerts: user.alerts,
        portfolio: user.portfolio,
        preferences: user.preferences,
        metadata: user.metadata,
      }
    });
  } catch (error) {
    console.error('User creation/update error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    
    if (!address) {
      return Response.json({ error: 'Address is required' }, { status: 400 });
    }
    
    const user = await getUserByAddress(address);
    
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }
    
    console.log('GET /api/users - Returning user:', {
      address: user.address,
      hasAlerts: !!user.alerts,
      alertsCount: user.alerts?.length,
      hasWatchlist: !!user.watchlist,
      watchlistCount: user.watchlist?.length
    });
    
    return Response.json({ user });
  } catch (error) {
    console.error('User fetch error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
