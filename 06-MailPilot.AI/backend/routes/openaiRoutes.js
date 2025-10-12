const router = require("express").Router();

router.post("/generateEmail", require("../controllers/openaiController.js"));

module.exports = router;