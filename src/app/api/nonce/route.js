import crypto from 'crypto';

export async function GET() {
  const nonce = crypto.randomBytes(32).toString('hex');
  return new Response(nonce, { status: 200 });
}