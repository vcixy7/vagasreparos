// Configuração do app web do Firebase (projeto vagasoptelecom).
// Esses valores não são senha: o Firebase deixa eles públicos no próprio site.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDEGT25kKihO3529s1T2i-ZqQZIVm_lTZY",
  authDomain: "vagasoptelecom.firebaseapp.com",
  projectId: "vagasoptelecom",
  storageBucket: "vagasoptelecom.firebasestorage.app",
  messagingSenderId: "399115477551",
  appId: "1:399115477551:web:a4b1ff5961976b1ec1dcda"
};

// false = sem tela de login: qualquer pessoa com o link vê e marca vagas.
// Para exigir login depois, troque para true, ative E-mail/senha no Authentication
// e use as regras com lista de e-mails (veja README).
window.VAGAS_EXIGIR_LOGIN = false;
