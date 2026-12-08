import type { ProjectImage } from './projects';
import sessionGpu from './screens/dns-session-gpu.webp';
import researchCatalog from './screens/dns-research-catalog.webp';
import sessionMotherboard from './screens/dns-session-motherboard.webp';
import sessionCase from './screens/dns-session-case.webp';
import sessionCheck from './screens/dns-session-check.webp';
import sessionSave from './screens/dns-session-save.webp';
import interviewEvidence from './screens/dns-interview-evidence.webp';
import interviewEvidenceFull from './screens/dns-interview-evidence-full.webp';
import interviewComparison from './screens/dns-interview-comparison.mp4';
import interviewComparisonPoster from './screens/dns-interview-comparison.webp';
import interviewMemory from './screens/dns-interview-memory.mp4';
import interviewMemoryPoster from './screens/dns-interview-memory.webp';
import interviewComparisonList from './screens/dns-interview-comparison-list.mp4';
import interviewComparisonListPoster from './screens/dns-interview-comparison-list.webp';
import prioritizationEvidenceFull from './screens/dns-prioritization-evidence-full.webp';
import competitorCitilink from './screens/dns-competitor-citilink.webp';
import competitorRegard from './screens/dns-competitor-regard.webp';
import competitorXcore from './screens/dns-competitor-xcore.webp';
import compareBefore from './screens/dns-compare-before.webp';
import compareSelection from './screens/dns-compare-select.webp';
import compareTable from './screens/dns-compare-table.webp';
import compareTableExpanded from './screens/dns-compare-table-expanded.webp';
import productCardComparison from './screens/dns-product-card-comparison.webp';
import filterPanelComparison from './screens/dns-filter-panel-comparison.png';
import catalogArticlesBefore from './screens/dns-catalog-articles-before.webp';
import catalogArticlesAfter from './screens/dns-catalog-articles-after.webp';
import catalogArticlesDetail from './screens/dns-catalog-articles-detail.png';
import articlePanelBefore from './screens/dns-article-panel-before.webp';
import articlePanelAfter from './screens/dns-article-panel-after.webp';
import articlePanelStates from './screens/dns-article-panel-states.webp';
import hoverModalWithoutSwitch from './screens/dns-hover-modal-before.webp';
import hoverModalWithSwitch from './screens/dns-hover-modal-after.webp';
import hoverTogglePanels from './screens/dns-hover-toggle-states.png';
import hoverCardDifferences from './screens/dns-hover-card-differences.png';
import processorScenario from './screens/dns-processor-scenario.mp4';
import processorScenarioPoster from './screens/dns-processor-scenario.webp';
import quickChoice from './screens/dns-quick-choice.webp';
import buildRecommendedArticles from './screens/dns-build-recommended-articles.webp';

export type CaseFigure = ProjectImage & { caption: string; label?: string; comment?: string };
export type CaseFact = { title: string; detail: string; comment?: string; highlight?: boolean };
export type CaseMetric = { value: string; label: string; detail?: string; comment?: string; highlight?: boolean };

type Decision = {
  id: string;
  contentsLabel: string;
  hypothesis: number;
  hypothesisText: readonly [before: string, emphasis: string, after: string];
  metrics: readonly CaseMetric[];
  comment?: string;
  solution: string;
  detailFrames: readonly CaseFigure[];
  comparison: readonly [CaseFigure, CaseFigure];
};

// Срез исследовательского задания task-3 из журнала DNS, 16.11.2026.
const testCounts = { started: 26, selected: 24, assembled: 19, saved: 15, technical: 12 };
const testHypotheses = { comparison: 1, evidence: 2, recommendation: 3 };
const comparisonResult = { started: 14, opened: 12, withCatalog: 24 };
const evidenceResult = { opened: 18, viewed: 8, selected: 7 };
const recommendationResult = { offered: 24, viewed: 12, selected: 11 };

function ratio(numerator: number, denominator: number) {
  return `${numerator} из ${denominator}`;
}

export const dnsCase = {
  title: 'Упростил конфигуратор для сборки ПК',
  subtitle: '**50%** открыли сравнение деталей и **88%** после ухода продолжили сборку',
  role: 'Изучил, как покупатели выбирают комплектующие, спроектировал изменения в конфигураторе и проверил их с пользователями',
  status: 'Рабочая демоверсия',
  decisionsTitle: 'Проектирование',
  summary: {
    title: 'Контекст',
    context: 'В конфигураторе DNS покупатель открывает **каталог**, чтобы добавить или заменить деталь в сборке ПК. Из совместимых моделей он выбирает ту, что подходит под его задачу и бюджет',
    problem: 'В конфигураторе было трудно найти **таблицу сравнения**. Чтобы посмотреть, как детали показали себя в тестах, участники прерывали подбор и переходили на **другие сайты**',
    solution: 'Вынес **кнопку сравнения** к **фильтрам**, показал **обзоры Клуба DNS** над списком товаров и добавил в обзоры **возврат к текущей сборке**',
  },
  research: {
    title: 'Исследование',
    discussionsTitle: 'Кабинетное исследование',
    discussionAction: 'Проверил открытые чаты в Telegram и ветки Клуба DNS. Разобрал переписку в чате канала Happy PC за год и посчитал обсуждения по уникальным сборкам',
    discussionConclusion: 'В переписке **сравнивали модели и искали тесты**, которых не хватало для выбора. Эти две задачи выбрал для проверки на интервью и в тестах',
    deskMetrics: [
      { value: '336', label: 'Эпизодов выбора между моделями', detail: 'У 323 аккаунтов в HappyChat', highlight: true },
      { value: '59', label: 'Эпизодов, где искали дополнительную проверку', detail: 'У 57 аккаунтов в HappyChat' },
      {
        value: '46 из 57',
        label: 'Проверка выбора',
        detail: 'Аккаунтов, которые искали дополнительную проверку и обсуждали выбор моделей',
      },
    ],
    auditTitle: 'UX-аудит',
    auditAction: 'Прошёл сценарий добавления и замены детали в действующем DNS',
    auditProblems: [
      {
        title: 'Вход в сравнение',
        detail: 'В карточках отмечают **чекбоксы «Сравнить»**. При наведении на отмеченный чекбокс открывается **список моделей** с кнопкой «Сравнить»',
      },
      {
        title: 'Данные для выбора',
        highlight: true,
        detail: 'В выдаче видны цена и характеристики. Результаты тестов под нагрузкой нужно **искать в обзорах**',
      },
      {
        title: 'Добавление в сборку',
        detail: 'Из таблицы товар можно добавить в корзину. Для добавления в сборку включают **«Режим сборки ПК»** справа вверху списка товаров и нажимают **«Добавить»** в карточке',
      },
    ],
    auditConclusion: 'В DNS характеристики сверяют в отдельной таблице, а **результаты тестов ищут в обзорах**. В прототипе я вынес вход в сравнение и ссылки на обзоры ближе к товарам, а из обзора сделал возврат к текущей сборке',
    interviewTitle: 'Интервью',
    interviewAction: 'Провёл **шесть интервью** и посмотрел несколько стримов с подбором деталей в конфигураторе DNS. На интервью рассказывали, на что смотрят при выборе, делились пожеланиями и вспоминали, как подбирали детали в последний раз',
    interviewConclusion: 'Было **трудно найти таблицу сравнения** и понять, какие результаты тестов помогут выбрать деталь',
    interviewPrompt: 'На нескольких интервью просил сравнить детали. Если за минуту таблицу не находили, спрашивал, где искали и чего не хватало для выбора. Отдельно посмотрел запись подбора деталей профессиональным сборщиком',
    interviewFindings: [
      {
        value: '5 участников',
        label: 'Сравнение приходилось искать',
        highlight: true,
        detail: '**Четверым** понадобилась подсказка. **Ещё один** нашёл таблицу с задержкой',
      },
      {
        value: '1 участник',
        label: 'Характеристики было сложно связать с игрой',
        detail: 'По характеристикам видеокарт не смог понять, с какой из них игра пойдёт плавнее',
        comment: 'interview-quotes',
      },
      {
        value: '1 участник',
        label: 'Из сравнения видеокарта попала в корзину',
        detail: 'Ожидал увидеть деталь в сборке',
      },
    ],
    interviewResultsLimit: 'Чтобы узнать, как часто и надолго покупатели задерживаются, нужны отдельные замеры',
    interviewDetailsTitle: 'Цитаты из интервью',
    interviewQuotes: [
      {
        title: 'Сравнение видеокарт',
        detail: 'Вопрос был в том, как игра будет работать на разных видеокартах',
        quote: '«Я не знаю что мне даст больший выхлоп в игре: турбочастота либо число текстурных блоков. **Цифры красивые, но вывод я сделать не могу**»',
      },
      {
        title: 'Выбор процессора',
        detail: 'Спрашивали о потреблении под нагрузкой, 3D V-Cache и расчёте оценки',
        quote: '«Вот есть у них разница такая, а что это за разница, **мне надо идти искать на другом сайте**. Ладно.»',
      },
      {
        title: 'Возврат к сборке',
        detail: '**Один из собеседников** нажал «В корзину» у видеокарты в таблице сравнения',
        quote: '«А подожди, а почему она просто добавилась в корзину? **Отсюда я в конструктор интересно могу вернуться?**»',
        followUp: 'Другой вернулся в конфигуратор и добавил видеокарту из каталога',
      },
    ],
    framesTitle: 'Видеозаписи интервью и скриншоты',
    interviewVideos: [
      {
        src: interviewComparison,
        poster: interviewComparisonPoster,
        title: 'Поиск сравнения в каталоге видеокарт',
        caption: '«Сравнить» сначала искали в фильтрах. Отметку в карточке видеокарты долго не замечали',
      },
      {
        src: interviewMemory,
        poster: interviewMemoryPoster,
        title: 'Выбор оперативной памяти',
        caption: 'Карточку памяти открыли в отдельной вкладке, чтобы посмотреть отзывы и аналоги',
      },
      {
        src: interviewComparisonList,
        poster: interviewComparisonListPoster,
        title: 'Работа со списком сравнения',
        caption: 'Видеокарту хотели добавить в сборку. Кнопка в таблице отправила её в корзину',
      },
    ],
    frames: [
      {
        src: researchCatalog, width: 1427, height: 922, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Каталог процессоров Ryzen с отметкой «Сравнить» под названиями моделей',
        caption: 'В каталоге процессоров отметка «Сравнить» терялась рядом с рейтингом и отзывами',
      },
      {
        src: sessionCheck, width: 1377, height: 960, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Конфигуратор со списком выбранных деталей и состоянием совместимости',
        caption: 'По статусу «Несовместимо» было непонятно, почему не подходит память',
      },
      {
        src: sessionGpu, width: 1909, height: 1234, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Каталог видеокарт DNS с фильтрами, характеристиками и ценами',
        caption: 'По характеристикам было сложно понять, с какой видеокартой игра пойдёт плавнее',
      },
      {
        src: sessionMotherboard, width: 1906, height: 899, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Список материнских плат с включённым фильтром совместимости',
        caption: 'Фильтр сузил выбор материнских плат. Число слотов M.2 проверяли отдельно',
      },
      {
        src: sessionCase, width: 1338, height: 926, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Карточка корпуса DeepCool с фотографией, характеристиками и ценой',
        caption: 'Чтобы перепроверить габариты, пришлось вернуться в карточку корпуса',
      },
      {
        src: sessionSave, width: 1499, height: 924, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Собранный список комплектующих и кнопка «Сохранить» справа',
        caption: 'После выбора всех деталей сборку не всегда сохраняли',
      },
      {
        src: interviewEvidence, width: 960, height: 1976, showFull: true,
        alt: 'Таблица с заданиями и цитатами из шести интервью и отдельного подбора деталей сборщиком',
        caption: 'На интервью было трудно понять, какие тесты помогут выбрать деталь',
        original: { src: interviewEvidenceFull, alt: 'Полная таблица с заданиями и цитатами из интервью' },
      },
    ],
    competitors: {
      title: 'Конкурентный анализ',
      action: 'Посмотрел, что видно при выборе детали в трёх конфигураторах ПК',
      findings: 'В Ситилинке сразу видна клубная цена. В Регарде можно найти модель по названию и сузить список фильтрами. В X-core.by видно, сколько стоит сборка, что уже выбрано и подходят ли детали друг к другу',
      conclusion: 'В каждом конфигураторе часть данных для решения видна прямо во время подбора. Для DNS я взял тот же принцип. **Кнопка сравнения и обзоры должны быть рядом со списком деталей**, где человек решает, что добавить в сборку',
      frames: [
        {
          src: competitorCitilink, width: 1056, height: 594, showFull: true, label: 'Ситилинк',
          alt: 'Слева открыта подсказка о клубной цене в конфигураторе Ситилинка. Справа видны цена со скидкой и клубная цена',
          caption: 'По нажатию на клубную цену появляется подсказка, что для скидки достаточно зарегистрироваться',
        },
        {
          src: competitorRegard, width: 430, height: 430, showFull: true, label: 'Регард',
          alt: 'Схема корпуса в конфигураторе Регарда с кнопками добавления деталей',
          caption: 'Детали можно добавлять прямо на схеме корпуса. Схему отметил один из шести участников',
        },
        {
          src: competitorXcore, width: 1008, height: 944, showFull: true, label: 'X-core.by',
          alt: 'Две готовые конфигурации X-core.by с ценами и наличием деталей',
          caption: 'Перед подбором отдельных деталей можно начать с готовой конфигурации',
        },
      ],
    },
    prioritization: {
      introduction: 'В матрице собраны признаки, наблюдения по сессиям и границы выводов по восьми гипотезам. Выбрал **три из восьми гипотез** по тому, что повторялось в сессиях',
      matrix: prioritizationEvidenceFull,
      limitations: 'Без доступа к статистике сервиса эффект решений не замерял, а RICE и ICE оставил без баллов. К конфликтам деталей и показу доплаты вернусь, когда будет больше примеров',
    },
  },
  test: {
    title: 'Немодерируемый UX-тест',
    action: 'Дал участникам задание самостоятельно подобрать пять комплектующих и сохранить сборку. Все проходили одну версию рабочего веб‑прототипа',
    comparison: comparisonResult,
    counts: testCounts,
    accounting: `В срезе от 16 ноября 2026 года учёл ${testCounts.started} прохождений. Каждое прохождение учитывал один раз в каждом показателе`,
    overview: [
      { value: ratio(comparisonResult.opened, comparisonResult.withCatalog), label: 'Открыли таблицу с двумя или более моделями', detail: 'Среди прохождений с каталогом' },
      { value: ratio(testCounts.assembled, testCounts.started), label: 'Подобрали все пять комплектующих' },
      { value: ratio(testCounts.saved, testCounts.started), label: 'Сохранили полную сборку', comment: 'builds-saved', highlight: true },
    ],
    conclusion: `**В ${testCounts.assembled - testCounts.saved} прохождениях все детали подобрали, но сборку не сохранили**. В следующем тесте отдельно посмотрю, что происходит после выбора последней детали. В исходном интерфейсе ещё нужно замерить, как часто покупатели находят сравнение и сколько времени на это уходит`,
    journalSource: 'https://nikomb.github.io/dns-prototype/journal/?task=task-3',
  },
  reflection: {
    title: 'Рефлексия',
    takeaways: [
      {
        title: 'Когда нужен отдельный режим',
        highlight: true,
        detail: '**Никто из пяти участников не включил сравнение по наведению**. До разработки я бы выяснил, когда участникам не хватает таблицы',
      },
      {
        title: 'Почему отложил вопросы',
        detail: 'Чтобы не отвлекать участников от выбора деталей, я **фиксировал их действия в журнале**. Что повлияло на выбор, следовало узнать после задания по сборке ПК',
      },
      {
        title: 'Что проверю первым',
        detail: 'В четырёх прохождениях **все детали подобрали, но сборку ПК не сохранили**. Проверю, считают ли участники задачу законченной после выбора последней детали и замечают ли кнопку сохранения',
      },
    ],
  },
  comparison: {
    frames: [
      {
        src: compareBefore, width: 4020, height: 2400, label: 'Было',
        zoomArrows: [{ x: 1755, y: 895, rotation: 90 }],
        alt: 'Прототип до изменений. Отметки «Сравнить» в карточках Ryzen 7 7800X3D и 9800X3D',
        caption: 'Ryzen 7 7800X3D и 9800X3D можно отметить для сравнения в карточках',
      },
      {
        src: compareSelection, width: 4020, height: 2400, label: 'Стало',
        zoomArrows: [
          { x: 794, y: 142, rotation: 90 },
          { x: 3309, y: 840, rotation: 180, mirrored: true },
        ],
        alt: 'Процессоры отмечены оранжевой иконкой сравнения рядом с избранным в карточках. У фильтров виден счётчик «2»',
        caption: 'Покупатель отмечает два процессора в списке и нажимает кнопку со счётчиком «2», чтобы сравнить их',
      },
    ] as const,
    detailFrames: [
      {
        src: productCardComparison, width: 2080, height: 992, showFull: true, label: 'Карточка товара',
        comparisonLabels: 'rows',
        zoomArrows: [
          { x: 629, y: 177, rotation: 270, mirrored: true },
          { x: 1604, y: 714, rotation: 180, mirrored: true },
        ],
        previewCrop: {
          top: 124, height: 543, horizontal: { left: 789, width: 967 },
          contextMask: [
            { left: 464, top: 27, width: 628, height: 213, radius: 17, previewShift: { x: 495, y: 131 } },
            { left: 1452, top: 539, width: 628, height: 241, radius: 17, previewShift: { x: -493, y: -134 } },
          ],
        },
        alt: 'Две карточки Ryzen 7 7800X3D. Сверху старая карточка с чекбоксом «Сравнить», снизу новая с иконкой сравнения рядом с избранным',
        caption: 'Поставил иконку сравнения рядом с избранным, чтобы покупатель мог отмечать подходящие модели прямо в списке товаров',
      },
      {
        src: filterPanelComparison, width: 1692, height: 2400, showFull: true, label: 'Панель фильтров',
        comparisonLabels: 'columns',
        zoomArrows: [{ x: 1714, y: 58, mirrored: true }],
        previewCrop: {
          top: -209, height: 538, horizontal: { left: 368, width: 956 },
          contextMask: [
            { left: 0, top: 0, width: 822, height: 120, previewShift: { x: 435, y: -92 } },
            { left: 870, top: 0, width: 822, height: 120, previewShift: { x: -435, y: 92 } },
          ],
        },
        alt: 'Старая панель с полем поиска и новая панель с кнопкой сравнения и счётчиком рядом с поиском. В зуме старая слева, новая справа',
        caption: 'Вынес кнопку сравнения к поиску, чтобы открыть таблицу прямо из каталога. Счётчик показывает, сколько деталей отмечено',
      },
    ] satisfies readonly CaseFigure[],
    iteration: {
      title: 'Почему убрал сравнение по наведению',
      shotComment: 'Пятеро сравнивали детали ещё раз. Никто из них не включил этот режим. Поэтому я оставил сравнение в таблице',
      fact: {
        title: '0 из 5 включили режим',
        highlight: true,
        comment: 'hover-mode-unused',
        detail: 'По итогам теста убрал переключатель сравнения по наведению и оставил сравнение в таблице',
        context: 'Участник сверял характеристики в карточках. Добавил сравнение с деталью из сборки по наведению. Проверил, включат ли режим при повторном сравнении',
      },
      frames: [
        {
          src: hoverModalWithSwitch, width: 4140, height: 2430, label: 'Было',
          zoomArrows: [{ x: 2883, y: 636 }],
          alt: 'Каталог с активным переключателем «Сравнение с AMD Ryzen 7 9800X3D» и карточкой Ryzen 7 5700X, показывающей различия',
          caption: 'Включён переключатель «Сравнение с AMD Ryzen 7 9800X3D». При наведении карточка показывает отличия по сокету, частотам и тепловыделению',
        },
        {
          src: hoverModalWithoutSwitch, width: 4140, height: 2430, label: 'Стало',
          alt: 'Тот же каталог без переключателя сравнения по наведению, с обычными характеристиками в карточке Ryzen 7 5700X',
          caption: 'Переключатель убран. Карточка показывает характеристики самого Ryzen 7 5700X',
        },
      ] as const,
      toggleFigure: {
        src: hoverTogglePanels, width: 3120, height: 1080, showFull: true, label: 'Переключатель сравнения',
        zoomLabel: 'отказался',
        previewCrop: {
          top: 568, height: 244, horizontal: { left: 1022, width: 929 },
          contextMask: [
            { left: 1074, top: 348, width: 627, height: 108, radius: 36, previewShift: { y: 220 } },
            { left: 1074, top: 924, width: 825, height: 108, radius: 36, previewShift: { y: -220 } },
          ],
        },
        alt: 'Сверху панель с выключенным переключателем «Различия при наведении», снизу панель с активным переключателем «Сравнение с AMD Ryzen 7 9800X3D»',
        caption: 'В ранней версии добавил переключатель, чтобы сравнить новую модель с деталью из сборки. В подписи было видно, с какой именно',
      },
      differencesFigure: {
        src: hoverCardDifferences, width: 2464, height: 584, label: 'Различия при наведении',
        zoomLabel: 'отказался',
        previewCrop: { top: 32, height: 520, horizontal: { left: 500, width: 1000 } },
        alt: 'Карточка AMD Ryzen 7 5700X с блоком «Различие» и характеристиками AMD Ryzen 7 9800X3D',
        caption: 'При наведении карточка показывала, чем модель отличается от уже выбранной. Так можно было понять, что изменится при замене',
      },
    },
  },
  scenario: {
    label: 'Сценарий',
    action: 'Покупатель открывает обзор из каталога и возвращается к подбору',
    result: 'Добавляет Ryzen 7 7800X3D в сборку и переходит к выбору материнской платы',
    video: {
      src: processorScenario,
      poster: processorScenarioPoster,
      title: 'Сценарий выбора процессора в конфигураторе DNS',
    },
  },
};

export const dnsDecisions: readonly Decision[] = [
  {
    id: 'dns-comparison',
    contentsLabel: 'Сравнение товаров',
    hypothesis: testHypotheses.comparison,
    hypothesisText: ['Если ', 'сравнение доступно при выборе или замене детали', ', пользователь заметит его без подсказки и сопоставит варианты внутри DNS.'],
    solution: 'Вынес **кнопку сравнения со счётчиком** к фильтрам, чтобы её можно было найти прямо при выборе детали. В режиме **«Только различия»** таблица показывает только строки с разными значениями',
    metrics: [
      {
        value: ratio(comparisonResult.started, comparisonResult.withCatalog),
        label: 'Начали пользоваться сравнением',
        detail: 'Учитывал прохождения с каталогом и полной записью. Первым шагом считал добавление модели или открытие таблицы, в том числе пустой',
      },
      {
        value: ratio(comparisonResult.opened, comparisonResult.withCatalog),
        label: 'Открыли таблицу с двумя или более моделями',
        detail: 'Учитывал модели одной категории, включая добавленные в самой таблице',
        comment: 'comparison-opened',
        highlight: true,
      },
      {
        value: '2 с', label: 'Медиана до первого действия со сравнением',
        detail: `От открытия каталога. Медиана по ${comparisonResult.started} замерам`,
      },
    ],
    detailFrames: [
      ...dnsCase.comparison.detailFrames,
      {
        src: compareTable, width: 2760, height: 2044, label: 'Таблица сравнения',
        zoomLabel: 'добавил',
        previewCrop: {
          top: 40, height: 760, horizontal: { left: 40, width: 1680 },
          contextMask: [{ left: 40, top: 40, width: 1680, height: 760, radius: 28 }],
        },
        alt: 'Таблица сравнения Ryzen 7 7800X3D, 9800X3D и 9700X в режиме «Только различия»',
        caption: 'Добавил таблицу сравнения. В ней можно сверить цены и характеристики отмеченных деталей',
      },
      {
        src: compareTableExpanded, width: 2760, height: 2044, label: 'Добавление модели',
        zoomLabel: 'добавил',
        previewCrop: {
          top: 536, height: 552, horizontal: { left: 40, width: 1680 },
          contextMask: [{ left: 40, top: 536, width: 1680, height: 552, radius: 28 }],
        },
        alt: 'Таблица сравнения процессоров с раскрытой лентой «Добавить». Под выбранными моделями видны другие процессоры с ценами',
        caption: 'По кнопке «Добавить» открывается список моделей с ценами. Нажатие на «+» добавляет ещё одну модель прямо в сравнение',
      },
    ],
    comparison: dnsCase.comparison.frames,
  },
  {
    id: 'dns-return',
    contentsLabel: 'Возврат из статьи',
    hypothesis: testHypotheses.evidence,
    hypothesisText: ['Если участник просмотрит в статье целевые данные о комплектующих (тесты, характеристики, совместимость), то ', 'после возврата в конфигуратор', ' он выберет или заменит деталь той же категории.'],
    solution: 'Если обзор открыт из конфигуратора, **закреплённая панель** показывает детали и сумму. Кнопка **«В конфигуратор»** возвращает к той же сборке',
    metrics: [
      {
        value: ratio(evidenceResult.viewed, evidenceResult.opened), label: 'Просмотрели целевые данные',
        detail: 'Среди открывших статью с измеряемыми данными учитывал показ целевого блока не менее пяти секунд подряд',
        comment: 'article-data-view',
        highlight: true,
      },
      {
        value: ratio(evidenceResult.selected, evidenceResult.viewed), label: 'Выбрали деталь после просмотра и возврата',
        detail: 'Учитывал ручное добавление или замену в той же категории. В знаменатель входят и просмотры, после которых выбор установить не удалось',
      },
      {
        value: '22 с', label: 'Медиана от показа данных до выбора',
        detail: `От начала подтверждённого показа до первого выбора после возврата, включая паузы. Медиана по ${evidenceResult.selected} замерам`,
      },
    ],
    detailFrames: [
      {
        src: articlePanelStates, width: 2248, height: 1692, label: 'Панель сборки в обзоре',
        zoomArrows: [{ x: 196, y: 215, rotation: 90, mirrored: true }],
        previewCrop: { top: 0, height: 1200 },
        alt: 'Сверху широкая панель сборки, снизу компактная над результатами тестирования. В обеих слева есть кнопка «В конфигуратор»',
        caption: 'Закрепил над текстом панель с деталями и общей ценой, чтобы покупатель видел свою сборку, пока читает обзор',
      },
      {
        src: quickChoice, width: 2052, height: 876, showFull: true, label: 'Выбор прямо в сборке',
        previewCrop: { top: 0, height: 876, horizontal: { left: 414, width: 1638 } },
        alt: 'Строка «Процессор» на всю ширину сборки. Сверху лента свёрнута, снизу раскрыта и показывает модели с ценами',
        caption: 'Стрелка рядом с «Добавить» раскрывает список моделей с ценами. Так можно выбрать деталь прямо в сборке',
      },
    ],
    comparison: [
      {
        src: articlePanelBefore, width: 1920, height: 1120, label: 'Было',
        alt: 'Раздел с результатами тестирования процессоров в середине обзора Клуба DNS',
        caption: 'В разделе с результатами тестирования ещё нет панели сборки и кнопки возврата',
      },
      {
        src: articlePanelAfter, width: 1920, height: 1120, label: 'Стало',
        zoomArrows: [{ x: 534, y: 169, rotation: 180, mirrored: true }],
        alt: 'Над результатами тестирования закреплена панель с выбранным процессором, суммой и кнопкой «В конфигуратор»',
        comment: 'return-caption',
        caption: 'Оставил кнопку «В конфигуратор» на виду при прокрутке, чтобы после обзора покупатель мог вернуться к той же сборке и продолжить выбор',
      },
    ],
  },
  {
    id: 'dns-articles',
    contentsLabel: 'Обзоры деталей',
    hypothesis: testHypotheses.recommendation,
    hypothesisText: ['Если при выборе или сравнении ', 'показать подходящие материалы Клуба, объясняющие различия и условия тестов', ', покупатель сможет опереться на результаты тестов при выборе детали.'],
    comment: 'article-skipped',
    solution: 'Показал над товарами **обзоры Клуба DNS**. **Метка на обложке** связывает статью с моделью в каталоге',
    metrics: [
      {
        value: ratio(recommendationResult.viewed, recommendationResult.offered), label: 'Посмотрели рекомендованный обзор',
        detail: 'Засчитывал переход из рекомендации, если статья была видна не менее трёх секунд или её вручную прокрутили дальше середины',
      },
      {
        value: ratio(recommendationResult.selected, recommendationResult.viewed), label: 'Посмотрели обзор и выбрали деталь той же категории',
        highlight: true,
        detail: 'Учитывал выбор после возврата и случаи, когда деталь выбрали до просмотра и оставили в сборке. Чтобы выяснить, помог ли обзор, нужно спросить участника',
      },
      {
        value: '28 с', label: 'Медиана от открытия обзора до выбора',
        detail: 'Считал до ручного выбора детали той же категории после возврата. Медиана по 11 замерам',
      },
    ],
    detailFrames: [
      {
        src: catalogArticlesDetail, width: 2328, height: 1560, label: 'Метки на обложках',
        zoomArrows: [{ x: 2336, y: 787 }],
        previewCrop: {
          top: 516, height: 464, horizontal: { left: 1140, width: 1040 },
          contextMask: [{ left: 640, top: 516, width: 1648, height: 464 }],
        },
        alt: 'Три обзора процессоров с оранжевыми метками моделей между фильтрами и выдачей каталога',
        caption: 'Указал модели процессоров на обложках. По названию можно выбрать обзор нужной модели',
      },
      {
        src: buildRecommendedArticles, width: 2760, height: 1956, showFull: true, label: 'Статьи рядом со сборкой',
        zoomArrows: [{ x: 2781, y: 588 }],
        previewCrop: {
          top: 422, height: 480, horizontal: { left: 2060, width: 700 },
          contextMask: [{ left: 2060, top: 422, width: 700, height: 1534 }],
        },
        alt: 'Слева панель сборки ПК, справа подсказки и три статьи Клуба DNS о выборе комплектующих',
        caption: 'Если обзора нужной детали нет, рядом со сборкой показываю статьи о том, на что смотреть при выборе',
      },
    ],
    comparison: [
      {
        src: catalogArticlesBefore, width: 2048, height: 1152, label: 'Было',
        roundedCorners: 6, cropInset: 2,
        alt: 'В каталоге процессоров сразу под фильтрами начинаются карточки товаров',
        caption: 'Сразу под фильтрами — список процессоров',
      },
      {
        src: catalogArticlesAfter, width: 2048, height: 1152, label: 'Стало',
        roundedCorners: 6, cropInset: 2,
        zoomArrows: [{ x: 1928, y: 580 }],
        alt: 'Над списком процессоров появилась лента обзоров Клуба DNS с оранжевыми метками моделей',
        caption: 'Поставил обзоры Клуба DNS над списком товаров, чтобы покупатель мог посмотреть тесты до выбора детали',
      },
    ],
  },
];

export const dnsContents = [
  { id: 'dns-summary', label: dnsCase.summary.title },
  { id: 'dns-desk-research', label: dnsCase.research.discussionsTitle, divider: dnsCase.research.title },
  { id: 'dns-audit', label: dnsCase.research.auditTitle },
  { id: 'dns-interview-task', label: dnsCase.research.interviewTitle },
  { id: 'dns-competitors', label: 'Конкуренты' },
  { id: 'dns-prioritization', label: 'Отбор гипотез' },
  ...dnsDecisions.map(({ id, contentsLabel }, index) => ({
    id,
    label: contentsLabel,
    divider: index === 0 ? dnsCase.decisionsTitle : undefined,
  })),
  { id: 'dns-scenario', label: dnsCase.scenario.label, divider: dnsCase.test.title },
  { id: 'dns-test-overview', label: 'UX‑тест' },
  { id: 'dns-next-test', label: dnsCase.reflection.title, divider: null },
];

export const dnsMascotComments: Readonly<Record<string, string>> = {
  'intro': 'Сколько выйдет весь ПК, если взять процессор подороже?',
  'external-review': 'В чате просят совета по сборке. Хватило ли им данных в магазине?',
  'comparison-search': 'Где бы ты искал кнопку сравнения деталей в каталоге?',
  'interview-quotes': 'С какой видеокартой моя игра пойдёт плавнее?',
  'comparison-opened': 'Две модели уже в таблице сравнения. Какую взять для сборки?',
  'hover-mode-unused': 'Режим сравнения по наведению никто не включил. Его вообще заметили?',
  'article-skipped': 'Где в обзоре посмотреть тесты для моей игры?',
  'return-caption': 'В новой версии кнопка «В конфигуратор» вернёт меня к моей сборке',
  'ryzen-review': 'А если обзора на мой процессор нет?',
  'builds-saved': `В прототипе полную сборку сохранили в ${testCounts.saved} из ${testCounts.started} прохождений. А сколько сохранили бы в обычном DNS?`,
  'article-data-view': 'Открыл график и ушёл за чаем. Через пять секунд я уже «посмотрел данные»',
};
