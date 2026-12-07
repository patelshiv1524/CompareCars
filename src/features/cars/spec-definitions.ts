import type { SpecDefinition } from './types';

/**
 * One list fixes the order, labels, units and "which value wins" rule for every spec.
 * The comparison screen, the car page and the emailed report all read from it.
 * A spec that a car doesn't have is hidden on the car page and skipped in a comparison.
 *
 * Keys from the NRCan import: vehicleClass, powertrain, drivetrain, engine, cylinders, motorKw,
 * transmission, fuelType, fuelCity, fuelHighway, fuelCombined, energyUse, evRange, totalRange,
 * chargeTime, co2, co2Rating, smogRating. The rest (horsepower, seats, dimensions, safety, features)
 * are for data you add later from another source.
 */
export const SPEC_DEFINITIONS: SpecDefinition[] = [
  { key: 'msrpCad', label: { en: 'Starting MSRP', fr: 'PDSF de base' }, unit: 'CAD', category: 'Overview', higherIsBetter: false, type: 'number' },
  { key: 'bodyType', label: { en: 'Body type', fr: 'Carrosserie' }, category: 'Overview', higherIsBetter: null, type: 'text' },
  { key: 'vehicleClass', label: { en: 'Size class', fr: 'Catégorie' }, category: 'Overview', higherIsBetter: null, type: 'text' },
  { key: 'powertrain', label: { en: 'Powertrain', fr: 'Motorisation' }, category: 'Overview', higherIsBetter: null, type: 'text' },
  { key: 'drivetrain', label: { en: 'Drivetrain', fr: 'Rouage' }, category: 'Overview', higherIsBetter: null, type: 'text' },
  { key: 'seats', label: { en: 'Seating', fr: 'Places' }, category: 'Overview', higherIsBetter: true, type: 'number' },

  { key: 'engine', label: { en: 'Engine', fr: 'Moteur' }, category: 'Engine', higherIsBetter: null, type: 'text' },
  { key: 'cylinders', label: { en: 'Cylinders', fr: 'Cylindres' }, category: 'Engine', higherIsBetter: null, type: 'number' },
  { key: 'motorKw', label: { en: 'Electric motor', fr: 'Moteur électrique' }, unit: 'kW', category: 'Engine', higherIsBetter: true, type: 'number' },
  { key: 'horsepower', label: { en: 'Power', fr: 'Puissance' }, unit: 'hp', category: 'Engine', higherIsBetter: true, type: 'number' },
  { key: 'torque', label: { en: 'Torque', fr: 'Couple' }, unit: 'lb-ft', category: 'Engine', higherIsBetter: true, type: 'number' },
  { key: 'transmission', label: { en: 'Transmission', fr: 'Boîte de vitesses' }, category: 'Engine', higherIsBetter: null, type: 'text' },

  { key: 'fuelType', label: { en: 'Fuel', fr: 'Carburant' }, category: 'Fuel economy', higherIsBetter: null, type: 'text' },
  { key: 'fuelCity', label: { en: 'City', fr: 'Ville' }, unit: 'L/100 km', category: 'Fuel economy', higherIsBetter: false, type: 'number' },
  { key: 'fuelHighway', label: { en: 'Highway', fr: 'Route' }, unit: 'L/100 km', category: 'Fuel economy', higherIsBetter: false, type: 'number' },
  { key: 'fuelCombined', label: { en: 'Combined', fr: 'Combinée' }, unit: 'L/100 km', category: 'Fuel economy', higherIsBetter: false, type: 'number' },

  { key: 'evRange', label: { en: 'Electric range', fr: 'Autonomie électrique' }, unit: 'km', category: 'Electric', higherIsBetter: true, type: 'number' },
  { key: 'totalRange', label: { en: 'Total range', fr: 'Autonomie totale' }, unit: 'km', category: 'Electric', higherIsBetter: true, type: 'number' },
  { key: 'energyUse', label: { en: 'Energy use', fr: 'Consommation électrique' }, unit: 'kWh/100 km', category: 'Electric', higherIsBetter: false, type: 'number' },
  { key: 'chargeTime', label: { en: 'Charge time (240 V)', fr: 'Temps de recharge (240 V)' }, unit: 'h', category: 'Electric', higherIsBetter: false, type: 'number' },

  { key: 'co2', label: { en: 'CO₂ emissions', fr: 'Émissions de CO₂' }, unit: 'g/km', category: 'Emissions', higherIsBetter: false, type: 'number' },
  { key: 'co2Rating', label: { en: 'CO₂ rating (1–10)', fr: 'Cote CO₂ (1–10)' }, category: 'Emissions', higherIsBetter: true, type: 'number' },
  { key: 'smogRating', label: { en: 'Smog rating (1–10)', fr: 'Cote smog (1–10)' }, category: 'Emissions', higherIsBetter: true, type: 'number' },

  { key: 'length', label: { en: 'Length', fr: 'Longueur' }, unit: 'mm', category: 'Dimensions', higherIsBetter: null, type: 'number' },
  { key: 'wheelbase', label: { en: 'Wheelbase', fr: 'Empattement' }, unit: 'mm', category: 'Dimensions', higherIsBetter: null, type: 'number' },
  { key: 'cargo', label: { en: 'Cargo space', fr: 'Espace de chargement' }, unit: 'L', category: 'Dimensions', higherIsBetter: true, type: 'number' },
  { key: 'curbWeight', label: { en: 'Curb weight', fr: 'Poids à vide' }, unit: 'kg', category: 'Dimensions', higherIsBetter: false, type: 'number' },

  { key: 'airbags', label: { en: 'Airbags', fr: 'Coussins gonflables' }, category: 'Safety', higherIsBetter: true, type: 'number' },
  { key: 'autoEmergencyBraking', label: { en: 'Automatic emergency braking', fr: 'Freinage d’urgence automatique' }, category: 'Safety', higherIsBetter: true, type: 'boolean' },
  { key: 'blindSpotMonitor', label: { en: 'Blind-spot monitor', fr: 'Surveillance des angles morts' }, category: 'Safety', higherIsBetter: true, type: 'boolean' },

  { key: 'heatedSeats', label: { en: 'Heated front seats', fr: 'Sièges avant chauffants' }, category: 'Features', higherIsBetter: true, type: 'boolean' },
  { key: 'remoteStart', label: { en: 'Remote start', fr: 'Démarreur à distance' }, category: 'Features', higherIsBetter: true, type: 'boolean' },
  { key: 'carPlay', label: { en: 'Apple CarPlay', fr: 'Apple CarPlay' }, category: 'Features', higherIsBetter: true, type: 'boolean' },
  { key: 'screenSize', label: { en: 'Touchscreen', fr: 'Écran tactile' }, unit: 'in', category: 'Features', higherIsBetter: true, type: 'number' },
];
