export const site = {
  title: 'Проекты',
  profile: {
    name: 'Николай Комбин',
    role: 'Продуктовый дизайнер.',
    practice: 'Рисую интерфейсы с опорой на исследования, чтобы в продукте было легче сделать выбор и выполнить задачу',
    socialLinks: [
      { id: 'telegram', label: 'Telegram', href: 'https://t.me/nikomb' },
      { id: 'email', label: 'Почта', address: '5362798@gmail.com' },
      { id: 'cv', label: 'Резюме', href: `${import.meta.env.BASE_URL}resume/index.html` },
    ] as const,
  },
};
