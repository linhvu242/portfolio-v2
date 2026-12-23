/*
 * The words of the page in English and Vietnamese. The choice is made in the EN/VN dialog and kept in the
 * browser. The panels that tune the effects are tools for the owner and are not translated.
 */
import React, {createContext, useContext, useEffect, useState} from 'react';

const STORAGE_KEY = 'portfolio-language';

/** The About page has an address of its own; the rest is one page. */
export const isAbout = () => /^\/about\/?$/.test(window.location.pathname);

/* When the work as a designer began: the years on the About page count up by themselves each time this month comes round.
   The CVs are fixed files and have their own number. */
const WORK_SINCE = {year: 2021, month: 12};
const fullYears = ({year, month}, now = new Date()) => now.getFullYear() - year - (now.getMonth() + 1 < month ? 1 : 0);
const YEARS = fullYears(WORK_SINCE);

const TEXT = {
  en: {
    pageTitle: 'Lingg Vu — Product Designer',
    pageDescription: 'Lingg Vu — Product Designer. Selected work and design process.',
    hero: {},   // as in figma-text.json
    portrait: 'Portrait of Lingg Vu',
    sections: {top: 'Hero', work: 'Selected works', process: 'Process', contact: 'Contact', footer: 'Footer'},
    works: 'Works',
    view: 'View',
    openProject: name => `Open ${name} project`,
    details: {release: 'RELEASE', industry: 'INDUSTRY', service: 'SERVICE', type: 'TYPE'},
    tags: {},
    projects: [
      {short: 'A web dashboard designed to organize complex information into a clear, accessible workspace for everyday',
       long: 'A web dashboard focused on organizing complex information into a clear, accessible workspace, with a cohesive visual language that supports navigation and everyday tasks.'},
      {short: 'Mobile product experience.',
       long: 'A mobile product experience focused on clear navigation, intuitive interactions and a cohesive visual language, bringing everyday tasks together in a simple and accessible interface.'},
      {short: 'Mobile experience for vehicle rental.',
       long: 'A mobile vehicle rental experience focused on clear navigation, intuitive interactions and accessible information, bringing the rental journey together in a cohesive digital interface.'},
      {short: 'Reservation management dashboard.'}
    ],
    headline: ['My process connects research,', 'strategy and design. I start by', 'understanding the problem.'],
    steps: ['Discover', 'Design', 'Build', 'Validation'],
    pitch: 'Let’s work together',
    start: 'Start a project',
    contactLabel: '(Contact)',
    footerNav: {about: 'About', work: 'Work', process: 'Process', top: 'Back to top'},
    credit: 'Design by Linggvu',
    rights: 'All rights reserved 2026',
    close: 'Close',
    language: 'Language',
    sound: 'Sound',
    soundWaits: 'Click for sound',
    nav: {label: 'Main', home: 'Home', about: 'About', work: 'Works', process: 'Process', contact: 'Contact'},
    about: {
      pageTitle: 'About — Lingg Vu',
      intro: `I’m Linh Vu, born in 1999 and based in Hanoi, Vietnam. A product designer with ${YEARS} years in e-commerce, fintech and B2B operations software, I make complex workflows simple and use AI to optimize how I work.`,
      cv: 'Download CV',
      experience: 'Experience',
      jobs: [
        {name: 'APEC GROUP', role: 'Product Designer', years: '2024 – 2026',
         detail: 'Sole designer for the group’s digital products, from B2B hotel operations software to personal investing and stock trading apps. Built the design system from scratch, cutting UI design time by 60%.'},
        {name: 'MCBOOKS', role: 'UI/UX Designer', years: '2022 – 2024',
         detail: 'Publishing and education company. Designed the mcbooks.vn online store, lifting conversion by 20%, and the Biboo reading and audiobook app.'}
      ],
      skills: 'Skills & tools',
      skillLines: ['End-to-end product design / Design systems / UX audit / User research / Usability testing',
        'Figma / Adobe / Jira / GitHub / Claude / ChatGPT',
        'I use vibe coding to get design work done faster.'],
      education: 'Education',
      schools: [
        {name: 'UX Foundation', years: '2025', detail: 'UX research, wireframing, prototyping and usability testing'},
        {name: 'Arena Multimedia', years: '2018 – 2020', detail: 'Graphic Design'},
        {name: 'University of Labour and Social Affairs', years: '2017 – 2021', detail: 'Bachelor’s degree in Psychology'}
      ],
      collage: 'Linh Vu at work, with a photo of the Ho Chi Minh Mausoleum in Hanoi, a laptop and a mouse'
    },
    linkedin: 'Contact me at'
  },
  vi: {
    pageTitle: 'Lingg Vu — Nhà thiết kế sản phẩm',
    pageDescription: 'Lingg Vu — Nhà thiết kế sản phẩm. Dự án chọn lọc và quy trình thiết kế.',
    // By layer of figma-text.json. `x` where the longer words need another place in the menu.
    hero: {
      '789:1229': {text: 'Giới thiệu'},
      '789:1230': {text: 'Dự án', x: 479},
      '789:1231': {text: 'Quy trình', x: 555},
      '789:1219': {text: 'Liên hệ', x: 1368},
      '789:1227': {text: 'NHÀ THIẾT KẾ SẢN PHẨM VỚI 5 NĂM KINH NGHIỆM. TÔI BIẾN QUY TRÌNH PHỨC TẠP THÀNH TRẢI NGHIỆM SỐ RÕ RÀNG, TRỰC QUAN.'},
      '789:1250': {text: 'Sẵn sàng nhận việc'},
      '789:1246': {text: 'Cuộn'}
    },
    portrait: 'Chân dung Lingg Vu',
    sections: {top: 'Mở đầu', work: 'Dự án chọn lọc', process: 'Quy trình', contact: 'Liên hệ', footer: 'Chân trang'},
    works: 'Dự án',
    view: 'Xem',
    openProject: name => `Mở dự án ${name}`,
    details: {release: 'RA MẮT', industry: 'LĨNH VỰC', service: 'DỊCH VỤ', type: 'LOẠI'},
    tags: {'Case Study': 'Nghiên cứu tình huống', 'Web Dashboard': 'Trang quản trị web', 'Product Design': 'Thiết kế sản phẩm', 'Mobile App': 'Ứng dụng di động'},
    projects: [
      {short: 'Trang quản trị web giúp sắp xếp thông tin phức tạp thành một không gian làm việc rõ ràng, dễ dùng mỗi ngày.',
       long: 'Trang quản trị web sắp xếp thông tin phức tạp thành một không gian làm việc rõ ràng, dễ tiếp cận, với ngôn ngữ hình ảnh nhất quán hỗ trợ việc điều hướng và các công việc hằng ngày.'},
      {short: 'Trải nghiệm sản phẩm trên di động.',
       long: 'Sản phẩm di động chú trọng điều hướng rõ ràng, tương tác trực quan và ngôn ngữ hình ảnh nhất quán, gom các công việc hằng ngày vào một giao diện đơn giản, dễ tiếp cận.'},
      {short: 'Trải nghiệm thuê xe trên di động.',
       long: 'Trải nghiệm thuê xe trên di động chú trọng điều hướng rõ ràng, tương tác trực quan và thông tin dễ tiếp cận, gói trọn hành trình thuê xe trong một giao diện nhất quán.'},
      {short: 'Trang quản lý đặt phòng.'}
    ],
    headline: ['Quy trình của tôi kết nối', 'nghiên cứu, chiến lược và thiết kế,', 'bắt đầu từ việc hiểu rõ vấn đề.'],
    steps: ['Khám phá', 'Thiết kế', 'Xây dựng', 'Kiểm chứng'],
    pitch: 'Cùng nhau hợp tác',
    start: 'Bắt đầu dự án',
    contactLabel: '(Liên hệ)',
    footerNav: {about: 'Giới thiệu', work: 'Dự án', process: 'Quy trình', top: 'Về đầu trang'},
    credit: 'Thiết kế bởi Linggvu',
    rights: 'Bảo lưu mọi quyền 2026',
    close: 'Đóng',
    language: 'Ngôn ngữ',
    sound: 'Âm thanh',
    soundWaits: 'Bấm để nghe',
    nav: {label: 'Chính', home: 'Trang chủ', about: 'Giới thiệu', work: 'Dự án', process: 'Quy trình', contact: 'Liên hệ'},
    about: {
      pageTitle: 'Giới thiệu — Lingg Vu',
      intro: `Tôi là Linh Vũ, sinh năm 1999, sống tại Hà\u00a0Nội, Việt\u00a0Nam. Là nhà thiết kế sản phẩm với ${YEARS} năm kinh nghiệm trong thương mại điện tử, fintech và phần mềm vận hành B2B, tôi đơn giản hóa quy trình phức tạp và ứng dụng AI để tối ưu cách làm việc.`,
      cv: 'Tải CV',
      experience: 'Kinh nghiệm',
      jobs: [
        {name: 'APEC GROUP', role: 'Product Designer', years: '2024 – 2026',
         detail: 'Designer duy nhất phụ trách các sản phẩm số của tập đoàn, từ phần mềm vận hành khách sạn (B2B) đến ứng dụng đầu tư tài chính cá nhân và chứng khoán. Xây dựng design system từ đầu, rút ngắn 60% thời gian thiết kế UI.'},
        {name: 'MCBOOKS', role: 'UI/UX Designer', years: '2022 – 2024',
         detail: 'Đơn vị xuất bản sách và giáo dục. Thiết kế website bán sách mcbooks.vn, giúp tăng 20% tỷ lệ chuyển đổi, và ứng dụng đọc, nghe sách Biboo.'}
      ],
      skills: 'Kỹ năng & công cụ',
      skillLines: ['Thiết kế sản phẩm end-to-end / Design system / UX audit / User research / Usability testing',
        'Figma / Adobe / Jira / GitHub / Claude / ChatGPT',
        'Tôi dùng vibe coding để hoàn thành công việc thiết kế nhanh hơn.'],
      education: 'Học vấn',
      schools: [
        {name: 'UX Foundation', years: '2025', detail: 'Nghiên cứu UX, wireframe, prototype và usability testing'},
        {name: 'Arena Multimedia', years: '2018 – 2020', detail: 'Thiết kế đồ họa'},
        {name: 'Đại học Lao động – Xã hội', years: '2017 – 2021', detail: 'Cử nhân Tâm lý học'}
      ],
      collage: 'Linh Vũ đang làm việc, cùng ảnh Lăng Chủ tịch Hồ Chí Minh ở Hà Nội, laptop và chuột'
    },
    linkedin: 'Liên hệ với tôi qua'
  }
};

/** Sent on window once the page shows another language: the glass of the Hero then repaints what lies under it. */
export const TEXT_CHANGED = 'portfolio:text-changed';

const LanguageContext = createContext({language: 'en', text: TEXT.en, setLanguage: () => {}});

/** {language, text, setLanguage} */
export const useLanguage = () => useContext(LanguageContext);

function savedLanguage() {
  try { return localStorage.getItem(STORAGE_KEY) === 'vi' ? 'vi' : 'en'; } catch (error) { return 'en'; }
}

export function LanguageProvider({children}) {
  const [language, setLanguage] = useState(savedLanguage);
  const text = TEXT[language];
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = isAbout() ? text.about.pageTitle : text.pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', text.pageDescription);
    try { localStorage.setItem(STORAGE_KEY, language); } catch (error) { /* storage unavailable */ }
    document.body.getBoundingClientRect();   // lays the new words out, so the fonts they need are already loading
    window.dispatchEvent(new Event(TEXT_CHANGED));
  }, [language, text]);
  return <LanguageContext.Provider value={{language, text, setLanguage}}>{children}</LanguageContext.Provider>;
}
