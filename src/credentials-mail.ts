import { sendMail } from "./mail";

/**
 * The mail with the login and the password to a user the admin created or gave a new password
 * (client, 2026-12-05: "пользователю ... нужно отправить письмо с его логином и паролем").
 * Passwords are stored hashed, so it can be sent only at the moment the password is set.
 */
export async function sendCredentialsMail(email: string, password: string, name?: string | null) {
  const hello = name ? `Здравствуйте, ${name}!` : "Здравствуйте!";
  return sendMail({
    to: [email],
    subject: "Доступ к приложению АВАша",
    text: [
      hello,
      "",
      "Для вас открыт доступ в приложении «АВАша».",
      "",
      `Логин: ${email}`,
      `Пароль: ${password}`,
      "",
      "Откройте приложение, зайдите в «Профиль» и войдите с этими данными.",
      "Пожалуйста, никому не сообщайте пароль.",
      "",
      "---",
      "",
      "You now have access to the «AVAsha» app.",
      `Login: ${email}`,
      `Password: ${password}`,
      "Open the app, go to «Profile» and sign in with these details.",
    ].join("\n"),
  });
}
