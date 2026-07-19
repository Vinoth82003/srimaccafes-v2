import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { generateInvoiceNumber } from '@/lib/invoice/gst-calculator';
import { generateInvoiceHtml, type InvoiceData } from '@/lib/invoice/template';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderId } = await params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalPaise: true,
        subtotalPaise: true,
        shippingPaise: true,
        smallOrderSurchargePaise: true,
        paymentMethod: true,
        paymentStatus: true,
        shippingAddress: true,
        items: true,
        userId: true,
        gstInvoiceId: true,
        createdAt: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (order.status !== 'DELIVERED' && order.status !== 'SHIPPED') {
      return NextResponse.json(
        { error: 'Invoice available after order is shipped' },
        { status: 400 }
      );
    }

    let invoice = null;
    if (order.gstInvoiceId) {
      invoice = await prisma.gSTInvoice.findUnique({
        where: { id: order.gstInvoiceId },
      });
    }

    const invoiceNumber = invoice?.invoiceNumber || generateInvoiceNumber();
    const shippingAddr = order.shippingAddress as {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
      phone?: string;
    };

    const items = (order.items as Array<{
      nameSnapshot: string;
      quantity: number;
      unitPricePaise: number;
    }> || []).map((item) => ({
      name: item.nameSnapshot,
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
    }));

    const invoiceData: InvoiceData = {
      invoiceNumber,
      invoiceDate: invoice?.createdAt
        ? new Date(invoice.createdAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : new Date().toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
      orderNumber: order.orderNumber,
      businessName: invoice?.businessName || session.user.name || 'Customer',
      gstin: invoice?.gstin || 'N/A',
      billingAddress: {
        line1: shippingAddr.line1,
        line2: shippingAddr.line2,
        city: shippingAddr.city,
        state: shippingAddr.state,
        pincode: shippingAddr.pincode,
        country: 'India',
      },
      items,
      subtotalPaise: order.subtotalPaise,
      shippingPaise: order.shippingPaise,
      totalPaise: order.totalPaise,
    };

    const html = generateInvoiceHtml(invoiceData);

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Invoice generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
