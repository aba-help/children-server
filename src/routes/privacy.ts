import { Request, Response } from "express";

/**
 * GET /privacy - «Политика обработки персональных данных», ru and en (client, 2026-12-06:
 * "https://app.filistovich.com/privacy да сюда тоже ... на 2х языках"). The same text is in the app
 * (child-app localization privacyPolicy.text) - change both together.
 */
const TEXT = {
  ru: { title: "Политика обработки персональных данных мобильного приложения «АВАша»", body: "Дата публикации: 6 декабря 2026 г.\n\n1. Общие положения\n1.1. Настоящая Политика определяет порядок обработки и защиты персональных данных пользователей мобильного приложения «АВАша» (далее - Приложение).\n1.2. Оператор персональных данных - Филистович Ольга Александровна, УНП КА0766140, адрес: Республика Беларусь, 220140, г. Минск, ул. Лещинского, 8/4, к. 427 (далее - Оператор).\n1.3. Адрес электронной почты Оператора для обращений по вопросам обработки персональных данных: o.filistovich@gmail.com. Сайт Оператора: https://filistovich.com.\n1.4. Политика разработана в соответствии с Законом Республики Беларусь от 7 мая 2021 г. № 99-З «О защите персональных данных» (далее - Закон).\n1.5. Отмечая согласие в форме заявки в Приложении, пользователь подтверждает, что ознакомился с настоящей Политикой и даёт согласие на обработку своих персональных данных на её условиях.\n\n2. Какие персональные данные обрабатываются и с какой целью\nОператор обрабатывает только данные, которые пользователь добровольно указывает в Приложении, и технические данные, необходимые для защиты учётной записи. Правовое основание обработки - согласие пользователя.\n2.1. Учётные данные: адрес электронной почты (e-mail) и имя (или псевдоним). Цель - создание учётной записи, идентификация и вход пользователя в Приложение.\n2.2. Пароль учётной записи. Хранится только в зашифрованном (необратимом) виде, Оператор его не видит.\n2.3. Контактные данные: номер телефона (указывается по желанию). Цель - связь с пользователем (звонок или сообщение Оператора или уполномоченного им лица) для уточнения деталей заявки и предоставления доступа к выбранному разделу Приложения.\n2.4. Сведения о заявках и о предоставленном доступе к разделам Приложения. Цель - предоставление доступа к оплаченным разделам.\n2.5. Технические данные о входе в учётную запись: дата и время, IP-адрес, тип устройства и браузера. Цель - защита учётной записи от несанкционированного доступа.\n2.6. Приложение не использует сторонние рекламные и аналитические сервисы, не собирает данные о местоположении, контактах и файлах на устройстве пользователя. Сведения о ребёнке и о его здоровье в Приложение не вносятся.\n\n3. Порядок, условия и сроки обработки\n3.1. Обработка персональных данных осуществляется с использованием средств автоматизации: сбор, запись, систематизация, хранение, изменение, использование, удаление.\n3.2. Персональные данные хранятся на сервере, расположенном на территории Республики Беларусь, и передаются по защищённому соединению (HTTPS). Трансграничная передача персональных данных не осуществляется.\n3.3. Оператор принимает правовые, организационные и технические меры для защиты персональных данных от неправомерного или случайного доступа, изменения, блокирования, копирования, распространения и удаления.\n3.4. Для обработки заявок и связи с пользователями Оператор вправе привлекать уполномоченных лиц, которые обязаны соблюдать конфиденциальность и обеспечивать безопасность персональных данных. Иным третьим лицам персональные данные не передаются, за исключением случаев, прямо предусмотренных законодательством Республики Беларусь.\n3.5. Персональные данные хранятся в течение срока существования учётной записи пользователя либо до отзыва согласия. После удаления учётной записи или отзыва согласия данные удаляются с сервера в срок не более 15 календарных дней, если более длительный срок хранения не требуется по законодательству.\n\n4. Права пользователя\n4.1. В соответствии со статьями 10-14 Закона пользователь вправе:\n- в любое время без объяснения причин отозвать согласие на обработку персональных данных;\n- получить информацию, касающуюся обработки его персональных данных;\n- требовать внесения изменений в свои персональные данные, если они неполные, устаревшие или неточные;\n- получать информацию о предоставлении своих персональных данных третьим лицам (один раз в календарный год бесплатно);\n- требовать прекращения обработки своих персональных данных и (или) их удаления;\n- обжаловать действия (бездействие) Оператора в Национальный центр защиты персональных данных Республики Беларусь.\n4.2. Чтобы удалить учётную запись, отозвать согласие или воспользоваться другими правами, направьте заявление на e-mail Оператора o.filistovich@gmail.com с темой «Отзыв согласия / Удаление данных», указав e-mail, использованный в Приложении. Оператор рассматривает заявление и прекращает обработку и удаляет данные в течение 15 календарных дней с момента его получения.\n\n5. Заключительные положения\n5.1. Оператор вправе изменять настоящую Политику. Новая редакция вступает в силу с момента её размещения в Приложении и по адресу https://app.filistovich.com/privacy.\n5.2. По всем вопросам, связанным с обработкой персональных данных, пользователь может обратиться к Оператору по e-mail o.filistovich@gmail.com." },
  en: { title: "Personal Data Processing Policy of the «AVAsha» mobile application", body: "Published on 6 December 2026.\n\n1. General provisions\n1.1. This Policy sets out how personal data of the users of the «AVAsha» mobile application (the App) is processed and protected.\n1.2. The personal data operator is Olga Aleksandrovna Filistovich, taxpayer number КА0766140, address: 8/4 Leshchinskogo St., office 427, 220140 Minsk, Republic of Belarus (the Operator).\n1.3. The Operator's e-mail for personal data matters: o.filistovich@gmail.com. The Operator's website: https://filistovich.com.\n1.4. This Policy is made in accordance with the Law of the Republic of Belarus No. 99-Z of 7 May 2021 «On Personal Data Protection» (the Law).\n1.5. By ticking the consent box in the request form of the App, the user confirms that they have read this Policy and consent to the processing of their personal data on its terms.\n\n2. What personal data is processed and why\nThe Operator processes only the data the user enters in the App voluntarily and the technical data needed to protect the account. The legal basis is the user's consent.\n2.1. Account data: e-mail address and name (or nickname). Purpose - creating the account, identifying the user and signing in to the App.\n2.2. The account password. It is stored only in an encrypted (irreversible) form, the Operator cannot see it.\n2.3. Contact data: phone number (optional). Purpose - contacting the user (a call or a message from the Operator or a person authorised by the Operator) to clarify the request and grant access to the chosen section of the App.\n2.4. Information about requests and the access granted to the App sections. Purpose - granting access to the paid sections.\n2.5. Technical sign-in data: date and time, IP address, device and browser type. Purpose - protecting the account from unauthorised access.\n2.6. The App does not use third-party advertising or analytics services and does not collect location, contacts or files of the user's device. No information about the child or the child's health is entered into the App.\n\n3. How, on what terms and for how long the data is processed\n3.1. Personal data is processed by automated means: collection, recording, organisation, storage, modification, use, deletion.\n3.2. Personal data is stored on a server located in the Republic of Belarus and transferred over a secure connection (HTTPS). Personal data is not transferred abroad.\n3.3. The Operator takes legal, organisational and technical measures to protect personal data from unlawful or accidental access, modification, blocking, copying, disclosure and deletion.\n3.4. To handle requests and contact users, the Operator may engage authorised persons who must keep the data confidential and secure. Personal data is not passed to any other third parties, except where expressly required by the law of the Republic of Belarus.\n3.5. Personal data is kept while the user's account exists or until the consent is withdrawn. After the account is deleted or the consent is withdrawn, the data is deleted from the server within 15 calendar days, unless the law requires a longer period.\n\n4. User rights\n4.1. Under Articles 10-14 of the Law, the user may:\n- withdraw the consent to personal data processing at any time without giving reasons;\n- get information about the processing of their personal data;\n- ask to correct their personal data if it is incomplete, outdated or inaccurate;\n- get information about the provision of their personal data to third parties (once a calendar year free of charge);\n- ask to stop processing and (or) delete their personal data;\n- appeal against the Operator's actions (inaction) to the National Personal Data Protection Center of the Republic of Belarus.\n4.2. To delete the account, withdraw the consent or use other rights, send a request to the Operator's e-mail o.filistovich@gmail.com with the subject «Consent withdrawal / Data deletion», giving the e-mail used in the App. The Operator handles the request, stops the processing and deletes the data within 15 calendar days of receiving it.\n\n5. Final provisions\n5.1. The Operator may change this Policy. A new version takes effect when it is published in the App and at https://app.filistovich.com/privacy.\n5.2. For any personal data matters, the user may contact the Operator at o.filistovich@gmail.com." },
} as const;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// "1. Title" - a heading, "- item" - a list item, the rest - paragraphs; URLs and e-mails are links
function toHtml(body: string): string {
  const link = (line: string) =>
    escape(line)
      .replace(/https:\/\/[^\s,;)]*[^\s,;).]/g, (url) => `<a href="${url}">${url}</a>`)
      .replace(/[\w.+-]+@[\w-]+\.[a-z]+/gi, (mail) => `<a href="mailto:${mail}">${mail}</a>`);
  const out: string[] = [];
  let list = false;
  for (const line of body.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const item = line.startsWith("- ");
    if (item && !list) out.push("<ul>");
    if (!item && list) out.push("</ul>");
    list = item;
    if (item) out.push(`<li>${link(line.slice(2))}</li>`);
    else if (/^\d+\. /.test(line)) out.push(`<h2>${link(line)}</h2>`);
    else out.push(`<p>${link(line)}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("\n");
}

const page = (lang: "ru" | "en") => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(TEXT[lang].title)}</title>
<style>
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #1f2937; background: #F8FAFC; margin: 0; line-height: 1.55; }
  main { max-width: 760px; margin: 0 auto; padding: 24px 16px 48px; }
  h1 { font-size: 22px; margin: 8px 0 16px; }
  h2 { font-size: 17px; margin: 22px 0 8px; }
  p, li { font-size: 15px; margin: 6px 0; }
  ul { padding-left: 22px; }
  a { color: #D9442F; overflow-wrap: anywhere; }
  .lang { text-align: right; font-size: 14px; }
  .lang a, .lang b { margin-left: 10px; }
</style>
</head>
<body>
<main>
  <div class="lang">${lang === "ru" ? '<b>Русский</b><a href="/privacy?lang=en">English</a>' : '<a href="/privacy">Русский</a><b>English</b>'}</div>
  <h1>${escape(TEXT[lang].title)}</h1>
  ${toHtml(TEXT[lang].body)}
</main>
</body>
</html>`;

const PAGES = { ru: page("ru"), en: page("en") };

export function privacyPage(req: Request, res: Response) {
  res.type("html").send(req.query.lang === "en" ? PAGES.en : PAGES.ru);
}
