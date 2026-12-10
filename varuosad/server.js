const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();


// Loeme faili sisu mällu
const data = fs.readFileSync(
    path.join(__dirname, "LE.txt"),
    "utf8"
);


// Saadame faili sisu kasutajale
app.get("/spare-parts", (req, res) => {
    res.type("text/plain").send(data);
});


// Käivitame serveri
app.listen(3300, () => {
    console.log("Server töötab pordil 3300");
});


