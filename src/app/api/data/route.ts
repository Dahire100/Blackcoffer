import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Data from '@/models/Data';

export async function GET(request: Request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    
    // Build query object dynamically based on provided query parameters
    const query: any = {};
    
    const end_year = searchParams.get('end_year');
    if (end_year) query.end_year = end_year;
    
    const topic = searchParams.get('topic');
    if (topic) query.topic = topic;
    
    const sector = searchParams.get('sector');
    if (sector) query.sector = sector;
    
    const region = searchParams.get('region');
    if (region) query.region = region;
    
    const pestle = searchParams.get('pestle');
    if (pestle) query.pestle = pestle;
    
    const source = searchParams.get('source');
    if (source) query.source = source;
    
    const country = searchParams.get('country');
    if (country) query.country = country;
    
    const city = searchParams.get('city');
    if (city) query.city = city;
    
    const swot = searchParams.get('swot');
    if (swot) query.swot = swot; // Assuming swot might exist in some records

    const data = await Data.find(query).limit(1000); // Limit to 1000 to prevent overwhelming the frontend
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching data:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
