import { addToPortfolio, updatePortfolioItem, addTrackedWallet, removeTrackedWallet } from '@/lib/services/userService';

export async function POST(request) {
  try {
    const { address, item, wallet } = await request.json();
    
    // If wallet data is provided, add tracked wallet
    if (wallet) {
      const trackedWallet = await addTrackedWallet(address, wallet);
      return Response.json({ 
        success: true, 
        wallet: trackedWallet 
      });
    }
    
    // Otherwise, add portfolio item
    if (!address || !item) {
      return Response.json({ error: 'Address and item are required' }, { status: 400 });
    }
    
    const portfolioItem = await addToPortfolio(address, item);
    
    return Response.json({ 
      success: true, 
      item: portfolioItem 
    });
  } catch (error) {
    console.error('Portfolio operation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { address, tokenAddress, updates } = await request.json();
    
    if (!address || !tokenAddress || !updates) {
      return Response.json({ error: 'Address, tokenAddress and updates are required' }, { status: 400 });
    }
    
    await updatePortfolioItem(address, tokenAddress, updates);
    
    return Response.json({ success: true });
  } catch (error) {
    console.error('Portfolio update error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { address, walletAddress } = await request.json();
    
    if (!address || !walletAddress) {
      return Response.json({ error: 'Address and walletAddress are required' }, { status: 400 });
    }
    
    await removeTrackedWallet(address, walletAddress);
    
    return Response.json({ success: true });
  } catch (error) {
    console.error('Wallet removal error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
