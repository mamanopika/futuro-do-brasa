const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = "futuro-brasil-secret";

const users = [
  {
    id: 1,
    ra: "12345",
    password: bcrypt.hashSync("1234", 10),
  }
];

const tasks = {
  1: [
    { id: 1, name: "Redação de português" },
    { id: 2, name: "Exercício de matemática" }
  ]
};

app.post("/login", async (req, res) => {
  const { ra, password } = req.body;

  const user = users.find(u => u.ra === ra);
  if (!user) return res.status(401).json({ error: "usuário não encontrado" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "senha inválida" });

  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "2h" });

  res.json({ token });
});

function auth(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: "sem token" });

  try {
    const decoded = jwt.verify(token.replace("Bearer ", ""), SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: "token inválido" });
  }
}

app.get("/tasks", auth, (req, res) => {
  const userTasks = tasks[req.userId] || [];
  res.json({ tasks: userTasks, empty: userTasks.length === 0 });
});

app.delete("/tasks/:id", auth, (req, res) => {
  const id = Number(req.params.id);
  tasks[req.userId] = (tasks[req.userId] || []).filter(t => t.id !== id);
  res.json({ ok: true });
});

app.listen(3000, () => {
  console.log("Backend rodando em http://localhost:3000");
});