/*
 * The case study of Mandala Hotel Booking, in the form of lotusXpert.js, which see. It has {more, href} as well, a line that leads
 * to another page. The prices, dates and terms on the screens are samples. The clicks were counted on the demo that the
 * pictures and videos show; nothing has been measured since the handoff, so nothing is said of bookings or revenue.
 */
const folder = '/work/mandala-booking/';

/* As in lotusXpert.js. `phone`: what stands in its place on a phone, where the words in a wide picture would be too small to read. */
const picture = (name, widths, height, more) => ({
  src: `${folder}${name}-${widths.at(-1)}.webp`, srcSet: widths.map(width => `${folder}${name}-${width}.webp ${width}w`).join(', '),
  small: `${folder}${name}-${widths[0]}.webp`, width: widths.at(-1), height, ...more
});
const drawing = (name, height, tall) => Object.fromEntries(['vi', 'en'].map(language => [language, picture(`${name}-${language}`, [1080, 1920], height,
  {panel: true, phone: {src: `${folder}${name}-${language}-phone.webp`, width: 780, height: tall}})]));
const price = drawing('price', 1101, 906), card = drawing('card', 1090, 1504), box = drawing('box', 1346, 2998);
const phones = drawing('phones', 1131, 1724), clicks = drawing('clicks', 637, 1588);
export const MEDIA = {
  cover: picture('cover', [1280, 1920, 2880], 1554),
  price: price.vi, priceEn: price.en, card: card.vi, cardEn: card.en, box: box.vi, boxEn: box.en,
  phones: phones.vi, phonesEn: phones.en, clicks: clicks.vi, clicksEn: clicks.en,
  demo: picture('demo', [1080, 1920], 1200, {video: `${folder}demo.mp4`, smallVideo: `${folder}demo-small.mp4`, framed: true}),
  demoPhone: picture('demo-phone', [1920], 1200, {video: `${folder}demo-phone.mp4`, smallVideo: `${folder}demo-phone-small.mp4`, panel: true,
    phone: {src: `${folder}demo-phone-phone.webp`, width: 780, height: 1688}})
};

export const vi = {
  lead: 'Thiết kế trang khách sạn và bước chọn phòng, để khách đặt phòng nhanh hơn ngay trên website Mandala',
  cover: 'Website Mandala Hospitality trên laptop',
  facts: [['Vai trò', 'Product Designer, người thiết kế duy nhất'], ['Nền tảng', 'Website, máy tính và điện thoại'], ['Thời gian', '1 tháng'], ['Phối hợp', 'Marketing, BA, Developer, Tester']],
  summary: [
    'Mandala có **sáu khách sạn**, và khách có thể đặt qua bên thứ ba. Tập đoàn cần **kênh đặt phòng của chính mình**, nên tôi thiết kế để khách xem phòng, so sánh và thấy tổng tiền trên cùng một trang.',
    'Tôi **không biết khách đang dừng ở đâu**, vì không có số liệu và chưa phỏng vấn được khách. Tôi tự đặt thử trên ba website khách sạn, và gặp một nơi giá **tăng 15,5%** trước khi trả tiền.',
    [
      '**Nói số tiền thật**: Giá trên thẻ phòng đã gồm thuế và phí.',
      '**Dễ so sánh**: Mỗi thẻ có tám thông tin, luôn ở cùng một vị trí.',
      '**Tổng tiền trong tầm mắt**: Khung đặt phòng đứng yên bên cạnh danh sách.',
      '**Hỏi tuổi của bé sớm**: Nếu có phụ thu, khách biết trước khi bấm đặt.',
      '**Một cột trên điện thoại**: Khung đặt phòng thành một bảng mở từ dưới lên.'
    ],
    'Tôi dùng **Claude Code** để dựng giao diện từ thiết kế. Bản dựng được bàn giao cho Developer, và cũng là **bản dùng thử** cho Mandala.',
    'Khách đi từ đầu trang đến nút Đặt phòng với **ba lần bấm** trên máy tính, bốn lần trên điện thoại. Tôi **chưa có số liệu sau khi triển khai**, nên chưa biết có thêm người đặt phòng hay không.',
    'Tự đặt phòng cho tôi câu hỏi, chưa cho tôi câu trả lời. Nếu làm lại, tôi sẽ **đưa bản dùng thử cho vài khách bấm trước**.'
  ],
  sections: [
    {group: 'Tổng quan', label: '(01) Tổng quan', blocks: [
      {id: 'context', link: 'Mandala và cơ hội', h: 'Mandala là ai, và cơ hội đặt phòng nằm ở đâu?'},
      {p: 'Mandala Hospitality là tập đoàn khách sạn tại Việt Nam. Website giới thiệu **sáu khách sạn** ở Kim Bôi, Bắc Ninh, Bắc Giang, Hải Dương, Phú Yên và Mũi Né.'},
      {p: 'Khách có thể đặt phòng Mandala qua Booking.com, Traveloka hay Agoda. Nhưng với mỗi lượt đặt qua bên thứ ba, khách sạn phải trả hoa hồng và khó giữ liên hệ trực tiếp với khách.'},
      {p: 'Thay vì phụ thuộc vào bên thứ ba, Mandala cần một **kênh đặt phòng của chính mình**, nơi khách tìm hiểu giá trị văn hoá mà thương hiệu Mandala Hospitality mang lại, chọn phòng và đặt ngay trên website.'},
      {id: 'in-short', link: 'Tóm lại', sub: 'Tóm lại'},
      {list: [
        '**Vấn đề**: Khách đã quen đặt qua ứng dụng khác. Chỉ cần thấy mất công, họ sẽ quay lại đó.',
        '**Việc của tôi**: Thiết kế trang khách sạn và bước chọn phòng, trên máy tính và điện thoại, trong một tháng.',
        '**Quyết định chính**: Để khách xem phòng, so sánh và thấy tổng tiền trên cùng một trang.',
        '**Kết quả**: Từ đầu trang đến nút Đặt phòng còn ba lần bấm trên máy tính. Giao diện tôi dựng bằng Claude Code được bàn giao cho Developer và làm bản dùng thử cho Mandala.'
      ]}
    ]},
    {group: 'Thử thách', label: '(02) Thử thách', blocks: [
      {id: 'challenge', link: 'Nhanh hơn ở đoạn nào', h: 'Đặt nhanh hơn, nhưng nhanh hơn ở đoạn nào?'},
      {p: 'Mandala muốn **tăng doanh thu đặt phòng trên website**. Phần tôi tác động được là quãng đường từ lúc khách xem khách sạn đến lúc bấm đặt.'},
      {p: 'Tôi không biết khách đang dừng ở đâu trên quãng đường đó. Website cũ không còn vào được, không có số liệu từng bước, và **tôi chưa phỏng vấn được khách Mandala**.'},
      {p: 'Để hiểu khách có thể vướng ở đâu, tôi tự đặt thử cùng một chuyến đi trên ba website khách sạn.'},
      {id: 'competitors', link: 'Đặt thử ba website', h: 'Giá tăng 15,5% trước khi tôi kịp trả tiền'},
      {p: 'Ở **Wink Hotels**, phòng hai đêm có giá 2.550.000đ lúc chọn. Sang bước điền thông tin, giá thành 2.945.250đ. Phòng không đổi, chỉ có thuế và phí dịch vụ xuất hiện muộn.'},
      {media: 'price', alt: 'Biểu đồ giá phòng ở Wink Hotels tăng 395.250đ giữa hai bước', caption: 'Cùng một phòng hai đêm ở Wink Hotels, xem ngày 28/12/2026'},
      {p: '**Mường Thanh** hỏi số người lớn và trẻ em sau cùng, nên gia đình không biết ngay phòng nào hợp. **Vinpearl** báo tổng tiền đã gồm thuế phí từ đầu, nhưng bắt khách đi qua cả một bước mua thêm dịch vụ.'},
      {p: 'Ba website, ba kiểu làm khách chậm lại. Đây là những gì tôi thấy khi tự đặt, chưa phải lời của khách Mandala.'},
      {more: 'Xem toàn bộ phần phân tích ba website', href: '/research/hotel-booking'}
    ]},
    {group: 'Trang đặt phòng', label: '(03) Trang đặt phòng', rule: true, blocks: [
      {label: 'Quyết định 01'},
      {id: 'decision-1', number: '01', link: 'Nói số tiền thật từ đầu', h: 'Nói số tiền thật ngay từ đầu'},
      {p: 'Bao nhiêu tiền? Khách hỏi câu này trước tiên, nên câu trả lời phải đúng ngay từ lần đầu.'},
      {p: 'Giá trên mỗi thẻ phòng đi cùng dòng **“Đã bao gồm thuế và phí”**. Dòng này lặp lại dưới tổng tiền, ngay trên nút Đặt phòng.'},
      {p: 'Đổi lại, giá của Mandala có thể trông cao hơn nơi chỉ ghi giá trước thuế. Tôi chấp nhận điều đó. Một con số cao hơn nhưng đúng vẫn tốt hơn một con số tự tăng ở bước sau.'},
      {label: 'Quyết định 02'},
      {id: 'decision-2', number: '02', link: 'Câu trả lời nằm trên thẻ', h: 'Đặt câu trả lời lên thẻ phòng'},
      {p: 'Tên phòng không giúp khách chọn. “Deluxe Garden View” và “Premier Mountain View” khác nhau ở đâu?'},
      {p: 'Mỗi thẻ trả lời bằng **tám thông tin, luôn ở cùng một vị trí**: loại giường, số khách, diện tích, bữa sáng, điều kiện hủy, wifi, chính sách trẻ em và giá. Khách lướt dọc là so sánh được, không phải mở từng phòng rồi nhớ lại.'},
      {p: 'Thẻ vì thế khá dày. Phần mô tả dài nằm sau liên kết “Xem chi tiết phòng”, dành cho người muốn đọc kỹ.'},
      {media: 'card', alt: 'Một thẻ phòng, bốn nhóm thông tin được đánh số', caption: 'Mọi thẻ phòng dùng chung một bố cục. Giá trong ảnh là dữ liệu mẫu'},
      {label: 'Quyết định 03'},
      {id: 'decision-3', number: '03', link: 'Giữ tổng tiền trong tầm mắt', h: 'Giữ tổng tiền trong tầm mắt'},
      {p: 'Trên máy tính, khung “Đặt phòng của bạn” **đứng yên bên cạnh danh sách**. Khách thêm một phòng, tổng tiền đổi ngay. Lướt đến hạng phòng nào, nút Đặt phòng cũng vẫn ở đó.'},
      {p: 'Khi chưa chọn phòng, nút bị khóa và khung chỉ nói một việc: hãy chọn phòng. Khách không bấm nhầm để rồi nhận một dòng báo lỗi.'},
      {media: 'box', alt: 'Khung đặt phòng khi chưa chọn phòng, khi đã chọn hai phòng và khi đi cùng một bé', caption: 'Ba trạng thái của khung đặt phòng, dữ liệu mẫu'},
      {label: 'Quyết định 04'},
      {id: 'decision-4', number: '04', link: 'Hỏi tuổi của bé trước', h: 'Hỏi tuổi của bé trước khi tính tiền'},
      {p: 'Một bé 5 tuổi và một bé 8 tuổi có thể khác nhau về chi phí. Nếu đợi đến bước cuối mới hỏi, giá lại tăng giữa chừng, đúng điều tôi đang cố tránh.'},
      {p: 'Vì vậy mỗi phòng đã chọn có phần “Chi tiết” để nhập số người lớn và số trẻ theo **hai nhóm tuổi**. Nếu có phụ thu, mức phí ghi ngay bên dưới. Ai không đi cùng trẻ nhỏ thì không cần mở phần này.'},
      {label: 'Quyết định 05'},
      {id: 'decision-5', number: '05', link: 'Một cột trên điện thoại', h: 'Trên điện thoại, một cột là đủ'},
      {p: 'Màn hình điện thoại không chứa được danh sách và khung đặt phòng cạnh nhau. Thu nhỏ cả hai thì không đọc được phần nào.'},
      {p: 'Tôi chuyển khung đặt phòng thành **một bảng mở từ dưới lên**. Khách chọn phòng trước, rồi mở bảng để kiểm tra ngày, số người và tổng tiền. Cách này tốn thêm một lần chạm, nhưng danh sách phòng được dùng trọn màn hình.'},
      {media: 'phones', alt: 'Bốn màn hình đặt phòng trên điện thoại, từ xem khách sạn đến bảng đặt phòng', caption: 'Bốn bước chính trên điện thoại, dữ liệu mẫu'}
    ]},
    {group: 'Bản dùng thử', label: '(04) Bản dùng thử', rule: true, blocks: [
      {id: 'build', link: 'Dựng bằng Claude Code', h: 'Dựng thật để thấy thứ Figma không cho thấy'},
      {p: 'Trong Figma, tổng tiền chỉ là một dòng chữ. Nó không tự cộng khi khách thêm phòng, và cũng không báo khi tôi điền sai.'},
      {p: 'Tôi dùng **Claude Code** để dựng giao diện từ thiết kế. Khi bấm được, các trạng thái phải khớp với nhau: chưa chọn phòng, đã chọn phòng, thêm một bé.'},
      {media: 'demo', alt: 'Video chọn phòng, thêm một bé và đặt phòng trên máy tính', caption: 'Đặt phòng trên máy tính, dữ liệu mẫu'},
      {id: 'handoff', link: 'Bàn giao', h: 'Một bản dựng, hai người cần xem'},
      {p: '**Developer** nhận bản dựng khi bàn giao. **Mandala** nhận chính bản đó để dùng thử. Hai bên cùng nói về một thứ bấm được, thay vì hình dung từ ảnh tĩnh.'},
      {media: 'demoPhone', alt: 'Video chọn phòng, thêm một bé và đặt phòng trên điện thoại', caption: 'Đặt phòng trên điện thoại, dữ liệu mẫu'}
    ]},
    {group: 'Kết quả', label: '(05) Kết quả', rule: true, blocks: [
      {id: 'result', link: 'Ba lần bấm', h: 'Ba lần bấm để đến bước đặt'},
      {p: 'Khi đã có ngày ở, khách bấm Xem phòng, bấm dấu cộng, rồi bấm Đặt phòng.'},
      {media: 'clicks', alt: 'Ba lần bấm: Xem phòng, dấu cộng, Đặt phòng', caption: 'Ba lần bấm trên máy tính, dữ liệu mẫu'},
      {numbers: [['3', 'Lần bấm trên máy tính'], ['4', 'Lần chạm trên điện thoại'], ['0', 'Lần chuyển trang']],
        note: 'Đếm trên bản demo với một phòng, hai người lớn, chưa tính bước điền thông tin và thanh toán.'},
      {p: 'Ba lần bấm cho biết đường đi ngắn. Nó **chưa cho biết có thêm người đặt phòng hay không**. Tôi chưa có số liệu sau khi triển khai, nên không gắn thiết kế này với doanh thu.'},
      {id: 'next', link: 'Câu hỏi tiếp theo', sub: 'Những câu hỏi tiếp theo'},
      {list: [
        'Bao nhiêu khách bấm Xem phòng rồi thật sự thêm một phòng?',
        'Khách dừng ở danh sách phòng hay ở bước điền thông tin?',
        'Trên điện thoại, khách có nhận ra bảng đặt phòng không?'
      ]}
    ]},
    {group: 'Bài học', label: '(06) Bài học', rule: true, blocks: [
      {id: 'lesson', link: 'Câu hỏi, chưa phải câu trả lời', h: 'Tự đặt phòng cho tôi câu hỏi, chưa cho tôi câu trả lời'},
      {p: 'Đặt thử trên ba website giúp tôi thấy những chỗ dễ vướng. Nhưng tôi là người thiết kế, tôi biết mình đang tìm gì. Khách thì không.'},
      {p: 'Nếu làm lại, tôi sẽ **đưa bản dùng thử cho vài khách bấm trước**, rồi mới chỉnh thêm giao diện. Đường đi ngắn chỉ có ích khi khách nhìn ra nó.'}
    ]}
  ]
};

export const en = {
  lead: 'Designing the hotel page and room selection, so guests book faster on Mandala’s own website',
  cover: 'The Mandala Hospitality website on a laptop',
  facts: [['Role', 'Product Designer, the only designer'], ['Platform', 'Website, desktop and mobile'], ['Time', '1 month'], ['Worked with', 'Marketing, BA, Developer, Tester']],
  summary: [
    'Mandala has **six hotels**, and guests can book them through third parties. The group needed **a booking channel of its own**, so I designed one page where guests see the rooms, compare them and see the total.',
    'I **didn’t know where guests were giving up**: there was no data, and I hadn’t interviewed any guests. I tried booking on three hotel websites myself, and on one the price **rose 15.5%** before I could pay.',
    [
      '**The real price**: The price on a room card includes taxes and fees.',
      '**Easy to compare**: Every card holds eight facts, always in the same place.',
      '**The total in sight**: The booking box stays beside the list.',
      '**Children’s ages, early**: If there is a surcharge, guests know before they book.',
      '**One column on a phone**: The booking box becomes a sheet that opens from the bottom.'
    ],
    'I used **Claude Code** to build the interface from the design. The build was handed over to the developer and was also the **trial version** for Mandala.',
    'Guests go from the top of the page to the Book button in **three clicks** on a computer, four taps on a phone. I **have no data from after the handoff**, so I can’t say whether more people book.',
    'Booking rooms myself gave me questions, not answers. Next time I would **put the trial version in front of a few guests first**.'
  ],
  sections: [
    {group: 'Overview', label: '(01) Overview', blocks: [
      {id: 'context', link: 'Mandala and the opportunity', h: 'Who is Mandala, and where is the booking opportunity?'},
      {p: 'Mandala Hospitality is a hotel group in Vietnam. Its website presents **six hotels** in Kim Boi, Bac Ninh, Bac Giang, Hai Duong, Phu Yen and Mui Ne.'},
      {p: 'Guests can book Mandala through Booking.com, Traveloka or Agoda. But each booking through a third party costs the hotel a commission and makes it harder to stay in direct contact with the guest.'},
      {p: 'Instead of depending on third parties, Mandala needed **a booking channel of its own**, where guests discover the cultural values the Mandala Hospitality brand offers, choose a room and book it right on the website.'},
      {id: 'in-short', link: 'In short', sub: 'In short'},
      {list: [
        '**The problem**: Guests are used to booking in other apps. If this feels like work, they go back there.',
        '**My part**: Design the hotel page and room selection, for desktop and mobile, in one month.',
        '**The key decision**: Let guests see rooms, compare them and see the total on a single page.',
        '**What followed**: From the top of the page to the Book button takes three clicks on a computer. The interface I built with Claude Code was handed over to the developer and served as Mandala’s trial version.'
      ]}
    ]},
    {group: 'Challenge', label: '(02) Challenge', blocks: [
      {id: 'challenge', link: 'Faster, but where?', h: 'Faster booking, but faster where?'},
      {p: 'Mandala wanted to **grow booking revenue on its website**. The part I could influence was the stretch from looking at a hotel to pressing Book.'},
      {p: 'I didn’t know where on that stretch guests were giving up. The old website could no longer be opened, there was no data for each step, and **I hadn’t been able to interview Mandala’s guests**.'},
      {p: 'To see where guests might get stuck, I tried booking the same trip on three hotel websites.'},
      {id: 'competitors', link: 'Booking on three websites', h: 'The price rose 15.5% before I could pay'},
      {p: 'At **Wink Hotels**, a two-night stay cost 2,550,000đ when I chose the room. At the guest details step it was 2,945,250đ. The room was the same. Taxes and service fees had simply turned up late.'},
      {media: 'priceEn', alt: 'A chart of the room price at Wink Hotels, 395,250đ higher at the second step', caption: 'The same room for two nights at Wink Hotels, seen on 28 December 2026'},
      {p: '**Mường Thanh** asks for the number of adults and children last, so a family can’t tell right away which room fits. **Vinpearl** shows the total with taxes and fees from the start, but sends guests through a whole step of extras to buy.'},
      {p: 'Three websites, three ways to slow a guest down. This is what I saw while booking myself, not what Mandala’s guests told me.'},
      {more: 'See the full analysis of the three websites', href: '/research/hotel-booking'}
    ]},
    {group: 'Booking page', label: '(03) Booking page', rule: true, blocks: [
      {label: 'Decision 01'},
      {id: 'decision-1', number: '01', link: 'Say the real price first', h: 'Say the real price from the start'},
      {p: 'How much is it? Guests ask this first, so the answer has to be right the first time.'},
      {p: 'The price on every room card comes with the line **“Taxes and fees included”**. It appears again under the total, right above the Book button.'},
      {p: 'The cost is that Mandala may look more expensive than a site that shows prices before tax. I accepted that. A higher number that is true beats a number that grows at the next step.'},
      {label: 'Decision 02'},
      {id: 'decision-2', number: '02', link: 'Answers on the card', h: 'Put the answers on the room card'},
      {p: 'Room names don’t help anyone choose. What is the difference between “Deluxe Garden View” and “Premier Mountain View”?'},
      {p: 'Each card answers with **eight facts, always in the same place**: beds, number of guests, size, breakfast, cancellation, wifi, the policy for children and the price. Guests compare by scrolling, without opening each room and trying to remember it.'},
      {p: 'That makes the card fairly dense. The long description sits behind a “View room details” link, for those who want to read more.'},
      {media: 'cardEn', alt: 'A room card with four groups of information numbered', caption: 'Every room card shares one layout. The interface is in Vietnamese and the prices are samples'},
      {label: 'Decision 03'},
      {id: 'decision-3', number: '03', link: 'Keep the total in sight', h: 'Keep the total in sight'},
      {p: 'On a computer, the “Your booking” box **stays beside the list**. Add a room and the total changes at once. Whichever room guests scroll to, the Book button is still there.'},
      {p: 'With no room chosen, the button is locked and the box says one thing: choose a room. Nobody presses it only to get an error message.'},
      {media: 'boxEn', alt: 'The booking box with no room, with two rooms, and with a child', caption: 'Three states of the booking box, with sample data'},
      {label: 'Decision 04'},
      {id: 'decision-4', number: '04', link: 'Ask children’s ages early', h: 'Ask how old the children are before adding up'},
      {p: 'A 5-year-old and an 8-year-old may not cost the same. Ask at the last step and the price rises halfway again, exactly what I was trying to avoid.'},
      {p: 'So each chosen room has a “Details” part for the number of adults, and of children in **two age groups**. If there is a surcharge, it is written right below. Guests without small children never need to open it.'},
      {label: 'Decision 05'},
      {id: 'decision-5', number: '05', link: 'One column on a phone', h: 'On a phone, one column is enough'},
      {p: 'A phone screen can’t hold the list and the booking box side by side. Shrink both and neither can be read.'},
      {p: 'I turned the booking box into **a sheet that opens from the bottom**. Guests choose a room first, then open the sheet to check the dates, the guests and the total. It costs one more tap, but the room list gets the whole screen.'},
      {media: 'phonesEn', alt: 'Four phone screens, from the hotel to the booking sheet', caption: 'The four main steps on a phone, with sample data'}
    ]},
    {group: 'Trial version', label: '(04) Trial version', rule: true, blocks: [
      {id: 'build', link: 'Built with Claude Code', h: 'Build it to see what Figma doesn’t show'},
      {p: 'In Figma, the total is only a line of text. It doesn’t add up when a guest adds a room, and it doesn’t complain when I type the wrong number.'},
      {p: 'I used **Claude Code** to build the interface from the design. Once it can be clicked, the states have to agree with each other: no room yet, a room chosen, a child added.'},
      {media: 'demo', alt: 'A video of choosing a room, adding a child and booking on a computer', caption: 'Booking on a computer, with sample data'},
      {id: 'handoff', link: 'Handoff', h: 'One build, two people who need to see it'},
      {p: 'The **developer** received the build at handoff. **Mandala** received the same build to try. Both sides talked about something they could click, instead of imagining it from still pictures.'},
      {media: 'demoPhone', alt: 'A video of choosing a room, adding a child and booking on a phone', caption: 'Booking on a phone, with sample data'}
    ]},
    {group: 'Results', label: '(05) Results', rule: true, blocks: [
      {id: 'result', link: 'Three clicks', h: 'Three clicks to the booking step'},
      {p: 'With the dates already set, guests press View rooms, the plus sign, then Book.'},
      {media: 'clicksEn', alt: 'Three clicks: View rooms, the plus sign, Book', caption: 'Three clicks on a computer, with sample data'},
      {numbers: [['3', 'Clicks on a computer'], ['4', 'Taps on a phone'], ['0', 'Page changes']],
        note: 'Counted on the demo with one room for two adults, not including guest details and payment.'},
      {p: 'Three clicks show that the path is short. They **don’t show whether more people book**. I have no data from after the handoff, so I don’t tie this design to revenue.'},
      {id: 'next', link: 'The next questions', sub: 'The next questions'},
      {list: [
        'How many guests press View rooms and then really add a room?',
        'Do guests stop at the room list or at the guest details?',
        'On a phone, do guests notice the booking sheet?'
      ]}
    ]},
    {group: 'Lesson', label: '(06) Lesson', rule: true, blocks: [
      {id: 'lesson', link: 'Questions, not answers', h: 'Booking rooms myself gave me questions, not answers'},
      {p: 'Trying three websites showed me where it is easy to get stuck. But I’m the designer, and I know what I’m looking for. A guest doesn’t.'},
      {p: 'Next time, I would **put the trial version in front of a few guests first**, and only then refine the interface. A short path only helps if guests can see it.'}
    ]}
  ]
};
