export async function POST() {
  // In a real app, you might clear server-side sessions here
  // For now, just return OK since we're using localStorage
  return new Response('OK', { status: 200 });
}