/*
 * How three hotel chains sell rooms on their own websites, at /research/hotel-booking: the research behind the case study of
 * Mandala Hospitality. Its form is that of lotusXpert.js, and it has {shot, alt, good, bad}, {table} and {source} as well.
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
    {group: 'Cách xem', label: '(01) Cách xem', blocks: [
      {id: 'method', link: 'Ba điểm nghẽn', h: 'Cùng một chuyến đi, trên ba website'},
      {p: 'Mỗi website được xem theo ba điểm nghẽn khiến khách bỏ dở khi đặt phòng:'},
      {list: ['**Tổng tiền**: khách biết mình phải trả bao nhiêu từ lúc nào?', '**Chưa thể quyết ngay**: khách có đủ thông tin về sức chứa và hạn hủy để bàn với người đi cùng không?', '**Số bước**: từ lúc chọn phòng đến lúc điền thông tin, khách phải làm thêm những gì?']},
      {p: 'Mỗi chuỗi chỉ được xem ở một khách sạn, nên các nhận xét dưới đây nói về luồng đặt phòng tại thời điểm đó.'}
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
    ]},
    {group: 'Điều rút ra', label: '(05) Điều rút ra', rule: true, blocks: [
      {id: 'compare', link: 'So sánh ba website', h: 'Chưa website nào gỡ được cả ba điểm nghẽn'},
      {p: 'Mỗi bên làm tốt một phần. Khoảng trống cho Mandala là **làm đủ cả ba trên chính website của mình**.'},
      {table: {head: chains, rows: [
        ['Tổng tiền', 'Hiện ngay khi chọn phòng, ghi rõ đã gồm thuế phí', 'Hiện ngay khi chọn phòng', 'Thuế phí hiện ở bước điền thông tin'],
        ['Số trẻ em', 'Hỏi ngay khi tìm', 'Hỏi sau khi chọn phòng', 'Hỏi ngay khi tìm'],
        ['Hạn hủy', 'Ghi ở từng gói giá', 'Ghi ở từng gói giá, bằng tiếng Anh', 'Hiện khi mở phần chọn giá'],
        ['Các bước', 'Có thanh 3 bước, thêm một trang mua dịch vụ', 'Không có thanh tiến trình', 'Chuyển sang website Hyatt']
      ]}},
      {id: 'lessons', link: 'Bài học cho Mandala', sub: 'Bài học cho Mandala'},
      {list: [
        '**Cho thấy tổng tiền ngay khi chọn phòng**, và nói rõ đã gồm thuế phí hay chưa.',
        '**Hỏi số người lớn và trẻ em ngay lúc tìm**, để gia đình thấy phòng nào đủ chỗ.',
        '**Ghi hạn hủy bằng tiếng Việt, có ngày giờ cụ thể**, ngay cạnh giá.',
        '**Không chen trang bán thêm** vào giữa lúc chọn phòng và lúc điền thông tin.',
        '**Giữ khách trên website của mình** đến hết bước đặt phòng.'
      ]}
    ]}
  ]
};

export const en = {
  title: 'Competitors',
  lead: 'How do three hotel chains sell rooms on their own websites?',
  facts: [['Websites', chains.join(', ')], ['Test trip', '2 adults, 1 child, 2 nights'], ['Seen on', '28 December 2026'], ['Scope', 'On a computer, from the search to the guest details form']],
  sections: [
    {group: 'Method', label: '(01) Method', blocks: [
      {id: 'method', link: 'Three sticking points', h: 'The same trip on three websites'},
      {p: 'Each website was looked at through the three points where guests give up on a booking:'},
      {list: ['**Total price**: when do guests learn what they will pay?', '**Not ready to decide**: do they have what they need, such as room capacity and the cancellation deadline, to talk it over with the others?', '**Number of steps**: what else must they do between choosing a room and filling in their details?']},
      {p: 'Only one hotel of each chain was looked at, so what follows describes the booking flow on that day.'}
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
    ]},
    {group: 'Findings', label: '(05) Findings', rule: true, blocks: [
      {id: 'compare', link: 'The three compared', h: 'No website solves all three yet'},
      {p: 'Each does one part well. The opening for Mandala is to **do all three, on its own website**.'},
      {table: {head: chains, rows: [
        ['Total price', 'Shown as the room is chosen, taxes and fees included', 'Shown as the room is chosen', 'Taxes and fees appear with the guest details'],
        ['Children', 'Asked for in the search', 'Asked for after the room is chosen', 'Asked for in the search'],
        ['Cancellation', 'Stated in each rate', 'Stated in each rate, in English', 'Shown when choosing a rate'],
        ['Steps', 'A bar of 3 steps, with a page of extras', 'No progress bar', 'Moves to Hyatt’s website']
      ]}},
      {id: 'lessons', link: 'Lessons for Mandala', sub: 'Lessons for Mandala'},
      {list: [
        '**Show the total as soon as a room is chosen**, and say whether it includes taxes and fees.',
        '**Ask for adults and children in the search**, so families see which rooms are large enough.',
        '**State the cancellation deadline in the guest’s language, with a date and time**, beside the price.',
        '**Put no page of extras** between choosing a room and filling in the details.',
        '**Keep guests on the hotel’s own website** until the booking is done.'
      ]}
    ]}
  ]
};
