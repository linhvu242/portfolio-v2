/*
 * How three hotel chains sell rooms on their own websites, at /research/hotel-booking: the research behind the case study of
 * Mandala Hospitality. Its form is that of lotusXpert.js, and it has {shot, alt, caption}, {table} and {source} as well.
 * All three were seen on 28 December 2026, on a computer, up to the form for the guest's details.
 */
const shot = (name, width, height, marks) => ({src: `/research/hotel-booking/${name}.webp`, width, height, marks});
const SHOTS = {
  vinpearlRoom: shot('vinpearl-room', 1400, 700, [[950, 440, 1385, 500], [84, 560, 530, 670]]),
  vinpearlExtras: shot('vinpearl-extras', 1512, 810, [[618, 14, 842, 80], [28, 316, 986, 740]]),
  muongThanhRoom: shot('muong-thanh-room', 1487, 812, [[704, 22, 958, 124], [72, 686, 992, 766]]),
  muongThanhForm: shot('muong-thanh-form', 1568, 777, [[26, 356, 1094, 480]]),
  winkRate: shot('wink-rate', 1568, 743, [[806, 532, 1002, 572]]),
  winkForm: shot('wink-form', 1510, 812, [[1048, 88, 1472, 158], [1044, 366, 1476, 398]])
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
      {id: 'vinpearl', link: 'Tổng tiền rõ từ đầu', h: 'Tổng tiền rõ từ đầu, nhưng thêm một bước mua dịch vụ'},
      {p: 'Khi chọn phòng, khách thấy ngay **tổng tiền đã gồm thuế phí** ở cột bên phải. Hạn hủy miễn phí ghi rõ ngày giờ trong từng gói giá.'},
      {shot: SHOTS.vinpearlRoom, alt: 'Trang chọn phòng của Vinpearl, khoanh đỏ tổng tiền và hạn hủy miễn phí', caption: 'Tổng tiền và hạn hủy hiện cùng lúc với phòng'},
      {id: 'vinpearl-extras', link: 'Thêm trang mua dịch vụ', sub: 'Một trang mời mua thêm, trước khi điền thông tin'},
      {p: 'Thanh tiến trình cho khách biết còn mấy bước. Nhưng bước thứ hai là **trang bán thêm dịch vụ**, khách chỉ muốn đặt phòng cũng phải đi qua.'},
      {shot: SHOTS.vinpearlExtras, alt: 'Trang dịch vụ mua thêm của Vinpearl, khoanh đỏ bước 2 và danh sách dịch vụ', caption: 'Bước 2 trong 3 bước là dịch vụ mua thêm'},
      {source: {before: 'Nguồn:', name: 'booking.vinpearl.com', href: VINPEARL, after: ', Vinpearl Wonderworld Phú Quốc, xem ngày 28/12/2026.'}}
    ]},
    {group: 'Mường Thanh', label: '(03) Mường Thanh', rule: true, blocks: [
      {id: 'muong-thanh', link: 'Hỏi số người sau', h: 'Chỉ hỏi số phòng, chưa hỏi đi mấy người'},
      {p: 'Lúc tìm, khách chỉ nhập được số phòng. **Số người lớn và trẻ em được hỏi sau khi đã chọn phòng**, nên gia đình không biết ngay phòng nào hợp với mình.'},
      {shot: SHOTS.muongThanhRoom, alt: 'Trang chọn phòng của Mường Thanh, khoanh đỏ ô số phòng và phần chọn số người', caption: 'Số người nằm ở cuối, sau khi đã chọn phòng'},
      {id: 'muong-thanh-form', link: 'Nhập email hai lần', sub: 'Form yêu cầu nhập email hai lần'},
      {p: 'Khách phải gõ lại email ở ô thứ hai. Trang cũng **không có thanh tiến trình** để họ biết còn bao nhiêu bước.'},
      {shot: SHOTS.muongThanhForm, alt: 'Form thông tin của Mường Thanh, khoanh đỏ hai ô email', caption: 'Hai ô email đều bắt buộc'},
      {source: {before: 'Nguồn:', name: 'booking.muongthanh.com', href: MUONG_THANH, after: ', Mường Thanh Luxury Khánh Hòa, xem ngày 28/12/2026.'}}
    ]},
    {group: 'Wink Hotels', label: '(04) Wink Hotels', rule: true, blocks: [
      {id: 'wink', link: 'Giá chưa gồm thuế phí', h: 'Thuế phí chỉ hiện ở bước điền thông tin'},
      {p: 'Khi bấm đặt, khách được chuyển từ website của Wink sang **website của Hyatt**. Ở bước chọn giá, khách thấy 1.275.000đ mỗi đêm, tức 2.550.000đ cho hai đêm.'},
      {shot: SHOTS.winkRate, alt: 'Bước chọn giá của Wink trên website Hyatt, khoanh đỏ giá trung bình mỗi đêm', caption: 'Lúc chọn giá: giá trung bình mỗi đêm'},
      {id: 'wink-total', link: 'Tổng tiền tăng ở bước sau', sub: 'Sang bước sau, tổng tiền tăng thêm 395.250đ'},
      {p: 'Đến bước điền thông tin, **tổng tiền thành 2.945.250đ** vì cộng thêm thuế và phí dịch vụ. Phần này được tách rõ từng khoản, nhưng khách chỉ thấy khi đã chọn xong.'},
      {shot: SHOTS.winkForm, alt: 'Bước điền thông tin, khoanh đỏ tổng tiền và khoản thuế phí', caption: 'Lúc điền thông tin: tổng tiền đã cộng thuế phí'},
      {source: {before: 'Nguồn:', name: 'wink-hotels.com', href: WINK, after: ', Wink Tuy Hoa Beach, chuyển sang hyatt.com khi đặt, xem ngày 28/12/2026.'}}
    ]},
    {group: 'So sánh', label: '(05) So sánh', rule: true, blocks: [
      {id: 'compare', link: 'Khoảng trống cho Mandala', h: 'Chưa website nào gỡ được cả ba điểm nghẽn'},
      {p: 'Mỗi bên làm tốt một phần. Khoảng trống cho Mandala là **làm đủ cả ba trên chính website của mình**.'},
      {table: {head: chains, rows: [
        ['Tổng tiền', 'Hiện ngay khi chọn phòng, ghi rõ đã gồm thuế phí', 'Hiện ngay khi chọn phòng', 'Thuế phí hiện ở bước điền thông tin'],
        ['Số trẻ em', 'Hỏi ngay khi tìm', 'Hỏi sau khi chọn phòng', 'Hỏi ngay khi tìm'],
        ['Hạn hủy', 'Ghi ở từng gói giá', 'Ghi ở từng gói giá, bằng tiếng Anh', 'Hiện khi mở phần chọn giá'],
        ['Các bước', 'Có thanh 3 bước, thêm một trang mua dịch vụ', 'Không có thanh tiến trình', 'Chuyển sang website Hyatt']
      ]}}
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
      {id: 'vinpearl', link: 'A clear total from the start', h: 'A clear total from the start, but an extra step to sell services'},
      {p: 'As soon as guests choose a room, they see **the total with taxes and fees included** on the right. Each rate states the exact date and time until which cancelling is free.'},
      {shot: SHOTS.vinpearlRoom, alt: 'Vinpearl’s room page, with red frames around the total and the free cancellation deadline', caption: 'The total and the cancellation deadline appear along with the room'},
      {id: 'vinpearl-extras', link: 'A page of extras', sub: 'A page of extras before the guest details'},
      {p: 'A progress bar shows how many steps are left. But the second step is **a page that sells extra services**, which even guests who only want a room must go through.'},
      {shot: SHOTS.vinpearlExtras, alt: 'Vinpearl’s page of extra services, with red frames around step 2 and the services', caption: 'Step 2 of 3 is extra services'},
      {source: {before: 'Source:', name: 'booking.vinpearl.com', href: VINPEARL, after: ', Vinpearl Wonderworld Phú Quốc, seen on 28 December 2026.'}}
    ]},
    {group: 'Mường Thanh', label: '(03) Mường Thanh', rule: true, blocks: [
      {id: 'muong-thanh', link: 'Guests asked for later', h: 'Asks how many rooms, not how many people'},
      {p: 'The search only takes a number of rooms. **Adults and children are asked for after a room is chosen**, so a family cannot tell right away which room fits.'},
      {shot: SHOTS.muongThanhRoom, alt: 'Mường Thanh’s room page, with red frames around the number of rooms and the number of guests', caption: 'The number of guests comes last, after the room is chosen'},
      {id: 'muong-thanh-form', link: 'Email typed twice', sub: 'The form asks for the email twice'},
      {p: 'Guests must type their email again in a second field. There is also **no progress bar** to tell them how many steps are left.'},
      {shot: SHOTS.muongThanhForm, alt: 'Mường Thanh’s guest details form, with a red frame around the two email fields', caption: 'Both email fields are required'},
      {source: {before: 'Source:', name: 'booking.muongthanh.com', href: MUONG_THANH, after: ', Mường Thanh Luxury Khánh Hòa, seen on 28 December 2026.'}}
    ]},
    {group: 'Wink Hotels', label: '(04) Wink Hotels', rule: true, blocks: [
      {id: 'wink', link: 'Rates without taxes', h: 'Taxes and fees only appear with the guest details'},
      {p: 'To book, guests are sent from Wink’s website to **Hyatt’s website**. When choosing a rate they see 1,275,000đ per night, or 2,550,000đ for two nights.'},
      {shot: SHOTS.winkRate, alt: 'Choosing a Wink rate on Hyatt’s website, with a red frame around the average price per night', caption: 'Choosing a rate: the average price per night'},
      {id: 'wink-total', link: 'The total goes up', sub: 'One step later the total is 395,250đ higher'},
      {p: 'On the guest details page **the total becomes 2,945,250đ**, as taxes and a service charge are added. Each item is listed clearly, but guests only see it after they have chosen.'},
      {shot: SHOTS.winkForm, alt: 'The guest details page, with red frames around the total and the taxes and fees', caption: 'Guest details: the total now has taxes and fees'},
      {source: {before: 'Source:', name: 'wink-hotels.com', href: WINK, after: ', Wink Tuy Hoa Beach, booked through hyatt.com, seen on 28 December 2026.'}}
    ]},
    {group: 'Comparison', label: '(05) Comparison', rule: true, blocks: [
      {id: 'compare', link: 'The opening for Mandala', h: 'No website solves all three yet'},
      {p: 'Each does one part well. The opening for Mandala is to **do all three, on its own website**.'},
      {table: {head: chains, rows: [
        ['Total price', 'Shown as the room is chosen, taxes and fees included', 'Shown as the room is chosen', 'Taxes and fees appear with the guest details'],
        ['Children', 'Asked for in the search', 'Asked for after the room is chosen', 'Asked for in the search'],
        ['Cancellation', 'Stated in each rate', 'Stated in each rate, in English', 'Shown when choosing a rate'],
        ['Steps', 'A bar of 3 steps, with a page of extras', 'No progress bar', 'Moves to Hyatt’s website']
      ]}}
    ]}
  ]
};
