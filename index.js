require("dotenv").config();
console.log("🔥 INDEX.JS EXECUTADO 🔥");

const express = require("express");
const path = require("path");
const session = require("express-session");
const passport = require("passport");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const app = express();
const PORT = 3000;

/* ================= DEBUG ENV ================= */
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "OK" : "NÃO DEFINIDO");

/* ================= CONFIGURAÇÕES ================= */

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

/* ================= SESSÃO ================= */
app.use(
  session({
    secret: process.env.SESSION_SECRET || "segredo",
    resave: false,
    saveUninitialized: false,
  })
);

/* ================= PASSPORT ================= */
app.use(passport.initialize());
app.use(passport.session());

require("./config/auth");
app.use((req, res, next) => {
  res.locals.user = req.user;
  next();
});

/* ================= EMAIL CONFIG ================= */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* 🔥 TESTE DE CONEXÃO COM EMAIL */
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ ERRO NA CONFIG DO EMAIL:", error);
  } else {
    console.log("✅ SERVIDOR DE EMAIL PRONTO");
  }
});

/* ================= "BANCO FAKE" ================= */
const users = [];

/* ================= ROTAS ================= */

app.get("/", (req, res) => res.redirect("/login"));

/* ===== LOGIN ===== */
app.get("/login", (req, res) => res.render("login"));

/* ===== CADASTRO ===== */
app.get("/cadastro", (req, res) => {
  res.render("cadastro");
});

app.post("/cadastro", (req, res) => {
  const { name, email, password } = req.body;

  console.log("📥 Dados do cadastro:", { name, email, password });

  users.push({
    id: Date.now(),
    name,
    email,
    password,
    resetToken: null,
    resetExpires: null,
  });

  console.log("👤 Usuários cadastrados:", users);

  res.redirect("/login");
});

/* ===== ESQUECI A SENHA ===== */
app.get("/forgot-password", (req, res) => {
  res.render("forgot-password");
});

app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  console.log("📧 Pedido de recuperação:", email);

  const user = users.find((u) => u.email === email);

  if (!user) {
    console.log("❌ Email não encontrado");
    return res.send("Se o email existir, um link será enviado.");
  }

  try {
    const token = crypto.randomBytes(20).toString("hex");

    user.resetToken = token;
    user.resetExpires = Date.now() + 3600000;

    const resetLink = `http://localhost:${PORT}/reset-password/${token}`;

    console.log("🔑 Token:", token);
    console.log("🔗 Link:", resetLink);

    /* 🔥 ENVIO DE EMAIL */
    const info = await transporter.sendMail({
      from: `"Suporte App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Recuperação de senha",
      text: `Acesse o link para redefinir sua senha: ${resetLink}`,
      html: `
        <h2>Recuperação de senha</h2>
        <p>Clique no link abaixo:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>Expira em 1 hora</p>
      `,
    });

    console.log("📧 Email enviado:", info.response);

    res.send("Email enviado com sucesso!");
  } catch (error) {
    console.error("❌ ERRO AO ENVIAR EMAIL:");
    console.error(error);

    res.send("Erro ao enviar email. Veja o console.");
  }
});

/* ===== RESET ===== */
app.get("/reset-password/:token", (req, res) => {
  const { token } = req.params;

  const user = users.find(
    (u) =>
      u.resetToken === token && u.resetExpires > Date.now()
  );

  if (!user) {
    return res.send("Token inválido ou expirado.");
  }

  res.render("reset-password", { token });
});

app.post("/reset-password/:token", (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const user = users.find(
    (u) =>
      u.resetToken === token && u.resetExpires > Date.now()
  );

  if (!user) {
    return res.send("Token inválido ou expirado.");
  }

  user.password = password;
  user.resetToken = null;
  user.resetExpires = null;

  console.log("🔐 Senha atualizada:", user);

  res.redirect("/login");
});

/* ===== GOOGLE ===== */
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  (req, res) => {
    res.redirect("/dashboard");
  }
);

/* ===== DASHBOARD ===== */
app.get("/dashboard", (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/login");

  console.log("📸 USER:", req.user);

  res.render("dashboard", { user: req.user });
});

/* ===== LOGOUT ===== */
app.get("/logout", (req, res) => {
  req.logout(() => res.redirect("/login"));
});

app.get("/atividade", (req, res) => {

  const nome = req.query.nome || "";
  const nivel = req.query.nivel || "";
  const questoes = req.query.questoes || "";
  const operacoes = req.query.operacoes || "";

  res.render("atividade", {
    nome,
    nivel,
    questoes,
    operacoes
  });

});
app.get("/alunos", (req,res)=>{
res.render("alunos")
})

app.get("/progresso", (req,res)=>{
res.render("progresso")
})


app.use(express.json())

let respostaProt = null

app.post("/resposta-prototipo",(req,res)=>{

  const {resposta} = req.body

  respostaProt = resposta

  console.log("Resposta recebida do protótipo:",resposta)

  res.sendStatus(200)

})

app.get("/resposta-prototipo",(req,res)=>{

  res.json({resposta:respostaProt})

  respostaProt = null

})
app.post("/pergunta-prototipo",(req,res)=>{

const {pergunta} = req.body

console.log("Pergunta enviada para protótipo:",pergunta)

res.sendStatus(200)

})
app.listen(PORT, () =>
  console.log(`Servidor rodando em http://localhost:${PORT}`)
);

app.get("/tutorialsoroban", (req, res) => {
  res.render("tutorialsoroban", {
    user: req.user
  });
});

app.get("/comparacao", (req, res) => {
  res.render("comparacao", { user: req.user });
});