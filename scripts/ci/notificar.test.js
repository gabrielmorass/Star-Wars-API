'use strict';

const { main } = require('./notificar');

const configuracaoValida = {
  EMAIL_DESTINATARIO: 'destinatario@example.test',
  SMTP_HOST: 'smtp.example.test',
  SMTP_PORT: '587',
  SMTP_USER: 'usuario',
  SMTP_PASS: 'senha-de-teste',
  JOB_NAME: 'codex-estelar/main',
  BUILD_NUMBER: '42',
  BUILD_STATUS: 'SUCCESS',
};

describe('notificar.js', () => {
  let erroSpy;
  let logSpy;

  beforeEach(() => {
    erroSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('falha quando EMAIL_DESTINATARIO está ausente', async () => {
    const env = { ...configuracaoValida };
    delete env.EMAIL_DESTINATARIO;
    const criarTransporte = jest.fn();

    await expect(main(env, criarTransporte)).resolves.toBe(1);

    expect(erroSpy).toHaveBeenCalledWith(expect.stringContaining('EMAIL_DESTINATARIO'));
    expect(criarTransporte).not.toHaveBeenCalled();
  });

  test.each(['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'])(
    'falha quando %s está ausente',
    async (variavel) => {
      const env = { ...configuracaoValida };
      delete env[variavel];

      await expect(main(env, jest.fn())).resolves.toBe(1);

      expect(erroSpy).toHaveBeenCalledWith(expect.stringContaining(variavel));
    },
  );

  test('falha quando a porta SMTP é inválida', async () => {
    await expect(main({ ...configuracaoValida, SMTP_PORT: '70000' }, jest.fn())).resolves.toBe(1);

    expect(erroSpy).toHaveBeenCalledWith(expect.stringContaining('SMTP_PORT'));
  });

  test('envia assunto e corpo com job, número da build e status', async () => {
    const sendMail = jest.fn().mockResolvedValue({ messageId: 'local-only' });
    const criarTransporte = jest.fn(() => ({ sendMail }));

    await expect(main(configuracaoValida, criarTransporte)).resolves.toBe(0);

    expect(criarTransporte).toHaveBeenCalledTimes(1);
    const mensagem = sendMail.mock.calls[0][0];
    expect(mensagem.subject).toContain('42');
    expect(mensagem.subject).toContain('SUCESSO');
    expect(mensagem.text).toContain('codex-estelar/main');
    expect(mensagem.text).toContain('42');
    expect(mensagem.text).toContain('SUCESSO');
    expect(logSpy).toHaveBeenCalled();
  });

  test('mascara erros SMTP e retorna código de saída diferente de zero', async () => {
    const segredoDoErro = 'credencial SMTP secreta no erro bruto';
    const criarTransporte = jest.fn(() => ({
      sendMail: jest.fn().mockRejectedValue(new Error(segredoDoErro)),
    }));

    await expect(main(configuracaoValida, criarTransporte)).resolves.toBe(1);

    expect(erroSpy).toHaveBeenCalledWith('[notificação] Falha ao enviar o e-mail SMTP.');
    expect(erroSpy.mock.calls.flat().join(' ')).not.toContain(segredoDoErro);
  });
});
