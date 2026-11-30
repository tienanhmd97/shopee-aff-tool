import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { appId, secretKey, keyword, sortType = 2, limit = 20 } = await req.json();

    if (!appId || !secretKey) {
      return NextResponse.json(
        { error: 'Thiếu Shopee AppID hoặc Secret Key.' },
        { status: 400 }
      );
    }

    const graphqlQuery = {
      query: `
        query {
          productOfferV2(
            keyword: "${(keyword || '').replace(/"/g, '\\"')}",
            sortType: ${Number(sortType)},
            limit: ${Number(limit)},
            page: 1
          ) {
            nodes {
              itemId
              productName
              priceMin
              priceMax
              sales
              ratingStar
              commissionRate
              sellerCommissionRate
              shopeeCommissionRate
              commission
              imageUrl
              productLink
              offerLink
              shopName
            }
          }
        }
      `
    };

    const payload = JSON.stringify(graphqlQuery);
    const timestamp = Math.floor(Date.now() / 1000);

    const signatureRaw = `${appId}${timestamp}${payload}${secretKey}`;
    const signature = crypto
      .createHash('sha256')
      .update(signatureRaw)
      .digest('hex');

    const response = await fetch('https://open-api.affiliate.shopee.vn/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`,
      },
      body: payload,
    });

    const data = await response.json();

    if (data.errors && data.errors.length > 0) {
      return NextResponse.json(
        { error: `Lỗi từ Shopee API: ${data.errors[0].message}` },
        { status: 400 }
      );
    }

    const rawNodes = data?.data?.productOfferV2?.nodes || [];

    const products = rawNodes.map((item: any) => {
      const price = Number(item.priceMin) || 0;
      const sales = Number(item.sales) || 0;
      const rating = Number(item.ratingStar) || 0;
      const rawRate = Number(item.commissionRate) || 0;
      const commissionPercent = rawRate < 1 ? +(rawRate * 100).toFixed(2) : +rawRate.toFixed(2);
      const estCommissionVnd = Number(item.commission) || Math.round(price * (commissionPercent / 100));

      const salesScore = Math.min(sales / 50, 50);
      const commScore = Math.min((estCommissionVnd / 1000) * 1.5, 30);
      const ratingScore = rating >= 4.8 ? 20 : rating >= 4.5 ? 12 : 0;
      const affScore = Math.round(salesScore + commScore + ratingScore);

      return {
        itemId: String(item.itemId),
        name: item.productName,
        price,
        sales,
        rating,
        commissionPercent,
        estCommissionVnd,
        imageUrl: item.imageUrl,
        productLink: item.productLink,
        offerLink: item.offerLink || item.productLink,
        shopName: item.shopName || 'Shopee Mall / Yêu thích',
        affScore,
      };
    });

    products.sort((a: any, b: any) => b.affScore - a.affScore);

    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Lỗi kết nối máy chủ Shopee Open API.' },
      { status: 500 }
    );
  }
}
