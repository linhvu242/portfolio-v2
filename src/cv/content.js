/*
 * The words of the CV: the only file to change when the CV changes. The page at /cv and the PDFs that visitors
 * download are both made from it on every deploy.
 * **bold** and [words](address) work in the lines of a job.
 */
const phone = '(+84) 36928 6896';
const email = 'Hi.linhvu@gmail.com';
const links = {behance: 'https://www.behance.net/linhvu242', linkedin: 'https://www.linkedin.com/in/linhvu99/'};
const contact = {phone, email, ...links};

export const CV = {
  en: {
    pdf: 'Linh-Vu-CV-EN.pdf',
    pageTitle: 'Linh Vũ — Product Designer — CV',
    ui: {home: 'Portfolio', language: 'Language', download: 'Download PDF', portrait: 'Portrait of Linh Vũ'},
    name: 'Linh Vũ',
    headline: 'Product Designer with 5 years of experience in fintech, B2B operations software and e-commerce',
    summary: 'Specialized in end-to-end product design, design systems and UX evaluation. Skilled at turning complex business workflows into simple, easy-to-use experiences. Works closely with PMs, BAs, developers and QA to make design decisions that improve both user experience and business results.',
    contact,
    experience: 'Experience',
    jobs: [
      {
        company: 'APEC GROUP', role: 'Product Designer', years: '05/2024 – 11/2026',
        about: 'Multi-industry corporation: designed digital products for hotel operations, finance and real estate.',
        points: [
          '**End-to-end design:** Sole designer for the group’s digital products, including a B2B hotel operations platform, a personal finance investment app, and a stock trading application.',
          '**Workflow Optimization:** simplified complex workflows (booking, check-in/check-out, transactions), cutting task steps by **30%** and reducing user errors.',
          '**Design System:** built from scratch, including design tokens, a component library and guidelines shared across all products; standardized the UI and reduced UI design time by **60%**.',
          '**Handoff & Design QA:** set up a clear handoff process documenting states, edge cases and micro-interactions, reducing post-release UI bugs by **40%**. Recognized by leadership for speeding up development.',
          '**Agile Collaboration:** worked with PMs, BAs, developers and QA from requirement clarification to handoff and design QA before every release.'
        ]
      },
      {
        company: 'MCBooks', role: 'UI/UX Designer', years: '03/2022 – 03/2024',
        about: 'Book and education publisher with an education e-commerce platform',
        points: [
          '**E-commerce UX:** designed the [mcbooks.vn](https://mcbooks.vn/) website (home, category, product detail, cart, checkout) and optimized the purchase flow, increasing conversion rate by **20%**.',
          '**Mobile App Design:** designed [Biboo](https://biboo.com.vn/), a reading and audiobook app for iOS & Android: library, reader, audiobooks and membership plans.',
          '**UI Kit & Handoff:** built a shared UI kit for web and app; handed off designs and reviewed UI with PMs and developers before release.'
        ]
      }
    ],
    skills: 'Skills',
    skillList: ['End-to-end product design', 'User flow & Information architecture', 'Wireframe, Prototype & Interaction design', 'UI mobile (iOS, Android) & web', 'Mobile-first & Responsive', 'Design system & Guideline', 'UX audit & Heuristic evaluation', 'User research & Competitive analysis', 'Usability testing', 'Handoff & Design QA'],
    tools: 'Tools',
    toolList: ['Figma / Adobe / Jira / Claude / ChatGPT'],
    education: 'Education',
    schools: [
      {name: 'UX FOUNDATION', years: '2025', points: ['UX Foundation', 'UX Research, wireframe, prototype, usability testing']},
      {name: 'Arena Multimedia', years: '2018 – 2020', points: ['Major: Graphic Design']},
      {name: 'University of Labour and Social Affairs', years: '2017 – 2021', points: ['Bachelor of Psychology']}
    ]
  },
  vi: {
    pdf: 'Linh-Vu-CV-VN.pdf',
    pageTitle: 'Linh Vũ — Product Designer — CV',
    ui: {home: 'Portfolio', language: 'Ngôn ngữ', download: 'Tải PDF', portrait: 'Chân dung Linh Vũ'},
    name: 'Linh Vũ',
    headline: 'Product Designer với 5 năm kinh nghiệm trong lĩnh vực fintech, phần mềm vận hành B2B và thương mại điện tử',
    summary: 'Chuyên sâu về thiết kế sản phẩm end-to-end, design system và đánh giá trải nghiệm người dùng; có thế mạnh tinh giản các quy trình nghiệp vụ phức tạp thành trải nghiệm dễ dùng. Phối hợp chặt chẽ với PM, BA, developer và QA, đưa ra quyết định thiết kế nhằm cải thiện cả trải nghiệm người dùng lẫn hiệu quả kinh doanh.',
    contact,
    experience: 'Kinh nghiệm',
    jobs: [
      {
        company: 'APEC GROUP', role: 'Product Designer', years: '05/2024 – 11/2026',
        about: 'Tập đoàn đa ngành: thiết kế các sản phẩm số cho mảng vận hành khách sạn, tài chính và bất động sản.',
        points: [
          '**Thiết kế end-to-end:** thiết kế 3 sản phẩm số của tập đoàn với vai trò designer duy nhất, gồm phần mềm vận hành khách sạn (B2B), ứng dụng đầu tư tài chính cá nhân và chứng khoán, hơn 300 màn hình trên web và mobile.',
          '**Tối ưu quy trình:** tinh giản quy trình nghiệp vụ phức tạp (đặt phòng, check-in/check-out, giao dịch), giảm **30%** số bước thao tác và hạn chế nhầm lẫn của người dùng.',
          '**Xây dựng design system:** xây dựng từ đầu design token, component library và guideline dùng chung cho toàn bộ sản phẩm, chuẩn hóa giao diện và rút ngắn **60%** thời gian thiết kế UI.',
          '**Bàn giao & design QA:** thiết lập quy trình bàn giao rõ ràng; tài liệu hóa trạng thái, edge case và micro-interaction, giảm **40%** lỗi UI sau phát hành. Được ban lãnh đạo ghi nhận là nhân tố giúp tăng tốc độ phát triển.',
          '**Phối hợp theo Agile:** phối hợp cùng PM, BA, Developer, QA từ làm rõ yêu cầu đến handoff và design QA trước mỗi lần phát hành.'
        ]
      },
      {
        company: 'MCBooks', role: 'UI/UX Designer', years: '03/2022 – 03/2024',
        about: 'Đơn vị xuất bản sách và giáo dục, thương mại điện tử giáo dục',
        points: [
          '**UX thương mại điện tử:** thiết kế website [mcbooks.vn](https://mcbooks.vn/) (trang chủ, danh mục, chi tiết sách, giỏ hàng, thanh toán), tối ưu luồng mua hàng giúp tăng **20%** tỷ lệ chuyển đổi.',
          '**Thiết kế ứng dụng mobile:** thiết kế ứng dụng đọc và nghe sách [Biboo](https://biboo.com.vn/) trên iOS & Android: thư viện, trình đọc, sách nói và gói hội viên.',
          '**UI kit & bàn giao:** xây dựng bộ UI kit dùng chung cho web và app; bàn giao thiết kế và kiểm tra UI cùng PM, developer trước phát hành.'
        ]
      }
    ],
    skills: 'Kỹ năng',
    skillList: ['Thiết kế sản phẩm end-to-end', 'User flow & Information architecture', 'Wireframe, Prototype & Interaction design', 'UI mobile (iOS, Android) & web', 'Mobile-first & Responsive', 'Design system & Guideline', 'UX audit & Heuristic evaluation', 'User research & Competitive analysis', 'Usability testing', 'Handoff & Design QA'],
    tools: 'Công cụ',
    toolList: ['Figma / Adobe / Jira / Claude / ChatGPT'],
    education: 'Học vấn',
    schools: [
      {name: 'UX FOUNDATION', years: '2025', points: ['UX Foundation', 'UX Research, wireframe, prototype, usability testing']},
      {name: 'Arena Multimedia', years: '2018 – 2020', points: ['Chuyên ngành: Thiết kế đồ họa']},
      {name: 'Đại học Lao động – Xã hội', years: '2017 – 2021', points: ['Cử nhân: Tâm lý học']}
    ]
  }
};
