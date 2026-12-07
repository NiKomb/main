import dnsMain from './screens/portfolio-dns-main.webp';
import dnsShowreel from './screens/dns-configurator-showreel.mp4';
import dnsShowreelPoster from './screens/dns-configurator-showreel.webp';
import dnsSelection from './screens/portfolio-dns-selection.webp';
import dnsComparison from './screens/portfolio-dns-comparison.webp';
import dnsArticleReturnCompact from './screens/dns-article-return-compact.webp';
import dnsMotherboard from './screens/dns-motherboard.webp';
import viHeavyDelivery from './screens/vi-heavy-delivery.webp';
import viShowreel from './screens/vi-checkout-showreel.mp4';
import viShowreelPoster from './screens/vi-checkout-showreel.webp';
import {
  viCarrierNextStepScreen, viCarrierScreen, viCourierLiftScreen, viCourierScreen, viLiftingUnavailableScreen,
  viPickupScreen, viRequestScreen,
} from './vseinstrumentiScreens';

export type ProjectLink = {
  id: string;
  kind: 'presentation' | 'prototype' | 'demo' | 'journal';
  label: string;
  href: `https://${string}`;
};

export type PreviewMaskRegion = {
  left: number;
  top: number;
  width: number;
  height: number;
  radius?: number;
  previewShift?: { x?: number; y?: number };
};

export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  roundedCorners?: boolean | number;
  cropInset?: number;
  previewCrop?: {
    top: number;
    height: number;
    horizontal?: { left: number; width: number };
    contextMask?: readonly PreviewMaskRegion[];
  };
  showFull?: boolean;
  original?: { src: string; alt: string };
  comparisonLabels?: 'before' | 'after' | 'rows' | 'columns';
  zoomLabel?: string;
  // Arrow tips use the original screenshot's pixel coordinates.
  zoomArrows?: readonly { x: number; y: number; rotation?: 0 | 90 | 180 | 270; mirrored?: boolean }[];
};

export type Project = {
  id: string;
  title: string;
  summary: string;
  year?: number;
  tileSummary?: string;
  role?: string;
  cover?: { src: string; alt: string };
  coverVideo?: { src: string; poster: string; title: string };
  coverImages?: readonly ProjectImage[];
  tileIllustration?: string;
  screens?: readonly {
    id: string;
    title: string;
    description: string;
    image: ProjectImage;
    additionalImages?: readonly ProjectImage[];
  }[];
  links: readonly ProjectLink[];
};

export const dnsConfiguratorLink: ProjectLink = {
  id: 'dns-prototype',
  kind: 'prototype',
  label: 'Веб‑прототип',
  href: 'https://nikomb.github.io/dns-prototype/',
};

export const dnsDemoLink: ProjectLink = {
  id: 'dns-changes',
  kind: 'demo',
  label: 'Было / стало',
  href: 'https://nikomb.github.io/dns-prototype/?demo=changes',
};

export const viPrototypeLink: ProjectLink = {
  id: 'vi-prototype',
  kind: 'prototype',
  label: 'Веб‑прототип',
  href: 'https://nikomb.github.io/vseinstrumenti-prototype/',
};

export const viAfterLink: ProjectLink = {
  id: 'vi-after',
  kind: 'demo',
  label: 'Стало',
  href: 'https://nikomb.github.io/vseinstrumenti-prototype/?variant=after',
};

export const viJournalLink: ProjectLink = {
  id: 'vi-journal',
  kind: 'journal',
  label: 'Журнал',
  href: 'https://nikomb.github.io/vseinstrumenti-prototype/journal/',
};

export const projects = [
  {
    id: 'dns',
    title: 'DNS',
    year: 2026,
    summary: 'Конфигуратор ПК: выбор комплектующих и материалы исследования',
    tileSummary: '**50%** сравнили детали и **88%** после обзоров продолжили сборку',
    tileIllustration: dnsMotherboard,
    coverVideo: { src: dnsShowreel, poster: dnsShowreelPoster, title: 'Добавление детали в сборку DNS' },
    screens: [
      {
        id: 'dns-build',
        title: 'Сборка с двумя деталями',
        description: 'Выбраны процессор и материнская плата. Справа видны стоимость сборки и рекомендованные статьи',
        image: { src: dnsMain, alt: 'Конфигуратор ПК с выбранными процессором AMD Ryzen 7 7800X3D и материнской платой MSI B850 GAMING PLUS WIFI. Справа видны стоимость сборки и рекомендованные статьи', width: 4140, height: 3918 },
      },
      {
        id: 'dns-selection',
        title: 'Выбор процессора',
        description: 'В каталоге можно отфильтровать совместимые процессоры, посмотреть цены и открыть обзоры',
        image: { src: dnsSelection, alt: 'Модальное окно каталога процессоров с фильтрами, обзорами и карточками моделей', width: 4140, height: 2430 },
      },
      {
        id: 'dns-gallery-article-return',
        title: 'Панель возврата из статьи',
        description: 'После прокрутки панель с деталями и стоимостью сборки сужается. Кнопка «В конфигуратор» возвращает к сборке',
        image: {
          src: dnsArticleReturnCompact,
          alt: 'Компактная панель сборки с кнопкой «В конфигуратор» закреплена над разделом статьи с результатами тестирования',
          width: 2880,
          height: 1620,
          roundedCorners: 6,
          previewCrop: { top: 180, height: 963, horizontal: { left: 832, width: 1712 } },
        },
      },
      {
        id: 'dns-gallery-comparison',
        title: 'Сравнение процессоров',
        description: 'В режиме «Только различия» видны цены и отличающиеся характеристики двух процессоров',
        image: { src: dnsComparison, alt: 'Таблица сравнения AMD Ryzen 7 7800X3D и AMD Ryzen 7 9800X3D', width: 2688, height: 1590 },
      },
    ],
    links: [
      { id: 'dns-presentation', kind: 'presentation', label: 'Презентация', href: 'https://nikomb.github.io/dns-prototype/presentation/' },
      dnsConfiguratorLink,
      dnsDemoLink,
      { id: 'dns-journal', kind: 'journal', label: 'Журнал', href: 'https://nikomb.github.io/dns-prototype/journal/' },
    ],
  },
  {
    id: 'vseinstrumenti',
    title: 'ВсеИнструменты',
    year: 2026,
    summary: 'Мобильный прототип выбора доставки тяжелых товаров',
    tileSummary: '**57%** выбрали способ доставки и **43%** указали расчёт для товара',
    tileIllustration: viHeavyDelivery,
    coverVideo: { src: viShowreel, poster: viShowreelPoster, title: 'Выбор доставки в мобильном оформлении заказа' },
    coverImages: [viPickupScreen, viCourierScreen].map((image) => ({
      ...image,
      previewCrop: { top: 278, height: 864 },
    })),
    screens: [
      {
        id: 'vi-courier',
        title: 'Доставка курьером',
        description: 'При оформлении заказа можно указать адрес и дату доставки, а также выбрать, нужно ли поднять товар на этаж',
        image: viCourierScreen,
      },
      {
        id: 'vi-lifting',
        title: 'Стоимость и доступность подъёма',
        description: 'Для лёгкого товара видна доплата за подъём, для тяжёлого — причина ограничения и следующий шаг',
        image: viCourierLiftScreen,
        additionalImages: [viLiftingUnavailableScreen],
      },
      {
        id: 'vi-carrier',
        title: 'Запрос расчёта доставки через ТК',
        description: 'Покупатель видит цену товаров, отправляет запрос и узнаёт, какие условия предстоит согласовать',
        image: { ...viCarrierNextStepScreen, previewCrop: viCarrierScreen.previewCrop },
        additionalImages: [viRequestScreen],
      },
    ],
    links: [
      { id: 'vi-presentation', kind: 'presentation', label: 'Презентация', href: 'https://nikomb.github.io/vseinstrumenti-prototype/presentation/' },
      viPrototypeLink,
      { id: 'vi-before', kind: 'demo', label: 'Было', href: 'https://nikomb.github.io/vseinstrumenti-prototype/?variant=before' },
      viAfterLink,
      viJournalLink,
    ],
  },
] as const satisfies readonly Project[];
