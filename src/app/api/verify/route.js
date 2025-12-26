import { verifyMessage } from 'viem';
import clientPromise from '@/lib/mongodb';

export async function POST(request) {
  const { message, signature } = await request.json();

  try {
    // Extract address from SIWE message
    const addressMatch = message.match(/0x[a-fA-F0-9]{40}/);
    if (!addressMatch) {
      return new Response('Invalid message format', { status: 400 });
    }
    const address = addressMatch[0];

    const isValid = await verifyMessage({ 
      address,
      message, 
      signature 
    });
    
    if (isValid) {
      // For now, just verify signature without MongoDB
      return new Response('OK', { status: 200 });
    }
    return new Response('Invalid signature', { status: 400 });
  } catch (error) {
    console.error('Verification error:', error);
    return new Response('Error verifying signature, please retry!', { status: 500 });
  }
}