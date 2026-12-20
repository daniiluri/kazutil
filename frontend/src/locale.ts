import type { Language } from './reader'

export const messages = {
  ru: {
    title: 'KazUtil · Чтение на казахском', description: 'Читайте на казахском с переводом и объяснением грамматики в контексте.',
    brand: 'Студия чтения', uiLanguage: 'Язык интерфейса', uiShort: 'Интерфейс', skip: 'К тексту',
    eyebrow: 'ПРАКТИКА ЧТЕНИЯ', hero: 'Читаем по-казахски', intro: 'Выделите слово в предложении, чтобы узнать его перевод и понять, как оно устроено.',
    reader: 'ТЕКСТ', notes: 'РАЗБОР', yourText: 'Ваш текст', tip: 'Вставьте отрывок на казахском и выделите слово или фразу.',
    placeholder: 'Вставьте текст на казахском…', count: 'Знаков:', reset: 'Вернуть пример', tryWord: 'В примере', selected: 'ВЫДЕЛЕНО',
    nothing: 'Пока ничего', explain: 'Объяснить', busy: 'Разбираем…', cancel: 'Отменить', answerLanguage: 'Язык объяснения', languageShort: 'Ответ',
    ru: 'Русский', en: 'Английский', emptyTitle: 'Что разберём?', emptyBody: 'Выделите фразу в тексте или нажмите на слово под примером, затем выберите «Объяснить».',
    waiting: 'Готовим объяснение', waitingHint: 'Ответ сервиса может занять некоторое время.', note: 'ПОДСКАЗКА',
    noAnswer: 'Пока нет объяснения', translation: 'ПЕРЕВОД', demoAnswer: 'Готовый пример', aiAnswer: 'Ответ модели', grammar: 'Почему так?',
    morphology: 'Состав слова', vocabulary: 'Словарь', examples: 'Ещё примеры', shortcut: 'Ctrl / ⌘ + Enter', resultRegion: 'Объяснение',
    demo: 'Деморежим', gemini: 'Gemini API', hosted: 'Внешняя модель', unknown: 'Нет связи с сервисом', checking: 'Проверяем связь…',
    ready: 'Готово', unchecked: 'Не проверено', unavailable: 'Недоступно', model: 'Модель', check: 'Проверить снова',
    setup: 'Модель и подключение', live: 'Разбор произвольного текста', demoPrivacy: 'В деморежиме доступны три готовых разбора для исходного предложения. Запросов к ИИ нет.',
    hostedPrivacy: 'Только после нажатия «Объяснить» выбранная фраза и её предложение отправляются настроенному внешнему сервису.',
    unknownPrivacy: 'Для разбора нужен запущенный сервер KazUtil. Без нажатия «Объяснить» текст не отправляется.',
    freeTitle: 'Разбор своего текста', freeBody: 'Владелец KazUtil может подключить Gemini API, выбрав бесплатный тариф проекта. Доступность модели и квота зависят от региона и аккаунта.',
    connect: 'Подключить API', guide: 'Подключение бесплатного API', cloudTitle: 'Запуск из терминала', cloudBody: 'Из папки проекта выполните команду и введите ключ в скрытом приглашении. Он нужен только на время этого запуска. Другой вариант: GEMINI_API_KEY в backend/.env. Не вводите ключ в браузере.',
    config: 'Настройка API', footer: 'Казахский язык в контексте', failure: 'Не удалось получить объяснение. Попробуйте ещё раз.',
    invalid_input: 'Выделите слово или фразу длиной до 500 знаков в предложении длиной до 3000 знаков.',
    demo_unsupported: 'В деморежиме доступны три слова из исходного предложения. Верните пример или подключите модель для своего текста.',
    busyError: 'Модель занята. Подождите немного и попробуйте снова.',
    api_key_missing: 'На сервере не задан ключ Gemini. Владельцу нужно перезапустить KazUtil с ключом из терминала. Порядок действий указан ниже.',
    provider_model_unavailable: 'Эта модель недоступна для настроенного аккаунта. Проверьте список моделей и доступ на стороне сервиса.',
    provider_rate_limited: 'Сервис временно ограничил запросы. Подождите немного и повторите попытку.',
    provider_billing: 'Сервис потребовал подключить оплату. KazUtil не переключался на платную модель. Проверьте условия бесплатного тарифа для своего проекта.',
    provider_auth: 'Сервис не принял настройки доступа. Проверьте ключ на сервере KazUtil.',
    provider_unavailable: 'Сервис модели недоступен. Проверьте настройки и соединение.',
    provider_timeout: 'Модель не успела ответить. Попробуйте более короткую фразу или проверьте сервер.',
    bad_output: 'Ответ модели оказался неполным. Попробуйте запрос ещё раз.',
    network: 'Не удалось связаться с KazUtil. Проверьте, запущен ли сервер.',
  },
  en: {
    title: 'KazUtil · Kazakh reader', description: 'Read Kazakh with contextual translations and grammar explanations.',
    brand: 'Reading studio', uiLanguage: 'Interface language', uiShort: 'Interface', skip: 'Skip to passage',
    eyebrow: 'READING PRACTICE', hero: 'Read in Kazakh', intro: 'Select a word in a sentence to discover its meaning and learn how its parts fit together.',
    reader: 'PASSAGE', notes: 'EXPLANATION', yourText: 'Your passage', tip: 'Paste a Kazakh passage and highlight a word or phrase.',
    placeholder: 'Paste your Kazakh passage…', count: 'Characters:', reset: 'Load sample', tryWord: 'Try a word', selected: 'SELECTION',
    nothing: 'Nothing selected', explain: 'Explain', busy: 'Explaining…', cancel: 'Cancel', answerLanguage: 'Explanation language', languageShort: 'Answer',
    ru: 'Russian', en: 'English', emptyTitle: 'What would you like to explore?', emptyBody: 'Highlight a phrase or tap a sample word, then choose Explain to see its meaning in context.',
    waiting: 'Preparing your explanation', waitingHint: 'The provider may take a moment to respond.', note: 'READER NOTE',
    noAnswer: 'No explanation yet', translation: 'TRANSLATION', demoAnswer: 'Curated example', aiAnswer: 'AI generated', grammar: 'Why this form?',
    morphology: 'Word parts', vocabulary: 'Vocabulary', examples: 'More examples', shortcut: 'Ctrl / ⌘ + Enter', resultRegion: 'Explanation',
    demo: 'Demo mode', gemini: 'Gemini API', hosted: 'Hosted model', unknown: 'Service offline', checking: 'Checking connection…',
    ready: 'Ready', unchecked: 'Not checked', unavailable: 'Unavailable', model: 'Model', check: 'Check again',
    setup: 'Model and connection', live: 'Explain your own text', demoPrivacy: 'Demo mode has three curated explanations for the sample sentence. No AI requests are made.',
    hostedPrivacy: 'Only when you click Explain are the selection and its sentence sent to your configured external service.',
    unknownPrivacy: 'Explanations need a running KazUtil backend. No text is sent until you click Explain.',
    freeTitle: 'Explain your own text', freeBody: 'The KazUtil owner can connect Gemini API using an eligible free-tier project. Model availability and quotas depend on the region and account.',
    connect: 'Connect API', guide: 'Free-tier API setup guide', cloudTitle: 'Start from the terminal', cloudBody: 'From the project folder, run this command and enter your key at the hidden prompt. It is used for that session only. Alternatively, set GEMINI_API_KEY in backend/.env. Never enter a key in the browser.',
    config: 'API setup', footer: 'Kazakh in context', failure: 'Could not get an explanation. Please try again.',
    invalid_input: 'Choose a word or phrase of up to 500 characters in a sentence of up to 3,000 characters.',
    demo_unsupported: 'Demo mode covers three words in the sample sentence. Load the sample or connect a model to explain your own text.',
    busyError: 'The model is busy. Wait a moment, then try again.',
    api_key_missing: 'No Gemini key is configured on the server. The owner needs to restart KazUtil with a key from the terminal. See the setup instructions below.',
    provider_model_unavailable: 'This model is unavailable for the configured account. Check model access with the provider.',
    provider_rate_limited: 'The provider is limiting requests. Wait a moment and try again.',
    provider_billing: 'The service requires billing. KazUtil did not switch to a paid model. Check your project’s free-tier eligibility.',
    provider_auth: 'The provider did not accept the credentials. Check the key on the KazUtil server.',
    provider_unavailable: 'The model service is unavailable. Check its connection and settings.',
    provider_timeout: 'The model took too long. Try a shorter phrase or check the server.',
    bad_output: 'The model returned an incomplete explanation. Try requesting it again.',
    network: 'Could not reach KazUtil. Check that the backend is running.',
  }
} as const
export type Copy = typeof messages[Language]
export type ErrorKey = 'failure' | 'invalid_input' | 'demo_unsupported' | 'busyError' | 'api_key_missing' | 'provider_model_unavailable' | 'provider_rate_limited' | 'provider_auth' | 'provider_billing' | 'provider_unavailable' | 'provider_timeout' | 'bad_output' | 'network'
const known = new Set<ErrorKey>(['invalid_input','demo_unsupported','api_key_missing','provider_model_unavailable','provider_rate_limited','provider_auth','provider_billing','provider_unavailable','provider_timeout','bad_output'])
export function errorKey(code:unknown,status:number):ErrorKey {
  if(code==='busy') return 'busyError'
  if(typeof code==='string' && known.has(code as ErrorKey))return code as ErrorKey
  return status===422?'invalid_input':status===429?'provider_rate_limited':status===504?'provider_timeout':status>=500?'provider_unavailable':'failure'
}
