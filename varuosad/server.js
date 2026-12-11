const express = require("express");
const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse");

const app = express();

const spareParts = [];


fs.createReadStream(path.join(__dirname, "LE.txt"))
    .on("error", (error) => {
        console.error("Faili avamise viga:", error.message);
    })
    .pipe(parse({
        delimiter: "\t",
        quote: '"',
        skip_empty_lines: true,
        trim: true,
        bom: true
    }))
    .on("data", (row) => {

        const part = {
            sn: row[0],
            name: row[1].trim(),

            stock: row.slice(3, 7).reduce((sum, value) => {
                return sum + Number(value.replace(",", "."));
            }, 0),

            priceWithoutTax: Number(row[8].replace(",", ".")),
            brand: row[9],
            price: Number(row[10].replace(",", "."))
        };

        spareParts.push(part);

    })
    .on("end", () => {

        console.log("Fail edukalt sisse loetud!");
        console.log("Varuosasid kokku:", spareParts.length);
        console.log(spareParts.slice(0, 3));

        app.listen(3300, () => {
            console.log("Server töötab pordil 3300");
        });

    })
    .on("error", (error) => {
        console.error("CSV lugemise viga:", error.message);
    });






app.get("/spare-parts", (req, res) => {

    const name = req.query.name;
    const sn = req.query.sn;
    const sort = req.query.sort;

    const page = Number(req.query.page || 1);
    const pageSize = 30;

    let results = spareParts;


    if (!Number.isSafeInteger(page) || page < 1) {
        return res.status(400).json({
            error: "Vigane lehekülje number"
        });
    }



    if ([name, sn, sort].some(value =>
        value !== undefined && typeof value !== "string"
    )) {
        return res.status(400).json({
            error: "Vigased päringuparameetrid"
        });
    }


    if (name) {
        results = results.filter(part =>
            part.name.toLowerCase().includes(name.toLowerCase())
        );
    }


    if (sn) {
        results = results.filter(part =>
            part.sn.includes(sn)
        );
    }


    if (sort === "price") {
        results = [...results].sort((a, b) =>
            a.price - b.price
        );
    }


    if (sort === "-price") {
        results = [...results].sort((a, b) =>
            b.price - a.price
        );
    }


    if (sort === "name") {
        results = [...results].sort((a, b) =>
            a.name.localeCompare(b.name, "et")
        );
    }


    if (sort === "-name") {
        results = [...results].sort((a, b) =>
            b.name.localeCompare(a.name, "et")
        );
    }


    const totalResults = results.length;
    const totalPages = Math.ceil(totalResults / pageSize);

    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;


    res.json({
        page: page,
        pageSize: pageSize,
        totalResults: totalResults,
        totalPages: totalPages,
        data: results.slice(startIndex, endIndex)
    });

});


