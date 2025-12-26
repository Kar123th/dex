import { createAlert, updateAlert, deleteAlert } from '@/lib/services/userService';

export async function POST(request) {
  try {
    const { address, alert } = await request.json();
    
    if (!address || !alert) {
      return Response.json({ error: 'Address and alert are required' }, { status: 400 });
    }
    
    const newAlert = await createAlert(address, alert);
    
    return Response.json({ 
      success: true, 
      alert: newAlert 
    });
  } catch (error) {
    console.error('Alert create error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { address, alertId, updates } = await request.json();
    
    if (!address || !alertId || !updates) {
      return Response.json({ error: 'Address, alertId and updates are required' }, { status: 400 });
    }
    
    await updateAlert(address, alertId, updates);
    
    return Response.json({ success: true });
  } catch (error) {
    console.error('Alert update error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const alertId = searchParams.get('alertId');
    
    if (!address || !alertId) {
      return Response.json({ error: 'Address and alertId are required' }, { status: 400 });
    }
    
    await deleteAlert(address, alertId);
    
    return Response.json({ success: true });
  } catch (error) {
    console.error('Alert delete error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
