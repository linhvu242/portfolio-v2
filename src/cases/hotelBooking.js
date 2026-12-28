/*
 * How three hotel chains sell rooms on their own websites, at /research/hotel-booking: the research behind the case study of
 * Mandala Hospitality. Its form is that of lotusXpert.js, and it has {shot, alt, good, bad} and {source} as well. What follows from
 * it for Mandala is told in the case study.
 * All three were seen on 28 December 2026, on a computer, from the choice of a room up to the payment, with nothing filled in or sent.
 */
const shot = (name, width, height, marks) => ({src: `/research/hotel-booking/${name}.webp`, width, height, marks});
const SHOTS = {
  vinpearlRoom: shot('vinpearl-room', 1400, 700, [[950, 440, 1385, 500], [84, 560, 530, 670], [10, 6, 1236, 74], [596, 548, 888, 646]]),
  vinpearlForm: shot('vinpearl-form', 1512, 810, [[32, 146, 806, 296], [1028, 492, 1488, 558], [1416, 144, 1488, 188]]),
  vinpearlPayment: shot('vinpearl-payment', 1400, 860, [[42, 320, 902, 650], [948, 440, 1376, 498], [42, 656, 902, 724]]),
  vinpearlExtras: shot('vinpearl-extras', 1512, 810, [[436, 12, 1016, 80], [1028, 492, 1488, 558], [28, 316, 986, 740]]),
  muongThanhRoom: shot('muong-thanh-room', 1487, 812, [[1090, 616, 1484, 662], [704, 22, 958, 124], [72, 686, 992, 766], [30, 584, 384, 620]]),
  muongThanhForm: shot('muong-thanh-form', 1568, 777, [[1142, 206, 1566, 766], [26, 356, 1094, 480]]),
  muongThanhPayment: shot('muong-thanh-payment', 1512, 786, [[1100, 18, 1508, 152], [78, 154, 1036, 264], [46, 470, 1041, 720]]),
  winkRate: shot('wink-rate', 1568, 743, [[1078, 128, 1424, 268], [806, 532, 1002, 572]]),
  winkPayment: shot('wink-payment', 1372, 870, [[942, 86, 1348, 472], [30, 114, 892, 252], [30, 390, 892, 856]]),
  winkConfirm: shot('wink-confirm', 1372, 870, [[30, 588, 380, 694], [20, 14, 902, 242]]),
  winkForm: shot('wink-form', 1510, 812, [[1040, 224, 1480, 516], [1048, 88, 1472, 158]])
};
const VINPEARL = 'https://booking.vinpearl.com', MUONG_THANH = 'https://booking.muongthanh.com', WINK = 'https://wink-hotels.com/hotels/';
const chains = ['Vinpearl', 'Mường Thanh', 'Wink Hotels'];

export const vi = {
  title: 'Đối thủ',
  lead: 'Ba chuỗi khách sạn đang bán phòng trên website của họ như thế nào?',
  facts: [['Website', chains.join(', ')], ['Chuyến thử', '2 người lớn, 1 trẻ em, 2 đêm'], ['Ngày xem', '28/12/2026'], ['Phạm vi', 'Trên máy tính, từ lúc chọn phòng đến bước thanh toán']],
  sections: [
    {group: 'Cách phân tích', label: '(01) Cách phân tích', blocks: [
      {id: 'method', link: 'Ba bước đặt phòng', h: 'Tôi phân tích luồng đặt phòng như thế nào?'},
      {p: 'Tôi đặt thử **cùng một chuyến đi** trên cả ba website, rồi so sánh từng bước, từ chọn phòng đến thanh toán:'},
      {list: [
        '**Chọn phòng**: khách có thấy phòng đủ chỗ, tổng tiền, thuế phí và hạn hủy không?',
        '**Điền thông tin**: khách phải nhập những gì, tổng tiền có thay đổi không?',
        '**Thanh toán**: có những cách trả tiền nào, khách có được nhắc lại điều kiện hủy không?'
      ]},
      {p: 'Trên mỗi ảnh, **khung xanh** là điểm làm tốt, **khung đỏ** là điểm cần cải thiện. Tôi dừng trước khi bấm trả tiền.'}
    ]},
    {group: 'Vinpearl', label: '(02) Vinpearl', rule: true, blocks: [
      {id: 'vinpearl', link: 'Chọn phòng', h: 'Tổng tiền rõ từ đầu, nhưng thêm một bước mua dịch vụ'},
      {sub: 'Chọn phòng'},
      {shot: SHOTS.vinpearlRoom, alt: 'Trang chọn phòng của Vinpearl', good: [
        '**Tổng tiền** hiện ngay khi chọn phòng, ghi rõ đã gồm thuế phí.',
        '**Hạn hủy miễn phí** ghi rõ ngày giờ trong từng gói giá.',
        '**Ngày ở và số khách** luôn hiện phía trên, muốn đổi chỉ cần bấm một nút.'
      ], bad: ['**Giá thành viên được in to nhất**, trong khi tổng tiền lại tính theo giá công bố. Khách dễ thấy hai con số không khớp.']},
      {id: 'vinpearl-extras', link: 'Mua thêm dịch vụ', sub: 'Mua thêm dịch vụ'},
      {shot: SHOTS.vinpearlExtras, alt: 'Trang dịch vụ mua thêm của Vinpearl', good: [
        '**Thanh ba bước** cho khách biết mình đang ở đâu.',
        '**Tổng tiền** vẫn nằm cạnh bên khi sang bước mới.'
      ], bad: ['**Cả một bước để bán thêm dịch vụ**. Khách chỉ muốn đặt phòng cũng phải đi qua trang này.']},
      {id: 'vinpearl-form', link: 'Điền thông tin', sub: 'Điền thông tin'},
      {shot: SHOTS.vinpearlForm, alt: 'Form thông tin người đặt của Vinpearl', good: [
        '**Không bắt đăng nhập**. Khách vẫn điền được form, đăng nhập chỉ để có thêm ưu đãi.',
        '**Tổng tiền giữ nguyên** so với lúc chọn phòng.'
      ], bad: ['**Đồng hồ đếm ngược không có lời giải thích**. Khách không biết hết giờ thì chuyện gì xảy ra.']},
      {id: 'vinpearl-payment', link: 'Thanh toán', sub: 'Thanh toán'},
      {shot: SHOTS.vinpearlPayment, alt: 'Các cách thanh toán của Vinpearl', good: [
        '**Bốn cách trả tiền** bày sẵn: thẻ nội địa, thẻ quốc tế, mã QR và ví điện tử.',
        '**Tổng tiền** vẫn nằm cạnh bên lúc chọn cách trả.'
      ], bad: ['**Trả góp bị mờ đi** mà không nói vì sao không dùng được.']},
      {source: {before: 'Nguồn:', name: 'booking.vinpearl.com', href: VINPEARL, after: ', Vinpearl Wonderworld Phú Quốc, xem ngày 28/12/2026.'}}
    ]},
    {group: 'Mường Thanh', label: '(03) Mường Thanh', rule: true, blocks: [
      {id: 'muong-thanh', link: 'Chọn phòng', h: 'Chỉ hỏi số phòng, chưa hỏi đi mấy người'},
      {sub: 'Chọn phòng'},
      {shot: SHOTS.muongThanhRoom, alt: 'Trang chọn phòng của Mường Thanh', good: [
        '**Tổng tiền cả chuyến** hiện ngay sau khi chọn phòng.'
      ], bad: [
        '**Lúc tìm chỉ nhập được số phòng**, chưa hỏi đi mấy người.',
        '**Số người lớn và trẻ em hỏi sau cùng**, nên gia đình không biết ngay phòng nào hợp.',
        '**Hạn hủy viết bằng tiếng Anh** trên trang tiếng Việt.'
      ]},
      {id: 'muong-thanh-form', link: 'Điền thông tin', sub: 'Điền thông tin'},
      {p: 'Từ lúc chọn phòng đến trang này **không có thanh tiến trình** để khách biết còn bao nhiêu bước.'},
      {shot: SHOTS.muongThanhForm, alt: 'Trang điền thông tin của Mường Thanh', good: [
        '**Ngày ở, phòng và giá** nằm ngay cạnh form, khách kiểm tra lại được khi đang điền.'
      ], bad: ['**Email phải nhập hai lần**, cả hai ô đều bắt buộc.']},
      {id: 'muong-thanh-payment', link: 'Thanh toán', sub: 'Thanh toán'},
      {shot: SHOTS.muongThanhPayment, alt: 'Phần thanh toán của Mường Thanh', good: [
        '**Ghi rõ tổng tiền đã gồm thuế phí**, dù đến trang cuối khách mới thấy dòng này.'
      ], bad: [
        '**Điều kiện hủy và thanh toán bằng tiếng Anh**, ngay trước lúc khách trả tiền.',
        '**Chỉ có hai cách trả**, thẻ ATM và thẻ quốc tế, nằm trong ô phải bấm mới thấy. Không có mã QR hay ví điện tử.'
      ]},
      {source: {before: 'Nguồn:', name: 'booking.muongthanh.com', href: MUONG_THANH, after: ', Mường Thanh Luxury Khánh Hòa, xem ngày 28/12/2026.'}}
    ]},
    {group: 'Wink Hotels', label: '(04) Wink Hotels', rule: true, blocks: [
      {id: 'wink', link: 'Chọn phòng và giá', h: 'Thuế phí chỉ hiện ở bước điền thông tin'},
      {p: 'Khi bấm đặt, khách được chuyển từ website của Wink sang **website của Hyatt**.'},
      {sub: 'Chọn phòng và giá'},
      {shot: SHOTS.winkRate, alt: 'Bước chọn giá của Wink trên website Hyatt', good: [
        '**Điều kiện hủy và thanh toán** nằm ngay cạnh giá, trước khi khách bấm đặt.'
      ], bad: ['**Chỉ có giá trung bình mỗi đêm**: 1.275.000đ, tức 2.550.000đ cho hai đêm. Chưa có tổng tiền và chưa nhắc đến thuế phí.']},
      {id: 'wink-total', link: 'Điền thông tin', sub: 'Điền thông tin'},
      {shot: SHOTS.winkForm, alt: 'Bước điền thông tin của Wink trên website Hyatt', good: [
        '**Tiền phòng, thuế và phí dịch vụ** được tách rõ từng khoản.'
      ], bad: ['**Tổng tiền thành 2.945.250đ**, cao hơn 395.250đ so với bước trước.']},
      {id: 'wink-payment', link: 'Thanh toán', sub: 'Thanh toán'},
      {shot: SHOTS.winkPayment, alt: 'Phần thanh toán của Wink trên website Hyatt', good: [
        '**Bảng giá** đi theo khách khi cuộn xuống phần thanh toán.'
      ], bad: [
        '**Chỉ nhận thẻ tín dụng**. Không có mã QR, ví điện tử hay thẻ ATM nội địa.',
        '**Phải nhập cả địa chỉ và mã ZIP**, quốc gia chọn sẵn là Mỹ.'
      ]},
      {id: 'wink-confirm', link: 'Trước khi bấm đặt', sub: 'Trước khi bấm đặt'},
      {shot: SHOTS.winkConfirm, alt: 'Phần cuối trang thanh toán của Wink trên website Hyatt', good: [
        '**Điều kiện hủy và thanh toán** được nhắc lại ngay trên nút đặt phòng.'
      ], bad: ['**Tạo tài khoản được bật sẵn**, kèm ô mật khẩu bắt buộc. Khách không muốn phải tự tắt đi.']},
      {source: {before: 'Nguồn:', name: 'wink-hotels.com', href: WINK, after: ', Wink Tuy Hoa Beach, chuyển sang hyatt.com khi đặt, xem ngày 28/12/2026.'}}
    ]}
  ]
};

export const en = {
  title: 'Competitors',
  lead: 'How do three hotel chains sell rooms on their own websites?',
  facts: [['Websites', chains.join(', ')], ['Test trip', '2 adults, 1 child, 2 nights'], ['Seen on', '28 December 2026'], ['Scope', 'On a computer, from choosing a room to the payment']],
  sections: [
    {group: 'Method', label: '(01) Method', blocks: [
      {id: 'method', link: 'Three booking steps', h: 'How I looked at the booking flow'},
      {p: 'I tried to book **the same trip** on all three websites, then compared each step, from choosing a room to the payment:'},
      {list: [
        '**Choosing a room**: can guests see which rooms are large enough, the total, the taxes and fees, and the cancellation deadline?',
        '**Guest details**: what must guests fill in, and does the total change?',
        '**Payment**: how can guests pay, and are they reminded of the cancellation terms?'
      ]},
      {p: 'In each picture a **green frame** marks what works well and a **red frame** what needs work. I stopped before paying.'}
    ]},
    {group: 'Vinpearl', label: '(02) Vinpearl', rule: true, blocks: [
      {id: 'vinpearl', link: 'Choosing a room', h: 'A clear total from the start, but an extra step to sell services'},
      {sub: 'Choosing a room'},
      {shot: SHOTS.vinpearlRoom, alt: 'Vinpearl’s page for choosing a room', good: [
        '**The total** appears as soon as a room is chosen, with taxes and fees included.',
        '**The free cancellation deadline** is stated in each rate, to the hour.',
        '**Dates and guests** stay at the top, one press away from a change.'
      ], bad: ['**The member price is the largest**, while the total uses the public price. The two figures do not seem to match.']},
      {id: 'vinpearl-extras', link: 'Extra services', sub: 'Extra services'},
      {shot: SHOTS.vinpearlExtras, alt: 'Vinpearl’s page of extra services', good: [
        '**A bar of three steps** tells guests where they are.',
        '**The total** stays beside them in the new step.'
      ], bad: ['**A whole step to sell extras**. Even guests who only want a room must go through it.']},
      {id: 'vinpearl-form', link: 'Guest details', sub: 'Guest details'},
      {shot: SHOTS.vinpearlForm, alt: 'Vinpearl’s form for the guest details', good: [
        '**No need to sign in**. Guests can fill in the form without an account; signing in only brings more offers.',
        '**The total stays the same** as when the room was chosen.'
      ], bad: ['**A countdown without an explanation**. Guests are not told what happens when the time is up.']},
      {id: 'vinpearl-payment', link: 'Payment', sub: 'Payment'},
      {shot: SHOTS.vinpearlPayment, alt: 'The ways to pay at Vinpearl', good: [
        '**Four ways to pay** in plain sight: local cards, international cards, QR code and e-wallets.',
        '**The total** is still beside them as guests choose how to pay.'
      ], bad: ['**Instalments are grayed out**, with no word on why.']},
      {source: {before: 'Source:', name: 'booking.vinpearl.com', href: VINPEARL, after: ', Vinpearl Wonderworld Phú Quốc, seen on 28 December 2026.'}}
    ]},
    {group: 'Mường Thanh', label: '(03) Mường Thanh', rule: true, blocks: [
      {id: 'muong-thanh', link: 'Choosing a room', h: 'Asks how many rooms, not how many people'},
      {sub: 'Choosing a room'},
      {shot: SHOTS.muongThanhRoom, alt: 'Mường Thanh’s page for choosing a room', good: [
        '**The total for the stay** appears right after a room is chosen.'
      ], bad: [
        '**The search only takes a number of rooms**, not of people.',
        '**Adults and children are asked for last**, so a family cannot tell right away which room fits.',
        '**The cancellation deadline is in English** on a Vietnamese page.'
      ]},
      {id: 'muong-thanh-form', link: 'Guest details', sub: 'Guest details'},
      {p: 'Between choosing a room and this page there is **no progress bar** to tell guests how many steps are left.'},
      {shot: SHOTS.muongThanhForm, alt: 'Mường Thanh’s page for the guest details', good: [
        '**Dates, room and price** stand beside the form, so guests can check them as they type.'
      ], bad: ['**The email must be typed twice**; both fields are required.']},
      {id: 'muong-thanh-payment', link: 'Payment', sub: 'Payment'},
      {shot: SHOTS.muongThanhPayment, alt: 'The payment at Mường Thanh', good: [
        '**The total is said to include taxes and fees**, though guests only read this on the last page.'
      ], bad: [
        '**The cancellation and payment terms are in English**, right before guests pay.',
        '**Only two ways to pay**, local and international cards, inside a list that must be opened. No QR code, no e-wallet.'
      ]},
      {source: {before: 'Source:', name: 'booking.muongthanh.com', href: MUONG_THANH, after: ', Mường Thanh Luxury Khánh Hòa, seen on 28 December 2026.'}}
    ]},
    {group: 'Wink Hotels', label: '(04) Wink Hotels', rule: true, blocks: [
      {id: 'wink', link: 'Choosing a rate', h: 'Taxes and fees only appear with the guest details'},
      {p: 'To book, guests are sent from Wink’s website to **Hyatt’s website**.'},
      {sub: 'Choosing a rate'},
      {shot: SHOTS.winkRate, alt: 'Choosing a Wink rate on Hyatt’s website', good: [
        '**The cancellation and payment terms** stand beside the price, before guests press Book.'
      ], bad: ['**Only an average price per night**: 1,275,000đ, or 2,550,000đ for two nights. There is no total yet, and no mention of taxes and fees.']},
      {id: 'wink-total', link: 'Guest details', sub: 'Guest details'},
      {shot: SHOTS.winkForm, alt: 'The guest details for Wink on Hyatt’s website', good: [
        '**The room, tax and service charge** are listed one by one.'
      ], bad: ['**The total becomes 2,945,250đ**, 395,250đ more than one step before.']},
      {id: 'wink-payment', link: 'Payment', sub: 'Payment'},
      {shot: SHOTS.winkPayment, alt: 'The payment for Wink on Hyatt’s website', good: [
        '**The price summary** follows guests down to the payment.'
      ], bad: [
        '**Credit cards only**. No QR code, e-wallet or local bank card.',
        '**An address and ZIP code are required**, with the United States chosen as the country.'
      ]},
      {id: 'wink-confirm', link: 'Before booking', sub: 'Before booking'},
      {shot: SHOTS.winkConfirm, alt: 'The end of the payment page for Wink on Hyatt’s website', good: [
        '**The cancellation and payment terms** are repeated right above the button.'
      ], bad: ['**Creating an account is switched on**, with a required password. Guests who do not want one must switch it off.']},
      {source: {before: 'Source:', name: 'wink-hotels.com', href: WINK, after: ', Wink Tuy Hoa Beach, booked through hyatt.com, seen on 28 December 2026.'}}
    ]}
  ]
};
