import type { Car } from './types';

/**
 * PLACEHOLDER DATA FOR DEVELOPMENT ONLY.
 * Values are rough examples so the screens have something to show, not verified specs.
 * Replace with your licensed data source (see the plan's "Canadian car data sources" appendix)
 * before showing this to real users. `null` means "not available" and is shown that way on purpose.
 */
export const SAMPLE_CARS: Car[] = [
  {
    id: 'toyota-rav4-le-awd-2026', make: 'Toyota', model: 'RAV4', trim: 'LE AWD', year: 2026, msrpCad: 36000, bodyType: 'SUV',
    specs: { seats: 5, drivetrain: 'AWD', engine: '2.5 L 4-cyl', horsepower: 203, torque: 184, transmission: '8-speed automatic', fuelCity: 8.4, fuelHighway: 6.8, evRange: null, length: 4600, wheelbase: 2690, cargo: 1060, curbWeight: 1600, airbags: 8, autoEmergencyBraking: true, blindSpotMonitor: true, heatedSeats: true, remoteStart: false, carPlay: true, screenSize: 8 },
  },
  {
    id: 'honda-crv-lx-awd-2026', make: 'Honda', model: 'CR-V', trim: 'LX AWD', year: 2026, msrpCad: 37000, bodyType: 'SUV',
    specs: { seats: 5, drivetrain: 'AWD', engine: '1.5 L turbo 4-cyl', horsepower: 190, torque: 179, transmission: 'CVT', fuelCity: 8.6, fuelHighway: 7.1, evRange: null, length: 4700, wheelbase: 2700, cargo: 1110, curbWeight: 1620, airbags: 8, autoEmergencyBraking: true, blindSpotMonitor: true, heatedSeats: true, remoteStart: true, carPlay: true, screenSize: 7 },
  },
  {
    id: 'honda-civic-sport-2026', make: 'Honda', model: 'Civic', trim: 'Sport', year: 2026, msrpCad: 31000, bodyType: 'Car',
    specs: { seats: 5, drivetrain: 'FWD', engine: '2.0 L 4-cyl', horsepower: 150, torque: 133, transmission: 'CVT', fuelCity: 7.4, fuelHighway: 5.8, evRange: null, length: 4670, wheelbase: 2735, cargo: 420, curbWeight: 1330, airbags: 8, autoEmergencyBraking: true, blindSpotMonitor: null, heatedSeats: true, remoteStart: true, carPlay: true, screenSize: 9 },
  },
  {
    id: 'toyota-corolla-le-2026', make: 'Toyota', model: 'Corolla', trim: 'LE', year: 2026, msrpCad: 26000, bodyType: 'Car',
    specs: { seats: 5, drivetrain: 'FWD', engine: '2.0 L 4-cyl', horsepower: 169, torque: 151, transmission: 'CVT', fuelCity: 7.1, fuelHighway: 5.7, evRange: null, length: 4630, wheelbase: 2700, cargo: 370, curbWeight: 1340, airbags: 10, autoEmergencyBraking: true, blindSpotMonitor: true, heatedSeats: true, remoteStart: null, carPlay: true, screenSize: 8 },
  },
  {
    id: 'hyundai-tucson-preferred-awd-2026', make: 'Hyundai', model: 'Tucson', trim: 'Preferred AWD', year: 2026, msrpCad: 35000, bodyType: 'SUV',
    specs: { seats: 5, drivetrain: 'AWD', engine: '2.5 L 4-cyl', horsepower: 187, torque: 178, transmission: '8-speed automatic', fuelCity: 9.4, fuelHighway: 7.6, evRange: null, length: 4640, wheelbase: 2755, cargo: 1095, curbWeight: null, airbags: 7, autoEmergencyBraking: true, blindSpotMonitor: true, heatedSeats: true, remoteStart: true, carPlay: true, screenSize: 12.3 },
  },
  {
    id: 'tesla-model-y-lr-awd-2026', make: 'Tesla', model: 'Model Y', trim: 'Long Range AWD', year: 2026, msrpCad: 60000, bodyType: 'SUV',
    specs: { seats: 5, drivetrain: 'AWD', engine: 'Dual electric motors', horsepower: null, torque: null, transmission: 'Single-speed', fuelCity: null, fuelHighway: null, evRange: 500, length: 4790, wheelbase: 2890, cargo: 2000, curbWeight: 2000, airbags: 8, autoEmergencyBraking: true, blindSpotMonitor: true, heatedSeats: true, remoteStart: true, carPlay: false, screenSize: 15.4 },
  },
  {
    id: 'ford-f150-xlt-2026', make: 'Ford', model: 'F-150', trim: 'XLT SuperCrew 4x4', year: 2026, msrpCad: 62000, bodyType: 'Pickup',
    specs: { seats: 5, drivetrain: '4x4', engine: '2.7 L EcoBoost V6', horsepower: 325, torque: 400, transmission: '10-speed automatic', fuelCity: 12.8, fuelHighway: 10.0, evRange: null, length: 5910, wheelbase: 3680, cargo: null, curbWeight: 2200, airbags: 6, autoEmergencyBraking: true, blindSpotMonitor: null, heatedSeats: true, remoteStart: true, carPlay: true, screenSize: 12 },
  },
  {
    id: 'mazda-cx5-gs-2026', make: 'Mazda', model: 'CX-5', trim: 'GS', year: 2026, msrpCad: 34000, bodyType: 'SUV',
    specs: { seats: 5, drivetrain: 'AWD', engine: '2.5 L 4-cyl', horsepower: 187, torque: 186, transmission: '6-speed automatic', fuelCity: 9.1, fuelHighway: 7.3, evRange: null, length: 4575, wheelbase: 2700, cargo: 875, curbWeight: 1650, airbags: 6, autoEmergencyBraking: true, blindSpotMonitor: true, heatedSeats: true, remoteStart: null, carPlay: true, screenSize: 10.25 },
  },
];
