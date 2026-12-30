// The shapes of the car on the customer home page. The advisor picks one of
// these on the job card. Job cards without one show the sedan.
export const bodyTypes = ["Sedan", "Hatchback", "SUV", "Pickup", "Van"];

// The sedan is drawn by hand in components/CustomerCar.js. The others are made
// from the measurements below. Each point is [length, height]: length 0 is the
// front wheel and 1 is the back wheel, and height is up from the wheel centers.
//
// hood:   the front end, from the bumper up to the windshield
// roof:   the top, from the windshield to the back
// back:   the back end, from the back window down to the bumper
// posts:  where the side windows are divided
// doors:  where the doors open
// seats:  where the rows of seats are
// bed:    where the open bed starts, for pickups
export const bodyShapes = {
  Hatchback: {
    hood: [[-0.25, -35], [-0.27, 110], [-0.2, 150], [0.2, 205]],
    roof: [[0.5, 365], [0.7, 380], [1.12, 360]],
    back: [[1.27, 222], [1.29, 120], [1.27, -25]],
    posts: [0.72, 1.02],
    doors: [0.26, 0.72, 0.98],
    seats: [0.42, 0.8],
  },
  SUV: {
    hood: [[-0.25, -20], [-0.27, 160], [-0.22, 205], [0.2, 240]],
    roof: [[0.42, 415], [0.6, 428], [1.21, 420]],
    back: [[1.29, 250], [1.31, 130], [1.29, -20]],
    posts: [0.66, 1],
    doors: [0.25, 0.66, 0.98],
    seats: [0.4, 0.74, 1.04],
  },
  Pickup: {
    hood: [[-0.25, -20], [-0.27, 155], [-0.22, 200], [0.16, 232]],
    roof: [[0.34, 395], [0.46, 405], [0.78, 400]],
    back: [[0.86, 235], [1.34, 235], [1.34, -10]],
    posts: [0.56],
    doors: [0.2, 0.56, 0.82],
    seats: [0.34, 0.62],
    bed: 0.89,
  },
  Van: {
    hood: [[-0.27, -25], [-0.3, 120], [-0.25, 185], [-0.02, 240]],
    roof: [[0.26, 432], [0.4, 445], [1.3, 440]],
    back: [[1.32, 250], [1.34, 120], [1.32, -25]],
    posts: [0.42, 0.86],
    doors: [0.02, 0.42, 0.86],
    seats: [0.26, 0.58, 0.86, 1.12],
  },
};

// Where a point of the car is on the drawing. side is 0 for the side facing us
// and 1 for the far side.
export function toDrawing([length, height], side) {
  return [345 + 733 * length + 370 * side, 640 + 226 * length - 208 * side - height];
}

export function hasTallBody(bodyType) {
  return ["SUV", "Pickup", "Van"].includes(bodyType);
}
