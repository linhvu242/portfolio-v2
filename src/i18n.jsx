/*
 * The words of the page in English and Vietnamese. The choice is made in the EN/VN dialog and kept in the
 * browser. The panels that tune the effects are tools for the owner and are not translated.
 */
import React, {createContext, useContext, useEffect, useState} from 'react';

const STORAGE_KEY = 'portfolio-language';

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
    enter: 'Enter',
    withSound: 'With sound',
    about: 'I’m Lingg Vu, a Product Designer with 5 years of experience. I turn complex workflows into clear, intuitive digital experiences.',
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
    enter: 'Vào trang',
    withSound: 'Có âm thanh',
    about: 'Tôi là Lingg Vu, nhà thiết kế sản phẩm với 5 năm kinh nghiệm. Tôi biến những quy trình phức tạp thành trải nghiệm số rõ ràng, trực quan.',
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
    document.title = text.pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', text.pageDescription);
    try { localStorage.setItem(STORAGE_KEY, language); } catch (error) { /* storage unavailable */ }
    document.body.getBoundingClientRect();   // lays the new words out, so the fonts they need are already loading
    window.dispatchEvent(new Event(TEXT_CHANGED));
  }, [language, text]);
  return <LanguageContext.Provider value={{language, text, setLanguage}}>{children}</LanguageContext.Provider>;
}
