/** THE BLUE HOUR: plain answers. Never imported by the app: tests and `npm run hashes` use them.
 *  Spec: docs/blue-hour-evidence.md. Proof: tools/puzzle-checks/blue-hour.ts. */
export const solutions: Record<string, unknown> = {
  glare: ['cloud', 's1', 's2', 's3'], // pick 4 (any order)
  logbook: 'STUDIO LIGHT ON',
  spoon: 'STORE',
  bootprints: ['c1'], // pick 1: the whitest print, by the lift
  storecam: ['a1', 'a3', 'c3', 'd3'], // pick 4 (any order)
  tape: 'INES',
  calliper: '2500', // 25.00 mm
  yardcam: ['yard_parcel', 'yard_margit', 'yard_fox', 'yard_walker', 'yard_empty', 'yard_redcoat'], // order
  bidform: 'NINE HUNDRED',
  caseboard: 'ORCHARD', // final
};
