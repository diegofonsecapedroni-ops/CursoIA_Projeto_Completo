const express = require("express");
const router = express.Router();

router.post("/generate", (req, res) => {
  res.json({
    title: "Curso Teste",
    description: "Backend funcionando",
    level: "Iniciante",
    duration: "2 horas",
    modules: [],
  });
});

module.exports = router;