/*
 * How three hotel chains sell rooms on their own websites, at /research/hotel-booking: the research behind the case study of
 * Mandala Hospitality. Its form is that of lotusXpert.js, and it has {shot, alt, good, bad} and {source} as well. What follows from
 * it for Mandala is told in the case study.
 * All three were seen on 28 December 2026, on a computer, up to the form for the guest's details.
 */
const shot = (name, width, height, marks) => ({src: `/research/hotel-booking/${name}.webp`, width, height, marks});
const SHOTS = {
  vinpearlRoom: shot('vinpearl-room', 1400, 700, [[950, 440, 1385, 500], [84, 560, 530, 670], [10, 6, 1236, 74], [596, 548, 888, 646]]),
  vinpearlExtras: shot('vinpearl-extras', 1512, 810, [[436, 12, 1016, 80], [1028, 492, 1488, 558], [28, 316, 986, 740]]),
  muongThanhRoom: shot('muong-thanh-room', 1487, 812, [[1090, 616, 1484, 662], [704, 22, 958, 124], [72, 686, 992, 766], [30, 584, 384, 620]]),
  muongThanhForm: shot('muong-thanh-form', 1568, 777, [[1142, 206, 1566, 766], [26, 356, 1094, 480]]),
  winkRate: shot('wink-rate', 1568, 743, [[1078, 128, 1424, 268], [806, 532, 1002, 572]]),
  winkForm: shot('wink-form', 1510, 812, [[1040, 224, 1480, 516], [1048, 88, 1472, 158]])
};
const VINPEARL = 'https://booking.vinpearl.com', MUONG_THANH = 'https://booking.muongthanh.com', WINK = 'https://wink-hotels.com/hotels/';
const chains = ['Vinpearl', 'Mường Thanh', 'Wink Hotels'];

export const vi = {
  title: 'Đối thủ',
  lead: 'Ba chuỗi khách sạn đang bán phòng trên website của họ như thế nào?',
  facts: [['Website', chains.join(', ')], ['Chuyến thử', '2 người lớn, 1 trẻ em, 2 đêm'], ['Ngày xem', '28/12/2026'], ['Phạm vi', 'Trên máy tính, từ lúc tìm phòng đến form điền thông tin']],
  sections: [
    {group: 'Cách phân tích', label: '(01) Cách phân tích', blocks: [
      {id: 'method', link: 'Ba bước đặt phòng', h: 'Tôi phân tích luồng đặt phòng như thế nào?'},
      {p: 'Tôi đặt thử **cùng một chuyến đi** trên cả ba website, rồi so sánh ba bước mà khách nào cũng phải đi qua:'},
      {list: [
        '**Tìm phòng**: website có hỏi đủ số người lớn và trẻ em không?',
        '**Chọn phòng và giá**: khách có thấy tổng tiền, thuế phí và hạn hủy không?',
        '**Điền thông tin**: khách phải nhập những gì, tổng tiền có thay đổi không?'
      ]},
      {p: 'Trên mỗi ảnh, **khung xanh** là điểm làm tốt, **khung đỏ** là điểm cần cải thiện. Tôi dừng ở form điền thông tin, chưa xem bước thanh toán.'}
    ]},
    {group: 'Vinpearl', label: '(02) Vinpearl', rule: true, blocks: [
      {id: 'vinpearl', link: 'Trang chọn phòng', h: 'Tổng tiền rõ từ đầu, nhưng thêm một bước mua dịch vụ'},
      {sub: 'Trang chọn phòng'},
      {shot: SHOTS.vinpearlRoom, alt: 'Trang chọn phòng của Vinpearl', good: [
        '**Tổng tiền** hiện ngay khi chọn phòng, ghi rõ đã gồm thuế phí.',
        '**Hạn hủy miễn phí** ghi rõ ngày giờ trong từng gói giá.',
        '**Ngày ở và số khách** luôn hiện phía trên, muốn đổi chỉ cần bấm một nút.'
      ], bad: ['**Giá thành viên được in to nhất**, trong khi tổng tiền lại tính theo giá công bố. Khách dễ thấy hai con số không khớp.']},
      {id: 'vinpearl-extras', link: 'Trang mua thêm dịch vụ', sub: 'Trang mua thêm dịch vụ'},
      {shot: SHOTS.vinpearlExtras, alt: 'Trang dịch vụ mua thêm của Vinpearl', good: [
        '**Thanh ba bước** cho khách biết mình đang ở đâu.',
        '**Tổng tiền** vẫn nằm cạnh bên khi sang bước mới.'
      ], bad: ['**Cả một bước để bán thêm dịch vụ**. Khách chỉ muốn đặt phòng cũng phải đi qua trang này.']},
      {source: {before: 'Nguồn:', name: 'booking.vinpearl.com', href: VINPEARL, after: ', Vinpearl Wonderworld Phú Quốc, xem ngày 28/12/2026.'}}
    ]},
    {group: 'Mường Thanh', label: '(03) Mường Thanh', rule: true, blocks: [
      {id: 'muong-thanh', link: 'Trang chọn phòng', h: 'Chỉ hỏi số phòng, chưa hỏi đi mấy người'},
      {sub: 'Trang chọn phòng'},
      {shot: SHOTS.muongThanhRoom, alt: 'Trang chọn phòng của Mường Thanh', good: [
        '**Tổng tiền cả chuyến** hiện ngay sau khi chọn phòng.'
      ], bad: [
        '**Lúc tìm chỉ nhập được số phòng**, chưa hỏi đi mấy người.',
        '**Số người lớn và trẻ em hỏi sau cùng**, nên gia đình không biết ngay phòng nào hợp.',
        '**Hạn hủy viết bằng tiếng Anh** trên trang tiếng Việt.'
      ]},
      {id: 'muong-thanh-form', link: 'Trang điền thông tin', sub: 'Trang điền thông tin'},
      {p: 'Từ lúc chọn phòng đến trang này **không có thanh tiến trình** để khách biết còn bao nhiêu bước.'},
      {shot: SHOTS.muongThanhForm, alt: 'Trang điền thông tin của Mường Thanh', good: [
        '**Ngày ở, phòng và giá** nằm ngay cạnh form, khách kiểm tra lại được khi đang điền.'
      ], bad: ['**Email phải nhập hai lần**, cả hai ô đều bắt buộc.']},
      {source: {before: 'Nguồn:', name: 'booking.muongthanh.com', href: MUONG_THANH, after: ', Mường Thanh Luxury Khánh Hòa, xem ngày 28/12/2026.'}}
    ]},
    {group: 'Wink Hotels', label: '(04) Wink Hotels', rule: true, blocks: [
      {id: 'wink', link: 'Trang chọn giá', h: 'Thuế phí chỉ hiện ở bước điền thông tin'},
      {p: 'Khi bấm đặt, khách được chuyển từ website của Wink sang **website của Hyatt**.'},
      {sub: 'Trang chọn giá'},
      {shot: SHOTS.winkRate, alt: 'Bước chọn giá của Wink trên website Hyatt', good: [
        '**Điều kiện hủy và thanh toán** nằm ngay cạnh giá, trước khi khách bấm đặt.'
      ], bad: ['**Chỉ có giá trung bình mỗi đêm**: 1.275.000đ, tức 2.550.000đ cho hai đêm. Chưa có tổng tiền và chưa nhắc đến thuế phí.']},
      {id: 'wink-total', link: 'Trang điền thông tin', sub: 'Trang điền thông tin'},
      {shot: SHOTS.winkForm, alt: 'Bước điền thông tin của Wink trên website Hyatt', good: [
        '**Tiền phòng, thuế và phí dịch vụ** được tách rõ từng khoản.'
      ], bad: ['**Tổng tiền thành 2.945.250đ**, cao hơn 395.250đ so với bước trước.']},
      {source: {before: 'Nguồn:', name: 'wink-hotels.com', href: WINK, after: ', Wink Tuy Hoa Beach, chuyển sang hyatt.com khi đặt, xem ngày 28/12/2026.'}}
    ]}
  ]
};

export const en = {
  title: 'Competitors',
  lead: 'How do three hotel chains sell rooms on their own websites?',
  facts: [['Websites', chains.join(', ')], ['Test trip', '2 adults, 1 child, 2 nights'], ['Seen on', '28 December 2026'], ['Scope', 'On a computer, from the search to the guest details form']],
  sections: [
    {group: 'Method', label: '(01) Method', blocks: [
      {id: 'method', link: 'Three booking steps', h: 'How I looked at the booking flow'},
      {p: 'I tried to book **the same trip** on all three websites, then compared the three steps every guest goes through:'},
      {list: [
        '**Search**: does the website ask for both adults and children?',
        '**Room and rate**: can guests see the total, the taxes and fees, and the cancellation deadline?',
        '**Guest details**: what must guests fill in, and does the total change?'
      ]},
      {p: 'In each picture a **green frame** marks what works well and a **red frame** what needs work. I stopped at the guest details form and did not look at the payment.'}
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
      {source: {before: 'Source:', name: 'wink-hotels.com', href: WINK, after: ', Wink Tuy Hoa Beach, booked through hyatt.com, seen on 28 December 2026.'}}
    ]}
  ]
};
