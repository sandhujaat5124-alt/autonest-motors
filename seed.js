const db = require("./db");

const cars = [
  ["Maruti Swift VXi", "Hatchback", 2019, 38000, "Petrol", "Manual", 485000],
  ["Hyundai i20 Asta", "Hatchback", 2020, 29000, "Petrol", "Manual", 625000],
  ["Tata Altroz XZ", "Hatchback", 2021, 21000, "Diesel", "Manual", 690000],
  ["Honda City ZX", "Sedan", 2018, 52000, "Petrol", "Automatic", 720000],
  ["Hyundai Verna SX", "Sedan", 2020, 33000, "Diesel", "Manual", 845000],
  ["Skoda Rapid Style", "Sedan", 2019, 41000, "Petrol", "Automatic", 680000],
  ["Hyundai Creta SX", "SUV", 2021, 27000, "Diesel", "Automatic", 1380000],
  ["Mahindra XUV500 W8", "SUV", 2018, 64000, "Diesel", "Manual", 1050000],
  ["Kia Seltos HTX", "SUV", 2020, 35000, "Petrol", "Manual", 1240000],
];

db.exec("DELETE FROM test_drives; DELETE FROM cars; DELETE FROM sqlite_sequence WHERE name IN ('cars','test_drives');");
const insert = db.prepare(
  "INSERT INTO cars (name, type, year, km, fuel, transmission, price) VALUES (?,?,?,?,?,?,?)"
);
db.transaction(() => cars.forEach((c) => insert.run(...c)))();
console.log(`Seeded ${cars.length} cars.`);
