const { OpenAI } = require('openai');
const fs = require('fs');

// Cấu hình kết nối qua cổng API Gateway Proxy của bạn
const openai = new OpenAI({
  apiKey: 'sk-d142e0462f80e8bd-roj9no-2d7cc6db', // Key proxy của bạn
  baseURL: 'https://api.supervibe.site/usage' // BẮT BUỘC: Thay URL này bằng Endpoint của bên cấp cổng Proxy cho bạn (ví dụ cổng của trường hoặc bên dịch vụ cung cấp)
});

async function main() {
  console.log("⏳ Đang đọc dữ liệu dự án và cấu hình Agent...");
  
  const systemPrompt = fs.readFileSync('.claude/CLAUDE.md', 'utf-8');
  const projectContext = fs.readFileSync('repomix-output.xml', 'utf-8');

  const userPrompt = `
Dựa trên cấu trúc dự án và các file Agent được cung cấp trong file xml dưới đây, hãy đóng vai trò giống như file .claude/agents/architect.md[cite: 1]. 

Hãy đọc cấu trúc dự án hiện tại và lập kế hoạch (TUYỆT ĐỐI chưa sửa hay viết code) để triển khai tính năng: Thêm màn hình chi tiết khách hàng cho Lumi App[cite: 1]. 

Kết quả đầu ra phải đúng định dạng yêu cầu của Architect: Mục tiêu, file liên quan, các bước thực hiện, rủi ro và cách kiểm tra[cite: 1].

---
DỮ LIỆU DỰ ÁN (XML):
${projectContext}`;

  console.log("🚀 Đang gửi yêu cầu tới Claude 3.5 Sonnet qua Gateway Proxy... Vui lòng đợi vài giây.");

  try {
    const response = await openai.chat.completions.create({
      model: 'claude-3-5-sonnet', // Nếu chạy bị lỗi model, hãy thử đổi thành 'anthropic/claude-3-5-sonnet' tùy theo quy định đặt tên của bên cấp Proxy
      max_tokens: 4000,
      messages: [
        { role: 'system', content: systemPrompt }, // Ép tuân thủ luật CLAUDE.md[cite: 1]
        { role: 'user', content: userPrompt }
      ],
    });

    console.log("\n🎯 KẾT QUẢ TỪ ARCHITECT AGENT:\n");
    console.log(response.choices[0].message.content);
  } catch (error) {
    console.error("❌ Lỗi khi gọi API qua Proxy:", error.message);
  }
}

main();