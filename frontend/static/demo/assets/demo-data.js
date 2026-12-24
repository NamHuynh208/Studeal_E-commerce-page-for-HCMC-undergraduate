/* Dữ liệu mẫu và câu trả lời giả lập cho /demo/. app.js gọi /api/... như thường, demo-kit.js chặn lại và
 * trả lời ngay trong trình duyệt: không có gì chạm tới database, email hay ví thật. Quy tắc theo backend/server.js. */
(() => {
  'use strict';

  const { ago, fail } = Demo;
  const VOUCHERS = [
    { code: 'KHTNFREE', discount_percent: 100, max_discount: 15000, description: 'Giảm thẳng 15.000đ - ưu đãi sinh viên KHTN' },
    { code: 'STUDEAL50', discount_percent: 20, max_discount: 50000, description: 'Giảm 20% tối đa 50.000đ cho mọi đơn hàng' },
    { code: 'TANSV2026', discount_percent: 10, max_discount: 0, description: 'Tân sinh viên giảm 10%, không giới hạn mức giảm' },
  ];
  const DELIVERY = { MEETUP: 'Gặp trực tiếp', SHIP_3RD: 'Ship bên thứ 3', KHTN_ROUTINE: 'Tuyến KHTN miễn phí' };
  const SCHOOLS = { 'hcmus.edu.vn': 'SV ĐH KHTN', 'uit.edu.vn': 'SV ĐH CNTT', 'hcmut.edu.vn': 'SV ĐH Bách Khoa', 'ueh.edu.vn': 'SV ĐH Kinh tế TP.HCM', 'vanlanguni.edu.vn': 'SV ĐH Văn Lang' };
  const OTP = '246810';
  const DAY = 1440;

  function seed() {
    const users = [
      [1, 'Trần Thị B', 'khtn@example.com', 'SV ĐH KHTN', 171500],
      [2, 'Lê Văn C', 'uit@example.com', 'SV ĐH CNTT', 0],
      [3, 'Nguyễn Văn A', 'nguoimua@example.com', null, 0],
      [11, 'Người bán mẫu 1', '', 'SV ĐH Bách Khoa', 0],
      [12, 'Người bán mẫu 2', '', 'SV ĐH Kinh tế TP.HCM', 0],
      [13, 'Người bán mẫu 3', '', 'SV ĐH Luật TP.HCM', 0],
    ].map(([id, name, email, school, wallet_balance]) => ({ id, name, email, school, wallet_balance, seller_terms: id !== 3 }));

    // [id, ảnh, danh mục, tên, tình trạng, giá, người bán, cờ, phút trước, mô tả]; cờ: M gặp, S ship, K tuyến KHTN, V VIP, X đã bán
    const products = [
      [1, 'casio580', 'Điện tử', 'Máy tính Casio fx-580VN X', 'Khá 90%', 420000, 1, 'MSKV', 95, 'Đủ nắp và sách hướng dẫn, pin mới thay.'],
      [2, 'sinhhoc', 'Giáo trình', 'Sinh học tế bào - ĐH KHTN', 'Mới 99%', 60000, 1, 'MK', 300, 'Mua nhầm bản, chưa dùng tới.'],
      [3, 'daiso', 'Giáo trình', 'Đại số tuyến tính - ĐH KHTN', 'Cũ dùng tốt', 35000, 1, 'MKX', 9 * DAY, 'Có ghi chú bút chì, xóa được.'],
      [4, 'blouse', 'Dụng cụ học tập', 'Áo blouse phòng thí nghiệm size M', 'Khá 90%', 80000, 1, 'MSX', 2 * DAY, 'Đã giặt ủi, còn nguyên nút.'],
      [5, 'oop', 'Giáo trình', 'Lập trình hướng đối tượng C++', 'Khá 90%', 65000, 2, 'MS', 160, 'Kèm bài tập có lời giải.'],
      [6, 'mxmaster', 'Điện tử', 'Chuột không dây văn phòng', 'Khá 90%', 890000, 2, 'MSV', DAY, 'Pin dùng khoảng 2 tháng một lần sạc.'],
      [7, 'router', 'Điện tử', 'Router Wi-Fi 2 băng tần', 'Cũ dùng tốt', 180000, 2, 'MSX', 6 * DAY, 'Phủ đủ một phòng trọ 25 m².'],
      [8, 'vimo', 'Giáo trình', 'Giáo trình Kinh tế vĩ mô (UEH)', 'Mới 99%', 50000, 12, 'MS', 420, 'Học đúng một kỳ, không ghi chú.'],
      [9, 'luatdansu', 'Giáo trình', 'Giáo trình Luật Dân sự Việt Nam - tập 1', 'Khá 90%', 70000, 13, 'MS', 2 * DAY, 'Có gạch chân các điều luật quan trọng.'],
      [10, 'atomic', 'Sách tham khảo', 'Atomic Habits - Thói quen nguyên tử', 'Mới 99%', 70000, 12, 'MS', 700, 'Bản tiếng Việt, còn bọc giấy.'],
      [11, 'tuduy', 'Sách tham khảo', 'Tư duy nhanh và chậm', 'Mới 99%', 90000, 13, 'MS', 3 * DAY, 'Mới đọc 30 trang.'],
      [12, 'quatdung', 'Đồ trọ', 'Quạt đứng 3 tốc độ', 'Cũ dùng tốt', 150000, 11, 'M', 4 * DAY, 'Chạy êm, chuyển trọ nên bán.'],
      [13, 'noicom', 'Đồ trọ', 'Nồi cơm điện 1,2 lít', 'Khá 90%', 220000, 12, 'MS', 1000, 'Vừa cho 2 đến 3 người ăn.'],
      [14, 'kesach', 'Đồ trọ', 'Kệ sách gỗ 4 tầng', 'Cũ dùng tốt', 190000, 11, 'M', 5 * DAY, 'Tự đến chở, có phụ khiêng xuống.'],
      [15, 'bangve', 'Dụng cụ học tập', 'Bảng vẽ kỹ thuật A3', 'Khá 90%', 130000, 11, 'MS', 6 * DAY, 'Kèm thước chữ T.'],
      [16, 'tote', 'Thời trang', 'Túi tote vải canvas', 'Mới 99%', 45000, 13, 'MS', 80, 'Đựng vừa laptop 14 inch.'],
      [17, 'vest', 'Thời trang', 'Áo vest mặc thuyết trình size L', 'Mới 99%', 350000, 12, 'MS', 3 * DAY, 'Mặc đúng một buổi bảo vệ đồ án.'],
      [18, 'votcaulong', 'Xe & Thể thao', 'Vợt cầu lông kèm bao', 'Khá 90%', 240000, 11, 'MS', 900, 'Mới căng lại lưới.'],
      [19, 'xedapmini', 'Xe & Thể thao', 'Xe đạp mini đi học', 'Cũ dùng tốt', 750000, 13, 'MV', 2 * DAY, 'Thắng và lốp mới thay, có khóa.'],
    ].map(([id, slug, category, title, condition_text, price, seller_id, flags, minutes, description]) => ({
      id, title, category, condition_text, description, price, seller_id, image_url: `/images/sp/${slug}.jpg`,
      allow_meetup: true, allow_ship_3rd: flags.includes('S'), allow_khtn_routine: flags.includes('K'), is_promoted: flags.includes('V'),
      meetup_location: { 1: 'ĐH KHTN CS1 - 227 Nguyễn Văn Cừ, Quận 5', 2: 'ĐH CNTT - Khu phố 6, Linh Trung, Thủ Đức' }[seller_id] || 'Thỏa thuận trực tiếp tại trường',
      status: flags.includes('X') ? 'SOLD' : 'AVAILABLE', created_at: ago(minutes),
    }));

    const offer = (id, product_id, buyer_id, offer_price, status, minutes) => ({ id, product_id, buyer_id, offer_price, status, created_at: ago(minutes) });
    const order = (id, product_id, buyer_id, final_price, discount_amount, voucher_code, delivery_method, delivery_detail, escrow_status, minutes) =>
      ({ id, product_id, buyer_id, final_price, discount_amount, voucher_code, delivery_method, delivery_detail, escrow_status, created_at: ago(minutes) });
    return {
      me: 0, next: 100, users, products,
      offers: [
        offer(1, 1, 3, 380000, 'PENDING', 40),
        offer(2, 1, 2, 350000, 'PENDING', 70),
        offer(3, 5, 3, 58000, 'ACCEPTED', 120),
        offer(4, 11, 3, 40000, 'REJECTED', 2 * DAY),
      ],
      orders: [
        order(1, 3, 2, 35000, 0, null, 'KHTN_ROUTINE', 'Tuyến KHTN: CS1 Nguyễn Văn Cừ <-> CS2 Linh Trung', 'COMPLETED', 8 * DAY),
        order(2, 4, 3, 80000, 15000, 'KHTNFREE', 'MEETUP', 'ĐH KHTN CS1 - 227 Nguyễn Văn Cừ, Quận 5', 'HOLDING', DAY),
        order(3, 7, 1, 180000, 0, null, 'SHIP_3RD', 'Giao qua đơn vị vận chuyển thứ 3 (địa chỉ xác nhận khi giao)', 'HOLDING', 5 * DAY),
      ],
    };
  }

  const find = (list, id) => list.find((item) => item.id === Number(id));
  const newest = (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id;
  const text = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  const money = (value) => `${Number(value).toLocaleString('vi-VN')}đ`;
  const yes = (value) => value === '1' || value === true;
  const mask = (value) => value
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '***')
    .replace(/(https?:\/\/)?(www\.)?(zalo\.me|facebook\.com|fb\.com|m\.me)\/\S*/gi, '***')
    .replace(/(\+?84|0)([\s.-]?\d){9}\b/g, '***');
  const me = (state) => find(state.users, state.me) || fail(401, 'Phiên đăng nhập đã hết. Hãy đăng nhập lại.');
  const person = (state, id) => {
    const user = find(state.users, id);
    return { alias: `Sinh viên #${100 + user.id}`, university: user.school, is_verified: Boolean(user.school) };
  };

  const viewUser = (user) => ({
    id: user.id, name: user.name, email: user.email, is_student_verified: Boolean(user.school), student_email: user.student_email || (user.school ? user.email : null),
    university_name: user.school, wallet_balance: user.wallet_balance, seller_terms_accepted: user.seller_terms,
  });
  const viewProduct = (state, item) => ({
    ...item, seller_badge: person(state, item.seller_id).university, seller: person(state, item.seller_id),
    pending_offers: state.offers.filter((offer) => offer.product_id === item.id && offer.status === 'PENDING').length,
    delivery_methods: [item.allow_meetup && 'MEETUP', item.allow_ship_3rd && 'SHIP_3RD', item.allow_khtn_routine && 'KHTN_ROUTINE']
      .filter(Boolean).map((code) => ({ code, label: DELIVERY[code] })),
  });
  const viewOffer = (state, offer) => {
    const product = find(state.products, offer.product_id);
    return { ...offer, product, buyer: person(state, offer.buyer_id), seller: person(state, product.seller_id) };
  };
  const viewOrder = (state, order) => {
    const product = find(state.products, order.product_id);
    const fee = Math.round(order.final_price * 0.02);
    const mine = order.buyer_id === state.me;
    return {
      ...order, product, buyer: person(state, order.buyer_id), seller: person(state, product.seller_id),
      buyer_paid_amount: order.final_price - order.discount_amount, platform_fee_2_percent: fee, seller_receive_amount: order.final_price - fee,
      delivery_method_label: DELIVERY[order.delivery_method], viewer_role: mine ? 'BUYER' : 'SELLER', can_confirm_received: mine && order.escrow_status === 'HOLDING',
    };
  };

  function voucherFor(rawCode, amount) {
    const code = text(rawCode, 40).toUpperCase();
    const voucher = VOUCHERS.find((item) => item.code === code) || fail(404, `Mã giảm giá "${code}" không tồn tại.`);
    const discount = Math.round((amount * voucher.discount_percent) / 100);
    return { ...voucher, discount_amount: Math.min(amount, voucher.max_discount ? Math.min(discount, voucher.max_discount) : discount) };
  }

  const otpFor = (user, purpose, email = user.email) => ({
    requires_otp: true, purpose, email, account_email: user.email, debug_otp: OTP, message: 'Bản demo không gửi email, dùng mã hiện sẵn.',
  });
  const byEmail = (state, email) => state.users.find((user) => user.email && user.email === text(email, 120).toLowerCase());
  const setStatus = (offers, status) => offers.forEach((offer) => { offer.status = status; });

  // Ảnh thu nhỏ lại để vừa bộ nhớ trình duyệt.
  async function shrink(file) {
    const bitmap = await createImageBitmap(file).catch(() => fail(400, 'Không đọc được ảnh này. Hãy chọn ảnh JPG, PNG, WEBP hoặc GIF.'));
    const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, bitmap.width * scale), height: Math.max(1, bitmap.height * scale) });
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  const routes = [
    ['GET', /^\/api\/vouchers$/, () => ({ vouchers: VOUCHERS })],
    ['POST', /^\/api\/vouchers\/apply$/, ({ body }) => {
      const voucher = voucherFor(body.code, Number(body.amount));
      return { ...voucher, message: `Áp dụng mã ${voucher.code} thành công, giảm ${money(voucher.discount_amount)}.` };
    }],

    ['POST', /^\/api\/auth\/login$/, ({ state, body }) => {
      const user = byEmail(state, body.email) || fail(401, 'Bản demo chỉ có 3 tài khoản mẫu bên dưới và các tài khoản bạn vừa đăng ký ở đây.');
      if (user.id <= 3 && body.password !== '123456') fail(401, 'Mật khẩu của tài khoản mẫu là 123456.');
      return otpFor(user, 'LOGIN');
    }],
    ['POST', /^\/api\/auth\/register$/, ({ state, body }) => {
      const email = text(body.email, 120).toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Email không hợp lệ.');
      if (String(body.password).length < 6) fail(400, 'Mật khẩu phải có ít nhất 6 ký tự.');
      if (byEmail(state, email)) fail(409, 'Email này đã được đăng ký. Hãy đăng nhập.');
      const user = { id: state.next++, name: text(body.name, 80), email, school: schoolOf(email), wallet_balance: 0, seller_terms: false };
      state.users.push(user); // mật khẩu không được lưu
      return otpFor(user, 'REGISTER');
    }],
    ['POST', /^\/api\/auth\/resend-otp$/, ({ state, body }) => {
      const user = byEmail(state, body.email) || fail(404, 'Không tìm thấy tài khoản.');
      return user.pending ? otpFor(user, 'STUDENT', user.pending) : otpFor(user, 'LOGIN');
    }],
    ['POST', /^\/api\/auth\/verify-otp$/, ({ state, body }) => {
      const user = byEmail(state, body.email) || fail(404, 'Không tìm thấy tài khoản.');
      if (body.otp !== OTP) fail(400, `Mã OTP không đúng. Mã của bản demo là ${OTP}.`);
      if (body.purpose === 'STUDENT' && user.pending) {
        user.school = schoolOf(user.pending);
        user.student_email = user.pending;
      }
      delete user.pending;
      state.me = user.id;
      return { token: 'demo', user: viewUser(user), message: body.purpose === 'STUDENT' ? `Đã nhận huy hiệu ${user.school}.` : `Chào ${user.name}!` };
    }],
    ['POST', /^\/api\/auth\/verify-student$/, ({ state, body }) => {
      const user = me(state);
      const email = text(body.student_email, 120).toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email) || !schoolOf(email)) fail(400, 'Vui lòng dùng email sinh viên có đuôi .edu.vn.');
      user.pending = email;
      return otpFor(user, 'STUDENT', email);
    }],
    ['GET', /^\/api\/auth\/me$/, ({ state }) => ({ user: viewUser(me(state)) })],

    ['GET', /^\/api\/products$/, ({ state, query }) => {
      const q = (query.get('q') || '').toLowerCase();
      const products = state.products
        .filter((item) => item.status === 'AVAILABLE' && (!query.get('category') || item.category === query.get('category')) && `${item.title}\n${item.description}`.toLowerCase().includes(q))
        .sort((a, b) => b.is_promoted - a.is_promoted || newest(a, b));
      return { total: products.length, products: products.map((item) => viewProduct(state, item)) };
    }],
    ['GET', /^\/api\/products\/my$/, ({ state }) => ({
      products: state.products.filter((item) => item.seller_id === me(state).id && item.status !== 'DELETED').sort(newest).map((item) => viewProduct(state, item)),
    })],
    ['GET', /^\/api\/products\/(\d+)$/, ({ state, params }) => {
      const item = find(state.products, params[0]) || fail(404, 'Không tìm thấy sản phẩm.');
      return { product: viewProduct(state, item) };
    }],
    ['POST', /^\/api\/products$/, async ({ state, body }) => {
      const user = me(state);
      if (!user.school) fail(403, 'Bạn cần xác thực email sinh viên .edu.vn trước khi đăng bán sản phẩm.');
      const title = text(body.get('title'), 160), price = Math.round(Number(body.get('price')));
      if (title.length < 5) fail(400, 'Tiêu đề sản phẩm phải có ít nhất 5 ký tự.');
      if (!(price > 0)) fail(400, 'Giá bán phải lớn hơn 0.');
      const file = body.get('image'), link = text(body.get('image_url'), 1000);
      if (link && !/^https?:\/\//i.test(link)) fail(400, 'Ảnh (URL) phải bắt đầu bằng http:// hoặc https://.');
      const ship = yes(body.get('allow_ship_3rd')), khtn = yes(body.get('allow_khtn_routine'));
      const item = {
        id: state.next++, title, price, category: body.get('category'), condition_text: body.get('condition_text'), description: mask(String(body.get('description') || '').slice(0, 3000)),
        seller_id: user.id, image_url: file ? await shrink(file) : link || null, allow_meetup: yes(body.get('allow_meetup')) || !(ship || khtn), allow_ship_3rd: ship, allow_khtn_routine: khtn,
        meetup_location: text(body.get('meetup_location'), 200) || 'Thỏa thuận trực tiếp tại trường', is_promoted: yes(body.get('is_promoted')), status: 'AVAILABLE', created_at: new Date(),
      };
      state.products.push(item);
      user.seller_terms = true;
      return { message: 'Đăng bán thành công! Tin chỉ hiện trong trình duyệt của bạn.', product: viewProduct(state, item) };
    }],
    ['DELETE', /^\/api\/products\/(\d+)$/, ({ state, params }) => {
      const item = find(state.products, params[0]);
      if (!item || item.seller_id !== me(state).id) fail(403, 'Bạn chỉ xoá được tin do chính mình đăng.');
      if (item.status !== 'AVAILABLE') fail(409, 'Tin đã bán nên không xoá được, vì đơn hàng vẫn cần thông tin món đồ.');
      item.status = 'DELETED';
      setStatus(state.offers.filter((offer) => offer.product_id === item.id && offer.status !== 'REJECTED'), 'REJECTED');
      return { message: `Đã xoá tin "${item.title}".` };
    }],

    ['POST', /^\/api\/offers$/, ({ state, body }) => {
      const user = me(state), item = find(state.products, body.product_id), price = Math.round(Number(body.offer_price));
      if (item?.status !== 'AVAILABLE') fail(409, 'Sản phẩm đã được bán, không thể trả giá.');
      if (item.seller_id === user.id) fail(400, 'Bạn không thể trả giá cho sản phẩm của chính mình.');
      if (!(price > 0 && price < item.price)) fail(400, `Giá trả phải thấp hơn giá niêm yết ${money(item.price)}.`);
      let offer = state.offers.find((o) => o.product_id === item.id && o.buyer_id === user.id && o.status === 'PENDING');
      if (!offer) state.offers.push(offer = { id: state.next++, product_id: item.id, buyer_id: user.id, status: 'PENDING' });
      Object.assign(offer, { offer_price: price, created_at: new Date() });
      return { message: item.seller_id > 3 ? 'Đã gửi mức giá. Người bán mẫu trả lời sau vài giây, xem ở Ví của tôi.' : 'Đã gửi mức giá. Đăng nhập tài khoản người bán mẫu để ACCEPT hoặc REJECT.', offer: viewOffer(state, offer) };
    }],
    ['GET', /^\/api\/offers\/my$/, ({ state }) => {
      const { id } = me(state);
      // Người bán mẫu không có ai điều khiển: nhận từ 80% giá niêm yết, thấp hơn thì từ chối.
      for (const offer of state.offers) {
        const item = find(state.products, offer.product_id);
        if (offer.status === 'PENDING' && item.seller_id > 3 && item.seller_id < 100 && Date.now() - new Date(offer.created_at) > 4000) offer.status = offer.offer_price >= item.price * 0.8 ? 'ACCEPTED' : 'REJECTED';
      }
      Demo.save();
      const offers = [...state.offers].sort(newest).map((offer) => viewOffer(state, offer));
      return { sent: offers.filter((offer) => offer.buyer_id === id), received: offers.filter((offer) => offer.product.seller_id === id) };
    }],
    ['POST', /^\/api\/offers\/(\d+)\/respond$/, ({ state, params, body }) => {
      const offer = find(state.offers, params[0]);
      if (!offer || find(state.products, offer.product_id).seller_id !== me(state).id) fail(403, 'Chỉ người bán mới được phản hồi lời trả giá này.');
      if (offer.status !== 'PENDING') fail(409, 'Lời trả giá này đã được xử lý.');
      const accepted = body.status === 'ACCEPT';
      if (accepted) setStatus(state.offers.filter((o) => o.product_id === offer.product_id && o.status === 'PENDING'), 'REJECTED');
      offer.status = accepted ? 'ACCEPTED' : 'REJECTED';
      return { message: accepted ? `Đã chấp nhận mức giá ${money(offer.offer_price)}. Người mua có thể thanh toán escrow ngay.` : 'Đã từ chối lời trả giá.', offer: viewOffer(state, offer) };
    }],

    ['POST', /^\/api\/orders\/checkout$/, ({ state, body }) => {
      const user = me(state), item = find(state.products, body.product_id);
      if (item?.status !== 'AVAILABLE') fail(409, 'Sản phẩm đã được người khác mua. Vui lòng chọn sản phẩm khác.');
      if (item.seller_id === user.id) fail(400, 'Bạn không thể mua sản phẩm của chính mình.');
      const offer = state.offers.find((o) => o.product_id === item.id && o.buyer_id === user.id && o.status === 'ACCEPTED');
      const final_price = offer ? offer.offer_price : item.price;
      const order = {
        id: state.next++, product_id: item.id, buyer_id: user.id, final_price, voucher_code: body.voucher_code || null,
        discount_amount: body.voucher_code ? voucherFor(body.voucher_code, final_price).discount_amount : 0,
        delivery_method: body.delivery_method, delivery_detail: text(body.delivery_detail, 300) || item.meetup_location, escrow_status: 'HOLDING', created_at: new Date(),
      };
      item.status = 'SOLD';
      setStatus(state.offers.filter((o) => o.product_id === item.id && o.status === 'PENDING'), 'REJECTED');
      state.orders.push(order);
      return { order: viewOrder(state, order) };
    }],
    ['GET', /^\/api\/orders\/my$/, ({ state }) => {
      const { id } = me(state);
      const orders = [...state.orders].sort(newest).map((order) => viewOrder(state, order));
      return { buying: orders.filter((order) => order.buyer_id === id), selling: orders.filter((order) => order.product.seller_id === id) };
    }],
    ['POST', /^\/api\/orders\/(\d+)\/confirm-received$/, ({ state, params }) => {
      const order = find(state.orders, params[0]);
      if (!order || order.buyer_id !== me(state).id) fail(403, 'Chỉ người mua mới được xác nhận đã nhận hàng.');
      if (order.escrow_status !== 'HOLDING') fail(409, 'Đơn hàng này đã được xác nhận nhận hàng trước đó.');
      order.escrow_status = 'COMPLETED';
      const view = viewOrder(state, order);
      find(state.users, view.product.seller_id).wallet_balance += view.seller_receive_amount;
      return { message: `Đã giải ngân ${money(view.seller_receive_amount)} (98%) cho người bán.`, order: view };
    }],
  ];

  // Email .edu.vn -> tên trường, email khác -> null.
  function schoolOf(email) {
    const domain = email.split('@')[1] || '';
    if (!domain.endsWith('.edu.vn')) return null;
    const known = Object.keys(SCHOOLS).find((name) => domain === name || domain.endsWith(`.${name}`));
    return known ? SCHOOLS[known] : `SV ${domain.replace(/\.edu\.vn$/, '').split('.').pop().toUpperCase()}`;
  }

  Demo.start({ name: 'studeal', seed, routes, note: 'Không có email, tiền hay đơn hàng thật. Đừng nhập mật khẩu thật.' });

  // app.js giữ token trong localStorage, mà ở đây localStorage chỉ sống tới khi tải lại trang.
  if (Demo.state.me) localStorage.setItem('studeal_token', 'demo');
  let resetting = false;
  const reset = Demo.reset;
  Demo.reset = () => { resetting = true; reset(); };
  addEventListener('pagehide', () => {
    if (resetting) return;
    if (!localStorage.getItem('studeal_token')) Demo.state.me = 0;
    Demo.save();
  });
})();
