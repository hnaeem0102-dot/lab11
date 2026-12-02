const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const { checkSale } = require("./check");

const PRICE = 240; // one tin of milk
const client = new MongoClient("mongodb://127.0.0.1:27017");

async function main() {
  await client.connect();
  const sales = client.db("milkshop").collection("sales");

  // Every sale in MongoDB, and the money of all of them.
  async function book() {
    const rows = await sales.find({}).toArray();
    let sum = 0;
    for (let i = 0; i < rows.length; i++) {
      sum = sum + rows[i].money;
    }
    return { rows: rows, sum: sum };
  }

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/sales", function (req, res, next) {
    book().then(function (data) { res.json(data); }).catch(next);
  });

  app.post("/sales", function (req, res, next) {
    const body = req.body || {};
    const checked = checkSale(body.name, body.tins, PRICE);
    if (checked.error) {
      res.status(400).json({ error: checked.error });
      return;
    }
    sales.insertOne(checked.line)
      .then(book)
      .then(function (data) { res.status(201).json(data); })
      .catch(next);
  });

  app.use(function (err, req, res, next) {
    if (err.type === "entity.parse.failed") {
      res.status(400).json({ error: "Send JSON." });
      return;
    }
    res.status(500).json({ error: "The server could not finish this request." });
  });

  app.listen(3000, function () {
    console.log("Listening on http://127.0.0.1:3000/sales");
  });
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
