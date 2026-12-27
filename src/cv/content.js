/*
 * The words of the CV: the only file to change when the CV changes. The page at /cv and the PDFs that visitors
 * download are both made from it on every deploy.
 * **bold** and [words](address) work in the lines of a job and of the skills.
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
        about: 'Multi-industry corporation: digital products for hotel operations, finance and real estate.',
        points: [
          '**End-to-end design:** sole designer of 3 products: a B2B hotel operations platform, a personal investment app and a stock trading app, on web and mobile.',
          '**Workflow optimization:** simplified the booking, check-in/check-out and transaction flows, cutting task steps by **30%** and reducing user errors.',
          '**AI-native design workflow:** used AI to shorten the research phase, then turned ideas directly into working, coded prototypes to validate them early.',
          '**Design system:** built design tokens, a component library and guidelines from scratch, shared across all products, reducing UI design time by **60%**.',
          '**Handoff & design QA:** documented states, edge cases and micro-interactions, reducing post-release UI bugs by **40%**. Recognized by leadership for speeding up development.',
          '**Agile collaboration:** worked with PMs, BAs, developers and QA from clarifying requirements up to every release.'
        ]
      },
      {
        company: 'MCBooks', role: 'UI/UX Designer', years: '12/2021 – 03/2024',
        about: 'Book and education publisher with an education e-commerce platform',
        points: [
          '**E-commerce UX:** designed the [mcbooks.vn](https://mcbooks.vn/) website and optimized the purchase flow from home page to checkout, increasing conversion rate by **20%**.',
          '**Mobile app:** designed [Biboo](https://biboo.com.vn/), a reading and audiobook app for iOS & Android, with a library, reader, audiobooks and membership plans.',
          '**UI kit & handoff:** built a shared UI kit for web and app, and reviewed UI with PMs and developers before release.'
        ]
      }
    ],
    skills: 'Skills',
    skillList: [
      '**Product:** Product thinking, end-to-end design, user flow & information architecture',
      '**Research:** User research, competitive analysis, usability testing, UX audit & heuristic evaluation',
      '**Design:** Wireframe, prototype & interaction design, UI mobile (iOS, Android) & web, responsive, design system',
      '**AI & delivery:** AI-assisted research, coded prototypes with AI, handoff & design QA'
    ],
    tools: 'Tools',
    toolList: ['Figma / Adobe / Jira / Claude'],
    education: 'Education',
    schools: [
      {name: 'UX FOUNDATION', years: '2025', points: ['UX research, wireframe, prototype, usability testing']},
      {name: 'Arena Multimedia', years: '2018 – 2020', points: ['Graphic Design']},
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
        about: 'Tập đoàn đa ngành: sản phẩm số cho vận hành khách sạn, tài chính và bất động sản.',
        points: [
          '**Thiết kế end-to-end:** designer duy nhất của 3 sản phẩm gồm phần mềm vận hành khách sạn (B2B), ứng dụng đầu tư tài chính cá nhân và chứng khoán, trên web và mobile.',
          '**Tối ưu quy trình nghiệp vụ:** tinh giản luồng đặt phòng, check-in/check-out và giao dịch, giảm **30%** số bước thao tác và hạn chế nhầm lẫn.',
          '**Quy trình thiết kế AI-native:** dùng AI để rút ngắn giai đoạn research, rồi chuyển thẳng ý tưởng thành prototype chạy được bằng code để kiểm chứng sớm.',
          '**Design system:** xây từ đầu design token, component library và guideline dùng chung cho mọi sản phẩm, rút ngắn **60%** thời gian thiết kế UI.',
          '**Bàn giao & design QA:** tài liệu hóa trạng thái, edge case và micro-interaction, giảm **40%** lỗi UI sau phát hành. Được ban lãnh đạo ghi nhận giúp tăng tốc độ phát triển.',
          '**Phối hợp Agile:** làm việc cùng PM, BA, developer và QA từ làm rõ yêu cầu đến trước mỗi lần phát hành.'
        ]
      },
      {
        company: 'MCBooks', role: 'UI/UX Designer', years: '12/2021 – 03/2024',
        about: 'Đơn vị xuất bản sách và giáo dục, thương mại điện tử giáo dục',
        points: [
          '**UX thương mại điện tử:** thiết kế website [mcbooks.vn](https://mcbooks.vn/) và tối ưu luồng mua hàng từ trang chủ đến thanh toán, tăng **20%** tỷ lệ chuyển đổi.',
          '**Ứng dụng mobile:** thiết kế ứng dụng đọc và nghe sách [Biboo](https://biboo.com.vn/) trên iOS & Android, gồm thư viện, trình đọc, sách nói và gói hội viên.',
          '**UI kit & bàn giao:** xây dựng UI kit dùng chung cho web và app, kiểm tra UI cùng PM và developer trước phát hành.'
        ]
      }
    ],
    skills: 'Kỹ năng',
    skillList: [
      '**Sản phẩm:** Product thinking, thiết kế end-to-end, user flow & information architecture',
      '**Research:** User research, competitive analysis, usability testing, UX audit & heuristic evaluation',
      '**Thiết kế:** Wireframe, prototype & interaction design, UI mobile (iOS, Android) & web, responsive, design system',
      '**AI & bàn giao:** AI-assisted research, prototype bằng code với AI, handoff & design QA'
    ],
    tools: 'Công cụ',
    toolList: ['Figma / Adobe / Jira / Claude'],
    education: 'Học vấn',
    schools: [
      {name: 'UX FOUNDATION', years: '2025', points: ['UX research, wireframe, prototype, usability testing']},
      {name: 'Arena Multimedia', years: '2018 – 2020', points: ['Thiết kế đồ họa']},
      {name: 'Đại học Lao động – Xã hội', years: '2017 – 2021', points: ['Cử nhân Tâm lý học']}
    ]
  }
};
