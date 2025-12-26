import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const response = await fetch('https://summon.fun:2083/api/get-all-coin', {
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            return NextResponse.json(
                { success: false, error: 'Failed to fetch from Summon API' },
                { status: response.status }
            );
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching Summon coins:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
