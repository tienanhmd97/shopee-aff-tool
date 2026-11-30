import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

export async function POST(req: NextRequest) {
  try {
    const { geminiApiKey, product } = await req.json();

    if (!geminiApiKey) {
      return NextResponse.json(
        { error: 'Vui lòng nhập Gemini API Key trong phần Cấu hình.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: geminiApiKey });

    const prompt = `
      Bạn là chuyên gia thực chiến Affiliate Marketing trên Shopee Việt Nam.
      Hãy phân tích dữ liệu sản phẩm sau và đề xuất chiến lược đăng bài kéo traffic chuyển đổi cao nhất:

      - Tên sản phẩm: ${product.name}
      - Shop: ${product.shopName}
      - Giá bán: ${product.price.toLocaleString('vi-VN')} VNĐ
      - Lượt bán ghi nhận: ${product.sales.toLocaleString('vi-VN')}
      - Đánh giá: ${product.rating}/5 sao
      - Tỷ lệ hoa hồng: ${product.commissionPercent}% (Ước tính nhận ${product.estCommissionVnd.toLocaleString('vi-VN')} VNĐ/đơn)

      Yêu cầu văn phong tự nhiên, thực tế như người dùng Việt Nam chia sẻ thật, đánh trúng tâm lý tiết kiệm/tiện lợi, tuyệt đối không viết sặc mùi quảng cáo công nghiệp.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetAudience: {
              type: Type.STRING,
              description: 'Chân dung nhóm khách hàng dễ chốt đơn nhất (độ tuổi, bối cảnh sử dụng, nỗi đau chính).'
            },
            uspHighlights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 điểm ăn tiền nhất của sản phẩm để nhấn mạnh khi làm content.'
            },
            winRateNote: {
              type: Type.STRING,
              description: 'Đánh giá tỷ lệ chuyển đổi, mức hoa hồng và lưu ý tránh bị hoàn hàng/hủy đơn.'
            },
            bestChannels: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 kênh triển khai hiệu quả nhất cho món này.'
            },
            facebookGroupPost: {
              type: Type.STRING,
              description: 'Bài đăng seeding/chia sẻ trải nghiệm thật trong hội nhóm Facebook (3 dòng đầu Hook tò mò, kể trải nghiệm sử dụng, hướng dẫn lấy mã giảm giá và chừa chỗ gắn link ở comment).'
            },
            shortVideoScript: {
              type: Type.STRING,
              description: 'Kịch bản video ngắn 30 giây cho TikTok / Facebook Reels / Shopee Video (chia rõ: 0-3s Hook, 3-20s Demo giải quyết vấn đề, 20-30s Call To Action).'
            },
            threadsCaption: {
              type: Type.STRING,
              description: 'Caption ngắn gọn, bắt trend, giọng điệu tâm sự/mách nhỏ trên Threads kèm lời kêu gọi xem link ở bio/reply.'
            }
          },
          required: [
            'targetAudience',
            'uspHighlights',
            'winRateNote',
            'bestChannels',
            'facebookGroupPost',
            'shortVideoScript',
            'threadsCaption'
          ]
        }
      }
    });

    const analysis = JSON.parse(response.text || '{}');
    return NextResponse.json({ analysis });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Lỗi khi gọi Gemini AI phân tích sản phẩm.' },
      { status: 500 }
    );
  }
}
