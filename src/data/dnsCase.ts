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
  subtitle: '**50%** открыли сравнение деталей и **88%** продолжили сборку после статей',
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
    discussionAction: 'Изучил открытые обсуждения в Telegram и Клубе DNS. В годовом архиве чата Happy PC посчитал эпизоды выбора и дополнительной проверки, объединив повторы',
    discussionConclusion: 'В обсуждениях **сравнивали модели**, просили оценить готовую сборку и перепроверяли совместимость. На интервью посмотрел, как участники сравнивают детали в DNS и какие сведения им нужны для выбора',
    deskMetrics: [
      { value: '336', label: 'Эпизодов выбора между моделями', detail: 'У 323 аккаунтов в HappyChat', highlight: true },
      { value: '59', label: 'Эпизодов дополнительной проверки', detail: 'У 57 аккаунтов в HappyChat' },
      {
        value: '46 из 57',
        label: 'И выбирали, и перепроверяли',
        detail: 'Аккаунты, с которых и перепроверяли выбор, и обсуждали разные модели',
      },
    ],
    auditTitle: 'UX-аудит',
    auditAction: 'Проверил, как в конфигураторе DNS сравнить модели, добавить или заменить деталь и вернуться к сборке',
    auditProblems: [
      {
        title: 'Как открыть сравнение',
        detail: 'В карточках товаров нужно отметить **«Сравнить»**. При наведении на отмеченный чекбокс открывается **список моделей** с кнопкой перехода к сравнению',
      },
      {
        title: 'Данные для выбора',
        highlight: true,
        detail: 'В каталоге видны цены и характеристики. **Результаты тестов под нагрузкой** нужно искать в обзорах',
      },
      {
        title: 'Добавление в сборку',
        detail: 'Кнопка в таблице сравнения отправляет товар **в корзину магазина**. Чтобы добавить или заменить деталь в сборке, нужно вернуться в каталог конфигуратора',
      },
    ],
    auditConclusion: 'При подборе детали покупатель может перейти из каталога к сравнению или открыть обзор. На интервью проверил, где участники ищут сравнение, какие данные хотят увидеть и как возвращаются к сборке',
    interviewTitle: 'Интервью',
    interviewAction: 'Провёл **6 интервью** с заданиями на подбор комплектующих в DNS. Спрашивал, как участники выбирали детали в прошлый раз и на какие данные опирались. Отдельно разобрал запись, в которой профессиональный сборщик подбирал ПК',
    interviewConclusion: 'Участники **с трудом находили сравнение**. Для некоторых решений им нужны были данные из **обзоров и практических тестов**. Один участник хотел узнать, сколько процессор потребляет под нагрузкой. Другому были нужны замеры частоты кадров, чтобы выбрать видеокарту',
    interviewPrompt: 'На нескольких интервью просил сравнить детали. Спрашивал, где участники искали сравнение и каких данных им не хватало для выбора',
    interviewFindings: [
      {
        value: '5 участников',
        label: 'С трудом нашли сравнение',
        highlight: true,
        detail: '**Четверым** понадобилась подсказка. **Ещё один** нашёл сравнение сам, но с задержкой',
      },
      {
        value: '1 участник',
        label: 'Не хватило игровых тестов',
        detail: 'Хотел узнать, с какой видеокартой игра пойдёт плавнее',
        comment: 'interview-quotes',
      },
      {
        value: '1 участник',
        label: 'Видеокарта попала в корзину',
        detail: 'Нажал «В корзину» в таблице сравнения и ожидал увидеть видеокарту в сборке',
      },
    ],
    interviewResultsLimit: 'Как часто покупателям трудно найти сравнение и сколько времени занимает поиск, нужно измерить отдельно',
    interviewDetailsTitle: 'Цитаты из интервью',
    interviewQuotes: [
      {
        title: 'Сравнение видеокарт',
        detail: 'Участнику нужны были замеры частоты кадров, чтобы сравнить видеокарты для игры',
        quote: '«Я не знаю что мне даст больший выхлоп в игре: турбочастота либо число текстурных блоков. **Цифры красивые, но вывод я сделать не могу**»',
      },
      {
        title: 'Выбор процессора',
        detail: 'Участник хотел понять, что дают различия в кэше L3 и 3D V-Cache',
        quote: '«Вот есть у них разница такая, а что это за разница, **мне надо идти искать на другом сайте**. Ладно.»',
      },
      {
        title: 'Возврат к сборке',
        detail: 'Участник ожидал добавить видеокарту в сборку и вернулся в конфигуратор через главную страницу',
        quote: '«А подожди, а почему она просто добавилась в корзину? **Отсюда я в конструктор интересно могу вернуться?**»',
        followUp: 'Другой участник вернулся в каталог конфигуратора и добавил видеокарту оттуда',
      },
    ],
    framesTitle: 'Видеозаписи интервью и скриншоты',
    interviewVideos: [
      {
        src: interviewComparison,
        poster: interviewComparisonPoster,
        title: 'Поиск сравнения в каталоге видеокарт',
        caption: 'Участник искал сравнение в фильтрах и заметил чекбокс в карточке только после подсказки',
      },
      {
        src: interviewMemory,
        poster: interviewMemoryPoster,
        title: 'Выбор оперативной памяти',
        caption: 'Участник открыл карточку оперативной памяти в отдельной вкладке',
      },
      {
        src: interviewComparisonList,
        poster: interviewComparisonListPoster,
        title: 'Работа со списком сравнения',
        caption: 'Кнопка «В корзину» в таблице сравнения добавила видеокарту в корзину магазина',
      },
    ],
    frames: [
      {
        src: researchCatalog, width: 1427, height: 922, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Каталог процессоров Ryzen с отметкой «Сравнить» под названиями моделей',
        caption: 'В каталоге процессоров чекбокс «Сравнить» расположен рядом с рейтингом и отзывами',
      },
      {
        src: sessionCheck, width: 1377, height: 960, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Конфигуратор со списком выбранных деталей и состоянием совместимости',
        caption: 'Участник увидел статус «Несовместимо», но не понял, почему не подходит оперативная память',
      },
      {
        src: sessionGpu, width: 1909, height: 1234, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Каталог видеокарт DNS с фильтрами, характеристиками и ценами',
        caption: 'Участнику были нужны замеры частоты кадров, чтобы выбрать видеокарту',
      },
      {
        src: sessionMotherboard, width: 1906, height: 899, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Список материнских плат с включённым фильтром совместимости',
        caption: 'Число слотов M.2 на материнской плате участник проверял отдельно',
      },
      {
        src: sessionCase, width: 1338, height: 926, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Карточка корпуса DeepCool с фотографией, характеристиками и ценой',
        caption: 'Участник снова открыл карточку корпуса DeepCool, чтобы проверить габариты',
      },
      {
        src: sessionSave, width: 1499, height: 924, showFull: true, roundedCorners: 6, cropInset: 2,
        alt: 'Собранный список комплектующих и кнопка «Сохранить» справа',
        caption: 'Некоторые участники сохраняли сборку после просьбы модератора',
      },
      {
        src: interviewEvidence, width: 960, height: 1976, showFull: true,
        alt: 'Таблица с заданиями и цитатами из шести интервью и отдельного подбора деталей сборщиком',
        caption: 'В таблице собраны задания, наблюдения и цитаты из 6 интервью и отдельной сессии со сборщиком',
        original: { src: interviewEvidenceFull, alt: 'Полная таблица с заданиями и цитатами из интервью' },
      },
    ],
    competitors: {
      title: 'Конкурентный анализ',
      action: 'Посмотрел, как три других конфигуратора помогают выбрать детали и начать сборку',
      findings: 'Ситилинк показывает клубную цену рядом с кнопкой «Добавить в сборку». В Регарде детали можно добавлять прямо на схеме корпуса. X-core.by предлагает готовые конфигурации с ценой и наличием деталей',
      conclusion: 'В прототипе DNS применил тот же принцип к подбору деталей. Перенёс **кнопку сравнения к фильтрам**, поставил **обзоры Клуба DNS над списком товаров** и добавил **возврат из обзора к текущей сборке**',
      frames: [
        {
          src: competitorCitilink, width: 1056, height: 594, showFull: true, label: 'Ситилинк',
          alt: 'Слева открыта подсказка о клубной цене в конфигураторе Ситилинка. Справа видны цена со скидкой и клубная цена',
          caption: 'В подсказке рядом с клубной ценой сказано, что для её получения достаточно зарегистрироваться',
        },
        {
          src: competitorRegard, width: 430, height: 430, showFull: true, label: 'Регард',
          alt: 'Схема корпуса в конфигураторе Регарда с кнопками добавления деталей',
          caption: 'Кнопки на схеме корпуса открывают подбор деталей',
        },
        {
          src: competitorXcore, width: 1008, height: 944, showFull: true, label: 'X-core.by',
          alt: 'Две готовые конфигурации X-core.by с ценами и наличием деталей',
          caption: 'У готовой конфигурации видны общая цена и наличие деталей',
        },
      ],
    },
    prioritization: {
      introduction: 'Для прототипа выбрал **3 из 8 гипотез**. Опирался на затруднения, которые повторялись в сессиях при поиске сравнения, проверке различий между моделями и возврате к сборке. В матрице указал, какие наблюдения стоят за каждой гипотезой',
      matrix: prioritizationEvidenceFull,
      limitations: 'Для гипотез о конфликтах деталей и показе доплаты после замены нужно больше наблюдений. Чтобы оценить, как часто эти ситуации возникают у покупателей DNS, нужны данные сервиса',
    },
  },
  test: {
    title: 'Немодерируемый UX-тест',
    action: 'Дал участникам задание самостоятельно подобрать 5 комплектующих для системного блока и сохранить сборку в веб‑прототипе',
    comparison: comparisonResult,
    counts: testCounts,
    accounting: `В сводку вошли ${testCounts.started} исследовательских прохождений. В каждом показателе учитывал прохождение один раз`,
    overview: [
      { value: ratio(comparisonResult.opened, comparisonResult.withCatalog), label: 'Дошли до таблицы с двумя или более моделями', detail: 'Среди прохождений с открытым каталогом и полной записью действий. Учитывал модели одной категории' },
      { value: ratio(testCounts.assembled, testCounts.started), label: 'Подобрали все 5 комплектующих' },
      { value: ratio(testCounts.saved, testCounts.started), label: 'Сохранили полную сборку', comment: 'builds-saved', highlight: true },
    ],
    conclusion: `**В ${testCounts.assembled - testCounts.saved} прохождениях участники подобрали все детали, а журнал не зафиксировал сохранение сборки**. Чтобы оценить, стало ли сравнение проще найти, нужно повторить то же задание в исходном интерфейсе DNS и сопоставить результаты`,
    journalSource: 'https://nikomb.github.io/dns-prototype/journal/?task=task-3',
  },
  reflection: {
    title: 'Рефлексия',
    takeaways: [
      {
        title: 'Когда нужен отдельный режим',
        highlight: true,
        detail: 'В раннем тесте **никто из 5 участников не включил сравнение по наведению**. Я убрал переключатель из прототипа. Перед разработкой отдельного режима сначала проверю, в каких задачах участникам не хватает таблицы',
      },
      {
        title: 'О чём спросить после задания',
        detail: 'Журнал показывает, какие обзоры участники открывали и какие детали выбирали. После задания попрошу их **объяснить свой выбор** и спрошу, ответил ли обзор на их вопрос',
      },
      {
        title: 'Когда сборка считается готовой',
        detail: `В ${testCounts.assembled - testCounts.saved} прохождениях участники подобрали все пять деталей, а журнал **не зафиксировал сохранение сборки**. В следующем тесте посмотрю, замечают ли участники кнопку «Сохранить», и спрошу, в какой момент они считают задание выполненным`,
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
        caption: 'Покупатель отмечает два процессора в списке и нажимает **кнопку со счётчиком «2»**, чтобы сравнить их',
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
        caption: 'Поставил **иконку сравнения рядом с избранным**, чтобы покупатель мог отмечать подходящие модели прямо в списке товаров',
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
        caption: 'Вынес **кнопку сравнения к поиску**, чтобы открыть таблицу прямо из каталога. Счётчик показывает, сколько деталей отмечено',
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
          caption: '**Переключатель убран**. Карточка показывает характеристики самого Ryzen 7 5700X',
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
        caption: 'В ранней версии добавил переключатель, чтобы **сравнить новую модель с деталью из сборки**. В подписи было видно, с какой именно',
      },
      differencesFigure: {
        src: hoverCardDifferences, width: 2464, height: 584, label: 'Различия при наведении',
        zoomLabel: 'отказался',
        previewCrop: { top: 32, height: 520, horizontal: { left: 500, width: 1000 } },
        alt: 'Карточка AMD Ryzen 7 5700X с блоком «Различие» и характеристиками AMD Ryzen 7 9800X3D',
        caption: 'При наведении карточка показывала, **чем модель отличается от уже выбранной**. Так можно было понять, что изменится при замене',
      },
    },
  },
  scenario: {
    label: 'Сценарий',
    action: 'Покупатель открывает обзор Клуба DNS из каталога процессоров. После просмотра возвращается в конфигуратор и продолжает подбор процессора',
    result: 'Добавляет Ryzen 7 7800X3D в сборку и открывает каталог материнских плат',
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
        caption: 'Добавил таблицу сравнения. В ней можно **сверить цены и характеристики** отмеченных деталей',
      },
      {
        src: compareTableExpanded, width: 2760, height: 2044, label: 'Добавление модели',
        zoomLabel: 'добавил',
        previewCrop: {
          top: 536, height: 552, horizontal: { left: 40, width: 1680 },
          contextMask: [{ left: 40, top: 536, width: 1680, height: 552, radius: 28 }],
        },
        alt: 'Таблица сравнения процессоров с раскрытой лентой «Добавить». Под выбранными моделями видны другие процессоры с ценами',
        caption: 'По кнопке «Добавить» открывается список моделей с ценами. Нажатие на «+» добавляет ещё одну модель **прямо в сравнение**',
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
        caption: 'Закрепил над текстом **панель с деталями и общей ценой**, чтобы покупатель видел свою сборку, пока читает обзор',
      },
      {
        src: quickChoice, width: 2052, height: 876, showFull: true, label: 'Выбор прямо в сборке',
        previewCrop: { top: 0, height: 876, horizontal: { left: 414, width: 1638 } },
        alt: 'Строка «Процессор» на всю ширину сборки. Сверху лента свёрнута, снизу раскрыта и показывает модели с ценами',
        caption: 'Стрелка рядом с «Добавить» раскрывает список моделей с ценами. Так можно **выбрать деталь прямо в сборке**',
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
        caption: 'Оставил кнопку «В конфигуратор» на виду при прокрутке, чтобы после обзора покупатель мог **вернуться к той же сборке** и продолжить выбор',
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
        caption: 'Указал **модели процессоров на обложках**. По названию можно выбрать обзор нужной модели',
      },
      {
        src: buildRecommendedArticles, width: 2760, height: 1956, showFull: true, label: 'Статьи рядом со сборкой',
        zoomArrows: [{ x: 2781, y: 588 }],
        previewCrop: {
          top: 422, height: 480, horizontal: { left: 2060, width: 700 },
          contextMask: [{ left: 2060, top: 422, width: 700, height: 1534 }],
        },
        alt: 'Слева панель сборки ПК, справа подсказки и три статьи Клуба DNS о выборе комплектующих',
        caption: '**Если обзора нужной детали нет**, рядом со сборкой показываю статьи о том, на что смотреть при выборе',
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
        caption: 'Поставил **обзоры Клуба DNS над списком товаров**, чтобы покупатель мог посмотреть тесты до выбора детали',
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
