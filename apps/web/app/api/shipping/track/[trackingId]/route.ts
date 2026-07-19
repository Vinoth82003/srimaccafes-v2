import { NextResponse } from 'next/server';
import { trackShipment } from '@/lib/shipping/carriers/shiprocket';

interface TrackRouteProps {
  params: Promise<{ trackingId: string }>;
}

export async function GET(_request: Request, { params }: TrackRouteProps) {
  try {
    const { trackingId } = await params;

    if (!trackingId) {
      return NextResponse.json(
        { error: 'Tracking ID is required' },
        { status: 400 },
      );
    }

    const tracking = await trackShipment(trackingId);

    return NextResponse.json({
      awb: tracking.tracking_data.awb,
      courierName: tracking.tracking_data.courier_name,
      currentStatus: tracking.tracking_data.current_status,
      currentStatusCode: tracking.tracking_data.current_status_code,
      estimatedDelivery: tracking.tracking_data.etd,
      scans: tracking.tracking_data.scans.map((scan) => ({
        location: scan.location,
        activity: scan.activity,
        date: scan.date,
        time: scan.time,
      })),
    });
  } catch (error) {
    console.error('Tracking error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tracking information' },
      { status: 500 },
    );
  }
}
