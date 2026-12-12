import type { BaseTranslationKey } from './base';

export const basePt: Record<BaseTranslationKey, string> = {
  'boot.offline': 'Não foi possível alcançar o campo.',
  'boot.connecting': 'Entrando no campo…',
  'boot.retry': 'Tentar novamente',

  'conn.reconnecting': 'Conexão perdida — reconectando…',
  'conn.offline': 'Offline. Recarregue a página para voltar.',
  'conn.offlineRetrying': 'Offline. Tentando alcançar o campo…',
  'conn.connecting': 'Conectando…',

  'auth.title': 'Conta',
  'auth.guest': 'Jogando como visitante. Entre para disputar partidas ranqueadas.',
  'auth.login': 'Entrar',
  'auth.register': 'Criar conta',
  'auth.username': 'Usuário',
  'auth.password': 'Senha',
  'auth.submitLogin': 'Entrar',
  'auth.submitRegister': 'Criar conta',
  'auth.working': 'Processando…',
  'auth.logout': 'Sair',
  'auth.hint': 'Usuário com 3–20 letras, números, _ ou -. Senha com pelo menos 8 caracteres.',
  'auth.ratingLabel': 'Rating',
  'auth.record': '{wins}V · {losses}D · {draws}E · {games} partidas',
  'auth.rankedNote':
    'Partidas rápidas entre duas contas são ranqueadas. Salas privadas, bots e visitantes ficam casuais.',

  'leaderboard.title': 'Melhores duelistas',
  'leaderboard.record': '{wins}/{games}',

  'language.label': 'Idioma',
  'toast.dismiss': 'Fechar',

  'errors.invalidIdentity': 'Sua sessão salva foi rejeitada. Recarregue para iniciar outra.',
  'errors.helloRequired': 'A conexão ainda não está pronta. Tente novamente em instantes.',
  'errors.rateLimited': 'Ações demais. Vá mais devagar.',
  'errors.alreadyInRoom': 'Você já está em uma sala.',
  'errors.roomNotFound': 'Sala não encontrada. Confira o código.',
  'errors.roomFull': 'Essa sala já está cheia.',
  'errors.matchStarted': 'Essa partida já começou.',
  'errors.notInRoom': 'Você não está em uma sala.',
  'errors.notChoosing': 'A rodada não está aceitando cartas agora.',
  'errors.invalidPick': 'Essa carta não pode ser jogada agora.',
  'errors.notOver': 'A partida ainda não terminou.',
  'errors.offlineAction': 'Você está offline. Reconectando…',
  'errors.botFailed': 'Não foi possível iniciar a partida contra o bot. Tente novamente.',
  'errors.invalidUsername': 'O usuário deve ter 3–20 letras, números, _ ou -.',
  'errors.weakPassword': 'A senha deve ter de 8 a 128 caracteres.',
  'errors.usernameTaken': 'Esse nome de usuário já está em uso.',
  'errors.invalidCredentials': 'Usuário ou senha incorretos.',
  'errors.authRateLimited': 'Tentativas demais. Aguarde alguns minutos.',
  'errors.unknown': 'Algo deu errado. Tente novamente.',
};
