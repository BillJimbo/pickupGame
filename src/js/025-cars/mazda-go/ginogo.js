// Gino's Mazda-Go: the shop's delivery trike, given to you for gold on all six deliveries (never sold, never raced by
// the AI: ROSTER special). Gino's red, a rider in the white shop uniform and red cap, and a big insulated pizza box on
// the bed in red, white and green that halves the pizzas' wear (pizzaCare).
// Built from the Mazda-Go once every car file has loaded (afterCars), whichever file loads first.
afterCars(() => {
  CARS.ginogo = Object.assign({}, CARS.mazdago, {body: 'ginogo', name: "Gino's Go", label: "Gino's Go", short: "Gino's Go", paint: '#b8231f', pizzaCare: 0.5,
    specs: ['482cc single, air-cooled: 10 hp at 3,200 rpm, 26 Nm at 2,000 rpm', 'Three-speed, rear-wheel drive, 540 kg with the pizza box',
      'The insulated box halves the pizzas\' wear. Gino\'s best driver rides this'],
    note: 'Gino\'s own delivery trike. The pizzas ride in a padded box',
    blurb: "Gino's Pizza's 1931 Mazda-Go: shop red, a white uniform for the rider, and an insulated box on the back that keeps every pie in one piece. Gino only lends it to his best.",
    rider: {hat: '#b8231f', top: '#eae6dc', legs: '#2e2a26', hands: '#c9a27a'}, mass: 540,
    shape: Object.assign({}, CARS.mazdago.shape, {parts: CARS.mazdago.shape.parts.concat(parts(
      full('w', -1.4, -0.6, 0.48, 0.66, 1.28), full('gn', -1.42, -0.58, 0.51, 0.97, 1.03),       // the box: white, with a green band just above the bed's sides
      full('p', -1.43, -0.57, 0.51, 1.28, 1.34), full('p', -0.62, -0.58, 0.3, 0.95, 1.18)))})});   // its red lid, and a red sign on the front
  CAB3D.ginogo = CAB3D.mazdago;
});
