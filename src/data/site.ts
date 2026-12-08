export const site = {
  title: 'Проекты',
  profile: {
    name: 'Николай Комбин',
    role: 'Продуктовый дизайнер.',
    practice: 'Рисую интерфейсы\nс опорой на исследования.\nСоздаю прототипы и микровзаимодействия\nв коде с AI‑агентами',
    socialLinks: [
      { id: 'telegram', label: 'Telegram', href: 'https://t.me/nikomb' },
      { id: 'email', label: 'Почта', address: '5362798@gmail.com' },
      { id: 'cv', label: 'Резюме', href: `${import.meta.env.BASE_URL}resume/index.html` },
    ] as const,
  },
};
